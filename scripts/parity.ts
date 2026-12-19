// Lockstep check: is the app still a faithful copy of the website where it copies it?
//   npm run parity                 (looks for the platform repo at ../platform)
//   PLATFORM_DIR=/path npm run parity
// Checks: the tab bar (public/app.html), the colour tokens (public/css/site.css), the bridge version and
// the feature list (docs/mobile-parity.json covers every row of docs/FEATURES.md). Exit code 1 on any drift.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { BRIDGE_VERSION } from '../src/lib/bridge.ts';
import { TABS } from '../src/lib/tabs.ts';
import { CSS_VARS, dark, light } from '../src/lib/theme.ts';

const dir = resolve(process.env.PLATFORM_DIR || process.argv[2] || join(import.meta.dirname, '..', '..', 'platform'));
if (!existsSync(join(dir, 'public', 'app.html'))) {
  console.error(`parity: no platform repo at ${dir}. Clone robotics-network/platform next to this repo or set PLATFORM_DIR.`);
  process.exit(2);
}
const read = (p: string) => readFileSync(join(dir, p), 'utf8');
const problems: string[] = [];

// 1. Tab bar
const html = read('public/app.html');
const nav = /<nav class="tabbar"[\s\S]*?<\/nav>/.exec(html)?.[0] || '';
const web = [...nav.matchAll(/data-v="([a-z]+)"><span class="tpill"><svg[^>]*>([\s\S]*?)<\/svg><\/span><span class="sr">([^<]+)/g)].map((m) => ({ view: m[1], icon: m[2], label: m[3].trim() }));
if (!web.length) problems.push('tabs: could not read <nav id="tabbar"> in public/app.html (did its markup change? update scripts/parity.ts)');
if (web.map((t) => t.view).join() !== TABS.map((t) => t.view).join()) problems.push(`tabs: website has [${web.map((t) => t.view)}], app has [${TABS.map((t) => t.view)}] (src/lib/tabs.ts)`);
for (const w of web) {
  const a = TABS.find((t) => t.view === w.view);
  if (!a) continue;
  if (a.label !== w.label) problems.push(`tabs: "${w.view}" is "${w.label}" on the website, "${a.label}" in the app`);
  if (a.icon !== w.icon) problems.push(`tabs: the "${w.view}" icon changed on the website; copy it into src/lib/tabs.ts`);
}

// 2. Colour tokens
const css = read('public/css/site.css');
const block = (sel: RegExp) => { const m = sel.exec(css); if (!m) return ''; const start = m.index + m[0].length; return css.slice(start, css.indexOf('}', start)); };
const vars = (src: string) => Object.fromEntries([...src.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/gi)].map((m) => [m[1], m[2].trim().toUpperCase()]));
const lightCss = vars(block(/:root\{\s*\/\*[\s\S]*?\*\/\s*color-scheme:light;/) || block(/:root\{/));
const darkCss = vars(block(/:root\[data-theme=dark\]\{/));
for (const [name, pal, src] of [['light', light, lightCss], ['dark', dark, darkCss]] as const) {
  for (const [key, cssVar] of Object.entries(CSS_VARS)) {
    const want = src[cssVar];
    const have = (pal as any)[key]?.toUpperCase();
    if (!want) problems.push(`colours: ${cssVar} not found in the ${name} theme of public/css/site.css`);
    else if (want !== have) problems.push(`colours: ${name} ${cssVar} is ${want} on the website, ${have} in the app (src/lib/theme.ts)`);
  }
}

// 3. Bridge and feature list
const manifestPath = 'docs/mobile-parity.json';
if (!existsSync(join(dir, manifestPath))) problems.push(`features: ${manifestPath} is missing in the platform repo`);
else {
  const manifest = JSON.parse(read(manifestPath));
  if (manifest.bridge !== BRIDGE_VERSION) problems.push(`bridge: the website speaks version ${manifest.bridge}, the app ${BRIDGE_VERSION} (src/lib/bridge.ts)`);
  const rows = [...read('docs/FEATURES.md').matchAll(/^\| ([^|]+?) \|/gm)].map((m) => m[1]).filter((f) => f !== 'Feature' && !/^-+$/.test(f));
  const listed = Object.keys(manifest.features || {});
  for (const f of rows) if (!listed.includes(f)) problems.push(`features: "${f}" (docs/FEATURES.md) has no line in ${manifestPath}`);
  for (const f of listed) if (!rows.includes(f)) problems.push(`features: "${f}" in ${manifestPath} is not in docs/FEATURES.md any more`);
  const native = Object.entries(manifest.features || {}).filter(([, v]: any) => v.app === 'native');
  for (const [f, v] of native as any) if (!v.screen || !existsSync(join(import.meta.dirname, '..', v.screen))) problems.push(`features: "${f}" says native screen ${v.screen}, which this repo doesn't have`);
  const counts: Record<string, number> = {};
  for (const v of Object.values(manifest.features || {}) as any[]) counts[v.app] = (counts[v.app] || 0) + 1;
  console.log(`parity: ${rows.length} website features: ${Object.entries(counts).map(([k, n]) => `${n} ${k}`).join(', ')}`);
}

// 4. The skill is the same in both repos
const skill = '.claude/skills/mobile-lockstep/SKILL.md';
const mine = join(import.meta.dirname, '..', skill), theirs = join(dir, skill);
if (!existsSync(theirs)) problems.push(`skill: ${skill} is missing in the platform repo (copy it from this repo)`);
else if (readFileSync(theirs, 'utf8') !== readFileSync(mine, 'utf8')) problems.push(`skill: ${skill} differs between the repos; make both copies the same`);

if (problems.length) {
  console.error(`parity: ${problems.length} problem(s)\n- ` + problems.join('\n- '));
  process.exit(1);
}
console.log(`parity: tabs, colours, bridge and features match the website at ${dir}`);
