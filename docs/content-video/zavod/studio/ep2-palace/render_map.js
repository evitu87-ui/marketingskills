// Render map.html to a 1080x1920 video, frame by frame.
// Usage: node render_map.js OUT_DIR [seconds=6] [fps=30]   then encode OUT_DIR/f_%04d.png with ffmpeg.
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const out = process.argv[2];
  const seconds = +(process.argv[3] || 6), fps = +(process.argv[4] || 30);
  if (!out) { console.error('usage: node render_map.js OUT_DIR [seconds] [fps]'); process.exit(1); }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'map.html'));
  await page.evaluate(() => document.fonts.ready);
  const n = Math.round(seconds * fps);
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => window.render(t), i / fps);
    await page.screenshot({ path: path.join(out, 'f_' + String(i).padStart(4, '0') + '.png') });
  }
  await browser.close();
  console.log('frames', n);
})();
