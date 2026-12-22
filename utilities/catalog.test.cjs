const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const catalog = require("./catalog.js");
const read = (p) => fs.readFileSync(path.join(__dirname, p), "utf8");
const run = (id, ...args) =>
  catalog.find((t) => t.id === id).calculate(...args);

test("all pages, homepage actions, sitemap and coverage stay in sync", () => {
  const sitemap = read("../sitemap.xml"),
    data = read("../projects-data.js"),
    report = read("../BerryKit-coverage.md");
  assert.equal(new Set(catalog.map((t) => t.id)).size, catalog.length);
  for (const t of catalog) {
    const html = read(t.id + ".html");
    assert.ok(html.includes('data-tool="' + t.id + '"'));
    assert.ok(
      data.includes(JSON.stringify(t.id) + ": " + JSON.stringify(t.name)),
    );
    assert.equal(sitemap.split("/utilities/" + t.id + ".html<").length, 2);
    if (t.id !== "gst-calculator")
      assert.ok(
        report.includes(
          "/tools/" +
            t.id +
            "/) | Web | [Utilities](./utilities/" +
            t.id +
            ".html)",
        ),
      );
  }
});
test("default calculations have defined results", () => {
  for (const t of catalog.filter((t) => t.calculate)) {
    const outputs = t.calculate(...t.fields.map((f) => f.value));
    for (const v of Object.values(outputs))
      assert.ok(typeof v === "string" ? v.length : Number.isFinite(v), t.id);
  }
});
test("zero rates, monthly payments, tax reversal and interest", () => {
  assert.equal(run("emi-calculator", 12000, 0, 12)["Monthly payment"], 1000);
  assert.equal(
    run("emi-calculator", 100000, 8, 60)["Monthly payment"].toFixed(2),
    "2027.64",
  );
  assert.equal(
    run("sip-calculator", 1000, 0, 10, "Start of month")["Estimated value"],
    120000,
  );
  assert.equal(
    run("gst-calculator", 118, 18, "Includes tax")["Before tax"],
    100,
  );
  assert.equal(run("fd-calculator", 1000, 10, 2, "1").Maturity, 1210);
});
test("ISO week rollover, leap day and weekend boundaries", () => {
  assert.equal(run("week-number", "2021-01-01").Week, 53);
  assert.equal(run("add-days", "2024-03-01", -1).Date, "2024-02-29");
  assert.equal(run("working-days", "2026-12-18", "2026-12-21").Weekdays, 2);
});
test("weighted grades, invalid lists, fractions and bases", () => {
  assert.equal(run("sgpa-to-cgpa", "8,9", "1,3").CGPA, 8.75);
  assert.throws(() => run("sgpa-to-cgpa", "9", "1,2"));
  assert.equal(run("fraction-calculator", 1, 2, "+", 1, 3).Fraction, "5/6");
  assert.throws(() => run("fraction-calculator", 1, 2, "÷", 0, 1));
  assert.equal(run("number-base-converter", "FF", 16, 2).Result, "11111111");
  assert.throws(() => run("number-base-converter", "2", 2, 10));
});
