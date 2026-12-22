"use strict";
function checkImage(ok, msg) {
  if (!ok) throw Error(msg);
}
function surface(w, h, fill) {
  w = Math.max(1, Math.round(w));
  h = Math.max(1, Math.round(h));
  checkImage(
    w <= 16384 && h <= 16384 && w * h <= 24000000,
    "Output too large. Reduce the size or use fewer files.",
  );
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (fill) {
    g.fillStyle = fill;
    g.fillRect(0, 0, w, h);
  }
  return g;
}
function draw(src, w = src.width, h = src.height) {
  const g = surface(w, h);
  g.drawImage(src, 0, 0, g.canvas.width, g.canvas.height);
  return g;
}
function contain(g, src, x, y, w, h) {
  const k = Math.min(w / src.width, h / src.height),
    a = k * src.width,
    b = k * src.height;
  g.drawImage(src, x + (w - a) / 2, y + (h - b) / 2, a, b);
}
function square(src, n) {
  const g = surface(n, n);
  contain(g, src, 0, 0, n, n);
  return g.canvas;
}
function transform(src, p, circle) {
  let w = src.width,
    h = src.height;
  if (circle || (p.Ratio && p.Ratio !== "Original")) {
    const [a, b] = (p.Ratio || "1:1").split(":").map(Number),
      r = a / b;
    w = Math.min(w, Math.max(1, Math.round(h * r)));
    h = Math.min(h, Math.max(1, Math.round(w / r)));
  }
  const pos =
    p.Anchor === "Top left" ? 0 : p.Anchor === "Bottom right" ? 1 : 0.5;
  const angle = parseInt(p.Angle || 0),
    turn = angle % 180 !== 0;
  const g = surface(turn ? h : w, turn ? w : h);
  if (circle) {
    g.beginPath();
    g.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
    g.clip();
  }
  g.translate(g.canvas.width / 2, g.canvas.height / 2);
  g.scale(
    ["Horizontal", "Both"].includes(p.Flip) ? -1 : 1,
    ["Vertical", "Both"].includes(p.Flip) ? -1 : 1,
  );
  g.rotate((angle * Math.PI) / 180);
  g.drawImage(
    src,
    Math.round((src.width - w) * pos),
    Math.round((src.height - h) * pos),
    w,
    h,
    -w / 2,
    -h / 2,
    w,
    h,
  );
  return g.canvas;
}
function combine(id, images, p) {
  const n = images.length,
    gap = p.Gap;
  if (id === "contact-sheet" || id === "sprite-sheet-generator") {
    const labels = id === "contact-sheet",
      cols = Math.min(p.Columns, n),
      rows = Math.ceil(n / cols);
    const w = labels
      ? p["Cell width"]
      : Math.max(...images.map((i) => i.width));
    const h = labels
      ? Math.round(w * 0.75) + 28
      : Math.max(...images.map((i) => i.height));
    const g = surface(
      cols * w + (cols - 1) * gap,
      rows * h + (rows - 1) * gap,
      p.Background,
    );
    images.forEach((src, i) => {
      const x = (i % cols) * (w + gap),
        y = Math.floor(i / cols) * (h + gap);
      if (labels) {
        contain(g, src, x, y, w, h - 28);
        g.fillStyle = "#132544";
        g.fillRect(x, y + h - 28, w, 28);
        g.fillStyle = "white";
        g.font = "14px sans-serif";
        g.fillText(src.name || String(i + 1), x + 5, y + h - 9, w - 10);
      } else g.drawImage(src, x, y);
    });
    return g.canvas;
  }
  const vertical = id.endsWith("vertical") || p.Direction === "Column";
  const cross = Math.min(...images.map((i) => (vertical ? i.width : i.height)));
  const lengths = images.map((i) =>
    Math.max(
      1,
      Math.round(cross * (vertical ? i.height / i.width : i.width / i.height)),
    ),
  );
  const spacing = gap - (p.Overlap || 0);
  checkImage(
    Math.min(...lengths) + spacing > 0,
    "Overlap must be smaller than each image.",
  );
  const total = lengths.reduce((a, b) => a + b, 0) + spacing * (n - 1);
  const g = surface(
    vertical ? cross : total,
    vertical ? total : cross,
    p.Background,
  );
  let offset = 0;
  images.forEach((src, i) => {
    if (vertical) g.drawImage(src, 0, offset, cross, lengths[i]);
    else g.drawImage(src, offset, 0, lengths[i], cross);
    offset += lengths[i] + spacing;
  });
  return g.canvas;
}
function frame(id, src, p) {
  const w = src.width,
    h = src.height,
    m = p.Padding;
  const device = id === "phone-mockup" || id === "laptop-mockup",
    plain = id === "screenshot-studio";
  const rim = device ? Math.max(4, Math.round(w * 0.025)) : 0;
  const bar =
    device || plain ? 0 : Math.max(20, Math.min(90, Math.round(w * 0.065)));
  const laptop = id === "laptop-mockup",
    extra = laptop ? rim * 3 : 0;
  const g = surface(
    w + 2 * (m + rim + extra),
    h + 2 * (m + rim) + bar + (laptop ? rim : 0),
    p.Background,
  );
  const x = m + extra,
    y = m;
  g.shadowBlur = m * 0.6;
  g.shadowOffsetY = m * 0.25;
  g.shadowColor = "#10102f77";
  g.fillStyle = device ? "#171922" : "#f4f5fc";
  g.beginPath();
  g.roundRect(x, y, w + 2 * rim, h + 2 * rim + bar, device ? rim * 2 : bar / 4);
  g.fill();
  g.shadowColor = "transparent";
  if (laptop) {
    g.fillStyle = "#bcc6d6";
    g.fillRect(m, y + h + 2 * rim, w + 2 * rim + 2 * extra, rim);
  }
  if (bar) {
    g.font = bar * 0.45 + "px sans-serif";
    g.textBaseline = "middle";
    if (id === "windows-window-frame") {
      g.fillStyle = "#222";
      g.textAlign = "right";
      g.fillText("—    □    ×", x + w - bar * 0.3, y + bar / 2, w * 0.7);
    } else {
      ["#fd6058", "#ffbd44", "#28c840"].forEach((c, i) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(
          x + bar * (0.5 + i * 0.55),
          y + bar / 2,
          bar * 0.16,
          0,
          Math.PI * 2,
        );
        g.fill();
      });
      if (p.Address) {
        g.fillStyle = "#454559";
        g.fillText(
          p.Address,
          x + 2 * bar,
          y + bar / 2,
          Math.max(1, w - 2.5 * bar),
        );
      }
    }
  }
  g.beginPath();
  g.roundRect(x + rim, y + rim + bar, w, h, device ? rim : plain ? m / 4 : 0);
  g.clip();
  g.drawImage(src, x + rim, y + rim + bar);
  return g.canvas;
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (a) =>
  "#" +
  Array.from(a)
    .slice(0, 3)
    .map((n) => Math.round(n).toString(16).padStart(2, "0"))
    .join("");
