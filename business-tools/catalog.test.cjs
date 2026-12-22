const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const catalog = require("./catalog.js");
const { incomeTax, totals, freelance } = require("./operations.js");
const read = (p) => fs.readFileSync(path.join(__dirname, p), "utf8");
test("business directory, sitemap, homepage and report agree", () => {
  const index = read("index.html"),
    data = read("../projects-data.js"),
    xml = read("../sitemap.xml"),
    report = read("../BerryKit-coverage.md");
  assert.equal(index.split('class="tile"').length - 1, 25);
  for (const { id, name } of catalog) {
    assert.ok(read(id + ".html").includes('data-tool="' + id + '"'));
    assert.ok(data.includes(JSON.stringify(id) + ": " + JSON.stringify(name)));
    assert.equal(xml.split("/business-tools/" + id + ".html<").length, 2);
    assert.ok(
      report.includes(
        "/tools/" +
          id +
          "/) | Web | [Business Tools](./business-tools/" +
          id +
          ".html)",
      ),
    );
  }
});
test("round each line, deduct the discount, calculate tax, then subtract payment", () => {
  const v = totals(
    { paid: true },
    [
      { price: "1.01", qty: "0.5" },
      { price: "5.50", qty: "2" },
    ],
    { discount: "1.51", tax: "18", paid: "3.50" },
  );
  assert.equal(v.subtotal, 1151);
  assert.equal(v.tax, 180);
  assert.equal(v.balance, 830);
});
test("expense advances, excess payments and packing quantities", () => {
  assert.equal(
    totals({ expense: true }, [{ price: 45 }], { paid: 50 }).balance,
    -500,
  );
  assert.equal(
    totals({ packing: true }, [{ qty: 1.25 }, { qty: 2 }], {}).quantity,
    3.25,
  );
  assert.throws(() =>
    totals({}, [{ price: 1, qty: 1 }], { discount: 2, tax: 0 }),
  );
  assert.throws(() => totals({}, [], {}));
});
test("Indian new regime FY 2025–26 rebate and marginal relief", () => {
  assert.equal(incomeTax(1200000).total, 0);
  assert.equal(incomeTax(1210000).total, 10400);
  assert.equal(incomeTax(1600000).total, 124800);
  assert.equal(incomeTax(2400000).total, 312000);
  assert.equal(incomeTax(5000000).total, 1123200);
  assert.throws(() => incomeTax(5000001));
});
test("freelance target includes overhead and nonbillable time", () => {
  const p = {
    target: 90000,
    expenses: 10000,
    weeks: 50,
    days: 5,
    hours: 8,
    utilization: 50,
  };
  assert.equal(freelance(p).hourly, 100);
  assert.equal(freelance(p).daily, 800);
  assert.throws(() => freelance({ ...p, utilization: 0 }));
});
