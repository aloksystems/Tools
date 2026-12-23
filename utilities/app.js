"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const id = document.querySelector("main[data-tool]").dataset.tool;
  if (!id) {
    $("findTool").oninput = (e) => {
      const q = e.target.value.trim().toLowerCase();
      for (const link of document.querySelectorAll(".tile"))
        link.hidden = !link.textContent.toLowerCase().includes(q);
      for (const group of document.querySelectorAll("main section"))
        group.hidden = !group.querySelector(".tile:not([hidden])");
      $("empty").hidden = !!document.querySelector(".tile:not([hidden])");
    };
    return;
  }
  const tool = catalog.find((t) => t.id === id);
  const form = $("inputs"),
    result = $("result"),
    message = $("message"),
    copy = $("copy");
  const el = (tag, parent, text) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    parent.append(n);
    return n;
  };
  const fields = tool.fields.map((spec) => {
    const label = el("label", $("fields"), spec.label);
    const input = el(
      ["textarea", "select"].includes(spec.type) ? spec.type : "input",
      label,
    );
    if (input.tagName === "INPUT") input.type = spec.type;
    if (spec.items)
      for (const item of spec.items) input.add(new Option(item, item));
    if (spec.type === "file") input.accept = "image/png,image/jpeg,image/webp";
    for (const key of ["min", "max", "step", "value"])
      if (spec[key] !== undefined) input[key] = spec[key];
    input.required = true;
    return input;
  });
  function button(label, click) {
    const b = el("button", $("controls"), label);
    b.type = "button";
    b.onclick = click;
    return b;
  }
  const values = () =>
    fields.map((f) => (f.type === "number" ? f.valueAsNumber : f.value));
  function fail(error) {
    result.replaceChildren();
    copy.hidden = true;
    message.textContent = error.message;
  }
  function display(data) {
    result.replaceChildren();
    message.textContent = "";
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === "number" && !Number.isFinite(value))
        throw Error("Undefined result. Check divisors, ranges and signs.");
      const row = el("div", result);
      el("small", row, key);
      const text =
        typeof value !== "number"
          ? value
          : Math.abs(value) >= 1e12 ||
              (value !== 0 && Math.abs(value) < 0.000001)
            ? value.toPrecision(8)
            : value.toLocaleString("en-IN", {
                maximumFractionDigits:
                  tool.section === "Money" && Math.abs(value) >= 0.01 ? 2 :
                    tool.section === "Unit conversions" ? 12 : 6,
              });
      el("strong", row, text);
      if (key === "Hex")
        el("div", row).style.cssText =
          "height:50px;border-radius:10px;background:" + value;
    }
    copy.hidden = false;
  }
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(result.innerText);
      message.textContent = "Copied.";
    } catch {
      window.getSelection().selectAllChildren(result);
      message.textContent = "Result selected. Use Copy on your device.";
    }
  };
  form.onsubmit = (e) => e.preventDefault();
  if (tool.calculate) {
    function update() {
      if (!fields.every((f) => f.validity.valid))
        return fail(Error("Check the highlighted fields and allowed ranges."));
      try {
        display(tool.calculate(...values()));
      } catch (e) {
        fail(e);
      }
    }
    form.oninput = update;
    if (tool.section === "Quick picks" || id === "random-name-generator") button("Generate again", update);
    if (fields.length)
      button("Reset examples", () => {
        fields.forEach((f, i) => (f.value = tool.fields[i].value));
        update();
      });
    if (id === "world-clock") {
      form.hidden = true;
      form.parentElement.classList.add("clock");
      setInterval(update, 1000);
    }
    update();
  } else if (id === "qr-scanner") {
    let request = 0;
    fields[0].onchange = async () => {
      const file = fields[0].files[0],
        token = ++request;
      fail(Error(file ? "Reading image…" : "Select a QR image."));
      if (!file) return;
      let image;
      try {
        image = await createImageBitmap(file);
        if (token !== request) return;
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 2048 / Math.max(image.width, image.height));
        const w = (canvas.width = Math.max(1, Math.round(image.width * scale))),
          h = (canvas.height = Math.max(1, Math.round(image.height * scale)));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(image, 0, 0, w, h);
        const code = jsQR(ctx.getImageData(0, 0, w, h).data, w, h);
        if (code) display({ "Decoded text": code.data });
        else
          fail(
            Error(
              "No QR code found. Try cropping closer or using a clearer image.",
            ),
          );
      } catch {
        if (token === request)
          fail(Error("Unable to read this image. Try PNG or JPEG."));
      } finally {
        image?.close();
      }
    };
    message.textContent = "Select a PNG, JPEG or WebP image.";
  } else {
    const watch = id === "stopwatch",
      pom = id === "pomodoro-timer",
      target = id === "countdown-timer";
    let interval = null,
      started = 0,
      base = 0,
      rest = false;
    const start = button("Start", toggle);
    button("Reset", () => {
      rest = false;
      reset();
    });
    const laps = el("ol", form);
    if (watch)
      button("Lap", () => {
        if (interval !== null) el("li", laps, format(read()));
      });
    function format(ms) {
      const n = watch ? Math.floor(ms / 1000) : Math.ceil(ms / 1000);
      const pad = (x) => String(x).padStart(2, "0");
      return (
        [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60]
          .map(pad)
          .join(":") + (watch ? "." + pad(Math.floor(ms / 10) % 100) : "")
      );
    }
    const label = () =>
      pom ? (rest ? "Break" : "Focus") : watch ? "Elapsed" : "Remaining";
    function read() {
      const delta = Date.now() - started;
      return Math.max(0, base + (watch ? delta : -delta));
    }
    function stop() {
      clearInterval(interval);
      interval = null;
      fields.forEach((f) => (f.disabled = false));
    }
    function reset() {
      stop();
      laps.replaceChildren();
      start.textContent = "Start";
      start.disabled = false;
      const [a, b] = values();
      base = watch
        ? 0
        : target
          ? Date.parse(a) - Date.now()
          : pom
            ? (rest ? b : a) * 60000
            : (a * 60 + b) * 1000;
      if (!form.checkValidity() || (!watch && !(base > 0))) {
        start.disabled = true;
        return fail(
          Error(
            target
              ? "Choose a future date and time."
              : "Enter a valid positive duration.",
          ),
        );
      }
      display({ [label()]: format(base) });
    }
    function tick() {
      const ms = read();
      result.querySelector("strong").textContent = format(ms);
      if (!watch && ms === 0) {
        stop();
        const finished = label();
        if (pom) rest = !rest;
        reset();
        if (!pom) display({ Remaining: "00:00:00" });
        message.textContent =
          (pom ? finished : "Countdown") +
          " complete." +
          (pom ? " Start " + label().toLowerCase() + " when ready." : "");
      }
    }
    function toggle() {
      if (interval !== null) {
        base = read();
        stop();
        start.textContent = "Resume";
        return;
      }
      if (target) {
        reset();
        if (start.disabled) return;
      } else if (!watch && start.textContent === "Start") reset();
      started = Date.now();
      start.textContent = target ? "Stop" : "Pause";
      fields.forEach((f) => (f.disabled = true));
      message.textContent = "";
      interval = setInterval(tick, watch ? 35 : 200);
    }
    form.oninput = reset;
    reset();
  }
})();
