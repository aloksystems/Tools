"use strict";
const catalog = [];
let section = "JSON";
function add(id, name, description, fields, run, libs = []) {
  catalog.push({
    id,
    name,
    description,
    section,
    fields: Object.entries(fields),
    run,
    libs,
  });
}
function ensure(ok, message) {
  if (!ok) throw Error(message);
}
const pretty = (x) => JSON.stringify(x, null, 2);
const parse = JSON.parse;
const sample = '{"team":"ElseAI","items":[{"id":1,"active":true}]}';
const json = { JSON: sample };
const visit = (x, f) =>
  Array.isArray(x)
    ? x.map((v) => visit(v, f))
    : x && typeof x === "object"
      ? Object.fromEntries(f(Object.keys(x)).map((k) => [k, visit(x[k], f)]))
      : x;
add(
  "json-formatter",
  "JSON Formatter",
  "Indent JSON with two or four spaces.",
  { ...json, Spaces: ["2", "4"] },
  (s, n) => JSON.stringify(parse(s), null, +n),
);
add(
  "json-validator",
  "JSON Validator",
  "Check syntax and identify the top-level type.",
  json,
  (s) => {
    const v = parse(s);
    return (
      "Valid JSON · " +
      (Array.isArray(v) ? "array" : v === null ? "null" : typeof v)
    );
  },
);
add(
  "json-minifier",
  "JSON Minifier",
  "Remove unnecessary whitespace from JSON.",
  json,
  (s) => JSON.stringify(parse(s)),
);
add(
  "json-sort-keys",
  "JSON Sort Keys",
  "Sort object keys recursively while preserving array order.",
  json,
  (s) => pretty(visit(parse(s), (keys) => keys.sort())),
);
add(
  "json-escape",
  "JSON Escape",
  "Quote plain text as a JSON string.",
  { Text: 'Hello "world"\nNext line' },
  (s) => JSON.stringify(s),
);
add(
  "json-unescape",
  "JSON Unescape",
  "Read a quoted JSON string and restore line breaks.",
  { "Quoted string": '"Hello\\nworld"' },
  (s) => {
    const v = parse(s);
    ensure(typeof v === "string", "Enter a quoted string.");
    return v;
  },
);
function flatten(value, path = "", out = Object.create(null)) {
  if (value && typeof value === "object" && Object.keys(value).length) {
    for (const [key, v] of Object.entries(value))
      flatten(
        v,
        path +
          (Array.isArray(value)
            ? "[" + key + "]"
            : "[" + JSON.stringify(key) + "]"),
        out,
      );
  } else out[path] = value;
  return out;
}
function restore(s) {
  const entries = parse(s);
  ensure(
    entries && typeof entries === "object" && !Array.isArray(entries),
    "Enter a flat object.",
  );
  let root;
  for (const [path, value] of Object.entries(entries)) {
    const tokens = [...path.matchAll(/\[("(?:[^"\\]|\\.)*"|0|[1-9]\d*)\]/g)];
    ensure(tokens.map((t) => t[0]).join("") === path, "Invalid bracket path.");
    const keys = tokens.map((t) => parse(t[1]));
    if (!keys.length) {
      ensure(Object.keys(entries).length === 1, "Conflicting root.");
      return value;
    }
    const container = (k) => (typeof k === "number" ? [] : Object.create(null));
    root ??= container(keys[0]);
    let current = root;
    for (const [i, key] of keys.entries()) {
      ensure(
        current &&
          typeof current === "object" &&
          Array.isArray(current) === (typeof key === "number") &&
          (!Array.isArray(current) || key < 10000),
        "Incompatible path or array index.",
      );
      if (i === keys.length - 1) {
        ensure(!Object.hasOwn(current, key), "Conflicting path.");
        current[key] = value;
      } else {
        if (!Object.hasOwn(current, key)) current[key] = container(keys[i + 1]);
        current = current[key];
      }
    }
  }
  return root ?? {};
}
add(
  "json-flatten",
  "JSON Flatten",
  "Map nested values to reversible bracket paths.",
  json,
  (s) => pretty(flatten(parse(s))),
);
add(
  "json-unflatten",
  "JSON Unflatten",
  "Rebuild objects from JSON Flatten bracket paths.",
  { "Flat JSON": pretty(flatten(parse(sample))) },
  (s) => pretty(restore(s)),
);
add(
  "json-path",
  "JSONPath Tester",
  "Select values using simple dot keys, array positions and [*] wildcards.",
  { ...json, Path: "$.items[*].id" },
  (s, p) => {
    const steps = p.match(/\.[\w-]+|\[(?:\d+|\*)\]/g) || [];
    ensure(
      "$" + steps.join("") === p,
      "Start with $ and use .key, [0] or [*].",
    );
    let values = [parse(s)];
    for (const step of steps)
      values = values.flatMap((v) => {
        if (!v || typeof v !== "object") return [];
        const key = step.startsWith(".") ? step.slice(1) : step.slice(1, -1);
        return key === "*"
          ? Object.values(v)
          : Object.hasOwn(v, key)
            ? [v[key]]
            : [];
      });
    return pretty(values);
  },
);
function ts(x) {
  if (x === null) return "null";
  if (Array.isArray(x))
    return "Array<" + ([...new Set(x.map(ts))].join(" | ") || "unknown") + ">";
  if (typeof x !== "object") return typeof x;
  return (
    "{ " +
    Object.entries(x)
      .map(([k, v]) => JSON.stringify(k) + ": " + ts(v) + ";")
      .join(" ") +
    " }"
  );
}
add(
  "json-to-typescript",
  "JSON to TypeScript",
  "Infer a TypeScript type from a sample value.",
  json,
  (s) => "type Root = " + ts(parse(s)) + ";",
);
const diff = (a, b) => {
  const parts = Diff.diffLines(a, b, { timeout: 1000 });
  ensure(parts, "Comparison took too long.");
  return parts.every((p) => !p.added && !p.removed)
    ? "Identical"
    : parts
        .map((p) =>
          p.value
            .replace(/\n$/, "")
            .split("\n")
            .map((l) => (p.added ? "+ " : p.removed ? "- " : "  ") + l)
            .join("\n"),
        )
        .join("\n");
};
add(
  "json-diff",
  "JSON Diff",
  "Compare two values with sorted keys and normalized whitespace.",
  { Before: sample, After: sample.replace("true", "false") },
  (a, b) =>
    diff(...[a, b].map((s) => pretty(visit(parse(s), (k) => k.sort())))),
  ["diff.min"],
);
add(
  "diff-checker",
  "Diff Checker",
  "Compare lines. Added lines start with + and removed lines with −.",
  { Before: "Alpha\nBeta", After: "Alpha\nGamma" },
  diff,
  ["diff.min"],
);
section = "Structured data";
const csv = { CSV: "id,name\n1,Asha\n2,Ravi" };
const rows = { JSON: '[{"id":1,"name":"Asha"},{"id":2,"name":"Ravi"}]' };
const papa = ["papaparse.min"];
function table(s, delimiter = ",") {
  const { data, errors } = Papa.parse(s, { delimiter, skipEmptyLines: true });
  ensure(!errors.length, errors[0]?.message);
  ensure(
    data.length && data.every((r) => r.length === data[0].length),
    "Every row must have the same number of columns.",
  );
  return data;
}
const records = (a) => {
  const [header, ...body] = a;
  ensure(
    header.every((k) => k.trim()) && new Set(header).size === header.length,
    "Use unique nonempty headers.",
  );
  return body.map((r) => Object.fromEntries(header.map((k, i) => [k, r[i]])));
};
function objects(s) {
  const a = parse(s);
  ensure(
    Array.isArray(a) &&
      a.length &&
      a.every((r) => r && typeof r === "object" && !Array.isArray(r)),
    "Enter a nonempty array of objects.",
  );
  return a;
}
add(
  "csv-to-json",
  "CSV to JSON",
  "Use the first row as keys and keep cell values as strings.",
  csv,
  (s) => pretty(records(table(s))),
  papa,
);
add(
  "json-to-csv",
  "JSON to CSV",
  "Convert an array of flat objects to comma-separated rows.",
  rows,
  (s) => {
    const a = objects(s);
    return Papa.unparse(a, { columns: [...new Set(a.flatMap(Object.keys))] });
  },
  papa,
);
add(
  "csv-validator",
  "CSV Validator",
  "Check quoting, row widths and header uniqueness.",
  csv,
  (s) => "Valid CSV · " + records(table(s)).length + " data rows",
  papa,
);
add(
  "csv-analyzer",
  "CSV Analyzer",
  "Count rows, missing values and distinct values by column.",
  csv,
  (s) => {
    const [h, ...r] = table(s);
    return pretty({
      rows: r.length,
      columns: h.map((name, i) => ({
        name,
        missing: r.filter((a) => !a[i].trim()).length,
        distinct: new Set(r.map((a) => a[i])).size,
      })),
    });
  },
  papa,
);
add(
  "csv-formatter",
  "CSV Formatter",
  "Normalize CSV quoting and line endings.",
  { ...csv, Quotes: ["Always", "When needed"] },
  (s, q) => Papa.unparse(table(s), { quotes: q === "Always" }),
  papa,
);
add(
  "csv-cleaner",
  "CSV Cleaner",
  "Trim cells, remove blank rows and discard repeated data rows.",
  csv,
  (s) => {
    const [h, ...a] = table(s).map((r) => r.map((c) => c.trim()));
    return Papa.unparse([
      h,
      ...[
        ...new Set(
          a.filter((r) => r.some(Boolean)).map((r) => JSON.stringify(r)),
        ),
      ].map((v) => parse(v)),
    ]);
  },
  papa,
);
add(
  "csv-duplicates",
  "Duplicate Row Finder",
  "List exact duplicate data rows once each.",
  { CSV: csv.CSV + "\n1,Asha" },
  (s) => {
    const [h, ...a] = table(s),
      seen = new Set(),
      duplicates = new Set();
    for (const row of a) {
      const key = JSON.stringify(row);
      if (seen.has(key)) duplicates.add(key);
      seen.add(key);
    }
    return duplicates.size
      ? Papa.unparse([h, ...[...duplicates].map((v) => parse(v))])
      : "No duplicates";
  },
  papa,
);
add(
  "csv-to-tsv",
  "CSV to TSV",
  "Convert comma-separated values to tab-separated text.",
  csv,
  (s) => Papa.unparse(table(s), { delimiter: "\t" }),
  papa,
);
add(
  "tsv-to-csv",
  "TSV to CSV",
  "Convert tab-separated values to CSV.",
  { TSV: "id\tname\n1\tAsha" },
  (s) => Papa.unparse(table(s, "\t")),
  papa,
);
add(
  "csv-delimiter-converter",
  "CSV Delimiter Converter",
  "Change the delimiter while respecting quoted fields.",
  { ...csv, From: [",", ";", "|", "Tab"], To: [";", ",", "|", "Tab"] },
  (s, a, b) =>
    Papa.unparse(table(s, a === "Tab" ? "\t" : a), {
      delimiter: b === "Tab" ? "\t" : b,
    }),
  papa,
);
const quote = (v) =>
  v == null
    ? "NULL"
    : typeof v === "number"
      ? String(v)
      : "'" + String(v).replaceAll("'", "''") + "'";
function insert(a, name) {
  ensure(
    a.length && Object.keys(a[0]).length,
    "Include column names and at least one row.",
  );
  const ident = (k) => '"' + k.replaceAll('"', '""') + '"';
  const keys = [...new Set(a.flatMap(Object.keys))];
  return (
    "INSERT INTO " +
    ident(name) +
    " (" +
    keys.map(ident).join(", ") +
    ") VALUES\n" +
    a
      .map(
        (r) =>
          "(" +
          keys.map((k) => quote(Object.hasOwn(r, k) ? r[k] : null)).join(", ") +
          ")",
      )
      .join(",\n") +
    ";"
  );
}
add(
  "csv-to-sql",
  "CSV to SQL INSERT",
  "Preview a SQL INSERT statement with text values.",
  { ...csv, Table: "people" },
  (s, t) => insert(records(table(s)), t),
  papa,
);
add(
  "json-to-sql",
  "JSON to SQL INSERT",
  "Generate a SQL INSERT for a flat array of records.",
  { ...rows, Table: "people" },
  (s, t) => insert(objects(s), t),
);
add(
  "sql-in-clause",
  "SQL IN Clause",
  "Quote one text value per line for an IN expression.",
  { Values: "Asha\nRavi" },
  (s) => "IN (" + s.split("\n").map(quote).join(", ") + ")",
);
const yamlText = "team: ElseAI\nitems:\n  - one\n  - two";
add(
  "yaml-json",
  "YAML and JSON Converter",
  "Convert between JSON and single-document YAML.",
  { Input: yamlText, Direction: ["YAML to JSON", "JSON to YAML"] },
  (s, d) =>
    d.startsWith("YAML")
      ? pretty(yaml.load(s, { maxAliases: 0 }))
      : yaml.dump(parse(s)),
  ["yaml"],
);
add(
  "yaml-formatter",
  "YAML Formatter",
  "Reformat one YAML document. Comments are removed.",
  { YAML: yamlText },
  (s) => yaml.dump(yaml.load(s)),
  ["yaml"],
);
for (const kind of ["html", "css"]) {
  const plugin = kind === "css" ? "postcss" : "html";
  add(
    kind + "-formatter",
    kind.toUpperCase() + " Formatter",
    "Indent " + kind.toUpperCase() + " with Prettier in your browser.",
    {
      Source:
        kind === "css"
          ? ".card{display:grid;gap:1rem}"
          : "<main><h1>Welcome</h1><p>Hello</p></main>",
    },
    (s) =>
      prettier.format(s, { parser: kind, plugins: [prettierPlugins[plugin]] }),
    ["standalone", plugin],
  );
}
add(
  "xml-validator",
  "XML Validator",
  "Check XML well-formedness with the browser parser.",
  { XML: "<team><name>ElseAI</name></team>" },
  (s) => {
    const doc = new DOMParser().parseFromString(s, "application/xml");
    ensure(
      !doc.querySelector("parsererror"),
      doc.querySelector("parsererror")?.textContent,
    );
    return "Well-formed XML · root " + doc.documentElement.nodeName;
  },
);

section = "Encoding";
const text = { Text: "Hello, दुनिया!" };
const bytes = (s) => new TextEncoder().encode(s);
const string = (a) =>
  new TextDecoder("utf-8", { fatal: true }).decode(new Uint8Array(a));
const direction = ["Encode", "Decode"];
const byteText = (s, base) =>
  Array.from(bytes(s), (v) =>
    v.toString(base).padStart((255).toString(base).length, "0"),
  ).join(" ");
const readBytes = (s, base) =>
  string(
    s
      .trim()
      .split(/\s+/)
      .map((part) => {
        ensure(
          [...part].every((c) => parseInt(c, base) >= 0) &&
            parseInt(part, base) <= 255,
          "Use space-separated bytes in base " + base + ".",
        );
        return parseInt(part, base);
      }),
  );
for (const [id, name, base] of [
  ["binary", "Binary", 2],
  ["octal", "Octal", 8],
  ["ascii", "ASCII", 10],
]) {
  add(
    id + "-converter",
    name + " Converter",
    "Convert text to space-separated " + name + " bytes and back using UTF-8.",
    { ...text, Direction: direction },
    (s, d) => (d === "Encode" ? byteText(s, base) : readBytes(s, base)),
  );
}
add("hex-encoder", "Hex Encoder", "Show hexadecimal UTF-8 bytes.", text, (s) =>
  byteText(s, 16),
);
add(
  "hex-decoder",
  "Hex Decoder",
  "Read a UTF-8 hex string with optional spaces.",
  { Hex: "48 65 6c 6c 6f" },
  (s) => {
    const h = s.replace(/\s/g, "");
    ensure(/^([0-9a-f]{2})+$/i.test(h), "Each byte needs two hex digits.");
    return readBytes(h.match(/../g).join(" "), 16);
  },
);
add(
  "base64",
  "Base64 Encoder",
  "Encode UTF-8 text using standard Base64.",
  text,
  (s) => btoa(Array.from(bytes(s), (b) => String.fromCharCode(b)).join("")),
);
add(
  "base64-decode",
  "Base64 Decoder",
  "Decode Base64 to UTF-8 text.",
  { Base64: "SGVsbG8=" },
  (s) => string(Array.from(atob(s), (c) => c.charCodeAt(0))),
);
add(
  "base32-encoder",
  "Base32 Encoder and Decoder",
  "Encode UTF-8 as RFC 4648 Base32 or decode it.",
  { ...text, Direction: direction },
  (s, d) => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    if (d === "Encode") {
      const bits = byteText(s, 2).replaceAll(" ", "");
      const out = bits
        .match(/.{1,5}/g)
        .map((b) => alphabet[parseInt(b.padEnd(5, "0"), 2)])
        .join("");
      return out.padEnd(Math.ceil(out.length / 8) * 8, "=");
    }
    const code = s.trim().toUpperCase();
    ensure(/^[A-Z2-7]+=*$/.test(code), "Invalid Base32 alphabet.");
    const raw = code.replace(/=+$/, "");
    ensure(
      [0, 2, 4, 5, 7].includes(raw.length % 8) &&
        (raw === code || code.length === Math.ceil(raw.length / 8) * 8),
      "Invalid Base32 length.",
    );
    const bits = [...raw]
      .map((c) => alphabet.indexOf(c).toString(2).padStart(5, "0"))
      .join("");
    ensure(
      !bits.slice(bits.length - (bits.length % 8)).includes("1"),
      "Invalid trailing bits.",
    );
    return string(bits.match(/.{8}/g).map((b) => parseInt(b, 2)));
  },
);
const point = (c) =>
  "U+" + c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
add(
  "unicode-inspector",
  "Unicode Inspector",
  "Inspect individual code points and their UTF-8 bytes.",
  text,
  (s) =>
    [...s]
      .map(
        (c) => JSON.stringify(c) + "   " + point(c) + "   " + byteText(c, 16),
      )
      .join("\n"),
);
add(
  "code-point-converter",
  "Code Point Converter",
  "Read or write space-separated U+ codes.",
  { ...text, Direction: direction },
  (s, d) =>
    d === "Encode"
      ? [...s].map(point).join(" ")
      : s
          .trim()
          .split(/\s+/)
          .map((v) => {
            ensure(/^U\+[0-9a-f]{1,6}$/i.test(v), "Use U+0041 notation.");
            return String.fromCodePoint(parseInt(v.slice(2), 16));
          })
          .join(""),
);
add(
  "unicode-converter",
  "Unicode Escape Converter",
  "Convert UTF-16 escape sequences to text or back.",
  { ...text, Direction: direction },
  (s, d) =>
    d === "Encode"
      ? s
          .split("")
          .map((c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))
          .join("")
      : s.replace(/\\u([0-9a-f]{4})/gi, (_, v) =>
          String.fromCharCode(parseInt(v, 16)),
        ),
);
add(
  "ascii-table",
  "ASCII Table",
  "Look up character codes by character, decimal or hex.",
  { Filter: "All" },
  (s) => {
    const controls =
      "NUL SOH STX ETX EOT ENQ ACK BEL BS HT LF VT FF CR SO SI DLE DC1 DC2 DC3 DC4 NAK SYN ETB CAN EM SUB ESC FS GS RS US SPACE".split(
        " ",
      );
    const lines = Array.from(
      { length: 128 },
      (_, i) =>
        i +
        "\t0x" +
        i.toString(16).padStart(2, "0") +
        "\t" +
        (controls[i] || (i === 127 ? "DEL" : String.fromCharCode(i))),
    );
    return (
      "Dec\tHex\tCharacter\n" +
      lines
        .filter((l) => s === "All" || l.toLowerCase().includes(s.toLowerCase()))
        .join("\n")
    );
  },
);
add(
  "rot13",
  "ROT13",
  "Rotate Latin letters by thirteen positions for word puzzles.",
  text,
  (s) =>
    s.replace(/[a-z]/gi, (c) =>
      String.fromCharCode(c.charCodeAt(0) + (c.toLowerCase() < "n" ? 13 : -13)),
    ),
);
add(
  "morse-code",
  "Morse Code",
  "Translate English letters and digits. Use / between words.",
  { Text: "Hello world", Direction: direction },
  (s, d) => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const codes =
      ".- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --.. ----- .---- ..--- ...-- ....- ..... -.... --... ---.. ----.".split(
        " ",
      );
    return d === "Encode"
      ? s
          .trim()
          .toUpperCase()
          .split(/\s+/)
          .map((w) =>
            [...w].map((c) => codes[alphabet.indexOf(c)] || "?").join(" "),
          )
          .join(" / ")
      : s
          .split("/")
          .map((w) =>
            w
              .trim()
              .split(/\s+/)
              .map((c) => alphabet[codes.indexOf(c)] || "?")
              .join(""),
          )
          .join(" ");
  },
);
add(
  "html-entities",
  "HTML Entity Encoder",
  "Escape markup characters for display as text.",
  { Text: '<p title="Hello">A & B</p>' },
  (s) =>
    s.replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    ),
);
add(
  "html-decode",
  "HTML Entity Decoder",
  "Read escaped HTML entities as plain text.",
  { Text: "A &amp; B &lt;3" },
  (s) => {
    const box = document.createElement("textarea");
    box.innerHTML = s.replaceAll("<", "&lt;");
    return box.value;
  },
);
section = "Web addresses";
const url = { URL: "https://example.org/docs?page=2&utm_source=news#intro" };
add(
  "url-encoder",
  "URL Encoder",
  "Encode a single URL component.",
  text,
  encodeURIComponent,
);
add(
  "url-decoder",
  "URL Decoder",
  "Decode a percent-encoded URL component.",
  { Input: "Hello%20world%21" },
  decodeURIComponent,
);
add(
  "url-parser",
  "URL Parser",
  "Inspect the parts of an absolute URL.",
  url,
  (s) => {
    const u = new URL(s);
    return pretty({
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port,
      path: u.pathname,
      parameters: [...u.searchParams],
      fragment: u.hash,
    });
  },
);
add(
  "query-string-parser",
  "Query String Parser",
  "Read query parameters and preserve repeated keys.",
  { Query: "tag=one&tag=two&name=A+B" },
  (s) => pretty([...new URLSearchParams(s)]),
);
add(
  "query-string-builder",
  "Query String Builder",
  "Build a query from a JSON object or key-value pairs.",
  { JSON: '{"topic":"web tools","page":2}' },
  (s) => new URLSearchParams(parse(s)).toString(),
);
add(
  "utm-builder",
  "UTM Builder",
  "Add campaign labels to a link while keeping other parameters.",
  { ...url, Source: "newsletter", Medium: "email", Campaign: "launch" },
  (s, a, b, c) => {
    const u = new URL(s);
    for (const [key, value] of Object.entries({
      source: a,
      medium: b,
      campaign: c,
    }))
      u.searchParams.set("utm_" + key, value);
    return u.href;
  },
);
for (const full of [false, true])
  add(
    full ? "url-cleaner" : "utm-cleaner",
    full ? "URL Cleaner" : "UTM Cleaner",
    full
      ? "Remove UTM, gclid, fbclid and msclkid parameters."
      : "Remove only utm_ campaign parameters.",
    url,
    (s) => {
      const u = new URL(s);
      for (const k of [...u.searchParams.keys()])
        if (/^utm_/i.test(k) || (full && /^(gclid|fbclid|msclkid)$/i.test(k)))
          u.searchParams.delete(k);
      return u.href;
    },
  );
