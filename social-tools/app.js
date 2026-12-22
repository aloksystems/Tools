function splitThread(value, max) {
  const chars = Array.from(value.trim());
  if (chars.length <= max) return [chars.join("")];
  for (let digits = 1; digits <= 7; digits++) {
    const n = max - 2 * digits - 2,
      parts = [];
    for (let i = 0; i < chars.length;) {
      let end = Math.min(i + n, chars.length);
      if (end < chars.length) {
        let space = 0;
        for (let j = end; j > i + n * 0.45; j--)
          if (/\s/.test(chars[j])) {
            if (!space) space = j;
            if (/[.!?。]/.test(chars[j - 1])) {
              space = j;
              break;
            }
          }
        if (space) end = space;
      }
      parts.push(chars.slice(i, end).join("").trim());
      i = end;
      while (i < chars.length && /\s/.test(chars[i])) i++;
    }
    if (String(parts.length).length <= digits)
      return parts.map((s, i) => i + 1 + "/" + parts.length + " " + s);
  }
  throw Error("Use a shorter draft.");
}
function setup({ id, size, section }, field) {
  if (section === "Writing") {
    field("text", "Draft", "textarea", "", {
      required: true,
      maxLength: 100000,
    });
    if (id === "thread-splitter" || id === "social-character-counter")
      field("max", "Characters per post", "number", 280, {
        min: 20,
        max: 100000,
        required: true,
      });
    if (id === "hashtag-formatter")
      field("mode", "Split by", ["Words", "Commas or lines"]);
    if (id.includes("line-break") || id.includes("caption"))
      field("mode", "Line spacing", ["Single", "Double", "Join as paragraph"]);
    return {
      live: true,
      action: "Update",
      run(p) {
        let text = p.text.trim(),
          count = Array.from(p.text).length;
        if (id === "social-character-counter")
          return {
            text:
              count +
              " characters\n" +
              (text ? text.split(/\s+/).length : 0) +
              " words",
            info:
              count > p.max
                ? count - p.max + " over limit"
                : p.max - count + " remaining",
          };
        if (id === "thread-splitter") {
          let a = splitThread(text, p.max);
          return { text: a.join("\n\n"), info: a.length + " posts" };
        }
        if (id === "hashtag-formatter") {
          let seen = new Set();
          text = text
            .split(p.mode === "Words" ? /[\s,]+/ : /[,\n]+/)
            .map((x) => x.replace(/[^\p{L}\p{M}\p{N}_]/gu, ""))
            .filter(
              (x) =>
                x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase()),
            )
            .map((x) => "#" + x)
            .join(" ");
        } else
          text = text
            .split("\n")
            .map((s) =>
              id === "caption-formatter"
                ? s.trim().replace(/\s+/g, " ")
                : s.trim(),
            )
            .filter(Boolean)
            .join(
              p.mode === "Single" ? "\n" : p.mode === "Double" ? "\n\n" : " ",
            );
        return { text, info: Array.from(text).length + " characters" };
      },
    };
  }
  const resize = id === "social-image-resizer",
    profile = id === "profile-picture-maker",
    custom = !size && !profile;
  field("file", resize ? "Image" : "Background image (optional)", "file", "", {
    accept: "image/png,image/jpeg,image/webp",
    required: resize,
  });
  if (custom)
    for (const [k, v] of [
      ["Width", 1200],
      ["Height", 630],
    ])
      field(k, k + " (px)", "number", v, {
        min: 32,
        max: 4096,
        required: true,
      });
  field("fit", "Image fit", ["Fill", "Contain"]);
  field("x", "Horizontal position", "range", 50);
  field("y", "Vertical position", "range", 50);
  field("bg", "Background", "color", "#172943");
  if (!resize) {
    field(
      "title",
      profile ? "Initials" : "Headline",
      "textarea",
      profile ? "A" : "Make it yours",
      { maxLength: 260 },
    );
    field("ink", "Text color", "color", "#ffffff");
    field("align", "Alignment", ["Center", "Left", "Right"]);
    field("shade", "Photo shading", "range", 30);
    field("style", "Backdrop", ["Gradient", "Solid"]);
  }
  return {
    live: true,
    start: !resize,
    action: "Render PNG",
    async run(p) {
      const [w, h] = size || (profile ? [1080, 1080] : [p.Width, p.Height]),
        c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (profile) {
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w / 2, 0, 2 * Math.PI);
        ctx.clip();
      }
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, w, h);
      if (p.style === "Gradient") {
        const g = ctx.createLinearGradient(0, h, w, 0);
        g.addColorStop(0, "#7453efbb");
        g.addColorStop(0.55, "#00000000");
        g.addColorStop(1, "#35f5b5aa");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      if (p.file) {
        const im = await createImageBitmap(p.file);
        try {
          const s = (p.fit === "Fill" ? Math.max : Math.min)(
              w / im.width,
              h / im.height,
            ),
            a = s * im.width,
            b = s * im.height;
          ctx.drawImage(im, ((w - a) * p.x) / 100, ((h - b) * p.y) / 100, a, b);
          if (p.shade) {
            ctx.fillStyle = "rgba(0,0,0," + p.shade / 100 + ")";
            ctx.fillRect(0, 0, w, h);
          }
        } finally {
          im.close();
        }
      }
      if (p.title) {
        const banner = id === "youtube-banner-image",
          width = w * (banner ? 0.57 : profile ? 0.66 : 0.84),
          height = h * (banner ? 0.24 : profile ? 0.66 : 0.8);
        let font = Math.floor(Math.min(width * 0.46, height * 0.65)),
          lines;
        do {
          ctx.font = "800 " + font + "px system-ui";
          lines = [];
          for (const para of p.title.split("\n")) {
            let line = "";
            for (const word of para.split(/\s+/)) {
              const next = line ? line + " " + word : word;
              if (line && ctx.measureText(next).width > width) {
                lines.push(line);
                line = word;
              } else line = next;
            }
            lines.push(line);
          }
          if (
            lines.length * font * 1.16 <= height &&
            lines.every((l) => ctx.measureText(l).width <= width)
          )
            break;
          font = Math.floor(font * 0.93);
        } while (font > 0);
        if (!font)
          throw Error("Shorten the headline or increase the image size.");
        ctx.textAlign = p.align.toLowerCase();
        ctx.textBaseline = "middle";
        ctx.fillStyle = p.ink;
        lines.forEach((line, i) =>
          ctx.fillText(
            line,
            w / 2 +
              ((p.align === "Left" ? -1 : p.align === "Right" ? 1 : 0) *
                width) /
                2,
            h / 2 + (i - (lines.length - 1) / 2) * font * 1.16,
          ),
        );
      }
      const blob = await new Promise((r) => c.toBlob(r));
      if (!blob) throw Error("Try smaller dimensions.");
      return {
        canvas: c,
        blob,
        name: id + ".png",
        info: w + " × " + h + " px",
      };
    },
  };
}
if (typeof module !== "undefined") module.exports = { splitThread, setup };
