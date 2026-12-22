"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const id = document.querySelector("main[data-tool]").dataset.tool;
  if (!id) {
    $("findTool").oninput = (e) => {
      const q = e.target.value.trim().toLowerCase();
      for (const a of document.querySelectorAll(".tile"))
        a.hidden = !a.textContent.toLowerCase().includes(q);
      for (const group of document.querySelectorAll("main section"))
        group.hidden = !group.querySelector(".tile:not([hidden])");
      $("empty").hidden = !!document.querySelector(".tile:not([hidden])");
    };
    return;
  }
  const t = catalog.find((v) => v.id === id),
    taxTool = id === "income-tax-calculator";
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  const el = (parent, tag, text, cls) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    parent.append(node);
    return node;
  };
  const paper = $("paper"),
    fields = $("fields"),
    items = $("items"),
    adjust = $("adjustments"),
    message = $("message");
  let dirty = false;
  function field(parent, key, label, value = "", type = "text", opts = {}) {
    const wrap = el(parent, "label", label);
    const select = Array.isArray(value);
    const input = el(
      wrap,
      select ? "select" : type === "textarea" ? "textarea" : "input",
    );
    input.name = key;
    if (select) for (const x of value) input.add(new Option(x, x));
    else {
      if (type !== "textarea") input.type = type;
      input.value = value;
      if (type === "number") {
        input.min = 0;
        input.step = ".01";
        input.required = true;
      }
      if (type === "textarea") wrap.className = "wide";
    }
    Object.assign(input, opts);
    return input;
  }
  const currencies = ["INR", "USD", "EUR", "GBP", "AUD", "CAD", "AED", "SGD"];
  function addItem(example = false, index = 0) {
    const line = el(items, "fieldset");
    const legend = el(line, "legend", "Line " + items.children.length);
    const remove = el(line, "button", "Remove");
    remove.type = "button";
    remove.className = "remove";
    remove.onclick = () => {
      line.remove();
      [...items.children].forEach(
        (r, i) => (r.querySelector("legend").textContent = "Line " + (i + 1)),
      );
      dirty = true;
      render();
    };
    if (t.dated) field(line, "date", "Date", today, "date", { required: true });
    if (t.expense)
      field(
        line,
        "category",
        "Category",
        example ? ["Travel", "Meals"][index] : "",
      );
    if (t.packing)
      field(line, "sku", "SKU", example ? "S-" + (100 + index) : "");
    const description = t.expense
      ? ["Train ticket", "Client lunch"]
      : t.packing
        ? ["Notebook", "Pen set"]
        : t.dated
          ? ["Design review", "Development"]
          : ["Design service", "Project review"];
    field(
      line,
      "description",
      t.dated && !t.expense ? "Task" : "Description",
      example ? description[index] : "",
      "text",
      { required: true },
    ).parentNode.className = "wide";
    if (!t.expense)
      field(
        line,
        "qty",
        t.quantity || "Quantity",
        example ? (index ? 1 : 2) : 1,
        "number",
        { min: 0.001, step: 0.001 },
      );
    if (!t.packing)
      field(
        line,
        "price",
        t.expense ? "Amount" : t.rate || "Unit price",
        example ? (index ? 500 : 1250) : 0,
        "number",
      );
    return line;
  }
  function init(example = false) {
    for (const box of [fields, items, adjust, $("guidance")])
      box.replaceChildren();
    $("add").hidden = t.calculator || false;
    $("sample").hidden = t.calculator || false;
    $("clear").textContent = t.calculator ? "Reset" : "Clear";
    if (!taxTool && !t.packing)
      field(fields, "currency", "Currency", currencies);
    if (taxTool) {
      field(fields, "income", "Annual taxable income (₹)", 1500000, "number", {
        max: 5000000,
        step: 1,
      }).parentNode.className = "wide";
      el(
        $("guidance"),
        "p",
        "Use income after deductions. Excludes special-rate income, capital gains, surcharge and tax credits. Estimates include rebate, marginal relief and 4% cess before final filing rounding.",
      );
      const link = el($("guidance"), "a", "Income Tax Department · AY 2026–27");
      link.href =
        "https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1?mobile-app=1";
      link.target = "_blank";
      link.rel = "noopener";
    } else if (t.calculator) {
      for (const [key, title, value, max] of [
        ["target", "Annual pay target", 1200000, 1e9],
        ["expenses", "Annual overhead", 120000, 1e9],
        ["weeks", "Working weeks", 46, 52],
        ["days", "Days per week", 5, 7],
        ["hours", "Hours per day", 8, 24],
        ["utilization", "Billable time (%)", 70, 100],
      ])
        field(fields, key, title, value, "number", { max });
      el(
        $("guidance"),
        "p",
        "Pay target is before personal tax. The day rate assumes a full day of billable hours.",
      );
    } else {
      field(fields, "number", "Document number", t.prefix + "-001", "text", {
        required: true,
      });
      field(fields, "date", "Issue date", today, "date", { required: true });
      if (t.due) field(fields, "due", t.due, "", "date");
      if (t.reference)
        field(fields, "reference", t.reference, example ? "REF-1002" : "");
      if (t.method)
        field(fields, "method", "Payment method", [
          "Bank transfer",
          "Cash",
          "UPI",
          "Card",
          "Cheque",
          "Other",
        ]);
      field(
        fields,
        "from",
        t.from || "From",
        example ? (t.expense ? "Alex Morgan" : "Example Studio") : "",
        "textarea",
        {
          placeholder: "Name, address and contact information",
          required: true,
        },
      );
      field(
        fields,
        "to",
        t.to || "Bill to",
        example ? "Sample Company" : "",
        "textarea",
        { placeholder: "Name and address", required: true },
      );
      addItem(example);
      if (example) addItem(true, 1);
      if (!(t.expense || t.method || t.packing)) {
        field(adjust, "discount", "Discount amount", 0, "number");
        field(adjust, "tax", "Tax (%)", 0, "number", { max: 100 });
      }
      if (t.paid || t.expense)
        field(
          adjust,
          "paid",
          t.expense ? "Advance received" : "Amount paid",
          0,
          "number",
        );
      field(adjust, "notes", t.notes || "Notes and terms", "", "textarea");
      el(
        $("guidance"),
        "p",
        "Enter the applicable tax and business details yourself. Review the preview before saving. Changes stay in this tab.",
      );
    }
    dirty = false;
    render();
  }
  function values(box) {
    return Object.fromEntries(
      [...box.querySelectorAll("[name]")].map((f) => [f.name, f.value]),
    );
  }
  function line(label, value, bold = false) {
    const r = el(paper, "div", undefined, bold ? "amount focus" : "amount");
    el(r, "span", label);
    el(r, "strong", value);
  }
  function table(head, rows) {
    const grid = el(paper, "table");
    const header = el(el(grid, "thead"), "tr");
    head.forEach((k) => el(header, "th", k));
    const body = el(grid, "tbody");
    for (const r of rows) {
      const tr = el(body, "tr");
      for (const v of r) el(tr, "td", v);
    }
  }
  function render() {
    paper.replaceChildren();
    message.textContent = "";
    const p = { ...values(fields), ...values(adjust) };
    const currency = p.currency || "INR";
    const fmt = new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency,
    });
    const money = (n) => fmt.format(n);
    const cash = (n) => money(n / 100);
    try {
      const top = el(paper, "div", undefined, "doc-title");
      el(top, "h2", t.title);
      el(top, "strong", p.number || "");
      if (taxTool) {
        const v = incomeTax(p.income);
        el(paper, "p", "India · FY 2025–26 · New regime · Resident individual");
        line("Ordinary taxable income", money(p.income));
        table(
          ["Band starts at", "Rate", "Taxable slice", "Tax"],
          v.bands
            .filter((b) => b.taxable || !b.start)
            .map((b) => [
              money(b.start),
              b.rate + "%",
              money(b.taxable),
              money(b.tax),
            ]),
        );
        line("Slab tax", money(v.base));
        line("Section 87A rebate", money(-v.rebate || 0));
        line("Marginal relief", money(-v.relief || 0));
        line("Health and education cess", money(v.cess));
        line("Estimated tax", money(v.total), true);
        el(
          paper,
          "p",
          "Ordinary slab income only. Excludes special rates, surcharge and tax credits. Before filing rounding.",
        );
      } else if (t.calculator) {
        const v = freelance(p);
        line("Annual pay target", money(p.target));
        line("Annual overhead", money(p.expenses));
        line("Revenue required", money(v.annual));
        line("Billable hours per year", Number(v.billable.toFixed(2)));
        line("Hourly rate", money(v.hourly), true);
        line("Full billable day", money(v.daily));
        el(
          paper,
          "p",
          p.weeks +
            " weeks × " +
            p.days +
            " days × " +
            p.hours +
            " hours × " +
            p.utilization +
            "% billable time. Before personal tax.",
        );
      } else {
        const rows = [...items.children].map(values);
        const sum = totals(t, rows, p);
        valid(
          !p.due || p.due >= p.date,
          "Choose a date on or after the issue date.",
        );
        const meta = el(paper, "div", undefined, "meta");
        for (const [label, value] of [
          ["Issued", p.date],
          [t.due, p.due],
          [t.reference, p.reference],
          ["Method", p.method],
        ])
          if (value) el(meta, "span", label + " · " + value);
        const parties = el(paper, "div", undefined, "parties");
        for (const [label, value] of [
          [t.from || "From", p.from],
          [t.to || "Bill to", p.to],
        ]) {
          const block = el(parties, "div");
          el(block, "small", label);
          el(block, "div", value || "—");
        }
        const head = t.expense
          ? ["Date", "Category", "Description", "Amount"]
          : t.packing
            ? ["SKU", "Description", "Qty"]
            : [
                ...(t.dated ? ["Date"] : []),
                "Description",
                t.quantity || "Qty",
                t.rate || "Price",
                "Amount",
              ];
        table(
          head,
          rows.map((r, i) => {
            const l = sum.lines[i];
            if (t.expense)
              return [r.date, r.category, r.description, cash(l.amount)];
            if (t.packing) return [r.sku, r.description, l.q];
            return [
              ...(t.dated ? [r.date] : []),
              r.description || "—",
              l.q,
              cash(l.price),
              cash(l.amount),
            ];
          }),
        );
        if (t.packing) line("Items packed", sum.quantity, true);
        else {
          if (t.dated && !t.expense) line("Total hours", sum.quantity);
          if (sum.discount || sum.rate) {
            line("Subtotal", cash(sum.subtotal));
            if (sum.discount) line("Discount", cash(-sum.discount));
            if (sum.rate) line("Tax (" + sum.rate + "%)", cash(sum.tax));
          }
          line(t.total || "Total", cash(sum.total), !(t.expense || t.paid));
          if (t.expense || t.paid) {
            line(t.expense ? "Advance" : "Paid", cash(sum.paid));
            line(
              sum.balance < 0
                ? t.expense
                  ? "Return advance"
                  : "Overpayment"
                : t.expense
                  ? "Reimbursement due"
                  : "Balance due",
              cash(Math.abs(sum.balance)),
              true,
            );
          }
        }
        if (p.notes) {
          el(paper, "small", t.notes || "Notes and terms");
          el(paper, "div", p.notes, "notes");
        }
      }
      $("print").disabled = $("save").disabled = false;
    } catch (e) {
      message.textContent = e.message;
      paper.replaceChildren();
      $("print").disabled = $("save").disabled = true;
    }
  }
  function ready() {
    if (!form.reportValidity()) return false;
    if ([...form.querySelectorAll("[required]")].some((n) => !n.value.trim())) {
      message.textContent = "Fill all required fields before exporting.";
      return false;
    }
    return !$("save").disabled;
  }
  const form = $("editor");
  form.onsubmit = (e) => e.preventDefault();
  form.oninput = () => {
    dirty = true;
    render();
  };
  $("add").onclick = () => {
    const row = addItem();
    dirty = true;
    render();
    row.querySelector("input").focus();
  };
  function replace(example) {
    if (!dirty || confirm("Replace the current entries?")) init(example);
  }
  $("clear").onclick = () => replace(false);
  $("sample").onclick = () => replace(true);
  $("print").onclick = () => {
    if (ready()) window.print();
  };
  $("save").onclick = () => {
    if (!ready()) return;
    const html =
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
      t.title +
      "</title><style>" +
      document.getElementById("paper-style").textContent +
      "</style></head><body>" +
      paper.outerHTML +
      "</body></html>";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([html], { type: "text/html;charset=utf-8" }),
    );
    a.download = id + ".html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  init();
})();
