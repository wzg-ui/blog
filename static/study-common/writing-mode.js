(() => {
  const editors = new WeakMap();
  const prefix = `study-handouts:draft:${location.pathname.replace(/(?:index\.html)?\/?$/, "/")}:`;

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function write(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {}
  }

  function bind(editor, key, source, labels, title, run, clearOutput, langLabel) {
    if (editors.has(editor)) return;
    const starter = editor.value;
    const storageKey = prefix + key;
    let mode = read(storageKey + ":mode") === "1" ? 1 : 0;
    const defaults = [starter, ""];
    const drafts = defaults.map((value, index) => read(`${storageKey}:${index}`) ?? value);

    const bar = document.createElement("div");
    bar.className = "writing-modes";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "练习方式");

    const reference = document.createElement("details");
    reference.className = "writing-reference";
    const summary = document.createElement("summary");
    summary.textContent = title;
    const pre = document.createElement("pre");
    const code = document.createElement("code");
    code.textContent = source;
    pre.append(code);
    reference.append(summary, pre);
    editor.before(bar, reference);
    reference.open = mode === 1;
    if (!editor.labels?.length && !editor.hasAttribute("aria-label")) {
      editor.setAttribute("aria-label", langLabel || "代码");
    }

    const buttons = labels.map((label, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn";
      button.textContent = label;
      button.setAttribute("aria-pressed", String(index === mode));
      bar.append(button);
      return button;
    });
    editor.value = drafts[mode];

    editor.addEventListener("input", () => {
      drafts[mode] = editor.value;
      write(`${storageKey}:${mode}`, editor.value);
    });
    buttons.forEach((button, index) => {
      button.addEventListener("click", () => {
        if (index === mode || (run && run.disabled)) return;
        buttons[mode].setAttribute("aria-pressed", "false");
        mode = index;
        write(storageKey + ":mode", String(mode));
        button.setAttribute("aria-pressed", "true");
        editor.value = drafts[mode];
        reference.open = mode === 1;
        clearOutput();
      });
    });
    editors.set(editor, () => {
      editor.value = drafts[mode] = defaults[mode];
      write(`${storageKey}:${mode}`, null);
    });
  }

  function clear(output) {
    output.className = "code-output";
    output.replaceChildren();
  }

  window.HandoutWriting = {
    bindExample(editor, block, langLabel) {
      const run = block.querySelector(".btn-run");
      if (!run || editor.readOnly) return;
      const source = editor.value;
      let fingerprint = 0;
      for (const ch of source) fingerprint = (Math.imul(fingerprint, 31) + ch.codePointAt(0)) | 0;
      const name = block.querySelector(".code-name")?.textContent || "example";
      bind(
        editor,
        `example:${name}:${fingerprint}`,
        source,
        ["示例代码", "照着写"],
        "完整示例代码",
        run,
        () => clear(block.querySelector(".code-output")),
        langLabel
      );
    },
    bindExercises(root, exercises, langLabel) {
      for (const exercise of exercises) {
        if (exercise.type !== "code") continue;
        const editor = root.querySelector(`[data-code-input="${exercise.id}"]`);
        if (!editor) continue;
        const card = editor.closest(".exercise");
        const output = card.querySelector("[data-code-output]");
        const run = card.querySelector(".btn-ex-run");
        bind(
          editor,
          `exercise:${exercise.id}`,
          exercise.referenceCode ?? exercise.starterCode,
          ["照着写", "从空白写"],
          "完整参考代码",
          run,
          () => clear(output),
          langLabel
        );
      }
    },
    reset(editor, initialValue) {
      const reset = editors.get(editor);
      if (reset) reset();
      else editor.value = initialValue;
    },
  };
})();
