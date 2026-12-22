"use strict";
const catalog = [];
let section = "Everyday";
function add(id, name, description, fields, calculate) {
  catalog.push({ id, name, description, section, fields, calculate });
}
const number = (label, value, min = -1e15, max = 1e15, step = "any") => ({
  label,
  value,
  min,
  max,
  step,
  type: "number",
});
const positive = (label, value) => number(label, value, 0.000000001);
const amount = (label, value) => number(label, value, 0);
const integer = (label, value, min = 1, max = 1e9) =>
  number(label, value, min, max, 1);
const choice = (label, ...items) => ({
  label,
  items,
  value: items[0],
  type: "select",
});
const list = (label, value) => ({ label, value, type: "textarea" });
const check = (ok, message) => {
  if (!ok) throw new Error(message);
};
const parseList = (s) => {
  const a = s
    .trim()
    .split(/[,\s]+/)
    .map(Number);
  check(
    s.trim() && !/^,|,$|,\s*,/.test(s.trim()) && a.every(Number.isFinite),
    "Enter numbers separated by spaces or commas.",
  );
  return a;
};
const sum = (a) => a.reduce((s, n) => s + n, 0);
const rate = number("Rate (%)", 10, 0, 1000);
const cost = amount("Cost", 500);
const pct = (n) => ({ "Percent (%)": n });
add(
  "percentage-calculator",
  "Percentage Calculator",
  "Find a percentage of a value, or a part as a percentage of a whole.",
  [
    number("Percent or part", 15),
    number("Value or whole", 200),
    choice("Operation", "Percent of value", "Part as percent"),
  ],
  (a, b, m) =>
    m === "Percent of value" ? { Result: (a * b) / 100 } : pct((100 * a) / b),
);
add(
  "percentage-change",
  "Percentage Change",
  "Compare two values relative to the magnitude of the original.",
  [number("Original", 80), number("New", 100)],
  (a, b) => ({
    "Change (%)": (100 * (b - a)) / Math.abs(a),
    Difference: b - a,
  }),
);
add(
  "discount-calculator",
  "Discount Calculator",
  "Apply a percentage discount to a listed price.",
  [amount("Price", 1200), number("Discount (%)", 20, 0, 100)],
  (p, r) => ({ "Sale price": p * (1 - r / 100), Saved: (p * r) / 100 }),
);
for (const tax of ["GST", "VAT"])
  add(
    tax.toLowerCase() + "-calculator",
    tax + " Calculator",
    "Add or remove a tax rate you supply for a single amount.",
    [
      amount("Amount", 1000),
      rate,
      choice("Price", "Before tax", "Includes tax"),
    ],
    (p, r, m) => {
      const base = m === "Before tax" ? p : p / (1 + r / 100);
      return {
        "Before tax": base,
        [tax]: (base * r) / 100,
        Total: base * (1 + r / 100),
      };
    },
  );
for (const id of ["split-bill", "tip-calculator"])
  add(
    id,
    id === "split-bill" ? "Split Bill" : "Tip Calculator",
    "Divide a bill evenly after adding an optional tip.",
    [amount("Bill", 900), number("Tip (%)", 10, 0), integer("People", 3)],
    (p, t, n) => ({
      "Each pays": (p * (1 + t / 100)) / n,
      Tip: (p * t) / 100,
      Total: p * (1 + t / 100),
    }),
  );
