"use strict";
const bytesOf = async (f) => new Uint8Array(await f.arrayBuffer());
const sizeLabel = (n) =>
  n < 1024
    ? n + " B"
    : n < 1048576
      ? (n / 1024).toFixed(1) + " KiB"
      : (n / 1048576).toFixed(2) + " MiB";
function archive(bytes, include = () => false) {
  const entries = [];
  let total = 0;
  const files = fflate.unzipSync(bytes, {
    filter: (item) => {
      if (item.name.endsWith("/")) return false;
      entries.push(item);
      requireData(
        entries.length <= 10000,
        "Choose an archive with at most 10,000 files.",
      );
      if (!include(item.name)) return false;
      total += item.originalSize;
      requireData(
        total <= 100 * 1024 * 1024,
        "The selected contents exceed 100 MiB.",
      );
      return true;
    },
  });
  return { files, entries };
}
function officePreview(bytes) {
  const { files } = archive(bytes, (name) =>
    /^(word\/document|ppt\/slides\/slide\d+|xl\/sharedStrings|xl\/worksheets\/sheet\d+)\.xml$/.test(
      name,
    ),
  );
  const names = Object.keys(files).sort(
    new Intl.Collator("en", { numeric: true }).compare,
  );
  const xml = (name) => {
    const source = new TextDecoder().decode(files[name]);
    requireData(!/<!DOCTYPE/i.test(source), "Unsupported XML document.");
    const doc = new DOMParser().parseFromString(source, "application/xml");
    requireData(
      !doc.querySelector("parsererror"),
      "Unable to read document XML.",
    );
    return doc;
  };
  const tags = (node, tag) => Array.from(node.getElementsByTagNameNS("*", tag));
  const text = (node) =>
    tags(node, "t")
      .map((t) => t.textContent)
      .join("");
  const shared = files["xl/sharedStrings.xml"]
    ? tags(xml("xl/sharedStrings.xml"), "si").map(text)
    : [];
  const sections = [];
  for (const name of names) {
    if (name === "xl/sharedStrings.xml") continue;
    const doc = xml(name);
    if (name.startsWith("xl/")) {
      const rows = tags(doc, "row").map((row) =>
        tags(row, "c")
          .map((cell) => {
            const val = tags(cell, "v")[0]?.textContent ?? "";
            const type = cell.getAttribute("t");
            const content =
              type === "s"
                ? shared[+val]
                : type === "inlineStr"
                  ? text(cell)
                  : val;
            return (cell.getAttribute("r") || "Cell") + ": " + (content ?? "");
          })
          .join("\t"),
      );
      sections.push(
        name.split("/").pop().replace(".xml", "") + "\n" + rows.join("\n"),
      );
    } else
      sections.push(
        (name.startsWith("ppt/")
          ? name.split("/").pop().replace(".xml", "") + "\n"
          : "") + tags(doc, "p").map(text).join("\n"),
      );
  }
  requireData(
    sections.length,
    "Select a supported unencrypted DOCX, XLSX or PPTX document.",
  );
  return sections.join("\n\n").trim() || "No readable text found.";
}
async function imageCopy(file, p) {
  const img = await createImageBitmap(file);
  try {
    const angle = Number(p.Rotation),
      turn = angle % 180 !== 0;
    const scale = Math.min(
      1,
      p["Max width"] / (turn ? img.height : img.width),
      p["Max height"] / (turn ? img.width : img.height),
    );
    const w = Math.max(1, Math.round(img.width * scale)),
      h = Math.max(1, Math.round(img.height * scale));
    requireData(
      w * h <= 24000000,
      "Reduce the output size below 24 megapixels.",
    );
    const c = document.createElement("canvas");
    c.width = turn ? h : w;
    c.height = turn ? w : h;
    const g = c.getContext("2d");
    if (p.Format === "JPEG") {
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
    }
    g.translate(c.width / 2, c.height / 2);
    g.rotate((angle * Math.PI) / 180);
    g.drawImage(img, -w / 2, -h / 2, w, h);
    const mime = "image/" + p.Format.toLowerCase();
    const blob = await new Promise((resolve) =>
      c.toBlob(resolve, mime, p["Quality (%)"] / 100),
    );
    requireData(blob?.type === mime, "Your browser cannot export this format.");
    return bytesOf(blob);
  } finally {
    img.close();
  }
}
async function fileOperation(id, files, p, progress) {
  requireData(files.length, "Choose files first.");
  const first = files[0];
  if (id === "file-compare") {
    requireData(files.length === 2, "Select exactly two files.");
    const offset = await firstDifference(...files);
    return {
      text:
        files.map((f) => f.name + " · " + f.size + " bytes").join("\n") +
        "\n\n" +
        (offset === -1
          ? "Identical content"
          : "First difference at byte offset " + offset + " (zero-based)"),
    };
  }
  if (id === "duplicate-files") {
    requireData(
      files.length >= 2 && files.length <= 200,
      "Choose between 2 and 200 files.",
    );
    const groups = await duplicates(files);
    return groups.length
      ? {
          rows: [
            ["Group", "Name", "Bytes"],
            ...groups.flatMap((group, i) =>
              group.map((f) => [i + 1, f.name, f.size]),
            ),
          ],
        }
      : { text: "No identical files found." };
  }
  if (id === "hex-viewer") {
    const offset = p["Start byte"];
    requireData(offset < first.size, "Choose an offset within the file.");
    return {
      text: hexDump(
        await bytesOf(
          first.slice(offset, offset + Number(p["Bytes per page"])),
        ),
        offset,
      ),
    };
  }
  if (id === "file-size-analyzer" || id === "folder-inspector") {
    const total = files.reduce((s, f) => s + f.size, 0);
    const sorted = [...files].sort((a, b) => b.size - a.size);
    const folder = id === "folder-inspector";
    const dirs = new Set(
      files.map((f) => f.webkitRelativePath.split("/").slice(0, -1).join("/")),
    );
    return {
      summary:
        files.length +
        " files · " +
        sizeLabel(total) +
        (folder ? " · " + dirs.size + " folders containing files" : ""),
      rows: [
        ["Path", "Extension", "Bytes", "Share %"],
        ...sorted.map((f) => [
          f.webkitRelativePath || f.name,
          f.name.includes(".") ? f.name.split(".").pop().toLowerCase() : "",
          f.size,
          total ? ((100 * f.size) / total).toFixed(2) : "0",
        ]),
      ],
    };
  }
  if (["file-inspector", "file-type-detector"].includes(id)) {
    const rows = [
      [
        "Name",
        "Detected signature",
        "Browser type",
        "Bytes",
        "Modified (UTC)",
        "First 16 bytes",
      ],
    ];
    for (const f of files) {
      const data = await bytesOf(f.slice(0, 16));
      rows.push([
        f.name,
        identify(data),
        f.type || "Unknown",
        f.size,
        new Date(f.lastModified).toISOString(),
        [...data].map((v) => v.toString(16).padStart(2, "0")).join(" "),
      ]);
    }
    return { rows };
  }
  requireData(
    files.reduce((n, f) => n + f.size, 0) <= 100 * 1024 * 1024,
    "Select up to 100 MiB per batch.",
  );
  if (id === "office-viewer")
    return { text: officePreview(await bytesOf(first)) };
  if (id === "zip-browser" || id === "zip-tool") {
    const bytes = await bytesOf(first),
      { entries } = archive(bytes);
    requireData(entries.length, "No files in this archive.");
    const extract = (name) => {
      const item = archive(bytes, (key) => key === name).files[name];
      requireData(item, "This entry cannot be extracted.");
      return new Blob([item]);
    };
    return {
      rows: [
        ["Name", "Original bytes", "Stored bytes"],
        ...entries.map((e) => [e.name, e.originalSize, e.size]),
      ],
      extract: id === "zip-tool" ? extract : null,
    };
  }
  const archiveFiles = Object.create(null),
    used = new Set(),
    rows = [["Source", "ZIP entry", "Bytes"]];
  let sum = 0;
  for (const [i, f] of files.entries()) {
    progress(i + 1, files.length);
    const dot = f.name.lastIndexOf("."),
      ext = dot > 0 ? f.name.slice(dot) : "";
    let name = f.name;
    if (id === "batch-rename")
      name =
        p.Prefix +
        String(p["Start at"] + i).padStart(p.Digits, "0") +
        p.Suffix +
        ext;
    if (id === "batch-images")
      name =
        f.name.slice(0, f.name.length - ext.length) +
        "." +
        p.Format.toLowerCase();
    name = uniqueName(name, used);
    const content =
      id === "batch-images" ? await imageCopy(f, p) : await bytesOf(f);
    sum += content.length;
    requireData(
      sum <= 100 * 1024 * 1024,
      "Output exceeds 100 MiB. Choose fewer files.",
    );
    archiveFiles[name] = content;
    rows.push([f.name, name, content.length]);
  }
  const bytes = fflate.zipSync(archiveFiles, {
    level: p.Compression === "Standard" ? 6 : 0,
  });
  return {
    rows,
    blob: new Blob([bytes], { type: "application/zip" }),
    ext: "zip",
  };
}
