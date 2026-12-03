// Render any page that exposes window.render(t) to PNG frames.
// Usage: node render_page.js PAGE.html "query" OUT_DIR SECONDS [fps=30] [width=1080] [height=1920]
// Example: node render_page.js map3d.html "mode=full&b=/abs/map3d.bundle.js" out 8 30
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const [pageFile, query, out, secs, fpsArg, wArg, hArg] = process.argv.slice(2);
  if (!pageFile || !out || !secs) { console.error('usage: node render_page.js PAGE.html "query" OUT_DIR SECONDS [fps] [w] [h]'); process.exit(1); }
  const fps = +(fpsArg || 30), W = +(wArg || 1080), H = +(hArg || 1920);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('PAGE ERROR:', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('CONSOLE:', m.text()); });
  await page.goto('file://' + path.resolve(__dirname, pageFile) + (query ? '?' + query : ''));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => typeof window.render === 'function', null, { timeout: 30000 });
  const n = Math.max(1, Math.round(+secs * fps));
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.render(t), i / fps);
    await page.screenshot({ path: path.join(out, 'f_' + String(i).padStart(4, '0') + '.png') });
  }
  await browser.close();
  console.log('frames', n);
})();
