// Run node privacy-tools/build.cjs after changing catalog.js.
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
  const name = tool?.name || "Privacy & Security";
  const desc =
    tool?.description ||
    "Explore " +
      catalog.length +
      " free tools for privacy, checksums, encryption and random generators.";

  const cards = (t) =>
    `<a class="tile" target="_blank" rel="noopener" href="./${t.id}.html"><strong>${escape(t.name)}</strong><small>${escape(t.description)}</small></a>`;
  const content = tool
    ? `
    <div class="desk">
      <form id="editor" autocomplete="off" spellcheck="false"><fieldset id="controls"></fieldset>
<button id="run">Run</button> <button type="reset" id="reset">Reset</button></form>
<section class="display"><small>Preview</small><div id="preview"></div><p id="message" role="status">Ready</p><button id="copy" hidden>Copy</button> <a hidden id="save">Download</a></section></div>
<p>Processed on this device. Use HTTPS or localhost. Keep secrets and unencrypted key downloads private.</p><h2>More in ${escape(tool.section)}</h2>
    <div class="tiles">${catalog
      .filter((t) => t.section === tool.section && t !== tool)
      .map(cards)
      .join("")}</div>`
    : `<input type="search" id="findTool" placeholder="Search privacy tools" aria-label="Search privacy tools">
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
<link rel="canonical" href="https://elseai.in/privacy-tools/${tool ? tool.id + ".html" : ""}">
<link rel="icon" href="../favicon.svg">
<link rel="stylesheet" href="../site-chrome.css">
<link rel="stylesheet" href="../utilities/style.css">
<link rel="stylesheet" href="../tool-workspace.css">
<script defer src="../site-chrome.js"></script>
${[...(tool ? ["catalog", ...(tool.id === "passphrase-generator" ? ["words"] : tool.id === "exif-viewer" ? ["exifr"] : tool.id === "totp-generator" ? ["otpauth"] : []), "app"] : []), "../tool-workspace"].map((src) => '<script defer src="' + src + '.js"></script>').join("")}
</head>
<body>
<main data-tool="${tool?.id || ""}">
  <a href="${tool ? "./index.html" : "../index.html"}">← ${tool ? "All privacy tools" : "All tools"}</a>
  <div class="intro${tool ? "" : " collection-banner"}"${tool ? "" : ' style="--collection-mark:url(../assets/tools/privacy-tools.svg)"'}>
    <div class="label">${escape(tool?.section || "ElseAI Tools")}</div>
    <h1>${escape(name)}</h1>
    <p>${escape(desc)}</p>
  </div>
  ${content}
<p>Libraries · <a href="./exifr.LICENSE.txt">exifr</a> · <a href="./otpauth.LICENSE.txt">OTPAuth</a></p></main>
</body>
</html>
`;
}
write("index.html", page());
if (process.argv.includes("--index-only")) return;
for (const t of catalog) write(t.id + ".html", page(t));
const project = {
  summaries: Object.fromEntries(catalog.map((t) => [t.id, t.description])),
  id: "privacy-tools",
  name: "Privacy & Security",
  category: "Productivity",
  logo: "assets/tools/privacy-tools.svg",
  demo: "/privacy-tools/",
  description:
    "Explore " +
    catalog.length +
    " tools for privacy, checksums, encryption and random generators.",
  actions: Object.fromEntries(catalog.map((t) => [t.id, t.name])),
};
const data = read("../projects-data.js").replace(
  /  \/\/ Begin generated privacy-tools[\s\S]*?  \/\/ End generated privacy-tools\r?\n/,
  "",
);
write(
  "../projects-data.js",
  data.replace(
    "const projectsData = [",
    "const projectsData = [\n  // Begin generated privacy-tools\n  " +
      JSON.stringify(project, null, 2).replaceAll("\n", "\n  ") +
      ",\n  // End generated privacy-tools",
  ),
);
const xml = read("../sitemap.xml").replace(
  /^  <url><loc>https:\/\/elseai.in\/privacy-tools\/.*\r?\n/gm,
  "",
);
write(
  "../sitemap.xml",
  xml.replace(
    "</urlset>",
    ["", ...catalog.map((t) => t.id + ".html")]
      .map(
        (p) =>
          "  <url><loc>https://elseai.in/privacy-tools/" + p + "</loc></url>",
      )
      .join("\n") + "\n</urlset>",
  ),
);
