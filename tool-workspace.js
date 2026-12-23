(() => {
  const $ = (s) => document.querySelector(s),
    find = $("#findTool");
  if (find) {
    find.oninput = () => {
      let count = 0;
      for (const a of document.querySelectorAll(".tile")) {
        a.hidden = !a.textContent
          .toLowerCase()
          .includes(find.value.toLowerCase().trim());
        if (!a.hidden) count++;
      }
      for (const s of document.querySelectorAll("main section"))
        s.hidden = !s.querySelector(".tile:not([hidden])");
      $("#empty").hidden = !!count;
    };
    return;
  }
  const tool = catalog.find((t) => t.id === $("main").dataset.tool),
    form = $("#editor"),
    fields = $("#controls"),
    run = $("#run"),
    save = $("#save"),
    copy = $("#copy"),
    view = $("#preview"),
    msg = $("#message");
  let url,
    epoch = 0;
  function clear() {
    epoch++;
    URL.revokeObjectURL(url);
    view.replaceChildren();
    copy.hidden = save.hidden = true;
    save.removeAttribute("href");
    msg.textContent = "Ready";
  }
  const input = {};
  function field(k, title, type = "text", value = "", opts = {}) {
    const label = document.createElement("label"),
      a = document.createElement(
        Array.isArray(type) ? "select" : type === "textarea" ? type : "input",
      );
    label.textContent = title;
    if (Array.isArray(type))
      type.forEach((v) => a.add(new Option(v, v, v === value, v === value)));
    else {
      if (type !== "textarea") a.type = type;
      if (type !== "file") a.defaultValue = value;
    }
    Object.assign(a, opts);
    a.id = "option-" + k;
    input[k] = a;
    label.append(a);
    fields.append(label);
    return a;
  }
  const job = setup(tool, field);
  const isCode = tool.id === "totp-generator";
  run.textContent = isCode ? "Generate code" : job.action;
  async function go() {
    clear();
    const version = epoch;
    const p = Object.fromEntries(
      Object.entries(input).map(([k, a]) => [
        k,
        a.type === "file"
          ? a.files[0]
          : ["range", "number"].includes(a.type)
            ? a.valueAsNumber
            : a.value,
      ]),
    );
    msg.textContent = "Working…";
    run.disabled = true;
    try {
      const { text, canvas, blob, name, info } = await job.run(p);
      if (epoch !== version) return;
      if (canvas) view.append(canvas);
      if (text != null) {
        view.textContent = text;
        copy.hidden = !text;
      }
      if (blob || text) {
        url = URL.createObjectURL(
          blob || new Blob([text], { type: "text/plain" }),
        );
        save.href = url;
        save.download = name || tool.id + ".txt";
        save.hidden = false;
      }
      msg.textContent = info || "Ready to download";
    } catch (e) {
      if (epoch === version) msg.textContent = e.message;
    } finally {
      if (epoch === version) run.disabled = false;
    }
  }
  let timer;
  form.oninput = () => {
    clearTimeout(timer);
    clear();
    run.disabled = false;
    if (job.live && form.checkValidity()) timer = setTimeout(go, 180);
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    clearTimeout(timer);
    go();
  };
  function reset() {
    clearTimeout(timer);
    clear();
    run.disabled = false;
  }
  form.onreset = reset;
  window.addEventListener("pagehide", () => form.reset());
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(view.textContent);
      msg.textContent = "Copied";
    } catch {
      msg.textContent = "Select the result and copy manually.";
    }
  };
  if (job.start) go();
})();
