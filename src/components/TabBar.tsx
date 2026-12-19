import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { iconXml, TABS } from '../lib/tabs';
import type { NavMessage } from '../lib/bridge';
import type { Palette } from '../lib/theme';

type Props = { nav: NavMessage; colors: Palette; onPick: (view: string) => void };

export function TabBar({ nav, colors, onPick }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: colors.bg, borderTopColor: colors.line,
      paddingHorizontal: Math.max(8, insets.left, insets.right), paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map(tab => {
        const home = tab.view === 'home';
        // A cached v1 page still supplies its own top buttons.
        const visible = home || (nav.dots.notifications !== undefined && !nav.hidden.includes(tab.view));
        const selected = nav.view === tab.view;
        const unread = tab.view === 'chat' ? nav.dots.chat : !home && nav.dots.notifications;
        return (
          <View key={tab.view} style={home ? styles.center : styles.side}>
            {visible && <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={tab.label + (unread ? ', unread' : '')}
              onPress={() => { Haptics.selectionAsync().catch(() => {}); onPick(tab.view); }}
              style={({ pressed }) => [styles.button, {
                backgroundColor: selected || pressed ? colors.accentSoft : home ? colors.panel : colors.bg,
                borderWidth: home ? 1 : 0, borderColor: selected ? colors.accent : colors.line,
              }]}
            >
              <SvgXml xml={iconXml(tab)} width={23} height={23} color={selected ? colors.accent : colors.fg2} accessible={false} />
              {unread && <View style={[styles.dot, { backgroundColor: colors.alert, borderColor: colors.bg }]} />}
            </Pressable>}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingTop: 6, borderTopWidth: 1 },
  side: { flex: 1, alignItems: 'center' },
  center: { width: 56, alignItems: 'center' },
  button: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  dot: { position: 'absolute', top: 5, right: 5, width: 13, height: 13, borderRadius: 7, borderWidth: 2 },
});
