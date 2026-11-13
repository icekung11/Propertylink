const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const WebSocket = require('next/dist/compiled/ws');
const { PrismaClient } = require('@prisma/client');
const { createTranslatedListingFixture } = require('./lib/translated-listing-fixture.cjs');
require('@next/env').loadEnvConfig(process.cwd());
const p = new PrismaClient(), base = process.env.AUDIT_BASE_URL || 'http://localhost:3000';
const directory = path.resolve(`.tmp-browser-thai-search-${randomUUID()}`);
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let fixture, browser, ws, passed = 0;
function check(label, value) { assert.ok(value, label); passed++; console.log('PASS ' + label); }
async function main() {
  assert.ok(['localhost', '127.0.0.1'].includes(new URL(base).hostname));
  fixture = await createTranslatedListingFixture(p);
  browser = spawn(process.env.TEST_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--disable-background-networking', '--remote-debugging-port=0', '--user-data-dir=' + directory, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let port;
  for (let i = 0; i < 300; i++) { try { port = fs.readFileSync(path.join(directory, 'DevToolsActivePort'), 'utf8').split('\n')[0]; break; } catch { await delay(100); } }
  assert.ok(port, 'Browser starts');
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(resolve => ws.once('open', resolve));
  let sequence = 0;
  const pending = new Map(), exceptions = [], listingRequests = [];
  ws.on('message', raw => {
    const data = JSON.parse(raw), entry = pending.get(data.id);
    if (entry) { pending.delete(data.id); clearTimeout(entry.timer); data.error ? entry.reject(Error(data.error.message)) : entry.resolve(data.result); }
    if (data.method === 'Runtime.exceptionThrown') exceptions.push(data.params.exceptionDetails.text);
    if (data.method === 'Network.requestWillBeSent' && data.params.request.url.includes('/api/listings?')) listingRequests.push(new URL(data.params.request.url));
  });
  const command = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++sequence, timer = setTimeout(() => { pending.delete(id); reject(Error('Browser timeout ' + method)); }, 60000);
    pending.set(id, { resolve, reject, timer });ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => { const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text); return result.result.value; };
  const wait = async (expression, label) => { for (let i = 0; i < 150; i++) { if (await evaluate(`document.readyState !== 'loading' && (${expression})`)) return; await delay(200); } throw Error('Timed out ' + label); };
  const fill = (selector, value) => evaluate(`(()=>{const input=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(value)});input.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  await command('Page.enable');await command('Runtime.enable');await command('Network.enable');
  await command('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('propertylink:guest-preferences',JSON.stringify({language:'th',currency:'THB'}))` });
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  const title = fixture.listing.contentTranslations.th.title;
  await command('Page.navigate', { url: base + '/properties?keyword=' + encodeURIComponent(title) });
  await wait(`Array.from(document.querySelectorAll('article h3')).some(heading=>heading.textContent===${JSON.stringify(title)})&&document.documentElement.lang==='th'`, 'Thai title search results');
  check('Thai title search renders the matching translated listing', true);
  await evaluate(`document.querySelector('input[name="category"][value="house"]').click()`);
  await wait(`!!document.querySelector('input[name="category"][value="house"]:checked')&&document.querySelectorAll('article').length===1`, 'Thai category filter');
  await delay(400);
  check('Thai category label submits its stable category code', listingRequests.at(-1).searchParams.get('category') === 'house');
  check('Category selection remains checked in Thai UI', await evaluate(`document.querySelector('input[name="category"][value="house"]').closest('label').textContent.includes('บ้าน')`));
  await fill('#price-min-filter', '900000');
  await wait(`document.querySelector('input[name="category"][value="house"]:checked')&&document.querySelectorAll('article').length===1`, 'combined filters');
  await delay(500);
  check('Price and Thai text/category filters combine in API requests', listingRequests.at(-1).searchParams.get('priceMin') === '900000' && listingRequests.at(-1).searchParams.get('keyword') === title);
  await command('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  check('Thai search results fit the mobile viewport', await evaluate('document.documentElement.scrollWidth<=innerWidth'));
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await command('Page.navigate', { url: base + '/?verify=thai-filter' });
  await wait(`!!document.getElementById('search-category')&&document.documentElement.lang==='th'`, 'Thai Home search');
  await evaluate(`(()=>{const select=document.getElementById('search-category');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(select,'land');select.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  await fill('#search-location', 'กรุงเทพ');
  await evaluate(`Array.from(document.querySelectorAll('button')).find(button=>button.textContent.trim()==='ค้นหาอสังหาริมทรัพย์').click()`);
  await wait(`location.pathname==='/properties'&&new URLSearchParams(location.search).get('category')==='land'`, 'Thai Home filter navigation');
  check('Thai Home search uses category code and preserves typed Thai location', await evaluate(`new URLSearchParams(location.search).get('location')==='กรุงเทพ'`));
  await wait(`!!document.querySelector('input[name="category"][value="land"]:checked')`, 'land category selection');
  check('Category selected on Home remains selected on results page', true);
  check('No uncaught browser exceptions', exceptions.length === 0);
  console.log(`Completed ${passed} Thai search browser checks.`);
  await command('Browser.close').catch(() => {});
}
main().catch(error => { console.error(error.message); process.exitCode = 1; }).finally(async () => {
  ws?.close();browser?.kill();
  if (fixture) await fixture.cleanup();await p.$disconnect();
  if (directory.startsWith(process.cwd() + path.sep + '.tmp-browser-thai-search-')) for (let i = 0; i < 10; i++) { try { fs.rmSync(directory, { recursive: true, force: true }); break; } catch { await delay(300); } }
});
