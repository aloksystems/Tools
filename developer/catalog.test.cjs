const test = require("node:test"),
  assert = require("node:assert/strict");
const catalog = require("./catalog.js");
const read = (p) =>
  require("node:fs").readFileSync(
    require("node:path").join(__dirname, p),
    "utf8",
  );
const run = (id, ...values) => catalog.find((t) => t.id === id).run(...values);
global.Papa = require("./vendor/papaparse.min.js");
test("directory, sitemap and coverage", () => {
  const data = read("../projects-data.js"),
    map = read("../sitemap.xml"),
    report = read("../BerryKit-coverage.md");
  assert.equal(new Set(catalog.map((t) => t.id)).size, catalog.length);
  for (const t of catalog) {
    assert.ok(read(t.id + ".html").includes('data-tool="' + t.id + '"'));
    assert.ok(
      data.includes(JSON.stringify(t.id) + ": " + JSON.stringify(t.name)),
    );
    assert.equal(map.split("/developer/" + t.id + ".html<").length, 2);
    assert.ok(
      report.includes(
        "/tools/" +
          t.id +
          "/) | Web | [Developer Tools](./developer/" +
          t.id +
          ".html)",
      ),
    );
  }
});
test("UTF-8 conversions preserve multilingual text", () => {
  const s = "नमस्ते 👋 Café";
  for (const id of [
    "base32-encoder",
    "binary-converter",
    "octal-converter",
    "unicode-converter",
    "code-point-converter",
  ])
    assert.equal(run(id, run(id, s, "Encode"), "Decode"), s);
  assert.equal(run("base64-decode", run("base64", s)), s);
  assert.equal(run("hex-decoder", run("hex-encoder", s)), s);
  assert.throws(() => run("hex-decoder", "fa1"));
});
test("nested JSON and paths", () => {
  const s = '{"a.b":[{"x[0]":42},null,{},[]],"1":"one"}';
  assert.deepEqual(
    JSON.parse(run("json-unflatten", run("json-flatten", s))),
    JSON.parse(s),
  );
  assert.deepEqual(
    JSON.parse(run("json-path", '{"a":[{"x":1},{"x":2}]}', "$.a[*].x")),
    [1, 2],
  );
  assert.throws(() => run("json-validator", "{"));
});
test("CSV quoted separators and newlines", () => {
  const s = 'id,name\n1,"Doe, Jane"\n2,"First\nLast"';
  assert.equal(JSON.parse(run("csv-to-json", s))[1].name, "First\nLast");
  assert.throws(() => run("csv-validator", "a,b\n1"));
  assert.match(run("csv-to-sql", "name\nO'Neil", "people"), /O''Neil/);
});
test("URL cleanup keeps repeated parameters and anchors", () => {
  assert.equal(
    run("utm-cleaner", "https://example.org/?a=1&utm_source=x&a=2#p"),
    "https://example.org/?a=1&a=2#p",
  );
});
