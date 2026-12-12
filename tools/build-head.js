// ============================================================
// DOMAIN: the live address. After changing it, run: npm run head
// Start with https:// and leave no slash at the end.
const DOMAIN = 'https://tayloroliver0.github.io';
// ============================================================

// Rewrites the block between the HEAD TAGS markers in each page.
const fs = require('fs');
const path = require('path');

const pages = [
  {
    file: 'index.html',
    url: '/',
    title: 'Oliver Taylor, AI workflow and systems builder',
    description: 'I build AI systems that fix messy business operations. KITE, Hightower Castle, and more.',
    image: '/assets/og.png',
    alt: 'Oliver Taylor. I build AI systems that fix messy business operations.',
  },
  {
    file: 'hightower.html',
    url: '/hightower.html',
    title: 'Hightower Castle: an AI inquiry assistant and CRM',
    description: 'An AI inquiry assistant and CRM that answers guests around the clock.',
    image: '/assets/hightower-og.png',
    alt: 'Case study: Hightower Castle. An AI inquiry assistant and CRM that answers guests around the clock.',
  },
];

if (!/^https:\/\/[^/\s]+$/.test(DOMAIN)) {
  console.error('DOMAIN must look like https://example.com, with no slash at the end.');
  process.exit(1);
}

const START = '<!-- HEAD TAGS START: written by tools/build-head.js. Set DOMAIN there, not here. -->';
const END = '<!-- HEAD TAGS END -->';

for (const p of pages) {
  const block = `${START}
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.description}">
<meta property="og:image" content="${DOMAIN}${p.image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${p.alt}">
<meta property="og:url" content="${DOMAIN}${p.url}">
<meta name="twitter:card" content="summary_large_image">
${END}`;
  const file = path.join(__dirname, '..', p.file);
  const html = fs.readFileSync(file, 'utf8');
  const from = html.indexOf(START);
  const to = html.indexOf(END);
  if (from < 0 || to < from) throw new Error('HEAD TAGS markers missing in ' + p.file);
  fs.writeFileSync(file, html.slice(0, from) + block + html.slice(to + END.length));
  console.log(p.file + ' -> ' + DOMAIN + p.url);
}
