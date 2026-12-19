import NetInfo from '@react-native-community/netinfo';
import * as WebBrowser from 'expo-web-browser';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, BackHandler, Linking, Platform, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import { injectedBefore, goToView, homeScript, pageBackScript, type NavMessage, parseMessage, userAgentSuffix } from '../lib/bridge';
import { PLATFORM, ROOT, VERSION } from '../lib/config';
import { classify, isAppPage, isOurs, networkUrl, slugOf } from '../lib/links';
import { saveNetwork, type SavedNetwork } from '../lib/store';
import { dark as darkColors, light as lightColors } from '../lib/theme';
import { Offline } from './Offline';
import { navigationMode } from '../lib/tabs';
import { TabBar } from './TabBar';

type Props = { network: SavedNetwork; startUrl?: string | null };

// The app: robotics.network in one web view, with a native tab bar, native sharing, the in-app browser
// for other sites, Android's back button, pull to refresh (iPhone) and an offline screen. Every feature
// of the website is here because it is the website (.claude/skills/mobile-lockstep/SKILL.md).
export function Shell({ network, startUrl }: Props) {
  const web = useRef<ComponentRef<typeof WebView>>(null);
  const extra = useMemo(() => (network.domain ? [network.domain] : []), [network.domain]);
  const [url, setUrl] = useState(startUrl || networkUrl(ROOT, network.slug));
  const [current, setCurrent] = useState(url);
  const [nav, setNav] = useState<NavMessage | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [failed, setFailed] = useState(false);
  const [offline, setOffline] = useState(false);
  const [pageDark, setPageDark] = useState<boolean | null>(null);
  // The website is light unless the member picks dark in Settings; the page tells the app (bridge "theme").
  const dark = pageDark ?? false;
  const colors = dark ? darkColors : lightColors;
  // Like the website: the tab bar on phone widths, the website's sidebar on wider screens (iPad, look.css 900px).
  const { width } = useWindowDimensions();
  const mode = navigationMode(isAppPage(current) ? nav : null, width);
  const tabs = mode.home && !offline && !failed;

  // A new deep link while the app is open.
  useEffect(() => { if (startUrl) setUrl(startUrl); }, [startUrl]);

  useEffect(() => NetInfo.addEventListener((s) => setOffline(s.isConnected === false)), []);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (mode.pageBack && web.current && !offline && !failed) {
        web.current.injectJavaScript(pageBackScript);
        return true;
      }
      if (canGoBack) { web.current?.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [canGoBack, mode.pageBack, offline, failed]);

  const open = useCallback((target: string): boolean => {
    const where = classify(target, ROOT, extra);
    if (where === 'stay') return true;
    if (where === 'browser') WebBrowser.openBrowserAsync(target, { controlsColor: colors.accent, dismissButtonStyle: 'done' }).catch(() => Linking.openURL(target));
    else Linking.openURL(target).catch(() => {});
    return false;
  }, [extra, colors.accent]);

  const onNav = useCallback((nav: WebViewNavigation) => {
    setCanGoBack(nav.canGoBack);
    if (!nav.url || !isOurs(nav.url, ROOT, extra)) return;
    setCurrent(nav.url);
    if (!isAppPage(nav.url)) setNav(null);
    // Switched network on the website (the network picker): remember it for next time.
    const slug = slugOf(nav.url, ROOT);
    if (slug && slug !== network.slug) saveNetwork({ slug, name: slug });
  }, [extra, network.slug]);

  const pickTab = useCallback((view: string) => {
    web.current?.injectJavaScript(view === 'home' ? homeScript : goToView(view));
  }, []);

  const retry = () => { setFailed(false); web.current?.reload(); };

  return (
    <SafeAreaView edges={tabs ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom']} style={[styles.root, { backgroundColor: colors.panel }]}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <View style={styles.page}>
        <WebView
          ref={web}
          source={{ uri: url }}
          style={{ backgroundColor: colors.bg }}
          applicationNameForUserAgent={userAgentSuffix(PLATFORM, VERSION)}
          injectedJavaScriptBeforeContentLoaded={injectedBefore(PLATFORM, VERSION)}
          sharedCookiesEnabled
          thirdPartyCookiesEnabled={false}
          domStorageEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction
          allowsBackForwardNavigationGestures
          pullToRefreshEnabled
          setSupportMultipleWindows
          javaScriptCanOpenWindowsAutomatically={false}
          allowFileAccess={false}
          originWhitelist={['https://*', 'about:*', 'blob:*', 'data:*']}
          startInLoadingState
          renderLoading={() => <View style={[styles.loading, { backgroundColor: colors.bg }]}><ActivityIndicator color={colors.accent} /></View>}
          onShouldStartLoadWithRequest={(req) => (req.isTopFrame === false ? true : open(req.url))}
          onOpenWindow={(e) => { const t = e.nativeEvent.targetUrl; if (open(t)) setUrl(t); }}
          onNavigationStateChange={onNav}
          onLoadStart={() => setNav(null)}
          onLoadEnd={() => setFailed(false)}
          onError={() => setFailed(true)}
          onHttpError={() => { /* the website shows its own error pages */ }}
          onContentProcessDidTerminate={() => web.current?.reload()}
          onRenderProcessGone={() => web.current?.reload()}
          onFileDownload={(e) => { WebBrowser.openBrowserAsync(e.nativeEvent.downloadUrl).catch(() => {}); }}
          onMessage={(e) => {
            // Only robotics.network pages may talk to the app.
            if (!isOurs(e.nativeEvent.url, ROOT, extra)) return;
            const m = parseMessage(e.nativeEvent.data);
            if (!m) return;
            if (m.type === 'nav' && isAppPage(e.nativeEvent.url)) setNav(m);
            else if (m.type === 'theme') setPageDark(m.dark);
            else if (m.type === 'share') Share.share(Platform.OS === 'ios' ? { url: m.url, message: m.title } : { message: m.title ? `${m.title}\n${m.url}` : m.url, title: m.title }).catch(() => {});
          }}
        />
        {failed || offline ? <Offline colors={colors} offline={offline} onRetry={retry} /> : null}
      </View>
      {tabs && nav ? <TabBar nav={nav} colors={colors} onPick={pickTab} /> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  page: { flex: 1 },
  loading: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
