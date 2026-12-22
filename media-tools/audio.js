"use strict";
function requireMedia(value, message) {
  if (!value) throw Error(message);
}
function bounds(p, end) {
  const a = p["Start (s)"],
    b = p["End (s, 0 = end)"] || end;
  requireMedia(
    a >= 0 && a < b && b <= end + 0.001,
    "Select a positive range within " + end.toFixed(3) + " seconds.",
  );
  return [a, Math.min(b, end)];
}
function allocate(count, n) {
  requireMedia(
    n > 0 && n * count <= 48000000,
    "Use a shorter clip. The audio workspace supports up to 48 million output samples.",
  );
  return Array.from({ length: count }, () => new Float32Array(n));
}
function wav(channels, rate) {
  const count = channels.length,
    n = channels[0].length,
    bytes = n * count * 2;
  const view = new DataView(new ArrayBuffer(44 + bytes));
  const write = (i, s) =>
    [...s].forEach((c, j) => view.setUint8(i + j, c.charCodeAt(0)));
  write(0, "RIFF");
  view.setUint32(4, 36 + bytes, true);
  write(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, count, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * count * 2, true);
  view.setUint16(32, count * 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, bytes, true);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < count; j++) {
      const v = Math.min(1, Math.max(-1, channels[j][i]));
      view.setInt16(
        44 + 2 * (i * count + j),
        Math.round(v * (v < 0 ? 32768 : 32767)),
        true,
      );
    }
  return new Blob([view.buffer], { type: "audio/wav" });
}
function resample(channels, length) {
  const n = channels[0].length,
    output = allocate(channels.length, length);
  channels.forEach((a, c) => {
    for (let i = 0; i < length; i++) {
      const x = (i * n) / length,
        k = Math.floor(x),
        t = x - k;
      output[c][i] = a[k] * (1 - t) + a[Math.min(n - 1, k + 1)] * t;
    }
  });
  return output;
}
// Waveform-similarity overlap-add. Keep the selected alignment common to all channels.
function tempo(channels, speed, rate) {
  if (speed === 1) return channels;
  const n = channels[0].length,
    hop = Math.round(rate * 0.025),
    radius = Math.round(rate * 0.012);
  requireMedia(
    n >= hop * 3,
    "Use at least 0.08 seconds for pitch and tempo processing.",
  );
  const length = Math.round(n / speed),
    out = allocate(channels.length, length);
  for (let pos = 0; pos < length; pos += hop) {
    const ideal = Math.min(n - 2 * hop, Math.round(pos * speed));
    let start = ideal,
      best = -Infinity;
    if (pos) {
      const score = (s) => {
        let dot = 0,
          power = 0;
        for (let j = 0; j < hop && pos + j < length; j += 8) {
          const x = channels[0][s + j];
          dot += x * out[0][pos + j];
          power += x * x;
        }
        const v = dot / Math.sqrt(power + 1e-12);
        if (v > best) {
          best = v;
          start = s;
        }
      };
      for (
        let s = Math.max(0, ideal - radius);
        s <= Math.min(n - 2 * hop, ideal + radius);
        s += 8
      )
        score(s);
      const coarse = start;
      for (
        let s = Math.max(0, coarse - 7);
        s <= Math.min(n - 2 * hop, coarse + 7);
        s++
      )
        score(s);
    }
    for (let c = 0; c < out.length; c++)
      for (let j = 0; j < 2 * hop && pos + j < length; j++) {
        const mix = pos && j < hop ? j / hop : 1;
        out[c][pos + j] =
          out[c][pos + j] * (1 - mix) + channels[c][start + j] * mix;
      }
  }
  return out;
}
function peak(a) {
  let v = 0;
  for (const x of a) v = Math.max(v, Math.abs(x));
  return v;
}
function editAudio(id, channels, rate, p) {
  const n = channels[0].length;
  if (id === "audio-trimmer") {
    const [a, b] = bounds(p, n / rate);
    return channels.map((c) =>
      c.slice(Math.floor(a * rate), Math.ceil(b * rate)),
    );
  }
  if (id === "stereo-to-mono") {
    if (p.Output === "Stereo") return [channels[0], channels[1] || channels[0]];
    const [mono] = allocate(1, n);
    for (const c of channels)
      for (let i = 0; i < n; i++) mono[i] += c[i] / channels.length;
    return [mono];
  }
  if (id === "audio-speed")
    return resample(channels, Math.round(n / p["Speed ×"]));
  if (id === "audio-tempo") return tempo(channels, p["Speed ×"], rate);
  if (id === "audio-pitch")
    return resample(tempo(channels, 2 ** (-p.Semitones / 12), rate), n);
  if (id === "remove-silence") {
    const limit = 10 ** (p["Threshold (dBFS)"] / 20),
      min = (rate * p["Minimum (ms)"]) / 1000;
    let from = 0,
      write = 0;
    for (let i = 0; i <= n; i++)
      if (i === n || channels.some((c) => Math.abs(c[i]) >= limit)) {
        if (i - from < min)
          for (; from < i; from++, write++)
            for (const c of channels) c[write] = c[from];
        if (i < n) {
          for (const c of channels) c[write] = c[i];
          write++;
        }
        from = i + 1;
      }
    requireMedia(write, "No sound above the selected threshold.");
    return channels.map((c) => c.subarray(0, write));
  }
  if (id === "reverse-audio") return channels.map((c) => c.reverse());
  if (id === "audio-volume" || id === "normalize-audio") {
    const gain =
      id === "audio-volume"
        ? p["Volume (%)"] / 100
        : 10 ** (p["Peak (dBFS)"] / 20) /
          (Math.max(...channels.map(peak)) || 1);
    for (const c of channels) for (let i = 0; i < n; i++) c[i] *= gain;
  }
  if (id === "audio-fade") {
    const a = p["Fade in (s)"] * rate,
      b = p["Fade out (s)"] * rate;
    for (const c of channels)
      for (let i = 0; i < n; i++)
        c[i] *= Math.min(1, a ? i / a : 1, b ? (n - i - 1) / b : 1);
  }
  return channels;
}
function synth(id, p, rate = 48000) {
  const beat = 60 / p.BPM,
    keys = p.Keys?.replace(/\s/g, ""),
    keyDuration = p["Key (ms)"] / 1000,
    keyStep = keyDuration + p["Gap (ms)"] / 1000;
  if (id === "dtmf-generator")
    requireMedia(/^[0-9*#]{1,64}$/.test(keys), "Enter 1–64 digits, * or #.");
  const duration =
    id === "metronome"
      ? beat * p.Bars * p["Beats per bar"]
      : id === "dtmf-generator"
        ? keys.length * keyStep
        : p["Duration (s)"];
  const n = Math.round(duration * rate),
    out = allocate(id === "binaural-beats" ? 2 : 1, n);
  let phase = 0,
    brown = 0,
    pinkA = 0,
    pinkB = 0,
    pinkC = 0;
  const sin = (t) => Math.sin(t * 2 * Math.PI);
  for (let i = 0; i < n; i++) {
    const t = i / rate,
      f = p["Frequency (Hz)"],
      cycle = (f * t) % 1;
    let v = 0;
    if (id === "tone-generator")
      v =
        p.Wave === "Sine"
          ? sin(cycle)
          : p.Wave === "Square"
            ? cycle < 0.5
              ? 1
              : -1
            : p.Wave === "Triangle"
              ? 1 - 4 * Math.abs(cycle - 0.5)
              : cycle * 2 - 1;
    if (id === "binaural-beats") {
      v = sin(p["Left (Hz)"] * t);
      out[1][i] = 0.18 * sin((p["Left (Hz)"] + p["Difference (Hz)"]) * t);
    }
    if (id === "frequency-sweep") {
      const a = p["From (Hz)"],
        b = p["To (Hz)"];
      phase +=
        (p.Curve === "Linear"
          ? a + ((b - a) * t) / duration
          : a * (b / a) ** (t / duration)) / rate;
      v = sin(phase);
    }
    if (id === "metronome") {
      const k = Math.floor(i / (beat * rate)),
        time = t - k * beat;
      v =
        sin(time * (k % p["Beats per bar"] ? 880 : 1320)) *
        Math.exp(-time * 85);
    }
    if (id === "noise-generator") {
      const x = Math.random() * 2 - 1;
      brown = 0.99 * brown + 0.08 * x;
      pinkA = 0.99886 * pinkA + 0.0555 * x;
      pinkB = 0.969 * pinkB + 0.15385 * x;
      pinkC = 0.57 * pinkC + 0.531 * x;
      v =
        p.Color === "White"
          ? x
          : p.Color === "Brown"
            ? brown
            : (pinkA + pinkB + pinkC + 0.5 * x) * 0.35;
    }
    if (id === "dtmf-generator") {
      const k = Math.min(keys.length - 1, Math.floor(t / keyStep)),
        u = t - k * keyStep,
        index = "123456789*0#".indexOf(keys[k]);
      if (u < keyDuration)
        v =
          0.5 *
          (sin([697, 770, 852, 941][Math.floor(index / 3)] * u) +
            sin([1209, 1336, 1477][index % 3] * u)) *
          Math.min(1, u * 250, (keyDuration - u) * 250);
    }
    out[0][i] = 0.18 * v;
  }
  return out;
}
function inspectSound(samples, rate, spectrum, upper) {
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 480;
  const g = c.getContext("2d");
  g.fillStyle = "#111b34";
  g.fillRect(0, 0, 1200, 480);
  const w = 1100,
    h = 400,
    N = 1024;
  if (spectrum) {
    const real = new Float64Array(N),
      imag = new Float64Array(N);
    for (let x = 0; x < w; x++) {
      const start = Math.floor((x / w) * samples.length) - N / 2;
      imag.fill(0);
      for (let j = 0; j < N; j++)
        real[j] =
          (samples[start + j] || 0) *
          (0.5 - 0.5 * Math.cos((2 * Math.PI * j) / N));
      for (let a = 1, b = 0; a < N; a++) {
        let bit = N >> 1;
        while (b & bit) {
          b ^= bit;
          bit >>= 1;
        }
        b ^= bit;
        if (a < b) [real[a], real[b]] = [real[b], real[a]];
      }
      for (let len = 2; len <= N; len *= 2)
        for (let j = 0; j < len / 2; j++) {
          const cos = Math.cos((2 * Math.PI * j) / len),
            sin = -Math.sin((2 * Math.PI * j) / len);
          for (let a = j; a < N; a += len) {
            const b = a + len / 2,
              r = real[b] * cos - imag[b] * sin,
              i = real[b] * sin + imag[b] * cos;
            real[b] = real[a] - r;
            imag[b] = imag[a] - i;
            real[a] += r;
            imag[a] += i;
          }
        }
      for (let y = 0; y < h; y++) {
        const k = Math.floor(((y / h) * upper * N) / rate);
        const v = Math.max(
          0,
          Math.min(
            1,
            (Math.log10(Math.hypot(real[k], imag[k]) + 1e-6) + 2) / 4,
          ),
        );
        g.fillStyle = "hsl(" + (247 - 205 * v) + " 85% " + (10 + 65 * v) + "%)";
        g.fillRect(74 + x, 419 - y, 1, 1);
      }
    }
  } else {
    g.fillStyle = "#81efce";
    for (let x = 0; x < w; x++) {
      const a = Math.floor((x * samples.length) / w),
        b = Math.max(a + 1, Math.floor(((x + 1) * samples.length) / w));
      const v = peak(samples.subarray(a, b)) * 200;
      g.fillRect(74 + x, 220 - v, 1, Math.max(1, v * 2));
    }
  }
  g.fillStyle = "#fff";
  g.font = "18px system-ui";
  for (let i = 0; i <= 4; i++)
    g.fillText(
      spectrum
        ? Math.round((upper * (4 - i)) / 4) + ""
        : (1 - i * 0.5).toFixed(1),
      6,
      32 + 96 * i,
    );
  for (let i = 0; i <= 5; i++)
    g.fillText(
      (((samples.length / rate) * i) / 5).toFixed(2) + "s",
      72 + 206 * i,
      457,
    );
  return c;
}
async function audioJob(id, files, p, progress) {
  const rate = Number(p["Sample rate"] || 48000);
  let channels;
  if (!files.length) channels = synth(id, p, rate);
  else {
    const decoder = new OfflineAudioContext(2, 1, rate),
      buffers = [];
    let samples = 0;
    for (const file of files) {
      progress("Decoding " + file.name);
      const data = await decoder.decodeAudioData(await file.arrayBuffer());
      samples += data.length * data.numberOfChannels;
      requireMedia(samples <= 48000000, "Choose a shorter audio clip.");
      buffers.push(data);
    }
    const first = buffers[0];
    channels = Array.from({ length: first.numberOfChannels }, (_, i) =>
      first.getChannelData(i),
    );
    if (id === "audio-inspector") {
      const report = [
        files[0].name,
        files[0].size + " bytes",
        first.duration.toFixed(4) + " seconds",
        rate + " Hz decoded",
        channels.length + " channels",
        ...channels.map(
          (a, i) =>
            "Channel " +
            (i + 1) +
            " peak: " +
            (20 * Math.log10(peak(a))).toFixed(2) +
            " dBFS",
        ),
      ].join("\n");
      return { blob: new Blob([report], { type: "text/plain" }), report };
    }
    if (["audio-waveform", "audio-spectrogram"].includes(id)) {
      const c = inspectSound(
        channels[0],
        rate,
        id === "audio-spectrogram",
        p["Upper frequency (Hz)"],
      );
      return {
        blob: await canvasBlob(c),
        report:
          id === "audio-spectrogram"
            ? "Frequency (Hz) by time"
            : "Amplitude by time",
      };
    }
    if (id === "audio-joiner") {
      const gap = Math.round(rate * p["Gap (s)"]);
      channels = allocate(
        Math.max(...buffers.map((f) => f.numberOfChannels)),
        buffers.reduce((n, f) => n + f.length, 0) + gap * (buffers.length - 1),
      );
      let offset = 0;
      for (const f of buffers) {
        channels.forEach((a, i) => {
          if (i < f.numberOfChannels || f.numberOfChannels === 1)
            a.set(f.getChannelData(i % f.numberOfChannels), offset);
        });
        offset += gap + f.length;
      }
    } else channels = editAudio(id, channels, rate, p);
  }
  return {
    blob: wav(channels, rate),
    report:
      (channels[0].length / rate).toFixed(3) +
      " s · " +
      rate +
      " Hz · " +
      channels.length +
      " ch",
  };
}
if (typeof module !== "undefined")
  module.exports = { bounds, editAudio, synth, wav, peak, tempo };
