import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { iconXml, TABS } from '../lib/tabs';
import type { Palette } from '../lib/theme';

type Props = { view: string; colors: Palette; onPick: () => void };

export function TabBar({ view, colors, onPick }: Props) {
  const insets = useSafeAreaInsets();
  const home = TABS[0];
  const selected = view === home.view;
  const tint = selected ? colors.accent : colors.fg;
  return (
    <View style={[styles.bar, { backgroundColor: colors.bg, paddingBottom: Math.max(insets.bottom, 8) }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        accessibilityLabel={home.label}
        onPress={() => { Haptics.selectionAsync().catch(() => {}); onPick(); }}
        style={({ pressed }) => [styles.pill, { backgroundColor: pressed ? colors.accentSoft : colors.panel,
          borderColor: selected ? colors.accent : colors.line }]}
      >
        <SvgXml xml={iconXml(home)} width={21} height={21} color={tint} accessible={false} />
        <Text maxFontSizeMultiplier={2} style={[styles.label, { color: tint }]}>{home.label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { alignItems: 'center', paddingTop: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 18,
    paddingVertical: 6, minHeight: 48, borderWidth: 1, borderRadius: 99 },
  label: { fontSize: 14, fontWeight: '600' },
});
