import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const CLARITY = ['https://*.clarity.ms', 'https://c.bing.com'];
const KNOWN = ["'self'", "'none'", "'wasm-unsafe-eval'", 'blob:', 'https://fonts.googleapis.com', 'https://fonts.gstatic.com', 'https://cdn.jsdelivr.net'];
const pages = readdirSync(new URL('..', import.meta.url)).filter((f) => f.endsWith('.html'));

function csp(html) {
  const value = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
  assert.ok(value, 'CSP meta tag');
  return Object.fromEntries(value.split(';').map((d) => d.trim().split(/\s+/)).map(([name, ...src]) => [name, src]));
}

for (const page of pages) {
  const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8');

  test(`${page}: the CSP only adds the Clarity hosts where they are needed`, () => {
    const d = csp(html);
    assert.deepEqual(d['default-src'], ["'none'"]);
    for (const src of Object.values(d).flat()) assert.ok([...KNOWN, ...CLARITY].includes(src), src);
    assert.ok(d['script-src'].includes(CLARITY[0]) && !d['script-src'].includes(CLARITY[1]));
    for (const name of ['connect-src', 'img-src']) assert.ok(CLARITY.every((h) => d[name].includes(h)), name);
    for (const name of ['style-src', 'font-src', 'form-action']) assert.ok(!CLARITY.some((h) => d[name].includes(h)), name);
  });

  test(`${page}: footer links to privacy and loads the consent scripts`, () => {
    assert.match(html, /<a href="\/?privacy\.html"/);
    assert.match(html, /<a id="privacy-prefs" href="#" hidden/);
    assert.match(html, /assets\/js\/clarity-config\.js[\s\S]+assets\/js\/clarity-loader\.js/);
  });
}
