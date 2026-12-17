import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchNetworks, sortForPicker, type Network } from '../lib/networks';
import type { SavedNetwork } from '../lib/store';
import { light } from '../lib/theme';

// First launch: pick your network (city). The same list as the website's network picker. After this the
// website's own picker (in the menu) switches networks, and the app remembers the last one.
export function NetworkPicker({ onPick }: { onPick: (n: SavedNetwork) => void }) {
  const colors = light; // the website's default look (dark is a member's choice once signed in)
  const [list, setList] = useState<Network[] | null>(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [tries, setTries] = useState(0);

  useEffect(() => {
    const ac = new AbortController();
    setError('');
    fetchNetworks(ac.signal).then(setList).catch((e) => { if (!ac.signal.aborted) setError(e.message || 'Could not load networks'); });
    return () => ac.abort();
  }, [tries]);

  const shown = useMemo(() => sortForPicker(list || [], q), [list, q]);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bg }]}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.fg }]}>Pick your network</Text>
        <Text style={[styles.sub, { color: colors.fg2 }]}>robotics.network is a network of local robotics communities. Pick the city you build in; you can visit others any time.</Text>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search cities"
          placeholderTextColor={colors.mute}
          accessibilityLabel="Search cities"
          autoCorrect={false}
          clearButtonMode="while-editing"
          style={[styles.search, { color: colors.fg, backgroundColor: colors.panel, borderColor: colors.line }]}
        />
      </View>
      {error ? (
        <View style={styles.center}>
          <Text style={[styles.sub, { color: colors.fg2, textAlign: 'center' }]}>{error}. Check your connection.</Text>
          <Pressable accessibilityRole="button" onPress={() => setTries((n) => n + 1)} style={[styles.btn, { backgroundColor: colors.accent }]}>
            <Text style={{ color: colors.onaccent, fontWeight: '600', fontSize: 16 }}>Try again</Text>
          </Pressable>
        </View>
      ) : !list ? (
        <View style={styles.center}><ActivityIndicator color={colors.accent} /></View>
      ) : (
        <FlatList
          data={shown}
          keyExtractor={(n) => n.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
          ListEmptyComponent={<Text style={[styles.sub, { color: colors.mute, padding: 16 }]}>No network matches “{q}”. Start one on robotics.network.</Text>}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${item.name}${item.city ? `, ${item.city}` : ''}${item.active ? '' : ', looking for an organizer'}`}
              onPress={() => onPick({ slug: item.slug, name: item.name, domain: item.domain })}
              style={({ pressed }) => [styles.row, { backgroundColor: colors.panel, borderColor: colors.line, opacity: pressed ? 0.7 : 1 }]}
            >
              <Text style={[styles.name, { color: colors.fg }]}>{item.name}</Text>
              <Text style={[styles.meta, { color: colors.mute }]} numberOfLines={2}>
                {[item.city, item.region].filter(Boolean).join(', ')}{item.active ? '' : ' · looking for an organizer'}
              </Text>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  head: { padding: 20, paddingBottom: 12 },
  title: { fontSize: 28, fontWeight: '700' },
  sub: { fontSize: 16, lineHeight: 23, marginTop: 8 },
  search: { marginTop: 16, minHeight: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  btn: { marginTop: 20, minHeight: 48, paddingHorizontal: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  row: { borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 10 },
  name: { fontSize: 17, fontWeight: '600' },
  meta: { fontSize: 14, marginTop: 4 },
});
