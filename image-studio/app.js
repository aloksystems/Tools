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
  const tool = catalog.find((t) => t.id === id),
    mode = tool.mode,
    zip = ["batch", "icons", "tiles"].includes(mode);
  const multi = ["batch", "join", "compare", "gif"].includes(mode),
    generated = mode === "generate";
  let animationURL = "";
  const stage = $("stage"),
    form = $("controls"),
    save = $("save"),
    message = $("message"),
    result = $("result"),
    copy = $("copy");
  const el = (tag, parent, text) => {
    const n = document.createElement(tag);
    n.textContent = text || "";
    parent.append(n);
    return n;
  };
  let sources = [],
    outputs = [],
    original = "",
    params = {},
    timer,
    revision = 0,
    loading = false;
  const label = el(
    "label",
    $("upload"),
    multi ? "Choose images" : "Choose image",
  );
  const input = el("input", label);
  input.type = "file";
  input.multiple = multi;
  input.accept =
    id === "gif-to-png"
      ? "image/gif"
      : "image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp";
  $("upload").hidden = generated;
  $("sample").hidden = generated;
  const order = el("div", $("upload"));
  const fields = Object.entries(tool.fields).map(([key, value]) => {
    const label = el("label", $("fields"), key);
    const select = Array.isArray(value) && typeof value[0] === "string";
    const field = el(select ? "select" : "input", label);
    if (select) for (const v of value) field.add(new Option(v, v));
    else if (Array.isArray(value)) {
      field.type =
        key.includes("(%)") && ["image-compare", "image-viewer"].includes(id)
          ? "range"
          : "number";
      field.min = value[1];
      field.max = value[2];
      field.step = value[3] || 1;
      field.value = value[0];
      field.required = true;
    } else {
      field.type = value.startsWith("#") ? "color" : "text";
      field.value = value;
      field.maxLength = 200;
    }
    return { key, field, initial: field.value };
  });
  function clear() {
    if (animationURL) {
      URL.revokeObjectURL(animationURL);
      animationURL = "";
    }
    outputs = [];
    save.disabled = true;
    result.hidden = copy.hidden = true;
    result.value = "";
    $("swatches").replaceChildren();
    stage.replaceChildren();
    $("dimensions").textContent = "";
  }
  function fail(e) {
    clear();
    message.textContent = e.message;
  }
  function reorder() {
    order.replaceChildren();
    if (!multi) return;
    sources.forEach((src, i) => {
      const row = el("div", order);
      el("span", row, src.name);
      for (const delta of [-1, 1]) {
        const b = el("button", row, delta === -1 ? "↑" : "↓");
        b.type = "button";
        b.disabled = !sources[i + delta];
        b.setAttribute(
          "aria-label",
          "Move " + src.name + (delta === -1 ? " up" : " down"),
        );
        b.onclick = () => {
          [sources[i], sources[i + delta]] = [sources[i + delta], sources[i]];
          reorder();
          update();
        };
      }
    });
  }
  function update() {
    clearTimeout(timer);
    clear();
    if (loading) return;
    if (!generated && !sources.length) {
      message.textContent = "Choose a local image or try the sample.";
      return;
    }
    try {
      checkImage(
        form.checkValidity(),
        "Check the highlighted settings and their allowed ranges.",
      );
      params = Object.fromEntries(
        fields.map(({ key, field: f }) => [
          key,
          ["range", "number"].includes(f.type) ? f.valueAsNumber : f.value,
        ]),
      );
      if (mode === "gif") {
        const k = Math.min(
          1,
          params["Maximum side"] /
            Math.max(sources[0].width, sources[0].height),
        );
        const encoder = gifenc.GIFEncoder();
        for (const source of sources) {
          const g = surface(
            sources[0].width * k,
            sources[0].height * k,
            params.Background,
          );
          const { width, height } = g.canvas;
          contain(g, source, 0, 0, width, height);
          const pixels = g.getImageData(0, 0, width, height).data;
          const palette = gifenc.quantize(pixels, 256);
          encoder.writeFrame(
            gifenc.applyPalette(pixels, palette),
            width,
            height,
            { palette, delay: params["Frame delay (ms)"], repeat: 0 },
          );
          if (!outputs.length) outputs.push(g.canvas);
        }
        encoder.finish();
        animationURL = URL.createObjectURL(
          new Blob([encoder.bytes()], { type: "image/gif" }),
        );
      } else if (mode === "batch") {
        if (id === "batch-resize")
          checkImage(
            params.Width * params.Height * sources.length <= 40000000,
            "Use smaller dimensions or fewer images.",
          );
        outputs = sources.map((src) => renderImage(tool, [src], params));
      } else if (mode === "tiles") outputs = tileImage(sources[0], params);
      else if (mode === "icons")
        outputs = [48, 72, 96, 128, 192, 256, 512, 1024].map((n) =>
          square(sources[0], n),
        );
      else outputs = [renderImage(tool, sources, params)];
      const canvas = outputs[0];
      stage.classList.toggle("many", outputs.length > 1);
      stage.replaceChildren(...outputs);
      if (animationURL) {
        stage.replaceChildren();
        const image = el("img", stage);
        image.src = animationURL;
        image.alt = "GIF preview";
      }
      if (id === "image-viewer") {
        canvas.style.width = params["Zoom (%)"] + "%";
        canvas.style.maxWidth = "none";
        canvas.style.maxHeight = "none";
      }
      if (id === "color-extractor")
        canvas.onclick = (e) => {
          const rect = canvas.getBoundingClientRect();
          fields[0].field.value = Math.round(
            (100 * (e.clientX - rect.left)) / rect.width,
          );
          fields[1].field.value = Math.round(
            (100 * (e.clientY - rect.top)) / rect.height,
          );
          update();
        };
      $("dimensions").textContent =
        outputs.length > 1
          ? outputs.length + " images"
          : canvas.width + " × " + canvas.height + " px";
      result.value =
        id === "image-to-base64"
          ? params.Output === "Base64"
            ? original.split(",")[1]
            : original
          : inspectImage(id, canvas, params);
      if (id === "image-metadata")
        result.value = original || "Sample · 640 × 400 px · no EXIF";
      result.hidden = copy.hidden = !result.value;
      if (["image-palette", "color-extractor"].includes(id)) {
        for (const hex of result.value.match(/#[0-9a-f]{6}/gi) || []) {
          const chip = el("span", $("swatches"));
          chip.title = hex;
          chip.style.background = hex;
        }
      }
      message.textContent = "";
      save.textContent = zip
        ? "Download ZIP"
        : id === "image-to-ico"
          ? "Download ICO"
          : result.value
            ? "Download text"
            : "Download PNG";
      if (animationURL) save.textContent = "Download GIF";
      save.disabled = false;
    } catch (e) {
      fail(e);
    }
  }
  function resetImages() {
    for (const src of sources) src.close?.();
    sources = [];
    original = "";
    reorder();
    clear();
    clearTimeout(timer);
  }
  function dataURL(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => reject(Error("Could not read file."));
      r.readAsDataURL(blob);
    });
  }
  input.onchange = async () => {
    const files = [...input.files];
    if (!files.length) return;
    const token = ++revision;
    resetImages();
    loading = true;
    message.textContent = "Reading images…";
    const pending = [];
    try {
      checkImage(files.length <= 20, "Select at most 20 images.");
      checkImage(
        mode !== "compare" || files.length === 2,
        "Select exactly two images for comparison.",
      );
      checkImage(
        !["join", "gif"].includes(mode) || files.length >= 2,
        "Select at least two images to combine.",
      );
      let pixels = 0;
      for (const file of files) {
        checkImage(file.size <= 32000000, "Choose files under 32 MB each.");
        const image = await createImageBitmap(file);
        pending.push(image);
        image.name = file.name;
        if (token !== revision) throw Error("Selection changed.");
        pixels += image.width * image.height;
        checkImage(
          pixels <= 40000000 && image.width * image.height <= 24000000,
          "Use images up to 24 megapixels each and 40 megapixels combined.",
        );
      }
      let raw = id === "image-to-base64" ? await dataURL(files[0]) : "";
      if (id === "image-metadata") {
        const tags = await exifr.parse(files[0]).catch(() => null);
        raw = JSON.stringify(
          {
            file: files[0].name,
            bytes: files[0].size,
            type: files[0].type,
            width: pending[0].width,
            height: pending[0].height,
            exif: tags || "No readable EXIF",
          },
          null,
          2,
        );
      }
      if (token !== revision) throw Error("Selection changed.");
      original = raw;
      sources = pending;
      loading = false;
      reorder();
      update();
    } catch (e) {
      pending.forEach((i) => i.close());
      if (token === revision) {
        loading = false;
        input.value = "";
        fail(e);
      }
    }
  };
  $("sample").onclick = async () => {
    const token = ++revision;
    resetImages();
    loading = false;
    input.value = "";
    for (let i = 0; i < (multi ? 2 : 1); i++) {
      const g = surface(640, 400, i ? "#ffd399" : "#b4e5ff");
      g.fillStyle = "#fff0a3";
      g.beginPath();
      g.arc(i ? 130 : 480, 100, 62, 0, Math.PI * 2);
      g.fill();
      for (let j = 0; j < 3; j++) {
        g.fillStyle = (
          i
            ? ["#f3a175", "#bd5971", "#61285c"]
            : ["#73bdb2", "#276e83", "#152b52"]
        )[j];
        g.beginPath();
        g.moveTo(0, 400);
        for (let x = 0; x <= 640; x++)
          g.lineTo(x, 180 + j * 70 + 55 * Math.sin(x / 100 + j * 2 + i));
        g.lineTo(640, 400);
        g.fill();
      }
      if (id === "signature-extractor") {
        g.fillStyle = "white";
        g.fillRect(0, 0, 640, 400);
        g.font = "italic 120px cursive";
        g.fillStyle = "#222";
        g.fillText("Sample", 110, 240);
      }
      g.canvas.name = i ? "Sunset" : "Sunrise";
      sources.push(g.canvas);
    }
    if (id === "image-to-base64") original = sources[0].toDataURL();
    if (token === revision) {
      reorder();
      update();
    }
  };
  form.onsubmit = (e) => e.preventDefault();
  form.onreset = (e) => {
    e.preventDefault();
    fields.forEach(({ field, initial }) => (field.value = initial));
    update();
  };
  $("fields").oninput = () => {
    save.disabled = true;
    clearTimeout(timer);
    timer = setTimeout(update, 110);
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(result.value);
      message.textContent = "Copied.";
    } catch {
      result.select();
      message.textContent = "Use Copy on your device.";
    }
  };
  save.onclick = async () => {
    const files = outputs;
    try {
      save.disabled = true;
      let blob,
        ext = "png";
      if (animationURL) {
        const link = document.createElement("a");
        link.href = animationURL;
        link.download = "animation.gif";
        link.click();
        return;
      } else if (zip) {
        const archive = {};
        ext = "zip";
        for (const [i, c] of files.entries()) {
          const name =
            mode === "icons"
              ? "icon-" + c.width
              : id + "-" + String(i + 1).padStart(3, "0");
          archive[name + ".png"] = new Uint8Array(
            await (await png(c)).arrayBuffer(),
          );
        }
        blob = new Blob([fflate.zipSync(archive, { level: 0 })], {
          type: "application/zip",
        });
      } else if (id === "image-to-ico") {
        ext = "ico";
        blob = await ico(files[0]);
      } else if (result.value) {
        ext = "txt";
        blob = new Blob([result.value], { type: "text/plain;charset=utf-8" });
      } else blob = await png(files[0]);
      if (files !== outputs) return;
      const a = document.createElement("a");
      a.download = id + "." + ext;
      a.href = URL.createObjectURL(blob);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch (e) {
      message.textContent = e.message;
    } finally {
      if (files === outputs) save.disabled = false;
    }
  };
  update();
})();
