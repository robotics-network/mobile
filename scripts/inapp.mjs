#!/usr/bin/env node
// Drive the website the way the app shows it, in a desktop Chromium: phone size, the app's user agent and a
// stand-in for the app's bridge (window.ReactNativeWebView) that records every message the page sends.
// Proves the website side of lockstep without a phone: html.in-app is set, the web tab bar and the install
// banner are hidden, each tab sends the right "nav" message, theme and share go through the bridge.
//
//   node scripts/inapp.mjs --base http://austin.robotics.test:8787 [--storage people-member.json]
//        [--views home,chat,asks,events,messages] [--shots /tmp/inapp] [--dark]
//        [--resolver 'MAP robotics.test 127.0.0.1, MAP *.robotics.test 127.0.0.1']
// Needs Playwright (pre-installed in Claude's cloud sessions; elsewhere `npm i -D playwright`).
// Exit 1 when a check fails. Screenshots: <shots>/inapp-<view>.png.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const flag = (k) => process.argv.includes('--' + k);
const base = arg('base');
if (!base) { console.error('usage: node scripts/inapp.mjs --base <city URL> [--storage state.json]'); process.exit(2); }
const views = arg('views', 'home,chat,asks,events,messages').split(',');
const shots = arg('shots', '/tmp/inapp');
mkdirSync(shots, { recursive: true });

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = await import('playwright')); }

const platform = arg('platform','ios');
const UA = platform === 'android' ? 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36 RoboticsNetworkApp/1.0.0 (android; bridge 2)' : 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 RoboticsNetworkApp/1.0.0 (ios; bridge 2)';
const resolver = arg('resolver', '');
const browser = await chromium.launch({
  ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}),
  args: ['--no-sandbox', ...(resolver ? [`--host-resolver-rules=${resolver}`] : []), `--unsafely-treat-insecure-origin-as-secure=${new URL(base).origin}`],
});
const ctx = await browser.newContext({
  userAgent: UA, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
  ...(arg('storage') ? { storageState: arg('storage') } : {}),
});
// The same things the app injects before the page's own scripts (src/lib/bridge.ts injectedBefore).
await ctx.addInitScript((platform) => {
  window.__appMessages = [];
  window.ReactNativeWebView = { postMessage: (m) => window.__appMessages.push(JSON.parse(m)) };
  window.RNApp = { platform, version: '1.0.0', bridge: 2 };
}, platform);
if (flag('dark')) await ctx.addCookies([{ name: 'rn_theme', value: 'dark', url: base }]);
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

let fails = 0;
const ok = (name, cond, extra = '') => { console.log(cond ? '✓' : '✗', name, extra); if (!cond) fails++; };

await page.goto(base.replace(/\/$/, '') + '/app#home', { waitUntil: 'networkidle' });
ok('html.in-app is set from the user agent', await page.evaluate(() => document.documentElement.classList.contains('in-app')));
ok('the theme reached the app', await page.evaluate(() => window.__appMessages.some((m) => m.type === 'theme')));

for (const v of views) {
  await page.evaluate((view) => { location.hash = '#' + view; }, v);
  await page.waitForFunction((view) => window.__appMessages.some((m) => m.type === 'nav' && m.view === view), v, { timeout: 8000 }).catch(() => {});
  const r = await page.evaluate((view) => {
    const vis = (el) => !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().height > 0;
    const nav = [...window.__appMessages].reverse().find((m) => m.type === 'nav');
    return { nav, webTabbar: vis(document.getElementById('tabbar')), install: vis(document.querySelector('.rn-inst')), view };
  }, v);
  ok('notification and chat dots reach the app', typeof r.nav?.dots?.notifications === 'boolean' && typeof r.nav?.dots?.chat === 'boolean');
  ok(`#${v}: the app is told this view`, r.nav?.view === v, JSON.stringify(r.nav || {}));
  ok(`#${v}: the web tab bar is hidden (the app draws it)`, !r.webTabbar);
  ok(`#${v}: no "Get the app" banner inside the app`, !r.install);
  await page.screenshot({ path: `${shots}/inapp-${v}.png` });
}

// Use the same fixed commands as the phone. Exercise a real page transition
// and a reload where ordinary browser Back would leave the app.
const native = action => page.evaluate(a => window.dispatchEvent(new Event(a)), action);
const waitNav = (view) => page.waitForFunction(v =>
  window.__appMessages.filter(m=>m.type==='nav').at(-1)?.view===v, view, {timeout:10000});
await native('rn-home');
await waitNav('home');
await page.click('#navToggle');
await waitNav('menu');
await native('rn-back');
await waitNav('home');
ok('Android Back closes the menu first', !await page.isVisible('#scrim'));
await page.click('#navToggle');
await page.click('#menu a[href="#events"]');
await waitNav('events');
ok('Events shows the website Back button', await page.isVisible('#appBack'));
await native('rn-back');
await waitNav('home');
ok('Back returns to Home', !await page.isVisible('#appBack'));
if (views.includes('chat')) {
  await page.evaluate(() => { location.hash = '#chat/general'; });
  await page.waitForSelector('#chat.in-channel');
  await page.waitForFunction(() => window.__appMessages.filter(m=>m.type==='nav').at(-1)?.hidden.includes('home'));
  await native('rn-back');
  await page.waitForSelector('#chat:not(.in-channel)');
  await page.waitForFunction(() => !window.__appMessages.filter(m=>m.type==='nav').at(-1)?.hidden.includes('home'));
  ok('Back from chat restores the channel list and Home', await page.isVisible('#chat'));
}
// Start outside the app. A same-document hash change keeps Chat in the
// history even across reloads in some engines, which is a valid Back target.
await page.goto('about:blank');
await page.goto(base.replace(/\/$/, '') + '/app#events');
await waitNav('events');
await page.waitForSelector('#evHere');
await native('rn-back');
await waitNav('home');
ok('fresh Events link stays in the app on Back', page.url().endsWith('/app#home'));

// Share goes to the phone's share sheet through the bridge (public/js/share.js).
const shared = await page.evaluate(async () => {
  try { const m = await import('/js/share.js'); await m.shareSheet({ url: location.origin + '/', title: 'Test', surface: 'inapp-check' }); } catch (e) { return 'error: ' + e.message; }
  return window.__appMessages.find((m) => m.type === 'share') || null;
});
ok('share opens the phone share sheet through the bridge', !!shared && typeof shared === 'object' && shared.url?.startsWith('http'), JSON.stringify(shared));
ok('no JavaScript errors', errors.length === 0, errors.join(' | '));

await browser.close();
console.log(fails ? `${fails} check(s) failed` : `in-app: all passed (screenshots in ${shots})`);
process.exit(fails ? 1 : 0);
