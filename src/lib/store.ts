import * as SecureStore from 'expo-secure-store';

// The one thing the app keeps on the phone: the network you last used (sign-in lives in the web view's
// cookies, exactly as on the website).
export type SavedNetwork = { slug: string; name: string; domain?: string };
const KEY = 'rn.network';

export async function loadNetwork(): Promise<SavedNetwork | null> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v.slug === 'string' ? v : null;
  } catch { return null; }
}

export async function saveNetwork(n: SavedNetwork | null): Promise<void> {
  try {
    if (n) await SecureStore.setItemAsync(KEY, JSON.stringify(n));
    else await SecureStore.deleteItemAsync(KEY);
  } catch { /* the app still works; it asks again next time */ }
}
