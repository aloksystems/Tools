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
