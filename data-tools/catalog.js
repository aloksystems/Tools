"use strict";
const catalog = [];
let section = "CSV";
function add(
  id,
  name,
  description,
  fields = {},
  accept = "",
  multiple = false,
) {
  catalog.push({ id, name, description, fields, section, accept, multiple });
}
const sort = {
  Column: "Sales",
  Contains: "",
  Order: ["Ascending", "Descending", "Original"],
};
add(
  "csv-merge-columns",
  "Column Merger",
  "Combine named columns in order and append a new column.",
  { Columns: "Region, City", Separator: " / ", "New column": "Location" },
);
add(
  "csv-split-column",
  "Column Splitter",
  "Break one column into separate fields at each separator. The source column is retained.",
  { Column: "Product", Separator: "-" },
);
add(
  "csv-chart",
  "CSV Charts",
  "Compare up to 100 rows as a bar or line chart and save a PNG.",
  {
    "Label column": "City",
    "Value column": "Sales",
    Chart: ["Bar", "Line"],
    Color: "#28766b",
  },
);
add(
  "csv-studio",
  "CSV Studio",
  "Edit CSV, filter and sort records, then download the result as CSV, TSV or JSON.",
  {
    ...sort,
    Order: ["Original", "Ascending", "Descending"],
    Format: ["CSV", "TSV", "JSON"],
  },
);
add(
  "csv-sort-filter",
  "Sort and Filter Data",
  "Filter by a case-insensitive substring and sort by a named column. Leave Contains blank for all rows.",
  sort,
);
add(
  "csv-missing",
  "Missing Value Analyzer",
  "Find blank cells and optional missing-value markers by column.",
  { "Markers (comma-separated)": "NA, N/A, null" },
);
section = "JSON";
add(
  "json-viewer",
  "JSON Viewer",
  "Explore nested objects and arrays in a collapsible tree and export formatted JSON.",
);
add(
  "json-studio",
  "JSON Studio",
  "Edit and validate JSON, change indentation and sort keys at every level.",
  { Indent: ["2", "4", "Compact"], Keys: ["Original", "Alphabetical"] },
);
add(
  "json-schema",
  "JSON Schema Generator",
  "Infer a draft 2020-12 schema from a sample. Review required fields before using it.",
  { Properties: ["Require observed keys", "Optional"] },
);
section = "Statistics";
add(
  "statistics-calculator",
  "Statistics Calculator",
  "Calculate the mean, median, modes, quartiles, range and population deviation.",
);
add(
  "standard-deviation",
  "Standard Deviation Calculator",
  "Compute variance and standard deviation for a sample or a population.",
  { Dataset: ["Sample", "Population"] },
);
add(
  "percentile-calculator",
  "Percentile Calculator",
  "Find a percentile by linear interpolation between sorted values at index (n − 1) × p / 100.",
  { Percentile: [90, 0, 100, "any"] },
);
section = "File analysis";
add(
  "file-inspector",
  "File Inspector",
  "Review names, sizes, browser media types, last modified times and initial bytes.",
  {},
  "",
  true,
);
add(
  "file-type-detector",
  "File Type Detector",
  "Compare common file signatures with reported file types. Results are estimates.",
  {},
  "",
  true,
);
add(
  "file-size-analyzer",
  "File Size Analyzer",
  "Rank files by size and see the percentage of storage each uses.",
  {},
  "",
  true,
);
add(
  "folder-inspector",
  "Folder Overview",
  "Choose a folder to summarize files, sizes and extensions including subfolders.",
  {},
  "",
  true,
);
add(
  "file-compare",
  "File Compare",
  "Compare exactly two files byte by byte and locate the first differing offset.",
  {},
  "",
  true,
);
add(
  "duplicate-files",
  "Duplicate File Finder",
  "Group exact duplicates by size and byte content without removing files.",
  {},
  "",
  true,
);
add(
  "hex-viewer",
  "Hex Viewer",
  "Inspect binary data with byte offsets, hex and ASCII. Change the offset to navigate.",
  {
    "Start byte": [0, 0, 9007199254740991, 1],
    "Bytes per page": ["256", "512", "1024", "4096"],
  },
);
add(
  "office-viewer",
  "Office Viewer",
  "Read text from DOCX and PPTX or preview XLSX cell values. Formatting, embedded media and macros are omitted.",
  {},
  ".docx,.xlsx,.pptx",
);
section = "Archives & batch";
add(
  "zip-create",
  "ZIP Creator",
  "Bundle selected files into a ZIP with unique names.",
  { Compression: ["Standard", "Store only"] },
  "",
  true,
);
add(
  "zip-browser",
  "Archive Browser",
  "List ZIP contents and sizes without expanding the files. Download a CSV inventory.",
  {},
  ".zip",
);
add(
  "zip-tool",
  "ZIP Extractor",
  "Extract individual files from an unencrypted ZIP and save the selected entries.",
  {},
  ".zip",
);
add(
  "batch-rename",
  "Batch Rename",
  "Number copies in selection order, keep their extensions and download a ZIP.",
  {
    Prefix: "file-",
    "Start at": [1, 0, 999999, 1],
    Digits: [3, 1, 10, 1],
    Suffix: "",
  },
  "",
  true,
);
add(
  "batch-images",
  "Batch Image Processor",
  "Fit images within a bounding box, rotate and convert them to a ZIP. Smaller images keep their resolution.",
  {
    "Max width": [1600, 1, 6000, 1],
    "Max height": [1200, 1, 6000, 1],
    Rotation: ["0", "90", "180", "270"],
    Format: ["PNG", "JPEG", "WebP"],
    "Quality (%)": [90, 1, 100, 1],
  },
  "image/png,image/jpeg,image/webp",
  true,
);
if (typeof module !== "undefined") module.exports = catalog;
