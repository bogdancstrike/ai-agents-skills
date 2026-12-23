// Finds Playwright in the project being analysed (or NODE_PATH) and starts Chromium.
import { createRequire } from 'node:module';
import path from 'node:path';

export async function launch() {
  const require = createRequire(path.join(process.cwd(), 'noop.js'));
  let chromium;
  for (const name of ['playwright', '@playwright/test', 'playwright-core']) {
    try { ({ chromium } = require(name)); break; } catch { /* try the next */ }
  }
  if (!chromium) return null;
  try { return await chromium.launch(); }
  catch { return chromium.launch({ channel: 'chrome' }); } // no bundled browser: use installed Chrome
}
