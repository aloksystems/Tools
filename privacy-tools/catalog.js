const catalog = [
  {
    name: "2FA Code Generator (TOTP)",
    id: "totp-generator",
    section: "Encryption & keys",
    description: "Generate a time-based code from your own Base32 setup key.",
  },
  {
    name: "Decrypt File",
    id: "decrypt-file",
    section: "Encryption & keys",
    description: "Decrypt File using the ElseAI AES-GCM format and a password.",
  },
  {
    name: "Decrypt Text",
    id: "decrypt-text",
    section: "Encryption & keys",
    description: "Decrypt Text using the ElseAI AES-GCM format and a password.",
  },
  {
    name: "Encrypt File",
    id: "encrypt-file",
    section: "Encryption & keys",
    description: "Encrypt File using the ElseAI AES-GCM format and a password.",
  },
  {
    name: "Encrypt Text",
    id: "encrypt-text",
    section: "Encryption & keys",
    description: "Encrypt Text using the ElseAI AES-GCM format and a password.",
  },
  {
    name: "EXIF Remover",
    id: "exif-remover",
    section: "Inspect & clean",
    description: "Rebuild a still image as a PNG without the source metadata.",
  },
  {
    name: "EXIF Viewer",
    id: "exif-viewer",
    section: "Inspect & clean",
    description: "Read embedded camera settings and location tags.",
  },
  {
    name: "File Hash / Checksum",
    id: "file-hash",
    section: "Inspect & clean",
    description:
      "Compute a SHA checksum and compare it with an expected value.",
  },
  {
    name: "Key Pair Generator",
    id: "key-pair-generator",
    section: "Encryption & keys",
    description: "Generate P-256 signing keys in PEM format.",
  },
  {
    name: "Passphrase Generator",
    id: "passphrase-generator",
    section: "Random generators",
    description: "Generate a passphrase on your device.",
  },
  {
    name: "Password Generator",
    id: "password-generator",
    section: "Random generators",
    description: "Generate a password on your device.",
  },
  {
    name: "PIN Generator",
    id: "pin-generator",
    section: "Random generators",
    description: "Generate a pin on your device.",
  },
  {
    name: "Random Base64 / Key Generator",
    id: "random-base64",
    section: "Random generators",
    description: "Generate a random base64 / key on your device.",
  },
  {
    name: "Random Hex Generator",
    id: "random-hex",
    section: "Random generators",
    description: "Generate a random hex on your device.",
  },
  {
    name: "Random String Generator",
    id: "random-string",
    section: "Random generators",
    description: "Generate a random string on your device.",
  },
  {
    name: "RSA Key Generator",
    id: "rsa-key-generator",
    section: "Encryption & keys",
    description: "Generate a 3072-bit RSA key pair in PEM format.",
  },
  {
    name: "Secret Key Generator",
    id: "secret-generator",
    section: "Random generators",
    description: "Generate a secret key on your device.",
  },
  {
    name: "SSH Key Generator",
    id: "ssh-key-generator",
    section: "Encryption & keys",
    description: "Generate an RSA private key and an OpenSSH public key.",
  },
  {
    name: "Text Redactor",
    id: "text-redactor",
    section: "Inspect & clean",
    description:
      "Mask matching terms, email addresses and phone numbers. Review the result before sharing.",
  },
  {
    name: "Token Inspector",
    id: "jwt-inspect",
    section: "Inspect & clean",
    description:
      "Read unverified JWT headers and claims locally. Signatures are not verified.",
  },
];
if (typeof module !== "undefined") module.exports = catalog;
