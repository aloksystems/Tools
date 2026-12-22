// Run node business-tools/build.cjs after changing catalog.js.
const fs = require("node:fs");
const path = require("node:path");
const catalog = require("./catalog.js");
const write = (name, value) =>
  fs.writeFileSync(path.join(__dirname, name), value);
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const existing = require("../utilities/catalog.js").filter((t) =>
  [
    "break-even-calculator",
    "commission-calculator",
    "conversion-rate",
    "cpc-calculator",
    "cpm-calculator",
    "ctr-calculator",
    "fd-calculator",
    "salary-calculator",
    "markup-calculator",
    "profit-margin",
    "revenue-calculator",
    "roas-calculator",
    "roi-calculator",
  ].includes(t.id),
);
const sections = [...new Set(catalog.map((t) => t.section))];
function page(tool) {
  const name = tool?.name || "Business Tools";
  const desc =
    tool?.description ||
    "Explore " +
      (catalog.length + existing.length) +
      " free tools for billing, orders, expenses and business planning.";

  const cards = (t) =>
    `<a class="tile" target="_blank" rel="noopener" href="./${t.id}.html"><strong>${escape(t.name)}</strong><small>${escape(t.description)}</small></a>`;
  const content = tool
    ? `
    <div class="desk">
      <form id="editor">
        <div class="bar"><h2>Details</h2><button type="button" id="sample">Load example</button></div>
        <div id="fields"></div>
        <div id="items"></div>
        <div class="bar"><button type="button" id="add">+ Add line</button><button id="clear" type="button">Clear</button></div>
        <div id="adjustments"></div>
        <div id="guidance"></div>
      </form>
      <section id="preview">
        <div class="bar"><h2>Live preview</h2><div><button id="save">Save HTML</button> <button id="print">Print / PDF</button></div></div>
        <p id="message" role="status"></p>
        <article id="paper"></article>
      </section>
    </div>    <h2>More in ${escape(tool.section)}</h2>
    <div class="tiles">${catalog
      .filter((t) => t.section === tool.section && t !== tool)
      .map(cards)
      .join("")}</div>`
    : `<input type="search" id="findTool" placeholder="Search business tools" aria-label="Search business tools">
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
<link rel="canonical" href="https://elseai.in/business-tools/${tool ? tool.id + ".html" : ""}">
<link rel="icon" href="../favicon.svg">
<link rel="stylesheet" href="../site-chrome.css">
<link rel="stylesheet" href="../utilities/style.css">
<link rel="stylesheet" href="./style.css"><style id="paper-style">${read("paper.css")}</style>
<script defer src="../site-chrome.js"></script>
${tool ? '<script defer src="./catalog.js"></script><script defer src="./operations.js"></script>' : ""}<script defer src="./app.js"></script>
</head>
<body>
<main data-tool="${tool?.id || ""}">
  <a href="${tool ? "./index.html" : "../index.html"}">← ${tool ? "All business tools" : "All tools"}</a>
  <div class="intro${tool ? "" : " collection-banner"}"${tool ? "" : ' style="--collection-mark:url(../assets/tools/business-tools.svg)"'}>
    <div class="label">${escape(tool?.section || "ElseAI Tools")}</div>
    <h1>${escape(name)}</h1>
    <p>${escape(desc)}</p>
  </div>
  ${content}
  ${tool ? "" : '<section><h2>More business calculators</h2><div class="tiles">' + existing.map((t) => cards(t).replace('href="./', 'href="../utilities/')).join("") + "</div></section>"}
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
  id: "business-tools",
  name: "Business Tools",
  category: "Finance & Business",
  logo: "assets/tools/business-tools.svg",
  demo: "/business-tools/",
  description:
    "Explore " +
    catalog.length +
    " tools for business documents and financial planning.",
  actions: Object.fromEntries(catalog.map((t) => [t.id, t.name])),
};
const data = read("../projects-data.js").replace(
  /  \/\/ Begin generated business-tools[\s\S]*?  \/\/ End generated business-tools\r?\n/,
  "",
);
write(
  "../projects-data.js",
  data.replace(
    "const projectsData = [",
    "const projectsData = [\n  // Begin generated business-tools\n  " +
      JSON.stringify(project, null, 2).replaceAll("\n", "\n  ") +
      ",\n  // End generated business-tools",
  ),
);
const xml = read("../sitemap.xml").replace(
  /^  <url><loc>https:\/\/elseai.in\/business-tools\/.*\r?\n/gm,
  "",
);
write(
  "../sitemap.xml",
  xml.replace(
    "</urlset>",
    ["", ...catalog.map((t) => t.id + ".html")]
      .map(
        (p) =>
          "  <url><loc>https://elseai.in/business-tools/" + p + "</loc></url>",
      )
      .join("\n") + "\n</urlset>",
  ),
);
