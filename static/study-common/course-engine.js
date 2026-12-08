(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const cfg = window.COURSE_CHAPTER;
  if (!cfg) return;

  const runner =
    cfg.lang === "rust"
      ? window.RustRunner
      : cfg.lang === "cpp"
        ? window.CppRunner
        : cfg.lang === "c"
          ? window.CRunner
          : cfg.lang === "python"
            ? window.PyRunner
            : window.TsRunner;
  const langLabel =
    cfg.lang === "rust"
      ? "Rust 代码"
      : cfg.lang === "cpp"
        ? "C++20 代码"
        : cfg.lang === "c"
          ? "C17 代码"
          : cfg.lang === "python"
            ? "Python 3 代码"
            : "TypeScript 代码";
  const storageKey = `study-exercises:${cfg.chapterKey}`;
  const summaryKey = `study-summary:${cfg.chapterKey}`;
  const exerciseState = {};
  const animStates = new Map();

  function loadState() {
    try {
      Object.assign(exerciseState, JSON.parse(localStorage.getItem(storageKey) || "{}"));
    } catch {}
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(exerciseState));
      const ex = cfg.exercises || [];
      let correct = 0;
      ex.forEach((e) => {
        if (exerciseState[e.id] && exerciseState[e.id].correct) correct++;
      });
      localStorage.setItem(summaryKey, JSON.stringify({ correct, total: ex.length }));
    } catch {}
  }

  function updateStatusBadge(state, text) {
    const el = $("#engine-status");
    if (!el) return;
    el.classList.remove("engine-status--loading", "engine-status--ready", "engine-status--error");
    el.classList.add(`engine-status--${state}`);
    const txt = el.querySelector(".engine-status-text");
    if (txt) txt.textContent = text;
  }

  function stopAllAnims() {
    animStates.forEach((st) => {
      if (st.timer) {
        clearInterval(st.timer);
        st.timer = null;
      }
      st.playing = false;
    });
    $$(".step-anim .sa-play").forEach((b) => (b.textContent = "▶ 播放"));
  }

  function renderBlock(b, idx) {
    switch (b.type) {
      case "h2":
        return `<h3 class="h2">${esc(b.text)}</h3>`;
      case "h3":
        return `<h4 class="h3">${esc(b.text)}</h4>`;
      case "p":
        return `<p>${b.html}</p>`;
      case "ul":
        return `<ul>${b.items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
      case "ol":
        return `<ol>${b.items.map((i) => `<li>${i}</li>`).join("")}</ol>`;
      case "cards":
        return `<div class="cards">${b.items
          .map(
            (c) => `<div class="card">
              <div class="card-icon">${esc(c.icon)}</div>
              <div class="card-title">${esc(c.title)}</div>
              <div class="card-desc">${c.desc}</div>
            </div>`
          )
          .join("")}</div>`;
      case "tip":
        return `<div class="tip tip-${b.kind || "info"}">
          <div class="tip-title">${esc(b.title)}</div>
          <div>${b.body}</div>
        </div>`;
      case "syntax":
        return `<div class="syntax">${b.html}</div>`;
      case "table":
        return `<div class="table-wrap"><table>
          <thead><tr>${b.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
          <tbody>${b.rows.map((r) => `<tr>${r.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>
        </table></div>`;
      case "code": {
        const rows = Math.max(4, Math.min(20, b.code.split("\n").length + 1));
        return `<div class="code-block" data-code-idx="${idx}">
          <div class="code-head">
            <span class="code-name">${esc(b.name)}</span>
            <div class="code-actions">
              <button type="button" class="btn btn-primary btn-run">▶ 运行</button>
              <button type="button" class="btn btn-ghost btn-reset">↺ 重置</button>
            </div>
          </div>
          <textarea class="code-textarea" rows="${rows}" spellcheck="false" autocomplete="off">${esc(b.code)}</textarea>
          <div class="code-output"></div>
          ${b.expected ? `<div class="expected"><strong>预期输出：</strong>\n${esc(b.expected)}</div>` : ""}
        </div>`;
      }
      case "stepAnim":
        return `<div class="step-anim" data-anim-id="${esc(b.id)}">
          <div class="step-anim-head">
            <div>
              <div class="step-anim-title">交互演示 · ${esc(b.title)}</div>
              <div class="step-anim-sub">${esc(b.sub || "")}</div>
            </div>
            <div class="step-anim-presets">
              ${b.scenarios
                .map(
                  (sc, sIdx) =>
                    `<button type="button" class="step-preset-btn${sIdx === 0 ? " is-active" : ""}" data-scenario="${sIdx}">${esc(sc.label)}</button>`
                )
                .join("")}
            </div>
          </div>
          <div class="step-anim-grid">
            <div class="step-codebox"><div class="sa-code"></div></div>
            <div class="step-statebox">
              <div class="step-state-head">
                <span class="sa-state-title">状态检查面板</span>
                <span class="sa-step-count">步骤 <b class="sa-idx">1</b> / <b class="sa-total">1</b></span>
              </div>
              <div class="step-slots"></div>
            </div>
          </div>
          <div class="step-controls">
            <button type="button" class="btn btn-primary sa-play">▶ 播放</button>
            <button type="button" class="btn btn-ghost sa-prev">⏮ 上一步</button>
            <button type="button" class="btn btn-ghost sa-next">⏭ 下一步</button>
            <button type="button" class="btn btn-ghost sa-reset">↺ 重置</button>
            <label class="step-speed">速度 <input type="range" class="sa-speed-input" min="1" max="10" value="5"></label>
          </div>
          <div class="step-progress"><i class="step-progress-bar"></i></div>
          <div class="step-desc">点击「播放」或「下一步」，逐行观察变化。</div>
        </div>`;
      default:
        return "";
    }
  }

  function attachStepAnims(root, blocks) {
    const map = new Map();
    blocks.forEach((b) => {
      if (b.type === "stepAnim") map.set(b.id, b);
    });

    $$(".step-anim", root).forEach((el) => {
      const cfgAnim = map.get(el.dataset.animId);
      if (!cfgAnim) return;
      const st = { cfg: cfgAnim, scenarioIdx: 0, stepIdx: 0, timer: null, playing: false };
      animStates.set(el.dataset.animId, st);

      function render() {
        const sc = st.cfg.scenarios[st.scenarioIdx];
        const step = sc.steps[st.stepIdx];
        const hlSet = new Set(Array.isArray(step.hl) ? step.hl : [step.hl]);
        $(".sa-code", el).innerHTML = sc.codeLines
          .map((ln, i) => {
            const lineNum = i + 1;
            const active = hlSet.has(lineNum);
            const cls = active ? (step.isError ? " is-err" : " is-active") : "";
            return `<div class="step-code-line${cls}"><span class="ln">${lineNum}</span><span>${esc(ln)}</span></div>`;
          })
          .join("");

        $(".step-slots", el).innerHTML = (step.states || [])
          .map(
            (slot) => `<div class="step-slot is-${slot.status || "active"}">
              <div class="slot-top">
                <span class="slot-name">${esc(slot.name)}</span>
                ${slot.badge ? `<span class="slot-badge">${esc(slot.badge)}</span>` : ""}
              </div>
              ${slot.value !== undefined ? `<div class="slot-val">${esc(slot.value)}</div>` : ""}
              ${slot.note ? `<div class="slot-note">${slot.note}</div>` : ""}
            </div>`
          )
          .join("");

        $(".step-desc", el).innerHTML = step.desc || "";
        $(".sa-idx", el).textContent = st.stepIdx + 1;
        $(".sa-total", el).textContent = sc.steps.length;
        const pct = sc.steps.length > 1 ? (st.stepIdx / (sc.steps.length - 1)) * 100 : 100;
        $(".step-progress-bar", el).style.width = pct.toFixed(1) + "%";
      }

      function pause() {
        if (st.timer) {
          clearInterval(st.timer);
          st.timer = null;
        }
        st.playing = false;
        $(".sa-play", el).textContent = "▶ 播放";
      }

      function goto(idx) {
        const total = st.cfg.scenarios[st.scenarioIdx].steps.length;
        st.stepIdx = Math.max(0, Math.min(total - 1, idx));
        render();
      }

      const speedInput = $(".sa-speed-input", el);
      const delay = () => Math.round(2200 / Number(speedInput.value || 5));

      function startTimer() {
        if (st.timer) clearInterval(st.timer);
        st.timer = setInterval(() => {
          const total = st.cfg.scenarios[st.scenarioIdx].steps.length;
          if (st.stepIdx >= total - 1) {
            pause();
            return;
          }
          goto(st.stepIdx + 1);
        }, delay());
      }

      $(".sa-play", el).addEventListener("click", () => {
        if (st.playing) {
          pause();
          return;
        }
        const total = st.cfg.scenarios[st.scenarioIdx].steps.length;
        if (st.stepIdx >= total - 1) goto(0);
        st.playing = true;
        $(".sa-play", el).textContent = "⏸ 暂停";
        startTimer();
        goto(Math.min(st.stepIdx + 1, total - 1));
      });
      $(".sa-prev", el).addEventListener("click", () => { pause(); goto(st.stepIdx - 1); });
      $(".sa-next", el).addEventListener("click", () => { pause(); goto(st.stepIdx + 1); });
      $(".sa-reset", el).addEventListener("click", () => { pause(); goto(0); });
      speedInput.addEventListener("input", () => { if (st.playing) startTimer(); });

      $$(".step-preset-btn", el).forEach((btn) => {
        btn.addEventListener("click", () => {
          pause();
          st.scenarioIdx = Number(btn.dataset.scenario);
          st.stepIdx = 0;
          $$(".step-preset-btn", el).forEach((b) => b.classList.toggle("is-active", b === btn));
          render();
        });
      });

      render();
    });
  }

  function attachCodeBlocks(root) {
    $$(".code-block", root).forEach((block) => {
      const ta = $(".code-textarea", block);
      const original = ta.value;
      const out = $(".code-output", block);
      window.HandoutWriting?.bindExample(ta, block, langLabel);

      const btnRun = $(".btn-run", block);
      const btnReset = $(".btn-reset", block);

      btnRun.addEventListener("click", async () => {
        btnRun.disabled = true;
        const old = btnRun.textContent;
        btnRun.textContent = "⏳ 运行中…";
        out.className = "code-output is-shown";
        out.innerHTML = `<span class="out-label">▶</span>${cfg.lang === "rust" || cfg.lang === "cpp" || cfg.lang === "c" ? "正在编译运行…" : cfg.lang === "python" ? "正在运行 Python…" : "正在检查类型并运行…"}`;
        try {
          const res = await runner.runCode(ta.value);
          if (!res.ok) {
            out.className = "code-output is-shown is-err";
            out.innerHTML = `<span class="out-label">✖</span>${esc(res.stderr || "运行失败")}`;
          } else {
            out.className = "code-output is-shown is-ok";
            let text = res.stdout || "(无输出)";
            if (res.warning) text += `\n\n[编译器提示]\n${res.warning}`;
            out.innerHTML = `<span class="out-label">✔</span>${esc(text)}`;
          }
        } catch (err) {
          out.className = "code-output is-shown is-err";
          out.innerHTML = `<span class="out-label">✖</span>${esc(err.message || err)}`;
        } finally {
          btnRun.disabled = false;
          btnRun.textContent = old;
        }
      });

      btnReset.addEventListener("click", () => {
        if (window.HandoutWriting) window.HandoutWriting.reset(ta, original);
        else ta.value = original;
        out.className = "code-output";
        out.innerHTML = "";
      });
    });
  }

  function renderExercises() {
    const ex = cfg.exercises || [];
    const counts = { chooser: 0, fill: 0, code: 0 };
    ex.forEach((e) => { if (counts[e.type] !== undefined) counts[e.type]++; });
    const runnerNote = cfg.lang === "rust"
      ? "编程题通过官方 Rust 沙盒（<code>rustc</code>）真实编译检查所有权与类型，并逐条验证测试用例。"
      : cfg.lang === "cpp"
        ? "编程题通过 C++20 沙盒（<code>g++ -std=c++20 -O2</code>）真实编译并逐条验证测试用例。"
        : cfg.lang === "c"
          ? "编程题通过 C17 沙盒（<code>gcc -std=c17 -O2</code>）真实编译并逐条验证测试用例。"
          : cfg.lang === "python"
            ? "编程题通过浏览器内 Python 3 沙盒（<code>Pyodide</code>）真实运行并逐条验证测试用例。"
            : "编程题会先由官方 TypeScript 编译器检查类型，再在沙盒中运行并比对全部测试用例输出。";

    let html = `<div class="tip tip-info">
      <div class="tip-title">练习题说明</div>
      <div>本节共 <b>${ex.length}</b> 道题（选择 ${counts.chooser}、填空 ${counts.fill}、编程 ${counts.code}）。${runnerNote}</div>
    </div>`;

    ex.forEach((e, idx) => {
      const tagClass = { chooser: "tag-chooser", fill: "tag-fill", code: "tag-code" }[e.type];
      const tagName = { chooser: "选择", fill: "填空", code: "编程" }[e.type];
      let body = "";
      if (e.type === "chooser") {
        body = `<div class="exercise-options">
          ${e.options
            .map(
              (opt, i) => `<label class="opt">
                <input type="radio" name="${esc(e.id)}" value="${i}">
                <span>${String.fromCharCode(65 + i)}. ${opt}</span>
              </label>`
            )
            .join("")}
        </div>`;
      } else if (e.type === "fill") {
        const parts = e.question.split("___");
        let qHtml = "";
        for (let i = 0; i < parts.length; i++) {
          qHtml += `<code>${esc(parts[i])}</code>`;
          if (i < parts.length - 1) {
            qHtml += `<input class="fill-input" data-fill="${i}" placeholder="填空 ${i + 1}" size="10">`;
          }
        }
        body = `<div class="exercise-fill"><pre>${qHtml}</pre></div>`;
      } else if (e.type === "code") {
        const rows = Math.max(6, Math.min(18, (e.starterCode || "").split("\n").length + 2));
        body = `<div class="exercise-code">
          <textarea class="code-textarea" data-code-input="${esc(e.id)}" rows="${rows}" spellcheck="false" autocomplete="off">${esc(e.starterCode || "")}</textarea>
          <div class="code-output" data-code-output="${esc(e.id)}"></div>
        </div>`;
      }

      const actions =
        e.type === "code"
          ? `<button type="button" class="btn btn-success btn-ex-run" data-ex="${esc(e.id)}">▶ 运行测试</button>
             <button type="button" class="btn btn-ghost btn-ex-reset" data-ex="${esc(e.id)}">↺ 重置代码</button>`
          : `<button type="button" class="btn btn-primary btn-ex-check" data-ex="${esc(e.id)}">提交答案</button>
             <button type="button" class="btn btn-ghost btn-ex-reset" data-ex="${esc(e.id)}">↺ 重做</button>`;

      html += `<div class="exercise" data-ex="${esc(e.id)}">
        <div class="exercise-head">
          <span class="exercise-tag ${tagClass}">${tagName}</span>
          <span class="exercise-num">第 ${idx + 1} / ${ex.length} 题</span>
          <span class="exercise-title">${esc(e.title)}</span>
        </div>
        <div class="exercise-desc">${e.desc}</div>
        ${body}
        <div class="exercise-actions">
          ${actions}
          <span class="exercise-state"></span>
        </div>
        <div class="feedback" data-feedback="${esc(e.id)}"></div>
      </div>`;
    });

    html += `<div class="exercise-nav">
      <span>作答进度自动保存在当前浏览器</span>
      <span class="exercise-score">得分 <b id="score-num">0</b> / ${ex.length}</span>
    </div>`;
    return html;
  }

  function showFeedback(exId, kind, title, body) {
    const fb = $(`[data-feedback="${exId}"]`);
    if (!fb) return;
    fb.className = `feedback is-shown is-${kind}`;
    fb.innerHTML = `<strong>${title}</strong>${body}`;
  }

  function updateScore() {
    const ex = cfg.exercises || [];
    let correct = 0;
    ex.forEach((e) => {
      if (exerciseState[e.id] && exerciseState[e.id].correct) correct++;
    });
    const scoreEl = $("#score-num");
    if (scoreEl) scoreEl.textContent = correct;
    const answered = Object.keys(exerciseState).length;
    const pill = $("#progress-pill");
    if (pill) {
      pill.textContent = `进度 ${answered}/${ex.length}`;
      pill.classList.toggle("is-done", ex.length > 0 && correct === ex.length);
    }
    const nav = $('.nav-link[data-sec="exercises"]');
    if (nav) nav.classList.toggle("is-done", ex.length > 0 && correct === ex.length);
  }

  function acceptedList(ans) {
    return Array.isArray(ans) ? ans.map((a) => String(a).trim()) : [String(ans).trim()];
  }

  function attachExercises(root) {
    const ex = cfg.exercises || [];
    window.HandoutWriting?.bindExercises(root, ex, langLabel);

    $$(".btn-ex-check", root).forEach((btn) => {
      btn.addEventListener("click", () => {
        const exId = btn.dataset.ex;
        const e = ex.find((x) => x.id === exId);
        if (!e) return;
        const card = btn.closest(".exercise");
        const stEl = card.querySelector(".exercise-state");

        if (e.type === "chooser") {
          const checked = $(`input[name="${exId}"]:checked`, card);
          if (!checked) {
            showFeedback(exId, "bad", "⚠ 还没选", "请先选择一个选项再提交。");
            return;
          }
          const chosen = parseInt(checked.value, 10);
          const correct = chosen === e.answer;
          $$(".opt", card).forEach((label, idx) => {
            label.querySelector("input").disabled = true;
            if (idx === e.answer) label.classList.add("is-correct");
            if (idx === chosen && !correct) label.classList.add("is-wrong");
          });
          showFeedback(exId, correct ? "ok" : "bad", correct ? "✔ 回答正确" : "✖ 回答错误", `<div>${e.explanation}</div>`);
          stEl.textContent = correct ? "✅ 已答对" : "❌ 已答错（可重做）";
          exerciseState[exId] = { type: "chooser", correct, chosen };
        } else if (e.type === "fill") {
          const inputs = $$(".fill-input", card);
          const userAns = inputs.map((i) => i.value.trim());
          const allCorrect =
            userAns.length === e.blanks.length &&
            userAns.every((u, i) => acceptedList(e.blanks[i]).includes(u));
          inputs.forEach((inp, i) => {
            inp.disabled = true;
            inp.classList.add(acceptedList(e.blanks[i]).includes(userAns[i]) ? "is-correct" : "is-wrong");
          });
          const ansTip = e.blanks.map((b) => `<code>${esc(acceptedList(b)[0])}</code>`).join(" / ");
          showFeedback(
            exId,
            allCorrect ? "ok" : "bad",
            allCorrect ? "✔ 全部填对" : "✖ 部分有误",
            `<div>${e.explanation}</div>${allCorrect ? "" : `<div style="margin-top:6px;">参考答案：${ansTip}</div>`}`
          );
          stEl.textContent = allCorrect ? "✅ 已答对" : "❌ 已答错（可重做）";
          exerciseState[exId] = { type: "fill", correct: allCorrect, user: userAns };
        }
        saveState();
        updateScore();
      });
    });

    $$(".btn-ex-run", root).forEach((btn) => {
      btn.addEventListener("click", async () => {
        const exId = btn.dataset.ex;
        const e = ex.find((x) => x.id === exId);
        if (!e) return;
        const card = btn.closest(".exercise");
        const ta = $(`[data-code-input="${exId}"]`, card);
        const out = $(`[data-code-output="${exId}"]`, card);
        const stEl = card.querySelector(".exercise-state");
        btn.disabled = true;
        const old = btn.textContent;
        btn.textContent = "⏳ 测试中…";
        out.className = "code-output is-shown";
        out.innerHTML = `<span class="out-label">▶</span>正在编译并执行测试…`;

        try {
          const res = await runner.runTests(ta.value, e.harness, e.testLabels || []);
          if (res.compileError) {
            out.className = "code-output is-shown is-err";
            out.innerHTML = `<span class="out-label">✖</span>${esc(res.compileError)}`;
            showFeedback(exId, "bad", "✖ 编译或运行未通过", `<div>${e.explanation}</div>`);
            stEl.textContent = "❌ 未通过（可继续修改）";
            exerciseState[exId] = { type: "code", correct: false };
          } else {
            out.className = `code-output is-shown ${res.allOk ? "is-ok" : "is-err"}`;
            const lines = res.results
              .map((r, i) => {
                const sym = r.ok ? "✅" : "❌";
                if (r.ok) return `${sym} 用例 ${i + 1} (${esc(r.label)}) → ${esc(r.actual)}`;
                return `${sym} 用例 ${i + 1} (${esc(r.label)})\n   期望: ${esc(r.expected)}\n   实际: ${esc(r.actual)}`;
              })
              .join("\n");
            out.innerHTML = `<strong>${res.allOk ? "✔ 全部通过" : "✖ 未全部通过"}</strong>\n${lines}`;
            showFeedback(
              exId,
              res.allOk ? "ok" : "partial",
              res.allOk ? "🎉 通过全部测试" : "还有用例未通过",
              `<div>${e.explanation}</div>`
            );
            stEl.textContent = res.allOk ? "✅ 已通过" : "🟡 部分通过（可继续修改）";
            exerciseState[exId] = { type: "code", correct: res.allOk };
          }
          saveState();
          updateScore();
        } catch (err) {
          out.className = "code-output is-shown is-err";
          out.innerHTML = `<span class="out-label">✖</span>${esc(err.message || err)}`;
        } finally {
          btn.disabled = false;
          btn.textContent = old;
        }
      });
    });

    $$(".btn-ex-reset", root).forEach((btn) => {
      btn.addEventListener("click", () => {
        const exId = btn.dataset.ex;
        const e = ex.find((x) => x.id === exId);
        if (!e) return;
        const card = btn.closest(".exercise");
        if (e.type === "chooser") {
          $$(".opt", card).forEach((label) => {
            const inp = label.querySelector("input");
            inp.disabled = false;
            inp.checked = false;
            label.classList.remove("is-correct", "is-wrong");
          });
        } else if (e.type === "fill") {
          $$(".fill-input", card).forEach((inp) => {
            inp.disabled = false;
            inp.value = "";
            inp.classList.remove("is-correct", "is-wrong");
          });
        } else if (e.type === "code") {
          const ta = $(`[data-code-input="${exId}"]`, card);
          if (window.HandoutWriting) window.HandoutWriting.reset(ta, e.starterCode || "");
          else ta.value = e.starterCode || "";
          const out = $(`[data-code-output="${exId}"]`, card);
          out.className = "code-output";
          out.innerHTML = "";
        }
        const fb = $(`[data-feedback="${exId}"]`, card);
        fb.className = "feedback";
        fb.innerHTML = "";
        card.querySelector(".exercise-state").textContent = "";
        delete exerciseState[exId];
        saveState();
        updateScore();
      });
    });

    Object.entries(exerciseState).forEach(([exId, st]) => {
      const e = ex.find((x) => x.id === exId);
      if (!e) return;
      const card = $(`[data-ex="${exId}"]`, root);
      if (!card) return;
      const stEl = card.querySelector(".exercise-state");
      if (e.type === "chooser") {
        $$(".opt", card).forEach((label, idx) => {
          const inp = label.querySelector("input");
          inp.disabled = true;
          if (idx === e.answer) label.classList.add("is-correct");
          if (idx === st.chosen && !st.correct) label.classList.add("is-wrong");
          if (idx === st.chosen) inp.checked = true;
        });
        stEl.textContent = st.correct ? "✅ 已答对" : "❌ 已答错（可重做）";
      } else if (e.type === "fill") {
        $$(".fill-input", card).forEach((inp, i) => {
          inp.value = (st.user && st.user[i]) || "";
          inp.disabled = true;
          inp.classList.add(acceptedList(e.blanks[i]).includes(inp.value.trim()) ? "is-correct" : "is-wrong");
        });
        stEl.textContent = st.correct ? "✅ 已答对" : "❌ 已答错（可重做）";
      } else if (e.type === "code") {
        stEl.textContent = st.correct ? "✅ 已通过" : "🟡 未全部通过（可继续修改）";
      }
    });
    updateScore();
  }

  function renderPager() {
    const prevLink = cfg.prev
      ? `<a href="../${esc(cfg.prev.dir)}/">← ${esc(cfg.prev.label)}</a>`
      : `<a href="../">← 返回课程目录</a>`;
    const nextLink = cfg.next
      ? `<a href="../${esc(cfg.next.dir)}/">${esc(cfg.next.label)} →</a>`
      : `<a href="../">回到课程目录 →</a>`;
    return `<div class="chapter-pager">${prevLink}${nextLink}</div>`;
  }

  function switchSection(id) {
    const sec = cfg.sections.find((s) => s.id === id);
    if (!sec) return;
    stopAllAnims();
    $$(".nav-link").forEach((link) => {
      const active = link.dataset.sec === id;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });

    const main = $("#content");
    main.scrollTop = 0;
    if (sec.isExercise) {
      main.innerHTML = `<div class="section-head"><span class="section-eyebrow">${esc(cfg.chapterNum)}</span></div>
        <h2 class="section-title">${esc(sec.title)}</h2>
        <p class="section-lead">${esc(sec.lead)}</p>
        ${renderExercises()}
        ${renderPager()}`;
      attachExercises(main);
    } else {
      main.innerHTML = `<div class="section-head"><span class="section-eyebrow">${esc(cfg.chapterNum)}</span></div>
        <h2 class="section-title">${esc(sec.title)}</h2>
        <p class="section-lead">${esc(sec.lead)}</p>
        ${(sec.blocks || []).map((b, i) => renderBlock(b, i)).join("")}
        ${renderPager()}`;
      attachCodeBlocks(main);
      attachStepAnims(main, sec.blocks || []);
    }
    history.replaceState(null, "", "#" + id);
  }

  function buildNav() {
    const list = $("#nav-list");
    list.innerHTML = cfg.sections
      .map(
        (s, i) => `<li>
          <button type="button" class="nav-link" data-sec="${esc(s.id)}">
            <span class="nav-idx">${String(i + 1).padStart(2, "0")}</span>
            <span>${esc(s.title)}</span>
            <span class="nav-check">✓</span>
          </button>
        </li>`
      )
      .join("");
    list.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".nav-link");
      if (btn) switchSection(btn.dataset.sec);
    });
  }

  function init() {
    loadState();
    buildNav();
    updateScore();
    const initial = location.hash.replace("#", "") || cfg.sections[0].id;
    switchSection(cfg.sections.some((s) => s.id === initial) ? initial : cfg.sections[0].id);

    if (runner) {
      runner.onStatus(updateStatusBadge);
      setTimeout(() => {
        runner.preload().catch(() => {});
      }, 400);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
