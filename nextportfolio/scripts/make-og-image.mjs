// Makes public/og.jpg, the 1200x630 picture shown when the site link is pasted into Discord, iMessage, Slack, etc.
//
// It takes a screenshot of the built home page in headless Chrome, so the picture always matches the real landing.
// Run `npm run build` first (it reads out/), then:
//
//   npm run og
//
// Needs Chrome or Edge. If it is not in a default location, set CHROME_PATH to its executable. Commit the new
// public/og.jpg afterwards. Chat apps cache link previews, so a change can take a while to show up.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'out');
const target = join(root, 'public/og.jpg');
const WIDTH = 1200;
const HEIGHT = 630;
const TAGLINE = 'Full-Stack Developer';
const LANDING_HEIGHT = 390; // px; the live page uses 75% of the screen height

if (!existsSync(join(outDir, 'index.html'))) {
  console.error('og: out/ not found. Run `npm run build` first.');
  process.exit(1);
}

const chromePath = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!chromePath) {
  console.error('og: Chrome not found. Set CHROME_PATH to the browser executable.');
  process.exit(1);
}

// Tiny static server for out/.
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.json': 'application/json', '.txt': 'text/plain' };
const server = createServer((req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  while (path.startsWith('/') || path.startsWith(sep)) path = path.slice(1);
  let file = join(outDir, path);
  if (!file.startsWith(outDir)) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const profile = mkdtempSync(join(tmpdir(), 'og-chrome-'));
const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-gpu', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let targets;
  for (let i = 0; i < 60; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.length) break; } catch {}
    await sleep(250);
  }
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result?.result?.value;

  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url: base });
  await sleep(2500);
  // A shorter landing leaves room under the name for the tagline. Then add the tagline and hide the scroll arrow;
  // neither is on the live page.
  await evaluate(`(() => {
    document.documentElement.style.setProperty('--parH', '${LANDING_HEIGHT}px');
    document.querySelector('.main__action')?.remove();
    const noEdge = document.createElement('style');
    noEdge.textContent = '.mainGrid { box-shadow: none !important; } .navHeader, nav { display: none !important; }';
    document.head.appendChild(noEdge);
    const name = document.querySelector('.headerName');
    const tag = document.createElement('div');
    tag.textContent = ${JSON.stringify(TAGLINE)};
    tag.style.cssText = 'font-family: var(--font-just-another-hand); font-size: 2.25rem; letter-spacing: .08em; margin-top: 1.1rem; text-align: center; opacity: .8;';
    name?.after(tag);
  })()`);
  await sleep(800);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
  writeFileSync(target, Buffer.from(shot.result.data, 'base64'));
  console.log(`og: wrote public/og.jpg (${WIDTH}x${HEIGHT}, ${(statSync(target).size / 1024).toFixed(0)} KB)`);
  ws.close();
} finally {
  chrome.kill();
  server.close();
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
}
process.exit(0);
