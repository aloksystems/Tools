"use strict";
function valid(ok, message) {
  if (!ok) throw Error(message);
}
function number(value, label, min = 0, max = 1e9) {
  const n = Number(value);
  valid(
    String(value).trim() !== "" && Number.isFinite(n) && n >= min && n <= max,
    label + " must be between " + min + " and " + max + ".",
  );
  return n;
}
// Store money in minor units and round each line to the nearest minor unit.
function cents(v, label) {
  const amount = number(v, label);
  const units = Math.round(amount * 100);
  valid(
    Math.abs(amount * 100 - units) < 0.0001,
    label + " allows two decimal places.",
  );
  return units;
}
function roundedProduct(a, b, scale) {
  return Number((BigInt(a) * BigInt(b) + BigInt(scale / 2)) / BigInt(scale));
}
function totals(tool, items, values) {
  valid(items.length > 0, "Add at least one item.");
  const lines = items.map((row, i) => {
    const q = tool.expense
      ? 1
      : number(row.qty, "Quantity on row " + (i + 1), 0.001, 1000000);
    valid(
      Math.abs(q * 1000 - Math.round(q * 1000)) < 0.00001,
      "Use up to three decimal places for quantities.",
    );
    const price = tool.packing
      ? 0
      : cents(row.price, "Price on row " + (i + 1));
    const amount = roundedProduct(Math.round(q * 1000), price, 1000);
    return { q, price, amount };
  });
  const subtotal = lines.reduce((n, row) => n + row.amount, 0);
  valid(subtotal < 1e14, "The document total is too large.");
  const adjustment = !(tool.expense || tool.packing || tool.method);
  const discount = adjustment ? cents(values.discount, "Discount") : 0;
  valid(discount <= subtotal, "Discount exceeds the subtotal.");
  const rate = adjustment ? number(values.tax, "Tax rate", 0, 100) : 0;
  const tax = roundedProduct(
    subtotal - discount,
    cents(rate, "Tax rate"),
    10000,
  );
  const total = subtotal - discount + tax;
  const paid =
    tool.expense || tool.paid
      ? cents(values.paid, tool.expense ? "Advance" : "Amount paid")
      : 0;
  return {
    lines,
    subtotal,
    discount,
    rate,
    tax,
    total,
    paid,
    balance: total - paid,
    quantity: lines.reduce((n, r) => n + Math.round(r.q * 1000), 0) / 1000,
  };
}
function freelance(p) {
  const target = number(p.target, "Annual target"),
    expenses = number(p.expenses, "Expenses");
  const weeks = number(p.weeks, "Working weeks", 1, 52),
    days = number(p.days, "Days", 1, 7),
    hours = number(p.hours, "Hours", 0.1, 24);
  const utilization = number(p.utilization, "Billable share", 1, 100) / 100;
  const annual = target + expenses,
    billable = weeks * days * hours * utilization;
  return {
    annual,
    billable,
    hourly: annual / billable,
    daily: (annual / billable) * hours,
  };
}
function incomeTax(value) {
  const income = number(value, "Taxable income", 0, 5000000);
  const bands = [0, 5, 10, 15, 20, 25, 30].map((rate, i) => {
    const start = i * 400000;
    const taxable = Math.max(
      0,
      Math.min(income - start, i === 6 ? Infinity : 400000),
    );
    return { start, rate, taxable, tax: (taxable * rate) / 100 };
  });
  const base = bands.reduce((n, r) => n + r.tax, 0);
  const rebate = income <= 1200000 ? Math.min(60000, base) : 0;
  const relief = income > 1200000 ? Math.max(0, base - (income - 1200000)) : 0;
  const tax = base - rebate - relief,
    cess = tax * 0.04;
  return { bands, base, rebate, relief, cess, total: tax + cess };
}
if (typeof module !== "undefined")
  module.exports = { totals, freelance, incomeTax };
