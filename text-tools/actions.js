"use strict";
const textGroups = {
  Analyze: "text-analyzer word-counter character-counter sentence-counter paragraph-counter line-counter reading-time duplicate-word-finder repeated-phrase-finder",
  Clean: "text-cleaner trim-whitespace remove-extra-spaces remove-empty-lines remove-duplicate-lines find-replace whitespace-visualizer smart-quotes strip-html-tags",
  Case: "case-converter lowercase uppercase title-case sentence-case camel-case pascal-case snake-case constant-case kebab-case dot-case path-case slug-generator",
  Lines: "sort-lines reverse-lines shuffle-lines line-numbers",
  Extract: "extract-emails extract-urls extract-numbers extract-hashtags extract-mentions extract-phone-numbers",
  Style: "bold-text-generator italic-text-generator bubble-text strikethrough-text fancy-to-plain-text fancy-text-generator"
};
const actionIds = Object.values(textGroups).join(" ").split(" ");
const actionName = id => id.replaceAll("-", " ").replace(/\b[a-z]/g, c => c.toUpperCase())
  .replace("Urls","URLs").replace("Html","HTML").replace("Find Replace","Find & Replace");

function transformText(id, s, options = {}) {
  if (!s) return "";
  const lines = s.split("\n");
  const lower = s.toLowerCase();
  const capitalize = w => w.replace(/^\p{L}/u, c => c.toUpperCase());
  const tokens = () => s.replace(/([\p{Ll}\d])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2").toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu) || [];
  const split = (type, text) => typeof Intl.Segmenter === "function"
    ? Array.from(new Intl.Segmenter(undefined,{granularity:type}).segment(text), item => item.segment)
    : type === "grapheme" ? Array.from(text) : text.split(/(?<=[.!?।])\s+/u);
  if (textGroups.Analyze.split(" ").includes(id)) {
    const words = lower.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’][\p{L}\p{N}\p{M}]+)*/gu) || [];
    if (id.endsWith("finder")) {
      const n = id.startsWith("duplicate") ? 1 : Number(options.width || 2);
      const counts = new Map();
      for (let i=0; i<=words.length-n; i++) {
        const key = words.slice(i,i+n).join(" ");
        counts.set(key, (counts.get(key)||0)+1);
      }
      return [...counts].filter(([,v])=>v>1).sort((a,b)=>b[1]-a[1])
        .map(([k,v])=>v+" × "+k).join("\n");
    }
    const count = (n,unit) => n+" "+unit+(n===1?"":"s");
    const metrics = {
      "word-counter": () => count(words.length,"word"),
      "character-counter": () => count(split("grapheme",s).length,"character")+"\n"+split("grapheme",s.replace(/\s/g,"")).length+" without whitespace",
      "sentence-counter": () => count(split("sentence",s).filter(t=>t.trim()).length,"sentence"),
      "paragraph-counter": () => count(s.split(/\n[ \t]*\n/).filter(t=>t.trim()).length,"paragraph"),
      "line-counter": () => count(lines.length,"line"),
      "reading-time": () => Math.ceil(words.length*60/Number(options.speed||200))+" seconds at "+(options.speed||200)+" words/min"
    };
    return metrics[id] ? metrics[id]() : Object.values(metrics).map(f=>f()).join("\n");
  }
  const patterns = {
    "extract-emails": /[\w.+%-]+@[\w.-]+\.[a-z]{2,}/gi,
    "extract-urls": /(?:https?:\/\/|www\.)[^\s<>"']+/gi,
    "extract-numbers": /[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?/g,
    "extract-hashtags": /(?<![\p{L}\p{N}_])#[\p{L}\p{N}\p{M}_]+/gu,
    "extract-mentions": /(?<![\w.])@[\p{L}\p{N}\p{M}_]+/gu,
    "extract-phone-numbers": /\+?\(?\d(?:[ ().-]*\d){6,14}/g
  };
  if(patterns[id]) return (s.match(patterns[id])||[]).map(x=>x.replace(/[.,;!?]+$/,"")).join("\n");
  const styles = {"bold-text-generator":[0x1d400,0x1d41a], "italic-text-generator":[0x1d434,0x1d44e],
    "bubble-text":[0x24b6,0x24d0],"fancy-text-generator":[0x1d670,0x1d68a]};
  if(styles[id]) return s.replace(/[a-z]/gi,c=> c==="h" && id==="italic-text-generator" ? "ℎ" :
    String.fromCodePoint(styles[id][Number(c>="a")]+c.toUpperCase().charCodeAt(0)-65));
  switch(id) {
    case "case-converter": return transformText(options.mode||"title-case",s);
    case "lowercase": return lower;
    case "uppercase": return s.toUpperCase();
    case "title-case": return lower.replace(/(^|[\s-])\p{L}/gu,c=>c.toUpperCase());
    case "sentence-case": return split("sentence",lower).map(t=>t.replace(/\p{L}/u,c=>c.toUpperCase())).join("");
    case "camel-case": return tokens().map((w,i)=>i?capitalize(w):w).join("");
    case "pascal-case": return tokens().map(capitalize).join("");
    case "constant-case": return tokens().join("_").toUpperCase();
    case "snake-case": return tokens().join("_");
    case "dot-case": return tokens().join(".");
    case "path-case": return tokens().join("/");
    case "kebab-case": case "slug-generator": return tokens().join("-");
    case "text-cleaner": return s.replace(/[\u200b\ufeff]/g,"").replace(/[ \t\u00a0]+/g," ").replace(/^ +| +$/gm,"").replace(/\n{3,}/g,"\n\n").trim();
    case "trim-whitespace": return lines.map(t=>t.trim()).join("\n").trim();
    case "remove-extra-spaces": return s.replace(/[ \t]+/g," ");
    case "remove-empty-lines": return lines.filter(t=>t.trim()).join("\n");
    case "remove-duplicate-lines": return [...new Set(lines)].join("\n");
    case "find-replace": return options.find ? s.split(options.find).join(options.replace||"") : s;
    case "whitespace-visualizer": return s.replaceAll(" ","·").replaceAll("\t","→").replaceAll("\n","↵\n");
    case "smart-quotes": return s.replace(/(^|[\s(])"/g,"$1“").replaceAll('"',"”").replace(/(^|[\s(])'/g,"$1‘").replaceAll("'","’");
    case "strip-html-tags": {
      const template=document.createElement("template");
      template.innerHTML=s;
      template.content.querySelectorAll("script,style").forEach(el=>el.remove());
      template.content.querySelectorAll("br,p,div,li,h1,h2,h3,tr").forEach(el=>el.after("\n"));
      return template.content.textContent.trim();
    }
    case "sort-lines": return lines.sort(new Intl.Collator(undefined,{numeric:true}).compare).join("\n");
    case "reverse-lines": return lines.reverse().join("\n");
    case "line-numbers": return lines.map((t,i)=>(i+1)+". "+t).join("\n");
    case "shuffle-lines":
      for(let i=lines.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [lines[i],lines[j]]=[lines[j],lines[i]];
      }
      return lines.join("\n");
    case "strikethrough-text": return split("grapheme",s).map(c=>c.trim()?c+"\u0336":c).join("");
    case "fancy-to-plain-text": return s.normalize("NFKC").replaceAll("\u0336","");
    default: throw Error("Unknown text action");
  }
}
