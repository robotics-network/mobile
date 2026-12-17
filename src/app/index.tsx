import { useLocalSearchParams } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Shell } from '../components/Shell';
import { NetworkPicker } from '../components/NetworkPicker';
import { ROOT } from '../lib/config';
import { isOurs, slugOf } from '../lib/links';
import { loadNetwork, saveNetwork, type SavedNetwork } from '../lib/store';

// One screen: pick a network the first time, then the app. A link that opened the app arrives as ?open=
// (see +native-intent.tsx) and wins over the saved network.
export default function Home() {
  const { open } = useLocalSearchParams<{ open?: string }>();
  const link = typeof open === 'string' && isOurs(open, ROOT) ? open : null;
  const [network, setNetwork] = useState<SavedNetwork | null | undefined>(undefined);

  useEffect(() => {
    loadNetwork().then((saved) => {
      const fromLink = link ? slugOf(link, ROOT) : null;
      setNetwork(fromLink ? { slug: fromLink, name: fromLink } : saved);
    }).finally(() => SplashScreen.hideAsync().catch(() => {}));
  }, [link]);

  if (network === undefined) return null;
  if (!network) return <NetworkPicker onPick={(n) => { saveNetwork(n); setNetwork(n); }} />;
  return <Shell network={network} startUrl={link} />;
}
