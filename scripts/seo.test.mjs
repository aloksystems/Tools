import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { runInNewContext } from "node:vm";

const origin = "https://elseai.in";
const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const pages = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
test("catalogue actions have local icons and matching favicons", () => {
  const projects = runInNewContext(read("projects-data.js")+";projectsData");
  for (const project of projects) {
    for (const key of Object.keys(project.actions || {})) {
      const asset = "assets/actions/"+key.toLowerCase()+".svg";
      const svg = read(asset);
      assert.match(svg, /^<svg /, asset);
      assert.doesNotMatch(svg, /<script|<foreignObject|\bhref=/i, asset);
      if (project.id === "text-tools") continue;
      const target = project.paths?.[key] || key+".html";
      if (project.paths && !target.startsWith(key+"/")) continue;
      const file = project.demo.slice(1)+target;
      const icon = read(file).match(/<link rel="icon"[^>]*href="([^"]+)"/);
      assert.equal(new URL(icon[1],origin+"/"+file).pathname,"/"+asset,file);
    }
  }
});
const localFile = url => decodeURIComponent(url.pathname.slice(1)).replace(/(^|\/)$/, "$1index.html");

test("homepage has useful tool links in its initial HTML", () => {
  const html = read("index.html");
  const directory = html.split('<div class="category-sections" id="category-sections">')[1]
    ?.split('<div class="no-results"')[0];
  assert.ok(directory, "initial tool directory");
  for (const path of ["qr-generator", "age-calculator", "unit-converter", "image-compressor", "pdf-tools", "tempmail"]) {
    assert.ok(directory.includes(`href="./${path}/"`), path);
  }
  assert.ok(directory.includes("Popular tools"));
});

test("HTML sitemap lists every sitemap URL and has a footer entry point", () => {
  const directory = read("all-tools.html");
  const expected = pages
    .map(address => new URL(address).pathname)
    .filter(path => path !== "/" && path !== "/all-tools.html")
    .sort();
  const listed = [...directory.matchAll(/<a class="tool-card-link" data-tool-link href="([^"]+)"/g)]
    .map(match => match[1])
    .sort();
  assert.deepEqual(listed, expected);
  assert.ok(read("index.html").includes('href="./all-tools.html">All tools</a>'));
  assert.ok(read("site-chrome.js").includes('resolveSibling("all-tools.html")'));
});

