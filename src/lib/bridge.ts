// The bridge between the website and the app. Pure functions, tested in test/bridge.test.ts.
//
// Website → app: public/js/tabbar.js on robotics.network posts small JSON messages through
// window.ReactNativeWebView.postMessage when it runs inside the app (.claude/skills/mobile-lockstep/SKILL.md).
// App → website: navigate, or ask the page to activate its own Back control.
//
// BRIDGE_VERSION goes up when a message changes shape. The website reads window.RNApp.bridge and keeps
// answering older versions, because people update apps slowly.

export const BRIDGE_VERSION = 2;

export type NavMessage = { type: 'nav'; view: string; dots: { chat: boolean; messages: boolean; notifications?: boolean }; hidden: string[] };
export type ThemeMessage = { type: 'theme'; dark: boolean };
export type ShareMessage = { type: 'share'; url: string; title: string };
export type BridgeMessage = NavMessage | ThemeMessage | ShareMessage;

const VIEW = /^[a-z][a-z0-9-]{0,31}$/;

// Anything malformed, too big or unknown is dropped (the page is a web page: treat it as untrusted input).
export function parseMessage(raw: string): BridgeMessage | null {
  if (typeof raw !== 'string' || raw.length > 4096) return null;
  let m: any;
  try { m = JSON.parse(raw); } catch { return null; }
  if (!m || typeof m !== 'object') return null;
  if (m.type === 'nav') {
    const view = typeof m.view === 'string' && VIEW.test(m.view) ? m.view : 'home';
    const hidden = Array.isArray(m.hidden) ? m.hidden.filter((v: unknown) => typeof v === 'string' && VIEW.test(v)).slice(0, 20) : [];
    const dots = { chat: !!m.dots?.chat, messages: !!m.dots?.messages,
      ...(typeof m.dots?.notifications === 'boolean' ? { notifications: m.dots.notifications } : {}) };
    return { type: 'nav', view, dots, hidden };
  }
  if (m.type === 'theme') return { type: 'theme', dark: !!m.dark };
  if (m.type === 'share' && typeof m.url === 'string' && /^https:\/\//.test(m.url) && m.url.length < 2048) {
    return { type: 'share', url: m.url, title: typeof m.title === 'string' ? m.title.slice(0, 200) : '' };
  }
  return null;
}

// Runs in the page before its own scripts. The website also spots the app by its user agent
// (RoboticsNetworkApp/<version>), so this is a convenience, not something the site depends on.
export function injectedBefore(platform: string, version: string): string {
  const info = JSON.stringify({ platform, version, bridge: BRIDGE_VERSION });
  return `(function(){try{window.RNApp=${info};var d=document.documentElement;if(d)d.classList.add('in-app');}catch(e){}})();true;`;
}

// Fixed message, with no interpolated URL or page-supplied code.
export const homeScript = "window.dispatchEvent(new Event('rn-home'));true;";
export const pageBackScript = "window.dispatchEvent(new Event('rn-back'));true;";

// Moves the members' app to a view without a reload (the same as tapping a link to #view).
export function goToView(view: string): string {
  const v = VIEW.test(view) ? view : 'home';
  return `(function(){if(location.hash!=='#${v}')location.hash='#${v}';else window.scrollTo({top:0,behavior:'smooth'});})();true;`;
}

export function userAgentSuffix(platform: string, version: string): string {
  return `RoboticsNetworkApp/${version} (${platform}; bridge ${BRIDGE_VERSION})`;
}
