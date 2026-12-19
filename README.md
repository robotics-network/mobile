# robotics.network for iPhone and Android

The robotics.network apps, built with Expo (React Native). They show the website
([robotics-network/platform](https://github.com/robotics-network/platform)) in a native shell, with a native
bar with Chat, a centered Home icon and Notifications, a share sheet, app links and an offline screen, so every feature reaches the apps as soon as it
ships on the website.

```bash
npm install
npm run check                    # typecheck, unit tests, parity with ../platform
npx expo start                   # dev server (needs a development build: npx eas-cli build --profile development)
```

- How the apps stay in lockstep with the website: [.claude/skills/mobile-lockstep/SKILL.md](.claude/skills/mobile-lockstep/SKILL.md)
- Store accounts, listings and releases: [docs/STORES.md](docs/STORES.md)
- Agents: [AGENTS.md](AGENTS.md)
