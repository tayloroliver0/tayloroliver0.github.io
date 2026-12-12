// Renders the share cards and icons into assets/.
// First time: cd tools, then npm install. After any edit: npm run cards
// Uses the Google Chrome already installed on this computer.
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const assets = path.join(__dirname, '..', 'assets');
const cards = [
  ['card-main.html', 'og.png'],
  ['card-hightower.html', 'hightower-og.png'],
];
// Phones round the touch icon themselves, so it is a full square. Its mark is the
// favicon without the round tile, centered and kept inside the middle 80%.
const svg = fs.readFileSync(path.join(assets, 'favicon.svg'), 'utf8');
const tile = '<circle cx="32" cy="32" r="32" fill="#B4492C"/>';
if (!svg.includes(tile)) throw new Error('The round tile in favicon.svg changed. Update it in render.js too.');
const touch = svg.replace(tile, '').replace('viewBox="0 0 64 64"', 'viewBox="0.5 0 64 64"');
const icons = [
  ['favicon-32.png', 32, 32, 'transparent', svg],
  ['apple-touch-icon.png', 180, 172, '#B4492C', touch],
];

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] });
  for (const [html, png] of cards) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.goto(pathToFileURL(path.join(__dirname, html)).href);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(assets, png) });
    console.log('assets/' + png);
    await page.close();
  }
  for (const [png, size, mark, background, art] of icons) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<style>body{margin:0;height:${size}px;display:grid;place-items:center;background:${background}}svg{display:block;width:${mark}px;height:${mark}px}</style>${art}`);
    await page.screenshot({ path: path.join(assets, png), omitBackground: true });
    console.log('assets/' + png);
    await page.close();
  }
  // favicon.ico, for tools that ask for it by name: the same mark at 16, 32 and 48px
  const shots = [];
  for (const size of [16, 32, 48]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
    shots.push([size, await page.screenshot({ omitBackground: true })]);
    await page.close();
  }
  const head = Buffer.alloc(6 + 16 * shots.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(shots.length, 4);
  let offset = head.length;
  shots.forEach(([size, png], i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(png.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  fs.writeFileSync(path.join(__dirname, '..', 'favicon.ico'), Buffer.concat([head, ...shots.map(s => s[1])]));
  console.log('favicon.ico');
  await browser.close();
})();
