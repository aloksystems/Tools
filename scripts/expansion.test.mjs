import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

function load(dir) {
  const source = ["catalog","extra"].map(name =>
    readFileSync(new URL("../"+dir+"/"+name+".js",import.meta.url),"utf8")
  ).join("\n");
  return runInNewContext(source+";catalog",{crypto,TextEncoder,URL,innerWidth:390,innerHeight:800,devicePixelRatio:2});
}
const utilities=load("utilities").slice(70);
const developer=load("developer").slice(73);
const calculate=(id,...args)=>utilities.find(t=>t.id===id).calculate(...args);
test("all additional tools produce a nonempty example", async()=>{
  const ids = new Set([...utilities,...developer].map(t=>t.id));
  assert.equal(ids.size,80);
  for (const tool of utilities) {
    const result=tool.calculate(...tool.fields.map(f=>f.value));
    assert.ok(Object.values(result).every(v=>typeof v==="number"?Number.isFinite(v):Boolean(v)),tool.id);
  }
  for (const tool of developer) {
    const result=await tool.run(...tool.fields.map(([,v])=>Array.isArray(v)?v[0]:v));
    assert.ok(result.trim(),tool.id);
  }
});
test("each conversion round-trips across every unit",()=>{
  for(const t of utilities.filter(t=>t.section==="Unit conversions")){
    for(const from of t.fields[1].items)for(const to of t.fields[2].items){
      const value=t.calculate(12.75,from,to)[to];
      assert.ok(Math.abs(t.calculate(value,to,from)[from]-12.75)<1e-10,t.id);
    }
  }
  assert.equal(calculate("energy-converter",1,"kWh","J").J,3600000);
  assert.equal(calculate("angle-converter",180,"degrees","radians").radians,Math.PI);
});
test("geometry, attendance and wording boundaries",()=>{
  assert.equal(calculate("triangle-calculator",3,4,5).Area,6);
  assert.throws(()=>calculate("triangle-calculator",1,2,3));
  assert.throws(()=>calculate("torus-calculator",2,3));
  assert.equal(calculate("amount-in-words",100001.01).Amount,"one lakh one rupees and one paisa only");
  assert.equal(calculate("attendance-planner",32,50,75)["Classes needed"],22);
  assert.equal(calculate("timecode",90001,25).Timecode,"01:00:00:01");
});
test("request snippets reject non-web URLs and never send a request",()=>{
  for(const t of developer.filter(t=>t.fields[0][0]==="URL")){
    assert.throws(()=>t.run("file:///tmp/example","GET"));
    assert.throws(()=>t.run("https://user:pass@example.org/","GET"));
  }
});
