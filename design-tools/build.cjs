// Run node design-tools/build.cjs after changing catalog.js.
const fs = require("node:fs");
const path = require("node:path");
const catalog = require("./catalog.js");
const write = (name, value) =>
  fs.writeFileSync(path.join(__dirname, name), value);
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const sections = [...new Set(catalog.map((t) => t.section))];
function page(tool) {
  const name = tool?.name || "Design Tools";
  const desc =
    tool?.description ||
    "Explore " +
      catalog.length +
      " free tools for color, typography, CSS, layout and SVG.";

  const cards = (t) =>
    `<a class="tile" target="_blank" rel="noopener" href="./${t.id}.html"><strong>${escape(t.name)}</strong><small>${escape(t.description)}</small></a>`;
  const content = tool
    ? `
    <div class="desk">
      <form id="settings">
        <div class="top"><h2>Settings</h2><button type="reset">Reset</button></div>
        <div id="fields"></div>
      </form>
      <section class="preview">
        <div class="top"><h2>Preview</h2><span id="detail"></span></div>
        <div id="stage"></div>
        <p role="status" id="message"></p>
        <div class="top"><label for="output" id="format">Output</label><div class="actions">
          <button id="copy" type="button">Copy</button>
          <button id="save" type="button">Download</button>
        </div></div>
        <textarea id="output" readonly spellcheck="false" rows="6"></textarea>
      </section>
    </div>    <h2>More in ${escape(tool.section)}</h2>
    <div class="tiles">${catalog
      .filter((t) => t.section === tool.section && t !== tool)
      .map(cards)
      .join("")}</div>`
    : `<input type="search" id="findTool" placeholder="Search design tools" aria-label="Search design tools">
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
<link rel="canonical" href="https://elseai.in/design-tools/${tool ? tool.id + ".html" : ""}">
<link rel="icon" href="../favicon.svg">
<link rel="stylesheet" href="../site-chrome.css">
<link rel="stylesheet" href="../utilities/style.css">
<link rel="stylesheet" href="./style.css">
<script defer src="../site-chrome.js"></script>
${tool ? '<script defer src="./catalog.js"></script><script defer src="./render.js"></script>' : ""}<script defer src="./app.js"></script>
</head>
<body>
<main data-tool="${tool?.id || ""}">
  <a href="${tool ? "./index.html" : "../index.html"}">← ${tool ? "All design tools" : "All tools"}</a>
  <div class="intro${tool ? "" : " collection-banner"}"${tool ? "" : ' style="--collection-mark:url(../assets/tools/design-tools.svg)"'}>
    <div class="label">${escape(tool?.section || "ElseAI Tools")}</div>
    <h1>${escape(name)}</h1>
    <p>${escape(desc)}</p>
  </div>
  ${content}
  ${tool ? "" : '<section><h2>More for SVG</h2><div class="tiles"><a class="tile" target="_blank" rel="noopener" href="../image-converter/index.html"><strong>SVG to PNG</strong><small>Export a vector graphic as a PNG image.</small></a></div></section>'}
</main>
</body>
</html>
`;
}
write("index.html", page());
if (process.argv.includes("--index-only")) return;
for (const t of catalog) write(t.id + ".html", page(t));
const project = {
  groups: Object.fromEntries(catalog.map((t) => [t.id, t.section])),
  summaries: Object.fromEntries(catalog.map((t) => [t.id, t.description])),
  id: "design-tools",
  name: "Design Tools",
  category: "Design Tools",
  logo: "assets/tools/design-tools.svg",
  demo: "/design-tools/",
  description:
    "Explore " +
    catalog.length +
    " tools for color, CSS, typography, layout and SVG.",
  actions: Object.fromEntries(catalog.map((t) => [t.id, t.name])),
};
const data = read("../projects-data.js").replace(
  /  \/\/ Begin generated design-tools[\s\S]*?  \/\/ End generated design-tools\r?\n/,
  "",
);
write(
  "../projects-data.js",
  data.replace(
    "const projectsData = [",
    "const projectsData = [\n  // Begin generated design-tools\n  " +
      JSON.stringify(project, null, 2).replaceAll("\n", "\n  ") +
      ",\n  // End generated design-tools",
  ),
);
const xml = read("../sitemap.xml").replace(
  /^  <url><loc>https:\/\/elseai.in\/design-tools\/.*\r?\n/gm,
  "",
);
write(
  "../sitemap.xml",
  xml.replace(
    "</urlset>",
    ["", ...catalog.map((t) => t.id + ".html")]
      .map(
        (p) =>
          "  <url><loc>https://elseai.in/design-tools/" + p + "</loc></url>",
      )
      .join("\n") + "\n</urlset>",
  ),
);