add(
  "unit-price",
  "Unit Price Calculator",
  "Compare pack prices using quantities in the same unit.",
  [
    amount("Price A", 80),
    positive("Quantity A", 5),
    amount("Price B", 130),
    positive("Quantity B", 10),
  ],
  (a, b, c, d) => ({
    "Per unit A": a / b,
    "Per unit B": c / d,
    "Better value": a / b === c / d ? "Equal" : a / b < c / d ? "A" : "B",
  }),
);
add(
  "bmi-calculator",
  "BMI Calculator",
  "Adult BMI uses kilograms divided by height in metres squared. It is a screening measure, not a diagnosis.",
  [positive("Weight (kg)", 70), positive("Height (cm)", 175)],
  (w, h) => ({ "BMI (kg/m²)": w / (h / 100) ** 2 }),
);
add(
  "fuel-cost-calculator",
  "Fuel Cost Calculator",
  "Estimate trip cost from distance, fuel economy and price.",
  [
    amount("Distance (km)", 300),
    positive("Economy (km/L)", 15),
    amount("Price per litre", 100),
  ],
  (d, e, p) => ({ "Trip cost": (d / e) * p, Litres: d / e }),
);
add(
  "electricity-cost-calculator",
  "Electricity Cost Calculator",
  "Estimate energy usage at a flat price per kWh before fixed charges.",
  [
    amount("Power (W)", 100),
    number("Hours per day", 8, 0, 24),
    integer("Days", 30),
    amount("Price per kWh", 7),
  ],
  (w, h, d, p) => ({
    "Energy cost": (w * h * d * p) / 1000,
    "Energy (kWh)": (w * h * d) / 1000,
  }),
);
add(
  "pace-calculator",
  "Pace Calculator",
  "Calculate average running pace and speed from elapsed minutes.",
  [positive("Distance (km)", 5), positive("Time (minutes)", 30)],
  (d, t) => ({ "Minutes per km": t / d, "Speed (km/h)": (60 * d) / t }),
);
add(
  "dpi-calculator",
  "DPI Calculator",
  "Calculate print density along one dimension.",
  [integer("Pixels", 3000), positive("Printed inches", 10)],
  (p, i) => ({ "Pixels per inch": p / i }),
);
const dims = [integer("Width", 1920), integer("Height", 1080)];
function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return Math.abs(a);
}
for (const id of ["aspect-ratio", "ratio-calculator"])
  add(
    id,
    id === "aspect-ratio" ? "Aspect Ratio" : "Ratio Calculator",
    "Simplify a pair of positive integers and scale to a new first value.",
    [...dims, positive("New width", 1280)],
    (a, b, w) => ({
      Ratio: a / gcd(a, b) + ":" + b / gcd(a, b),
      "Scaled height": (w * b) / a,
    }),
  );
add(
  "resolution-calculator",
  "Resolution Calculator",
  "Find total pixels, megapixels and diagonal screen density.",
  [...dims, positive("Diagonal (inches)", 24)],
  (w, h, d) => ({
    Megapixels: (w * h) / 1e6,
    Pixels: w * h,
    PPI: Math.hypot(w, h) / d,
  }),
);

section = "Money";
const principal = positive("Principal", 100000);
const annual = number("Annual rate (%)", 8, 0, 1000);
const years = integer("Years", 5, 1, 100);
for (const [id, name] of [
  ["emi-calculator", "EMI Calculator"],
  ["loan-calculator", "Loan Calculator"],
  ["mortgage-calculator", "Mortgage Calculator"],
]) {
  const months = id === "emi-calculator";
  add(
    id,
    name,
    "Fixed-rate monthly repayments on a reducing balance. Excludes fees, taxes and insurance.",
    [principal, annual, months ? integer("Months", 60, 1, 1200) : years],
    (p, r, t) => {
      const i = r / 1200,
        n = months ? t : t * 12,
        m = i ? (p * i) / -Math.expm1(-n * Math.log1p(i)) : p / n;
      return {
        "Monthly payment": m,
        "Total interest": m * n - p,
        "Total paid": m * n,
      };
    },
  );
}
add(
  "simple-interest",
  "Simple Interest",
  "Estimate interest on the original balance with no compounding.",
  [principal, annual, years],
  (p, r, y) => ({
    Interest: (p * r * y) / 100,
    Total: p * (1 + (r * y) / 100),
  }),
);
for (const [id, title] of [
  ["compound-interest", "Compound Interest"],
  ["fd-calculator", "FD Calculator"],
])
  add(
    id,
    title,
    "Estimate a lump sum with reinvested interest at a constant nominal annual rate before tax.",
    [
      principal,
      annual,
      years,
      choice("Compounds per year", "4", "1", "2", "12", "365"),
    ],
    (p, r, y, n) => {
      const interest = p * Math.expm1(y * n * Math.log1p(r / 100 / n));
      return { Maturity: p + interest, Interest: interest };
    },
  );