test("popular tool pages include useful guidance after the tool", () => {
  const priorityPages = [
    "qr-generator/index.html",
    "image-compressor/index.html",
    "pdf-tools/Merge-PDF/index.html",
    "age-calculator/index.html",
    "tempmail/index.html",
    "unit-converter/index.html",
    "image-converter/index.html",
    "image-editor/index.html",
    "image-pixel-resizer/index.html",
    "image-to-text/index.html",
    "thumbnail-downloader/index.html",
    "pdf-tools/PDF-to-JPG/index.html",
    "pdf-tools/Pdf-Size-Reducer/index.html",
    "pdf-tools/Crop-PDF/index.html",
    "pdf-tools/Split-PDF/index.html",
  ];
  for (const path of priorityPages) {
    const html = read(path);
    assert.match(html, /<section class="ec-seo-content"/, path);
    const guideStart = html.search(/QUICK GUIDE/i);
    const content = guideStart >= 0
      ? html.slice(guideStart, html.indexOf("</main>", guideStart))
      : html.match(/<section class="ec-seo-content"[\s\S]*?<\/section>/i)[0];
    const words = content.replace(/<[^>]*>/g, " ").match(/\b[\w’'-]+\b/g) || [];
    assert.ok(words.length >= 250, `${path} has only ${words.length} words of tool guidance`);
  }
});

test("shared related-tool links resolve to existing pages", () => {
  const chrome = read("site-chrome.js");
  const links = [...chrome.matchAll(/\["([^"]+)",\s*"[^"]+"\]/g)].map(match => match[1]);
  assert.ok(links.length >= 24);
  assert.match(chrome, /document\.body\.appendChild\(relatedTools\)/);
  for (const path of links) {
    const file = path.endsWith("/") ? path + "index.html" : path;
    assert.ok(existsSync(new URL("../" + file, import.meta.url)), path);
  }
});

test("directory search matches multiple terms and clears category state", () => {
  const input = {
    value: "pdf merge",
    addEventListener(event, handler) {
      this.handler = handler;
    },
  };
  const count = { textContent: "" };
  const emptyState = { hidden: true };
  const categoryCount = { textContent: "" };
  const cards = [
    { dataset: { search: "Merge PDFs combine documents" }, textContent: "", hidden: false },
    { dataset: { search: "QR Code Generator" }, textContent: "", hidden: false },
  ];
  const category = {
    hidden: false,
    querySelectorAll: () => cards.filter(card => !card.hidden),
    querySelector: () => categoryCount,
  };
  const categoryLink = {
    dataset: { categoryJump: "category-pdf-tools" },
    hidden: false,
  };
  const elements = {
    "all-tools-query": input,
    "all-tools-count": count,
    "all-tools-empty": emptyState,
    "category-pdf-tools": category,
  };
  const document = {
    getElementById: id => elements[id] || null,
    querySelectorAll: selector => selector === ".all-tools-card" ? cards : [category],
  };
  const querySelectorAll = document.querySelectorAll.bind(document);
  document.querySelectorAll = selector => {
    if (selector === ".all-tools-card") return cards;
    if (selector === ".all-tools-category") return [category];
    if (selector === "[data-category-jump]") return [categoryLink];
    return querySelectorAll(selector);
  };

  runInNewContext(read("all-tools.js"), { document });
  assert.equal(cards[0].hidden, false);
  assert.equal(cards[1].hidden, true);
  assert.equal(count.textContent, "1 matching tool");

  input.value = "no matching item";
  input.handler();
  assert.equal(category.hidden, true);
  assert.equal(categoryLink.hidden, true);
  assert.equal(emptyState.hidden, false);
});

test("sitemap, social previews, headings and navigation", () => {
  assert.ok(pages.length);
  assert.equal(new Set(pages).size, pages.length);
  assert.ok(read("robots.txt").includes("Sitemap: " + origin + "/sitemap.xml"));
  const titles = new Set(), descriptions = new Set(), missing = new Set();
  for (const address of pages) {
    const url = new URL(address);
    assert.equal(url.origin, origin);
    const html = read(localFile(url));
    function single(pattern) {
      const results = [...html.matchAll(pattern)];
      assert.equal(results.length, 1, address + " " + pattern);
      return results[0][1]?.trim();
    }
    single(/<h1\b/gi);
    const title = single(/<title>([^<]+)<\/title>/gi);
    const desc = single(/<meta\s+name="description"[^>]*content="([^"]+)"/gi);
    assert.ok(title && !titles.has(title), address + " title");
    assert.ok(desc && !descriptions.has(desc), address + " description");
    titles.add(title);
    descriptions.add(desc);
    assert.equal(single(/rel="canonical"\s+href="([^"]+)"/gi), address);
    assert.equal(single(/property="og:url"\s+content="([^"]+)"/gi), address);
    const image = new URL(single(/property="og:image"\s+content="([^"]+)"/gi));
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map(match => JSON.parse(match[1]));
    if (url.pathname === "/") {
      assert.ok(schemas.some(schema => schema.publisher?.["@type"] === "Organization"));
    } else {
      const trail = schemas.find(schema => schema["@type"] === "BreadcrumbList")?.itemListElement;
      assert.equal(trail?.at(-1).item, address);
      trail.forEach(({item, position}, i) => {
        assert.equal(position, i + 1);
        assert.ok(pages.includes(item), item);
      });
    }
    const links = [...html.matchAll(/<(?:a|img|script|link)\s[^>]*?\b(?:href|src)=["']([^"']+)["']/gi)];
    for (const target of [image, ...links.map(m => new URL(m[1], url))]) {
      if (target.origin !== origin) continue;
      const file = localFile(target);
      if (!existsSync(new URL("../" + file, import.meta.url))) missing.add(file);
    }
  }
  assert.deepEqual([...missing], []);
});