add(
  "github-url-parser",
  "GitHub URL Parser",
  "Split a public GitHub repository link into owner, repository and remaining path.",
  { URL: "https://github.com/example/project/issues/42" },
  (s) => {
    const u = new URL(s),
      [owner, repo, ...path] = u.pathname.slice(1).split("/");
    ensure(
      u.hostname === "github.com" && owner && repo,
      "Use a github.com/owner/repository link.",
    );
    return pretty({
      owner,
      repository: repo.replace(/\.git$/, ""),
      path: path.join("/"),
    });
  },
);
section = "Development";
const version = { Version: "1.4.2-beta.1+build.7" };
add(
  "semver-parser",
  "SemVer Parser",
  "Inspect semantic version components.",
  version,
  (s) => {
    const { major, minor, patch, prerelease, build } = new semver.SemVer(s);
    return pretty({ major, minor, patch, prerelease, build });
  },
  ["semver"],
);
add(
  "semver-calculator",
  "SemVer Calculator",
  "Calculate a release version using semantic versioning.",
  { Version: "1.4.2", Change: ["patch", "minor", "major", "prerelease"] },
  (s, c) => {
    const v = semver.inc(s, c);
    ensure(v, "Use a semantic version such as 1.2.0.");
    return v;
  },
  ["semver"],
);
add(
  "conventional-commit",
  "Conventional Commit Builder",
  "Compose a scoped Git commit subject.",
  {
    Type: ["feat", "fix", "docs", "refactor", "test", "chore", "perf", "style"],
    Scope: "editor",
    Summary: "add keyboard shortcuts",
  },
  (t, s, m) => t + "(" + s.trim() + "): " + m.trim(),
);
add(
  "git-branch-name",
  "Git Branch Name",
  "Create a short branch label from an issue title.",
  {
    Prefix: ["feature", "fix", "chore", "docs"],
    Title: "Add keyboard shortcuts",
  },
  (p, s) => {
    const slug = s
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "");
    ensure(slug, "Include letters or digits.");
    return p + "/" + slug;
  },
);
add(
  "chmod-calculator",
  "File Permission Calculator",
  "Convert a three-digit Unix file mode to owner, group and other permissions.",
  { Mode: "644" },
  (s) => {
    ensure(/^[0-7]{3}$/.test(s), "Use three digits from 0 through 7.");
    return [...s]
      .map(
        (d, i) =>
          ["Owner", "Group", "Other"][i] +
          ": " +
          (d & 4 ? "r" : "-") +
          (d & 2 ? "w" : "-") +
          (d & 1 ? "x" : "-"),
      )
      .join("\n");
  },
);
add(
  "timestamp-converter",
  "Timestamp Converter",
  "Convert Unix seconds, milliseconds or ISO dates to UTC.",
  { Input: "1700000000", Units: ["Seconds", "Milliseconds", "ISO date"] },
  (s, u) => {
    const d = new Date(
      u === "ISO date" ? s : Number(s) * (u === "Seconds" ? 1000 : 1),
    );
    return pretty({
      utc: d.toISOString(),
      milliseconds: d.getTime(),
      seconds: d.getTime() / 1000,
    });
  },
);
add(
  "uuid-generator",
  "UUID Generator",
  "Generate random version 4 UUIDs for development.",
  { Count: "3" },
  (n) => {
    ensure(Number.isInteger(+n) && +n >= 1 && +n <= 500, "Enter 1–500 items.");
    return Array.from({ length: +n }, () => crypto.randomUUID()).join("\n");
  },
);
add(
  "nanoid-generator",
  "Nano ID Generator",
  "Generate a URL-friendly random identifier of a chosen length.",
  { Length: "21" },
  (n) => {
    ensure(
      Number.isInteger(+n) && +n >= 1 && +n <= 256,
      "Use a length from 1 to 256.",
    );
    return Array.from(
      crypto.getRandomValues(new Uint8Array(+n)),
      (v) =>
        "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-"[
          v & 63
        ],
    ).join("");
  },
);
add(
  "regex-escape",
  "Regex Escape",
  "Escape regular expression metacharacters for literal matching.",
  { Text: "price (USD) + tax?" },
  (s) => s.replace(/[.*+?^\x24{}()|[\]\\]/g, "\\$&"),
);
for (const [id, title] of [
  ["mock-json", "Mock JSON"],
  ["mock-csv", "Mock CSV"],
  ["mock-data-generator", "Mock Data Generator"],
]) {
  add(
    id,
    title,
    "Create fictional records with sequential IDs and reserved example email addresses.",
    {
      Rows: "5",
      "Starting ID": "1",
      ...(id === "mock-data-generator" ? { Format: ["JSON", "CSV"] } : {}),
    },
    (n, start, f) => {
      ensure(
        Number.isInteger(+n) &&
          +n >= 1 &&
          +n <= 1000 &&
          Number.isSafeInteger(+start) &&
          Math.abs(+start) < 1e12,
        "Enter 1–1000 rows and a whole starting ID under one trillion.",
      );
      const a = Array.from({ length: +n }, (_, i) => ({
        id: +start + i,
        name: "Person " + (+start + i),
        email: "person" + (+start + i) + "@example.org",
      }));
      return f === "CSV" || id === "mock-csv" ? Papa.unparse(a) : pretty(a);
    },
    id === "mock-json" ? [] : papa,
  );
}

