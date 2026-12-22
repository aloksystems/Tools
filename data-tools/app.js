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
  const tool = catalog.find((t) => t.id === id),
    kind = tool.section;
  const data = ["CSV", "JSON", "Statistics"].includes(kind);
  const el = (parent, tag, text) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  };
  const form = $("inputs"),
    result = $("result"),
    message = $("message"),
    save = $("save"),
    pages = $("pages");
  const upload = el(
    $("upload"),
    "label",
    data
      ? "Open a file (optional)"
      : id === "folder-inspector"
        ? "Choose folder"
        : tool.multiple
          ? "Choose files"
          : "Choose file",
  );
  const picker = el(upload, "input");
  picker.type = "file";
  picker.multiple = tool.multiple;
  picker.accept =
    tool.accept ||
    (data
      ? kind === "CSV"
        ? ".csv,.txt"
        : kind === "JSON"
          ? ".json,.txt"
          : ".txt,.csv"
      : "");
  if (id === "folder-inspector") picker.webkitdirectory = true;
  const samples = {
    CSV: "Region,City,Product,Sales\nWest,Mumbai,Book-Blue,125\nSouth,Chennai,Pen-Red,92\nWest,Pune,Pen-Black,165\nNorth,Delhi,Book-Green,108",
    JSON: '{\n  "team": "ElseAI",\n  "items": [\n    {"name": "Charts", "active": true},\n    {"name": "Tables", "active": false}\n  ]\n}',
    Statistics: "8, 10, 12, 12, 15, 19, 22, 30",
  };
  let source,
    revision = 0;
  if (data) {
    source = el(
      el(
        $("fields"),
        "label",
        kind === "Statistics" ? "Numbers" : kind + " input",
      ),
      "textarea",
    );
    source.defaultValue = samples[kind];
    source.spellcheck = false;
    source.required = true;
    source.id = "source";
  }
  const controls = {};
  for (const [name, value] of Object.entries(tool.fields)) {
    const label = el($("fields"), "label", name);
    const select = Array.isArray(value) && typeof value[0] === "string";
    const f = el(label, select ? "select" : "input");
    controls[name] = f;
    if (select) for (const v of value) f.add(new Option(v, v));
    else if (Array.isArray(value)) {
      f.type = "number";
      f.min = value[1];
      f.max = value[2];
      f.step = value[3];
      f.defaultValue = value[0];
      f.required = true;
    } else {
      f.type = name === "Color" ? "color" : "text";
      f.defaultValue = value;
      if (
        kind === "CSV" &&
        name.toLowerCase().includes("column") &&
        name !== "New column"
      ) {
        f.setAttribute("list", "column-options");
      }
    }
  }
  const options = el(form, "datalist");
  options.id = "column-options";
  function columns(reset) {
    if (kind !== "CSV") return;
    const [h, row] = Papa.parse(source.value, {
      delimiter: ",",
      preview: 2,
      skipEmptyLines: true,
    }).data;
    options.replaceChildren();
    if (!h) return;
    for (const name of h) options.append(new Option(name, name));
    if (reset) {
      const numeric = h.find(
        (v, i) => row?.[i]?.trim() && Number.isFinite(+row[i]),
      );
      for (const [name, f] of Object.entries(controls)) {
        if (name === "Columns") f.value = h.slice(0, 2).join(", ");
        if (name === "Column" || name === "Label column")
          f.value = h.includes(f.defaultValue) ? f.defaultValue : h[0];
        if (name === "Value column")
          f.value = h.includes(f.defaultValue)
            ? f.defaultValue
            : numeric || h[1] || h[0];
      }
    }
  }
  function clear() {
    revision++;
    result.replaceChildren();
    pages.replaceChildren();
    message.textContent = "";
    save.hidden = true;
    save.onclick = null;
  }
  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  function table(rows, extract, container = result) {
    const [h, ...body] = rows;
    let page = 0;
    function draw() {
      container.replaceChildren();
      pages.replaceChildren();
      const t = el(container, "table"),
        head = el(el(t, "thead"), "tr");
      const headings = extract ? ["Save", ...h] : h;
      for (const title of headings.slice(0, 60)) el(head, "th", title);
      const tbody = el(t, "tbody");
      for (const row of body.slice(page * 50, page * 50 + 50)) {
        const tr = el(tbody, "tr");
        if (extract) {
          const button = el(el(tr, "td"), "button", "Extract");
          button.onclick = () => {
            try {
              download(
                extract(row[0]),
                uniqueName(row[0].split(/[\\/]/).pop(), new Set()),
              );
            } catch (e) {
              message.textContent = e.message;
            }
          };
        }
        for (const value of row.slice(0, extract ? 59 : 60))
          el(tr, "td", value);
      }
      if (body.length > 50) {
        const back = el(pages, "button", "Previous");
        back.disabled = !page;
        back.onclick = () => {
          page--;
          draw();
        };
        el(pages, "span", page + 1 + " / " + Math.ceil(body.length / 50));
        const forward = el(pages, "button", "Next");
        forward.disabled = (page + 1) * 50 >= body.length;
        forward.onclick = () => {
          page++;
          draw();
        };
      }
      if (headings.length > 60)
        el(
          pages,
          "small",
          "Preview limited to 60 columns. Download for all columns.",
        );
    }
    draw();
  }
  function tree(parent, key, value, level = 0) {
    if (value === null || typeof value !== "object") {
      el(parent, "div", key + " · " + JSON.stringify(value));
      return;
    }
    const details = el(parent, "details"),
      keys = Object.keys(value);
    el(
      details,
      "summary",
      key +
        " · " +
        (Array.isArray(value) ? "array" : "object") +
        " (" +
        keys.length +
        ")",
    );
    let end = 0;
    function expand() {
      const limit = Math.min(keys.length, end + 100);
      while (end < limit) {
        const k = keys[end++];
        tree(details, k, value[k], level + 1);
      }
      if (end < keys.length) {
        const btn = el(details, "button", "Show more");
        btn.onclick = () => {
          btn.remove();
          expand();
        };
      }
    }
    details.ontoggle = () => {
      if (details.open && !end) expand();
    };
    if (level === 0) {
      expand();
      details.open = true;
    }
  }
  function chart(rows, p) {
    const c = el(result, "canvas"),
      g = c.getContext("2d");
    const [header, ...body] = rows,
      values = body.map((r) => r[1]);
    const min = Math.min(0, ...values),
      max = Math.max(0, ...values);
    c.width = 1200;
    c.height = 720;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 1200, 720);
    g.fillStyle = "#1b293f";
    g.font = "bold 32px system-ui";
    g.fillText(header[1] + " by " + header[0], 42, 54, 1100);
    const y = (n) => 580 - (490 * (n - min)) / (max - min || 1),
      step = 1020 / body.length;
    g.textAlign = "right";
    g.font = "19px system-ui";
    for (let i = 0; i <= 5; i++) {
      const n = min + ((max - min || 1) * i) / 5;
      g.fillStyle = "#536078";
      g.fillText(String(+n.toPrecision(5)), 117, y(n) + 6, 108);
      g.fillStyle = n === 0 ? "#526578" : "#dde4eb";
      g.fillRect(130, y(n), 1020, 2);
    }
    g.fillStyle = g.strokeStyle = p.Color;
    g.lineWidth = 5;
    g.beginPath();
    body.forEach(([label, v], i) => {
      const x = 130 + (i + 0.5) * step;
      if (p.Chart === "Bar")
        g.fillRect(x - step * 0.34, y(v), step * 0.68, y(0) - y(v));
      else {
        if (i) g.lineTo(x, y(v));
        else g.moveTo(x, y(v));
        g.fillRect(x - 5, y(v) - 5, 10, 10);
      }
      if (i % Math.ceil(body.length / 15) === 0) {
        g.save();
        g.fillStyle = "#263750";
        g.translate(x, 610);
        g.rotate(-0.68);
        g.fillText(label, 0, 0, 120);
        g.restore();
      }
    });
    if (p.Chart === "Line") g.stroke();
    c.setAttribute("aria-label", header[1] + " by " + header[0]);
    c.setAttribute("role", "img");
    return c;
  }
  async function run() {
    clear();
    const token = revision;
    const p = Object.fromEntries(
      Object.entries(controls).map(([k, f]) => [
        k,
        f.type === "number" ? f.valueAsNumber : f.value,
      ]),
    );
    try {
      let out = {},
        summary = "";
      if (data)
        requireData(
          source.value.length <= 5000000,
          "Use up to five million characters.",
        );
      if (kind === "CSV") out.rows = csvOperation(id, source.value, p);
      else if (kind === "Statistics")
        out.rows = statistics(id, source.value, p);
      else if (kind === "JSON") {
        const obj = jsonOperation(id, source.value, p);
        out.text = JSON.stringify(
          obj,
          null,
          p.Indent === "Compact" ? 0 : Number(p.Indent || 2),
        );
        out.ext = "json";
        if (id === "json-viewer") tree(result, "Root", obj);
        else el(result, "pre", out.text);
      } else {
        message.textContent = "Reading files locally…";
        out = await fileOperation(id, [...picker.files], p, (i, n) => {
          if (token === revision)
            message.textContent = "Processing " + i + " of " + n;
        });
        if (token !== revision) return;
        if (out.text) el(result, "pre", out.text);
      }
      if (out.rows) {
        summary = out.summary || out.rows.length - 1 + " rows";
        if (id === "csv-chart") {
          const canvas = chart(out.rows, p);
          const zoom = el(result, "button", "Enlarge chart");
          const viewport = document.createElement("div");
          viewport.className = "chart-frame";
          result.prepend(zoom, viewport);
          viewport.append(canvas);
          zoom.onclick = () => {
            const expanded = canvas.classList.toggle("enlarged");
            zoom.textContent = expanded ? "Fit chart" : "Enlarge chart";
            zoom.setAttribute("aria-pressed", String(expanded));
          };
          table(out.rows, null, el(result, "div"));
          out.ext = "png";
          out.blob = await new Promise((resolve) =>
            canvas.toBlob(resolve, "image/png"),
          );
          requireData(out.blob, "Unable to render chart.");
        } else table(out.rows, out.extract);
        if (!out.blob) {
          if (p.Format === "JSON") {
            out.ext = "json";
            out.text = JSON.stringify(
              out.rows
                .slice(1)
                .map((r) =>
                  Object.fromEntries(out.rows[0].map((k, i) => [k, r[i]])),
                ),
              null,
              2,
            );
          } else {
            out.ext = p.Format === "TSV" ? "tsv" : "csv";
            out.text = Papa.unparse(out.rows, {
              delimiter: out.ext === "tsv" ? "\t" : ",",
              escapeFormulae: !data,
            });
          }
        }
      }
      if (token !== revision) return;
      const ext = out.ext || "txt",
        blob =
          out.blob ||
          new Blob([out.text], {
            type:
              {
                csv: "text/csv",
                tsv: "text/tab-separated-values",
                json: "application/json",
              }[ext] || "text/plain",
          });
      message.textContent = summary || "Ready to download.";
      save.hidden = false;
      save.textContent = out.extract
        ? "Save inventory"
        : "Download " + ext.toUpperCase();
      save.onclick = () => download(blob, id + "." + ext);
    } catch (e) {
      if (token === revision) {
        clear();
        message.textContent = e.message;
      }
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    run();
  };
  form.oninput = (e) => {
    if (e.target !== picker) {
      clear();
      if (e.target === source) columns(false);
    }
  };
  form.onreset = () => {
    clear();
    setTimeout(() => {
      if (data) {
        columns(false);
        run();
      } else message.textContent = "Choose local files to begin.";
    }, 0);
  };
  picker.onchange = async () => {
    clear();
    const token = revision;
    const files = [...picker.files];
    if (!files.length) return;
    try {
      if (data) {
        requireData(files[0].size <= 5000000, "Select a file up to 5 MB.");
        const value = await files[0].text();
        if (token !== revision) return;
        source.value = value;
        columns(true);
      } else if (["batch-rename", "batch-images", "zip-create"].includes(id)) {
        message.textContent =
          files.length + " files selected. Adjust settings and press Run.";
        table([
          ["File", "Size"],
          ...files.map((f) => [f.name, sizeLabel(f.size)]),
        ]);
        return;
      }
      if (form.reportValidity()) run();
    } catch (e) {
      message.textContent = e.message;
    }
  };
  if (data) {
    columns(false);
    run();
  } else message.textContent = "Choose local files to begin.";
})();
