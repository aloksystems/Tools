"use strict";
async function gifFrames(file, progress) {
  requireMedia(
    "ImageDecoder" in window,
    "GIF extraction requires a browser with ImageDecoder support.",
  );
  const decoder = new ImageDecoder({
    data: await file.arrayBuffer(),
    type: "image/gif",
  });
  try {
    await decoder.tracks.ready;
    const n = decoder.tracks.selectedTrack.frameCount;
    requireMedia(n > 0 && n <= 200, "Choose a GIF with 1 to 200 frames.");
    const entries = {},
      c = document.createElement("canvas");
    for (let i = 0; i < n; i++) {
      const { image } = await decoder.decode({ frameIndex: i });
      try {
        requireMedia(
          image.displayWidth * image.displayHeight * n <= 60000000,
          "Use a smaller GIF for extraction.",
        );
        c.width = image.displayWidth;
        c.height = image.displayHeight;
        c.getContext("2d").drawImage(image, 0, 0);
        entries["frame-" + String(i + 1).padStart(3, "0") + ".png"] =
          await pngBytes(c);
        progress("Decoding " + (i + 1) + " / " + n);
      } finally {
        image.close();
      }
    }
    return frameZip(entries);
  } finally {
    decoder.close();
  }
}
const pngBytes = async (c) =>
  new Uint8Array(await (await canvasBlob(c)).arrayBuffer());