add(
  "sip-calculator",
  "SIP Calculator",
  "Estimate monthly contributions at a constant annual rate divided by 12. Actual returns vary.",
  [
    positive("Monthly deposit", 5000),
    annual,
    years,
    choice("Deposit timing", "Start of month", "End of month"),
  ],
  (p, r, y, t) => {
    const i = r / 1200,
      n = 12 * y,
      v = i
        ? ((p * Math.expm1(n * Math.log1p(i))) / i) *
          (t.startsWith("Start") ? 1 + i : 1)
        : p * n;
    return { "Estimated value": v, Contributions: p * n, Gain: v - p * n };
  },
);
add(
  "cagr-calculator",
  "CAGR Calculator",
  "Find annualized growth without intermediate cash flows.",
  [positive("Starting value", 100), amount("Ending value", 150), years],
  (a, b, y) => ({ "CAGR (%)": 100 * ((b / a) ** (1 / y) - 1) }),
);
add(
  "inflation-calculator",
  "Inflation Calculator",
  "Project a price using a constant annual inflation assumption.",
  [amount("Price today", 1000), annual, years],
  (p, r, y) => ({ "Future price": p * (1 + r / 100) ** y }),
);
add(
  "rule-of-72",
  "Rule of 72",
  "Compare approximate doubling time with annual compounding.",
  [positive("Annual return (%)", 8)],
  (r) => ({
    "Approximate years": 72 / r,
    "Calculated years": Math.LN2 / Math.log1p(r / 100),
  }),
);
add(
  "savings-goal",
  "Savings Goal",
  "Plan equal monthly savings assuming no interest.",
  [
    amount("Target", 60000),
    amount("Already saved", 12000),
    integer("Months", 12),
  ],
  (t, s, n) => ({ "Save per month": Math.max(0, t - s) / n }),
);
add(
  "salary-calculator",
  "Salary Calculator",
  "Convert hourly pay and annual gross salary using paid hours and weeks.",
  [
    choice("Starting pay", "Hourly", "Annual"),
    amount("Pay", 500),
    positive("Hours/week", 40),
    integer("Paid weeks", 48, 1, 53),
  ],
  (m, p, h, w) => {
    const a = m === "Hourly" ? p * h * w : p;
    return { Annual: a, Monthly: a / 12, Hourly: a / h / w };
  },
);
add(
  "roi-calculator",
  "ROI Calculator",
  "Measure simple return on investment before taxes.",
  [positive("Investment", 1000), amount("Final value", 1250)],
  (p, v) => ({ "ROI (%)": (100 * (v - p)) / p, Gain: v - p }),
);
add(
  "commission-calculator",
  "Commission Calculator",
  "Calculate a flat percentage of sales.",
  [amount("Sales", 5000), rate],
  (s, r) => ({ Commission: (s * r) / 100 }),
);
add(
  "break-even-calculator",
  "Break-even Calculator",
  "Find whole units needed to cover fixed costs.",
  [cost, amount("Variable cost per unit", 10), positive("Unit price", 25)],
  (f, c, p) => {
    check(p > c, "Unit price must exceed variable cost.");
    return { "Units to sell": Math.ceil(f / (p - c)) };
  },
);
add(
  "profit-margin",
  "Profit Margin",
  "Measure profit relative to selling price.",
  [cost, positive("Selling price", 800)],
  (c, p) => ({ "Margin (%)": (100 * (p - c)) / p, Profit: p - c }),
);
add(
  "markup-calculator",
  "Markup Calculator",
  "Set a selling price from cost and markup percentage.",
  [cost, rate],
  (c, r) => ({ "Selling price": c * (1 + r / 100), Profit: (c * r) / 100 }),
);
add(
  "revenue-calculator",
  "Revenue Calculator",
  "Estimate gross revenue from units sold.",
  [amount("Unit price", 90), integer("Units", 120)],
  (p, n) => ({ Revenue: p * n }),
);
for (const [id, title, a, b, k, label] of [
  ["ctr-calculator", "CTR Calculator", "Clicks", "Impressions", 100, "CTR (%)"],
  [
    "conversion-rate",
    "Conversion Rate",
    "Conversions",
    "Visitors",
    100,
    "Conversion (%)",
  ],
  [
    "cpc-calculator",
    "CPC Calculator",
    "Ad spend",
    "Clicks",
    1,
    "Cost per click",
  ],
  [
    "cpm-calculator",
    "CPM Calculator",
    "Ad spend",
    "Impressions",
    1000,
    "Cost per thousand",
  ],
  [
    "roas-calculator",
    "ROAS Calculator",
    "Revenue",
    "Ad spend",
    1,
    "Return multiple",
  ],
])
  add(
    id,
    title,
    "Calculate " +
      label.toLowerCase() +
      " from " +
      a.toLowerCase() +
      " and " +
      b.toLowerCase() +
      ".",
    [amount(a, 100), positive(b, 2000)],
    (x, y) => ({ [label]: (k * x) / y }),
  );

