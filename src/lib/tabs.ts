import type { NavMessage } from './bridge';

// The tab bar. A copy of the phone tab bar on the website (public/app.html, <nav id="tabbar">):
// same views, same names, same icons, same order. `npm run parity` fails when they drift apart.
// To change a tab, change the website first, then copy it here.

export type Tab = { view: string; label: string; icon: string };

export const TABS: Tab[] = [
  { view: 'chat', label: 'Chat', icon: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>' },
  { view: 'home', label: 'Home', icon: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>' },
  { view: 'notifications', label: 'Notifications', icon: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>' },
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
