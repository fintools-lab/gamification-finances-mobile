# Gamification Finances — Mobile

Mobile version of [gamification-finances](https://github.com/fintools-lab/gamification-finances), the gamified personal-finance app. It talks to [api-gamification-finances](https://github.com/fintools-lab/api-gamification-finances).

Built with the **React Native CLI** (not Expo), React Native 0.89 and TypeScript.

| Concern       | Library                                                                    |
| ------------- | -------------------------------------------------------------------------- |
| Navigation    | React Navigation 7 (native stack for auth/modals, bottom tabs for the app) |
| Server state  | @tanstack/react-query                                                      |
| Client state  | zustand (session, preferences, local goals)                                |
| Forms         | react-hook-form + zod                                                      |
| API client    | Orval-generated from the backend's OpenAPI spec (`src/api/generated`)      |
| Config        | react-native-config (`.env`)                                               |
| Token storage | react-native-keychain (iOS Keychain / Android Keystore)                    |
| Icons         | lucide-react-native (same icon set as the web app)                         |
| Fonts         | Hanken Grotesk + JetBrains Mono (same brand fonts as the web app)          |
| Tooling       | ESLint, Prettier, Jest + @testing-library/react-native, GitHub Actions     |

Screens: **Login**, **Dashboard** (balance, level/XP, streak, monthly budget, recent activity), **Transactions** (list + filter + add), **Budgets**, **Goals** and **Profile** (achievements, accounts, theme, sign out).

## Requirements

- **Node** 22.13+ or 24 (`.nvmrc` → 24)
- **Ruby** 3.x + **Bundler** (for CocoaPods), **Xcode** 16+ with an iOS simulator
- **JDK 17** and the **Android SDK** (Android Studio) for Android
- Follow the official [environment setup](https://reactnative.dev/docs/set-up-your-environment) for anything missing.

## Setup

Use **pnpm** (version pinned in `package.json` → `packageManager`; `corepack enable` picks it up). Settings live in `pnpm-workspace.yaml` (`nodeLinker: hoisted`, which React Native needs).

The design-system packages (`@fintools-lab/*`) are private on GitHub Packages, so `pnpm install` needs a GitHub token with `read:packages` in `GITHUB_TOKEN` (`.npmrc` reads it). With the GitHub CLI: `gh auth refresh -h github.com --scopes read:packages` once, then:

```sh
export GITHUB_TOKEN=$(gh auth token)
pnpm install

# Config: copy the template (see "Environment" below)
cp .env.example .env

# iOS native dependencies (Ruby gems + CocoaPods)
pnpm pods
```

> `pnpm pods` builds the gems against **Xcode's** macOS SDK (`SDKROOT=$(xcrun --sdk macosx --show-sdk-path)`). Without it, a Ruby built against a newer Command Line Tools SDK fails with `tapi error: malformed file` / `unknown architecture arm64e`. If you run `bundle install` by hand, export `SDKROOT` the same way first.

## Running

Start Metro in one terminal:

```sh
pnpm start
```

Then, in another:

```sh
pnpm ios        # iOS simulator   (or: pnpm exec react-native run-ios --simulator "iPhone 17")
pnpm android    # Android emulator/device (start an emulator first)
```

You can also open `ios/GamificationFinances.xcworkspace` in Xcode (the workspace, not the `.xcodeproj`).

## Environment

Config lives in `.env` (git-ignored; `.env.example` is the template) and is read by `react-native-config` **at build time**. After changing it, rebuild the native app; reloading Metro is not enough.

| Variable       | Default                                                           | Meaning                                                      |
| -------------- | ----------------------------------------------------------------- | ------------------------------------------------------------ |
| `API_BASE_URL` | `http://localhost:3000/api` (Android: `http://10.0.2.2:3000/api`) | Base URL of the API, **including** `/api`                    |
| `USE_MOCKS`    | `true`                                                            | `true` = in-memory demo data, no network; any password works |
| `APP_ENV`      | `development`                                                     | `development` \| `staging` \| `production` label             |

To use another file, set `ENVFILE`: `ENVFILE=.env.staging pnpm ios` (on Android: `ENVFILE=.env.staging pnpm android`).

### Pointing at a local API

1. Run [api-gamification-finances](https://github.com/fintools-lab/api-gamification-finances) locally (by default on port 3000, `docker compose up` or `yarn dev`; see its README). Swagger is at `http://localhost:3000/api-docs`.
2. In `.env` set `USE_MOCKS=false` and the right host for your target:
   - iOS simulator: `API_BASE_URL=http://localhost:3000/api`
   - Android emulator: `API_BASE_URL=http://10.0.2.2:3000/api` (the emulator's alias for your Mac)
   - Physical device: `API_BASE_URL=http://<your-LAN-IP>:3000/api` (same Wi-Fi)
3. Rebuild (`pnpm ios` / `pnpm android`).

Plain `http://` works in debug builds: iOS allows local networking in the template's ATS settings, and Android debug builds allow cleartext traffic. Use HTTPS for release builds.

Note: transactions are created against **the current month's budget** (the API requires a `budgetId`). Create that budget in the web app first.

## Scripts

| Script                 | What it does                                                   |
| ---------------------- | -------------------------------------------------------------- |
| `pnpm start`           | Metro bundler                                                  |
| `pnpm ios` / `android` | Build and run the app                                          |
| `pnpm lint`            | ESLint (zero warnings allowed)                                 |
| `pnpm typecheck`       | `tsc --noEmit`                                                 |
| `pnpm test`            | Jest                                                           |
| `pnpm format`          | Prettier write (`format:check` in CI)                          |
| `pnpm pods`            | `bundle install && bundle exec pod install` (with Xcode's SDK) |
| `pnpm link-assets`     | Re-link `assets/fonts` into iOS/Android                        |

CI (`.github/workflows/ci.yml`) runs lint, Prettier, typecheck and tests on every PR and on pushes to `main`.

### End-to-end smoke test (optional)

`e2e/smoke.yaml` is a [Maestro](https://maestro.mobile.dev) flow (login → every tab → add a transaction → sign out) in mock mode:

```sh
maestro test e2e/smoke.yaml                                   # iOS simulator
maestro test -e APP_ID=com.gamificationfinances e2e/smoke.yaml  # Android
```

### Deep links

`gamificationfinances://dashboard`, `…://transactions`, `…://transactions/new`, `…://budgets`, `…://goals`, `…://profile` (only when signed in).

```sh
xcrun simctl openurl booted gamificationfinances://budgets
adb shell am start -a android.intent.action.VIEW -d gamificationfinances://budgets
```

## Project structure

Feature-sliced, the same architecture as the [web app](https://github.com/fintools-lab/gamification-finances). Rules for where code goes are in [`CLAUDE.md`](CLAUDE.md).

```
src/
├── app/              App shell: App.tsx (providers), react-query client, navigation/ (auth gate, stacks, tabs, deep links, route types)
├── screens/<route>/  Thin screens (index.tsx, default export): read navigation params, compose features
├── features/<domain>/  Public API = index.ts barrel; import other features only through it
│   ├── api/          *Fetchers.ts (HTTP calls) + *Queries.ts (react-query hooks)
│   ├── components/   Domain UI (cards, lists, forms)
│   ├── hooks/        Domain hooks that compose api/ + store/
│   ├── store/        zustand slice, client state only
│   └── model/        Types, pure functions, zod schemas (+ tests)
│   (accounts, auth, budgets, gamification, goals, profile, transactions)
├── components/ui/    Design-system primitives (AppText, Button, Card, Money, ProgressBar, Screen, TextField…)
├── shared/           Domain-free: errors/ (AppError, toUserMessage), theme/ (ThemeProvider on @fintools-lab/tokens), hooks/, preferences/
├── api/              generated/ (Orval client), transport, orval-mutator, legacy-client, types, query keys, mocks/
├── config/           env, session token for the API client, keychain token storage
└── lib/              Formatting (MXN money, dates, months)
assets/fonts/         Brand fonts (OFL licenses in assets/licenses/)
jest/setup.tsx        Jest mocks for native modules
e2e/                  Maestro flows
```

Imports use the `@/` alias for `src/` (`babel-plugin-module-resolver` + `tsconfig.json` paths) and only flow downward: `app → screens → features → components/ui → api → shared → config / lib`.

### API contract

The backend's OpenAPI spec is the source of truth. A copy lives in `openapi/openapi.json` (committed) and Orval generates `src/api/generated/` from it, same as the web app.

| Command          | What it does                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm api:sync`  | Pull the spec, regenerate the client and `src/api/ENDPOINTS.md`. Read the git diff: that's what changed.                              |
| `pnpm api:pull`  | Only pull. Source: `API_SPEC_REF=<branch>` from GitHub, else the sibling `../api-gamification-finances` checkout, else `development`. |
| `pnpm api:gen`   | Only regenerate from the committed spec.                                                                                              |
| `pnpm api:check` | CI: fails if the generated client doesn't match the committed spec. Never edit `src/api/generated` by hand.                           |

`src/api/ENDPOINTS.md` lists every endpoint with its generated function. Routes that aren't in the spec yet (accounts, budgets, transactions) go through `src/api/legacy-client.ts` from fetchers marked `TODO(openapi)`. Both paths share `src/api/transport.ts` (base URL, token, mock mode, timeout) and throw an `AppError` from `@/shared/errors` built from the backend's error body; show it with `toUserMessage(error)`.

### Notes

- **Design system**: tokens (colors, spacing, radius, fonts, text styles, motion, elevation) come from [`@fintools-lab/tokens`](https://github.com/fintools-lab/design-system/tree/main/packages/tokens), the same source the web uses. Don't hard-code hex values; read them from `useTheme()`. The only app-specific color is `errorText` (see `src/shared/theme/ThemeProvider.tsx`). Gamification UI (`XpBar`, `LevelBadge`, `StreakFlame`) comes from [`@fintools-lab/ui-native`](https://github.com/fintools-lab/design-system/tree/main/packages/ui-native); the app's `ThemeProvider` passes its theme down, so those components follow the in-app light/dark setting. To try an unreleased design-system change, `pnpm build && pnpm pack` in the package and `pnpm add` the tarball, but don't commit it.
- **Mock mode** (`USE_MOCKS=true`) answers the same paths with the same JSON shapes as the API (`src/api/mocks/server.ts`), so screens don't know the difference. Data resets when the app reloads.
- **Gamification** (level, XP, streak, achievements) is computed on the client from the user's transactions (`src/features/gamification/model/progress.ts`) because the API doesn't track XP yet. Rules: 10 XP per transaction plus 1 XP per $100 of positive net balance. Going from level _n_ to _n+1_ costs 100·_n_ XP. The streak counts consecutive days with at least one transaction.
- **Goals** are client-side (zustand, seeded with samples, not persisted) until the API has a goals resource.
- **Months**: budgets use 0-based months (like JS `Date`); `/transactions/monthly/:year/:month` takes 1–12. The API layer handles the conversion.

## License

MIT, see [LICENSE](LICENSE). Fonts are under the SIL Open Font License, see `assets/licenses/`.
