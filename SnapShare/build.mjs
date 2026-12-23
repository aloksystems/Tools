import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// Publish only the standalone client. The API and credentials stay server-side.
mkdirSync('dist', { recursive: true });
for (const asset of ['script.js', 'style.css', 'tool-icon.svg']) {
  copyFileSync(asset, 'dist/' + asset);
}
// Vercel can isolate this directory from the rest of the monorepo.
// Refresh the standalone snapshot with "node build.mjs --sync" from SnapShare.
const shared = ['site-chrome.css', 'site-chrome.js', 'assets/logo/header-light.webp',
  'assets/logo/header-dark.webp', 'assets/fonts/dm-sans-latin-wght-normal.woff2'];
for (const dir of ['dist', ...(process.argv.includes('--sync') ? ['shared'] : [])]) {
  mkdirSync(dir + '/assets/logo', { recursive: true });
  mkdirSync(dir + '/assets/fonts', { recursive: true });
}
for (const file of shared) {
  if (process.argv.includes('--sync')) copyFileSync('../' + file, 'shared/' + file);
  copyFileSync('shared/' + file, 'dist/' + file);
}
const html = readFileSync('index.html', 'utf8')
  .replaceAll('../site-chrome.', './site-chrome.');
writeFileSync('dist/index.html', html);