section = "Math";
const pair = [number("First value", 12), number("Second value", 5)];
const ints = [integer("First integer", 24), integer("Second integer", 18)];
add(
  "average-calculator",
  "Average Calculator",
  "Enter a list of numbers to find the mean, sum and range.",
  [list("Values", "3, 5, 7, 9")],
  (s) => {
    const a = parseList(s);
    return {
      Mean: sum(a) / a.length,
      Sum: sum(a),
      Count: a.length,
      Minimum: Math.min(...a),
      Maximum: Math.max(...a),
    };
  },
);
for (const student of [false, true]) {
  add(
    student ? "sgpa-to-cgpa" : "weighted-average",
    student ? "SGPA to CGPA Calculator" : "Weighted Average",
    "Enter matching lists in the same order. Each value is weighted by its corresponding " +
      (student ? "semester credits." : "weight."),
    [
      list(student ? "Semester GPAs" : "Values", "8.4, 9, 7.8"),
      list(student ? "Semester credits" : "Weights", "22, 20, 24"),
    ],
    (a, b) => {
      const x = parseList(a),
        w = parseList(b);
      check(
        x.length === w.length && w.every((n) => n >= 0) && sum(w) > 0,
        "Match the list lengths and use nonnegative weights with a positive sum.",
      );
      check(!student || x.every((n) => n >= 0), "GPAs cannot be negative.");
      return {
        [student ? "CGPA" : "Weighted average"]:
          sum(x.map((v, i) => v * w[i])) / sum(w),
        "Total weight": sum(w),
      };
    },
  );
}
add(
  "scientific-calculator",
  "Scientific Calculator",
  "Choose an operation. Single-input functions use A only. Angles are in degrees.",
  [
    number("A", 30),
    choice(
      "Operation",
      "+",
      "−",
      "×",
      "÷",
      "Power",
      "Square root",
      "sin",
      "cos",
      "tan",
      "ln",
      "log10",
      "exp",
      "Absolute",
    ),
    number("B", 2),
  ],
  (a, op, b) => {
    const r = (a * Math.PI) / 180;
    check(
      op !== "tan" || Math.abs(a % 180) !== 90,
      "Tangent is undefined at this angle.",
    );
    return {
      Result: {
        "+": a + b,
        "−": a - b,
        "×": a * b,
        "÷": a / b,
        Power: a ** b,
        "Square root": Math.sqrt(a),
        sin: Math.sin(r),
        cos: Math.cos(r),
        tan: Math.tan(r),
        ln: Math.log(a),
        log10: Math.log10(a),
        exp: Math.exp(a),
        Absolute: Math.abs(a),
      }[op],
    };
  },
);
add(
  "exponent-calculator",
  "Exponent Calculator",
  "Raise a base to a power over the real numbers.",
  [number("Base", 2), number("Exponent", 10)],
  (a, b) => ({ Result: a ** b }),
);
add(
  "logarithm-calculator",
  "Logarithm Calculator",
  "Find the logarithm for a positive base other than one.",
  [positive("Value", 100), positive("Base", 10)],
  (a, b) => ({ Logarithm: Math.log(a) / Math.log(b) }),
);
add(
  "modulo-calculator",
  "Modulo Calculator",
  "Find a nonnegative remainder with a positive divisor.",
  [integer("Dividend", 19, -1e9), integer("Divisor", 5)],
  (a, b) => ({ Remainder: ((a % b) + b) % b }),
);
add(
  "factorial-calculator",
  "Factorial Calculator",
  "Calculate exact factorials from 0 to 500.",
  [integer("Integer", 6, 0, 500)],
  (n) => {
    let v = 1n;
    for (let i = 2n; i <= n; i++) v *= i;
    return { Factorial: String(v) };
  },
);
add(
  "gcd-lcm",
  "GCD and LCM",
  "Find the greatest common divisor and least common multiple.",
  ints,
  (a, b) => ({
    GCD: gcd(a, b),
    LCM: String(BigInt(a / gcd(a, b)) * BigInt(b)),
  }),
);
add(
  "fraction-calculator",
  "Fraction Calculator",
  "Add, subtract, multiply or divide and reduce the resulting fraction.",
  [
    integer("Numerator A", 1, -1e6, 1e6),
    integer("Denominator A", 2, 1, 1e6),
    choice("Operation", "+", "−", "×", "÷"),
    integer("Numerator B", 1, -1e6, 1e6),
    integer("Denominator B", 3, 1, 1e6),
  ],
  (a, b, m, c, d) => {
    const [n, q] = {
      "+": [a * d + c * b, b * d],
      "−": [a * d - c * b, b * d],
      "×": [a * c, b * d],
      "÷": [a * d, b * c],
    }[m];
    check(q, "Cannot divide by zero.");
    const g = gcd(n, q) * Math.sign(q);
    return { Fraction: n / g + "/" + q / g, Decimal: n / q };
  },
);
add(
  "proportion-calculator",
  "Proportion Calculator",
  "Find x in the proportion A : B = C : x.",
  [positive("A", 3), positive("B", 4), positive("C", 9)],
  (a, b, c) => ({ x: (b * c) / a }),
);
add(
  "quadratic-solver",
  "Quadratic Solver",
  "Solve ax² + bx + c = 0 for real or complex roots.",
  [number("a", 1), number("b", -5), number("c", 6)],
  (a, b, c) => {
    check(a !== 0, "A quadratic requires a nonzero leading coefficient.");
    const d = b * b - 4 * a * c;
    if (d < 0)
      return {
        "Real part": -b / (2 * a),
        "Imaginary part (±)": Math.sqrt(-d) / (2 * Math.abs(a)),
      };
    const q = -(b + (b < 0 ? -1 : 1) * Math.sqrt(d)) / 2;
    return { "Root 1": q / a, "Root 2": q ? c / q : 0 };
  },
);
add(
  "number-base-converter",
  "Number Base Converter",
  "Convert nonnegative integers between bases 2 and 36.",
  [
    { label: "Digits", type: "text", value: "FF" },
    integer("From base", 16, 2, 36),
    integer("To base", 10, 2, 36),
  ],
  (s, a, b) => {
    check(/^[0-9A-Za-z]{1,500}$/.test(s), "Enter up to 500 digits.");
    let n = 0n;
    for (const c of s) {
      const d = parseInt(c, 36);
      check(d < a, "A digit does not belong to this base.");
      n = n * BigInt(a) + BigInt(d);
    }
    return { Result: n.toString(b).toUpperCase() };
  },
);
add(
  "roman-numerals",
  "Roman Numerals",
  "Convert a whole number from 1 to 3999 to Roman numerals.",
  [integer("Number", 2026, 1, 3999)],
  (n) => {
    let s = "";
    for (const [v, c] of [
      [1000, "M"],
      [900, "CM"],
      [500, "D"],
      [400, "CD"],
      [100, "C"],
      [90, "XC"],
      [50, "L"],
      [40, "XL"],
      [10, "X"],
      [9, "IX"],
      [5, "V"],
      [4, "IV"],
      [1, "I"],
    ]) {
      while (n >= v) {
        s += c;
        n -= v;
      }
    }
    return { Roman: s };
  },
);

