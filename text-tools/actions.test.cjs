// Run with node --test text-tools/actions.test.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = file => fs.readFileSync(path.join(__dirname,file),"utf8");
const {actionIds,actionName,transformText: run} = new Function(
  read("actions.js")+";return {actionIds, actionName, transformText}"
)();

test("every action is searchable and linked in the coverage report",()=>{
  const projects=read("../projects-data.js");
  const report=read("../BerryKit-coverage.md");
  assert.equal(new Set(actionIds).size,actionIds.length);
  for(const id of actionIds){
    assert.ok(projects.includes('"' + id + '": "' + actionName(id) + '"'),id);
    assert.ok(report.includes("text-tools/index.html#"+id+")"),id);
  }
});

test("Unicode text and punctuation",()=>{
  assert.equal(run("word-counter","नमस्ते दुनिया! It's 2026."),"4 words");
  assert.match(run("character-counter","👨‍👩‍👧‍👦"),/^1 character\n/);
  assert.equal(run("camel-case","HTTP Request ID"),"httpRequestId");
  assert.equal(run("slug-generator","Hello, World!"),"hello-world");
  assert.equal(run("fancy-to-plain-text",run("italic-text-generator","hello")),"hello");
});
test("line editing and literal replacement",()=>{
  assert.equal(run("text-cleaner"," one  two \n\n\n three "),"one two\n\nthree");
  assert.equal(run("find-replace","a.b.c",{find:".",replace:"$&"}),"a$&b$&c");
  assert.equal(run("remove-duplicate-lines","a\nb\na"),"a\nb");
  assert.equal(run("sort-lines","10\n2"),"2\n10");
});
test("extraction and repetition",()=>{
  assert.equal(run("extract-mentions","info@example.org @someone"),"@someone");
  assert.equal(run("extract-urls","Go to https://example.org."),"https://example.org");
  assert.equal(run("repeated-phrase-finder","Go now, go now"),"2 × go now");
});
