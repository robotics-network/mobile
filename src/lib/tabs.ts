import type { NavMessage } from './bridge';

// The tab bar. A copy of the phone tab bar on the website (public/app.html, <nav id="tabbar">):
// same views, same names, same icons, same order. `npm run parity` fails when they drift apart.
// To change a tab, change the website first, then copy it here.

export type Tab = { view: string; label: string; icon: string };

export const TABS: Tab[] = [
  { view: 'home', label: 'Home', icon: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>' },
];

export function iconXml(tab: Tab): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${tab.icon}</svg>`;
}

// Until the site sends its first nav message it owns all navigation (including
// when an older version of the website is cached).
export function navigationMode(nav: NavMessage | null, width: number) {
  return {
    home: !!nav && width <= 900 && !nav.hidden.includes('home'),
    pageBack: !!nav && nav.view !== 'home' && width <= 900,
  };
}
