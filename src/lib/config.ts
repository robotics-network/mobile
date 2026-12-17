import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Set per build in app.config.ts (ROOT_DOMAIN). Production: robotics.network.
const extra = (Constants.expoConfig?.extra || {}) as { rootDomain?: string; scheme?: string };

export const ROOT = extra.rootDomain || 'robotics.network';
export const SCHEME = extra.scheme || 'roboticsnetwork';
export const VERSION = Constants.expoConfig?.version || '1.0.0';
export const PLATFORM = Platform.OS === 'ios' ? 'ios' : 'android';
export const HUB = `https://${ROOT}`;
