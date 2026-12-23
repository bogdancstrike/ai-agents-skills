#!/usr/bin/env node
// Captures a running app's real styling so report mocks can reuse it.
// Usage (from the repo root):
//   node harvest-ui.mjs <base-url> <out-dir> [--routes /,/settings] [--storage-state file] [--wait ms]
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { launch } from './browser.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    routes: { type: 'string', default: '/' },
    'storage-state': { type: 'string' },
    wait: { type: 'string', default: '1500' },
  },
});
const [baseUrl, outDir] = positionals;
if (!baseUrl || !outDir) {
  console.error('Usage: harvest-ui.mjs <base-url> <out-dir> [--routes /,/a] [--storage-state file] [--wait ms]');
  process.exit(2);
}

const VIEWPORTS = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 800 } };
const MAX_ASSET = 200 * 1024;
const MIME = {
  woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', svg: 'image/svg+xml',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
};

/** Runs in the page: every active stylesheet, in cascade order. */
function readSheets() {
  const flatten = (sheet) => [...sheet.cssRules]
    .map((r) => (r.styleSheet ? flatten(r.styleSheet) : r.cssText)).join('\n');
  const all = [...document.styleSheets, ...(document.adoptedStyleSheets || [])];
  return all.filter((s) => !s.disabled).map((s) => {
    const base = s.href || location.href;
    const media = s.media?.mediaText || '';
    const text = s.ownerNode?.tagName === 'STYLE' ? s.ownerNode.textContent : '';
    if (text.trim() && !/@import/.test(text)) return { base, media, css: text };
    // <link> sheets are fetched from Node; rules are the fallback (and cover insertRule).
    let rules = '';
    try { rules = flatten(s); } catch { /* cross-origin */ }
    return { base, media, href: s.href, css: rules };
  });
}

const browser = await launch();
if (!browser) {
  console.error('Playwright not found in this project. Set NODE_PATH to an install that has it, or capture with a browser tool.');
  process.exit(1);
}
await mkdir(outDir, { recursive: true });

const sheets = new Map(); // css text -> sheet, so routes sharing a stylesheet add it once
const shell = {}; // route name -> attributes of <html> and <body>
const routes = values.routes.split(',').map((r) => r.trim()).filter(Boolean)
  .map((route) => ({ route, slug: route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home' }));
let failed = false;

/** Opens a route and waits until something is drawn: a cold dev server can take a while. */
async function open(page, route) {
  const res = await page.goto(new URL(route, baseUrl).href, { waitUntil: 'load', timeout: 45_000 });
  if (res && !res.ok()) throw new Error(`HTTP ${res.status()}`);
  await page.waitForFunction(
    () => document.body.innerText.trim() || document.querySelector('canvas, img, svg'), null, { timeout: 30_000 },
  ).catch(() => { throw new Error('the page stayed blank'); });
  await page.waitForTimeout(Number(values.wait));
}

async function capture(context, viewport, { route, slug }) {
  const page = await context.newPage();
  try {
    await open(page, route);
    await page.screenshot({ path: path.join(outDir, `${slug}.${viewport}.png`) });
    const dom = await page.evaluate(() => {
      const body = document.body.cloneNode(true);
      body.querySelectorAll('script, style, link').forEach((n) => n.remove());
      const attrs = (el) => Object.fromEntries([...el.attributes].map((a) => [a.name, a.value]));
      return { markup: body.innerHTML, html: attrs(document.documentElement), body: attrs(document.body) };
    });
    await writeFile(path.join(outDir, `${slug}.${viewport}.html`), dom.markup.replace(/></g, '>\n<'));
    const found = await page.evaluate(readSheets);
    await Promise.all(found.filter((s) => s.href).map(async (sheet) => {
      const r = await context.request.get(sheet.href).catch(() => null);
      const type = r?.headers()['content-type'] || '';
      const raw = r?.ok() && type.includes('css') ? await r.text() : '';
      if (raw && !/@import/.test(raw)) sheet.css = raw;
      if (!sheet.css) console.warn(`  could not read ${sheet.href}`);
    }));
    console.log(`captured ${route} (${viewport})`);
    return { slug, found, shell: { html: dom.html, body: dom.body } };
  } catch (err) {
    failed = true;
    console.error(`FAILED ${route} (${viewport}): ${err.message.split('\n')[0]}`);
    return null;
  } finally {
    await page.close();
  }
}

try {
  const contexts = await Promise.all(Object.entries(VIEWPORTS).map(async ([name, viewport]) => [name,
    await browser.newContext({
      viewport, storageState: values['storage-state'], serviceWorkers: 'block', reducedMotion: 'reduce',
    })]));
  // One warm-up load, so a dev server compiles once instead of for every page at the same time.
  const warm = await contexts[0][1].newPage();
  await open(warm, routes[0].route).catch(() => { /* reported by the capture itself */ });
  await warm.close();
  // Routes one after another, both sizes at once. The order also keeps the CSS cascade stable.
  for (const r of routes) {
    const shots = await Promise.all(contexts.map(([name, context]) => capture(context, name, r)));
    for (const shot of shots.filter(Boolean)) {
      shell[shot.slug] ??= shot.shell;
      for (const sheet of shot.found) {
        if (sheet.css.trim() && !sheets.has(sheet.css)) sheets.set(sheet.css, sheet);
      }
    }
  }

  const assets = new Map();
  const skipped = [];
  const api = await browser.newContext();
  const inline = async (url) => {
    if (assets.has(url)) return assets.get(url);
    let out = null;
    const ext = path.extname(new URL(url).pathname).slice(1).toLowerCase();
    if (MIME[ext]) {
      const r = await api.request.get(url).catch(() => null);
      const buf = r?.ok() ? await r.body() : null;
      if (buf && buf.length <= MAX_ASSET) out = `data:${MIME[ext]};base64,${buf.toString('base64')}`;
    }
    if (!out) skipped.push(url);
    assets.set(url, out);
    return out;
  };

  const parts = [];
  for (const { css, base, media } of sheets.values()) {
    const refs = new Set([...css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"'\s]+))\s*\)/g)].map((m) => m[0]));
    let text = css.replace(/@charset[^;]+;/g, '');
    for (const ref of refs) {
      const target = ref.replace(/^url\(\s*["']?|["']?\s*\)$/g, '');
      if (!target || /^(data:|#)/.test(target)) continue;
      let data = null;
      try { data = await inline(new URL(target, base).href); } catch { /* not a URL */ }
      text = text.split(ref).join(data ? `url("${data}")` : 'url("data:,")');
    }
    parts.push(media && media !== 'all' ? `@media ${media} {\n${text}\n}` : text);
  }
  const kit = parts.join('\n');
  if (!Object.keys(shell).length || !kit.trim()) throw new Error('nothing was captured');
  await writeFile(path.join(outDir, 'kit.css'), kit);
  await writeFile(path.join(outDir, 'shell.json'), JSON.stringify(shell, null, 2));
  await writeFile(path.join(outDir, 'origin.txt'), new URL(baseUrl).origin); // build-report fetches mock images from here
  console.log(`kit.css: ${sheets.size} stylesheets, ${Math.round(kit.length / 1024)} KB`);
  if (skipped.length) console.log(`left out (too large, missing or not an asset): ${skipped.join(', ')}`);
} catch (err) {
  failed = true;
  console.error(`FAILED: ${err.message}`);
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
