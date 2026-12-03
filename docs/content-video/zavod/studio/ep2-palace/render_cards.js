// Render one graphic scene of cards.html to PNG frames (1080x1920).
// Usage: node render_cards.js SCENE(5|6|7) ASSETS_DIR OUT_DIR SECONDS [fps=30] [cues "2.4,5.7,8.2"]
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const [scene, assets, out, secs, fpsArg, cues] = process.argv.slice(2);
  if (!scene || !assets || !out || !secs) { console.error('usage: node render_cards.js SCENE ASSETS_DIR OUT_DIR SECONDS [fps]'); process.exit(1); }
  const fps = +(fpsArg || 30);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'cards.html') + '?scene=' + scene + '&a=' + encodeURIComponent(path.resolve(assets)) + (cues ? '&k=' + cues : ''));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
  const n = Math.round(+secs * fps);
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => window.render(t), i / fps);
    await page.screenshot({ path: path.join(out, 'f_' + String(i).padStart(4, '0') + '.png') });
  }
  await browser.close();
  console.log('scene', scene, 'frames', n);
})();
