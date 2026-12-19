---
name: mobile-lockstep
description: Build and keep robotics.network's iPhone and Android apps (React Native, Expo; repo robotics-network/mobile) professional and in lockstep with the website. Use for any change in the mobile repo, any website change a person sees or that adds or renames a docs/FEATURES.md row, and any app release or store submission.
---

# iPhone and Android apps in lockstep with the website

The apps live in **github.com/robotics-network/mobile** (Expo, React Native, TypeScript). The website lives in
**github.com/robotics-network/platform**. This skill is in both repos and the two copies must stay identical
(`npm run parity` in the mobile repo checks it).

## 1. The model: one product, three doors

The apps show robotics.network itself in a web view, inside a native shell. So **every website feature is in
the apps the minute the website deploys**, with no store release. The shell does what a web page can't do
well on a phone:

| Native in the app | Where (mobile repo) |
|---|---|
| Chat, circular Home and Notifications, haptics, VoiceOver/TalkBack | src/components/TabBar.tsx, src/lib/tabs.ts |
| First-launch network picker | src/components/NetworkPicker.tsx |
| Share sheet, in-app browser for other sites, mail/phone/maps apps | src/components/Shell.tsx, src/lib/links.ts |
| Universal links / App Links, `roboticsnetwork://` | app.config.ts, src/app/+native-intent.tsx |
| Offline screen, Android back, pull to refresh, crash recovery | src/components/Shell.tsx, Offline.tsx |
| Status bar and tab bar colours follow the website's theme | src/lib/theme.ts (copy of site.css tokens) |

The page and the app talk through a small **bridge** (version in `docs/mobile-parity.json` "bridge" and
`src/lib/bridge.ts` `BRIDGE_VERSION`): the page sends `nav` (public/js/tabbar.js), `theme`
(public/js/theme.js) and `share` (public/js/share.js); the app sets `location.hash`, loads a URL or dispatches `rn-back` to use the visible Back control.
Use Chat, circular Home and Notifications in that order. Keep Home centered when Chat is disabled.
Hide the bar during full-screen chat. Check thread → channel → list and event → filtered list.
The app user agent sets html.in-app to suppress the install banner. Bridge v2 also sets native-tabs
to replace the web bar and its spacing. On v1 hide all old native tabs and retain the current web bar.

## 2. Lockstep rules (what keeps the apps from drifting)

1. **Every row of docs/FEATURES.md has a line in docs/mobile-parity.json** saying how it reaches the apps:
   `web` (same page in the app, the default), `native` (+ `screen`: its file in the mobile repo), `web-only`
   (+ `note`: why not in the app), `planned` (+ `note`: what is next), `none` (no screen). `npm run lint` in
   the platform repo fails otherwise (scripts/ci/mobile-parity.mjs). Add or rename the line in the same PR as
   the FEATURES.md row.
2. **The website changes first, then the app copies it.** The tab bar (public/app.html `#tabbar`), the colour
   tokens listed in `src/lib/theme.ts` `CSS_VARS` and the bridge version are copies. `npm run parity` in the
   mobile repo fails when they differ: change the copy in the mobile repo in a PR opened the same day.
3. **A website change touches the apps when it changes:** the phone tab bar; a colour token; anything fixed to
   the bottom of the screen (add its `html.in-app` offset in look.css: the app's tab bar sits below the page);
   sharing, theme or install code; sign-in or passkeys; a new public path that links should open in the app
   (src/routes/mobile.js `APP_PATHS` and app.config.ts `intentFilters`, keep them equal); links to a new
   outside site that must stay inside the app (src/lib/links.ts). Anything else needs no app change.
4. **Bridge changes are additive.** Old app versions stay installed for months. Add a message type or field;
   never rename or remove one. Bump the version in both repos together, and make the page keep sending what
   older apps understand (read `window.RNApp.bridge`).
5. **Native only when it is measurably better** for builders: push notifications, the camera (event check-in
   QR), offline reading, background uploads. Build it in the mobile repo, keep the web route working (other
   phones, old app versions), set the parity line to `native` with its `screen`, and keep the same words as
   FEATURES.md.
6. **Same standards as the website** (platform AGENTS.md "Standards"): the mission, lowest running cost,
   security, no dark patterns, WCAG 2.2 AA, light and dark, phone and tablet.

## 3. The loop for a change

Clone both repos side by side (`platform/`, `mobile/`), branch `feature/…` or `fix/…` (never
`claude/project-thread-…`).

**Website change (platform repo):**
1. Do the change with the platform's own loop (AGENTS.md).
2. Update `docs/mobile-parity.json` for any FEATURES.md row you added or renamed.
3. If rule 2.3 applies, prove it in app conditions: start the app (`verify-robotics-network` skill, `bash
   scripts/verify/up.sh`), then from the mobile repo run
   `node scripts/inapp.mjs --base http://austin.robotics.test:8787 --storage <member storageState> --resolver 'MAP robotics.test 127.0.0.1, MAP *.robotics.test 127.0.0.1' --shots /tmp/inapp`
   (storage files are in `/tmp/rn-verify/people.json`). Look at the screenshots. Add `--dark` for dark mode.
4. If a copy changed (rule 2.2), open the matching mobile PR and link the two PRs to each other.

**App change (mobile repo):**
1. Read `AGENTS.md` there (Expo changes every SDK: read the versioned docs, `npx expo install` for packages).
2. `npm run check` (typecheck, unit tests, parity against `../platform`).
3. Bundles for both platforms: `npx expo export --platform ios --platform android --output-dir /tmp/exp`.
4. Native config: run `npx expo prebuild --no-install --clean` in a scratch copy (never commit ios/ or
   android/) and read the generated AndroidManifest.xml and entitlements for what you changed.
5. On a phone: `npx eas-cli build --profile preview` (internal install) or a development build, then drive
   the change on an iPhone and an Android phone, light and dark, with VoiceOver/TalkBack and large text.
6. Build log: add an entry to the platform repo's docs/BUILD-GUIDE.md for anything a person notices.

## 4. Quality bar (super professional, both stores)

- Follow Apple's Human Interface Guidelines and Material 3 where they differ (back button, gestures); tap
  targets ≥ 44pt iOS / 48dp Android; labels and roles on every control; `maxFontSizeMultiplier` so large text
  grows without breaking the bar.
- No "website in a box" (App Store guideline 4.2): keep the native tab bar, share sheet, links, offline
  screen, and add native push before the first public release if reviewers push back.
- Never show the website's install banner, a browser error page or a blank screen inside the app.
- Security: only robotics.network pages may talk to the app (Shell.tsx checks the sender's URL); parse every
  bridge message as untrusted (bridge.ts); no file access, no third-party cookies, other sites open outside
  the web view; secrets never in the app (it holds none: sign-in is the website's cookie).
- Store rules the product must keep meeting: in-app account deletion (Apple 5.1.1(v), Google Play account
  deletion policy), report and block for user content (the website's Safety tools), a privacy policy URL
  (`/privacy`), accurate privacy labels / Data safety form.

## 5. Releases

- **Website-only change:** nothing to release; the apps show it on the next launch.
- **JS-only app change** (no new native module or permission): `npx eas-cli update --branch production` (over
  the air, same `runtimeVersion`).
- **Native change** (package with native code, permission, app.config.ts): bump `version` in app.config.ts,
  `npx eas-cli build --profile production --platform all`, then `npx eas-cli submit --platform all`.
  Build numbers go up by themselves (eas.json `autoIncrement`, remote version source).
- Store setup and listing steps: `docs/STORES.md` in the mobile repo.
