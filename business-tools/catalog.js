"use strict";
const catalog = [];
let section = "Sales & billing";
function add(id, name, title, description, options = {}) {
  catalog.push({ id, name, title, description, section, ...options });
}
add(
  "invoice-generator",
  "Invoice Generator",
  "Invoice",
  "Itemize products or services, apply a discount and tax, and track the balance due.",
  { prefix: "INV", due: "Due date", paid: true },
);
add(
  "invoice-hours",
  "Timesheet to Invoice",
  "Hourly invoice",
  "Enter work dates, tasks, hours and hourly rates to create a client invoice.",
  {
    prefix: "TIME",
    due: "Due date",
    dated: true,
    quantity: "Hours",
    rate: "Hourly rate",
    paid: true,
  },
);
add(
  "quote-generator",
  "Quote and Estimate Generator",
  "Estimate",
  "Prepare an itemized estimate with an expiry date and terms.",
  { prefix: "EST", due: "Valid until", total: "Estimated total" },
);
add(
  "proforma-invoice",
  "Proforma Invoice",
  "Proforma invoice",
  "Share proposed charges and delivery terms before issuing a final invoice.",
  { prefix: "PRO", due: "Valid until", total: "Proforma total" },
);
add(
  "bill-generator",
  "Simple Bill Generator",
  "Bill",
  "Prepare a simple itemized bill with a customer name and optional tax.",
  { prefix: "BILL", to: "Customer" },
);
add(
  "receipt-generator",
  "Receipt Generator",
  "Payment receipt",
  "Record completed payments, their method and transaction reference.",
  {
    prefix: "REC",
    to: "Received from",
    reference: "Transaction ID",
    method: true,
    total: "Payment received",
  },
);
add(
  "credit-note",
  "Credit Note",
  "Credit note",
  "Reference an original invoice and list positive amounts to credit back.",
  {
    prefix: "CN",
    reference: "Original invoice",
    notes: "Reason for credit",
    total: "Credit amount",
  },
);
section = "Orders & expenses";
add(
  "purchase-order",
  "Purchase Order Generator",
  "Purchase order",
  "Specify a supplier, requested delivery date and agreed prices.",
  {
    prefix: "PO",
    from: "Buyer",
    to: "Supplier",
    due: "Deliver by",
    notes: "Delivery address and terms",
    total: "Order total",
  },
);
add(
  "packing-slip",
  "Packing Slip",
  "Packing slip",
  "Print a shipment checklist with SKUs, quantities and delivery instructions. Prices are excluded.",
  {
    prefix: "PACK",
    from: "Ship from",
    to: "Ship to",
    reference: "Order number",
    packing: true,
    notes: "Delivery instructions",
  },
);
add(
  "expense-report",
  "Expense Report",
  "Expense report",
  "Record dated expenses by category and subtract any advance from the reimbursement.",
  {
    prefix: "EXP",
    from: "Employee",
    to: "Submitted to",
    expense: true,
    dated: true,
    total: "Expenses",
  },
);
section = "Planning";
add(
  "freelance-rate-calculator",
  "Freelance Rate Calculator",
  "Freelance rate",
  "Estimate your hourly and daily rates from annual earnings, overhead and billable time.",
  { calculator: true },
);
add(
  "income-tax-calculator",
  "Income Tax Calculator",
  "Income tax estimate",
  "India · FY 2025–26 (AY 2026–27). New regime for resident individuals with ordinary taxable income up to ₹50 lakh.",
  { calculator: true },
);
if (typeof module !== "undefined") module.exports = catalog;
