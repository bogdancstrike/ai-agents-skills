// Finds a Playwright that can start Chromium: the project's own, then NODE_PATH, the global npm folder and the npx cache.
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

function roots() {
  const list = [process.cwd()];
  try { list.push(path.dirname(execFileSync('npm', ['root', '-g'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim())); } catch { /* no npm */ }
  const npx = path.join(os.homedir(), '.npm', '_npx');
  try { list.push(...readdirSync(npx).map((d) => path.join(npx, d))); } catch { /* no npx cache */ }
  return list;
}

export async function launch() {
  for (const root of roots()) {
    const require = createRequire(path.join(root, 'noop.js'));
    for (const name of ['playwright', '@playwright/test', 'playwright-core']) {
      let chromium;
      try { ({ chromium } = require(name)); } catch { continue; }
      for (const options of [{}, { channel: 'chrome' }]) {
        try { return await chromium.launch(options); } catch { /* its browser is not installed: try the next */ }
      }
    }
  }
  return null;
}
