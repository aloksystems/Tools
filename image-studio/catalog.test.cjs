const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const vm = require("node:vm");
const catalog = require("./catalog.js");
const read = (p) => fs.readFileSync(path.join(__dirname, p), "utf8");

test("image directory, homepage, coverage and sitemap stay in sync", () => {
  const data = read("../projects-data.js"),
    xml = read("../sitemap.xml"),
    report = read("../BerryKit-coverage.md");
  assert.equal(new Set(catalog.map((t) => t.id)).size, catalog.length);
  for (const { id, name, section } of catalog) {
    const html = read(id + ".html");
    assert.ok(html.includes('data-tool="' + id + '"'));
    assert.ok(data.includes(JSON.stringify(id) + ": " + JSON.stringify(name)));
    assert.ok(
      data.includes(JSON.stringify(id) + ": " + JSON.stringify(section)),
    );
    assert.equal(xml.split("/image-studio/" + id + ".html<").length, 2);
    assert.ok(
      report.includes(
        "/tools/" +
          id +
          "/) | Web | [Image Studio](./image-studio/" +
          id +
          ".html)",
      ),
    );
  }
});
const engine = vm.runInNewContext(
  read("render.js") + "\n({effect,ico,surface,setDraw:f=>{draw=f}})",
  { Blob },
);
function filter(id, values, options) {
  const data = new Uint8ClampedArray(values);
  engine.setDraw(() => ({
    getImageData: () => ({ data }),
    putImageData: () => {},
  }));
  engine.effect(id, { width: data.length / 4, height: 1 }, options);
  return [...data];
}
test("signature extraction preserves ink and clears light paper", () => {
  const pixels = filter(
    "signature-extractor",
    [0, 0, 0, 255, 255, 255, 255, 255],
    { "Paper cutoff": 210, Ink: "#123456" },
  );
  assert.deepEqual(pixels.slice(0, 4), [18, 52, 86, 255]);
  assert.equal(pixels[7], 0);
});
test("green screen preserves other colors and alpha", () => {
  const pixels = filter(
    "green-screen-remover",
    [0, 255, 0, 255, 255, 0, 0, 128],
    { Difference: 40 },
  );
  assert.equal(pixels[3], 0);
  assert.deepEqual(pixels.slice(4), [255, 0, 0, 128]);
});
test("ICO stores 256 as zero and points at PNG payload", async () => {
  const file = await engine.ico({
    width: 256,
    height: 256,
    toBlob: (cb) => cb(new Blob(["png"])),
  });
  const bytes = Buffer.from(await file.arrayBuffer());
  assert.equal(bytes[6], 0);
  assert.equal(bytes.readUInt32LE(14), 3);
  assert.equal(bytes.readUInt32LE(18), 22);
});
test("oversized output is rejected before allocating a canvas", () => {
  assert.throws(() => engine.surface(10000, 10000), /too large/);
});
