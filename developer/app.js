"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const id = document.querySelector("main[data-tool]").dataset.tool;
  if (!id) {
    $("findTool").oninput = (e) => {
      const q = e.target.value.toLowerCase().trim();
      for (const tile of document.querySelectorAll(".tile"))
        tile.hidden = !tile.textContent.toLowerCase().includes(q);
      for (const group of document.querySelectorAll("main section"))
        group.hidden = !group.querySelector(".tile:not([hidden])");
      $("empty").hidden = !!document.querySelector(".tile:not([hidden])");
    };
    return;
  }
  const tool = catalog.find((t) => t.id === id);
  function el(tag, parent, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  }
  const fields = tool.fields.map(([name, value], i) => {
    const label = el("label", $("fields"), name);
    const field = el(
      Array.isArray(value)
        ? "select"
        : i === 0 || name === "After"
          ? "textarea"
          : "input",
      label,
    );
    if (Array.isArray(value))
      for (const v of value) field.add(new Option(v, v));
    else field.value = value;
    field.spellcheck = false;
    field.autocomplete = "off";
    return field;
  });
  const result = $("result"),
    message = $("message"),
    copy = $("copy"),
    save = $("save");
  let revision = 0;
  function clear() {
    revision++;
    result.textContent = message.textContent = "";
    copy.hidden = save.hidden = true;
  }
  async function run() {
    clear();
    const current = revision;
    try {
      const args = fields.map((f) => f.value);
      ensure(
        args.every((s) => s.length > 0),
        "Fill in each field first.",
      );
      ensure(
        args.every((s) => s.length <= 500000),
        "Use up to 500,000 characters per field.",
      );
      const output = await tool.run(...args);
      if (current !== revision) return;
      ensure(typeof output === "string", "No result for this input.");
      result.textContent = output;
      message.textContent = output.length ? "" : "Empty result";
      copy.hidden = save.hidden = !output;
    } catch (e) {
      if (current === revision) message.textContent = e.message;
    }
  }
  el("button", $("controls"), "Run").type = "submit";
  for (const [label, fn] of [
    [
      "Example",
      () => {
        fields.forEach((f, i) => {
          const v = tool.fields[i][1];
          f.value = Array.isArray(v) ? v[0] : v;
        });
        run();
      },
    ],
    [
      "Clear",
      () => {
        fields.forEach((f) => {
          if (f.tagName !== "SELECT") f.value = "";
        });
        clear();
        fields[0].focus();
      },
    ],
  ]) {
    const button = el("button", $("controls"), label);
    button.type = "button";
    button.onclick = fn;
  }
  $("inputs").onsubmit = (e) => {
    e.preventDefault();
    run();
  };
  $("inputs").oninput = clear;
  $("inputs").onkeydown = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      run();
    }
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(result.textContent);
      message.textContent = "Copied.";
    } catch {
      window.getSelection().selectAllChildren(result);
      message.textContent = "Result selected. Use Copy on your device.";
    }
  };
  save.onclick = () => {
    const a = document.createElement("a");
    a.download = id + ".txt";
    a.href = URL.createObjectURL(
      new Blob([result.textContent], { type: "text/plain;charset=utf-8" }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  run();
})();
