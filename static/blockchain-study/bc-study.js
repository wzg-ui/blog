/* 区块链导论 · 交互学习站公共脚本（KaTeX + Mermaid + 进度打卡 + 4 个交互小实验） */
(() => {
  "use strict";

  // 1. 渲染 KaTeX 公式（优先使用本地 /katex/）
  function initKaTeX() {
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true },
        ],
        ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"],
        ignoredClasses: ["mermaid"],
        throwOnError: false,
      });
    }
  }

  // 2. 渲染 Mermaid 图（使用本地 /mermaid/mermaid.min.js）
  function initMermaid() {
    if (window.mermaid) {
      window.mermaid.initialize({
        startOnLoad: false,
        theme: "base",
        securityLevel: "loose",
        themeVariables: {
          fontFamily: '"Microsoft YaHei", "PingFang SC", system-ui, sans-serif',
          primaryColor: "#e5f1e8",
          primaryTextColor: "#182923",
          primaryBorderColor: "#11654c",
          lineColor: "#43584f",
          secondaryColor: "#f6f8f5",
          tertiaryColor: "#fef3c7",
        },
        flowchart: { htmlLabels: false, curve: "basis" },
      });
      const nodes = document.querySelectorAll(".mermaid");
      if (nodes.length > 0) {
        try {
          const p = window.mermaid.run({ nodes });
          if (p && typeof p.catch === "function") {
            p.catch((err) => console.warn("Mermaid render warning:", err));
          }
        } catch (err) {
          console.warn("Mermaid init error:", err);
        }
      }
    }
  }

  // 3. 本章复习打卡进度（兼容 /study/ 总进度条格式：study-summary:bc-ch{1..11}）
  function initQuizProgress() {
    const chKey = document.body.dataset.bcSummaryKey;
    if (!chKey) return;
    const boxes = Array.from(document.querySelectorAll(".bc-quiz-check"));
    const stateKey = "bc-state:" + chKey;
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(stateKey) || "{}") || {};
    } catch {
      saved = {};
    }

    function updateSummary() {
      let done = 0;
      boxes.forEach((b) => {
        const item = b.closest(".bc-quiz-item");
        if (b.checked) done++;
        if (item) item.classList.toggle("is-done", b.checked);
      });
      const total = boxes.length || 1;
      const pct = Math.round((done / total) * 100);
      const sideTxt = document.getElementById("bc-side-progress-text");
      const sideFill = document.getElementById("bc-side-progress-fill");
      const quizTxt = document.getElementById("bc-quiz-score");
      if (sideTxt) sideTxt.textContent = `本章复习进度：${done} / ${total} 项 (${pct}%)`;
      if (sideFill) sideFill.style.width = pct + "%";
      if (quizTxt) quizTxt.textContent = `${done} / ${total} 已掌握`;
      try {
        localStorage.setItem(stateKey, JSON.stringify(saved));
        localStorage.setItem("study-summary:" + chKey, JSON.stringify({ correct: done, total }));
      } catch {}
    }

    boxes.forEach((b) => {
      const id = b.dataset.qid;
      if (saved[id]) b.checked = true;
      b.addEventListener("change", () => {
        saved[id] = b.checked;
        updateSummary();
      });
    });

    const markAll = document.getElementById("bc-mark-all-btn");
    if (markAll) {
      markAll.addEventListener("click", () => {
        boxes.forEach((b) => {
          b.checked = true;
          saved[b.dataset.qid] = true;
        });
        updateSummary();
      });
    }

    updateSummary();
  }

  // SHA-256 辅助函数（浏览器原生 Web Crypto）
  async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function bitDiffCount(hexA, hexB) {
    let diff = 0;
    for (let i = 0; i < hexA.length; i++) {
      let v = parseInt(hexA[i], 16) ^ parseInt(hexB[i], 16);
      while (v) {
        diff += v & 1;
        v >>= 1;
      }
    }
    return diff;
  }

  // 4. 实验 ①：你真的需要区块链吗？（交互决策树）
  function initDecisionLab() {
    const root = document.getElementById("lab-decision-tree");
    if (!root) return;
    const questions = [
      { id: "q1", text: "1. 你的系统需要持久化存储共享状态吗？", yes: "q2", no: { res: "不需要区块链", desc: "普通无状态接口或一次性计算即可，完全没必要引入账本。" } },
      { id: "q2", text: "2. 会有多个独立主体向这个状态写入数据吗？", yes: "q3", no: { res: "不需要区块链", desc: "单方写入直接用单机/云数据库（如 MySQL / PostgreSQL / SQLite），速度最快、成本最低。" } },
      { id: "q3", text: "3. 能否使用一个始终在线、各方都绝对信任的第三方（TTP）？", yes: { res: "不需要区块链", desc: "既然大家都信得过同一个中心平台（如教务处、支付宝），中心化数据库永远是效率之王。" }, no: "q4" },
      { id: "q4", text: "4. 所有写入方的现实身份都是已知且可登记的吗？", yes: "q5", no: { res: "无许可公有链（Public Permissionless）", desc: "陌生人匿名参与，需靠 PoW/PoS 经济激励与原生代币防女巫攻击（如比特币、以太坊）。" } },
      { id: "q5", text: "5. 这些已知身份的写入方彼此之间完全信任、绝不反悔或扯皮吗？", yes: { res: "不需要区块链", desc: "用普通共享数据库或 Git 协作就够了，无需承担共识通信开销。" }, no: "q6" },
      { id: "q6", text: "6. 需要向社会公众公开独立验证账本吗？", yes: { res: "公开许可链（Public Permissioned）", desc: "许可节点写入，社会公众只读验真（例如公开溯源、政务公示）。" }, no: { res: "私有许可链 / 联盟链（Private / Consortium）", desc: "最适合国内合规场景！身份准入、无代币、高性能、隐私可控（例如银行联盟链、加密记忆私链）。" } },
    ];
    const qMap = Object.fromEntries(questions.map((q) => [q.id, q]));
    const histEl = document.getElementById("dt-history");
    const qEl = document.getElementById("dt-question");
    const outEl = document.getElementById("dt-result");
    const btnYes = document.getElementById("dt-yes");
    const btnNo = document.getElementById("dt-no");
    const btnReset = document.getElementById("dt-reset");

    let cur = "q1";
    let trail = [];

    function render() {
      histEl.innerHTML = trail.length
        ? trail.map((t) => `<div>• ${t}</div>`).join("")
        : "<span style='color:var(--text-muted)'>点击下方“是 / 否”开始逐关排查……</span>";
      if (typeof cur === "string") {
        qEl.textContent = qMap[cur].text;
        btnYes.disabled = false;
        btnNo.disabled = false;
        outEl.style.display = "none";
      } else {
        qEl.textContent = "✅ 已得出架构选型结论";
        btnYes.disabled = true;
        btnNo.disabled = true;
        outEl.style.display = "block";
        outEl.innerHTML = `<strong>推荐结论：${cur.res}</strong><br>${cur.desc}`;
      }
    }

    function step(choice) {
      if (typeof cur !== "string") return;
      const q = qMap[cur];
      trail.push(`${q.text} → <strong>${choice === "yes" ? "是" : "否"}</strong>`);
      cur = q[choice];
      render();
    }

    btnYes.addEventListener("click", () => step("yes"));
    btnNo.addEventListener("click", () => step("no"));
    btnReset.addEventListener("click", () => {
      cur = "q1";
      trail = [];
      render();
    });
    render();
  }

  // 5. 实验 ②：哈希雪崩与简易 PoW 演示
  function initHashLab() {
    const root = document.getElementById("lab-hash-avalanche");
    if (!root) return;
    const inA = document.getElementById("hash-a");
    const inB = document.getElementById("hash-b");
    const outA = document.getElementById("hash-out-a");
    const outB = document.getElementById("hash-out-b");
    const stat = document.getElementById("hash-diff-stat");
    const powBtn = document.getElementById("pow-run-btn");
    const powOut = document.getElementById("pow-out");

    async function update() {
      const ha = await sha256Hex(inA.value);
      const hb = await sha256Hex(inB.value);
      const diff = bitDiffCount(ha, hb);
      const pct = ((diff / 256) * 100).toFixed(1);
      outA.textContent = ha;
      outB.textContent = hb;
      stat.innerHTML = diff === 0
        ? `<span class="bc-ok">内容完全一致：256 位哈希差异 0 位 (0.0%)</span>`
        : `<span class="bc-bad">检测到改动！</span> 仅改动文字，256 个二进制位中有 <strong>${diff} 位（${pct}%）</strong> 发生翻转（理论理想雪崩率 ≈ 50%）。`;
    }

    inA.addEventListener("input", update);
    inB.addEventListener("input", update);
    update();

    if (powBtn) {
      powBtn.addEventListener("click", async () => {
        powBtn.disabled = true;
        powOut.textContent = "正在尝试随机数 nonce，寻找开头为 000 的 SHA-256 哈希……";
        const base = inA.value || "block";
        const t0 = performance.now();
        let nonce = 0;
        let h = "";
        while (nonce < 50000) {
          h = await sha256Hex(base + "|" + nonce);
          if (h.startsWith("000")) break;
          nonce++;
        }
        const ms = (performance.now() - t0).toFixed(1);
        powOut.innerHTML = `✅ 找到合法解！<br><code>nonce = ${nonce}</code>，耗时 <strong>${ms} ms</strong>（验证只需算 <strong>1 次</strong>哈希）<br><span class="bc-mono">${h}</span>`;
        powBtn.disabled = false;
      });
    }
  }

  // 6. 实验 ③：Merkle 树验证路径演示（4 笔交易简化直观版）
  function initMerkleLab() {
    const root = document.getElementById("lab-merkle");
    if (!root) return;
    const inputs = [0, 1, 2, 3].map((i) => document.getElementById("mk-tx-" + i));
    const treeEl = document.getElementById("mk-tree");
    const infoEl = document.getElementById("mk-info");
    let targetIdx = 2;

    async function render() {
      const vals = inputs.map((el) => el.value);
      const leaves = await Promise.all(vals.map((v) => sha256Hex(v)));
      const h01 = await sha256Hex(leaves[0] + leaves[1]);
      const h23 = await sha256Hex(leaves[2] + leaves[3]);
      const rootHash = await sha256Hex(h01 + h23);

      const proofSiblingLeaf = targetIdx ^ 1;
      const proofParentSibling = targetIdx < 2 ? "h23" : "h01";
      const s = (h) => h.slice(0, 8) + "…";

      treeEl.innerHTML = `
        <div class="bc-merkle-level">
          <div class="bc-mnode is-root"><strong>Root (区块头)</strong><br><span class="bc-mono">${s(rootHash)}</span></div>
        </div>
        <div class="bc-merkle-level">
          <div class="bc-mnode ${proofParentSibling === "h01" ? "is-proof" : ""}"><strong>H01</strong><br><span class="bc-mono">${s(h01)}</span>${proofParentSibling === "h01" ? "<br>★ 需提供的路径哈希" : ""}</div>
          <div class="bc-mnode ${proofParentSibling === "h23" ? "is-proof" : ""}"><strong>H23</strong><br><span class="bc-mono">${s(h23)}</span>${proofParentSibling === "h23" ? "<br>★ 需提供的路径哈希" : ""}</div>
        </div>
        <div class="bc-merkle-level">
          ${leaves.map((h, i) => {
            const cls = i === targetIdx ? "is-target" : (i === proofSiblingLeaf ? "is-proof" : "");
            const tag = i === targetIdx ? "✓ 待验证交易" : (i === proofSiblingLeaf ? "★ 需提供的兄弟哈希" : "无需下载");
            return `<button type="button" class="bc-mnode ${cls}" data-idx="${i}"><strong>Tx${i}</strong><br><span class="bc-mono">${s(h)}</span><br>${tag}</button>`;
          }).join("")}
        </div>
      `;

      treeEl.querySelectorAll("button[data-idx]").forEach((b) => {
        b.addEventListener("click", () => {
          targetIdx = Number(b.dataset.idx);
          render();
        });
      });

      const sibName = `H(Tx${proofSiblingLeaf})`;
      const pName = proofParentSibling.toUpperCase();
      infoEl.innerHTML = `当前验证 <strong>Tx${targetIdx}</strong>：手机轻节点无需下载其余 3 笔原文，全节点只需回传 <strong>2 个哈希（${sibName} 与 ${pName}）</strong>，即可重算并比对区块头 <code>Root = ${rootHash.slice(0, 16)}…</code>。若扩展到 100 万笔交易，也只需 <strong>⌈log₂(10⁶)⌉ = 20 个哈希（不到 1 KB）</strong>！`;
    }

    inputs.forEach((el) => el.addEventListener("input", render));
    render();
  }

  // 7. 实验 ④：PBFT n >= 3f+1 与 Raft 容错计算器
  function initPbftLab() {
    const root = document.getElementById("lab-pbft");
    if (!root) return;
    const nRange = document.getElementById("pbft-n");
    const fRange = document.getElementById("pbft-f");
    const nVal = document.getElementById("pbft-n-val");
    const fVal = document.getElementById("pbft-f-val");
    const out = document.getElementById("pbft-out");

    function render() {
      const n = Number(nRange.value);
      const f = Number(fRange.value);
      nVal.textContent = n;
      fVal.textContent = f;
      const pbftMaxF = Math.floor((n - 1) / 3);
      const raftMaxF = Math.floor((n - 1) / 2);
      const pbftOk = n >= 3 * f + 1;
      const raftOk = n >= 2 * f + 1;
      const pbftMsgs = 2 * n * (n - 1);
      const raftMsgs = 2 * (n - 1);
      out.innerHTML = `
        <div>• <strong>PBFT（抗恶意撒谎/拜占庭故障，需 n ≥ 3f+1）</strong>：当前 <code>${n} ≥ ${3 * f + 1}</code> → ${pbftOk ? '<span class="bc-ok">安全可达成共识 ✓</span>' : '<span class="bc-bad">不安全！恶节点过多 ✗</span>'}（本规模最多容忍 <strong>${pbftMaxF}</strong> 个拜占庭节点）</div>
        <div>• <strong>Raft（仅抗宕机不抗撒谎/CFT，需 n ≥ 2f+1）</strong>：当前 <code>${n} ≥ ${2 * f + 1}</code> → ${raftOk ? '<span class="bc-ok">可正常选举出块 ✓</span>' : '<span class="bc-bad">无法凑够法定多数 ✗</span>'}（本规模最多容忍 <strong>${raftMaxF}</strong> 台机器宕机）</div>
        <div>• <strong>单轮消息通信量估算</strong>：PBFT <code>O(n²)</code> ≈ <strong>${pbftMsgs}</strong> 条消息 ｜ Raft <code>O(n)</code> ≈ <strong>${raftMsgs}</strong> 条消息（节点翻倍时，PBFT 流量暴涨 4 倍！）</div>
      `;
    }

    nRange.addEventListener("input", render);
    fRange.addEventListener("input", render);
    render();
  }

  // 8. 四重视角筛选条（全部 / 大白话 / 计算机技术 / 金融科技 / 模型算法）
  function initLensSwitch() {
    const blocks = document.querySelectorAll("[data-bc-lens]");
    if (blocks.length === 0) return;

    const storageKey = "bc-lens-mode";
    const modes = [
      { id: "all", label: "全部视角" },
      { id: "plain", label: "大白话" },
      { id: "cs", label: "计算机技术" },
      { id: "fintech", label: "金融科技" },
      { id: "algo", label: "模型算法" },
    ];

    const bar = document.createElement("div");
    bar.className = "bc-lens-bar";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "学习视角筛选");
    bar.innerHTML = `<span class="bc-lens-label">视角筛选：</span>` + modes.map((m) =>
      `<button type="button" class="bc-lens-btn" data-lens="${m.id}">${m.label}</button>`
    ).join("");

    const hero = document.querySelector(".bc-hero");
    if (hero && hero.parentNode) {
      hero.insertAdjacentElement("afterend", bar);
    } else {
      const main = document.querySelector(".bc-main");
      if (main) main.prepend(bar);
    }

    const buttons = Array.from(bar.querySelectorAll(".bc-lens-btn"));

    function apply(mode) {
      const valid = modes.some((m) => m.id === mode) ? mode : "all";
      document.body.dataset.activeLens = valid;
      buttons.forEach((btn) => {
        const active = btn.dataset.lens === valid;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      try {
        localStorage.setItem(storageKey, valid);
      } catch {}
    }

    let initial = "all";
    try {
      initial = localStorage.getItem(storageKey) || "all";
    } catch {}
    apply(initial);

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => apply(btn.dataset.lens));
    });
  }

  // 9. 课件原图点击放大灯箱（支持 Esc / 点空白 / 右上角 × 关闭）
  function initLightbox() {
    const imgs = document.querySelectorAll('img[data-bc-lightbox="1"]');
    if (!imgs.length) return;
    const overlay = document.createElement("div");
    overlay.className = "bc-lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML = '<button type="button" class="bc-lightbox-close" aria-label="关闭大图">×</button><img alt="PPT 原图放大预览">';
    document.body.appendChild(overlay);
    const bigImg = overlay.querySelector("img");
    const closeBtn = overlay.querySelector(".bc-lightbox-close");

    function close() {
      overlay.classList.remove("is-open");
      bigImg.removeAttribute("src");
    }

    imgs.forEach((img) => {
      const baseSrc = img.getAttribute("src");
      let retries = 0;

      img.addEventListener("error", () => {
        if (retries < 2) {
          retries++;
          setTimeout(() => {
            const sep = baseSrc.includes("?") ? "&" : "?";
            img.src = `${baseSrc}${sep}retry=${retries}`;
          }, 500 * retries);
          return;
        }
        const fig = img.closest(".bc-slide-fig");
        if (!fig || fig.querySelector(".bc-slide-retry")) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bc-slide-retry";
        btn.textContent = "图片加载失败，点击重试加载";
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          retries = 0;
          const sep = baseSrc.includes("?") ? "&" : "?";
          img.src = `${baseSrc}${sep}t=${Date.now()}`;
          btn.remove();
        });
        fig.appendChild(btn);
      });

      img.addEventListener("click", () => {
        bigImg.src = img.currentSrc || img.src;
        bigImg.alt = img.alt || "PPT 原图";
        overlay.classList.add("is-open");
      });
    });

    closeBtn.addEventListener("click", close);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && overlay.classList.contains("is-open")) close();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initKaTeX();
    initMermaid();
    initQuizProgress();
    initDecisionLab();
    initHashLab();
    initMerkleLab();
    initPbftLab();
    initLensSwitch();
    initLightbox();
  });
})();
