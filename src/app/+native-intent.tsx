import { ROOT, SCHEME } from '../lib/config';
import { fromDeepLink } from '../lib/links';

// Links that open the app (https://austin.robotics.network/app#events, roboticsnetwork://austin/app#events)
// all go to the one screen, which loads that page in the app.
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  const url = fromDeepLink(path, ROOT, SCHEME);
  return url ? `/?open=${encodeURIComponent(url)}` : '/';
}
