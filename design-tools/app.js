"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const id = document.querySelector("main[data-tool]").dataset.tool;
  if (!id) {
    const groups = document.querySelectorAll("main section");
    $("findTool").oninput = (e) => {
      const q = e.target.value.trim().toLowerCase();
      for (const link of document.querySelectorAll(".tile"))
        link.hidden = !link.textContent.toLowerCase().includes(q);
      for (const group of groups)
        group.hidden = !group.querySelector(".tile:not([hidden])");
      $("empty").hidden = !!document.querySelector(".tile:not([hidden])");
    };
    return;
  }
  const tool = catalog.find((t) => t.id === id);
  const stage = $("stage"),
    output = $("output"),
    detail = $("detail"),
    message = $("message"),
    save = $("save"),
    copy = $("copy");
  const el = (tag, parent, text, cls) => {
    const n = document.createElement(tag);
    if (text !== undefined) n.textContent = text;
    if (cls) n.className = cls;
    parent.append(n);
    return n;
  };
  const fields = {},
    initial = [],
    params = {};
  let timer,
    localFont,
    uploadVersion = 0,
    encoding = false;
  function fileField(label, accept, fn) {
    const wrap = el("label", $("fields"), label, "wide");
    const file = el("input", wrap);
    file.type = "file";
    file.accept = accept;
    file.onchange = async () => {
      const f = file.files[0];
      if (!f) return;
      const token = ++uploadVersion;
      try {
        await fn(f, token);
        if (token === uploadVersion) update();
      } catch (e) {
        if (token === uploadVersion) fail(e);
      }
    };
    initial.push(() => {
      file.value = "";
      uploadVersion++;
    });
  }
  if (tool.section === "SVG")
    fileField("Open SVG", ".svg,image/svg+xml", async (f, token) => {
      requireValue(f.size < 2000000, "Choose a file under 2 MB.");
      const text = await f.text();
      if (token === uploadVersion) fields.SVG.value = text;
    });
  if (id === "font-inspector")
    fileField(
      "Local font (optional)",
      ".woff,.woff2,.ttf,.otf",
      async (f, token) => {
        const face = await new FontFace(
          "LocalPreview",
          await f.arrayBuffer(),
        ).load();
        if (token !== uploadVersion) return;
        if (localFont) document.fonts.delete(localFont);
        localFont = face;
        document.fonts.add(face);
        if (!fields.Font.querySelector('[value="LocalPreview"]'))
          fields.Font.add(new Option("Uploaded font", "LocalPreview"));
        fields.Font.value = "LocalPreview";
      },
    );
  for (const [key, value] of Object.entries(tool.fields)) {
    const wide = [
      "SVG",
      "Sample",
      "Paragraph",
      "Title",
      "Label",
      "Multipliers",
    ].includes(key);
    const wrap = el("div", $("fields"), null, wide ? "wide" : "setting");
    const label = el("label", wrap, key);
    const select = Array.isArray(value) && typeof value[0] === "string";
    const field = el(
      select
        ? "select"
        : key === "SVG" || key === "Paragraph"
          ? "textarea"
          : "input",
      wrap,
    );
    field.id = "control-" + Object.keys(fields).length;
    label.htmlFor = field.id;
    fields[key] = field;
    if (select) {
      for (const v of value) field.add(new Option(v, v));
    } else if (Array.isArray(value)) {
      field.type = "number";
      field.min = value[1];
      field.max = value[2];
      field.step = value[3] || 1;
      field.value = value[0];
      field.required = true;
      if (value[2] <= 360) {
        const slider = el("input", wrap);
        slider.type = "range";
        slider.min = field.min;
        slider.max = field.max;
        slider.step = field.step;
        slider.value = value[0];
        slider.setAttribute("aria-label", key + " slider");
        slider.oninput = () => (field.value = slider.value);
        field.oninput = () => (slider.value = field.value);
        initial.push(() => (slider.value = value[0]));
      }
    } else if (/^#[0-9a-f]{6}$/i.test(value)) {
      const group = el("div", wrap, null, "picker");
      group.append(field);
      const color = el("input", group);
      color.type = "color";
      color.value = value;
      color.setAttribute("aria-label", "Pick " + key);
      field.value = value;
      field.maxLength = 7;
      field.pattern = "#[a-fA-F0-9]{6}";
      field.required = true;
      field.oninput = () => {
        if (field.validity.valid) color.value = field.value;
      };
      color.oninput = () => (field.value = color.value);
      initial.push(() => (color.value = value));
    } else {
      field.value = value;
      field.spellcheck = false;
    }
    const original = field.value;
    initial.push(() => (field.value = original));
  }
  const css = (name, rules) =>
    name +
    " {\n" +
    Object.entries(rules)
      .map(([k, v]) => "  " + k + ": " + v + ";")
      .join("\n") +
    "\n}";
  const apply = (node, rules) => {
    for (const [k, v] of Object.entries(rules)) node.style.setProperty(k, v);
  };
  function swatches(colors, names) {
    stage.className = "swatches";
    colors.forEach((c, i) => {
      const card = el("div", stage);
      card.style.background = c;
      card.style.color =
        contrast(c, "#ffffff") > contrast(c, "#000000") ? "white" : "black";
      if (names) el("span", card, names[i]);
      el("strong", card, c);
    });
  }
  function row(a, b) {
    const r = el("div", stage, null, "metric");
    el("span", r, a);
    el("strong", r, b);
    return a + ": " + b;
  }
  function design(p) {
    const component = styles(id, p);
    if (component) {
      const full = tool.section === "Backgrounds",
        headline = id === "text-shadow-generator",
        button = id === "css-button-generator";
      const sample = full
        ? stage
        : el(
            "div",
            stage,
            button ? p.Label : headline ? p.Sample : "",
            button ? "demo-button" : headline ? "headline" : "shape",
          );
      if (id === "glassmorphism-generator") stage.classList.add("glass");
      if (id === "neumorphism-generator") stage.style.background = p.Surface;
      apply(sample, component);
      return css(
        button
          ? ".button"
          : headline
            ? ".headline"
            : full
              ? ".background"
              : ".card",
        component,
      );
    }
    if (tool.format === "png" || id === "css-noise-generator") {
      const canvas = texture(id, p);
      detail.textContent = canvas.width + " × " + canvas.height + " px";
      if (id === "css-noise-generator") {
        const url = "url(" + canvas.toDataURL() + ")";
        stage.style.backgroundImage = url;
        return css(".noise", { "background-image": url });
      }
      stage.append(canvas);
      return detail.textContent;
    }
    if (tool.section === "SVG") {
      const { xml, inspect } = svgData(p.SVG, id);
      const img = el("img", stage);
      img.alt = "SVG preview";
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
      img.onerror = () => {
        if (stage.contains(img))
          fail(Error("The browser could not render this SVG."));
      };
      img.style.width = (p["Zoom (%)"] || 100) + "%";
      const size = (s) => new Blob([s]).size;
      detail.textContent =
        id === "svg-optimizer"
          ? size(p.SVG) + " → " + size(xml) + " bytes"
          : size(xml) + " bytes";
      return id === "svg-inspector" ? inspect : xml;
    }
    if (id === "color-picker" || id === "color-tools") {
      const c =
        p.Color ||
        mix(p["First color"], p["Second color"], p["Second color (%)"] / 100);
      const [h, s, l] = hsl(c);
      swatches(
        p.Color ? [c] : [p["First color"], c, p["Second color"]],
        p.Color ? undefined : ["Start", "Mix", "End"],
      );
      return css(":root", {
        "--color": c,
        "--color-rgb": "rgb(" + rgb(c).join(", ") + ")",
        "--color-hsl": "hsl(" + h + " " + s + "% " + l + "%)",
      });
    }
    if (id === "palette-generator") {
      const colors = palette(p.Base, p.Harmony);
      swatches(colors);
      return css(
        ":root",
        Object.fromEntries(colors.map((v, i) => ["--tone-" + (i + 1), v])),
      );
    }
    if (id === "contrast-checker") {
      const ratio = contrast(p.Foreground, p.Background);
      stage.style.background = p.Background;
      stage.style.color = p.Foreground;
      const sample = el("div", stage, null, "sample");
      el("strong", sample, p.Sample, "headline");
      el("div", sample, "Normal text is shown here at 16px.");
      detail.textContent = ratio.toFixed(3) + ":1";
      const verdict = (a, b) =>
        ratio >= b ? "AAA" : ratio >= a ? "AA" : "Fails AA";
      return (
        "WCAG contrast: " +
        detail.textContent +
        "\nNormal text: " +
        verdict(4.5, 7) +
        "\nLarge text: " +
        verdict(3, 4.5) +
        "\nForeground: " +
        p.Foreground +
        "\nBackground: " +
        p.Background
      );
    }
    if (id === "color-blindness-simulator") {
      const a = rgb(p.Color);
      const matrices = [
        [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
        [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
        [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
      ];
      const colors = [
        p.Color,
        ...matrices.map((m) =>
          hex([0, 3, 6].map((j) => a.reduce((t, v, i) => t + v * m[i + j], 0))),
        ),
      ];
      const names = ["Original", "Protanopia", "Deuteranopia", "Tritanopia"];
      swatches(colors, names);
      return colors.map((v, i) => names[i] + ": " + v).join("\n");
    }
    if (id === "font-pairing") {
      const box = el("div", stage, null, "sample");
      el("div", box, p.Title, "headline").style.fontFamily = p.Heading;
      el("div", box, p.Paragraph).style.fontFamily = p.Body;
      return (
        css("h1, h2", { "font-family": p.Heading }) +
        "\n" +
        css("body", { "font-family": p.Body })
      );
    }
    if (id === "font-inspector") {
      const rules = {
        "font-family": p.Font,
        "font-size": p.Size + "px",
        "font-weight": p.Weight,
        "letter-spacing": p.Tracking + "px",
        "line-height": p["Line height"],
      };
      apply(el("div", stage, p.Sample, "sample"), rules);
      if (p.Font === "LocalPreview")
        detail.textContent = "Define LocalPreview in your site’s @font-face.";
      return css(".sample", rules);
    }
    stage.className = "metrics";
    if (id === "type-scale") {
      const scale = {};
      for (let i = 4; i >= -1; i--) {
        const v = round(p["Base (px)"] * p.Ratio ** i);
        scale["--step-" + (i + 1)] = v + "px";
        el("div", stage, "Aa · " + v + "px").style.fontSize =
          Math.min(72, v) + "px";
      }
      detail.textContent = "Preview capped at 72px";
      return css(":root", scale);
    }
    if (id === "clamp-generator" || id === "responsive-font-calculator") {
      const f = fluidValues(p);
      const widths = [
        p["Min viewport"],
        p["Target width"] ||
          Math.round((p["Min viewport"] + p["Max viewport"]) / 2),
        p["Max viewport"],
      ];
      for (const w of widths) row(w + "px viewport", round(f.at(w)) + "px");
      if (p["Target width"])
        el("div", stage, "Sample text").style.fontSize =
          Math.min(90, f.at(p["Target width"])) + "px";
      return css(".fluid", { [p.Property || "font-size"]: f.css });
    }
    if (id === "px-to-rem" || id === "viewport-calculator")
      return Object.entries(units(p))
        .map(([u, v]) => row(u, v + u))
        .join("\n");
    if (id === "golden-ratio") {
      const phi = (1 + Math.sqrt(5)) / 2;
      const strip = el("div", stage, null, "golden");
      strip.style.background =
        "linear-gradient(90deg,#6244d8 61.8034%,#ff9068 61.8034%)";
      return [
        row("Longer part", round(p.Length / phi)),
        row("Shorter part", round(p.Length - p.Length / phi)),
        row("Ratio", round(phi)),
      ].join("\n");
    }
    if (id === "grid-calculator") {
      const a = p["Length (px)"],
        s = p["Grid step"],
        v = Math.round(a / s) * s;
      return [
        row("Nearest", v + "px"),
        row("Adjustment", round(v - a) + "px"),
        row("Floor", Math.floor(a / s) * s + "px"),
        row("Ceiling", Math.ceil(a / s) * s + "px"),
      ].join("\n");
    }
    if (id === "spacing-calculator") {
      const factors = p.Multipliers.split(",").map((x) => x.trim());
      requireValue(
        factors.length <= 30 &&
          factors.every((v) => v && Number.isFinite(+v) && v >= 0 && v <= 1000),
        "Enter up to 30 comma-separated numbers between 0 and 1000.",
      );
      const vars = {};
      factors.forEach((n, i) => {
        const value = round(n * p["Base (px)"]);
        vars["--space-" + (i + 1)] = value + "px";
        const r = el("div", stage, null, "measure");
        el("span", r, value + "px");
        el("b", r).style.width = value + "px";
      });
      return css(":root", vars);
    }
    throw Error("Unknown tool");
  }
  function fail(e) {
    message.textContent = e.message;
    stage.replaceChildren();
    stage.removeAttribute("style");
    detail.textContent = "";
    output.value = "";
    save.disabled = copy.disabled = true;
  }
  function update() {
    clearTimeout(timer);
    stage.replaceChildren();
    stage.removeAttribute("style");
    stage.className = "";
    message.textContent = detail.textContent = "";
    try {
      for (const [key, f] of Object.entries(fields)) {
        requireValue(
          f.validity.valid,
          "Check " + key + ". " + f.validationMessage,
        );
        params[key] = f.type === "number" ? f.valueAsNumber : f.value;
      }
      output.value = design(params);
      const png = tool.format === "png";
      output.hidden = copy.hidden = png;
      $("format").textContent = png
        ? "PNG image"
        : tool.format === "txt"
          ? "Results"
          : tool.format.toUpperCase();
      save.textContent = "Download " + tool.format.toUpperCase();
      save.disabled = encoding;
      copy.disabled = false;
    } catch (e) {
      fail(e);
    }
  }
  $("settings").oninput = (e) => {
    if (e.target.type === "file") return;
    save.disabled = copy.disabled = true;
    clearTimeout(timer);
    timer = setTimeout(update, tool.format === "png" ? 150 : 45);
  };
  $("settings").onreset = (e) => {
    e.preventDefault();
    initial.forEach((fn) => fn());
    if (localFont) {
      document.fonts.delete(localFont);
      localFont = null;
      fields.Font.querySelector('[value="LocalPreview"]')?.remove();
    }
    update();
  };
  $("settings").onsubmit = (e) => {
    e.preventDefault();
    update();
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      message.textContent = "Copied.";
    } catch {
      output.select();
      message.textContent = "Text selected. Use Copy on your device.";
    }
  };
  save.onclick = async () => {
    const ext = tool.format;
    if (encoding) return;
    let blob;
    if (ext === "png") {
      const canvas = stage.querySelector("canvas");
      encoding = true;
      save.disabled = true;
      message.textContent = "Preparing PNG…";
      try {
        blob = await new Promise((resolve) =>
          canvas.toBlob(resolve, "image/png"),
        );
      } catch {
        message.textContent = "Could not encode this image.";
        return;
      } finally {
        encoding = false;
        save.disabled = !stage.querySelector("canvas");
      }
      if (stage.contains(canvas)) message.textContent = "";
    } else
      blob = new Blob([output.value], {
        type: { txt: "text/plain", css: "text/css", svg: "image/svg+xml" }[ext],
      });
    if (!blob) {
      message.textContent = "Could not encode this image.";
      return;
    }
    const link = document.createElement("a");
    link.download = id + "." + ext;
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };
  update();
})();
