const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const catalog = require("./catalog"),
  { wav, editAudio, synth, peak, bounds } = require("./audio");
const read = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
test("All media pages are listed, indexed and linked to coverage", () => {
  const index = read("index.html"),
    xml = read("../sitemap.xml"),
    report = read("../BerryKit-coverage.md");
  assert.equal(new Set(catalog.map((t) => t.id)).size, 39);
  assert.equal(index.match(/class="tile"/g).length, 40);
  assert.ok(index.includes("../image-studio/gif-maker.html"));
  for (const { id } of catalog) {
    assert.ok(index.includes('href="./' + id + '.html"'));
    assert.ok(read(id + ".html").includes('data-tool="' + id + '"'));
    assert.equal(xml.split("/media-tools/" + id + ".html").length, 2);
    assert.ok(
      report.includes(
        "/tools/" +
          id +
          "/) | Web | [Media Tools](./media-tools/" +
          id +
          ".html)",
      ),
    );
  }
});
test("PCM WAV interleaves stereo, clipping to signed 16-bit", async () => {
  const b = Buffer.from(
    await wav(
      [
        [2, 0],
        [-2, 0.5],
      ],
      44100,
    ).arrayBuffer(),
  );
  assert.equal(b.toString("ascii", 0, 4), "RIFF");
  assert.equal(b.readUInt32LE(24), 44100);
  assert.equal(b.readUInt32LE(40), 8);
  assert.deepEqual(
    [44, 46, 48, 50].map((i) => b.readInt16LE(i)),
    [32767, -32768, 0, 16384],
  );
});
test("Trim boundaries and gain", () => {
  assert.throws(() => bounds({ "Start (s)": 1, "End (s, 0 = end)": 0 }, 1));
  let a = Float32Array.of(0.1, 0.2, 0.3, 0.4);
  const trimmed = editAudio("audio-trimmer", [a], 4, {
    "Start (s)": 0.25,
    "End (s, 0 = end)": 0.75,
  });
  assert.deepEqual(trimmed[0], a.slice(1, 3));
  assert.equal(
    peak(editAudio("normalize-audio", trimmed, 4, { "Peak (dBFS)": 0 })[0]),
    1,
  );
});
test("Pitch changes preserve duration and tempo changes preserve frequency", () => {
  const tone = synth("tone-generator", {
    Wave: "Sine",
    "Frequency (Hz)": 440,
    "Duration (s)": 1,
  });
  function frequency(a) {
    return (
      (a.reduce((n, x, i) => n + Number(x > 0 && a[i - 1] <= 0), 0) * 48000) /
      a.length
    );
  }
  const [pitched] = editAudio("audio-pitch", tone, 48000, { Semitones: 12 });
  assert.equal(pitched.length, 48000);
  assert.ok(Math.abs(frequency(pitched) - 880) < 4);
  const [fast] = editAudio("audio-tempo", tone, 48000, { "Speed ×": 2 });
  assert.equal(fast.length, 24000);
  assert.ok(Math.abs(frequency(fast) - 440) < 5);
});
