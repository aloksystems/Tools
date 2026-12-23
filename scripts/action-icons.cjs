// Run from the repository root after npm ci --prefix snapshare.
// Lucide is a build input only. The site serves small, local SVG files.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {createRequire} = require("node:module");
const load = createRequire(path.resolve("snapshare/package.json"));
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
  [/fuel/, "Fuel"], [/electricity/, "Zap"], [/bmi/, "HeartPulse"], [/pace/, "Footprints"],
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
const colors = ["#2455bd","#6841bb","#087966","#ad3862","#a34b11","#176b94"];
const fallback = [];
function generate(id, index) {
  const name = rules.find(([pattern])=>pattern.test(id))?.[1] || "Wrench";
  if(name==="Wrench") fallback.push(id);
  if(!icons[name]) throw Error(name);
  const glyph = renderToStaticMarkup(React.createElement(icons[name],{size:24,color:"#fff",strokeWidth:2}));
  const body = glyph.slice(glyph.indexOf(">")+1,-6);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="'+colors[index%colors.length]+'"/><g transform="translate(4 4)" stroke="white" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">'+body+'</g></svg>\n';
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
  for(const [i,key] of Object.keys(p.actions||{}).entries()){
    const slug = key.toLowerCase();
    generate(slug,i);
    if(p.id !== "text-tools" && (!p.paths || p.paths[key].startsWith(key+"/"))) favicon(root+(p.paths?.[key]||key+".html"),out+"/"+slug+".svg");
  }
}
console.log("Review generic symbols:",fallback);
