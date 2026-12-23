import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

// Publish only the standalone client. The API and credentials stay server-side.
mkdirSync('dist', { recursive: true });
for (const asset of ['script.js', 'style.css', 'tool-icon.svg']) {
  copyFileSync(asset, 'dist/' + asset);
}
const html = readFileSync('index.html', 'utf8')
  .replace(/^.*\.\.\/site-chrome\.(css|js).*$/gm, '')
  .replace('<body>', '<body><nav style="padding:1rem"><a style="color:inherit" href="https://elseai.in/" rel="noreferrer">← ElseAI Tools</a></nav>');
writeFileSync('dist/index.html', html);
