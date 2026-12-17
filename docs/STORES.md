# Setting up the App Store and Google Play

Steps for Flo (the account owner). Each step says what it does. Agents: don't do these; they need Flo's
identity, money or legal authority. Once a step gives an id, an agent puts it where the last column says.

Costs: Apple Developer Program $99 a year (waived for qualifying nonprofits), Google Play $25 once, Expo free plan.

## 0. Before both stores

| # | Step | What it does | Link | Result goes to |
|---|---|---|---|---|
| 0.1 | Get a D-U-N-S number for the company (free). Use the exact legal name and address. | Both stores verify an organization through it. Publishing as a company shows the company as the seller, not your name, and skips Google's 12-testers-for-14-days rule for personal accounts. Takes up to 5 business days, sometimes longer. | https://developer.apple.com/enroll/duns-lookup/ | Keep the number for 1.1 and 2.1 |
| 0.2 | Have an email and website on the company domain (robotics.network) and a phone number for the company. | Apple checks the website belongs to the organization; Google shows the contact on the listing. | | |
| 0.3 | Create a free Expo account. | Expo's servers (EAS) build and sign both apps in the cloud, so no Mac or Android Studio is needed. | https://expo.dev/signup | Tell the agent the account name |

## 1. Apple App Store

| # | Step | What it does | Link | Result goes to |
|---|---|---|---|---|
| 1.1 | Enroll in the Apple Developer Program as an **Organization** (Apple Account with two-factor on). | Lets us publish iPhone and iPad apps under the company name. $99 a year. | https://developer.apple.com/programs/enroll/ | |
| 1.2 | Only if the company is a qualifying nonprofit: ask for the fee waiver before paying. | Removes the $99 yearly fee. | https://developer.apple.com/support/fee-waiver/ | |
| 1.3 | Copy your **Team ID** (Account → Membership details). | Lets robotics.network links open in the app and passkeys work inside it. | https://developer.apple.com/account | wrangler.jsonc `APPLE_APP_IDS` = `<TeamID>.network.robotics.app` |
| 1.4 | In App Store Connect: Apps → ＋ → New App. Platform iOS, name "robotics.network", bundle ID `network.robotics.app` (appears after the first build; an agent can register it), SKU `robotics-network`. | Creates the store page the builds are uploaded to. | https://appstoreconnect.apple.com/apps | eas.json `submit.production.ios.ascAppId` = the app's "Apple ID" number |
| 1.5 | Users and Access → Integrations → App Store Connect API → generate a key with "App Manager". | Lets EAS upload builds without your password. | https://appstoreconnect.apple.com/access/integrations/api | Give it to `eas credentials` when asked (never paste it in chat) |
| 1.6 | Fill the app page: App Privacy (data collected: contact info, user content, identifiers), age rating, category Business, privacy policy `https://robotics.network/privacy`, support URL, screenshots, and a demo account for the reviewer. | Required before "Submit for Review". | https://appstoreconnect.apple.com/apps | |

## 2. Google Play

| # | Step | What it does | Link | Result goes to |
|---|---|---|---|---|
| 2.1 | Create a Google Play developer account as an **Organization** (needs the D-U-N-S number). Verify identity and contact phone. | Lets us publish Android apps under the company name. $25 once. | https://play.google.com/console/signup | |
| 2.2 | Create app: name "robotics.network", App, Free, accept the declarations. | Creates the store page. | https://play.google.com/console | |
| 2.3 | App content: privacy policy, ads (none), app access (demo account), content rating, target audience (adults), Data safety, account deletion URL. | Required before any release, even internal testing. | https://play.google.com/console | |
| 2.4 | Upload the first build by hand (Testing → Internal testing → Create release, the .aab an agent builds with EAS). | Google only lets tools upload after the first manual upload. | https://play.google.com/console | |
| 2.5 | Setup → App signing: copy the **App signing key certificate SHA-256 fingerprint**. | Lets robotics.network links open in the app and passkeys work in it. | https://play.google.com/console | wrangler.jsonc `ANDROID_APP_CERTS` |
| 2.6 | Create a Google Cloud service account with Play Console access and download its JSON key. | Lets EAS upload later builds by itself. | https://docs.expo.dev/submit/android/ | Give it to `eas credentials` (never paste it in chat) |

## 3. What has to be true before review (product work, not account setup)

- **In-app account deletion.** Apple (guideline 5.1.1(v)) and Google Play both require a way to delete the
  account from inside the app, and Google also needs a web link. The website has no self-serve deletion yet:
  build it on the website (it then appears in the app by itself).
- **Push notifications** (native). Web push does not reach an app's web view. Strongly recommended before the
  first public release: it is the main reason people install an app, and it helps with Apple guideline 4.2.
- **A demo account** for each store's reviewer, with some data in a test city.
- **Screenshots**: iPhone 6.9", iPad 13", Android phone; light mode; real content.

## 4. Builds and releases (agents, once the accounts exist)

```bash
npx eas-cli login && npx eas-cli init                 # links the Expo project (sets EAS_PROJECT_ID)
npx eas-cli build --profile preview --platform all    # test builds for phones (internal)
npx eas-cli build --profile production --platform all # store builds
npx eas-cli submit --platform ios                     # to App Store Connect (TestFlight first)
npx eas-cli submit --platform android                 # to Play internal testing (after 2.4)
npx eas-cli update --branch production                # JS-only changes, over the air
```
These need Flo's signed-in Expo account, so run them on Flo's laptop (Remote Control) or in CI with an
`EXPO_TOKEN` secret.
