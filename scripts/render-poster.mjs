// Renders public/brand/kinetic-poster.webp from the real scene: sculpture only, transparent background.
// Usage: npm run dev (in another terminal), then npm run poster
import { chromium } from 'playwright';
import { readdir, writeFile } from 'node:fs/promises';

const base = process.env.BASE_URL || 'http://127.0.0.1:8770';
const chunk = (await readdir('dist/assets')).find(name => /^scene-.*\.js$/.test(name));
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  await page.goto(`${base}/favicon.svg`);
  const data = await page.evaluate(async src => {
    const { mountScene } = await import(src);
    const canvas = document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas');
    canvas.getBoundingClientRect = () => ({ width: 1600, height: 900 });
    return new Promise((done, fail) => mountScene({
      canvas, reducedMotion: true,
      // Read in the same task as the render, before the drawing buffer is cleared.
      onReady: () => done(canvas.toDataURL('image/webp', 0.9)),
      onFailure: () => fail(new Error('WebGL unavailable')),
    }));
  }, `/assets/${chunk}`);
  if (!data.startsWith('data:image/webp')) throw new Error('Browser did not encode WebP');
  await writeFile('public/brand/kinetic-poster.webp', Buffer.from(data.split(',')[1], 'base64'));
} finally {
  await browser.close();
}
