// Run node image-studio/build.cjs after changing catalog.js.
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
  const name = tool?.name || "Image Studio";
  const desc =
    tool?.description ||
    "Explore " +
      catalog.length +
      " free tools for editing, combining and exporting images.";

  const cards = (t) =>
    `<a class="tile" target="_blank" rel="noopener" href="./${t.id}.html"><strong>${escape(t.name)}</strong><small>${escape(t.description)}</small></a>`;
  const content = tool
    ? `
    <div class="desk">
      <form id="controls">
        <div id="upload"></div>
        <div id="fields"></div>
        <div class="buttons"><button type="reset">Reset settings</button><button type="button" id="sample">Try sample</button></div>
      </form>
      <section class="preview">
        <div class="top"><h2>Preview</h2><span id="dimensions"></span></div>
        <div id="stage"></div>
        <div id="swatches"></div>
        <textarea id="result" readonly aria-label="Text result" hidden></textarea>
        <p role="status" id="message"></p>
        <div class="buttons"><button type="button" id="save" disabled>Download PNG</button><button type="button" id="copy" hidden>Copy text</button></div>
      </section>
    </div>    <h2>More in ${escape(tool.section)}</h2>
    <div class="tiles">${catalog
      .filter((t) => t.section === tool.section && t !== tool)
      .map(cards)
      .join("")}</div>`
    : `<input type="search" id="findTool" placeholder="Search image tools" aria-label="Search image tools">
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
<link rel="canonical" href="https://elseai.in/image-studio/${tool ? tool.id + ".html" : ""}">
<link rel="icon" href="../favicon.svg">
<link rel="stylesheet" href="../site-chrome.css">
<link rel="stylesheet" href="../utilities/style.css">
<link rel="stylesheet" href="./style.css">
<script defer src="../site-chrome.js"></script>
${["tiles", "icons", "batch"].includes(tool?.mode) ? '<script defer src="./fflate.js"></script>' : ""}
${tool?.mode === "gif" ? '<script defer src="./gifenc.js"></script>' : ""}
${tool?.id === "image-metadata" ? '<script defer src="./exifr.js"></script>' : ""}
${tool ? '<script defer src="./catalog.js"></script><script defer src="./render.js"></script>' : ""}<script defer src="./app.js"></script>
</head>
<body>
<main data-tool="${tool?.id || ""}">
  <a href="${tool ? "../image-tools/index.html" : "../index.html"}">← ${tool ? "All image tools" : "All tools"}</a>
  <div class="intro${tool ? "" : " collection-banner"}"${tool ? "" : ' style="--collection-mark:url(../assets/tools/image-studio.svg)"'}>
    <div class="label">${escape(tool?.section || "ElseAI Tools")}</div>
    <h1>${escape(name)}</h1>
    <p>${escape(desc)}</p>
  </div>
  ${content}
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
  id: "image-studio",
  name: "Image Studio",
  category: "Media Tools",
  logo: "assets/tools/image-studio.svg",
  demo: "/image-studio/",
  description:
    "Explore " +
    catalog.length +
    " tools for editing, effects, stitching and image exports.",
  actions: Object.fromEntries(catalog.map((t) => [t.id, t.name])),
};
const data = read("../projects-data.js").replace(
  /  \/\/ Begin generated image-studio[\s\S]*?  \/\/ End generated image-studio\r?\n/,
  "",
);
write(
  "../projects-data.js",
  data.replace(
    "const projectsData = [",
    "const projectsData = [\n  // Begin generated image-studio\n  " +
      JSON.stringify(project, null, 2).replaceAll("\n", "\n  ") +
      ",\n  // End generated image-studio",
  ),
);
const xml = read("../sitemap.xml").replace(
  /^  <url><loc>https:\/\/elseai.in\/image-studio\/.*\r?\n/gm,
  "",
);
write(
  "../sitemap.xml",
  xml.replace(
    "</urlset>",
    ["", ...catalog.map((t) => t.id + ".html")]
      .map(
        (p) =>
          "  <url><loc>https://elseai.in/image-studio/" + p + "</loc></url>",
      )
      .join("\n") + "\n</urlset>",
  ),
);
