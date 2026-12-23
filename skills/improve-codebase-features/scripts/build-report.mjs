#!/usr/bin/env node
// Inlines the captured UI into a report draft, then renders and checks the result.
// Usage (from the repo root): node build-report.mjs <draft.html> <ui-dir | -> <out.html>
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from './browser.mjs';

const [draftPath, uiDir, outPath] = process.argv.slice(2);
if (!draftPath || !uiDir || !outPath) {
  console.error('Usage: build-report.mjs <draft.html> <ui-dir | -> <out.html>');
  process.exit(2);
}

const problems = [];
let draft = await readFile(draftPath, 'utf8');
const MARKER = '<!--UI_KIT-->';

let kit = '';
if (uiDir !== '-') {
  if (!draft.includes(MARKER)) problems.push(`the draft has no ${MARKER} marker`);
  const css = await readFile(path.join(uiDir, 'kit.css'), 'utf8');
  const shells = JSON.parse(await readFile(path.join(uiDir, 'shell.json'), 'utf8'));
  for (const [, name] of draft.matchAll(/<template[^>]*data-shell="([^"]*)"/g)) {
    if (!shells[name]) problems.push(`mock uses data-shell="${name}", but only these were captured: ${Object.keys(shells).join(', ')}`);
  }
  const shell = JSON.stringify(shells);
  const attr = shell.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  kit = `<template id="ui-kit" data-shell="${attr}"><style>${css.replace(/<\/style/gi, '<\\/style')}</style></template>`;

  // Captured markup points at the app's own images; a standalone file needs them inside it.
  const origin = await readFile(path.join(uiDir, 'origin.txt'), 'utf8').then((t) => t.trim(), () => '');
  const images = [...new Set([...draft.matchAll(/\ssrc="(\/[^"]+)"/g)].map((m) => m[1]))];
  await Promise.all(images.map(async (src) => {
    const res = origin ? await fetch(new URL(src, origin)).catch(() => null) : null;
    const type = res?.headers.get('content-type') || '';
    if (!res?.ok || !type.startsWith('image/')) { problems.push(`image not found: ${src} (is the app still running?)`); return; }
    const data = Buffer.from(await res.arrayBuffer()).toString('base64');
    draft = draft.replaceAll(` src="${src}"`, () => ` src="data:${type};base64,${data}"`);
  }));
} else if (/<template[^>]*data-mock/.test(draft)) {
  problems.push('the draft has mocks but no UI folder was given');
}
await writeFile(outPath, draft.replace(MARKER, () => kit)); // a function, so "$&" in CSS stays literal

const left = [...new Set(draft.match(/\{\{[A-Z_:]+\}\}/g) || [])];
if (left.length) problems.push(`unfilled placeholders: ${left.join(' ')}`);

const browser = await launch();
if (!browser) {
  problems.push('Playwright not found, so nothing was rendered: open the report in a browser tool and check it by eye');
} else {
  const checkDir = path.join(path.dirname(path.resolve(outPath)), 'check');
  await rm(checkDir, { recursive: true, force: true });
  await mkdir(checkDir, { recursive: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
    await page.goto(pathToFileURL(path.resolve(outPath)).href, { waitUntil: 'load' });
    await page.waitForTimeout(1500); // fonts and diagrams

    problems.push(...await page.evaluate(() => {
      const out = [];
      for (const a of document.querySelectorAll('a[href^="#"]')) {
        if (!document.getElementById(a.getAttribute('href').slice(1))) out.push(`link to missing section ${a.getAttribute('href')}`);
      }
      for (const f of document.querySelectorAll('article.feature')) {
        if (!f.querySelector('.mock, pre.sample')) out.push(`feature "${f.id}" has no mock or sample`);
      }
      return out;
    }));

    const frames = page.locator('.mock iframe');
    for (let i = 0; i < await frames.count(); i++) {
      const frame = frames.nth(i);
      const wide = await frame.evaluate((el) => {
        const d = el.contentDocument.documentElement;
        return d.scrollWidth > el.clientWidth + 1 ? `${el.title}: content is ${d.scrollWidth}px in a ${el.clientWidth}px frame` : '';
      });
      if (wide) problems.push(wide);
      const cut = await frame.evaluate((el) => {
        const d = el.contentDocument.documentElement;
        return Math.max(d.scrollHeight, el.contentDocument.body.scrollHeight) - el.clientHeight;
      });
      if (cut > 1) console.log(`note: mock-${i + 1} continues ${cut}px below its frame; raise data-h if that part matters`);
      await page.locator('.mock .view').nth(i).screenshot({ path: path.join(checkDir, `mock-${i + 1}.png`) });
    }
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      if (w > width + 1) problems.push(`the report scrolls sideways at ${width}px (${w}px)`);
      if (width === 1280) await page.screenshot({ path: path.join(checkDir, 'page.png'), fullPage: true });
    }
    console.log(`pictures of ${await frames.count()} mock(s) and page.png in ${checkDir}`);
  } finally {
    await browser.close();
  }
}

console.log(`report: ${path.resolve(outPath)}`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('checks passed');
