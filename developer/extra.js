"use strict";
(function () {
  section = "Web development";
  const request = {URL:"https://example.com/items", Method:["GET","HEAD","POST"]};
  const quote = s => JSON.stringify(s);
  function http(s) {
    const url = new URL(s);
    ensure(["https:","http:"].includes(url.protocol) && !url.username && !url.password,"Use an HTTP URL without credentials.");
    return url.href;
  }
  const shell = s => "'"+http(s).replaceAll("'","'\\''")+"'";
  add("fetch-generator","Fetch Code Generator","Build a JavaScript fetch snippet without sending any request.",request,
    (u,m)=>"const response = await fetch("+quote(http(u))+", { method: "+quote(m)+" });");
  add("axios-generator","Axios Code Generator","Create an Axios call for a URL and HTTP method. No requests are sent.",request,
    (u,m)=>"const response = await axios("+pretty({url:http(u),method:m})+");");
  add("curl-generator","cURL Generator","Create a quoted POSIX shell command for an HTTP URL.",request,
    (u,m)=>"curl --globoff "+(m==="HEAD"?"--head":"--request "+m)+" --url "+shell(u));
  add("httpie-generator","HTTPie Command Generator","Build a POSIX command for HTTPie with a safely quoted URL.",request,
    (u,m)=>"http --ignore-stdin "+m+" "+shell(u));
  add("user-agent","User Agent Inspector","Read platform and browser tokens from a pasted user agent. Tokens may be spoofed.",{"User agent":globalThis.navigator?.userAgent || "Mozilla/5.0 (X11; Linux x86_64) Firefox/120.0"},
    s=>pretty({platform:s.match(/\(([^)]*)\)/)?.[1]||"Unknown",products:s.match(/[\w.-]+\/[\d.]+/g)||[]}));
  add("browser-info","Browser Information","View browser-reported display and language settings locally.",{Details:["Display","Locale"]},
    mode=>pretty(mode==="Display"?{width:globalThis.innerWidth,height:globalThis.innerHeight,pixelRatio:globalThis.devicePixelRatio}:{language:globalThis.navigator?.language,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone}));
  add("ip-converter","IPv4 Address Converter","Convert dotted IPv4 to binary, hexadecimal and a decimal integer.",{IPv4:"192.0.2.1"},s=>{
    const a=s.trim().split(".");
    ensure(a.length===4&&a.every(x=>/^(0|[1-9]\d{0,2})$/.test(x)&&+x<256),"Enter four decimal octets from 0 to 255.");
    return pretty({binary:a.map(x=>(+x).toString(2).padStart(8,"0")).join("."),hex:a.map(x=>(+x).toString(16).padStart(2,"0")).join(""),decimal:a.reduce((v,x)=>256*v+Number(x),0)});
  });
  add("text-checksum","Text Checksum","Generate a SHA-256, SHA-384 or SHA-512 digest of UTF-8 text.",{Text:"Hello",Algorithm:["SHA-256","SHA-384","SHA-512"]},async(s,algorithm)=>{
    const bytes=await crypto.subtle.digest(algorithm,new TextEncoder().encode(s));
    return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
  });
  add("css-aspect","CSS Aspect Ratio Generator","Generate a CSS aspect-ratio declaration and a fallback padding percentage from pixels.",{Width:"1920",Height:"1080"},(w,h)=>{ensure([w,h].every(x=>Number.isSafeInteger(+x)&&+x>0),"Use positive integer dimensions.");return "aspect-ratio: "+(+w)+" / "+(+h)+";\n/* Padding fallback: "+(100*h/w).toFixed(4)+"% */"});
  add("json-to-env","JSON to Environment File","Convert a flat JSON object to quoted environment assignments. Use sample values only.",{JSON:'{"PORT":8080,"MODE":"preview"}'},s=>{
    const data=JSON.parse(s);
    ensure(data&&typeof data==="object"&&!Array.isArray(data),"Enter a JSON object.");
    return Object.entries(data).map(([key,value])=>{
      ensure(/^[a-z_]\w*$/i.test(key)&&["string","number","boolean"].includes(typeof value),"Use valid variable names and scalar values.");
      return key+"="+quote(String(value));
    }).join("\n");
  });
  section = "Writing and Markdown";
  const md={Markdown:"# Getting started\n\n## Your first project\n\nRead the [guide](https://example.com/guide)."};
  add("markdown-links","Markdown Link Extractor","List labels and URLs from inline Markdown links with simple destinations.",md,s=>{
    const rows=s.split("[").slice(1).map(part=>part.match(/^([^\]\n]*)\]\(([^\s)]+)\)/)).filter(Boolean);
    return rows.map(m=>m[1]+"\t"+m[2]).join("\n")||"No inline links found.";
  });
  add("markdown-toc","Markdown Table of Contents","Build an indented link list from hash headings outside triple-backtick fences.",md,s=>{
    const seen=new Map(),lines=[];let fenced=false;
    for(const line of s.split(/\r?\n/)){
      if(line.trimStart().startsWith("```"))fenced=!fenced;
      const heading=line.match(/^(#{1,6})\s+(.+)$/);
      if(!heading||fenced)continue;
      const title=heading[2].trim(),slug=title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu,"").replaceAll(" ","-");
      const n=seen.get(slug)||0;seen.set(slug,n+1);
      lines.push("  ".repeat(heading[1].length-1)+"- ["+title+"](#"+slug+(n?"-"+n:"")+")");
    }
    return lines.join("\n")||"No headings found.";
  });
  add("markdown-table","Markdown Table Builder","Convert tab-separated rows into a Markdown table with the first row as headings.",{Rows:"City\tScore\nPune\t12\nDelhi\t15"},s=>{
    const rows=s.trim().split(/\r?\n/).map(line=>line.split("\t"));
    ensure(rows.every(row=>row.length===rows[0].length),"Each row needs the same column count.");
    rows.splice(1,0,rows[0].map(()=>"---"));
    return rows.map(row=>"| "+row.map(v=>v.replaceAll("|","\\|")).join(" | ")+" |").join("\n");
  });
  add("markdown-checklist","Markdown Checklist","Turn one task per line into a list of Markdown checkboxes.",{Tasks:"Review draft\nPublish article"},s=>s.split(/\r?\n/).filter(v=>v.trim()).map(v=>"- [ ] "+v.trim()).join("\n"));
  add("small-caps","Small Caps Text","Convert English letters to small capital Unicode forms where available.",{Text:"Hello World"},s=>s.replace(/[a-z]/gi,c=>Array.from("ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘqʀꜱᴛᴜᴠᴡxʏᴢ")[c.toLowerCase().charCodeAt(0)-97]));
  add("upside-down","Upside Down Text","Reverse text and flip supported Latin letters for a playful message.",{Text:"hello world"},s=>Array.from(s.toLowerCase()).reverse().map(c=>/[a-z]/.test(c)?"ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz"[c.charCodeAt(0)-97]:c).join(""));
  add("cursive-text","Cursive Text","Render English letters using Unicode bold script characters.",{Text:"Hello World"},s=>s.replace(/[A-Za-z]/g,c=>String.fromCodePoint(c<="Z"?0x1d4d0+c.charCodeAt(0)-65:0x1d4ea+c.charCodeAt(0)-97)));
  add("lorem-ipsum","Lorem Ipsum Generator","Make placeholder paragraphs for layout and typography tests.",{Paragraphs:"3"},s=>{
    ensure(Number.isInteger(+s)&&+s>=1&&+s<=100,"Choose 1 to 100 paragraphs.");
    return Array(+s).fill("Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer at sem vitae justo pretium placerat. Nulla facilisi. Suspendisse potenti. Curabitur varius neque sed purus auctor, in vestibulum lorem posuere.").join("\n\n");
  });
  add("text-wrap","Text Line Wrapper","Break paragraphs at word boundaries using a maximum target width.",{Text:"A short paragraph for testing the line wrapper.",Columns:"20"},(s,c)=>{
    ensure(Number.isInteger(+c)&&+c>0&&+c<=1000,"Choose 1 to 1000 columns.");
    return s.split(/\r?\n/).map(p=>{
      const lines=[];let line="";
      for(const word of p.trim().split(/\s+/)){if(line&&line.length+1+word.length>+c){lines.push(line);line=""}line+=(line?" ":"")+word}
      return [...lines,line].join("\n");
    }).join("\n");
  });
  add("prefix-suffix","Line Prefix and Suffix","Wrap each line with a prefix and suffix, keeping the original order.",{Text:"First\nSecond",Prefix:"<li>",Suffix:"</li>"},(s,a,b)=>{
    const rows=s.split(/\r?\n/);
    ensure(rows.length*(a.length+b.length)<2000000,"Reduce the number of lines or wrapper length.");
    return rows.map(line=>a+line+b).join("\n");
  });
})();
