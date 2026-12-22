const utf = (s) => new TextEncoder().encode(s),
  str = (a) => new TextDecoder().decode(a),
  random = (n) => crypto.getRandomValues(new Uint8Array(n)),
  hex = (a) => Array.from(a, (x) => x.toString(16).padStart(2, "0")).join("");
function check(ok, msg) {
  if (!ok) throw Error(msg);
}
function b64(a) {
  let s = "";
  for (let i = 0; i < a.length; i += 8192)
    s += String.fromCharCode(...a.subarray(i, i + 8192));
  return btoa(s);
}
const bin = (s) =>
  Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (c) =>
    c.charCodeAt(0),
  );
async function crypt(data, password, enc) {
  const method = enc ? "encrypt" : "decrypt",
    s = crypto.subtle;
  check(s, "Use HTTPS or localhost.");
  check(!enc || password.length >= 12, "Use at least 12 characters.");
  const h = enc
    ? Uint8Array.from([...utf("EAI1"), ...random(28)])
    : data.slice(0, 32);
  check(
    enc || (data.length >= 48 && str(h.slice(0, 4)) === "EAI1"),
    "Expected ElseAI encrypted data.",
  );
  const raw = await s.importKey("raw", utf(password), "PBKDF2", false, [
    "deriveKey",
  ]);
  const key = await s.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: 600000,
      salt: h.slice(4, 20),
    },
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    [method],
  );
  try {
    const result = new Uint8Array(
      await s[method](
        { name: "AES-GCM", iv: h.slice(20), additionalData: h },
        key,
        enc ? data : data.subarray(32),
      ),
    );
    if (!enc) return result;
    const out = new Uint8Array(32 + result.length);
    out.set(h);
    out.set(result, 32);
    return out;
  } catch {
    throw Error("Check the password and encrypted data.");
  }
}
async function keys(id) {
  const s = crypto.subtle,
    ec = id === "key-pair-generator",
    ssh = id === "ssh-key-generator";
  const pair = await s.generateKey(
    ec
      ? { name: "ECDSA", namedCurve: "P-256" }
      : {
          name: "RSASSA-PKCS1-v1_5",
          hash: "SHA-256",
          modulusLength: 3072,
          publicExponent: Uint8Array.of(1, 0, 1),
        },
    true,
    ["sign", "verify"],
  );
  const pem = async (label, type, key) =>
    "-----BEGIN " +
    label +
    " KEY-----\n" +
    b64(new Uint8Array(await s.exportKey(type, key)))
      .match(/.{1,64}/g)
      .join("\n") +
    "\n-----END " +
    label +
    " KEY-----\n";
  let text = await pem("PUBLIC", "spki", pair.publicKey);
  if (ssh) {
    const j = await s.exportKey("jwk", pair.publicKey);
    function part(a) {
      const n = a.length;
      return [0, 0, n >> 8, n & 255, ...a];
    }
    const mp = (a) => part(a[0] & 128 ? [0, ...a] : a);
    text =
      "ssh-rsa " +
      b64(
        Uint8Array.from([
          ...part(utf("ssh-rsa")),
          ...mp(bin(j.e)),
          ...mp(bin(j.n)),
        ]),
      );
  }
  return {
    text,
    blob: new Blob([await pem("PRIVATE", "pkcs8", pair.privateKey)]),
    name: ssh ? "id_rsa" : "private.pem",
    info: "Copy the public key above. Download saves the unencrypted private key only.",
  };
}
function pick(a) {
  let n;
  do n = crypto.getRandomValues(new Uint16Array(1))[0];
  while (n >= 65536 - (65536 % a.length));
  return a[n % a.length];
}
function setup({ id, section }, field) {
  const file =
      id.endsWith("-file") || id === "file-hash" || id.startsWith("exif"),
    enc = id.startsWith("encrypt"),
    cipher = id.includes("crypt-"),
    gen = section === "Random generators",
    words = id === "passphrase-generator",
    pin = id === "pin-generator",
    raw = ["random-hex", "random-base64", "secret-generator"].includes(id);
  const required = { required: true },
    pass = (k, label) =>
      field(k, label, "password", "", {
        required: true,
        autocomplete: "new-password",
      });
  if (file) field("file", "File up to 64 MiB", "file", "", required);
  if (id.endsWith("-text") || id === "jwt-inspect" || id === "text-redactor")
    field("text", "Input", "textarea", "", required);
  if (cipher) {
    pass("password", "Password");
    if (enc) pass("repeat", "Repeat password");
  }
  if (id === "file-hash") {
    field("algo", "Algorithm", ["SHA-256", "SHA-384", "SHA-512"]);
    field("expected", "Expected checksum (optional)");
  }
  if (id === "text-redactor")
    field("terms", "Additional terms, one per line", "textarea");
  if (id === "totp-generator") {
    pass("secret", "Your Base32 setup key");
    field("digits", "Digits", ["6", "8"]);
    field("period", "Period in seconds", ["30", "60"]);
    field("algo", "Algorithm", ["SHA1", "SHA256", "SHA512"]);
  }
  if (gen)
    field(
      "n",
      words ? "Words" : pin ? "Digits" : raw ? "Random bytes" : "Characters",
      "number",
      words ? 7 : pin ? 6 : raw ? 32 : 24,
      { required: true, min: raw ? 1 : 4, max: words || pin ? 32 : 4096 },
    );
  return {
    action: cipher
      ? enc
        ? "Encrypt"
        : "Decrypt"
      : id === "text-redactor"
        ? "Redact"
        : id === "exif-remover"
          ? "Remove metadata"
          : file || id === "jwt-inspect"
            ? "Inspect"
            : "Generate",
    async run(p) {
      if (file)
        check(p.file && p.file.size <= 67108864, "Choose a file up to 64 MiB.");
      if (cipher) {
        check(!enc || p.password === p.repeat, "Passwords do not match.");
        const data = file
          ? new Uint8Array(await p.file.arrayBuffer())
          : enc
            ? utf(p.text)
            : bin(p.text.trim());
        const out = await crypt(data, p.password, enc);
        return file
          ? {
              blob: new Blob([out]),
              name: enc
                ? p.file.name + ".eai"
                : p.file.name.replace(/\.eai$/i, "") || "restored.bin",
              info: out.length + " bytes",
            }
          : { text: enc ? b64(out) : str(out) };
      }

      if (id === "file-hash") {
        let text = hex(
          new Uint8Array(
            await crypto.subtle.digest(p.algo, await p.file.arrayBuffer()),
          ),
        );
        return {
          text,
          info: p.expected.trim()
            ? text === p.expected.trim().toLowerCase()
              ? "Checksums match"
              : "Checksum mismatch"
            : p.algo,
        };
      }
      if (id === "exif-viewer")
        return {
          text: JSON.stringify((await exifr.parse(p.file)) || {}, null, 2),
          info: "An empty object means no supported tags were found.",
        };
      if (id === "exif-remover") {
        const im = await createImageBitmap(p.file);
        try {
          check(
            im.width * im.height <= 32000000,
            "Choose an image under 32 megapixels.",
          );
          const canvas = document.createElement("canvas");
          canvas.width = im.width;
          canvas.height = im.height;
          canvas.getContext("2d").drawImage(im, 0, 0);
          return {
            canvas,
            blob: await new Promise((r) => canvas.toBlob(r)),
            name: "clean.png",
          };
        } finally {
          im.close();
        }
      }
      if (id === "jwt-inspect") {
        const a = p.text.trim().split(".");
        check(a.length === 3, "Expected three JWT segments.");
        const [header, payload] = a
          .slice(0, 2)
          .map((x) => JSON.parse(str(bin(x))));
        return {
          text: JSON.stringify({ header, payload }, null, 2),
          info: "Unverified claims",
        };
      }
      if (id === "text-redactor") {
        let text = p.text.replace(
          /[\w.+-]+@[\w.-]+\.\w+|\+?\d[\d ().-]{5,}\d/g,
          "[REDACTED]",
        );
        for (const term of p.terms
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean)
          .sort((a, b) => b.length - a.length))
          text = text.replace(
            new RegExp(term.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&"), "gi"),
            "[REDACTED]",
          );
        return { text, info: "Review the result before sharing." };
      }
      if (id === "totp-generator") {
        const period = +p.period,
          secret = p.secret.toUpperCase().replace(/\s/g, "");
        check(/^[A-Z2-7]{16,}=*$/.test(secret), "Enter a Base32 setup key.");
        const now = Date.now();
        return {
          text: new OTPAuth.TOTP({
            secret,
            period,
            digits: +p.digits,
            algorithm: p.algo,
          }).generate({ timestamp: now }),
          info:
            "Valid until " +
            new Date(
              (Math.floor(now / 1000 / period) + 1) * period * 1000,
            ).toLocaleTimeString(),
        };
      }
      if (id === "key-pair-generator" || id.endsWith("key-generator"))
        return keys(id);
      if (raw)
        return {
          text: id === "random-hex" ? hex(random(p.n)) : b64(random(p.n)),
        };
      const alphabet = words
        ? wordlist
        : pin
          ? "0123456789"
          : "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789" +
            (id === "password-generator" ? "!@#$%^&*-_+" : "");
      return {
        text: Array.from({ length: p.n }, () => pick(alphabet)).join(
          words ? "-" : "",
        ),
      };
    },
  };
}
if (typeof module !== "undefined") module.exports = { crypt, keys, setup };
