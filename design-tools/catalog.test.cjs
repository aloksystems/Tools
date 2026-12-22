const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path");
const catalog = require("./catalog.js");
const {
  rgb,
  hex,
  hsl,
  fromHsl,
  mix,
  contrast,
  palette,
  units,
  fluidValues,
  styles,
} = require("./render.js");
const read = (p) => fs.readFileSync(path.join(__dirname, p), "utf8");
test("design directory, project search, sitemap and coverage agree", () => {
  const data = read("../projects-data.js"),
    map = read("../sitemap.xml"),
    report = read("../BerryKit-coverage.md");
  assert.equal(new Set(catalog.map((t) => t.id)).size, catalog.length);
  const directory = read("index.html");
  for (const { id, name } of catalog) {
    assert.ok(read(id + ".html").includes('data-tool="' + id + '"'));
    assert.ok(directory.includes('href="./' + id + '.html"'));
    assert.ok(data.includes(JSON.stringify(id) + ": " + JSON.stringify(name)));
    assert.equal(map.split("/design-tools/" + id + ".html<").length, 2);
    assert.ok(
      report.includes(
        "/tools/" +
          id +
          "/) | Web | [Design Tools](./design-tools/" +
          id +
          ".html)",
      ),
    );
  }
  assert.ok(directory.includes("../image-converter/index.html"));
});
test("opaque sRGB contrast and WCAG boundaries", () => {
  assert.equal(contrast("#000000", "#ffffff"), 21);
  assert.equal(contrast("#abcdef", "#abcdef"), 1);
  assert.ok(contrast("#777777", "#ffffff") < 4.5);
  assert.ok(contrast("#ffffff", "#767676") >= 4.5);
});
test("color conversions and palette center", () => {
  for (const c of ["#000000", "#ffffff", "#8063ab", "#00ff00", "#e0126f"]) {
    assert.equal(hex(rgb(c)), c);
    assert.equal(fromHsl(...hsl(c)), c);
    assert.equal(palette(c, "Triadic")[2], c);
  }
  assert.equal(mix("#ffffff", "#000000", 0.5), "#808080");
});
test("fluid values clamp at both edges and reject reversed widths", () => {
  const p = {
    "Min size (px)": 16,
    "Max size (px)": 32,
    "Min viewport": 400,
    "Max viewport": 1200,
  };
  const f = fluidValues(p);
  assert.equal(f.at(300), 16);
  assert.equal(f.at(800), 24);
  assert.equal(f.at(1800), 32);
  assert.throws(() => fluidValues({ ...p, "Max viewport": 200 }));
});
test("relative units and custom CSS", () => {
  assert.deepEqual(units({ Width: 1000, Height: 500, Unit: "vh", Value: 10 }), {
    px: 50,
    vw: 5,
    vh: 10,
    vmin: 10,
    vmax: 5,
  });
  assert.deepEqual(
    units({ "Root (px)": 16, "Parent (px)": 20, Unit: "rem", Value: 2 }),
    { px: 32, rem: 2, em: 1.6 },
  );
  assert.throws(() =>
    styles("css-pattern-generator", { Spacing: 5, Thickness: 8 }),
  );
});
