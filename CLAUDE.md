# gamification-finances-mobile

React Native CLI app (TypeScript). Same architecture as the web app
([`gamification-finances`](https://github.com/fintools-lab/gamification-finances),
see its `CLAUDE.md` and `.claude/skills/frontend-architecture/`), adapted to mobile.

## Stack

- React Native 0.89 (CLI, not Expo), React 19, TypeScript
- Server state: React Query. Client state: Zustand. Forms: react-hook-form + zod
- Navigation: React Navigation (native stack + bottom tabs)
- Design system: `@fintools-lab/tokens` (theme) and `@fintools-lab/ui-native` (gamification UI)
- Package manager: **pnpm** only (`pnpm install`, `pnpm add <pkg>`). Needs `GITHUB_TOKEN` with `read:packages` for the private `@fintools-lab/*` packages.

## Architecture

Feature-sliced. Imports only flow **downward**:

```
app/                 shell: providers, query client, navigation/ (stacks, tabs, linking, route types)
  │
screens/<route>/     thin screens: index.tsx, default export; read navigation params, compose features
  │
features/<domain>/   public API = index.ts barrel (nothing else is importable from outside)
  ├─ api/            *Fetchers.ts (HTTP calls) + *Queries.ts (useQuery / useMutation hooks)
  ├─ components/     domain UI
  ├─ hooks/          domain hooks composing api/ + store/
  ├─ store/          Zustand slice — CLIENT state only (optional)
  └─ model/          types, pure functions, zod schemas, their tests
  │
components/ui/       design-system primitives (AppText, Button, Card, Money, Screen…)
api/                 generated/ (Orval), transport.ts, orval-mutator.ts, legacy-client.ts, unwrap.ts,
                     types.ts, query-keys.ts, invalidation.ts, ENDPOINTS.md, mocks/
shared/              domain-free: errors/, theme/, hooks/, preferences/
config/              env, session (token the API client reads), keychain token storage
lib/                 pure helpers (format)
```

Domains: `accounts`, `auth`, `budgets`, `gamification`, `goals`, `profile`, `transactions`.
The dashboard is a **screen** that composes features, not a feature.

### Where does it go?

| You're writing…                             | Put it in                                          |
| ------------------------------------------- | -------------------------------------------------- |
| A screen                                    | `src/screens/<route>/index.tsx` (default export)   |
| HTTP call for a domain                      | `src/features/<domain>/api/<domain>Fetchers.ts`    |
| Query / mutation hook                       | `src/features/<domain>/api/<domain>Queries.ts`     |
| Component used by one domain                | `src/features/<domain>/components/`                |
| Primitive used everywhere (no domain logic) | `src/components/ui/`                               |
| Pure calc, validation, zod schema           | `src/features/<domain>/model/`                     |
| Generic hook (no domain)                    | `src/shared/hooks/`                                |
| Query key                                   | `src/api/query-keys.ts` — the single registry      |
| Transport, auth header, mock mode, timeouts | `src/api/transport.ts` (don't bypass it)           |
| Error types and user-facing copy            | `src/shared/errors/` (`AppError`, `toUserMessage`) |
| What a mutation makes stale                 | `src/api/invalidation.ts` (`invalidateFor`)        |
| Query client, navigation, providers         | `src/app/`                                         |

### Rules

1. **Server data → React Query**, through a feature's `api/*Queries.ts`. Never `useState` + `useEffect` + fetch, never server data in Zustand.
2. **Feature → feature only through the barrel** (`@/features/accounts`), never `@/features/accounts/components/…`.
3. **No cycles between features.** Today: `accounts ← transactions ← budgets ← gamification`, `profile → auth`. If two features would need each other, compose them in the screen and pass data/props down (see `screens/add-transaction`).
4. **Screens are thin:** navigation, layout, composition. No fetching logic or domain UI inline — put it in a feature component.
5. **Lower layers never import upper ones** (order in the diagram above). `components/ui/`, `api/`, `shared/`, `config/`, `lib/` don't import `features/`, `screens/` or `app/`; `shared/` doesn't import `api/` (but `api/` uses `shared/errors`). The one exception: screens import route types from `app/navigation/types` with `import type`.
6. **After a mutation, `return invalidateFor(qc, '<entity>')`** (`src/api/invalidation.ts`) instead of listing keys by hand. A transaction changes lists, summaries, account balances, budgets and XP.
7. **API contract first.** Check `src/api/ENDPOINTS.md`. Endpoint listed → call its generated function (`@/api/generated/<tag>/<tag>`) wrapped in `unwrap()`, **only inside `features/*/api/`**. Not listed → it's a backend task (add the route's `@openapi` doc there, then `pnpm api:sync` here); until then use `apiRequest`/`apiData` from `@/api/legacy-client` in a fetcher marked `// TODO(openapi): <METHOD path>`. Never edit `src/api/generated/` or `openapi/` by hand.
8. **Errors:** everything thrown is an `AppError` (`@/shared/errors`). Show `toUserMessage(error)`, never `error.message`; branch on `kind` / `code`; backend validation → `applyFieldErrors(err, setError, fields)`. New code throws `AppError`, never a plain `Error`.
9. Imports use the `@/` alias for anything outside the current feature; relative paths inside a feature.

## Code style

- Functional components, `const` arrow functions, props typed explicitly. Max ~200 lines per component.
- No default exports except screens.
- Event handlers prefixed `handle…`; hooks prefixed `use…`.
- Colors and spacing from `useTheme()` (design tokens); never hard-coded hex values.
- Keep `testID`s stable: Maestro (`e2e/`) and Jest rely on them.

## Checks (all must pass before a commit)

```sh
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm api:check
```
