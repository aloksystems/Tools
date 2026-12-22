const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const read = (file) => fs.readFileSync(path.join(__dirname, file), "utf8");
const ctx = { window: {} };
vm.runInNewContext(read("tool-registry.js"), ctx);
const all = ctx.window.PDF_STUDIO_REGISTRY.tools;
const ops = import("./tools/pdf-operations.js");
test("PDF registry, search, coverage and sitemap agree", () => {
  const projects = read("../projects-data.js"),
    map = read("../sitemap.xml"),
    report = read("../BerryKit-coverage.md");
  assert.equal(new Set(all.map((t) => t.id)).size, all.length);
  for (const t of all) {
    assert.ok(fs.existsSync(path.join(__dirname, t.href)));
    assert.ok(
      projects.includes(JSON.stringify(t.id) + ": " + JSON.stringify(t.href)),
    );
    if (!t.module) continue;
    assert.ok(read(t.href).includes('data-tool-id="' + t.id + '"'));
    assert.equal(map.split("/pdf-tools/" + t.id + "/<").length, 2);
    assert.ok(
      report.includes(
        "/tools/" + t.id + "/) | Web | [PDF Tools](./pdf-tools/" + t.href + ")",
      ),
    );
  }
});
test("page ranges reject bad input instead of deleting unintended pages", async () => {
  const { selected } = await ops;
  assert.deepEqual(selected("1, 3-5,4", 5), [0, 2, 3, 4]);
  for (const bad of ["", "4-1", "1,0", "2abc", "2-6"])
    assert.throws(() => selected(bad, 5));
});
test("booklet order and blank padding", async () => {
  const { booklet } = await ops;
  assert.deepEqual(booklet(8), [8, 1, 2, 7, 6, 3, 4, 5]);
  for (let n = 1; n <= 100; n++) {
    const pages = booklet(n);
    assert.equal(pages.length % 4, 0);
    assert.deepEqual(
      pages.filter(Boolean).sort((a, b) => a - b),
      Array.from({ length: n }, (_, i) => i + 1),
    );
  }
});
test("redaction rounds outward to avoid leaving edge pixels", async () => {
  const { paint } = await ops;
  let box;
  const context = {
    canvas: { width: 101, height: 103 },
    save() {},
    restore() {},
    fillRect(...rect) {
      box = rect;
    },
  };
  paint(context, [{ type: "Cover", x: 0.1, y: 0.1, w: 0.5, h: 0.5 }]);
  assert.deepEqual(box, [10, 10, 51, 52]);
  assert.equal(context.fillStyle, "black");
});
test("HTML export treats page text as text", async () => {
  const { analyze } = await ops;
  const doc = {
    numPages: 1,
    getPage: async () => ({
      getTextContent: async () => ({
        items: [{ str: "<b>plain & simple</b>" }],
      }),
    }),
  };
  const html = await analyze("pdf-to-html", doc, null, () => {});
  assert.ok(html.includes("&lt;b&gt;plain &amp; simple&lt;/b&gt;"));
});
