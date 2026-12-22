// Regenerate page shells and directory links with node pdf-tools/phase5.cjs.
const fs = require("node:fs"),
  path = require("node:path"),
  vm = require("node:vm");
const read = (p) => fs.readFileSync(path.join(__dirname, p), "utf8");
const write = (p, s) => fs.writeFileSync(path.join(__dirname, p), s);
const tools = [];
let category = "organize";
function add(id, title, description, tip = "Choose a PDF without a password.") {
  tools.push({
    id,
    title,
    description,
    category,
    href: id + "/index.html",
    icon: category === "organize" ? "files" : "file-text",
    tips: [
      tip,
      "Keep the source document and review your output before sharing.",
    ],
    keywords: id.split("-"),
    module: "workbench",
  });
}
const raster =
  "Creates image-based pages at 144 dpi. Text selection, links and live forms are not preserved.";
add(
  "pdf-reverse",
  "Reverse PDF Pages",
  "Save pages in reverse order, starting with the last page.",
);
add(
  "pdf-duplicate",
  "Duplicate PDF Pages",
  "Insert copies immediately after each selected page.",
);
add(
  "pdf-extract-odd-even",
  "Extract Odd or Even Pages",
  "Save alternating pages as a separate PDF.",
);
add(
  "pdf-delete-blank",
  "Remove Pages by Range",
  "Remove selected page numbers and ranges from a PDF.",
  "Use comma-separated page numbers or ranges such as 1, 3-5. This does not detect blank pages.",
);
add(
  "pdf-interleave",
  "Merge Front and Back Scans",
  "Alternate pages from two PDFs. Reverse the back scans if needed.",
);
add(
  "pdf-n-up",
  "N-up PDF",
  "Arrange two, four or six pages on each A4 or Letter sheet.",
  raster,
);
add(
  "pdf-booklet",
  "PDF Booklet Maker",
  "Arrange pairs of pages for folded duplex printing with blank padding.",
  raster,
);
add(
  "pdf-margins",
  "Add Margins to PDF",
  "Expand each sheet with equal white margins measured in millimetres.",
  raster,
);
add(
  "pdf-resize",
  "Resize PDF Pages",
  "Fit pages proportionally to A4, Letter or A3 sheets.",
  raster,
);
category = "convert";
add(
  "pdf-images",
  "Extract PDF Images",
  "Download embedded raster images as PNGs in a ZIP.",
  "Exports decoded image pixels, not full-page screenshots. Vector art and masks are excluded.",
);
add(
  "pdf-attachments",
  "PDF Attachment Extractor",
  "Save embedded document attachments in a ZIP.",
  "Inspect filenames before opening any attachment.",
);
add(
  "pdf-to-html",
  "PDF to HTML",
  "Export selectable text as a standalone HTML document grouped by page.",
  "Text only. Use OCR first for scanned pages.",
);
add(
  "text-to-pdf",
  "Text to PDF",
  "Turn UTF-8 text into a paginated A4 PDF.",
  "Upload a text file or paste text below. Output uses rendered pages.",
);
add(
  "markdown-to-pdf",
  "Markdown to PDF",
  "Convert headings, lists, emphasis and code blocks to printable A4 pages.",
  "Supports common Markdown formatting. Images and raw HTML are not loaded.",
);
category = "edit-review";
add(
  "pdf-add-date",
  "Add Date to PDF",
  "Stamp a date on selected pages with a choice of position.",
);
add(
  "pdf-header-footer",
  "PDF Header and Footer",
  "Apply running titles and page numbers to selected pages.",
  "Insert {page} for the page number and {total} for the page count.",
);
add(
  "pdf-bates",
  "Bates Numbering",
  "Add sequential reference numbers with a prefix and zero padding.",
);
add(
  "pdf-flatten",
  "Flatten PDF Form",
  "Turn filled AcroForm fields into fixed page content.",
  "Review field appearances before sharing. XFA forms are not supported.",
);
add(
  "pdf-compare",
  "Compare PDFs",
  "Find changed pages by comparing page dimensions, rendered pixels and extracted text.",
);
add(
  "pdf-viewer",
  "PDF Viewer",
  "Browse pages and zoom in or out without uploading the document.",
);
add(
  "pdf-presentation",
  "PDF Presentation Mode",
  "Present one page at a time with fullscreen and arrow key controls.",
);
add(
  "pdf-screenshot",
  "PDF Screenshot",
  "Render a selected page to a PNG at your chosen resolution.",
);
add(
  "pdf-annotate",
  "PDF Annotator",
  "Draw highlights, outlines and notes directly onto a preview.",
  "Drag to mark an area. Notes and shapes are saved as page content.",
);
add(
  "pdf-redact",
  "Redact PDF",
  "Draw opaque rectangles and rebuild all pages from the covered pixels.",
  "Only marked areas are covered. Review the exported pages carefully. " +
    raster,
);
add(
  "pdf-word-counter",
  "PDF Word Counter",
  "Count words and characters by page from selectable text.",
);
add(
  "pdf-version",
  "PDF Version Checker",
  "Read the PDF header version and any catalog version override.",
);
add(
  "pdf-size-analyzer",
  "PDF Size Analyzer",
  "Find the largest stored streams and compare image, font and content sizes.",
);
add(
  "pdf-structure",
  "PDF Structure Inspector",
  "Inspect indirect objects, page references and stream filters.",
);
add(
  "pdf-fonts",
  "PDF Font Inspector",
  "List font objects, subtypes, encodings and embedded font programs.",
);
add(
  "pdf-color-space",
  "PDF Color Space Inspector",
  "Inspect declared color resources and image color spaces.",
);
const context = { window: {} };
const registry = read("tool-registry.js")
  .replace(/    \/\/ Phase 5 start[\s\S]*?    \/\/ Phase 5 end\r?\n/, "")
  .replace(
    "    function getToolById",
    "    // Phase 5 start\n    tools.push(..." +
      JSON.stringify(tools, null, 4).replaceAll("\n", "\n    ") +
      ");\n    // Phase 5 end\n    function getToolById",
  );
