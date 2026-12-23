import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const paths = execFileSync('git', ['ls-files', '-z'], {encoding: 'utf8'}).split('\0').filter(Boolean);

test('local configuration and private key files stay out of tracked source', () => {
  for (const path of paths) {
    if (/\.example$/i.test(path)) continue;
    assert.doesNotMatch(path, /(^|\/)\.env($|\.)|\.(pem|p12|key)$|firebase-adminsdk.*\.json$/i);
  }
});

for (const path of paths.filter(name => name.endsWith('/package-lock.json'))) {
  test(path + ' pins registry artifacts with integrity metadata', () => {
    const lock = JSON.parse(readFileSync(path, 'utf8'));
    for (const [name, entry] of Object.entries(lock.packages)) {
      if (!name || entry.link) continue;
      if (entry.inBundle) {
        // npm verifies bundled dependencies as part of the enclosing tarball.
        const parent = name.slice(0, name.lastIndexOf('/node_modules/'));
        assert.ok(lock.packages[parent]?.integrity, name);
        continue;
      }
      assert.ok(entry.resolved, name);
      assert.equal(new URL(entry.resolved).origin, 'https://registry.npmjs.org', name);
      assert.match(entry.integrity, /^sha(256|384|512)-/, name);
    }
  });
}
