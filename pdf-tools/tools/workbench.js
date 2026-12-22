import { h, field, createWorkspace } from "./ui.js";
import { downloadBlob, formatBytes } from "./engine.js";
import {
  check,
  loadView,
  raster,
  paint,
  png,
  layout,
  pages,
  stamp,
  analyze,
  inspect,
  extract,
  textPdf,
} from "./pdf-operations.js";

export function render(panel, { tool }) {
  const id = tool.id,
    has = (...names) => names.includes(id.replace(/^pdf-/, ""));
  const text = has("text-to-pdf", "markdown-to-pdf"),
    pair = has("interleave", "compare");
  const viewing = has("presentation", "viewer"),
    drawing = has("annotate", "redact");
  const report = has(
    "color-space",
    "fonts",
    "size-analyzer",
    "structure",
    "version",
    "word-counter",
    "compare",
  );
  const ws = createWorkspace(panel, {
    prompt: text
      ? "Choose a text file or paste below"
      : pair
        ? "Choose the first PDF"
        : "Choose a PDF",
    accept: text
      ? ".txt,.md,.markdown,text/plain,text/markdown"
      : ".pdf,application/pdf",
    runLabel: viewing
      ? "Enter fullscreen"
      : report
        ? "Analyze PDF"
        : has("attachments", "images")
          ? "Download ZIP"
          : has("screenshot")
            ? "Download PNG"
            : has("to-html")
              ? "Download HTML"
              : "Download PDF",
  });
  const grid = h("div", { class: "pw-grid" });
  ws.extra.append(grid);
  const controls = {};
  function option(key, label, value, min, max) {
    const select = Array.isArray(value),
      numeric = typeof value === "number";
    const control = select
      ? h(
          "select",
          { class: "pw-input" },
          value.map((v) => h("option", { text: v, value: v })),
        )
      : h("input", {
          class: "pw-input",
          type: numeric
            ? "number"
            : key === "date"
              ? "date"
              : key === "other"
                ? "file"
                : "text",
          value,
          min,
          max,
          step: 1,
          accept: key === "other" ? ".pdf,application/pdf" : null,
        });
    control.dataset.option = key;
    controls[key] = control;
    grid.append(field({ label, control }));
    return control;
  }
  if (pair)
    option(
      "other",
      id === "pdf-interleave" ? "Second PDF · back scans" : "Second PDF",
      "",
    );
  if (has("interleave"))
    option("order", "Back page order", ["Reverse", "As scanned"]);
  if (has("duplicate", "delete-blank", "add-date", "bates", "header-footer"))
    option(
      "range",
      "Pages · all or 1, 3-5",
      has("duplicate", "delete-blank") ? "1" : "all",
    );
  if (has("duplicate")) option("copies", "Extra copies", 1, 1, 20);
  if (has("extract-odd-even"))
    option("parity", "Pages to keep", ["Odd", "Even"]);
  if (has("n-up", "booklet", "resize"))
    option("paper", "Paper", ["A4", "Letter", "A3"]);
  if (has("resize"))
    option("orientation", "Orientation", ["Portrait", "Landscape"]);
  if (has("n-up")) option("count", "Pages per sheet", ["2", "4", "6"]);
  if (has("margins", "n-up", "resize", "booklet"))
    option("margin", "Margin per side (mm)", has("margins") ? 10 : 0, 0, 30);
  if (has("bates")) {
    option("prefix", "Prefix", "DOC-");
    option("start", "Starting number", 1, 0, 999999999);
    option("digits", "Minimum digits", 6, 1, 12);
  }
  if (has("add-date"))
    option(
      "date",
      "Date",
      new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10),
    );
  if (has("add-date", "bates"))
    option("position", "Position", ["Bottom", "Top"]);
  if (has("header-footer")) {
    option("header", "Header", "");
    option("footer", "Footer", "Page {page} of {total}");
  }
  if (has("header-footer", "bates", "add-date"))
    option("size", "Font size (pt)", 12, 6, 48);
  if (has("annotate")) {
    option("type", "Mark type", ["Highlight", "Outline", "Note"]);
    option("note", "Note text", "Review");
  }
  if (has("screenshot")) option("dpi", "PNG resolution (dpi)", 144, 36, 300);
  if (text) {
    controls.text = h("textarea", {
      class: "pw-input phase-text",
      placeholder: "Paste text here",
      rows: 10,
    });
    ws.extra.append(field({ label: "Document text", control: controls.text }));
    controls.text.oninput = () => ws.setReady(!!controls.text.value.trim());
  }
  if (!grid.children.length) grid.hidden = true;
  const marks = [];
  let view = null,
    num = 1,
    version = 0,
    zoom = 100,
    base = null,
    drag = null;
  const preview = viewing || drawing || has("screenshot");
  const stage = h("div", { class: "phase-stage", hidden: true });
  const bar = h("div", { class: "pw-toolbar" });
  const label = h("span", { "aria-live": "polite" });
  const canvas = h("canvas", {
    "aria-label": "Page preview",
    class: drawing ? "draw" : "",
  });
  const holder = h("div", { class: "phase-paper" }, [canvas]);
  function button(title, fn) {
    const btn = h("button", {
      type: "button",
      class: "pw-btn pw-btn--ghost pw-btn--small",
      text: title,
      onclick: fn,
    });
    bar.append(btn);
    return btn;
  }
  const previous = button("Previous", () => move(-1));
  bar.append(label);
  const next = button("Next", () => move(1));
  if (viewing) {
    button("−", () => scale(-25));
    button("+", () => scale(25));
    button("Fit", () => scale(100 - zoom));
    button("Fullscreen", fullscreen);
    document.addEventListener("keydown", (e) => {
      if (!view || e.target.matches("input,textarea,select")) return;
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        move(e.key === "ArrowLeft" ? -1 : 1);
      }
    });
  }
  if (drawing) {
    button("Undo mark", () => {
      marks.pop();
      repaint();
    });
    button("Clear page", () => {
      for (let i = marks.length - 1; i >= 0; i--)
        if (marks[i].page === num) marks.splice(i, 1);
      repaint();
    });
    stage.append(
      h("p", {
        class: "pw-hint",
        text: "Drag across the preview to mark an area. Export creates a new image-based PDF.",
      }),
    );
  }
  if (preview) {
    stage.append(bar, holder);
    ws.extra.append(stage);
  }
  function scale(delta) {
    zoom = Math.min(300, Math.max(25, zoom + delta));
    canvas.style.width = zoom + "%";
  }
  async function fullscreen() {
    if (document.fullscreenElement) return document.exitFullscreen();
    if (!stage.requestFullscreen) {
      ws.setStatus("Use your browser's fullscreen control.");
      return;
    }
    try {
      await stage.requestFullscreen();
    } catch (e) {
      ws.setStatus(e.message, "error");
    }
  }
  function move(delta) {
    if (!view || num + delta < 1 || num + delta > view.numPages) return;
    num += delta;
    showPage().catch((e) => ws.showError(e));
  }
  async function showPage() {
    const token = ++version;
    drag = null;
    base = null;
    ws.setReady(false);
    canvas.hidden = true;
    previous.disabled = num === 1;
    next.disabled = num === view.numPages;
    label.textContent = num + " / " + view.numPages;
    const viewport = (await view.getPage(num)).getViewport({ scale: 1 });
    const image = await raster(
      view,
      num,
      Math.min(2, 1800 / Math.max(viewport.width, viewport.height)),
    );
    if (token !== version) return;
    base = image;
    canvas.width = base.width;
    canvas.height = base.height;
    canvas.hidden = false;
    stage.hidden = false;
    repaint();
    ws.setReady(true);
  }
  function repaint() {
    if (!base) return;
    const g = canvas.getContext("2d");
    g.drawImage(base, 0, 0);
    paint(
      g,
      marks.filter((m) => m.page === num),
    );
    if (drag) paint(g, [drag]);
    if (drawing)
      label.textContent =
        num + " / " + view.numPages + " · " + marks.length + " marks";
  }
  if (drawing) {
    const coord = (e) => {
      const r = canvas.getBoundingClientRect(),
        clamp = (v) => Math.max(0, Math.min(1, v));
      return [
        clamp((e.clientX - r.left) / r.width),
        clamp((e.clientY - r.top) / r.height),
      ];
    };
    canvas.onpointerdown = (e) => {
      if (ws.busy || !base || !e.isPrimary) return;
      const [a, b] = coord(e);
      canvas.setPointerCapture(e.pointerId);
      drag = {
        page: num,
        a,
        b,
        x: a,
        y: b,
        w: 0,
        h: 0,
        type: controls.type?.value || "Cover",
        text: controls.note?.value,
      };
    };
    canvas.onpointermove = (e) => {
      if (!drag || !e.isPrimary) return;
      const [x, y] = coord(e);
      Object.assign(drag, {
        x: Math.min(x, drag.a),
        y: Math.min(y, drag.b),
        w: Math.abs(x - drag.a),
        h: Math.abs(y - drag.b),
      });
      repaint();
    };
    canvas.onpointerup = (e) => {
      if (!drag || !e.isPrimary) return;
      canvas.onpointermove(e);
      if (drag.w && drag.h) marks.push(drag);
      drag = null;
      repaint();
    };
    canvas.onpointercancel = () => {
      drag = null;
      repaint();
    };
  }
  function reset() {
    version++;
    view?.destroy();
    view = base = drag = null;
    num = 1;
    marks.length = 0;
    stage.hidden = true;
    if (text) controls.text.value = "";
    if (pair) controls.other.value = "";
  }
  ws.onReset(reset);
  ws.onFiles(async (file) => {
    const second = controls.other;
    if (!second) reset();
    ws.setStatus("");
    ws.hideResult();
    ws.setReady(false);
    const token = version;
    try {
      if (text) {
        const value = await file.text();
        if (token !== version) return;
        controls.text.value = value;
      }
      if (preview) {
        const pdf = await loadView(file);
        if (token !== version) {
          await pdf.destroy();
          return;
        }
        view = pdf;
        await showPage();
      } else ws.setReady(true);
    } catch (e) {
      if (token === version) ws.showError(e);
    }
  });
  ws.extra.addEventListener("input", () => ws.hideResult());
  ws.onRun(async () => {
    if (viewing) return fullscreen();
    const p = {};
    for (const [key, c] of Object.entries(controls)) {
      if (c.type === "number")
        check(
          c.value !== "" && c.checkValidity(),
          "Check " + key + " and its permitted range.",
        );
      p[key] =
        c.type === "number"
          ? c.valueAsNumber
          : c.type === "file"
            ? c.files[0]
            : c.value;
    }
    if (pair) check(p.other, "Select a second PDF.");
    const docs = [];
    async function open(file) {
      const d = await loadView(file);
      docs.push(d);
      return d;
    }
    const progress = (i, n) =>
      ws.setProgress((i * 100) / n, "Page " + i + " of " + n);
    ws.setBusy(true, "Processing locally…");
    try {
      let data,
        ext = "pdf";
      if (text) data = await textPdf(p.text, id === "markdown-to-pdf");
      else if (
        has(
          "reverse",
          "duplicate",
          "extract-odd-even",
          "delete-blank",
          "interleave",
        )
      )
        data = await pages(id, ws.file, p.other, p);
      else if (has("flatten", "header-footer", "bates", "add-date"))
        data = await stamp(id, ws.file, p);
      else if (has("n-up", "resize", "booklet", "margins") || drawing)
        data = await layout(
          id,
          view || (await open(ws.file)),
          p,
          marks.slice(),
          progress,
        );
      else if (has("screenshot")) {
        data = await png(await raster(view, num, p.dpi / 72));
        ext = "png";
      } else if (has("images", "attachments")) {
        data = await extract(id, await open(ws.file), progress);
        ext = "zip";
      } else if (has("word-counter", "compare", "to-html")) {
        data = await analyze(
          id,
          await open(ws.file),
          pair ? await open(p.other) : null,
          progress,
        );
        ext = report ? "txt" : "html";
      } else {
        data = await inspect(id, ws.file);
        ext = "txt";
      }
      const blob = new Blob([data], {
        type: {
          pdf: "application/pdf",
          png: "image/png",
          zip: "application/zip",
          html: "text/html",
          txt: "text/plain",
        }[ext],
      });
      const save = () => downloadBlob(blob, id + "." + ext);
      ws.showResult((box) => {
        box.append(
          h("strong", {
            text: report
              ? "Analysis complete"
              : formatBytes(blob.size) + " · " + ext.toUpperCase(),
          }),
        );
        if (report) box.append(h("pre", { class: "phase-report", text: data }));
        box.append(
          h("button", {
            type: "button",
            class: "pw-btn pw-btn--primary",
            text: report ? "Save report" : "Download again",
            onclick: save,
          }),
        );
      });
      if (!report) save();
    } finally {
      ws.setBusy(false);
      ws.setProgress(null);
      if (text) ws.setReady(!!controls.text.value.trim());
      for (const d of docs) await d.destroy();
    }
  });
}