section = "Dates & time";
const day = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const now = new Date();
const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
const date = (label, delta = 0) => ({
  label,
  type: "date",
  value: iso(today + delta * day),
  min: "1000-01-01",
  max: "9999-12-31",
});
const dates = [date("Start"), date("End", 30)];
add(
  "date-difference",
  "Date Difference",
  "Count elapsed days between calendar dates, excluding the end date.",
  dates,
  (a, b) => {
    const d = Math.abs(Date.parse(b) - Date.parse(a)) / day;
    return {
      Days: d,
      "Whole weeks": Math.floor(d / 7),
      "Days remaining": d % 7,
    };
  },
);
add(
  "working-days",
  "Working Days Calculator",
  "Count Monday through Friday including both endpoints. Holidays are not deducted.",
  dates,
  (a, b) => {
    const n = (Date.parse(b) - Date.parse(a)) / day + 1;
    check(n > 0, "Choose an end date on or after the start.");
    let days = Math.floor(n / 7) * 5;
    for (let i = 0; i < n % 7; i++)
      if ((new Date(a).getUTCDay() + i + 6) % 7 < 5) days++;
    return { Weekdays: days, "Weekend days": n - days };
  },
);
add(
  "add-days",
  "Add Days",
  "Shift a calendar date forward or backward using signed days.",
  [date("Date"), integer("Days", 14, -3650000, 3650000)],
  (a, n) => {
    const d = Date.parse(a) + day * n;
    check(
      d >= Date.parse("1000-01-01") && d <= Date.parse("9999-12-31"),
      "Choose a result within years 1000–9999.",
    );
    return { Date: iso(d) };
  },
);
add(
  "week-number",
  "Week Number",
  "Find the ISO week and week year for a date.",
  [date("Date")],
  (a) => {
    const t = Date.parse(a) + (3 - ((new Date(a).getUTCDay() + 6) % 7)) * day,
      y = new Date(t).getUTCFullYear();
    return {
      Week: 1 + Math.floor((t - Date.UTC(y, 0, 1)) / day / 7),
      Year: String(y),
    };
  },
);
add(
  "unix-timestamp",
  "Unix Timestamp",
  "Convert Unix seconds to UTC and local time.",
  [
    integer(
      "Unix seconds",
      Math.floor(Date.now() / 1000),
      -30610224000,
      253402300799,
    ),
  ],
  (n) => ({
    UTC: new Date(n * 1000).toISOString(),
    Local: new Date(n * 1000).toLocaleString(),
  }),
);
add(
  "iso-8601-formatter",
  "ISO 8601 Formatter",
  "Convert a local date and time to ISO 8601 in UTC and Unix seconds.",
  [
    {
      label: "Local date and time",
      type: "datetime-local",
      value: iso(today) + "T12:00",
    },
  ],
  (s) => ({
    ISO: new Date(s).toISOString(),
    "Unix seconds": String(Date.parse(s) / 1000),
  }),
);
const zones = [
  "UTC",
  "Asia/Kolkata",
  "Europe/London",
  "America/New_York",
  "Asia/Tokyo",
  "Australia/Sydney",
];
const formatted = (time, timeZone) =>
  new Date(time).toLocaleString("en-GB", {
    timeZone,
    dateStyle: "medium",
    timeStyle: "medium",
  });
