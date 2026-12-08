(() => {
  const listeners = new Set();

  function notify(state, text) {
    listeners.forEach((fn) => fn(state, text));
  }

  function cleanCompilerStderr(stderr) {
    if (!stderr) return "";
    return stderr.trim();
  }

  async function executeRemote(code) {
    notify("loading", "正在连接 C17 沙盒编译运行…");
    const payload = JSON.stringify({ code });
    let resp;
    try {
      resp = await fetch("/api/c-run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      });
      const isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
      if (resp.status === 404 && isLocal) {
        resp = await fetch("https://wandbox.org/api/compile.json", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            compiler: "gcc-13.2.0-c",
            options: "c17,warning,optimize",
            "compiler-option-raw": "-pthread\n-lm",
            code,
            save: false,
          }),
        });
        if (resp.ok) {
          const wb = await resp.json();
          const success = String(wb.status) === "0" && !wb.signal;
          const stdout = wb.program_output || "";
          const stderr = [wb.compiler_error, wb.program_error].filter(Boolean).join("\n").trim();
          notify("ready", "C17 沙盒 (GCC) 就绪");
          return { success, stdout, stderr };
        }
      }
    } catch {
      notify("error", "C17 沙盒网络请求失败");
      throw new Error("无法连接 C17 运行服务，请检查网络后重试。");
    }

    if (resp.status === 401) {
      notify("error", "登录已过期，请刷新重新输入密码");
      throw new Error("登录状态已过期，请刷新页面重新验证密码。");
    }
    if (!resp.ok) {
      const txt = await resp.text().catch(() => "");
      notify("error", "C17 服务返回异常 (" + resp.status + ")");
      throw new Error("C17 运行服务返回错误（HTTP " + resp.status + "）：" + txt);
    }

    const data = await resp.json();
    notify("ready", `C17 沙盒 (${data.provider === "godbolt" ? "Godbolt" : "Wandbox"}) 就绪`);
    return data;
  }

  async function runCode(code) {
    const data = await executeRemote(code);
    const stdout = (data.stdout || "").replace(/\r\n/g, "\n").replace(/\n$/, "");
    const stderr = cleanCompilerStderr(data.stderr || "");
    if (!data.success) {
      return { ok: false, stdout, stderr: stderr || "编译或运行失败" };
    }
    return { ok: true, stdout, stderr: "", warning: stderr };
  }

  async function runTests(userCode, harness, testLabels) {
    const fullCode = `${userCode}\n\n${harness}`;
    const data = await executeRemote(fullCode);
    const stdout = (data.stdout || "").replace(/\r\n/g, "\n");
    const stderr = cleanCompilerStderr(data.stderr || "");
    if (!data.success) {
      return {
        allOk: false,
        compileError: stderr || "编译或运行失败",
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

  window.CRunner = {
    onStatus(fn) { listeners.add(fn); },
    preload() {
      notify("ready", "C17 沙盒 (GCC) 就绪");
      return Promise.resolve();
    },
    runCode,
    runTests,
  };
})();
