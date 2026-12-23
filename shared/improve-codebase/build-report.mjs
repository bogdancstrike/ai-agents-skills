#!/usr/bin/env node
// Turns a report draft into one self-contained file, checks it, and opens it in the browser once it passes.
// Usage (from the repo root): node build-report.mjs <draft.html> <out.html> [--ui <captured-ui-dir>] [--no-open]
import { spawn } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { launch } from './browser.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { ui: { type: 'string' }, 'no-open': { type: 'boolean', default: false } },
});
const [draftPath, outArg] = positionals;
if (!draftPath || !outArg) {
  console.error('Usage: build-report.mjs <draft.html> <out.html> [--ui <dir>] [--no-open]');
  process.exit(2);
}
const outPath = path.resolve(outArg);
const draftDir = path.dirname(path.resolve(draftPath));
const problems = [];
let draft = (await readFile(draftPath, 'utf8')).replace(/<!--(?!UI_KIT-->)[\s\S]*?-->/g, ''); // the template's notes
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' };

const left = [...new Set(draft.match(/\{\{[^{}]+\}\}/g) || [])].filter((p) => /^\{\{[A-Z0-9_:]+\}\}$/.test(p));
if (left.length) problems.push(`unfilled placeholders: ${left.join(' ')}`);

// Every `path:line` the report cites must exist in the repo.
const cited = new Set([...draft.matchAll(/<code>\s*([^<>\s:]+\.[A-Za-z0-9]+):(\d+)(?:[-–](\d+))?\s*<\/code>/g)].map((m) => `${m[1]}\0${m[3] || m[2]}`));
for (const entry of cited) {
  const [file, line] = entry.split('\0');
  const text = await readFile(path.resolve(file), 'utf8').catch(() => null);
  if (text === null) problems.push(`cited file not found from ${process.cwd()}: ${file}`);
  else if (Number(line) < 1 || Number(line) > text.split('\n').length) problems.push(`${file} has no line ${line}`);
}

// Images: "/x" comes from the running app (mocks), anything else from beside the draft.
let kit = '';
let origin = '';
if (values.ui) {
  const css = await readFile(path.join(values.ui, 'kit.css'), 'utf8');
  const shells = JSON.parse(await readFile(path.join(values.ui, 'shell.json'), 'utf8'));
  origin = await readFile(path.join(values.ui, 'origin.txt'), 'utf8').then((t) => t.trim(), () => '');
  for (const [, name] of draft.matchAll(/<template[^>]*data-shell="([^"]*)"/g)) {
    if (!shells[name]) problems.push(`mock uses data-shell="${name}", but only these were captured: ${Object.keys(shells).join(', ')}`);
  }
  const attr = JSON.stringify(shells).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  kit = `<template id="ui-kit" data-shell="${attr}"><style>${css.replace(/<\/style/gi, '<\\/style')}</style></template>`;
} else if (/<template[^>]*data-mock/.test(draft)) {
  problems.push('the draft has mocks but no --ui folder was given');
}
for (const src of new Set([...draft.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/g)].map((m) => m[1]))) {
  if (/^(data:|https?:)/.test(src)) continue;
  let type, bytes;
  if (src.startsWith('/') && origin) {
    const res = await fetch(new URL(src, origin)).catch(() => null);
    if (res?.ok) { type = res.headers.get('content-type') || ''; bytes = Buffer.from(await res.arrayBuffer()); }
  } else {
    type = MIME[path.extname(src).slice(1).toLowerCase()];
    bytes = await readFile(path.resolve(draftDir, src)).catch(() => null);
  }
  if (!bytes || !type?.startsWith('image/')) { problems.push(`image not found: ${src}`); continue; }
  draft = draft.replaceAll(` src="${src}"`, () => ` src="data:${type};base64,${bytes.toString('base64')}"`);
}
await mkdir(path.dirname(outPath), { recursive: true });
await writeFile(outPath, draft.replace('<!--UI_KIT-->', () => kit));

const browser = await launch();
if (!browser) {
  console.log('note: no working Playwright found, so the page was not rendered. Look at it with a browser tool before relying on it.');
} else {
  const checkDir = path.join(path.dirname(outPath), 'check');
  await rm(checkDir, { recursive: true, force: true });
  await mkdir(checkDir, { recursive: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
    await page.goto(pathToFileURL(outPath).href, { waitUntil: 'load' });
    await page.waitForFunction(() => window.reportReady, null, { timeout: 20_000 })
      .catch(() => problems.push('diagrams did not finish drawing (no network, or a Mermaid syntax error)'));
    problems.push(...await page.evaluate(() => {
      const out = [];
      for (const a of document.querySelectorAll('a[href^="#"]')) {
        if (!document.getElementById(a.getAttribute('href').slice(1))) out.push(`link to missing section ${a.getAttribute('href')}`);
      }
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id);
      const twice = new Set(ids.filter((id, i) => id && !id.startsWith('mermaid') && ids.indexOf(id) !== i && !document.getElementById(id).closest('svg')));
      for (const id of twice) out.push(`id "${id}" is used twice`);
      for (const f of document.querySelectorAll('article.finding')) {
        if (!f.querySelector('.visual')?.textContent.trim() && !f.querySelector('.visual :is(img, svg, iframe)')) out.push(`finding "${f.id}" has no visual`);
        if (!document.querySelector(`.index a[href="#${f.id}"]`)) out.push(`finding "${f.id}" is missing from the table at the top`);
      }
      for (const el of document.querySelectorAll('.visual *')) {
        if (el.closest('svg, pre, .scroll') || !el.textContent.trim()) continue;
        if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'hidden' && el.clientWidth) out.push(`cut off: "${el.textContent.trim().slice(0, 50)}"`);
      }
      return out;
    }));
    const frames = page.locator('.mock iframe');
    for (let i = 0; i < await frames.count(); i += 1) {
      const m = await frames.nth(i).evaluate((el) => {
        const d = el.contentDocument.documentElement;
        return { title: el.title, wide: d.scrollWidth - el.clientWidth, tall: Math.max(d.scrollHeight, el.contentDocument.body.scrollHeight) - el.clientHeight };
      });
      if (m.wide > 1) problems.push(`mock "${m.title}" is ${m.wide}px wider than its frame`);
      if (m.tall > 1) console.log(`note: mock "${m.title}" continues ${m.tall}px below its frame`);
    }
    const findings = page.locator('article.finding');
    for (let i = 0; i < await findings.count(); i += 1) {
      await findings.nth(i).screenshot({ path: path.join(checkDir, `finding-${i + 1}.png`) });
    }
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      if (w > width + 1) problems.push(`the report scrolls sideways at ${width}px (${w}px)`);
    }
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({ path: path.join(checkDir, 'top.png') });
    console.log(`pictures to look at: ${checkDir} (top.png, ${await findings.count()} finding(s))`);
  } finally {
    await browser.close();
  }
}

console.log(`report: ${outPath}`);
if (problems.length) {
  console.error(`\nNot opened. ${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('checks passed');
if (!values['no-open']) {
  const [cmd, args] = process.platform === 'darwin' ? ['open', [outPath]]
    : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', outPath]] : ['xdg-open', [outPath]];
  const child = spawn(cmd, args, { detached: true, stdio: 'ignore' });
  child.on('error', () => console.error(`could not open a browser; open ${outPath} by hand`));
  child.on('spawn', () => { console.log('opening it in the browser'); child.unref(); });
}
