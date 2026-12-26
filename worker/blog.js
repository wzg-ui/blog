const COURSES = [
  { prefix: "/study", title: "课程中心", brand: "PIEMM · 课程" },
  { prefix: "/c-study", title: "C 交互课程", brand: "PIEMM · C" },
  { prefix: "/cpp-study", title: "C++ 交互课程", brand: "PIEMM · C++" },
  { prefix: "/python-study", title: "Python 交互课程", brand: "PIEMM · Python" },
  { prefix: "/ts-study", title: "TypeScript 交互课程", brand: "PIEMM · TypeScript" },
  { prefix: "/rust-study", title: "Rust 交互课程", brand: "PIEMM · Rust" },
  { prefix: "/clrs-study", title: "CLRS · 算法导论", brand: "PIEMM · CLRS" },
  { prefix: "/csapp-study", title: "CSAPP · 深入理解计算机系统", brand: "PIEMM · CSAPP" },
  { prefix: "/aima-study", title: "AIMA · 人工智能：现代方法", brand: "PIEMM · AIMA" },
  { prefix: "/blockchain-study", title: "区块链导论", brand: "PIEMM · 区块链" },
];
const RUST_RUN_PATH = "/api/rust-run";
const CPP_RUN_PATH = "/api/cpp-run";
const C_RUN_PATH = "/api/c-run";
const cookieName = "__Secure-python_course";
const sessionSeconds = 12 * 60 * 60;
const encoder = new TextEncoder();

function matchCourse(path) {
  return COURSES.find((c) => path === c.prefix || path.startsWith(c.prefix + "/"));
}

function pathForAccessCheck(path) {
  // The assets service may resolve aliases and percent-encoded paths.
  try {
    let decoded = decodeURIComponent(path);
    while (decoded !== path) {
      path = decoded;
      decoded = decodeURIComponent(path);
    }
  } catch {
    // Use the last successfully decoded path.
  }
  const segments = [];
  for (const part of path.split(/[\/\\]+/)) {
    if (part === "..") segments.pop();
    else if (part && part !== ".") segments.push(part);
  }
  return "/" + segments.join("/").toLowerCase();
}

function privateResponse(body, options = {}) {
  const headers = new Headers(options.headers);
  headers.set("Cache-Control", "private, no-store");
  return new Response(body, { ...options, headers });
}

function loginPage(status = 200, error = "", courseInfo = COURSES[0]) {
  return privateResponse(`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${courseInfo.title} · 密码验证</title>
  <style>
    :root {
      color-scheme: light;
      --paper: #f6f8f5;
      --card: #fff;
      --text: #182923;
      --muted: #52645c;
      --accent: #11654c;
      --line: #dce6df;
      --soft: #edf5ef;
      font: 16px/1.68 "Microsoft YaHei", "PingFang SC", system-ui, sans-serif;
      color: var(--text);
      background: var(--paper);
    }
    * { box-sizing: border-box; }
    body { margin: 0; }
    .wrap { width: min(1140px, calc(100% - 48px)); margin-inline: auto; }
    header { background: var(--card); border-bottom: 1px solid var(--line); }
    .site { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-block: 13px; }
    .site a { color: inherit; text-decoration: none; }
    .site a:first-child { font-weight: 750; }
    .site a:last-child { color: var(--muted); font-size: .88rem; }
    .site a:hover { text-decoration: underline; text-underline-offset: .2em; }
    .intro { padding: 34px 0 37px; background: #112f27; color: #f4faf5; }
    h1 { font-size: clamp(1.9rem, 3.8vw, 3.3rem); margin: 0; line-height: 1.22; letter-spacing: -.025em; }
    .intro p { color: #c7dcd0; margin: 12px 0 0; }
    .login {
      width: min(100%, 420px);
      margin: clamp(24px, 5vw, 48px) auto;
      padding: clamp(18px, 4vw, 30px);
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 12px;
    }
    label { display: block; font-weight: 650; }
    input, button { width: 100%; min-height: 46px; padding: .6rem .85rem; border-radius: 6px; font: inherit; }
    input { margin-top: .35rem; border: 1px solid #a5b7ad; background: var(--paper); color: var(--text); }
    input:hover { background: var(--soft); }
    input[aria-invalid="true"] { border-color: #a32b2b; }
    button { margin-top: 1rem; border: 1px solid var(--accent); background: var(--accent); color: white; font-weight: 650; cursor: pointer; }
    button:hover { background: #0b503c; }
    :is(a, input, button):focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
    [role="alert"] { margin: .65rem 0 0; padding: .5rem .65rem; border-radius: 6px; background: #fff0ee; color: #8b2020; font-size: .9rem; }
    @media (max-width: 640px) {
      .wrap { width: calc(100% - 32px); }
      .intro { padding-block: 24px; }
    }
  </style>
</head>
<body>
  <header>
    <div class="wrap site"><a href="#top">${courseInfo.brand}</a><a href="/">返回博客 ↗</a></div>
  </header>
  <main id="top">
    <div class="intro"><div class="wrap">
      <h1>${courseInfo.title}</h1>
      <p>输入访问密码后即可进入课程（全站交互课程通用）。</p>
    </div></div>
    <div class="wrap">
      <form class="login" method="post">
        <label for="password">访问密码</label>
        <input id="password" name="password" type="password" required maxlength="256" autocomplete="current-password"${error ? ' aria-invalid="true" aria-describedby="login-error"' : ""}>
        ${error ? `<p id="login-error" role="alert">${error}</p>` : ""}
        <button type="submit">进入课程</button>
      </form>
    </div>
  </main>
</body>
</html>`, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
    },
  });
}

