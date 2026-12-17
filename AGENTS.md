# AGENTS.md: the robotics.network iPhone and Android apps

Expo (React Native, TypeScript). The apps show robotics.network itself in a native shell, so every website
feature is in the apps the minute the website deploys. The website is github.com/robotics-network/platform:
read its AGENTS.md and docs/BUILD-GUIDE.md too; its Standards and Hard rules apply here.

**Start with the skill: [.claude/skills/mobile-lockstep/SKILL.md](.claude/skills/mobile-lockstep/SKILL.md).**

## The loop
1. Branch from `main`: `feature/…`, `fix/…`, `chore/…` (never `claude/project-thread-…`). One change per PR.
2. Clone the platform repo next to this one (`../platform`): the parity check reads it.
3. Expo changes every SDK. Read the versioned docs for the SDK in package.json (https://docs.expo.dev/llms.txt)
   and add packages with `npx expo install <pkg>` (offline: `EXPO_OFFLINE=1`), never from memory.
4. `npm run check` (typecheck, unit tests, parity with the website). Bundles: `npx expo export --platform ios
   --platform android --output-dir /tmp/exp`. Native config: `npx expo prebuild --no-install --clean` in a
   scratch copy (never commit ios/ or android/).
5. Website side in app conditions: `node scripts/inapp.mjs --base <city URL>` (see the skill).
6. Add a build log entry to the platform repo's docs/BUILD-GUIDE.md for anything a person notices.
7. Open the PR with what changed, why, evidence and how you tested. Never push to `main`.

## Map
| What | Where |
|---|---|
| Screens (Expo Router) | src/app/ (`index.tsx`, `+native-intent.tsx` for links) |
| The shell around the website | src/components/Shell.tsx |
| Native tab bar, picker, offline | src/components/ |
| Link rules, bridge, tabs, colours | src/lib/ (pure, tested in test/) |
| App ids, permissions, app links | app.config.ts |
| Builds and store submission | eas.json, docs/STORES.md |
| Lockstep check | scripts/parity.ts; website side: platform docs/mobile-parity.json |

## Hard rules
- No secrets in the repo or the app bundle (the app needs none; sign-in is the website's cookie).
- Bridge messages are additive; installed apps lag for months.
- No store submission, no production OTA update and nothing sent to real people without Flo's OK.
