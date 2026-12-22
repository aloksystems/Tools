const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const read = (p) => fs.readFileSync(path.join(__dirname, p), "utf8");
const catalog = require("./catalog.js");
global.Papa = require("../developer/vendor/papaparse.min.js");
const {
  statistics,
  csvOperation,
  schema,
  firstDifference,
  duplicates,
  hexDump,
  identify,
  uniqueName,
} = require("./operations.js");
test("directory, homepage, coverage and sitemap agree", () => {
  const data = read("../projects-data.js"),
    map = read("../sitemap.xml"),
    report = read("../BerryKit-coverage.md"),
    index = read("index.html");
  assert.equal(new Set(catalog.map((t) => t.id)).size, 25);
  assert.equal(index.split('class="tile"').length - 1, 38);
  for (const { id, name } of catalog) {
    assert.ok(read(id + ".html").includes('data-tool="' + id + '"'));
    assert.ok(data.includes(JSON.stringify(id) + ": " + JSON.stringify(name)));
    assert.equal(map.split("/data-tools/" + id + ".html<").length, 2);
    assert.ok(
      report.includes(
        "/tools/" +
          id +
          "/) | Web | [Data & File Tools](./data-tools/" +
          id +
          ".html)",
      ),
    );
  }
});
test("CSV quoting, merging, numeric sort and missing values", () => {
  const s = 'City,Value\n"A, B",10\nC,-2';
  assert.equal(
    csvOperation("csv-merge-columns", s, {
      Columns: "City,Value",
      Separator: ":",
      "New column": "Combined",
    })[1][2],
    "A, B:10",
  );
  assert.equal(
    csvOperation("csv-sort-filter", s, {
      Column: "Value",
      Order: "Ascending",
      Contains: "",
    })[1][0],
    "C",
  );
  assert.equal(
    csvOperation("csv-missing", "a,b\n1,\n2,NA", {
      "Markers (comma-separated)": "NA",
    })[2][1],
    2,
  );
  assert.throws(() => csvOperation("csv-chart", "a,b\n1", {}));
});
test("mixed JSON schemas preserve types", () => {
  const items = schema([null, 3, 3.2, "s", false, 3]).items;
  assert.deepEqual(
    items.anyOf.map((d) => d.type),
    ["null", "integer", "number", "string", "boolean"],
  );
  assert.deepEqual(schema({ x: 1 }, false), {
    type: "object",
    properties: { x: { type: "integer" } },
  });
});
test("statistics handle endpoints and sample corrections", () => {
  const result = (id, p) => Object.fromEntries(statistics(id, "1 2 3 4", p));
  assert.equal(result("statistics-calculator", {}).Median, 2.5);
  assert.equal(result("percentile-calculator", { Percentile: 100 }).P100, 4);
  assert.equal(result("percentile-calculator", { Percentile: 25 }).P25, 1.75);
  assert.equal(
    result("standard-deviation", { Dataset: "Sample" }).Variance,
    5 / 3,
  );
  assert.throws(() =>
    statistics("standard-deviation", "1", { Dataset: "Sample" }),
  );
});
test("binary comparison, exact duplicates and prefix lengths", async () => {
  const a = new Blob(["abc"]),
    b = new Blob(["abcd"]),
    c = new Blob(["abc"]),
    d = new Blob(["abx"]);
  assert.equal(await firstDifference(a, b), 3);
  assert.equal(await firstDifference(a, d), 2);
  assert.equal(await firstDifference(a, c), -1);
  assert.deepEqual(await duplicates([a, b, c, d]), [[a, c]]);
});
test("signatures, offsets and unique output names", () => {
  assert.equal(identify(new TextEncoder().encode("%PDF-1.7")), "PDF");
  assert.match(hexDump(new Uint8Array([65, 66]), 256), /0000000100  41 42/);
  assert.equal(uniqueName("a.txt", new Set(["a.txt"])), "a (2).txt");
});