add(
  "gitignore-generator",
  "Gitignore Generator",
  "Combine common project, system and editor exclusions.",
  {
    Project: ["Node", "Python", "Java", "Rust", "Go"],
    Editor: ["VS Code", "JetBrains"],
    System: ["Windows", "macOS", "Linux"],
  },
  (...keys) => {
    const rules = {
      Node: ["node_modules/", "dist/", "coverage/", "*.tsbuildinfo"],
      Python: ["__pycache__/", "*.py[cod]", ".venv/", ".pytest_cache/"],
      Java: ["target/", "build/", ".gradle/", "*.class"],
      Rust: ["target/"],
      Go: ["*.test", "*.out"],
      "VS Code": [".vscode/"],
      JetBrains: [".idea/", "*.iml"],
      Windows: ["Thumbs.db", "Desktop.ini"],
      macOS: [".DS_Store", "._*"],
      Linux: ["*~", ".directory"],
    };
    return keys.map((k) => "# " + k + "\n" + rules[k].join("\n")).join("\n\n");
  },
);
const commands = {
  "Inspect changes": [
    "git status --short",
    "git diff",
    "git diff --staged",
    "git log --oneline -10",
  ],
  "Create a branch": [
    "git switch -c feature/new-page",
    "git branch --show-current",
  ],
  "Record a change": [
    "git add -- README.md",
    'git commit -m "docs: update README"',
    "git show --stat HEAD",
  ],
  "Compare branches": [
    "git branch --list",
    "git diff main...HEAD",
    "git log main..HEAD --oneline",
  ],
  "Follow file history": [
    "git log --follow -- README.md",
    "git blame -- README.md",
  ],
};
add(
  "git-commands",
  "Git Commands",
  "Browse local Git examples by task. Replace example names with your own.",
  { Task: Object.keys(commands) },
  (task) => commands[task].join("\n"),
);
const expressions = {
  "ISO date shape": /\b\d{4}-\d{2}-\d{2}\b/,
  "English words": /[A-Za-z]+/,
  "Decimal numbers": /[+-]?\d+(?:\.\d+)?/,
  "Hex colors": /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/,
  "Repeated spaces": /[ \t]{2,}/,
  "Blank lines": /^[ \t]*$/,
};
add(
  "regex-library",
  "Regex Library",
  "Choose a reusable JavaScript pattern. Use multiline mode for blank lines.",
  { Pattern: Object.keys(expressions) },
  (key) => expressions[key].source,
);
function regexWork() {
  self.onmessage = ({ data: [id, pattern, flags, text] }) => {
    try {
      const re = new RegExp(pattern, flags);
      if (id === "regex-splitter")
        return postMessage({
          output: JSON.stringify(text.split(re, 1000), null, 2),
        });
      const matches = [];
      for (const m of text.matchAll(re)) {
        if (matches.length === 1000) break;
        matches.push(
          id === "regex-tester"
            ? { match: m[0], index: m.index, captures: m.slice(1) }
            : m[0],
        );
      }
      postMessage({
        output: matches.length
          ? JSON.stringify(matches, null, 2)
          : "No matches",
      });
    } catch (error) {
      postMessage({ error: error.message });
    }
  };
}
function regexRun(...args) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(
      new Blob(["(" + regexWork.toString() + ")()"], {
        type: "text/javascript",
      }),
    );
    const worker = new Worker(url);
    function finish({ output, error }) {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      if (error) reject(Error(error));
      else resolve(output);
    }
    const timer = setTimeout(
      () =>
        finish({
          error: "Pattern timed out. Simplify it or use shorter text.",
        }),
      1500,
    );
    worker.onmessage = (e) => finish(e.data);
    worker.onerror = () => finish({ error: "Could not run this pattern." });
    worker.postMessage(args);
  });
}
for (const [id, title, desc] of [
  [
    "regex-tester",
    "Regex Tester",
    "Inspect matching text, offsets and capture groups.",
  ],
  [
    "regex-match-extractor",
    "Regex Match Extractor",
    "Extract matching substrings into a JSON list.",
  ],
  [
    "regex-splitter",
    "Regex Splitter",
    "Split text at each match into a JSON list.",
  ],
])
  add(
    id,
    title,
    desc + " Enter a JavaScript pattern without slashes. Up to 1,000 results.",
    {
      Text: "Issue 23, Task 45, Note 90",
      Pattern: id === "regex-splitter" ? ",\\s*" : "([A-Za-z]+) (\\d+)",
      Flags: ["g", "gi", "gm", "gim", "gu", "giu", "gs"],
    },
    (s, p, f) => regexRun(id, p, f, s),
  );

if (typeof module !== "undefined") module.exports = catalog;
