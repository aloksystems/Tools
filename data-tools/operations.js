"use strict";
function requireData(valid, message) {
  if (!valid) throw Error(message);
}
function percentile(a, p) {
  const index = ((a.length - 1) * p) / 100,
    lo = Math.floor(index),
    t = index - lo;
  return a[lo] * (1 - t) + a[Math.ceil(index)] * t;
}
function statistics(id, s, p) {
  const tokens = s.trim().split(/[\s,;]+/);
  requireData(
    tokens.every((v) => v !== "" && Number.isFinite(Number(v))) &&
      !/[,;]\s*[,;]/.test(s),
    "Enter numbers separated by commas, spaces or newlines.",
  );
  const a = tokens.map(Number).sort((a, b) => a - b),
    n = a.length;
  const sample = p.Dataset === "Sample";
  requireData(!sample || n > 1, "A sample requires at least two values.");
  const sum = a.reduce((t, x) => t + x, 0),
    mean = sum / n;
  const variance =
    a.reduce((t, x) => t + (x - mean) ** 2, 0) / (n - Number(sample));
  const rows = [
    ["Measure", "Value"],
    ["Count", n],
  ];
  if (id === "percentile-calculator")
    rows.push(["P" + p.Percentile, percentile(a, p.Percentile)]);
  else {
    requireData(
      Number.isFinite(variance),
      "The values are too large to calculate reliably.",
    );
    rows.push(
      ["Mean", mean],
      ["Variance", variance],
      ["Standard deviation", Math.sqrt(variance)],
    );
    if (id === "statistics-calculator") {
      const counts = new Map();
      let high = 0;
      for (const x of a) {
        const count = (counts.get(x) || 0) + 1;
        counts.set(x, count);
        high = Math.max(high, count);
      }
      rows.push(
        ["Sum", sum],
        ["Minimum", a[0]],
        ["First quartile", percentile(a, 25)],
        ["Median", percentile(a, 50)],
        ["Third quartile", percentile(a, 75)],
        ["Maximum", a[n - 1]],
        ["Range", a[n - 1] - a[0]],
        [
          "Mode",
          high === 1
            ? "None"
            : [...counts]
                .filter(([, c]) => c === high)
                .map(([x]) => x)
                .join(", "),
        ],
      );
    }
  }
  return rows;
}
function schema(value, required = true) {
  if (Array.isArray(value)) {
    const variants = new Map();
    for (const item of value) {
      const def = schema(item, required);
      variants.set(JSON.stringify(def), def);
    }
    return {
      type: "array",
      items:
        variants.size > 1
          ? { anyOf: [...variants.values()] }
          : variants.values().next().value || {},
    };
  }
  if (value !== null && typeof value === "object") {
    const keys = Object.keys(value).sort();
    return {
      type: "object",
      properties: Object.fromEntries(
        keys.map((k) => [k, schema(value[k], required)]),
      ),
      ...(required && keys.length ? { required: keys } : {}),
    };
  }
  return {
    type:
      value === null
        ? "null"
        : Number.isInteger(value)
          ? "integer"
          : typeof value,
  };
}
function jsonOperation(id, s, p) {
  const data = JSON.parse(s);
  if (id === "json-schema")
    return {
      $schema: "https://json-schema.org/draft/2020-12/schema",
      ...schema(data, p.Properties !== "Optional"),
    };
  function sort(v) {
    if (Array.isArray(v)) return v.map(sort);
    if (v && typeof v === "object")
      return Object.fromEntries(
        Object.keys(v)
          .sort()
          .map((k) => [k, sort(v[k])]),
      );
    return v;
  }
  return p.Keys === "Alphabetical" ? sort(data) : data;
}
function csvOperation(id, s, p) {
  const { data, errors } = Papa.parse(s, {
    delimiter: ",",
    skipEmptyLines: true,
  });
  requireData(!errors.length, errors[0]?.message);
  const [h, ...rows] = data;
  requireData(
    h?.length && rows.every((r) => r.length === h.length),
    "Use a header and the same number of fields in every row.",
  );
  requireData(
    h.every((v) => v.trim()) && new Set(h).size === h.length,
    "Use unique, nonempty column names.",
  );
  const col = (name) => {
    const i = h.indexOf(name);
    requireData(i !== -1, "Choose a column from " + h.join(", ") + ".");
    return i;
  };
  if (id === "csv-merge-columns") {
    const cols = p.Columns.split(",").map((k) => col(k.trim())),
      name = p["New column"].trim();
    requireData(
      cols.length >= 2 && new Set(cols).size === cols.length,
      "Choose at least two different columns.",
    );
    requireData(name && !h.includes(name), "Use a new, nonempty column name.");
    return [
      [...h, name],
      ...rows.map((r) => [...r, cols.map((i) => r[i]).join(p.Separator)]),
    ];
  }
  if (id === "csv-split-column") {
    const i = col(p.Column);
    requireData(p.Separator.length, "Enter a separator.");
    const parts = rows.map((r) => r[i].split(p.Separator));
    const count = parts.reduce((n, a) => Math.max(n, a.length), 1);
    requireData(
      count <= 500 && count * rows.length <= 1000000,
      "Too many output cells. Choose a different separator.",
    );
    const labels = Array.from(
      { length: count },
      (_, k) => p.Column + " " + (k + 1),
    );
    requireData(
      !labels.some((v) => h.includes(v)),
      "Rename existing numbered columns first.",
    );
    return [
      [...h, ...labels],
      ...rows.map((r, j) => [...r, ...labels.map((_, k) => parts[j][k] ?? "")]),
    ];
  }
  if (id === "csv-missing") {
    const markers = new Set([
      "",
      ...p["Markers (comma-separated)"]
        .toLowerCase()
        .split(",")
        .map((v) => v.trim()),
    ]);
    return [
      ["Column", "Missing", "Present", "Missing %"],
      ...h.map((v, i) => {
        const n = rows.filter((r) =>
          markers.has(r[i].trim().toLowerCase()),
        ).length;
        return [
          v,
          n,
          rows.length - n,
          rows.length ? ((100 * n) / rows.length).toFixed(2) : 0,
        ];
      }),
    ];
  }
  if (id === "csv-chart") {
    const x = col(p["Label column"]),
      y = col(p["Value column"]);
    requireData(
      rows.length > 0 && rows.length <= 100,
      "Choose 1 to 100 data rows.",
    );
    requireData(
      rows.every((r) => r[y].trim() && Number.isFinite(+r[y])),
      "Choose a numeric column with no blanks.",
    );
    return [[h[x], h[y]], ...rows.map((r) => [r[x], +r[y]])];
  }
  if (p.Order === "Original" && !p.Contains) return data;
  const i = col(p.Column),
    filtered = rows.filter((r) =>
      r[i].toLowerCase().includes(p.Contains.toLowerCase()),
    );
  const numeric = filtered.every((r) => r[i].trim() && Number.isFinite(+r[i]));
  const collator = new Intl.Collator(undefined, { numeric: true });
  if (p.Order !== "Original")
    filtered.sort(
      (a, b) =>
        (p.Order === "Ascending" ? 1 : -1) *
        (numeric ? a[i] - b[i] : collator.compare(a[i], b[i])),
    );
  return [h, ...filtered];
}
function hexDump(bytes, offset) {
  const lines = [
    "OFFSET      HEX                                               ASCII",
  ];
  for (let i = 0; i < bytes.length; i += 16) {
    const chunk = [...bytes.slice(i, i + 16)];
    const hex = chunk.map((b) => b.toString(16).padStart(2, "0")).join(" ");
    lines.push(
      (offset + i).toString(16).padStart(10, "0") +
        "  " +
        hex.padEnd(48) +
        "  " +
        chunk
          .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : "."))
          .join(""),
    );
  }
  return lines.join("\n");
}
function identify(bytes) {
  const ascii = String.fromCharCode(...bytes.slice(0, 16));
  if (ascii.startsWith("RIFF"))
    return (
      { WEBP: "WebP", WAVE: "WAV", "AVI ": "AVI" }[ascii.slice(8, 12)] || "RIFF"
    );
  if (ascii.slice(4, 8) === "ftyp")
    return "ISO media (" + ascii.slice(8, 12) + ")";
  const sig = [...bytes.slice(0, 16)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  for (const [prefix, type] of Object.entries({
    "89504e470d0a1a0a": "PNG",
    ffd8ff: "JPEG",
    47494638: "GIF",
    25504446: "PDF",
    "504b0304": "ZIP or Office container",
    "504b0506": "ZIP",
    "1f8b": "GZIP",
    "424d": "BMP",
    "377abcaf271c": "7-Zip",
    52417221: "RAR",
    "49492a00": "TIFF",
    "4d4d002a": "TIFF",
    "4f676753": "Ogg",
    "664c6143": "FLAC",
    494433: "MP3 (ID3)",
    "00000100": "ICO",
    d0cf11e0a1b11ae1: "OLE container",
  }))
    if (sig.startsWith(prefix)) return type;
  return bytes.length ? "Unknown" : "Empty file";
}
async function firstDifference(a, b) {
  const n = Math.min(a.size, b.size),
    step = 1024 * 1024;
  for (let start = 0; start < n; start += step) {
    const [left, right] = await Promise.all(
      [a, b].map(
        async (f) =>
          new Uint8Array(await f.slice(start, start + step).arrayBuffer()),
      ),
    );
    for (let i = 0; i < Math.min(left.length, right.length); i++)
      if (left[i] !== right[i]) return start + i;
  }
  return a.size === b.size ? -1 : n;
}
async function duplicates(files) {
  const groups = new Map();
  for (const f of files) {
    const candidates = groups.get(f.size) || [];
    let match;
    for (const g of candidates)
      if ((await firstDifference(f, g[0])) === -1) {
        match = g;
        break;
      }
    if (match) match.push(f);
    else candidates.push([f]);
    groups.set(f.size, candidates);
  }
  return [...groups.values()].flat().filter((g) => g.length > 1);
}
function uniqueName(name, used) {
  name =
    name.replace(/[\\/:*?"<>|\x00-\x1F]/g, "_").replace(/[ .]+$/, "") || "file";
  let value = name,
    n = 2;
  const dot = name.lastIndexOf("."),
    base = dot > 0 ? name.slice(0, dot) : name,
    ext = dot > 0 ? name.slice(dot) : "";
  while (used.has(value.toLowerCase())) value = base + " (" + n++ + ")" + ext;
  used.add(value.toLowerCase());
  return value;
}
if (typeof module !== "undefined")
  module.exports = {
    statistics,
    percentile,
    schema,
    jsonOperation,
    csvOperation,
    hexDump,
    identify,
    firstDifference,
    duplicates,
    uniqueName,
  };
