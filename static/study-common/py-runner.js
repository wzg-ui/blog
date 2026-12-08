(() => {
  const PYODIDE_INDEX = "https://cdn.jsdelivr.net/pyodide/v0.24.1/full/";
  const PYODIDE_SCRIPT = PYODIDE_INDEX + "pyodide.js";
  const listeners = new Set();
  let pyPromise = null;

  function notify(state, text) {
    listeners.forEach((fn) => fn(state, text));
  }

  function ensureScript() {
    if (typeof window.loadPyodide === "function") return Promise.resolve();
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${PYODIDE_SCRIPT}"]`);
      if (existing) {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("Pyodide 脚本加载失败")), { once: true });
        return;
      }
      const s = document.createElement("script");
      s.src = PYODIDE_SCRIPT;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Pyodide 脚本加载失败"));
      document.head.appendChild(s);
    });
  }

  async function getPyodide() {
    if (pyPromise) return pyPromise;
    pyPromise = (async () => {
      notify("loading", "正在加载 Python 3 沙盒 (Pyodide)…");
      try {
        await ensureScript();
        const py = await window.loadPyodide({ indexURL: PYODIDE_INDEX });
        await py.runPythonAsync(`
import io, sys, traceback

def __study_exec(src):
    buf_out = io.StringIO()
    buf_err = io.StringIO()
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = buf_out, buf_err
    ok = True
    try:
        ns = {"__name__": "__main__"}
        code = compile(src, "<study>", "exec")
        exec(code, ns, ns)
    except Exception:
        ok = False
        buf_err.write(traceback.format_exc())
    finally:
        sys.stdout, sys.stderr = old_out, old_err
    return ok, buf_out.getvalue(), buf_err.getvalue()
`);
        notify("ready", "Python 3 沙盒 (Pyodide) 就绪");
        return py;
      } catch (err) {
        pyPromise = null;
        notify("error", "Python 3 沙盒加载失败");
        throw err;
      }
    })();
    return pyPromise;
  }

  async function executeLocalPython(code) {
    const py = await getPyodide();
    const fn = py.globals.get("__study_exec");
    const proxy = fn(code);
    const arr = proxy.toJs();
    proxy.destroy();
    fn.destroy();
    return {
      success: Boolean(arr[0]),
      stdout: String(arr[1] || ""),
      stderr: String(arr[2] || "").trim(),
    };
  }

  async function runCode(code) {
    const res = await executeLocalPython(code);
    const stdout = res.stdout.replace(/\r\n/g, "\n").replace(/\n$/, "");
    if (!res.success) {
      return { ok: false, stdout, stderr: res.stderr || "Python 运行出错" };
    }
    return { ok: true, stdout, stderr: "", warning: res.stderr };
  }

  async function runTests(userCode, harness, testLabels) {
    const fullCode = `${userCode}\n\n${harness}`;
    const res = await executeLocalPython(fullCode);
    const stdout = res.stdout.replace(/\r\n/g, "\n");
    if (!res.success) {
      return {
        allOk: false,
        compileError: res.stderr || "Python 运行或断言出错",
        results: [],
      };
    }
    const lines = stdout.split(/\r?\n/).filter((l) => l.startsWith("@@CASE_"));
    const results = testLabels.map((label, idx) => {
      const passPrefix = `@@CASE_PASS:${idx}:`;
      const failPrefix = `@@CASE_FAIL:${idx}:`;
      const line = lines.find((l) => l.startsWith(passPrefix) || l.startsWith(failPrefix));
      if (!line) {
        return { label, ok: false, expected: "(有结果)", actual: "(未触发该测试)" };
      }
      if (line.startsWith(passPrefix)) {
        const actual = line.slice(passPrefix.length).replace(/\\n/g, "\n");
        return { label, ok: true, actual };
      }
      const rest = line.slice(failPrefix.length);
      const sep = rest.indexOf("|");
      const expected = (sep >= 0 ? rest.slice(0, sep) : rest).replace(/\\n/g, "\n");
      const actual = (sep >= 0 ? rest.slice(sep + 1) : "").replace(/\\n/g, "\n");
      return { label, ok: false, expected, actual };
    });
    return {
      allOk: results.length > 0 && results.every((r) => r.ok),
      compileError: "",
      results,
    };
  }

  window.PyRunner = {
    onStatus(fn) { listeners.add(fn); },
    preload() {
      return getPyodide().then(() => {});
    },
    runCode,
    runTests,
  };
})();
