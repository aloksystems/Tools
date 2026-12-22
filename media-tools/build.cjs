// Run node media-tools/build.cjs after changing catalog.js.
const fs = require("node:fs");
const path = require("node:path");
const catalog = require("./catalog.js");
const write = (name, value) =>
  fs.writeFileSync(path.join(__dirname, name), value);
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const existing = [{ name: "Images to GIF", id: "gif-maker", description: "Combine still images into an animated GIF." }];
const sections = [...new Set(catalog.map((t) => t.section))];
function page(tool) {
  const name = tool?.name || "Audio & Video Tools";
  const desc =
    tool?.description ||
    "Explore " +
      (catalog.length + existing.length) +
      " free tools for editing, recording and exploring sound and video.";

  const cards = (t) =>
    `<a class="tile" target="_blank" rel="noopener" href="./${t.id}.html"><strong>${escape(t.name)}</strong><small>${escape(t.description)}</small></a>`;
  const content = tool
    ? `
    <div class="desk">
      <form id="editor"><fieldset id="controls"><div id="source"></div><div id="fields"></div></fieldset>
<button id="run">Process</button> <button type="reset" id="reset">Reset</button></form>
<section class="display"><small>Preview</small><div id="preview"></div><p id="message" role="status">Ready</p><a hidden id="save">Download</a></section></div>
<p>Processed on this device. Format support depends on your browser. Use HTTPS or localhost for recording and video editing.</p><h2>More in ${escape(tool.section)}</h2>
    <div class="tiles">${catalog
      .filter((t) => t.section === tool.section && t !== tool)
      .map(cards)
      .join("")}</div>`
    : `<input type="search" id="findTool" placeholder="Search media tools" aria-label="Search media tools">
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
<link rel="canonical" href="https://elseai.in/media-tools/${tool ? tool.id + ".html" : ""}">
<link rel="icon" href="../favicon.svg">
<link rel="stylesheet" href="../site-chrome.css">
<link rel="stylesheet" href="../utilities/style.css">
<link rel="stylesheet" href="./style.css">
<script defer src="../site-chrome.js"></script>
${(tool ? ["catalog", "audio", ...(["Video editing", "Frames & GIFs"].includes(tool.section) ? ["mediabunny", "../image-studio/gifenc", "../image-studio/fflate", "video"] : []), "app"] : ["app"]).map((src) => '<script defer src="' + src + '.js"></script>').join("")}
</head>
<body>
<main data-tool="${tool?.id || ""}">
  <a href="${tool ? "./index.html" : "../index.html"}">← ${tool ? "All media tools" : "All tools"}</a>
  <div class="intro${tool ? "" : " collection-banner"}"${tool ? "" : ' style="--collection-mark:url(../assets/tools/media-tools.svg)"'}>
    <div class="label">${escape(tool?.section || "ElseAI Tools")}</div>
    <h1>${escape(name)}</h1>
    <p>${escape(desc)}</p>
  </div>
  ${content}
  ${tool ? "" : '<section><h2>More GIF tools</h2><div class="tiles">' + existing.map((t) => cards(t).replace('href="./', 'href="../image-studio/')).join("") + "</div></section>"}
<p>Video processing powered by <a href="https://www.npmjs.com/package/mediabunny/v/1.66.8">Mediabunny</a> · <a href="./mediabunny.LICENSE.txt">MPL 2.0</a></p></main>
</body>
</html>
`;
}
write("index.html", page());
if (process.argv.includes("--index-only")) return;
for (const t of catalog) write(t.id + ".html", page(t));
const project = {
  summaries: Object.fromEntries(catalog.map((t) => [t.id, t.description])),
  id: "media-tools",
  name: "Audio & Video Tools",
  category: "Media Tools",
  logo: "assets/tools/media-tools.svg",
  demo: "/media-tools/",
  description:
    "Explore " +
    catalog.length +
    " tools for audio, video, GIFs and recording.",
  actions: Object.fromEntries(catalog.map((t) => [t.id, t.name])),
};
const data = read("../projects-data.js").replace(
  /  \/\/ Begin generated media-tools[\s\S]*?  \/\/ End generated media-tools\r?\n/,
  "",
);
write(
  "../projects-data.js",
  data.replace(
    "const projectsData = [",
    "const projectsData = [\n  // Begin generated media-tools\n  " +
      JSON.stringify(project, null, 2).replaceAll("\n", "\n  ") +
      ",\n  // End generated media-tools",
  ),
);
const xml = read("../sitemap.xml").replace(
  /^  <url><loc>https:\/\/elseai.in\/media-tools\/.*\r?\n/gm,
  "",
);
write(
  "../sitemap.xml",
  xml.replace(
    "</urlset>",
    ["", ...catalog.map((t) => t.id + ".html")]
      .map(
        (p) =>
          "  <url><loc>https://elseai.in/media-tools/" + p + "</loc></url>",
      )
      .join("\n") + "\n</urlset>",
  ),
);
