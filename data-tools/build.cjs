// Run node data-tools/build.cjs after changing catalog.js.
const fs = require("node:fs");
const path = require("node:path");
const catalog = require("./catalog.js");
const write = (name, value) =>
  fs.writeFileSync(path.join(__dirname, name), value);
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const existing = require("../developer/catalog.js").filter((t) =>
  [
    "csv-analyzer",
    "csv-cleaner",
    "csv-delimiter-converter",
    "csv-formatter",
    "csv-to-json",
    "csv-to-tsv",
    "csv-validator",
    "csv-duplicates",
    "json-diff",
    "json-formatter",
    "json-to-csv",
    "json-validator",
    "tsv-to-csv",
  ].includes(t.id),
);
const sections = [...new Set(catalog.map((t) => t.section))];
function page(tool) {
  const name = tool?.name || "Data & File Tools";
  const desc =
    tool?.description ||
    "Explore " +
      (catalog.length + existing.length) +
      " free tools for CSV, JSON, statistics and local files.";

  const cards = (t) =>
    `<a class="tile" target="_blank" rel="noopener" href="./${t.id}.html"><strong>${escape(t.name)}</strong><small>${escape(t.description)}</small></a>`;
  const content = tool
    ? `
    <div class="desk">
      <form id="inputs">
        <div id="upload"></div>
        <div id="fields"></div>
        <div id="controls"><button id="run" type="submit">Run</button><button type="reset">Reset</button></div>
      </form>
      <section class="preview" aria-label="Output">
        <div class="toolbar"><h2>Result</h2><button id="save" hidden>Download</button></div>
        <p role="status" id="message"></p>
        <div id="result" tabindex="0"></div>
        <div id="pages"></div>
      </section>
    </div>    <h2>More in ${escape(tool.section)}</h2>
    <div class="tiles">${catalog
      .filter((t) => t.section === tool.section && t !== tool)
      .map(cards)
      .join("")}</div>`
    : `<input type="search" id="findTool" placeholder="Search data and file tools" aria-label="Search data and file tools">
    <p id="empty" hidden>No matching tools. Try a shorter search.</p>
    ${sections
      .map(
        (s) =>
          "<section><h2>" +
          escape(s) +
          '</h2><div class="tiles">' +
          catalog
            .filter((t) => t.section === s)
            .map(cards)
            .join("") +
          "</div></section>",
      )
      .join("\n")}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(name)} | ElseAI Tools</title>
<meta name="description" content="${escape(desc)}">
<link rel="canonical" href="https://elseai.in/data-tools/${tool ? tool.id + ".html" : ""}">
<link rel="icon" href="../favicon.svg">
<link rel="stylesheet" href="../site-chrome.css">
<link rel="stylesheet" href="../utilities/style.css">
<link rel="stylesheet" href="./style.css">
<script defer src="../site-chrome.js"></script>
${tool ? '<script defer src="../developer/vendor/papaparse.min.js"></script><script defer src="./catalog.js"></script><script defer src="./operations.js"></script>' : ""}
${tool && tool.accept !== undefined && ["File analysis", "Archives & batch"].includes(tool.section) ? '<script defer src="../image-studio/fflate.js"></script><script defer src="./files.js"></script>' : ""}<script defer src="./app.js"></script>
</head>
<body>
<main data-tool="${tool?.id || ""}">
  <a href="${tool ? "./index.html" : "../index.html"}">← ${tool ? "All data and file tools" : "All tools"}</a>
  <div class="intro${tool ? "" : " collection-banner"}"${tool ? "" : ' style="--collection-mark:url(../assets/tools/data-tools.svg)"'}>
    <div class="label">${escape(tool?.section || "ElseAI Tools")}</div>
    <h1>${escape(name)}</h1>
    <p>${escape(desc)}</p>
  </div>
  ${content}
  ${tool ? "" : '<section><h2>More CSV and JSON tools</h2><div class="tiles">' + existing.map((t) => cards(t).replace('href="./', 'href="../developer/')).join("") + "</div></section>"}
</main>
</body>
</html>
`;
}
write("index.html", page());
if (process.argv.includes("--index-only")) return;
for (const t of catalog) write(t.id + ".html", page(t));
const project = {
  summaries: Object.fromEntries(catalog.map((t) => [t.id, t.description])),
  id: "data-tools",
  name: "Data & File Tools",
  category: "Data & File Tools",
  logo: "assets/tools/data-tools.svg",
  demo: "/data-tools/",
  description:
    "Explore " +
    catalog.length +
    " tools for tables, statistics, archives and files.",
  actions: Object.fromEntries(catalog.map((t) => [t.id, t.name])),
};
const data = read("../projects-data.js").replace(
  /  \/\/ Begin generated data-tools[\s\S]*?  \/\/ End generated data-tools\r?\n/,
  "",
);
write(
  "../projects-data.js",
  data.replace(
    "const projectsData = [",
    "const projectsData = [\n  // Begin generated data-tools\n  " +
      JSON.stringify(project, null, 2).replaceAll("\n", "\n  ") +
      ",\n  // End generated data-tools",
  ),
);
const xml = read("../sitemap.xml").replace(
  /^  <url><loc>https:\/\/elseai.in\/data-tools\/.*\r?\n/gm,
  "",
);
write(
  "../sitemap.xml",
  xml.replace(
    "</urlset>",
    ["", ...catalog.map((t) => t.id + ".html")]
      .map(
        (p) => "  <url><loc>https://elseai.in/data-tools/" + p + "</loc></url>",
      )
      .join("\n") + "\n</urlset>",
  ),
);