function effect(id, src, p) {
  if (id === "pixel-art-maker")
    return effect("posterize-image", effect("image-pixelate", src, p), p);
  const { width: w, height: h } = src,
    g = draw(src);
  if (id === "image-pixelate" || id === "halftone-generator") {
    const b = p["Block size"] || p["Dot spacing"],
      cols = Math.ceil(w / b),
      rows = Math.ceil(h / b);
    const small = draw(src, cols, rows);
    if (id === "image-pixelate") {
      g.clearRect(0, 0, w, h);
      g.imageSmoothingEnabled = false;
      g.drawImage(small.canvas, 0, 0, w, h);
    } else {
      checkImage(cols * rows <= 500000, "Increase dot spacing for this image.");
      const data = small.getImageData(0, 0, cols, rows).data;
      g.fillStyle = "white";
      g.fillRect(0, 0, w, h);
      g.fillStyle = p.Ink;
      for (let i = 0; i < data.length; i += 4) {
        const lum = (data[i] + data[i + 1] + data[i + 2]) / 765;
        g.beginPath();
        g.arc(
          ((((i / 4) % cols) + 0.5) * w) / cols,
          ((Math.floor(i / 4 / cols) + 0.5) * h) / rows,
          (b * 0.55 * Math.sqrt(1 - lum) * data[i + 3]) / 255,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
    }
    return g.canvas;
  }
  const img = g.getImageData(0, 0, w, h),
    d = img.data;
  const source = [
    "edge-detection",
    "emboss-image",
    "sharpen-image",
    "photo-to-sketch",
  ].includes(id)
    ? d.slice()
    : null;
  const shade = (idx) =>
    source[idx] * 0.299 + source[idx + 1] * 0.587 + source[idx + 2] * 0.114;
  const a = rgb(p.Shadows || p.Ink || p.Color || "#000000"),
    z = rgb(p.Highlights || "#ffffff");
  const strength = p["Strength (%)"] / 100;
  const matrices = {
    Protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
    Deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
    Tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
  };
  const matrix = matrices[p.Preview];
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i],
      green = d[i + 1],
      b = d[i + 2],
      l = 0.299 * r + 0.587 * green + 0.114 * b;
    let gray;
    if (id === "threshold-image") gray = l >= p.Threshold ? 255 : 0;
    if (
      id === "remove-white-background" &&
      Math.min(r, green, b) >= p.Threshold
    )
      d[i + 3] = 0;
    if (id === "green-screen-remover" && green - Math.max(r, b) >= p.Difference)
      d[i + 3] = 0;
    if (id === "signature-extractor")
      d[i + 3] *= Math.max(0, 1 - l / p["Paper cutoff"]);
    if (source) {
      const col = (i / 4) % w,
        L = col ? -4 : 0,
        R = col < w - 1 ? 4 : 0,
        U = i >= 4 * w ? -4 * w : 0,
        D = i < 4 * w * (h - 1) ? 4 * w : 0;
      if (id === "sharpen-image") {
        for (let c = i; c < i + 3; c++)
          d[c] +=
            strength *
            (4 * d[c] -
              source[c + U] -
              source[c + D] -
              source[c + L] -
              source[c + R]);
      } else if (id === "emboss-image")
        gray = 128 + shade(i + D + R) - shade(i + U + L);
      else {
        const dx =
          shade(i + U + R) +
          2 * shade(i + R) +
          shade(i + D + R) -
          shade(i + U + L) -
          2 * shade(i + L) -
          shade(i + D + L);
        const dy =
          shade(i + D + L) +
          2 * shade(i + D) +
          shade(i + D + R) -
          shade(i + U + L) -
          2 * shade(i + U) -
          shade(i + U + R);
        const edge = Math.hypot(dx, dy);
        gray = id === "edge-detection" ? edge : 255 - edge * p.Contrast;
      }
    }
    const grain =
      id === "film-grain" ? (Math.random() - 0.5) * p.Strength * 2 : 0;
    for (let c = 0; c < 3; c++) {
      const v = d[i + c];
      if (gray !== undefined) d[i + c] = gray;
      else
        switch (id) {
          case "invert-image":
            d[i + c] = 255 - v;
            break;
          case "gamma-correction":
            d[i + c] = 255 * (v / 255) ** (1 / p.Gamma);
            break;
          case "posterize-image":
            d[i + c] =
              (Math.round((v * (p.Levels - 1)) / 255) * 255) / (p.Levels - 1);
            break;
          case "solarize-image":
            if (v >= p.Threshold) d[i + c] = 255 - v;
            break;
          case "duotone-generator":
            d[i + c] = a[c] + ((z[c] - a[c]) * l) / 255;
            break;
          case "colorize-image":
            d[i + c] = v * (1 - strength) + (strength * l * a[c]) / 255;
            break;
          case "film-grain":
            d[i + c] = v + grain;
            break;
          case "signature-extractor":
            d[i + c] = a[c];
            break;
          case "image-color-blindness":
            d[i + c] =
              matrix[c * 3] * r +
              matrix[c * 3 + 1] * green +
              matrix[c * 3 + 2] * b;
            break;
        }
    }
  }
  g.putImageData(img, 0, 0);
  return g.canvas;
}
function renderImage(tool, images, p) {
  const { id, mode, section } = tool,
    src = images[0],
    w = src?.width,
    h = src?.height;
  if (mode === "join") return combine(id, images, p);
  if (section === "Layout & mockups") return frame(id, src, p);
  if (section === "Color & effects") return effect(id, src, p);
  if (mode === "generate") {
    const width = p.Width || +p.Size,
      height = p.Height || +p.Size,
      g = surface(width, height, p.Background);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = p.Color;
    g.font =
      "bold " +
      Math.max(1, Math.round(height * (p.Text ? 0.64 : 0.15))) +
      "px sans-serif";
    g.fillText(
      p.Text || p.Label || width + " × " + height,
      width / 2,
      height / 2,
      width * 0.9,
    );
    return g.canvas;
  }
  switch (id) {
    case "circle-crop":
    case "image-flip":
    case "image-transform":
    case "batch-rotate":
    case "batch-crop":
      return transform(src, p, id === "circle-crop");
    case "batch-resize": {
      const k = Math.min(
        p.Width / w,
        p.Height / h,
        p.Upscale === "No" ? 1 : Infinity,
      );
      return draw(src, w * k, h * k).canvas;
    }
    case "image-border": {
      const t = p.Thickness,
        g = surface(w + 2 * t, h + 2 * t, p.Color);
      g.clearRect(t, t, w, h);
      g.drawImage(src, t, t);
      return g.canvas;
    }
    case "rounded-corners": {
      const g = surface(w, h);
      g.beginPath();
      g.roundRect(0, 0, w, h, (Math.min(w, h) * p["Radius (%)"]) / 100);
      g.clip();
      g.drawImage(src, 0, 0);
      return g.canvas;
    }
    case "favicon-generator":
    case "image-to-ico":
      return square(src, +p.Size);
    case "add-caption":
    case "meme-generator":
    case "image-watermark": {
      const extra = id === "add-caption" ? Math.ceil(p.Size * 1.6) : 0,
        g = surface(w, h + extra);
      g.drawImage(src, 0, 0);
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = "bold " + p.Size + "px sans-serif";
      if (extra) {
        g.fillStyle = p.Background;
        g.fillRect(0, h, w, extra);
        g.fillStyle = p.Color;
        g.fillText(p.Caption, w / 2, h + extra / 2, w * 0.94);
      } else if (id === "image-watermark") {
        const pos =
          p.Position === "Top left" ? -1 : p.Position === "Center" ? 0 : 1;
        g.textAlign = pos < 0 ? "left" : pos > 0 ? "right" : "center";
        g.globalAlpha = p["Opacity (%)"] / 100;
        g.fillStyle = p.Color;
        g.fillText(
          p.Text,
          w * (0.5 + pos * 0.46),
          h / 2 + pos * Math.max(0, h * 0.46 - p.Size / 2),
          w * 0.92,
        );
      } else {
        g.fillStyle = "white";
        g.lineWidth = p.Size * 0.1;
        g.lineJoin = "round";
        for (const [text, y] of [
          [p.Top, p.Size * 0.8],
          [p.Bottom, h - p.Size * 0.8],
        ]) {
          g.strokeText(text, w / 2, y, w * 0.94);
          g.fillText(text, w / 2, y, w * 0.94);
        }
      }
      return g.canvas;
    }
    case "image-redact": {
      const g = draw(src),
        x = p["Left (%)"],
        y = p["Top (%)"],
        left = Math.floor((w * x) / 100),
        top = Math.floor((h * y) / 100);
      g.fillStyle = "#000";
      g.fillRect(
        left,
        top,
        Math.ceil((w * (x + p["Width (%)"])) / 100) - left,
        Math.ceil((h * (y + p["Height (%)"])) / 100) - top,
      );
      return g.canvas;
    }
    case "image-compare": {
      const g = draw(src),
        x = Math.round((w * p["Divider (%)"]) / 100);
      g.clearRect(x, 0, w - x, h);
      g.beginPath();
      g.rect(x, 0, w - x, h);
      g.clip();
      g.drawImage(images[1], 0, 0, w, h);
      return g.canvas;
    }
    default:
      return draw(src).canvas;
  }
}
function inspectImage(id, c, p) {
  const w = c.width,
    h = c.height;
  if (id === "color-extractor") {
    const x = Math.round(((w - 1) * p["X (%)"]) / 100),
      y = Math.round(((h - 1) * p["Y (%)"]) / 100);
    const v = c.getContext("2d").getImageData(x, y, 1, 1).data;
    return (
      hex(v) +
      " · RGBA " +
      Array.from(v).join(", ") +
      " · (" +
      x +
      ", " +
      y +
      ")"
    );
  }
  if (id === "image-palette") {
    const k = Math.min(1, 200 / Math.max(w, h)),
      g = draw(c, w * k, h * k),
      a = g.getImageData(0, 0, g.canvas.width, g.canvas.height).data,
      bins = new Map();
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 64) continue;
      const key = (a[i] >> 5) * 64 + (a[i + 1] >> 5) * 8 + (a[i + 2] >> 5);
      const bin = bins.get(key) || [0, 0, 0, 0];
      bin[3]++;
      for (let j = 0; j < 3; j++) bin[j] += a[i + j];
      bins.set(key, bin);
    }
    return (
      [...bins.values()]
        .sort((a, b) => b[3] - a[3])
        .slice(0, p.Colors)
        .map((b) => hex(b.map((v) => v / b[3])))
        .join("\n") || "No opaque pixels"
    );
  }
  if (id === "image-to-ascii") {
    const cols = p.Columns,
      rows = Math.min(1000, Math.max(1, Math.round(((cols * h) / w) * 0.5))),
      g = surface(cols, rows, "white");
    g.drawImage(c, 0, 0, cols, rows);
    const a = g.getImageData(0, 0, cols, rows).data;
    let s = "";
    for (let i = 0; i < a.length; i += 4)
      s +=
        "@%#*+=-:. "[Math.round((a[i] + a[i + 1] + a[i + 2]) / 85)] +
        ((i / 4 + 1) % cols ? "" : "\n");
    return s;
  }
  return "";
}
function tileImage(src, p) {
  const { Columns: cols, Rows: rows } = p;
  checkImage(
    cols <= src.width && rows <= src.height,
    "Use fewer tiles than source pixels.",
  );
  const outputs = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const left = Math.floor((x * src.width) / cols),
        top = Math.floor((y * src.height) / rows);
      const g = surface(
        Math.floor(((x + 1) * src.width) / cols) - left,
        Math.floor(((y + 1) * src.height) / rows) - top,
      );
      g.drawImage(src, -left, -top);
      outputs.push(g.canvas);
    }
  return outputs;
}
function png(c) {
  return new Promise((resolve, reject) =>
    c.toBlob(
      (b) => (b ? resolve(b) : reject(Error("Could not encode image."))),
      "image/png",
    ),
  );
}
async function ico(c) {
  const data = await png(c);
  const header = new Uint8Array(22),
    v = new DataView(header.buffer);
  v.setUint16(2, 1, true);
  v.setUint16(4, 1, true);
  header[6] = c.width % 256;
  header[7] = c.height % 256;
  v.setUint16(10, 1, true);
  v.setUint16(12, 32, true);
  v.setUint32(14, data.size, true);
  v.setUint32(18, 22, true);
  return new Blob([header, data], { type: "image/x-icon" });
}
