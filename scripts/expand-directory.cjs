// Regenerate the additional listings from their runnable examples.
const fs = require("node:fs");
const vm = require("node:vm");
const read = f => fs.readFileSync(f,"utf8").replaceAll("\r\n","\n");
const write = (f,s) => fs.writeFileSync(f,s.trimEnd()+"\n");
const html = s => s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
let data=read("projects-data.js");
const projects=vm.runInNewContext(data+";projectsData");
let sitemap=read("sitemap.xml").replace(/  <!-- Extra tools -->[\s\S]*?  <!-- End extra tools -->\n/,"");
let urls=[];
for (const [dir,example,base] of [["utilities","percentage-calculator",70],["developer","json-formatter",73]]) {
  const source=read(dir+"/catalog.js")+"\n"+read(dir+"/extra.js");
  const tools=vm.runInNewContext(source+";catalog").slice(base);
  const p=projects.find(x=>x.id===dir);
  const template=read(dir+"/"+example+".html");
  const original=vm.runInNewContext(read(dir+"/catalog.js")+";catalog").find(t=>t.id===example);
  const groups=new Map();
  function card(t) {
    return '<a class="tile" target="_blank" rel="noopener" href="./'+t.id+'.html"><strong>'+html(t.name)+'</strong><small>'+html(t.description)+'</small></a>';
  }
  for (const t of tools) {
    if(!groups.has(t.section)) groups.set(t.section,[]);
    groups.get(t.section).push(t);
    p.actions[t.id]=t.name;
    p.summaries[t.id]=t.description;
    urls.push("  <url><loc>https://elseai.in/"+dir+"/"+t.id+".html</loc></url>");
  }
  for (const t of tools) {
    const links=groups.get(t.section).filter(x=>x!==t).slice(0,5).map(card).join("\n");
    let page=template.split("<h2>More in ")[0].trimEnd().replace(/[ \t]+$/gm,"")
      .replaceAll(original.description,html(t.description))
      .replaceAll(original.name,t.name)
      .replaceAll(example,t.id)
      .replace('class="label">'+original.section+'<','class="label">'+t.section+'<')
      .replace('<script defer src="./app.js">','<script defer src="./extra.js"></script>\n<script defer src="./app.js">')
      .replace('id="result"','id="result" aria-live="polite"');
    write(dir+"/"+t.id+".html",page+'\n    <h2>More in '+t.section+'</h2>\n    <div class="tiles">'+links+'</div>\n</main>\n</body>\n</html>');
  }
  const count=Object.keys(p.actions).length;
  p.description=dir==="utilities"?"Explore "+count+" tools for everyday tasks, unit conversions, geometry, money and time.":"Explore "+count+" tools for web development, Markdown, JSON, CSV, Unicode and URLs.";
  const start="  // Begin generated "+dir, end="  // End generated "+dir;
  data=data.slice(0,data.indexOf(start))+start+"\n  "+JSON.stringify(p,null,2).replaceAll("\n","\n  ")+",\n"+data.slice(data.indexOf(end));
  const sections=Array.from(groups,([label,items])=>'<section><h2>'+label+'</h2><div class="tiles">\n'+items.map(card).join("\n")+'</div></section>').join("\n");
  const index=read(dir+"/index.html").replace(/<!-- Extra tools -->[\s\S]*?<!-- End extra tools -->\n/,"")
    .replace(/Explore \d+ free tools/g,"Explore "+count+" free tools")
    .replace("</main>","<!-- Extra tools -->\n"+sections+"\n<!-- End extra tools -->\n</main>");
  write(dir+"/index.html",index);
}
write("projects-data.js",data);
write("sitemap.xml",sitemap.replace("</urlset>","  <!-- Extra tools -->\n"+urls.join("\n")+"\n  <!-- End extra tools -->\n</urlset>"));
require("./action-icons.cjs");
