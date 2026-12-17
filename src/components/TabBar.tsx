import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { iconXml, TABS } from '../lib/tabs';
import type { Palette } from '../lib/theme';

type Props = { view: string; dots: { chat: boolean; messages: boolean }; hidden: string[]; colors: Palette; onPick: (view: string) => void };

// The native tab bar: the website's phone tab bar (Home, Chat, Workbench, Events, Messages), drawn
// natively so it sits above the home indicator, gives haptic feedback and reads well with VoiceOver
// and TalkBack. Tabs an admin switched off on the website are hidden here too (the bridge says which).
export function TabBar({ view, dots, hidden, colors, onPick }: Props) {
  const insets = useSafeAreaInsets();
  const tabs = TABS.filter((t) => !hidden.includes(t.view));
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: colors.panel, borderTopColor: colors.line, paddingBottom: Math.max(insets.bottom, 6) }]}>
      {tabs.map((t) => {
        const on = t.view === view;
        const tint = on ? colors.accent : colors.mute;
        const dot = t.dot ? dots[t.dot] : false;
        return (
          <Pressable
            key={t.view}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={dot ? `${t.label}, new` : t.label}
            onPress={() => { Haptics.selectionAsync().catch(() => {}); onPick(t.view); }}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
            hitSlop={4}
          >
            <View style={[styles.pill, on && { backgroundColor: colors.accentSoft }]}>
              <SvgXml xml={iconXml(t)} width={22} height={22} color={tint} />
              {dot ? <View style={[styles.dot, { backgroundColor: colors.alert, borderColor: colors.panel }]} /> : null}
            </View>
            <Text numberOfLines={1} maxFontSizeMultiplier={1.4} style={[styles.label, { color: on ? colors.accent : colors.mute }]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 6 },
  tab: { flex: 1, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
  pill: { width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 1, left: 38, width: 9, height: 9, borderRadius: 5, borderWidth: 2 },
  label: { fontSize: 12, fontWeight: '600', marginTop: 2 }, // look.css .tabbar a: 600 12px
});
