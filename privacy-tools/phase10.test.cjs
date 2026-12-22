const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto");
const { crypt, setup } = require("./app"),
  { splitThread } = require("../social-tools/app");
test("All 37 entries have pages and sitemap and coverage links", () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
  for (const group of ["privacy-tools", "social-tools"]) {
    const a = require("../" + group + "/catalog");
    assert.equal(
      new Set(a.map((t) => t.id)).size,
      group === "privacy-tools" ? 20 : 17,
    );
    for (const { id } of a) {
      const target = group + "/" + id + ".html";
      assert.ok(read(target).includes('data-tool="' + id + '"'));
      assert.ok(
        read(group + "/index.html").includes('href="./' + id + '.html"'),
      );
      assert.equal(read("sitemap.xml").split("/" + target + "<").length, 2);
      assert.ok(read("BerryKit-coverage.md").includes("](./" + target + ")"));
    }
  }
});
test("File encryption roundtrip and rejection of changed data or password", async () => {
  const plain = Uint8Array.of(0, 1, 2, 255),
    pw = "fixture only 1234",
    a = await crypt(plain, pw, true);
  assert.deepEqual(await crypt(a, pw, false), plain);
  await assert.rejects(crypt(a, "different password", false));
  a[32] ^= 1;
  await assert.rejects(crypt(a, pw, false));
});
test("P-256 and RSA exports form matching pairs", async () => {
  for (const id of [
    "key-pair-generator",
    "rsa-key-generator",
    "ssh-key-generator",
  ]) {
    const { text, blob } = await setup({ id }, () => {}).run({});
    const key = crypto.createPrivateKey(await blob.text()),
      pub = crypto.createPublicKey(key);
    if (id === "ssh-key-generator") {
      const buf = Buffer.from(text.split(" ")[1], "base64");
      let pos = 0;
      const part = () => {
        let len = buf.readUInt32BE(pos);
        pos += 4;
        return buf.subarray(pos, (pos += len));
      };
      assert.equal(part().toString(), "ssh-rsa");
      const jwk = pub.export({ format: "jwk" });
      for (const k of ["e", "n"]) {
        let b = part();
        if (!b[0]) b = b.subarray(1);
        assert.equal(b.toString("base64url"), jwk[k]);
      }
    } else assert.ok(pub.equals(crypto.createPublicKey(text)));
  }
});
test("Thread numbering stays within limits including emoji and long words", () => {
  const value = "🪴".repeat(367);
  const a = splitThread(value, 20);
  assert.ok(a.length > 10);
  assert.ok(a.every((x) => Array.from(x).length <= 20));
  assert.equal(a.map((x) => x.split(" ")[1]).join(""), value);
});
test("Redaction handles literal punctuation", async () => {
  const { text } = await setup({ id: "text-redactor" }, () => {}).run({
    text: "A+B test@example.org",
    terms: "a+b",
  });
  assert.equal(text, "[REDACTED] [REDACTED]");
});
