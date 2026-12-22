function canvasBlob(c) {
  return c.convertToBlob
    ? c.convertToBlob({ type: "image/png" })
    : new Promise((resolve, reject) =>
        c.toBlob((b) =>
          b ? resolve(b) : reject(Error("Image export failed")),
        ),
      );
}
(() => {
  const $ = (s) => document.querySelector(s),
    el = (s) => document.createElement(s),
    search = $("#findTool");
  if (search) {
    search.oninput = () => {
      let n = 0;
      for (const a of document.querySelectorAll(".tile")) {
        a.hidden = !a.textContent
          .toLowerCase()
          .includes(search.value.toLowerCase().trim());
        if (!a.hidden) n++;
      }
      for (const s of document.querySelectorAll("main section"))
        s.hidden = !s.querySelector(".tile:not([hidden])");
      $("#empty").hidden = !!n;
    };
    return;
  }
  const id = $("main").dataset.tool,
    tool = catalog.find((t) => t.id === id),
    rec = tool.section === "Recording",
    generator = tool.section === "Sound generators",
    video = ["Video editing", "Frames & GIFs"].includes(tool.section),
    join = id === "audio-joiner",
    photo = id === "webcam-photo",
    voice = id === "voice-recorder",
    screen = id === "screen-recorder";
  const editor = $("#editor"),
    controls = $("#controls"),
    run = $("#run"),
    save = $("#save"),
    preview = $("#preview"),
    source = $("#source"),
    status = (s) => ($("#message").textContent = s);
  const initial = rec
    ? photo
      ? "Open camera"
      : "Start recording"
    : generator
      ? "Generate"
      : id.endsWith("inspector")
        ? "Inspect"
        : "Export";
  run.textContent = initial;
  let files = [],
    url,
    stream,
    recorder,
    live;
  function clear() {
    if (url) URL.revokeObjectURL(url);
    url = null;
    preview.replaceChildren();
    save.hidden = true;
    save.removeAttribute("href");
  }
  function show(blob, result = false) {
    clear();
    url = URL.createObjectURL(blob);
    const [kind, ext] = blob.type.split(";")[0].split("/");
    if (
      ["video", "audio", "image"].includes(kind) &&
      !(id === "gif-frames" && !result)
    ) {
      const player = el(kind === "image" ? "img" : kind);
      player.src = url;
      player.controls = true;
      player.volume = 0.2;
      player.alt = tool.name;
      preview.append(player);
    }
    if (result) {
      save.href = url;
      save.download = id + "." + (ext === "plain" ? "txt" : ext);
      save.textContent = "Download " + save.download;
      save.hidden = false;
    }
  }
  function finish({ blob, report }) {
    requireMedia(blob?.size, "Empty result. Try another format.");
    show(blob, true);
    status(report);
  }
  function refresh() {
    clear();
    if (files.length) show(files[0]);
    status(files.length ? files.length + " selected" : "Ready");
  }
  if (!rec && !generator) {
    const input = el("input"),
      list = el("div"),
      label = el("label");
    input.type = "file";
    input.accept =
      id === "gif-frames" ? "image/gif" : video ? "video/*" : "audio/*";
    input.multiple = join;
    input.required = true;
    label.append(
      join ? "Select two or more audio files" : "Choose a file",
      input,
    );
    source.append(label, list);
    function order() {
      list.replaceChildren();
      files.forEach((f, i) => {
        const row = el("div");
        row.append(i + 1 + ". " + f.name);
        if (i) {
          const b = el("button");
          b.type = "button";
          b.textContent = "Move up";
          b.onclick = () => {
            [files[i - 1], files[i]] = [files[i], files[i - 1]];
            order();
            refresh();
          };
          row.append(b);
        }
        list.append(row);
      });
    }
    input.onchange = () => {
      files = [...input.files];
      if (join) order();
      refresh();
    };
    editor.addEventListener("reset", () => list.replaceChildren());
  } else
    source.textContent = rec
      ? "Allow access when prompted. Reset stops capture and discards the current take."
      : "Start playback at low volume.";
  for (const [name, spec] of Object.entries(tool.fields)) {
    const options = Array.isArray(spec) && typeof spec[0] === "string",
      field = el(options ? "select" : "input"),
      label = el("label");
    if (options) spec.forEach((v) => field.add(new Option(v, v)));
    else if (Array.isArray(spec)) {
      field.type = "number";
      [field.defaultValue, field.min, field.max, field.step] = spec;
    } else field.defaultValue = spec;
    field.name = name;
    field.required = true;
    label.append(name, field);
    $("#fields").append(label);
  }
  $("#fields").oninput = refresh;
  function release() {
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    live = null;
    recorder = null;
    controls.disabled = run.disabled = false;
    run.textContent = initial;
  }
  function reset() {
    release();
    files = [];
    clear();
    status("Ready");
  }
  editor.onreset = reset;
  window.addEventListener("pagehide", reset);
  function fail(e) {
    release();
    clear();
    status(e.message || "Unable to process this media.");
  }
  async function capture(p) {
    if (stream) {
      if (photo) {
        requireMedia(live.videoWidth, "Camera unavailable. Try again.");
        const c = el("canvas");
        c.width = live.videoWidth;
        c.height = live.videoHeight;
        c.getContext("2d").drawImage(live, 0, 0);
        release();
        finish({
          blob: await canvasBlob(c),
          report: c.width + " × " + c.height,
        });
      } else if (recorder.state !== "inactive") recorder.stop();
      return;
    }
    clear();
    requireMedia(
      navigator.mediaDevices,
      "Recording requires a secure browser context.",
    );
    stream = screen
      ? await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: p["Request shared audio"] === "On",
        })
      : await navigator.mediaDevices.getUserMedia({
          video: !voice,
          audio: voice || p.Microphone === "On",
        });
    if (!voice) {
      live = el("video");
      live.muted = true;
      live.playsInline = true;
      live.srcObject = stream;
      preview.append(live);
      await live.play();
    }
    if (photo) {
      run.textContent = "Take photo";
      status("Camera ready");
      stream.getVideoTracks()[0].onended = reset;
      return;
    }
    const chunks = [],
      r = (recorder = new MediaRecorder(stream));
    r.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    r.onerror = (e) => {
      if (recorder === r) fail(e.error);
    };
    r.onstop = () => {
      if (recorder !== r) return;
      release();
      try {
        finish({
          blob: new Blob(chunks, { type: chunks[0]?.type || r.mimeType }),
          report: "Recording complete",
        });
      } catch (e) {
        fail(e);
      }
    };
    (voice ? stream.getAudioTracks() : stream.getVideoTracks())[0].onended =
      () => {
        if (r.state === "recording") r.stop();
      };
    r.start(1000);
    status(
      "Recording" +
        (!voice && !stream.getAudioTracks().length ? " without audio" : "") +
        "…",
    );
    run.textContent = "Stop recording";
  }
  editor.onsubmit = async (e) => {
    e.preventDefault();
    const p = Object.fromEntries(new FormData(editor));
    for (const k in p)
      if (editor.elements.namedItem(k).type === "number") p[k] = Number(p[k]);
    controls.disabled = run.disabled = $("#reset").disabled = true;
    status("Working…");
    try {
      if (rec) await capture(p);
      else {
        clear();
        if (!generator)
          requireMedia(
            files.length >= (join ? 2 : 1),
            "Choose the required files.",
          );
        finish(
          await (video
            ? videoJob(id, files[0], p, status)
            : audioJob(id, files, p, status)),
        );
      }
    } catch (e) {
      fail(e);
    } finally {
      run.disabled = $("#reset").disabled = false;
      controls.disabled = !!stream;
    }
  };
})();
