// Run from the repository root with Playwright installed and Chromium available.
const {chromium} = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const origin = "https://elseai.in";
async function main() {
  const browser = await chromium.launch({executablePath:process.env.CHROME});
  try {
    const page = await browser.newPage({serviceWorkers:"block",viewport:{width:390,height:844}});
    const errors = [];
    page.setDefaultTimeout(5000);
    page.on("pageerror", error=>errors.push(error.message));
    page.on("console", msg=>{if(msg.type()==="error") errors.push(msg.text())});
    await page.route("**/*", route=>{
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.fulfill({body:""});
      const file = path.resolve("."+decodeURIComponent(url.pathname)+(url.pathname.endsWith("/")?"index.html":""));
      if (!file.startsWith(process.cwd()+path.sep) || !fs.existsSync(file)) return route.fulfill({status:404});
      return route.fulfill({path:file});
    });
    const go = name => page.goto(origin+"/"+name);
    await go("404.html");
    await page.fill('main input[name="q"]',"Image Compressor");
    await page.click("main button");
    await page.waitForSelector('#category-sections a[href*="image-compressor"]');
    assert.equal(new URL(page.url()).searchParams.get("q"),"Image Compressor");
    await go("privacy-tools/");
    await page.fill("#findTool","totp");
    assert.equal(await page.locator(".tile:visible").count(),1);
    assert.equal(await page.locator(".section-jumps").isVisible(),false);
    await page.fill("#findTool","");
    assert.ok(await page.locator(".section-jumps").isVisible());
    await go("privacy-tools/totp-generator.html");
    await page.locator(".workspace-icon").evaluate(img=>img.decode());
    assert.equal(await page.textContent("#run"),"Generate code");
    await page.selectOption("#option-digits","8");
    await page.click("#reset");
    assert.equal(await page.inputValue("#option-digits"),"6");
    await go("utilities/percentage-calculator.html");
    const inputs = page.locator("#fields input");
    await inputs.first().fill("25");
    await inputs.nth(1).fill("80");
    assert.equal(await page.textContent("#result strong"),"20");
    await go("developer/json-formatter.html");
    await page.fill("#fields textarea",'{"n":42}');
    await page.click("#controls button[type=submit]");
    assert.deepEqual(JSON.parse(await page.textContent("#result")),{n:42});
    await page.fill("#fields textarea","{");
    await page.click("#controls button[type=submit]");
    assert.ok(await page.textContent("#message"));
    assert.equal(await page.textContent("#result"),"");
    await go("text-tools/#uppercase");
    await page.fill("#source","Hello World");
    assert.equal(await page.inputValue("#result"),"HELLO WORLD");
    assert.match(await page.getAttribute('link[rel="icon"]',"href"),/uppercase\.svg$/);
    await page.click("#clear");
    await page.click("#undo");
    assert.equal(await page.inputValue("#source"),"Hello World");
    const actions = await page.locator("#actions a").evaluateAll(links=>links.map(link=>link.hash));
    for (const hash of actions) {
      await page.evaluate(hash=>{location.hash=hash},hash);
      await page.waitForFunction(hash=>document.querySelector('#actions [aria-current]')?.hash===hash,hash);
      const href = await page.getAttribute('link[rel="icon"]',"href");
      assert.equal(href,"../assets/actions/"+hash.slice(1)+".svg");
      await page.click("#example");
    }
    console.log(actions.length,"text actions opened with examples");
    await go("?q=nonexistenttool9842");
    await page.click("#no-results a");
    assert.equal(await page.inputValue('[name="type"]:checked'),"Tool Request");
    assert.ok(await page.locator("#feedback-message:focus").count());
    assert.match(await page.inputValue("#feedback-message"),/nonexistenttool9842/);
    let count=0;
    for(const folder of ["utilities","developer","image-studio","image-tools","data-tools","design-tools","media-tools","social-tools","privacy-tools","business-tools","text-tools","pdf-tools"]) {
      await go(folder+"/");
      const images = page.locator('img.directory-icon, img[src*="assets/actions/"]');
      assert.ok(await images.count(),folder);
      count += await images.evaluateAll(async nodes=>{
        await Promise.all(nodes.map(img=>{img.loading="eager";return img.decode()}));
        return nodes.length;
      });
    }
    assert.deepEqual(errors,[]);
    console.log("Tool flows passed,",count,"card icons decoded");
  } finally {
    await browser.close();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1});
