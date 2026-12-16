// Erzeugt die PNG-Icons (Web und Android) aus www/icons/logo.svg.
// Aufruf: node scripts/generate-icons.mjs  (benötigt Playwright mit Chromium)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const logo = readFileSync(join(root, 'www/icons/logo.svg'), 'utf8');
// Nur Kreuz und EKG-Linie (für Android-Adaptive-Icons und maskierbare Icons)
const mark = logo.replace(/<rect[^>]*\/>/, '');
const RED = '#C8161F';

const jobs = [];
const web = (size, file, html) => jobs.push({ size, file: join(root, 'www/icons', file), html });
const full = (size) => `<div style="width:${size}px;height:${size}px">${logo.replace('<svg', `<svg width="${size}" height="${size}"`)}</div>`;
const square = (size, scale, bg = RED) =>
  `<div style="width:${size}px;height:${size}px;background:linear-gradient(#E8303A,#B3121C);display:grid;place-items:center">${mark.replace('<svg', `<svg width="${size * scale}" height="${size * scale}"`)}</div>`;
const round = (size) => `<div style="width:${size}px;height:${size}px;border-radius:50%;overflow:hidden">${square(size, 0.95)}</div>`;
const fg = (size) => `<div style="width:${size}px;height:${size}px;display:grid;place-items:center">${mark.replace('<svg', `<svg width="${size * 0.62}" height="${size * 0.62}"`)}</div>`;

web(180, 'icon-180.png', square(180, 0.9));
web(192, 'icon-192.png', full(192));
web(512, 'icon-512.png', full(512));
web(512, 'icon-maskable-512.png', square(512, 0.72));

const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, f] of Object.entries(dens)) {
  const dir = join(root, 'resources/android/res', `mipmap-${d}`);
  const s = Math.round(48 * f);
  jobs.push({ size: s, file: join(dir, 'ic_launcher.png'), html: full(s) });
  jobs.push({ size: s, file: join(dir, 'ic_launcher_round.png'), html: round(s), transparent: true });
  const a = Math.round(108 * f);
  jobs.push({ size: a, file: join(dir, 'ic_launcher_foreground.png'), html: fg(a), transparent: true });
}
jobs.push({ size: 480, file: join(root, 'resources/android/res/drawable/splash.png'), html: `<div style="width:480px;height:480px;background:#F2F4F7;display:grid;place-items:center">${logo.replace('<svg', '<svg width="200" height="200"')}</div>` });

const browser = await chromium.launch();
const page = await browser.newPage();
for (const j of jobs) {
  mkdirSync(dirname(j.file), { recursive: true });
  await page.setViewportSize({ width: j.size, height: j.size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${j.html}</body></html>`);
  await page.screenshot({ path: j.file, omitBackground: true, clip: { x: 0, y: 0, width: j.size, height: j.size } });
}
await browser.close();
console.log(`${jobs.length} Icons erzeugt.`);
