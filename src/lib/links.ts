// Where a link goes. Pure functions (no React Native imports) so `npm test` runs them in plain Node.
//
// The app shows robotics.network itself: every page of every network opens inside the app, so a feature
// that ships on the website is in the app the same minute (.claude/skills/mobile-lockstep/SKILL.md). Links to other sites open
// in the in-app browser, and mail, phone and map links open the phone's own apps.

export type Where = 'stay' | 'browser' | 'system';

const SYSTEM = /^(mailto|tel|sms|maps|geo|facetime|itms-apps|market):/i;
// Pages the web view handles itself: about:blank, blob: and data: downloads made by the page.
const INTERNAL = /^(about|blob|data|javascript):/i;

function parse(url: string): URL | null {
  try { return new URL(url); } catch { return null; }
}

// robotics.network, any city (austin.robotics.network) and research.robotics.network are ours. `extra`
// holds a network's custom domain (Settings → Domain), learned from the network list.
export function isOurs(url: string, root: string, extra: string[] = []): boolean {
  const u = parse(url);
  if (!u || u.protocol !== 'https:') return false;
  const h = u.hostname.toLowerCase();
  return h === root || h.endsWith('.' + root) || extra.includes(h);
}

export function classify(url: string, root: string, extra: string[] = []): Where {
  if (INTERNAL.test(url)) return 'stay';
  if (SYSTEM.test(url)) return 'system';
  if (isOurs(url, root, extra)) return 'stay';
  const u = parse(url);
  if (u && (u.protocol === 'https:' || u.protocol === 'http:')) return 'browser';
  return 'system';
}

// The network a page belongs to: austin.robotics.network → "austin". The hub and research host have none.
export function slugOf(url: string, root: string): string | null {
  const u = parse(url);
  if (!u) return null;
  const h = u.hostname.toLowerCase();
  if (!h.endsWith('.' + root)) return null;
  const sub = h.slice(0, -(root.length + 1));
  if (!sub || sub.includes('.') || sub === 'www' || sub === 'research') return null;
  return sub;
}

export function networkUrl(root: string, slug: string, view = 'home'): string {
  return `https://${slug}.${root}/app#${view}`;
}

// Is this page the members' app (/app)? Only there does the native tab bar show.
export function isAppPage(url: string): boolean {
  const u = parse(url);
  return !!u && (u.pathname === '/app' || u.pathname.startsWith('/app/'));
}

// The view in an /app URL: /app#event/42 → "event".
export function viewOf(url: string): string {
  const u = parse(url);
  if (!u) return 'home';
  return (u.hash.slice(1) || 'home').split('/')[0] || 'home';
}

// A link that opened the app from outside (a universal link, an Android App Link or the
// roboticsnetwork:// scheme) → the https page to show, or null when it is not one of ours.
//   https://austin.robotics.network/app#events  → the same URL
//   roboticsnetwork://austin/app#events          → https://austin.robotics.network/app#events
//   roboticsnetwork://open?url=<https url>       → that URL, when it is ours
export function fromDeepLink(link: string, root: string, scheme: string): string | null {
  if (!link) return null;
  if (/^https:/i.test(link)) return isOurs(link, root) ? link : null;
  if (!link.toLowerCase().startsWith(scheme.toLowerCase() + '://')) return null;
  const rest = link.slice(scheme.length + 3);
  if (rest.startsWith('open')) {
    const u = parse('https://x/' + rest);
    const target = u?.searchParams.get('url') || '';
    return isOurs(target, root) ? target : null;
  }
  const m = /^([a-z0-9-]{1,32})(\/.*)?$/i.exec(rest.split('#')[0].split('?')[0]);
  if (!m) return null;
  const after = rest.slice(m[1].length) || '/app';
  const url = `https://${m[1].toLowerCase()}.${root}${after.startsWith('/') ? after : '/' + after}`;
  return isOurs(url, root) ? url : null;
}
