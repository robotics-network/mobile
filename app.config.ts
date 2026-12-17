import type { ExpoConfig } from 'expo/config';

// One config for both apps. Values that differ per build come from eas.json (env) so staging builds
// can point at the staging Worker without code changes.
const ROOT = process.env.ROOT_DOMAIN || 'robotics.network';
const SCHEME = 'roboticsnetwork';
const ID = process.env.APP_ID || 'network.robotics.app';

const config: ExpoConfig = {
  name: 'robotics.network',
  slug: 'robotics-network',
  scheme: SCHEME,
  version: '1.0.0',
  orientation: 'default',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  backgroundColor: '#0F1521',
  ios: {
    bundleIdentifier: ID,
    supportsTablet: true,
    buildNumber: '1',
    // Universal links (robotics.network pages open in the app) and passkeys for robotics.network inside the
    // app. The website serves /.well-known/apple-app-site-association once APPLE_APP_IDS is set.
    associatedDomains: [`applinks:${ROOT}`, `applinks:*.${ROOT}`, `webcredentials:${ROOT}`],
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      NSCameraUsageDescription: 'Take a photo or video to share in chat, a post or your profile.',
      NSPhotoLibraryUsageDescription: 'Pick photos and videos to share in chat, a post or your profile.',
      NSMicrophoneUsageDescription: 'Record sound for a video you share.',
    },
  },
  android: {
    package: ID,
    versionCode: 1,
    adaptiveIcon: {
      backgroundColor: '#0F1521',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: true,
    // Android App Links. The website serves /.well-known/assetlinks.json once ANDROID_APP_CERTS is set.
    intentFilters: [
      {
        action: 'VIEW',
        autoVerify: true,
        data: [
          // Same paths as the website's apple-app-site-association: the members' app, invites, shared posts.
          ...['/app', '/i/', '/p/'].flatMap((pathPrefix) => [
            { scheme: 'https', host: ROOT, pathPrefix },
            { scheme: 'https', host: `*.${ROOT}`, pathPrefix },
          ]),
        ],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
  },
  plugins: [
    'expo-router',
    'expo-web-browser',
    'expo-secure-store',
    ['expo-splash-screen', { image: './assets/splash-icon.png', imageWidth: 160, backgroundColor: '#F6F5F1', dark: { image: './assets/splash-icon-dark.png', backgroundColor: '#0F1521' } }],
  ],
  experiments: { typedRoutes: false },
  extra: {
    rootDomain: ROOT,
    scheme: SCHEME,
    eas: { projectId: process.env.EAS_PROJECT_ID },
  },
  runtimeVersion: { policy: 'appVersion' },
};

export default config;
