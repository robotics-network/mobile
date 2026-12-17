import { HUB, ROOT } from './config';
import { slugOf } from './links';

// The public list of networks: the same call the website's network picker makes (GET /api/v1/networks).
export type Network = { id: string; slug: string; name: string; city?: string; region?: string; tagline?: string; url: string; active: boolean; founding?: unknown; domain?: string };

export async function fetchNetworks(signal?: AbortSignal): Promise<Network[]> {
  const res = await fetch(`${HUB}/api/v1/networks`, { signal, headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`Could not load networks (${res.status})`);
  const data = await res.json();
  const list: any[] = Array.isArray(data?.networks) ? data.networks : [];
  return list.map((n) => {
    const host = (() => { try { return new URL(n.url).hostname.toLowerCase(); } catch { return ''; } })();
    const custom = host && host !== ROOT && !host.endsWith('.' + ROOT) ? host : undefined;
    return { ...n, slug: slugOf(n.url, ROOT) || n.id, domain: custom, active: n.active !== false };
  });
}

export function sortForPicker(list: Network[], query: string): Network[] {
  const q = query.trim().toLowerCase();
  return list
    .filter((n) => !q || [n.name, n.city, n.region, n.slug].some((s) => (s || '').toLowerCase().includes(q)))
    .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name));
}