write("tool-registry.js", registry);
vm.runInNewContext(registry, context);
const all = context.window.PDF_STUDIO_REGISTRY.tools;
const template = read("Rotate-PDF/index.html");
for (const t of tools) {
  fs.mkdirSync(path.join(__dirname, t.id), { recursive: true });
  write(
    t.href,
    template
      .replaceAll("Rotate-PDF", t.id)
      .replaceAll("Rotate PDF", t.title)
      .replaceAll(
        "Rotate individual pages or the whole document in 90° steps with a live preview.",
        t.description,
      )
      .replace(
        "data-tool-category>Organize",
        "data-tool-category>" + t.category,
      )
      .replace("../tool-shell.js", "../tool-shell.js?v=5")
      .replace("../tool-registry.js", "../tool-registry.js?v=5")
      .replace(
        "</head>",
        '<link rel="stylesheet" href="../css/workbench.css">\n</head>',
      ),
  );
}
const data = read("../projects-data.js").replace(
  /    \/\/ PDF directory start[\s\S]*?    \/\/ PDF directory end\r?\n/,
  "",
);
const indexed = all.map((t) => [t.id, t.title, t.description, t.href]);
indexed.push(
  [
    "pdf-change-password",
    "Change PDF Password",
    "Open with the current password and choose a new one.",
    "Protect-PDF/index.html",
  ],
  [
    "pdf-restrict",
    "Restrict PDF Permissions",
    "Choose permissions when setting PDF protection.",
    "Protect-PDF/index.html",
  ],
);
const props = ["actions", "summaries", "paths"]
  .map(
    (key, i) =>
      key +
      ": " +
      JSON.stringify(
        Object.fromEntries(indexed.map((row) => [row[0], row[i + 1]])),
        null,
        2,
      ).replaceAll("\n", "\n    ") +
      ",",
  )
  .join("\n    ");
write(
  "../projects-data.js",
  data.replace(
    '    id: "pdf-tool",',
    '    id: "pdf-tool",\n    // PDF directory start\n    ' +
      props +
      "\n    // PDF directory end",
  ),
);
const xml = read("../sitemap.xml");
write(
  "../sitemap.xml",
  xml.replace(
    "</urlset>",
    tools
      .map((t) => "https://elseai.in/pdf-tools/" + t.id + "/")
      .filter((url) => !xml.includes(url))
      .map((u) => "  <url><loc>" + u + "</loc></url>\n")
      .join("") + "</urlset>",
  ),
);
