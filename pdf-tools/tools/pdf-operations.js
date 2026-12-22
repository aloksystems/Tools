import {
  loadPdfLib,
  openPdf,
  renderPageToCanvas,
  canvasToBlob,
  formatBytes,
  escapeHtml,
} from "./engine.js";

export function check(ok, message) {
  if (!ok) throw Error(message);
}
export function selected(text, n) {
  if (text === "all") return Array.from({ length: n }, (_, i) => i);
  const pages = new Set();
  for (const range of text.split(",")) {
    const match = range.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    check(match, "Enter page numbers or ranges such as 1, 3-5.");
    const a = +match[1],
      b = +(match[2] || a);
    check(
      a > 0 && b >= a && b <= n,
      "Page ranges must be in ascending order within 1–" + n + ".",
    );
    for (let j = a; j <= b; j++) pages.add(j - 1);
  }
  return [...pages].sort((a, b) => a - b);
}
export function booklet(n) {
  const padded = Math.ceil(n / 4) * 4,
    order = [];
  for (let i = 0; i < padded / 2; i += 2)
    order.push(padded - i, i + 1, i + 2, padded - i - 1);
  return order.map((x) => (x <= n ? x : null));
}
export async function loadView(file) {
  const pdf = await import("../vendor/pdf.min.mjs");
  pdf.GlobalWorkerOptions.workerSrc = new URL(
    "../vendor/pdf.worker.min.mjs",
    import.meta.url,
  ).href;
  const task = pdf.getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
    isOffscreenCanvasSupported: false,
    useSystemFonts: true,
  });
  try {
    return await task.promise;
  } catch (e) {
    await task.destroy();
    throw e;
  }
}
export async function raster(doc, page, scale) {
  const view = (await doc.getPage(page)).getViewport({ scale });
  check(
    view.width * view.height <= 24000000 &&
      Math.max(view.width, view.height) <= 16000,
    "Page too large to render at this resolution.",
  );
  return (await renderPageToCanvas(doc, page, { scale })).canvas;
}
export async function png(c) {
  const blob = await canvasToBlob(c);
  check(blob, "Could not encode the page.");
  return new Uint8Array(await blob.arrayBuffer());
}
export async function pages(id, file, other, p) {
  const lib = await loadPdfLib(),
    src = await openPdf(file),
    n = src.getPageCount();
  const out = await lib.PDFDocument.create();
  let order = src.getPageIndices();
  if (id === "pdf-interleave") {
    const backs = await openPdf(other);
    check(
      Math.abs(n - backs.getPageCount()) <= 1,
      "The two files must have matching page counts or differ by one.",
    );
    const a = await out.copyPages(src, order),
      b = await out.copyPages(backs, backs.getPageIndices());
    if (p.order === "Reverse") b.reverse();
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (a[i]) out.addPage(a[i]);
      if (b[i]) out.addPage(b[i]);
    }
  } else {
    if (id === "pdf-reverse") order.reverse();
    if (id === "pdf-extract-odd-even")
      order = order.filter((i) => i % 2 === (p.parity === "Odd" ? 0 : 1));
    if (p.range) {
      const picks = new Set(selected(p.range, n));
      if (id === "pdf-delete-blank") order = order.filter((i) => !picks.has(i));
      if (id === "pdf-duplicate")
        order = order.flatMap((i) =>
          Array(picks.has(i) ? p.copies + 1 : 1).fill(i),
        );
    }
    check(order.length, "No pages would remain.");
    for (const page of await out.copyPages(src, order)) out.addPage(page);
  }
  return out.save();
}
export async function stamp(id, file, p) {
  const lib = await loadPdfLib(),
    doc = await openPdf(file);
  if (id === "pdf-flatten") {
    const form = doc.getForm();
    check(form.getFields().length, "No AcroForm fields found.");
    form.flatten();
    return doc.save();
  }
  const font = await doc.embedFont(lib.StandardFonts.Helvetica),
    n = doc.getPageCount();
  const indexes = selected(p.range, n);
  for (const [offset, i] of indexes.entries()) {
    const page = doc.getPage(i),
      { x, y, width, height } = page.getCropBox();
    const rotation = ((page.getRotation().angle % 360) + 360) % 360;
    const w = rotation % 180 ? height : width,
      h = rotation % 180 ? width : height;
    const place = (text, top) => {
      if (!text) return;
      const value = text
        .replaceAll("{page}", String(i + 1))
        .replaceAll("{total}", String(n));
      const size = Math.min(
        p.size,
        (w - 16) / Math.max(1, font.widthOfTextAtSize(value, 1)),
      );
      check(size >= 4 && h >= size * 3, "Text is too long for this page.");
      const u = (w - font.widthOfTextAtSize(value, size)) / 2,
        v = top ? h - size - 8 : 8;
      const [dx, dy] = {
        0: [u, v],
        90: [width - v, u],
        180: [width - u, height - v],
        270: [v, height - u],
      }[rotation];
      page.drawText(value, {
        x: x + dx,
        y: y + dy,
        size,
        font,
        rotate: lib.degrees(rotation),
      });
    };
    if (id === "pdf-header-footer") {
      check(p.header || p.footer, "Enter a header or footer.");
      place(p.header, true);
      place(p.footer, false);
    } else {
      const value =
        id === "pdf-bates"
          ? p.prefix + String(p.start + offset).padStart(p.digits, "0")
          : p.date;
      check(value, "Choose a date.");
      place(value, p.position === "Top");
    }
  }
  return doc.save();
}
export function paint(g, marks) {
  const { width: w, height: h } = g.canvas;
  for (const m of marks) {
    const x = Math.floor(m.x * w),
      y = Math.floor(m.y * h),
      a = Math.ceil((m.x + m.w) * w) - x,
      b = Math.ceil((m.y + m.h) * h) - y;
    g.save();
    if (m.type === "Outline") {
      g.strokeStyle = "#e64129";
      g.lineWidth = Math.max(2, w / 400);
      g.strokeRect(x, y, a, b);
    } else {
      g.fillStyle =
        m.type === "Cover"
          ? "black"
          : m.type === "Highlight"
            ? "rgba(255,220,0,.44)"
            : "#fff1aa";
      g.fillRect(x, y, a, b);
      if (m.type === "Note") {
        g.fillStyle = "#221d16";
        g.font = Math.max(1, Math.min(b * 0.7, w * 0.03)) + "px sans-serif";
        g.textBaseline = "middle";
        g.fillText(m.text, x + 1, y + b / 2, Math.max(1, a - 2));
      }
    }
    g.restore();
  }
}
const sheets = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
  A3: [841.89, 1190.55],
};
export async function layout(id, doc, p, marks, progress) {
  const { PDFDocument } = await loadPdfLib(),
    out = await PDFDocument.create();
  const book = id === "pdf-booklet",
    count = book ? 2 : Number(p.count || 1),
    columns = count === 1 ? 1 : 2;
  const order = book
    ? booklet(doc.numPages)
    : Array.from({ length: doc.numPages }, (_, i) => i + 1);
  if (id === "pdf-redact" || id === "pdf-annotate")
    check(marks.length, "Draw at least one area on a page.");
  for (let i = 0; i < order.length; i += count) {
    let [w, h] = sheets[p.paper || "A4"];
    if (count === 2 || p.orientation === "Landscape") [w, h] = [h, w];
    const margin = ((p.margin || 0) * 72) / 25.4;
    if (!p.paper) {
      const v = (await doc.getPage(order[i])).getViewport({ scale: 1 });
      w = v.width + margin * 2;
      h = v.height + margin * 2;
    }
    const sheet = out.addPage([w, h]),
      cw = w / columns,
      ch = h / (count / columns);
    for (let j = 0; j < count; j++) {
      const num = order[i + j];
      if (!num) continue;
      progress(i + j + 1, order.length);
      const c = await raster(doc, num, 2);
      paint(
        c.getContext("2d"),
        marks.filter((m) => m.page === num),
      );
      const pic = await out.embedPng(await png(c));
      const scale = Math.min(
        (cw - 2 * margin) / c.width,
        (ch - 2 * margin) / c.height,
      );
      check(scale > 0, "Reduce the margin.");
      const width = c.width * scale,
        height = c.height * scale;
      sheet.drawImage(pic, {
        x: (j % columns) * cw + (cw - width) / 2,
        y: h - Math.floor(j / columns) * ch - (ch + height) / 2,
        width,
        height,
      });
      c.width = c.height = 1;
    }
  }
  return out.save();
}
export async function words(doc, i) {
  const content = await (await doc.getPage(i)).getTextContent();
  return content.items
    .map((v) => (v.str || "") + (v.hasEOL ? "\n" : " "))
    .join("")
    .replace(/ +/g, " ")
    .trim();
}
export async function analyze(id, doc, other, progress) {
  const lines = [];
  let total = 0,
    chars = 0;
  for (let i = 1; i <= Math.max(doc.numPages, other?.numPages || 0); i++) {
    progress(i, Math.max(doc.numPages, other?.numPages || 0));
    if (i > doc.numPages || (other && i > other.numPages)) {
      lines.push(
        "Page " +
          i +
          " · only in " +
          (i > doc.numPages ? "second" : "first") +
          " file",
      );
      continue;
    }
    const text = await words(doc, i);
    if (id === "pdf-to-html")
      lines.push(
        "<section><h2>Page " +
          i +
          "</h2><pre>" +
          escapeHtml(text) +
          "</pre></section>",
      );
    else if (other) {
      const diff = text !== (await words(other, i));
      const a = await raster(doc, i, 1),
        b = await raster(other, i, 1);
      let visual = "different dimensions";
      if (a.width === b.width && a.height === b.height) {
        const data = (c) =>
          c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
        const x = data(a),
          y = data(b);
        let changed = 0;
        for (let j = 0; j < x.length; j += 4)
          if (x[j] !== y[j] || x[j + 1] !== y[j + 1] || x[j + 2] !== y[j + 2])
            changed++;
        visual = changed ? changed + " pixels differ" : "same rendering";
      }
      lines.push(
        "Page " +
          i +
          " · " +
          visual +
          " · " +
          (diff ? "text differs" : "same text"),
      );
    } else {
      const n = (text.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}’'-]*/gu) || [])
        .length;
      total += n;
      chars += [...text].length;
      lines.push("Page " + i + " · " + n + " words");
    }
  }
  if (id === "pdf-to-html")
    return (
      '<!doctype html><meta charset="utf-8"><title>PDF text</title><style>body{max-width:72ch;margin:auto;font:16px system-ui}pre{white-space:pre-wrap;font:inherit}</style>' +
      lines.join("\n")
    );
  if (!other)
    lines.unshift(
      total + " words · " + chars + " characters · " + doc.numPages + " pages",
    );
  return lines.join("\n");
}
export async function inspect(id, file) {
  const lib = await loadPdfLib(),
    doc = await openPdf(file);
  const key = (k) => lib.PDFName.of(k),
    get = (d, k) => d?.get?.(key(k));
  const objects = doc.context.enumerateIndirectObjects();
  if (id === "pdf-version") {
    const header = new TextDecoder()
      .decode(doc.__sourceBytes.slice(0, 1024))
      .match(/%PDF-[\d.]+/);
    return (
      "Header: " +
      (header?.[0] || "Unknown") +
      "\nCatalog version: " +
      (get(doc.catalog, "Version") || "No override")
    );
  }
  const lines = [],
    streams = [],
    fonts = new Set();
  for (const [, obj] of objects) {
    if (String(get(obj, "Type")) === "/FontDescriptor") {
      for (const k of ["FontFile", "FontFile2", "FontFile3"])
        if (get(obj, k)) fonts.add(String(get(obj, k)));
    }
  }
  for (const [ref, obj] of objects) {
    const d = obj.dict || obj;
    const type = String(get(d, "Type") || ""),
      sub = String(get(d, "Subtype") || "");
    const stream = typeof obj.getContentsSize === "function";
    const len = stream ? obj.getContentsSize() : 0;
    if (stream)
      streams.push({
        ref,
        len,
        kind:
          sub === "/Image"
            ? "Image"
            : fonts.has(String(ref))
              ? "Font"
              : "Content / other",
      });
    if (id === "pdf-structure")
      lines.push(
        ref +
          " · " +
          (type || obj.constructor.name) +
          " " +
          sub +
          (stream
            ? " · " + formatBytes(len) + " " + (get(d, "Filter") || "raw")
            : ""),
      );
    if (id === "pdf-fonts" && type === "/Font") {
      const descriptor = doc.context.lookup(get(d, "FontDescriptor"));
      const embedded = ["FontFile", "FontFile2", "FontFile3"].some((k) =>
        get(descriptor, k),
      );
      lines.push(
        ref +
          " · " +
          (get(d, "BaseFont") || "Unnamed") +
          " " +
          sub +
          " · " +
          (get(d, "Encoding") || "default") +
          " · " +
          (embedded ? "embedded" : "no direct font stream"),
      );
    }
    if (id === "pdf-color-space") {
      const cs = get(d, "ColorSpace");
      if (cs) lines.push(ref + " " + sub + " · " + String(cs).slice(0, 300));
    }
  }
  if (id === "pdf-size-analyzer") {
    lines.push("File size: " + formatBytes(file.size));
    for (const kind of ["Image", "Font", "Content / other"])
      lines.push(
        kind +
          " streams: " +
          formatBytes(
            streams.reduce((s, v) => s + (v.kind === kind ? v.len : 0), 0),
          ),
      );
    lines.push(
      "\nLargest stored streams",
      ...streams
        .sort((a, b) => b.len - a.len)
        .slice(0, 20)
        .map((s) => s.ref + " · " + s.kind + " · " + formatBytes(s.len)),
    );
  }
  if (id === "pdf-structure")
    lines.unshift(
      objects.length +
        " objects · " +
        doc
          .getPages()
          .map((p, i) => "Page " + (i + 1) + " = " + p.ref)
          .join(", "),
    );
  return lines.join("\n") || "No matching declarations found.";
}