add(
  "timezone-converter",
  "Time Zone Converter",
  "Convert an instant from your device’s local time zone to a destination.",
  [
    {
      label: "Device time",
      type: "datetime-local",
      value: iso(today) + "T12:00",
    },
    choice(
      "Destination",
      ...new Set([...zones, ...(Intl.supportedValuesOf?.("timeZone") || [])]),
    ),
  ],
  (s, z) => ({ [z]: formatted(s, z) }),
);
add(
  "world-clock",
  "World Clock",
  "Compare current local times around the world.",
  [],
  () => Object.fromEntries(zones.map((z) => [z, formatted(Date.now(), z)])),
);
add(
  "stopwatch",
  "Stopwatch",
  "Measure elapsed time with pause and lap controls.",
  [],
);
add(
  "timer",
  "Countdown Timer",
  "Set a duration and keep this tab open until the countdown finishes.",
  [integer("Minutes", 5, 0, 1440), integer("Seconds", 0, 0, 59)],
);
add("countdown-timer", "Countdown", "Count down to a local date and time.", [
  {
    label: "Target time",
    type: "datetime-local",
    value: iso(today + day) + "T12:00",
  },
]);
add(
  "pomodoro-timer",
  "Pomodoro Timer",
  "Alternate focus and break intervals. Start each session when ready.",
  [integer("Focus minutes", 25, 1, 180), integer("Break minutes", 5, 1, 60)],
);

section = "Quick picks";
const random = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
add(
  "random-number",
  "Random Number Generator",
  "Pick an integer between inclusive bounds for casual use.",
  [integer("Minimum", 1, -1e9), integer("Maximum", 100, -1e9)],
  (a, b) => {
    check(a <= b, "Minimum must be at most maximum.");
    return { Number: random(a, b) };
  },
);
add(
  "dice-roller",
  "Dice Roller",
  "Roll one or more dice with a chosen number of sides.",
  [integer("Dice", 2, 1, 50), integer("Sides", 6, 2, 1000)],
  (n, s) => {
    const rolls = Array.from({ length: n }, () => random(1, s));
    return { Total: sum(rolls), Rolls: rolls.join(", ") };
  },
);
add(
  "random-picker",
  "Random Picker",
  "Choose one entry from a list with one item per line.",
  [list("Choices", "Tea\nCoffee\nJuice")],
  (s) => {
    const items = s
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean);
    check(items.length, "Add at least one item.");
    return { Choice: items[random(0, items.length - 1)] };
  },
);
add(
  "random-color",
  "Random Color",
  "Generate a color and copy its hexadecimal and RGB values.",
  [],
  () => {
    const rgb = Array.from({ length: 3 }, () => random(0, 255));
    return {
      Hex: "#" + rgb.map((n) => n.toString(16).padStart(2, "0")).join(""),
      RGB: rgb.join(", "),
    };
  },
);
add(
  "qr-scanner",
  "QR Code Scanner",
  "Read one QR code from a saved image. Decoded text stays on your device and links never open automatically.",
  [{ type: "file", label: "QR image" }],
);
if (typeof module !== "undefined") module.exports = catalog;