function frameZip(entries) {
  return {
    blob: new Blob([fflate.zipSync(entries, { level: 0 })], {
      type: "application/zip",
    }),
    report: Object.keys(entries).length + " PNG frames",
  };
}
async function frames(id, track, p, duration, width, progress) {
  const gif = id === "video-to-gif",
    single = id === "video-thumbnails";
  const [start, end] = single ? [p["Time (s)"], duration] : bounds(p, duration);
  requireMedia(
    start < duration,
    "Select a time earlier than the end of the video.",
  );
  const count = single ? 1 : gif ? Math.ceil((end - start) * p.FPS) : p.Frames;
  requireMedia(
    count <= 180,
    "Reduce the GIF interval or frame rate to stay under 181 frames.",
  );
  const sink = new Mediabunny.CanvasSink(track, {
    width: gif ? Math.min(width, p["Maximum width"]) : width,
  });
  const entries = {},
    encoder = gif ? gifenc.GIFEncoder() : null;
  const first = await track.getFirstTimestamp();
  const times = Array.from({ length: count }, (_, i) =>
    Math.max(first, start + (i * (end - start)) / count),
  );
  let index = 0;
  for await (const sample of sink.canvasesAtTimestamps(times)) {
    requireMedia(sample, "Frame unavailable at this timestamp.");
    const c = sample.canvas;
    if (single)
      return {
        blob: await canvasBlob(c),
        report: c.width + " × " + c.height + " pixels",
      };
    requireMedia(
      c.width * c.height * count <= 100000000,
      "Use fewer frames or a smaller picture.",
    );
    if (gif) {
      const rgba = c
        .getContext("2d")
        .getImageData(0, 0, c.width, c.height).data;
      const palette = gifenc.quantize(rgba, 256);
      encoder.writeFrame(
        gifenc.applyPalette(rgba, palette),
        c.width,
        c.height,
        {
          palette,
          delay: Math.max(20, Math.round(((end - start) * 100) / count) * 10),
          repeat: 0,
        },
      );
    } else
      entries["frame-" + String(index + 1).padStart(3, "0") + ".png"] =
        await pngBytes(c);
    progress("Frame " + ++index + " / " + count);
  }
  if (!gif) return frameZip(entries);
  encoder.finish();
  return {
    blob: new Blob([encoder.bytes()], { type: "image/gif" }),
    report: count + " frames",
  };
}
async function retime(video, audio, width, height, speed, duration, progress) {
  const M = Mediabunny;
  const output = new M.Output({
    format: new M.WebMOutputFormat(),
    target: new M.BufferTarget(),
  });
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d"),
    picture = new M.CanvasSource(canvas, { codec: "vp8", bitrate: 3000000 });
  output.addVideoTrack(picture);
  let sound;
  if (audio) {
    sound = new M.AudioBufferSource({ codec: "opus", bitrate: 128000 });
    output.addAudioTrack(sound);
  }
  await output.start();
  const origin = Math.min(
    await video.getFirstTimestamp(),
    audio ? await audio.getFirstTimestamp() : Infinity,
  );
  async function pictures() {
    const sink = new M.CanvasSink(video);
    for await (const frame of sink.canvases()) {
      ctx.drawImage(frame.canvas, 0, 0, width, height);
      await picture.add(
        (frame.timestamp - origin) / speed,
        frame.duration / speed,
      );
      progress(
        "Retiming · " +
          Math.min(100, Math.round((100 * frame.timestamp) / duration)) +
          "%",
      );
    }
    picture.close();
  }
  async function soundtrack() {
    if (!sound) return;
    const sink = new M.AudioBufferSink(audio);
    let written = 0;
    for await (const { buffer, timestamp, duration: span } of sink.buffers()) {
      const rate = 48000;
      const offset = Math.max(
        0,
        Math.round(((timestamp - origin) * rate) / speed) - written,
      );
      const length =
        Math.round(((timestamp + span - origin) * rate) / speed) - written;
      if (length <= offset) continue;
      requireMedia(length < rate * 60, "Audio timestamps are too far apart.");
      const adjusted = new AudioBuffer({
        length,
        sampleRate: rate,
        numberOfChannels: buffer.numberOfChannels,
      });
      for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
        const [samples] = resample(
          [buffer.getChannelData(ch)],
          length - offset,
        );
        adjusted.copyToChannel(samples, ch, offset);
      }
      await sound.add(adjusted);
      written += length;
    }
    sound.close();
  }
  await Promise.all([pictures(), soundtrack()]);
  await output.finalize();
  return {
    blob: new Blob([output.target.buffer], { type: "video/webm" }),
    report: "WebM · " + speed + "×",
  };
}
async function videoJob(id, file, p, progress) {
  if (id === "gif-frames") return gifFrames(file, progress);
  const M = Mediabunny;
  const input = new M.Input({
    formats: M.ALL_FORMATS,
    source: new M.BlobSource(file),
  });
  try {
    const video = await input.getPrimaryVideoTrack(),
      audio = await input.getPrimaryAudioTrack();
    requireMedia(video, "Select a supported video file.");
    const duration = await video.computeDuration(),
      w = await video.getDisplayWidth(),
      h = await video.getDisplayHeight();
    if (id === "video-inspector") {
      const report = [
        file.name,
        file.size + " bytes",
        duration.toFixed(3) + " seconds",
        w + " × " + h + " pixels",
        "Video: " + (await video.getCodec()),
        audio
          ? "Audio: " +
            (await audio.getCodec()) +
            " · " +
            (await audio.getSampleRate()) +
            " Hz · " +
            (await audio.getNumberOfChannels()) +
            " ch"
          : "No audio track",
      ].join("\n");
      return { blob: new Blob([report], { type: "text/plain" }), report };
    }
    if (["video-thumbnails", "video-to-gif", "video-frames"].includes(id))
      return await frames(id, video, p, duration, w, progress);
    if (id === "video-speed")
      return await retime(video, audio, w, h, p["Speed ×"], duration, progress);
    const wavOnly = id === "extract-audio",
      mp4 = p.Format === "MP4",
      mute = id === "mute-video";
    if (wavOnly) requireMedia(audio, "The video has no audio track.");
    const format = wavOnly
      ? new M.WavOutputFormat()
      : mp4
        ? new M.Mp4OutputFormat()
        : new M.WebMOutputFormat();
    const output = new M.Output({ format, target: new M.BufferTarget() });
    const opts = {
      input,
      output,
      tracks: "primary",
      video: wavOnly ? { discard: true } : { codec: mp4 ? "avc" : "vp8" },
      audio: mute
        ? { discard: true }
        : wavOnly
          ? { codec: "pcm-s16" }
          : { codec: mp4 ? "aac" : "opus" },
    };
    if (id === "video-trim") {
      const [start, end] = bounds(p, duration);
      opts.trim = { start, end };
    }
    if (id === "video-compress")
      Object.assign(opts.video, {
        bitrate: p["Bitrate (kbps)"] * 1000,
        forceTranscode: true,
      });
    if (id === "video-resize") opts.video.width = p["Width (px)"];
    if (id === "video-rotate")
      Object.assign(opts.video, {
        rotate: +p.Degrees,
        flip: p.Mirror === "Yes",
        allowTransformationMetadata: false,
      });
    if (id === "video-crop") {
      const [a, b] = p.Ratio.split(":").map(Number),
        width = 2 * Math.floor(Math.min(w, (h * a) / b) / 2),
        height = 2 * Math.floor(Math.min(h, (w * b) / a) / 2);
      opts.video.crop = {
        left: Math.floor((w - width) / 2),
        top: Math.floor((h - height) / 2),
        width,
        height,
      };
    }
    const conversion = await M.Conversion.init(opts);
    requireMedia(
      conversion.isValid &&
        (wavOnly || conversion.utilizedTracks.includes(video)) &&
        (!audio || mute || conversion.utilizedTracks.includes(audio)),
      "Browser cannot encode all requested tracks. Try WebM or another browser.",
    );
    conversion.onProgress = (f) =>
      progress("Exporting · " + Math.round(100 * f) + "%");
    await conversion.execute();
    const type = wavOnly ? "audio/wav" : mp4 ? "video/mp4" : "video/webm";
    return {
      blob: new Blob([output.target.buffer], { type }),
      report:
        type.split("/")[1].toUpperCase() +
        " · " +
        (audio && !mute ? "with audio" : "silent"),
    };
  } finally {
    input.dispose();
  }
}