export async function extract(id, doc, progress) {
  await import("../../image-studio/fflate.js");
  const files = Object.create(null);
  if (id === "pdf-attachments") {
    const attachments = Object.values((await doc.getAttachments()) || {});
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      for (const a of await page.getAnnotations())
        if (a.file?.content) attachments.push(a.file);
    }
    attachments.forEach((item, i) => {
      const name = String(item.filename || "attachment")
        .split(/[\\/]/)
        .pop()
        .replace(/[^\p{L}\p{N}._ -]/gu, "_");
      files[i + 1 + "-" + name] = item.content;
    });
  } else {
    const { OPS, ImageKind } = await import("../vendor/pdf.min.mjs");
    const seen = new Set();
    for (let i = 1; i <= doc.numPages; i++) {
      progress(i, doc.numPages);
      const page = await doc.getPage(i),
        ops = await page.getOperatorList();
      let index = 0;
      for (let j = 0; j < ops.fnArray.length; j++) {
        const op = ops.fnArray[j];
        if (
          ![
            OPS.paintImageXObject,
            OPS.paintInlineImageXObject,
            OPS.paintImageXObjectRepeat,
          ].includes(op)
        )
          continue;
        const arg = ops.argsArray[j][0];
        let img = arg;
        if (typeof arg === "string") {
          const global = arg.startsWith("g_"),
            key = global ? arg : i + ":" + arg;
          if (seen.has(key)) continue;
          seen.add(key);
          img = await new Promise((resolve) =>
            (global ? page.commonObjs : page.objs).get(arg, resolve),
          );
        }
        if (!img) continue;
        const { width: w, height: h, data, kind } = img;
        check(w * h <= 24000000, "An embedded image is too large to export.");
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        if (img.bitmap) ctx.drawImage(img.bitmap, 0, 0);
        else {
          const pixels = ctx.createImageData(w, h),
            d = pixels.data;
          if (kind === ImageKind.RGBA_32BPP) d.set(data);
          else
            for (let k = 0; k < w * h; k++) {
              if (kind === ImageKind.RGB_24BPP) {
                d[k * 4] = data[k * 3];
                d[k * 4 + 1] = data[k * 3 + 1];
                d[k * 4 + 2] = data[k * 3 + 2];
              } else {
                const x = k % w,
                  byte =
                    data[
                      Math.floor(k / w) * Math.ceil(w / 8) + Math.floor(x / 8)
                    ];
                d[k * 4] =
                  d[k * 4 + 1] =
                  d[k * 4 + 2] =
                    byte & (128 >> (x % 8)) ? 255 : 0;
              }
              d[k * 4 + 3] = 255;
            }
          ctx.putImageData(pixels, 0, 0);
        }
        files["page-" + i + "-image-" + ++index + ".png"] = await png(c);
      }
      page.cleanup();
    }
  }
  check(
    Object.keys(files).length,
    id === "pdf-images"
      ? "No embedded raster images found."
      : "No attachments found.",
  );
  return window.fflate.zipSync(files, { level: 0 });
}
export async function textPdf(text, markdown) {
  check(text.trim(), "Paste text or load a UTF-8 file.");
  const { PDFDocument } = await loadPdfLib(),
    doc = await PDFDocument.create();
  const c = document.createElement("canvas");
  c.width = 1190;
  c.height = 1684;
  const g = c.getContext("2d");
  let y = 0,
    code = false;
  const reset = () => {
    g.fillStyle = "white";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#172236";
    y = 96;
  };
  const flush = async () => {
    const img = await doc.embedPng(await png(c));
    doc
      .addPage([595, 842])
      .drawImage(img, { x: 0, y: 0, width: 595, height: 842 });
    reset();
  };
  reset();
  for (let line of text.replace(/\r\n?/g, "\n").split("\n")) {
    if (markdown && (line.startsWith("~~~") || line.startsWith("```"))) {
      code = !code;
      continue;
    }
    const heading = markdown && !code && line.match(/^(#{1,6})\s+/);
    const size = heading ? Math.max(29, 50 - heading[1].length * 4) : 24;
    if (heading) line = line.slice(heading[0].length);
    if (markdown && !code) line = line.replace(/^[-*+] /, "• ");
    let x = 86;
    const leading = Math.ceil(size * 1.5);
    const advance = async () => {
      x = 86;
      y += leading;
      if (y > 1580) await flush();
    };
    if (y + leading > 1600) await flush();
    const pieces =
      markdown && !code ? line.split(/(\*\*.+?\*\*|\*[^*]+\*)/g) : [line];
    for (let piece of pieces) {
      const weight =
        markdown && !code && piece.startsWith("**") && piece.endsWith("**")
          ? 2
          : markdown &&
              !code &&
              piece.length > 1 &&
              piece.startsWith("*") &&
              piece.endsWith("*")
            ? 1
            : 0;
      if (weight) piece = piece.slice(weight, -weight);
      g.font =
        (heading || weight === 2 ? "bold " : weight ? "italic " : "") +
        size +
        "px " +
        (code ? "monospace" : "sans-serif");
      for (const word of piece.split(/(\s+)/)) {
        if (!word) continue;
        const length = g.measureText(word).width;
        if (x > 86 && x + length > 1104) await advance();
        if (length <= 1018) {
          g.fillText(word, x, y);
          x += length;
        } else
          for (const char of word) {
            const width = g.measureText(char).width;
            if (x + width > 1104) await advance();
            g.fillText(char, x, y);
            x += width;
          }
      }
    }
    await advance();
  }
  if (y > 96 || doc.getPageCount() === 0) await flush();
  return doc.save();
}
