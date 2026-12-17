// The tab bar. A copy of the phone tab bar on the website (public/app.html, <nav id="tabbar">):
// same views, same names, same icons, same order. `npm run parity` fails when they drift apart.
// To change a tab, change the website first, then copy it here.

export type Tab = { view: string; label: string; icon: string; dot?: 'chat' | 'messages' };

export const TABS: Tab[] = [
  { view: 'home', label: 'Home', icon: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>' },
  { view: 'chat', label: 'Chat', icon: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>', dot: 'chat' },
  { view: 'asks', label: 'Workbench', icon: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-7.5a1.5 1.5 0 0 1 3 0V12m0-5.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.3 15a1.5 1.5 0 0 1 2.4-1.8L8 15"/>' },
  { view: 'events', label: 'Events', icon: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>' },
  { view: 'messages', label: 'Messages', icon: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>', dot: 'messages' },
];

export function iconXml(tab: Tab): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${tab.icon}</svg>`;
}
