// Run from the repository root after npm ci --prefix snapshare.
// Lucide is a build input only. The site serves small, local SVG files.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {createRequire} = require("node:module");
const load = createRequire(path.resolve("SnapShare/package.json"));
const React = load("react");
const {renderToStaticMarkup} = load("react-dom/server");
const icons = load("lucide-react");
const read = file => fs.readFileSync(file, "utf8");
const projects = vm.runInNewContext(read("projects-data.js") + ";projectsData");
const out = "assets/actions";
fs.mkdirSync(out, {recursive:true});
fs.copyFileSync(path.join(path.dirname(load.resolve("lucide-react/package.json")), "LICENSE"), out+"/LICENSE.txt");

// Order specific operations before generic file types.
const rules = [
  [/^(fetch|axios|curl|httpie)-generator/, "Terminal"], [/user-agent/, "Globe"],
  [/css-aspect|screen-size/, "Monitor"], [/small-caps|upside-down|lorem-ipsum|prefix-suffix/, "Type"],
  [/number-to-words|amount-in-words/, "BookOpen"], [/random-name/, "Users"],
  [/trip-budget/, "Luggage"], [/recipe-scaler/, "CookingPot"], [/paint-estimator/, "PaintRoller"],
  [/tile-estimator|flooring-cost/, "Grid2X2"], [/page-reading-plan/, "BookOpen"],
  [/attendance-planner/, "CalendarCheck"], [/exam-target/, "GraduationCap"],
  [/round-robin/, "Trophy"], [/timecode|playback-duration/, "Film"],
  [/^(circle|ellipse|sector|annulus|sphere|chord|torus)-calculator/, "Circle"],
  [/triangle-calculator|pyramid-calculator|cone-calculator/, "Triangle"],
  [/^(cuboid|cylinder|capsule|frustum)-calculator/, "Box"],
  [/^(energy|electric|power|resistance|voltage|capacitance)/, "Zap"],
  [/^(angle|distance|rectangle|regular-polygon|rhombus|trapezoid|print-size)-/, "Ruler"],
  [/^(frequency|angular-speed|flow-rate|dynamic-viscosity)-/, "Waves"],
  [/^json-escape$/, "Quote"], [/^json-unescape$/, "TextQuote"], [/json-unflatten/, "Network"],
  [/json-schema/, "Workflow"], [/json-studio/, "PanelsTopLeft"], [/csv-missing/, "FileQuestion"],
  [/csv-delimiter/, "BetweenVerticalStart"], [/csv-to-tsv/, "ArrowRightLeft"], [/tsv-to-csv/, "Sheet"],
  [/yaml-json/, "Braces"], [/html-decode/, "FileOutput"], [/html-entities/, "Ampersand"],
  [/^add-days/, "CalendarPlus"], [/working-days/, "CalendarCheck"], [/week-number/, "CalendarRange"],
  [/^pace-/, "Footprints"], [/trim-whitespace/, "Scissors"], [/extra-spaces/, "Eraser"],
  [/whitespace-visualizer/, "Space"], [/line-numbers/, "ListOrdered"], [/sort-lines/, "ListFilter"],
  [/line-counter/, "ListChecks"], [/reading-time/, "BookOpen"], [/smart-quotes/, "Quote"],
  [/font-pairing/, "CaseSensitive"], [/text-shadow/, "Layers"], [/type-scale/, "Scaling"],
  [/audio-pitch/, "AudioLines"], [/audio-tempo/, "Gauge"], [/metronome/, "Timer"],
  [/normalize-audio/, "SlidersHorizontal"], [/audio-inspector/, "Search"], [/remove-silence/, "VolumeX"],
  [/video-converter/, "RefreshCw"], [/video-to-gif/, "GalleryHorizontal"], [/gif-frames/, "GalleryVertical"],
  [/screenshot-stitch-horizontal/, "Columns2"], [/screenshot-stitch-vertical/, "Rows2"],
  [/screen-recorder/, "ScreenShare"], [/green-screen/, "ScanFace"], [/remove-metadata/, "CameraOff"],
  [/invoice-generator/, "FilePenLine"], [/bill-generator/, "Receipt"], [/income-tax/, "Landmark"],
  [/^timer$/, "Hourglass"], [/pomodoro/, "AlarmClock"], [/countdown/, "TimerReset"],
  [/^url-encoder/, "Link2"], [/^url-decoder/, "Unlink2"], [/gitignore/, "FileX"],
  [/^contrast-/, "Contrast"], [/^diff-/, "Columns2"], [/gradient-generator$/, "Blend"],
  [/random-color/, "Shuffle"], [/colorize/, "Paintbrush"], [/image-palette/, "SwatchBook"],
  [/password-generator/, "LockKeyhole"], [/passphrase/, "MessageSquareLock"], [/decrypt-text/, "FileKey2"],
  [/pdf-to-text/, "LetterText"], [/pdf-version/, "History"], [/pdf-info/, "Info"],
  [/pdf-to-jpg/, "Image"], [/pdf-restrict/, "ShieldCheck"], [/ocr-pdf/, "ScanSearch"],
  [/folder-inspector/, "FolderSearch"], [/file-size-analyzer/, "ChartPie"], [/zip-browser/, "FolderOpen"],
  [/zip-create/, "PackagePlus"], [/regex-library/, "Library"], [/regex-tester/, "FlaskConical"],
  [/circle-crop/, "CircleDashed"], [/image-pixelate/, "Grid2X2"], [/extract-numbers/, "Hash"],
  [/percentage-change/, "TrendingUpDown"], [/discount/, "BadgePercent"], [/split-bill/, "Users"],
  [/tip-calculator/, "Coins"], [/unit-price/, "Tag"], [/gst-/, "IndianRupee"], [/vat-/, "ReceiptText"],
  [/profit-margin/, "ChartPie"], [/average|weighted/, "Scale"], [/commission/, "HandCoins"],
  [/invoice-hours/, "Clock4"], [/purchase-order/, "ShoppingCart"], [/quote-generator/, "Quote"],
  [/credit-note/, "CreditCard"], [/expense-report/, "ClipboardList"], [/invoice-generator/, "ReceiptText"],
  [/grid-calculator/, "Grid2X2"], [/exponent/, "Superscript"], [/fraction/, "Divide"],
  [/uppercase/, "CaseUpper"], [/lowercase/, "CaseLower"], [/title-case/, "CaseSensitive"],
  [/word-counter/, "WholeWord"], [/line-counter/, "ListOrdered"], [/character-counter/, "LetterText"],
  [/slug-generator/, "Link2"], [/url-parser/, "Link"], [/url-cleaner/, "Unlink"],
  [/json-to-csv|csv-formatter/, "Sheet"], [/json-path/, "Waypoints"], [/json-viewer/, "FileJson"],
  [/json-to-typescript/, "FileCode"], [/flatten/, "ListTree"], [/csv-chart/, "ChartBar"],
  [/csv-analyzer/, "ChartSpline"], [/sql-in/, "DatabaseZap"], [/regex-splitter/, "Scissors"],
  [/mock-json|mock-csv/, "FlaskConical"], [/base64-decode|hex-decoder/, "FileOutput"],
  [/color-picker|color-extractor/, "Pipette"], [/gradient/, "Blend"], [/color-blind/, "Eye"],
  [/image-pixelate|pixel-art/, "Grid3X3"], [/image-transform/, "Move"], [/batch-images/, "Images"],
  [/image-compare/, "SplitSquareHorizontal"], [/background-generator/, "Wallpaper"],
  [/invert-image/, "Contrast"], [/threshold|gamma/, "SunMedium"], [/film-grain/, "Aperture"],
  [/pdf-booklet/, "BookOpen"], [/pdf-margins/, "Frame"], [/pdf-size-analyzer/, "FileSearch"],
  [/pdf-fonts/, "Type"], [/pdf-structure/, "Network"], [/pdf-flatten/, "Layers"],
  [/pdf-header-footer/, "PanelTop"], [/pdf-screenshot/, "Monitor"], [/pdf-n-up/, "LayoutGrid"],
  [/audio-inspector|audio-waveform/, "AudioWaveform"], [/video-inspector/, "Video"],
  [/extract-audio/, "FileAudio"], [/video-frames/, "Clapperboard"], [/audio-converter/, "Repeat2"],
  [/audio-fade/, "Volume1"], [/frequency-sweep/, "Waves"], [/instagram-story/, "Smartphone"],
  [/youtube-banner/, "PanelTop"], [/linkedin-banner/, "Presentation"], [/thread-splitter/, "MessagesSquare"],
  [/encrypt-text|decrypt-text/, "FileLock2"], [/exif-remover/, "Eraser"], [/ssh-key/, "Terminal"],
  [/random-hex|morse-code|rot13/, "Binary"], [/batch-rename/, "FilePenLine"],
  [/background-generator|green-screen/, "Image"], [/clamp-|px-to-rem/, "Ruler"],
  [/mock-data/, "Database"], [/weighted-average|gcd-lcm|roman-numerals/, "Calculator"],
  [/pdf-change-password|pdf-restrict/, "LockKeyhole"],
  [/totp|pin-generator/, "Smartphone"], [/decrypt|unlock/, "LockOpen"], [/encrypt|protect/, "LockKeyhole"],
  [/passphrase|password|secret|key-|chmod/, "KeyRound"], [/jwt|shield/, "ShieldCheck"],
  [/redact/, "EyeOff"], [/hash|hashtag/, "Hash"], [/exif|metadata/, "Camera"],
  [/percentage|discount|interest|conversion-rate/, "Percent"], [/vat|tax|gst|receipt|tip/, "Receipt"],
  [/fuel/, "Fuel"], [/electricity/, "Zap"], [/bmi/, "HeartPulse"],
  [/mortgage/, "House"], [/savings|fd-calculator/, "PiggyBank"], [/loan|emi-/, "Landmark"],
  [/salary|income|expense|price|commission|cost|bill|credit/, "Wallet"],
  [/profit|roi|revenue|margin|inflation|cagr|sip-|roas|markup/, "TrendingUp"],
  [/ctr-|cpc-|cpm-/, "MousePointerClick"], [/sgpa/, "GraduationCap"],
  [/scientific|quadratic|exponent|logarithm/, "Sigma"], [/fraction|ratio|modulo|proportion/, "Divide"],
  [/timezone|world-clock/, "Globe"], [/timestamp|8601|time$|hours/, "Clock3"],
  [/timer|stopwatch/, "Timer"], [/date|day|week/, "CalendarDays"], [/dice|random-number/, "Dices"],
  [/random-picker|shuffle|random-string/, "Shuffle"], [/qr-/, "QrCode"],
  [/statistics|chart|deviation|percentile/, "ChartColumn"], [/invoice|quote|purchase/, "FilePenLine"],
  [/packing/, "Package"], [/calculator|rule-of-72/, "Calculator"],
  [/validate|validator|checker|verify/, "BadgeCheck"], [/diff|compare/, "Columns2"],
  [/duplicate|copy/, "Copy"], [/sort|reorder/, "ListOrdered"], [/delete|remov.*line/, "Trash2"],
  [/clean|trim-whitespace|extra-spaces|remove-/, "Eraser"], [/minif|compress|size-reducer|optim/, "Minimize2"],
  [/merge|join|combine|interleave/, "Merge"], [/split|trimmer|video-trim/, "Scissors"],
  [/git-branch/, "GitBranch"], [/commit/, "GitCommitHorizontal"], [/git/, "Terminal"],
  [/regex/, "Regex"], [/uuid|nanoid/, "Fingerprint"], [/sql/, "Database"],
  [/json|yaml/, "Braces"], [/csv|tsv|sheet|table/, "Table2"], [/binary|base64|hex-|base32|octal/, "Binary"],
  [/url|utm-|slug-/, "Link2"], [/email/, "Mail"], [/mention/, "AtSign"], [/phone-number/, "Phone"],
  [/html|xml|css-formatter|semver|query-string|ascii|code-point/, "CodeXml"],
  [/crop/, "Crop"], [/rotate/, "RotateCw"], [/flip/, "FlipHorizontal"], [/resize|resolution/, "Scaling"],
  [/signature|sign-pdf/, "Signature"], [/watermark/, "Stamp"], [/highlight/, "Highlighter"],
  [/annotate|edit-pdf/, "PencilLine"], [/scanner|scan-to|ocr/, "ScanText"], [/booklet/, "BookOpen"],
  [/attachments/, "Paperclip"], [/presentation/, "Presentation"], [/page-number|bates|line-numbers/, "ListOrdered"],
  [/pdf-images|pdf-to-jpg|jpg-to-pdf/, "FileImage"], [/reverse/, "ArrowLeftRight"],
  [/extract|inspect|analy|search|finder/, "Search"], [/viewer/, "Eye"], [/pdf|markdown/, "FileText"],
  [/folder/, "FolderOpen"], [/zip/, "FileArchive"], [/file|office/, "Files"],
  [/gradient|palette|color|duotone|gamma|posterize|solarize/, "Palette"], [/contrast|invert/, "Contrast"],
  [/grid|pixel|pattern|n-up/, "Grid3X3"], [/border|corners|radius/, "SquareRoundCorner"],
  [/phone-mockup/, "Smartphone"], [/laptop/, "Laptop"], [/browser|window/, "PanelsTopLeft"],
  [/screenshot|screen-recorder/, "Monitor"], [/icon|ico$/, "AppWindow"], [/sketch/, "Pencil"],
  [/instagram|webcam-photo/, "Camera"], [/caption|meme/, "Captions"], [/youtube|thumbnail/, "Youtube"],
  [/profile/, "CircleUserRound"], [/banner|header/, "PanelTop"], [/svg|blob|shape/, "PenTool"],
  [/photo|image|png|art-|grain|halftone|edge-/, "Image"], [/volume|normalize/, "Volume2"],
  [/mute|silence/, "VolumeX"], [/pitch|tempo|tone|metronome|beats/, "Music2"], [/speed/, "Gauge"],
  [/voice/, "Mic"], [/video|webcam|gif|frames/, "Film"], [/audio|noise|frequency|stereo|dtmf/, "AudioLines"],
  [/bold-/, "Bold"], [/italic-/, "Italic"], [/strike/, "Strikethrough"], [/counter/, "Tally5"],
  [/find-replace/, "Replace"], [/line|paragraph|space/, "AlignLeft"], [/case|letter|font|text|unicode|type-scale/, "Type"],
  [/convert/, "RefreshCw"], [/design|shadow|morphism|texture|brutalism|button/, "Layers"],
];
// Pick materials by subject, independently of the catalogue order.
const inks = [
  [/currency|money|coin|bank|wallet|savings|loan|profit|salary|tax|gst|vat|receipt/i, ["#55d6a1","#ffd666","#008569"]],
  [/pdf|heart|timer|stopwatch|calendar|date|youtube|discount|video/i, ["#ff8879","#ffce61","#d74048"]],
  [/image|photo|camera|palette|pixel|gradient|color|brush/i, ["#92deff","#ffac36","#0879c3"]],
  [/key|password|shield|lock|tag|price|dice|star/i, ["#ffcb49","#83d7ee","#be5606"]],
  [/text|case|font|quote|type|letter|line|pen|pencil/i, ["#afa2ff","#ff9fc7","#7344d0"]],
  [/csv|excel|table|column|sheet|graph|chart/i, ["#76dfbf","#ffe073","#008168"]],
  [/audio|volume|music|mic|headphone|wave/i, ["#f9a1c6","#ad98ff","#bb3179"]],
  [/file|folder|archive|doc|paper|zip/i, ["#ffe28c","#80c8ff","#b75d12"]],
];
// Show a concrete output sample for tools whose primary distinction is typography.
const samples = {
  "camel-case":"aB", "snake-case":"a_b", "kebab-case":"a-b", "dot-case":"a.b",
  "constant-case":"A_B", "pascal-case":"AbC", "path-case":"a/b", "sentence-case":"Ab.",
  "roman-numerals":"XIV", "factorial-calculator":"n!", "gcd-lcm":"GCD",
  "logarithm-calculator":"log", "quadratic-solver":"x²", "modulo-calculator":"mod",
  "aspect-ratio":"16:9", "fraction-calculator":"½", "golden-ratio":"φ",
  "base32-encoder":"32", "base64":"64", "binary-converter":"01", "hex-encoder":"0x",
  "morse-code":"· –", "octal-converter":"0o", "rot13":"13", "unicode-converter":"U+",
  "dpi-calculator":"DPI", "rule-of-72":"72", "roi-calculator":"ROI", "sip-calculator":"SIP",
  "cpc-calculator":"CPC", "ctr-calculator":"CTR", "cpm-calculator":"CPM"
};
function paint(body, name, id) {
  const subject = id+" "+name;
  const [base,accent,edge] = inks.find(([pattern])=>pattern.test(subject))?.[1] || ["#83baff","#56d9ce","#265cce"];
  const outline = "#193653";
  if (samples[id]) {
    const sample = samples[id];
    const size = sample.length > 3 ? 9 : sample.length === 3 ? 11 : 15;
    return '<path d="M2 18L22 15" stroke="'+base+'" stroke-width="7" stroke-linecap="round"/><text x="12" y="16" text-anchor="middle" font-size="'+size+'" font-family="Arial,sans-serif" font-weight="900" fill="'+outline+'">'+sample+'</text>';
  }
  let n=0;
  const filled = body.replace(/<(path|polygon|circle|ellipse|rect|line|polyline) ([^>]+)>/g, (_,tag,attrs)=>{
    attrs = attrs.replace(/\s+(?:fill|stroke)="[^"]*"/g, "");
    const closed = !["path","line","polyline"].includes(tag) || /[zZ]"/.test(attrs);
    const fill = closed ? ([base,accent,"#fff9e8"][n++%3]) : "none";
    const stroke = closed || n ? outline : edge;
    return "<"+tag+" "+attrs+' fill="'+fill+'" stroke="'+stroke+'">';
  });
  const format = id.match(/^(json|csv|yaml|html|xml|css|pdf|svg|sql|gif|zip)-/i)?.[1];
  if (format) {
    const color = {json:"#7040c5",csv:"#00755a",pdf:"#cb3245",html:"#af4406",svg:"#88499a"}[format] || edge;
    return '<g transform="scale(.85)">'+filled+'</g><rect x="6" y="15" width="19" height="10" rx="2" fill="'+color+'" stroke="white" stroke-width=".8"/><text x="15.5" y="22.3" text-anchor="middle" font-size="6.4" font-family="Arial,sans-serif" font-weight="bold" fill="white">'+format.toUpperCase()+'</text>';
  }
  if (n) return filled;
  // Open strokes like brackets or sound waves need a contrasting accent.
  return '<path d="M2 9Q6 1 17 3T21 17Q11 25 4 19T2 9Z" fill="'+base+'" opacity=".48"/>'+filled;
}
const fallback = [];
function generate(id) {
  const name = rules.find(([pattern])=>pattern.test(id))?.[1] || "Wrench";
  if(name==="Wrench") fallback.push(id);
  if(!icons[name]) throw Error(name);
  const glyph = renderToStaticMarkup(React.createElement(icons[name],{size:24,color:"#fff",strokeWidth:2}));
  const body = glyph.slice(glyph.indexOf(">")+1,-6);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 28 28"><g stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+paint(body,name,id)+'</g></svg>\n';
  fs.writeFileSync(out+"/"+id+".svg",svg);
}
function favicon(file, asset) {
  if (!fs.existsSync(file)) throw Error(file);
  const html = read(file);
  const href = path.relative(path.dirname(file),asset).replaceAll("\\","/");
  const tag = '<link rel="icon" type="image/svg+xml" href="'+href+'">';
  const pattern = /<link\b[^>]*\brel=["'](?:shortcut )?icon["'][^>]*>/gi;
  const updated = html.match(pattern) ? html.replace(pattern,tag) : html.replace("</head>",tag+"</head>");
  if(updated!==html) fs.writeFileSync(file,updated);
}
favicon("image-tools/index.html","assets/tools/image-studio.svg");
// These deployments publish only their own directory.
for (const [root, name] of [["snapshare","snapshare"],["global-chatbot/public","global-chat"]]) {
  const asset = root + "/tool-icon.svg";
  fs.copyFileSync("assets/tools/"+name+".svg", asset);
  favicon(root+"/index.html",asset);
}
for(const p of projects) {
  if(!p.demo?.startsWith("/") || p.id==="android-apps") continue;
  const root = p.demo.slice(1);
  if(p.id!=="snapshare" && p.logo && fs.existsSync(p.logo)) favicon(root+"index.html",p.logo);
  for(const key of Object.keys(p.actions||{})){
    const slug = key.toLowerCase();
    generate(slug);
    if(p.id !== "text-tools" && (!p.paths || p.paths[key].startsWith(key+"/"))) favicon(root+(p.paths?.[key]||key+".html"),out+"/"+slug+".svg");
  }
}
console.log("Review generic symbols:",fallback);
