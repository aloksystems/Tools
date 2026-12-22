"use strict";
const round = (n) => Number(n.toFixed(5));
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
const hex = (a) =>
  "#" +
  a
    .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0"))
    .join("");
const mix = (a, b, t) => hex(rgb(a).map((x, i) => x * (1 - t) + rgb(b)[i] * t));
function requireValue(ok, message) {
  if (!ok) throw Error(message);
}
function hsl(s) {
  const [r, g, b] = rgb(s).map((v) => v / 255);
  const hi = Math.max(r, g, b),
    lo = Math.min(r, g, b),
    d = hi - lo,
    l = (hi + lo) / 2;
  const h = !d
    ? 0
    : hi === r
      ? (g - b) / d
      : hi === g
        ? 2 + (b - r) / d
        : 4 + (r - g) / d;
  return [
    round((60 * h + 360) % 360),
    round(d ? (100 * d) / (1 - Math.abs(2 * l - 1)) : 0),
    round(100 * l),
  ];
}
function fromHsl(h, s, l) {
  const a = (s / 100) * Math.min(l, 100 - l);
  return hex(
    [0, 8, 4].map((n) => {
      const k = (n + h / 30 + 12) % 12;
      return (255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))) / 100;
    }),
  );
}
function contrast(a, b) {
  const luminance = (color) =>
    rgb(color).reduce((total, v, i) => {
      const c = v / 255;
      return (
        total +
        [0.2126, 0.7152, 0.0722][i] *
          (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
      );
    }, 0);
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function palette(base, mode) {
  const [h, s, l] = hsl(base);
  const angles = {
    Analogous: [-60, -30, 0, 30, 60],
    Triadic: [-120, -120, 0, 120, 120],
    Complementary: [0, 0, 0, 180, 180],
    Monochrome: [0, 0, 0, 0, 0],
  };
  return angles[mode].map((a, i) =>
    i === 2
      ? base
      : fromHsl(h + a, s, clamp(l + [-25, -12, 0, 12, 25][i], 5, 95)),
  );
}
function fluidValues(p) {
  const min = p["Min size (px)"],
    max = p["Max size (px)"],
    a = p["Min viewport"],
    b = p["Max viewport"];
  requireValue(
    b > a && max >= min,
    "Maximum viewport must exceed minimum. Keep sizes in ascending order.",
  );
  const slope = (max - min) / (b - a),
    offset = min - a * slope;
  return {
    css:
      "clamp(" +
      min +
      "px, " +
      round(offset) +
      "px + " +
      round(slope * 100) +
      "vw, " +
      max +
      "px)",
    at: (w) => clamp(offset + slope * w, min, max),
  };
}
function units(p) {
  const w = p.Width,
    h = p.Height;
  const factors = w
    ? {
        px: 1,
        vw: w / 100,
        vh: h / 100,
        vmin: Math.min(w, h) / 100,
        vmax: Math.max(w, h) / 100,
      }
    : { px: 1, rem: p["Root (px)"], em: p["Parent (px)"] };
  const px = p.Value * factors[p.Unit];
  return Object.fromEntries(
    Object.keys(factors).map((k) => [k, round(px / factors[k])]),
  );
}
function texture(id, p) {
  const c = document.createElement("canvas"),
    g = c.getContext("2d");
  const n = p.Spacing * p["Tiles per side"] || 128;
  const w = (c.width = p.Width || n),
    h = (c.height = p.Height || n);
  if (id === "background-generator") {
    const r = ((p.Angle - 90) * Math.PI) / 180,
      dx = Math.cos(r),
      dy = Math.sin(r),
      half = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;
    const bg = g.createLinearGradient(
      w / 2 - half * dx,
      h / 2 - half * dy,
      w / 2 + half * dx,
      h / 2 + half * dy,
    );
    bg.addColorStop(0, p.Start);
    bg.addColorStop(1, p.End);
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(
      w * 0.74,
      h * 0.28,
      0,
      w * 0.74,
      h * 0.28,
      Math.max(w, h) * 0.65,
    );
    glow.addColorStop(0, p.Glow);
    glow.addColorStop(1, p.Glow + "00");
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
  } else if (id === "pattern-generator") {
    const step = p.Spacing,
      t = p.Thickness;
    requireValue(t <= step, "Thickness must fit the spacing.");
    g.fillStyle = p.Paper;
    g.fillRect(0, 0, w, h);
    g.fillStyle = p.Ink;
    for (let x = 0; x < w; x += step)
      for (let y = 0; y < h; y += step) {
        if (p.Pattern === "Dots") {
          g.beginPath();
          g.arc(x + step / 2, y + step / 2, t / 2, 0, Math.PI * 2);
          g.fill();
        } else if (p.Pattern === "Checkerboard") {
          g.fillRect(x, y, step / 2, step / 2);
          g.fillRect(x + step / 2, y + step / 2, step / 2, step / 2);
        } else {
          g.fillRect(x, y, t, step);
          if (p.Pattern === "Grid") g.fillRect(x, y, step, t);
        }
      }
  } else {
    const img = g.createImageData(w, h),
      a = img.data,
      base = rgb(p.Background);
    let seed = p.Seed;
    for (let i = 0; i < a.length; i += 4) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const d = (seed / 4294967296 - 0.5) * p.Strength;
      for (let j = 0; j < 3; j++) a[i + j] = base[j] + d;
      a[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  return c;
}
function styles(id, p) {
  const px = (v) => v + "px",
    alpha = p["Opacity (%)"] / 100;
  const shadow = [
    px(p.X),
    px(p.Y),
    px(p.Blur),
    p.Spread === undefined ? "" : px(p.Spread),
    "rgba(" + rgb(p.Color || "#000000").join(", ") + ", " + alpha + ")",
  ]
    .filter(Boolean)
    .join(" ");
  switch (id) {
    case "gradient-generator": {
      const colors = p.Start + ", " + p.End + " " + p["End stop (%)"] + "%";
      return {
        background:
          p.Type.toLowerCase() +
          "-gradient(" +
          (p.Type === "Radial"
            ? "circle"
            : (p.Type === "Conic" ? "from " : "") + p.Angle + "deg") +
          ", " +
          colors +
          ")",
      };
    }
    case "mesh-gradient-generator": {
      const spread = p["Spread (%)"];
      return {
        background:
          [
            ["10% 10%", p.Left],
            ["90% 15%", p.Right],
            ["55% 95%", p.Bottom],
          ]
            .map(
              ([pos, c]) =>
                "radial-gradient(ellipse at " +
                pos +
                ", " +
                c +
                ", transparent " +
                spread +
                "%)",
            )
            .join(",\n  ") +
          ", " +
          p.Base,
      };
    }
    case "css-pattern-generator": {
      const t = p.Thickness,
        s = p.Spacing;
      requireValue(t <= s, "Thickness must fit the spacing.");
      const line = (a) =>
        "linear-gradient(" +
        a +
        "deg, " +
        p.Ink +
        " " +
        t +
        "px, transparent " +
        t +
        "px)";
      const images = {
        Grid: line(90) + ", " + line(0),
        Stripes: line(90),
        Dots:
          "radial-gradient(circle, " +
          p.Ink +
          " " +
          t / 2 +
          "px, transparent " +
          t / 2 +
          "px)",
        Checkerboard:
          "conic-gradient(" +
          p.Ink +
          " 25%, transparent 0 50%, " +
          p.Ink +
          " 0 75%, transparent 0)",
      };
      return {
        "background-color": p.Paper,
        "background-image": images[p.Pattern],
        "background-size": s + "px " + s + "px",
      };
    }
    case "border-radius":
      return {
        background: p.Fill,
        "border-radius": [
          "Top left",
          "Top right",
          "Bottom right",
          "Bottom left",
        ]
          .map((k) => px(p[k]))
          .join(" "),
      };
    case "css-blob-generator": {
      const x = p.Horizontal,
        y = p.Vertical,
        z = p.Skew;
      return {
        background: p.Fill,
        "border-radius":
          [x, 100 - x, z, 100 - z].join("% ") +
          "% / " +
          [y, z, 100 - z, 100 - y].join("% ") +
          "%",
      };
    }
    case "css-button-generator":
      return {
        background: p.Fill,
        color: p.Text,
        padding: px(p["Vertical padding"]) + " " + px(p["Horizontal padding"]),
        "font-size": px(p["Font size"]),
        "font-weight": "700",
        "border-radius": px(p.Radius),
        border: "none",
      };
    case "css-shadow":
      return { "box-shadow": shadow };
    case "text-shadow-generator":
      return { "text-shadow": shadow };
    case "glassmorphism-generator":
      return {
        background: "rgba(" + rgb(p.Tint).join(", ") + ", " + alpha + ")",
        "backdrop-filter": "blur(" + px(p.Blur) + ")",
        "border-radius": px(p.Radius),
        border: "1px solid rgba(255,255,255,.55)",
      };
    case "neo-brutalism-generator":
      return {
        background: p.Fill,
        color: p.Ink,
        border: px(p.Border) + " solid " + p.Ink,
        "box-shadow": px(p.Offset) + " " + px(p.Offset) + " 0 " + p.Ink,
        "border-radius": px(p.Radius),
      };
    case "neumorphism-generator": {
      const prefix = p.Style === "Inset" ? "inset " : "";
      return {
        background: p.Surface,
        "border-radius": px(p.Radius),
        "box-shadow": [1, -1]
          .map(
            (sign) =>
              prefix +
              px(sign * p.Depth) +
              " " +
              px(sign * p.Depth) +
              " " +
              px(p.Blur) +
              " " +
              mix(
                p.Surface,
                sign > 0 ? "#000000" : "#ffffff",
                sign > 0 ? 0.21 : 0.84,
              ),
          )
          .join(", "),
      };
    }
  }
}
function svgData(input, mode) {
  requireValue(
    input.length < 2000000,
    "Use an SVG under two million characters.",
  );
  requireValue(
    !/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(input),
    "Use a standalone SVG without a document type or external stylesheet.",
  );
  const doc = new DOMParser().parseFromString(input, "image/svg+xml"),
    root = doc.documentElement;
  requireValue(
    root.localName === "svg" && !doc.querySelector("parsererror"),
    "Enter valid SVG markup.",
  );
  if (!root.getAttribute("xmlns"))
    root.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  const counts = new Map(),
    colors = new Set();
  for (const node of [root, ...root.querySelectorAll("*")]) {
    requireValue(
      !/^(script|foreignObject|iframe|embed|object|animate.*|set|style|image)$/i.test(
        node.localName,
      ),
      "Use static SVG shapes with inline colors and no scripts, stylesheets or linked images.",
    );
    for (const attr of node.attributes) {
      requireValue(
        !/^on/i.test(attr.localName) &&
          !(attr.localName === "href" && !attr.value.startsWith("#")) &&
          !/url\(\s*['"]?(?!#)[^)]/i.test(attr.value),
        "Only internal SVG references are supported.",
      );
      if (["fill", "stroke"].includes(attr.name)) colors.add(attr.value);
    }
    counts.set(node.localName, (counts.get(node.localName) || 0) + 1);
  }
  if (mode === "svg-optimizer") {
    for (const node of root.querySelectorAll("metadata")) node.remove();
    const walk = doc.createTreeWalker(
        root,
        NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_TEXT,
      ),
      remove = [];
    while (walk.nextNode()) {
      const node = walk.currentNode;
      if (
        node.nodeType === 8 ||
        (!node.nodeValue.trim() &&
          !node.parentElement.closest("text,tspan,textPath,[xml\\:space]"))
      )
        remove.push(node);
    }
    remove.forEach((n) => n.remove());
  }
  const xml = new XMLSerializer().serializeToString(root);
  const inspect = [
    "ViewBox: " + (root.getAttribute("viewBox") || "unspecified"),
    "Width: " + (root.getAttribute("width") || "auto"),
    "Height: " + (root.getAttribute("height") || "auto"),
    "Paints: " + [...colors].join(", "),
    ...[...counts].map(([k, n]) => k + ": " + n),
  ].join("\n");
  return { xml, inspect };
}
if (typeof module !== "undefined")
  module.exports = {
    rgb,
    hex,
    mix,
    hsl,
    fromHsl,
    contrast,
    palette,
    fluidValues,
    units,
    styles,
  };
