"use strict";
const byId = id => document.getElementById(id);
const source = byId("source"), result = byId("result"), statusLine = byId("status");
const historyStack = [];
let selected, timer;
for(const id of textGroups.Case.split(" ").slice(1)){
  byId("mode").add(new Option(actionName(id),id));
}
byId("mode").value="title-case";

function listActions(){
  const nav=byId("actions");
  nav.replaceChildren();
  const query=byId("filter").value.trim().toLowerCase();
  for(const [group,ids] of Object.entries(textGroups)){
    const matches=ids.split(" ").filter(id=>(group+" "+actionName(id)+" "+id).toLowerCase().includes(query));
    if(!matches.length) continue;
    const heading=document.createElement("strong");
    heading.textContent=group;
    nav.append(heading);
    for(const id of matches){
      const link=document.createElement("a");
      link.href="#"+id;
      link.target="_blank";
      link.rel="noopener";
      link.textContent=actionName(id);
      if (!selected) {
        link.className="tile";
        window.ElseAIToolCard(link);
        const sample=document.createElement("small");
        sample.textContent=textDescriptions[id];
        link.append(sample);
      }
      if(id===selected) link.setAttribute("aria-current","page");
      nav.append(link);
    }
  }
  if(!nav.children.length) nav.textContent="No matching tools";
}
function update(){
  clearTimeout(timer);
  const options={};
  for(const field of document.querySelectorAll("#options input,#options select")) options[field.id]=field.value;
  result.value=transformText(selected,source.value,options);
  result.placeholder=source.value?"No output for this input":"Your result appears here";
  for(const id of ["save","copy","apply"]) byId(id).disabled=!result.value;
  byId("undo").disabled=!historyStack.length;
  statusLine.textContent=selected.startsWith("extract-")?"Matches are approximate. Review them before use.":"";
}
function selectTool(){
  selected=actionIds.includes(location.hash.slice(1))?location.hash.slice(1):null;
  document.querySelector('link[rel="icon"]').href = selected
    ? "../assets/actions/" + selected + ".svg"
    : "../assets/tools/text-tools.svg";
  document.querySelector("main").classList.toggle("text-directory",!selected);
  if (!selected) {
    document.title="Text Tools | ElseAI";
    listActions();
    return;
  }
  document.title=actionName(selected)+" | ElseAI Text Tools";
  byId("title").textContent=actionName(selected);
  byId("title").prepend(window.ElseAIToolIcon(selected));
  for(const el of document.querySelectorAll("[data-for]")) el.hidden=!el.dataset.for.split(" ").includes(selected);
  byId("filter").value="";
  listActions();
  const active=document.querySelector("#actions [aria-current]");
  const nav=byId("actions");
  nav.scrollTop+=active.getBoundingClientRect().top-nav.getBoundingClientRect().top-42;
  update();
}
function edit(value){
  historyStack.push(source.value);
  if(historyStack.length>10) historyStack.shift();
  source.value=value;
  update();
}
byId("filter").oninput=listActions;
byId("options").oninput=update;
byId("shuffle").onclick=update;
source.oninput=()=>{
  clearTimeout(timer);
  if(source.value.length<5000) return update();
  for(const id of ["save","copy","apply"]) byId(id).disabled=true;
  timer=setTimeout(update,220);
};
byId("clear").onclick=()=>edit("");
byId("example").onclick=()=>edit("Hello   world! Hello world!\n\n  Call +91 98765 43210 or write to team@example.com.\nVisit https://example.com #tools @team\nVisit https://example.com #tools @team");
byId("apply").onclick=()=>edit(result.value);
byId("undo").onclick=()=>{source.value=historyStack.pop();update()};
byId("copy").onclick=async()=>{
  try {await navigator.clipboard.writeText(result.value);statusLine.textContent="Copied to clipboard."}
  catch {result.select();statusLine.textContent="Result selected. Use your device’s Copy command."}
};
byId("save").onclick=()=>{
  const link=document.createElement("a");
  link.href=URL.createObjectURL(new Blob([result.value],{type:"text/plain;charset=utf-8"}));
  link.download=selected+".txt";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
window.addEventListener("hashchange",selectTool);
selectTool();
