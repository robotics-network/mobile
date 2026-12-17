import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Palette } from '../lib/theme';

// Shown instead of a browser error page when the phone is offline or robotics.network can't be reached.
export function Offline({ colors, offline, onRetry }: { colors: Palette; offline: boolean; onRetry: () => void }) {
  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]} accessibilityLiveRegion="polite">
      <Text accessibilityRole="header" style={[styles.title, { color: colors.fg }]}>{offline ? "You're offline" : "We can't reach robotics.network"}</Text>
      <Text style={[styles.body, { color: colors.fg2 }]}>
        {offline ? 'Connect to Wi-Fi or mobile data, then try again. Nothing you wrote was lost.' : 'It may be a short outage or a weak connection. Try again in a moment.'}
      </Text>
      <Pressable accessibilityRole="button" onPress={onRetry} style={({ pressed }) => [styles.btn, { backgroundColor: colors.accent, opacity: pressed ? 0.8 : 1 }]}>
        <Text style={[styles.btnText, { color: colors.onaccent }]}>Try again</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
  body: { fontSize: 16, lineHeight: 23, textAlign: 'center', marginTop: 10, maxWidth: 360 },
  btn: { marginTop: 24, minHeight: 48, paddingHorizontal: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 16, fontWeight: '600' },
});