function sign(key, message) {
  return crypto.subtle.sign("HMAC", key, encoder.encode(message));
}

function verify(key, signature, message) {
  return crypto.subtle.verify("HMAC", key, signature, encoder.encode(message));
}

function sessionMessage(expires, password) {
  return `python-course:${expires}:${password}`;
}

async function hasSession(request, key, password) {
  const cookie = request.headers.get("Cookie");
  const match = cookie?.match(/(?:^|;\s*)__Secure-python_course=(\d{10})\.([0-9a-f]{64})(?=;|$)/);
  if (!match) return false;

  const [, expires, hex] = match;
  const now = Math.floor(Date.now() / 1000);
  if (Number(expires) <= now || Number(expires) > now + sessionSeconds) return false;

  const signature = Uint8Array.from(hex.match(/../g), (byte) => parseInt(byte, 16));
  return verify(key, signature, sessionMessage(expires, password));
}

async function runCppUpstream(code) {
  try {
    const wandbox = await fetch("https://wandbox.org/api/compile.json", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        compiler: "gcc-13.2.0",
        options: "c++20,warning,optimize",
        code,
        save: false,
      }),
    });
    if (wandbox.ok) {
      const wb = await wandbox.json();
      if (wb && (typeof wb.status === "string" || typeof wb.status === "number")) {
        const success = String(wb.status) === "0" && !wb.signal;
        const stdout = wb.program_output || "";
        const stderrParts = [wb.compiler_error, wb.program_error];
        if (wb.signal) stderrParts.push(`Terminated by signal ${wb.signal}`);
        return {
          ok: true,
          status: 200,
          payload: {
            success,
            stdout,
            stderr: stderrParts.filter(Boolean).join("\n").trim(),
            provider: "wandbox",
          },
        };
      }
    }
  } catch {
    // Fall through to Godbolt backup.
  }

  try {
    const godbolt = await fetch("https://godbolt.org/api/compiler/g142/compile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        source: code,
        lang: "c++",
        options: {
          userArguments: "-std=c++20 -O2 -Wall -pthread",
          filters: { execute: true },
        },
      }),
    });
    if (godbolt.ok) {
      const gb = await godbolt.json();
      const compileStderr = Array.isArray(gb?.stderr)
        ? gb.stderr.map((x) => x.text).join("\n")
        : "";
      const exec = gb?.execResult;
      const execStdout = Array.isArray(exec?.stdout)
        ? exec.stdout.map((x) => x.text).join("\n")
        : "";
      const execStderr = Array.isArray(exec?.stderr)
        ? exec.stderr.map((x) => x.text).join("\n")
        : "";
      const compiled = gb?.code === 0 && (!exec || exec.didExecute !== false);
      const execOk = exec ? exec.code === 0 : false;
      return {
        ok: true,
        status: 200,
        payload: {
          success: Boolean(compiled && execOk),
          stdout: execStdout,
          stderr: [compileStderr, execStderr].filter(Boolean).join("\n").trim(),
          provider: "godbolt",
        },
      };
    }
    return {
      ok: false,
      status: godbolt.status,
      payload: { error: "C++ 编译沙盒返回异常状态，请稍后重试。" },
    };
  } catch {
    return {
      ok: false,
      status: 502,
      payload: { error: "C++ 编译沙盒请求失败，请稍后重试。" },
    };
  }
}

