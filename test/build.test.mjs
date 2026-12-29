import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, SITE } from '../src/pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('Built static site integrity & strict CSP hygiene', () => {
  it('generates all 9 HTML pages with valid JSON-LD, zero inline scripts, and zero inline style attrs', () => {
    for (const p of PAGES) {
      const full = path.join(ROOT, p.outFile);
      assert.ok(fs.existsSync(full), `Missing generated HTML: ${p.outFile}`);
      const html = fs.readFileSync(full, 'utf8');

      // Zero inline executable <script> tags
      const scriptTags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
      for (const m of scriptTags) {
        const attrs = m[1];
        const body = m[2].trim();
        if (/type="application\/ld\+json"/i.test(attrs)) {
          assert.doesNotThrow(() => JSON.parse(body), `Invalid JSON-LD in ${p.outFile}`);
        } else {
          assert.ok(/\bsrc="\/assets\//.test(attrs), `Unexpected script tag in ${p.outFile}: ${attrs}`);
          assert.equal(body, '', `Inline JS found in ${p.outFile}`);
          const src = attrs.match(/\bsrc="([^"]+)"/)[1].split('?')[0];
          assert.ok(fs.existsSync(path.join(ROOT, src.slice(1))), `Missing script file ${src} referenced by ${p.outFile}`);
        }
      }

      // Zero inline style="..." attributes (strict style-src 'self')
      assert.equal(/\sstyle="/i.test(html), false, `Inline style attribute found in ${p.outFile}`);

      // Canonical URL check
      assert.ok(html.includes(`<link rel="canonical" href="${SITE.origin}/${p.slug}">`), `Bad canonical in ${p.outFile}`);
    }
  });

  it('uses zero innerHTML across all browser JS assets', () => {
    const jsFiles = [
      'assets/calc.js',
      'assets/site.js',
      ...fs.readdirSync(path.join(ROOT, 'assets/pages')).map((f) => `assets/pages/${f}`)
    ];
    for (const rel of jsFiles) {
      const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      assert.equal(/\.innerHTML\b/.test(code), false, `innerHTML found in ${rel}`);
    }
  });

  it('generates discovery, security, and SEO artifacts cleanly', () => {
    for (const rel of ['_headers', '_redirects', 'robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt', `${SITE.indexNowKey}.txt`, 'favicon.svg']) {
      assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing ${rel}`);
    }
    const headers = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
    assert.ok(headers.includes("script-src 'self'"));
    assert.ok(headers.includes("style-src 'self'"));
    const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
    assert.ok(sitemap.includes('https://myactualrate.com/compare/'));
  });
});