async function runCUpstream(code) {
  try {
    const wandbox = await fetch("https://wandbox.org/api/compile.json", {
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
    if (wandbox.ok) {
      const wb = await wandbox.json();
      if (wb && (typeof wb.status === "string" || typeof wb.status === "number")) {
        const success = String(wb.status) === "0" && !wb.signal;
        const stdout = wb.program_output || "";
        const stderrParts = [wb.compiler_error, wb.program_error];
        if (wb.signal) stderrParts.push(`Terminated by signal ${wb.signal}`);
        return {
          ok: true,
          status: 200,
          payload: {
            success,
            stdout,
            stderr: stderrParts.filter(Boolean).join("\n").trim(),
            provider: "wandbox",
          },
        };
      }
    }
  } catch {
    // Fall through to Godbolt backup.
  }

  try {
    const godbolt = await fetch("https://godbolt.org/api/compiler/cg142/compile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        source: code,
        lang: "c",
        options: {
          userArguments: "-std=c17 -O2 -Wall -pthread -lm",
          filters: { execute: true },
        },
      }),
    });
    if (godbolt.ok) {
      const gb = await godbolt.json();
      const compileStderr = Array.isArray(gb?.stderr)
        ? gb.stderr.map((x) => x.text).join("\n")
        : "";
      const exec = gb?.execResult;
      const execStdout = Array.isArray(exec?.stdout)
        ? exec.stdout.map((x) => x.text).join("\n")
        : "";
      const execStderr = Array.isArray(exec?.stderr)
        ? exec.stderr.map((x) => x.text).join("\n")
        : "";
      const compiled = gb?.code === 0 && (!exec || exec.didExecute !== false);
      const execOk = exec ? exec.code === 0 : false;
      return {
        ok: true,
        status: 200,
        payload: {
          success: Boolean(compiled && execOk),
          stdout: execStdout,
          stderr: [compileStderr, execStderr].filter(Boolean).join("\n").trim(),
          provider: "godbolt",
        },
      };
    }
    return {
      ok: false,
      status: godbolt.status,
      payload: { error: "C17 编译沙盒返回异常状态，请稍后重试。" },
    };
  } catch {
    return {
      ok: false,
      status: 502,
      payload: { error: "C17 编译沙盒请求失败，请稍后重试。" },
    };
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = pathForAccessCheck(url.pathname);
    const courseInfo = matchCourse(path);
    const isRustApi = path === RUST_RUN_PATH;
    const isCppApi = path === CPP_RUN_PATH;
    const isCApi = path === C_RUN_PATH;
    const isRunApi = isRustApi || isCppApi || isCApi;

    if (!courseInfo && !isRunApi) {
      return env.ASSETS.fetch(request);
    }

    if (!env.HANDOUTS_PASSWORD || !env.HANDOUTS_SESSION_KEY) {
      return isRunApi
        ? privateResponse(JSON.stringify({ error: "暂时无法验证课程密码。" }), {
            status: 503,
            headers: { "Content-Type": "application/json; charset=utf-8" },
          })
        : privateResponse("暂时无法验证课程密码。", { status: 503 });
    }

    const key = await crypto.subtle.importKey(
      "raw", encoder.encode(env.HANDOUTS_SESSION_KEY),
      { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"],
    );

    if (isRunApi) {
      if (request.method !== "POST") {
        return privateResponse(JSON.stringify({ error: "Method Not Allowed" }), {
          status: 405,
          headers: { Allow: "POST", "Content-Type": "application/json; charset=utf-8" },
        });
      }
      if (!await hasSession(request, key, env.HANDOUTS_PASSWORD)) {
        const langName = isCApi ? "C" : isCppApi ? "C++" : "Rust";
        return privateResponse(JSON.stringify({ error: `请先登录课程后再运行 ${langName} 代码。` }), {
          status: 401,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }
      const raw = await request.text();
      if (!raw || raw.length > 32768) {
        return privateResponse(JSON.stringify({ error: "请求体过大或为空。" }), {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        return privateResponse(JSON.stringify({ error: "JSON 格式错误。" }), {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }
      const code = typeof body?.code === "string" ? body.code : "";
      if (!code.trim() || code.length > 24000) {
        return privateResponse(JSON.stringify({ error: "代码内容为空或超出限制。" }), {
          status: 400,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }
      if (isCApi) {
        const res = await runCUpstream(code);
        return privateResponse(JSON.stringify(res.payload), {
          status: res.status,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }
      if (isCppApi) {
        const res = await runCppUpstream(code);
        return privateResponse(JSON.stringify(res.payload), {
          status: res.status,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }
      const edition = body?.edition === "2018" || body?.edition === "2024" ? body.edition : "2021";
      try {
        const upstream = await fetch("https://play.rust-lang.org/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            channel: "stable",
            mode: "debug",
            edition,
            crateType: "bin",
            tests: false,
            code,
            backtrace: false,
          }),
        });
        const text = await upstream.text();
        return privateResponse(text, {
          status: upstream.status,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      } catch {
        return privateResponse(JSON.stringify({ error: "Rust Playground 请求失败，请稍后重试。" }), {
          status: 502,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }
    }

    // Normalize the directory link before setting the path-scoped cookie.
    if (path === courseInfo.prefix && url.pathname !== courseInfo.prefix + "/") {
      url.pathname = courseInfo.prefix + "/";
      return privateResponse(null, { status: 308, headers: { Location: url.href } });
    }

    if (request.method === "POST") {
      const contentType = request.headers.get("Content-Type")?.split(";")[0];
      if (contentType !== "application/x-www-form-urlencoded") return loginPage(400, "请通过页面提交密码。", courseInfo);

      const length = Number(request.headers.get("Content-Length"));
      if (!length || length > 4096) return loginPage(400, "密码格式无效。", courseInfo);

      const submitted = new URLSearchParams(await request.text()).get("password");
      const expected = await sign(key, env.HANDOUTS_PASSWORD);
      if (!submitted || !await verify(key, expected, submitted)) {
        return loginPage(401, "密码错误，请重试。", courseInfo);
      }

      const expires = Math.floor(Date.now() / 1000) + sessionSeconds;
      const signature = await sign(key, sessionMessage(expires, env.HANDOUTS_PASSWORD));
      const token = Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
      return privateResponse(null, {
        status: 303,
        headers: {
          Location: url.href,
          "Set-Cookie": `${cookieName}=${expires}.${token}; Path=/; Max-Age=${sessionSeconds}; HttpOnly; Secure; SameSite=Lax`,
        },
      });
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return privateResponse(null, { status: 405, headers: { Allow: "GET, HEAD, POST" } });
    }
    if (!await hasSession(request, key, env.HANDOUTS_PASSWORD)) {
      const response = loginPage(200, "", courseInfo);
      return request.method === "HEAD" ? privateResponse(null, response) : response;
    }
    const asset = await env.ASSETS.fetch(request);
    return privateResponse(asset.body, asset);
  },
};
