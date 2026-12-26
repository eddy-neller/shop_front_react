# Repository Guidelines

This file is the single source of truth for both human contributors and coding
agents (Claude Code reads it via an `@AGENTS.md` import in `CLAUDE.md`).

## Project Overview

E.N Develop React is a Vite 8, React 19, and TypeScript 6 (strict) frontend
SPA backed by the Symfony/API Platform `en_shop_api` backend. The
current app ships the public site, the full auth flow (login / register /
activation / password reset), and an authenticated user area (dashboard /
profile / avatar / password). `src/features/Shop` exists for shop domain types
and fixtures, but shop routes are not fully wired yet.

## Project Structure & Module Organization

Use the existing feature-first layout.

- `src/main.tsx`: React root, `QueryClientProvider`, React Query devtools.
- `src/App.tsx`: global providers for Helmet, breadcrumbs, auth, CASL ability,
  and routing.
- `src/routes.tsx`: centralized route tree.
- `src/layouts/`: shared layouts, currently `MainLayout`.
- `src/pages/`: generic public pages.
- `src/features/<Name>/`: domain code. Keep feature-specific `components`,
  `pages`, `hooks`, `schemas`, `types`, `lib/api`, `locales`, `utils`, and
  `__tests__` inside the feature.
- `src/components/`: shared components and page blocks. `src/components/ui/`
  contains shadcn-style primitives. Public-page components without a feature
  live in `src/components/<topic>/` (e.g. `home/Hero.tsx`,
  `contact/ContactForm.tsx`, `not-found/BackButton.tsx`).
- `src/contexts/ConfirmContext.tsx`: `useConfirm()`, the site's single
  confirmation dialog (see "Confirmations" under UI & Styling).
- `src/components/layout/PageShell.tsx`: the page background, the vertical
  spacing (`py-8`) and the centered container. A page needing that frame
  renders inside it instead of repeating the two wrapping `div`s; `className`
  adjusts the spacing only when a page needs another one.
  `MainLayout` is a full-height column and the page root fills it with `grow`:
  never `min-h-screen` on a page, it pushes the footer below the screen.
- `src/components/layout/StatusPage.tsx`: a page reduced to one centered card
  (icon, title, message, actions), used by the 404 and error pages.
- `src/components/layout/PageHeader.tsx`: the centered `h1` + tagline of the
  public pages (`<PageHeader title={…}>tagline</PageHeader>`).
- `src/components/category/`: frames of the category modules (Gallery,
  Jukebox) — `CategoryModuleHeader` (eyebrow, `h1`, tagline and key
  figures), `CategoryNav` (root categories as pills, linked by
  `categoryLink` from `lib/utils/categoryLink.ts`: the chosen category lives
  in `?cat=`, and changing it brings the pills back on screen) and
  `CategorySection` (a titled region).
- `src/features/Auth/components/Layout/`: Auth page containers —
  `AuthPageLayout` (centered column, or two columns with an `aside` slot),
  `AuthCard`, `AuthHero`, `AuthStatusHero`, `BenefitItem`, `AuthInfoBox`.
- `src/lib/api/`: cross-cutting API clients, especially the shared Axios
  `httpClient`.
- `src/lib/utils/`: shared helpers, query keys, permission rules, test helpers,
  URL/static asset helpers, and error handling.
- `src/contexts/`: app-level React contexts.
- `src/locales/<lng>/`: global i18n JSON namespaces.
- `src/index.css`: Tailwind base and the theme's CSS variables.
- `public/` and `src/assets/`: static files and imported assets such as flags.

Each feature in `src/features/<Name>/` is self-contained:

```text
components/  pages/  hooks/  schemas/ (Zod)  types/
lib/api/     (feature-scoped axios calls)
locales/<lng>/<ns>.json
utils/       (feature-scoped utilities)
__tests__/   (mirrors source layout: components/, hooks/, pages/, fixtures/)
```

Existing features: `Auth`, `User`, `Shop`, and the community modules
(`Guestbook`, `Portfolio`, `Partner`, `Survey`, `Gallery`, `Jukebox`, `News`,
`Contact`, `Mailbox`, `Forum`). Tests mirror source ownership in `__tests__` folders or
`*.test.ts(x)` files under `src`.

## Path Alias

`@/` → `src/`. Wired in `tsconfig.app.json` (`paths`), `vite.config.ts`, and
`vitest.config.ts`; keep all three in sync if the alias changes. The root
`tsconfig.json` repeats the `paths` for the shadcn CLI, which reads only that
file: without it, `npx shadcn add` writes into a literal `@/` folder. Always
import via `@/...`, never relative `../../...`.

## Build, Test, and Development Commands

```bash
npm install          # Dev install (resolves package-lock.json)
npm ci               # Strict install from lockfile — preferred in CI
npm run dev          # Vite dev server on :4100, binds 0.0.0.0
npm run build        # tsc -b (project refs) + Vite production build → dist/
npm run preview      # Serve the dist/ build locally
npm run lint         # ESLint 10 (flat config)
npm run test         # Vitest watch mode
npm run test:ci      # Vitest single run, whole suite (run it before pushing)
npm run test:staged  # Tests related to the staged files (pre-commit hook)
npm run test:cov     # Coverage HTML report → coverage/
npm run test-ui      # Vitest UI
npm run e2e          # Playwright end-to-end suite (needs the back_php stack)
npm run e2e:ui       # Playwright UI mode
npm run prepare      # Initialize Husky (auto-run on install)
```

Do not run `npm run build` while implementing a new frontend feature. During
feature work, use `npm run lint` and focused Vitest commands instead; reserve
the production build for explicit verification requests.

Run a single test or a filtered subset:

```bash
npx vitest run src/features/Auth/__tests__/hooks/useLogin.test.ts
npx vitest run -t "should call signIn with the access token"
```

## Runtime Architecture

### Provider Stack

`src/main.tsx` mounts `QueryClientProvider` → `<App />`. Inside `App.tsx`
(outermost → innermost):

```text
QueryClientProvider          // TanStack Query (one shared client)
└─ HelmetProvider            // <head> management
   └─ BreadcrumbProvider     // global breadcrumb state
      └─ AbilityProvider     // CASL ability derived from the auth session
         └─ ConfirmProvider  // the site's confirmation dialog (useConfirm)
            └─ RouterProvider
```

A `<Toaster />` from `sonner` is rendered inside `MainLayout`.

The router (`createBrowserRouter`) is built **at module scope in `App.tsx`,
never inside the component body**: rebuilding it on a render would unmount the
whole app. The same rule applies to anything else that owns state outside
React — the auth session lives in a module (`lib/auth/authSession.ts`), not in
a provider, and so does the day/night theme (`lib/theme/themeStore.ts`). `App.tsx` also calls `clearExpiredSession()` at module scope, so a
token that expired while the app was closed is dropped silently on startup.

### Routing (`src/routes.tsx`)

All routes share `MainLayout`. Three access tiers:

- **Public**: `/`, `/about`, `/contact`, and the module pages (`/forum`,
  `/forum/category/:id`, `/forum/topic/:id`…).
- **Guest-only** (`GuestOnlyOutlet`, redirects authenticated users to `/user`):
  `/login`, `/register` (+ `/success`, `/validation`, `/validation/success`),
  `/forgot-password` (+ `/success`, `/reset`).
- **Auth-required** (`RequireAuthOutlet`, fallback `/login`): `/user`,
  `/user/profile`, `/user/password`, `/user/avatar`, `/user/contact`
  (+ `/add`), `/user/mailbox` (+ `/add`, `/answer/:id`, `/:id`), and the
  forum forms (`/forum/category/:id/add`, `/forum/category/:id/edit/:topicId`,
  `/forum/topic/:id/add`, `/forum/topic/:id/edit/:postId`).

Both outlets follow the session as it changes (another tab, a 401): an open
protected page redirects to `/login` the moment the session ends. On sign-in,
`GuestOnlyOutlet` and `useLogin` both send the user to the page requested
before login (`state.from`, read by `readRequestedPath`), else to `/user`.

**Pages load on demand**: a route takes its page through
`lazy={page(() => import("@/…"), "forum", "user")}`
(`lib/utils/lazyPage.ts`), never a direct import, so each page ships in its own
file. The names after it are the translation namespaces its components use: they
load together with the code instead of after it. A missing name breaks nothing,
it adds a second wait. Leave out `common` and `navbar`, loaded at startup. Two
exceptions stay in the main file: `HomePage` (only its translations are asked
for), and `RouteErrorPage`, which is shown when a file is missing. Until the page
arrives the current one stays on screen, under the progress bar of
`components/layout/NavigationProgress.tsx`; the wait for API data is the page's
own spinner.

**Errors**: `RouteErrorPage` replaces a page that crashes or whose file cannot
be loaded. It is the `errorElement` of a route placed under `MainLayout` (the
header, the footer and the jukebox stay) and of the root route (a crash of the
layout itself). Declare new pages inside the first one. Its texts live in
`common`, already loaded: another namespace could be missing too.

`MainLayout` renders `<Hero />` only on `/`; other pages render the breadcrumb
chain from `BreadcrumbContext`. It also mounts the Sonner `<Toaster />` and the
jukebox player (`JukeboxPlayerProvider` + `JukeboxPlayerDock`, so the music
keeps playing from one page to the next), owns the app-wide `auth:logout`
listener, and detects "stale token" state
(`!isAuthenticated && getAuthToken()`), dispatching `auth:logout` with
`reason: "expired"`.

Pages that live below `/` should populate the breadcrumb on mount by calling
`setBreadcrumbItems([...])` from `useBreadcrumb()`, using **translated** titles.
Items have shape `{ key, title, active?, linkProps? }` — set `active: true` on
the trailing item.

`BreadcrumbProvider` exposes **two** contexts, and the split is deliberate:

- `useBreadcrumb()` → `{ setBreadcrumbItems }` only. Stable identity, so the ~19
  pages that merely *write* their trail never re-render when the trail changes.
- `useBreadcrumbItems()` → the item array. Reserved for the layout that renders
  it (`MainLayout`).

Never merge the two back into a single context value, and never widen
`useBreadcrumb()` to return the items: that re-subscribes every page in the app
to state it does not read.

## Environment & Configuration

Vite reads public runtime variables through `import.meta.env`. `.env.dist` is
the versioned template that documents every variable; copy it to `.env` (the
local configuration, git-ignored) and fill in your values. The known variables
are:

```env
VITE_API_URL=/api   # Base URL for httpClient (relative or absolute)
VITE_STATIC_URL=    # Optional; leave empty to request static assets relatively
```

Each variable is typed in `src/vite-env.d.ts` (`ImportMetaEnv`): declare a new
one there instead of casting `import.meta.env.X` where it is read.

`VITE_API_URL` may be relative (`/api`) — the dev server proxies `/api` and
`/uploads` to the Kong gateway on `http://localhost:20800` (see
`vite.config.ts`). In production it is typically an absolute URL.

Tests do not read your `.env`: `vitest.config.ts` sets `VITE_API_URL=/api`
(`test.env`), so the suite behaves the same locally and in CI.

`resolveStaticUrl()` in `src/lib/utils/url.ts` resolves uploaded/static backend
files: it passes absolute URLs through unchanged, then prefers `VITE_STATIC_URL`,
then falls back to the origin of `VITE_API_URL`. `getStaticBaseUrl()` resolves
the asset origin.

**Never hardcode a backend host** in components or API modules — always go
through `VITE_API_URL` / `VITE_STATIC_URL` (directly or via `httpClient` /
`resolveStaticUrl`).

## Coding Style & Naming Conventions

- **TypeScript strict** + `noUnusedLocals` + `noUnusedParameters` +
  `noUncheckedSideEffectImports`. The build fails on dead code or unused
  parameters — prefix unused args with `_` only when truly intentional. Prefer
  explicit types at API boundaries, form payloads, and reusable utilities.
- **ESLint flat config** (`eslint.config.js`): JS recommended + TypeScript
  ESLint recommended + React Hooks (the official plugin, owner of every hook
  rule) + ESLint React (`@eslint-react/eslint-plugin`,
  `recommended-type-checked`, on `src/`). ESLint React ships copies of the
  hook rules: they are turned off so an error is reported once. The shadcn
  primitives in `src/components/ui/` skip its React 19 idiom rules
  (`use` over `useContext`, `<Context>` as provider) rather than being
  edited. React Refresh (`only-export-components`, `vite` preset) keeps a
  component file to component exports, so Fast Refresh can update it in
  place: put a shared helper in the feature's `utils/` (e.g.
  `features/Shop/utils/quantity.ts`). Context files, shadcn primitives and
  tests are exempt. Vite/Vitest/Tailwind config files are ignored.
- **Components are pure**: the same props, state and context give the same
  render. React may run a render several times, interrupt it or start it
  again, and the React Compiler may skip it. While rendering (hook bodies,
  `useMemo` and state updaters included), never change an outside variable,
  write to the DOM or to storage, send a request, show a toast or call
  `navigate()`.
  A side effect goes in the event handler that causes it, or in `useEffect`
  when it synchronizes with an external system. Reading a changing outside
  value (`localStorage`, `matchMedia`, the clock) is impure too: read it
  through `useSyncExternalStore`, and draw a random value in the handler, not
  in the updater (`toggleShuffle` in `useJukeboxPlayer`). `react-hooks` lint
  catches the direct cases only, not a helper that hides the read. Allowed:
  adjusting the component's own state under a condition (see "Derive, don't
  copy into state") and a cache whose answer depends only on its input
  (`formatPrice`). References: `useTheme`, `useVoteStatus`, `useNow`.
- **Rules of Hooks**: React matches each Hook to its state by call order, so
  every render must call the same Hooks in the same order.
  - Call a Hook at the top level of the component, never in a condition, a
    loop, a nested function or after an early `return`: the condition goes
    inside the Hook (`useEffect(() => { if (open) … }, [open])`,
    `enabled: !!userId` for a query).
  - Call it only from a component or a custom Hook (`useXxx`), never from a
    plain function: outside React, read the store (`getSession()`).
  - Exception: `use()` may be called in a condition or a loop, but still only
    from a component or a custom Hook, and never in a `try` block.
  - `react-hooks/rules-of-hooks` and `exhaustive-deps` are errors: fix the
    code, never disable them.
- **Props are read-only**: `no-param-reassign` (`props: true`) forbids
  reassigning a parameter or writing to its properties, so a component never
  mutates what it receives — the parent produces the new value. Only `config`
  is exempt (Axios interceptors). The rule does not see mutating method calls
  (`items.push(...)`, `.sort()` in place): type array props as read-only in
  `XxxProps` (`readonly items: readonly CartItem[]`) so TypeScript rejects
  them, and copy first (`[...items].sort(...)`). Keep domain models mutable.
- **State is read-only**: never mutate a value held in `useState` (or in the
  React Query cache) — build a new one and pass it to the setter
  (`setUser({ ...user, name })`, `new Set(prev).add(id)`). React detects
  changes by reference, so an in-place mutation can skip the re-render or
  alter a previous render's state. When the next value depends on the
  previous one, use the updater form, even for a simple toggle:
  `setOpen((prev) => !prev)`, not `setOpen(!open)` — React queues updates,
  and the updater always receives the latest one. Reference: `CategoryMenu`.
- **Derive, don't copy into state**: a value computable from props, another
  state, the URL or a query or mutation result (a full name, a filtered list,
  a token check outcome) is computed during render — never stored in
  `useState` and kept in sync from an effect or a callback, a copy that
  drifts the day one source changes without the other. Read
  `mutation.isSuccess` / `mutation.variables` instead of copying them in
  `onSuccess`. Keep in state only what nothing else holds (a toggle, a user
  choice, data loaded on demand), and store an id rather than a copy of an
  object from a list (`addressId`, then `addresses.find(...)`). The React
  Compiler memoizes components and hooks at build time (see "React
  Compiler"): don't add `useMemo` / `useCallback` / `memo` for
  performance; the value stays derived. To reset a component when its input changes, give it a
  `key` instead of resetting it from an effect (`ProductCartControls`,
  remounted per product). When only part of the state must follow the
  input, adjust it during render: keep the previous input in state and,
  when it differs, update both in the same render
  (`if (pathname !== location.pathname) { setPathname(...); setOpen(false); }`)
  — never from an effect, which first renders the stale state. References:
  `CatalogContext` (category read from the URL), `CategoryMenu`,
  `UserAddressesPage`, `AuthNav`.
- **Lift state up**: when several components read or change the same value,
  it lives once, in their closest common owner, which passes it down as
  props with a callback to change it (`value` + `onChange`); the children
  hold no copy of it. Pick the owner by what spans them: the parent
  component (`CartPage` owns the cart mutations, `CartLineRow` only reports
  `onQuantityChange` / `onRemove`), the URL for navigable state (`?cat` in
  `CatalogContext`, `?page` in `CatalogCard`), the React Query cache for
  server data, a context only when the readers are far apart
  (`BreadcrumbProvider`). Between two routes, the owner is the navigation:
  pass the value in `navigate(to, { state })` and read it with
  `readStringField(location.state, …)`. Never hand it over through
  `sessionStorage` / `localStorage`: a second channel, invisible to both
  sides' tests, drifted once already (the success pages could not be
  reached). Cover such a handoff with a test that goes from the first page
  to the second.
- **One-way data flow**: data goes down as props, change requests go up as
  callbacks. The owner of a state is the only one that changes it; a child
  shows the value it receives and calls a callback named after the intent
  (`onSelectCategory`, `onQuantityChange`, `onRemove`) — the owner decides
  what it does. A controlled child may receive a setter as that callback
  (`onOpenChange={setOpen}`). A child never pulls its parent's state
  itself: never pass a hook or a getter as a prop (`context={useXxx}`, then
  `context()` in the child) — the parent calls the hook and passes down the
  value and the callback. A hook passed as a value also escapes the
  `react-hooks` lint. References: `CatalogMenu` → `CategoryMenu`,
  `CartPage` → `CartLineRow`, `Products` → `Paginate`.
- **Composition over copy**: when the same frame (page shell, card, column
  layout, icon + title row) appears in a second place, extract a container
  that defines only that frame and takes its content from the parent through
  `children`, or through named slots when there are several areas (`aside`,
  `icon`, `title`). A container never decides its own place in the page:
  `UserErrorCard` renders the card alone, and each page wraps it in
  `PageShell`. Components driven by their data (`ProductCard({ product })`)
  stay specialized: the rule targets frames, not every component.
  References: `PageShell`, `AuthPageLayout`, `RoleSection` in `UserDashboard`.
- **Prettier** (authoritative): 2-space indent, double quotes, semicolons,
  trailing commas `es5`, `printWidth: 80`, `arrowParens: always`, LF endings.
- **Naming**: `PascalCase` for components and pages (`LoginForm.tsx`,
  `UserHomePage.tsx`); `camelCase` for hooks/utils (`useLogin.ts`, `helper.ts`);
  schema factories are `createXxxSchema(t)`; Zod form types are
  `XxxFormData = z.infer<ReturnType<typeof createXxxSchema>>`; local kebab-case
  utility files where they match nearby files (`category-tree.ts`).
- **`interface` vs `type`**: use an `interface` for any named object shape —
  domain models, API payloads, component props (`XxxProps`), context values,
  service contracts. Use a `type` alias only when the declaration is not a plain
  object: a union (`LangCode`, `AppSubject`), an intersection with a non-interface
  type (`Omit<…> & { … }`, `ComponentProps<"div"> & VariantProps<…>`), a
  mapped/utility type (`Partial<…>`, `Pick<…>`), a function signature, a
  conditional type, or a `z.infer<…>`. When the base is itself an interface,
  extend it (`interface LoadingButtonProps extends ButtonProps`) rather than
  intersect it: `extends` rejects an incompatible property at the declaration,
  whereas `&` silently turns it into `never`.
- **Payloads stay separate from domain models**: always declare a request
  payload (`XxxCreatePayload`, `XxxUpdatePayload`, …) as its own interface,
  independent of the "pure" domain type it creates or updates (`ShopAddress`).
  Never link the two — no `extends`, no `&`, no `Pick` / `Omit` in either
  direction — even when they share most of their fields: what the API accepts
  and what it returns evolve on their own. Deriving one payload from another
  payload stays fine (`XxxUpdatePayload = Partial<XxxCreatePayload>`).
- **Arrow vs classic functions**: they differ on `this`. A classic
  `function` gets it from the call; an arrow function takes it lexically
  from where it was created. An arrow function also has no `arguments` and
  cannot be called with `new`. Hence:
  - Callbacks and short logic are arrow functions: `.map(...)`, `onSuccess`,
    event handlers, Axios interceptors.
  - A classic `function` is required when the behavior depends on the call:
    a function called with `new` (a constructor mock such as
    `mockImplementation(function (...args) { return new Original(...args); })`
    in `helper.test.ts`) or a method that reads `this`. Never write such a
    method as an arrow function.
  - Never read `arguments`: use rest parameters (`cn(...inputs)`).
  - Hooks and helpers are `const` arrow functions
    (`const useCart = () => ...`, `export const resolveStaticUrl = (...) =>`),
    including module-private ones (`getAcceptLanguage` in `httpClient.ts`).
    Components use both forms (`export default function LoginForm()`,
    `const ProductCard = ({ product }: ProductCardProps) => ...`): match the
    style of the file and its neighbours, and don't convert one form into
    the other in an unrelated change.
- **Imports**: always `@/` absolute. Group order in practice: external libs,
  then `@/...`.
- **Locale of comments**: French (the project's working language). Keep
  comments short and useful; do not add English/French duplicates for
  self-explanatory code.
- **Texts shown to the user**, toasts included, come from i18n in both
  languages, never from a string in the code. Outside a component, read them
  with `i18n.t(...)` (`@/i18n`) from `common`, the namespace always loaded.
- **Test titles** (`describe` / `it` strings): always in **English**. This
  matches the existing suite and keeps CI output readable regardless of locale.

## Shared Infrastructure (`src/lib/`)

- **`lib/api/httpClient.ts`** — single Axios instance. Reads `VITE_API_URL`,
  injects `Authorization: Bearer <token>` from the session store
  (`getAuthToken()`) — only on requests to the API (`VITE_API_URL`), never on
  an absolute URL to another host or path — sets `Accept-Language` from `i18nextLng`
  (clamped to `fr` or `en`, falling back to browser language), strips
  `Content-Type` for `FormData`. The backend's 401 body carries no usable
  code (LexikJWT's default message only), so the response interceptor reads
  the reason from the token the request carried, then dispatches
  `auth:logout` and calls `signOut()`:
  - token past its `exp` (30 s leeway) → `reason: "expired"`
  - token still valid for the front → `reason: "invalid"`
  - request sent without a token, or with a token that is no longer the
    stored one (another tab, another account) → nothing: the current
    session is not the one refused
  - `/login` is exempt; a network error keeps the session.
- **`lib/api/contact.ts`** — top-level (non-feature) API call.
- **`lib/api/queryClient.ts`** — `createQueryClient()`, the app's React Query
  settings. A failed query is retried only for a passing failure (no response,
  5xx), never when the API refuses it (4xx). Data stays fresh for 30 s
  (`DEFAULT_STALE_TIME`): coming back to a page does not call the API again, so
  **a mutation must invalidate everything it changes** — no refetch at mount
  will make up for it. Set `staleTime: 0` in the hook of a list announced by a
  live counter (`useMailboxMessages`, `useContacts`) or that must be exact
  (`useCart`).
- **`lib/utils/queryKeys.ts`** — TanStack Query key factories. Add new keys
  here, never inline. Current: `userKeys.all | me() | detail(id) | others(id)`.
  **Per-user data must index its key on the account id** (e.g.
  `cartKeys.mine(userId)`, `shopKeys.addresses(userId)`) — see "User-scoped
  queries" under Common Contribution Patterns.
- **`lib/utils/ability.ts`** — CASL setup. Roles
  `ROLE_USER < ROLE_MODERATEUR < ROLE_ADMIN` with hierarchical inheritance.
  Subjects: `ADMIN_CONTENT`, `MODERATOR_CONTENT`, `MEMBER_CONTENT`. Use the
  `<Can I={Action.READ} a={SubjectType.X}>` component from
  `contexts/AbilityContext.tsx` (and `Can not` for negation).
  `AbilityProvider` builds a new ability from the session user each time the
  session changes; nothing updates it by hand.
- **`lib/utils/axiosErrorHandler.ts`** — centralized form-error handler. Maps
  **422 violations** onto `react-hook-form` via
  `setError(violation.propertyPath, ...)`, plus toast-friendly messages for
  403/404/429/5xx/network errors (`errors` in `common.json`). Canonical
  `onError` shape: `handleAxiosError(error, setError, true, defaultMessage)`.
- **`lib/utils/url.ts`** — `resolveStaticUrl(path)` and `getStaticBaseUrl()`.
- **`lib/utils/pageParam.ts`** — `readPageParam` / `setPageParam`: the page
  of a list kept in the URL (`?page=2`, 1 by default and then removed). The
  API answers an empty page past the last one: a paginated list checks
  `isPastLastPage(page, totalPages)` before its empty state and then renders
  `components/LastPageRedirect.tsx`.
  `components/Paginate.tsx` shows five items at most in a narrow list, and its bottom
  copy scrolls back to the top one: render both as direct children of the same
  block, around the list.
- **`lib/utils/helper.ts`** — the single home for date/string/file-size
  formatters (`formatDate`, `formatPrice`, `diffForHumans`, `truncate`,
  `formatFileSize`, `coupeMot`, `supRepLettre`). The older `format.ts` that
  duplicated a subset of these has been removed — do not reintroduce a second
  formatter module.
  `formatDate` and `formatPrice` cache their `Intl` instances per
  (locale, currency) / (locale, showTime): building an `Intl` formatter costs
  one to two orders of magnitude more than formatting with it, and these run
  once per product card or cart line. Custom `Intl.DateTimeFormatOptions` are
  not a reliable cache key, so `formatDate` falls back to the native path when
  `options` is passed. An unparsable date returns `""`.
  `diffForHumans(date, now, locale)` takes the current time from `useNow()`
  (see `lib/time/`), so "2 minutes ago" keeps moving.
- **`lib/utils/category-tree.ts`** — `BaseCategory`, the shape `CategoryMenu`
  reads from any module's categories (`id`, `title`, `hasChildren`). The badge
  count comes from the `getCount` prop (`nbProduct`, `nbImage`…): pass a
  module-level function, an inline one rebuilds the tree on every render.
- **`lib/utils/form.ts`** — shared form constants (`ADDON_W`, `PASSWORD_REGEX`).
- **`lib/utils/typeGuards.ts`** — `isRecord` and `readStringField(value, key)`.
  Read any `unknown` / `any` value (API body, `location.state`, an event
  `detail`) through them instead of casting it with `as`.
- **`lib/utils/apiErrorPayload.ts`** — `getErrorMessage` and `getViolations`,
  the checked readers of an API error body used by `httpClient` and
  `handleAxiosError`.
- **`lib/theme/`** — the day/night theme. `themeStore.ts` holds it: the
  choice stored in `localStorage.theme`, else the system preference
  (`prefers-color-scheme`), followed across tabs and when the system changes.
  It sets the `dark` / `light` class and `color-scheme` on `<html>`; change it
  only through `setTheme(theme)`. Read it in React with `useTheme()`
  (`useSyncExternalStore`, like the auth session). An inline script in
  `index.html` applies the same rule before the first paint, so a dark page
  never flashes light: keep its storage key in step with
  `THEME_STORAGE_KEY`.
- **`lib/time/`** — the site's clock, to the minute. `useNow()` returns the
  start of the current minute and re-renders its readers at each new one, all
  on one timer (`clockStore.ts`). A text that must follow the time never reads
  it during a render (`Date.now()`, `new Date()`), even through a helper: the
  React Compiler keeps the first value. In an event handler, read it directly.
- **`lib/utils.ts`** — shadcn's `cn(...)` (clsx + tailwind-merge).

## API, Data Fetching & Errors

Always use `src/lib/api/httpClient.ts` for backend calls. Put feature-specific
API calls in `src/features/<Feature>/lib/api/`; use `src/lib/api/` only for
cross-cutting endpoints such as contact.

Put TanStack Query keys in `src/lib/utils/queryKeys.ts`; do not inline ad hoc
query keys in components. Authenticated queries should be gated when
appropriate, as `useMe` does with `useIsAuthenticated()`.

**Per-user data must avoid cross-account leaks** with two defenses so a re-login
(possibly as a different user) never serves the previous account's cache:

1. **Per-user key** — include the account id in the query key
   (`useAuthUser()?.id`, e.g. `cartKeys.mine(userId)` /
   `shopKeys.addresses(userId)`) and gate with `enabled: !!userId`, *not* just
   `enabled: isAuthenticated`. This matters most for providers mounted **above
   the router** (e.g. `CartProvider` in `App.tsx`) that never unmount: an
   identity-less key reuses one account's cache for the next. Canonical
   examples: `useCart` (`features/Shop/hooks/useCart.ts`) and `useAddresses`.
2. **Purge on logout** — `useLogout` (`features/Auth/hooks/useLogout.ts`)
   removes every per-user key family (`userKeys`, `memberKeys`, `cartKeys`,
   `shopKeys`, `partnerKeys`, `surveyKeys`, `newsKeys`, `contactKeys`,
   `mailboxKeys`). A **new** family
   whose factories take a `userId` must be added to its `removeQueries(...)`
   list: `useLogout.test.ts` finds such families in `queryKeys.ts` and fails
   when one is not purged.

Use `handleAxiosError(error, setError, true, defaultMessage)` in mutation error
handlers. It maps 422 `violations` onto `react-hook-form`, handles 403, 404,
429, 5xx, and network failures, and keeps toast behavior consistent.

Prefer `src/lib/utils/helper.ts` for new date, file-size, and string formatting
helpers. Use `category-tree.ts` for nested category data used by `CategoryMenu`.

## Auth & Permissions

Auth state lives in **one place**: the session store
`src/lib/auth/authSession.ts`. It keeps the JWT in
`localStorage._auth_en_develop` (the key react-auth-kit used, so sessions open
before the migration survive) and derives the session from it: `{ token, user:
{ id, roles }, expiresAt }`, or `null` when there is no token, it cannot be
decoded or it has expired. CASL rules derive from that session.

- **Read it** in React with the hooks of
  `features/Auth/hooks/useAuthSession.ts`: `useAuthSession()`,
  `useIsAuthenticated()`, `useAuthUser()`. They are built on
  `useSyncExternalStore`, so a sign-in or a sign-out re-renders every reader;
  expiry is checked at each read, and a timer notifies the readers when the
  token reaches its `exp`. Outside React (axios, effects), call
  `getAuthToken()` / `getSession()`.
- **Change it** only through `signIn(token)` (returns `false` when the token is
  unreadable or storage refuses it) and `signOut()` (also clears the
  `_type` / `_state` keys react-auth-kit left behind). Never write the
  `localStorage` key directly.
- **Cross-tab**: the store listens to the `storage` event, so signing in or
  out in one tab is followed by the others.

1. **Login** (`features/Auth/hooks/useLogin.ts`): POST `/login` →
   `signIn(accessToken)` →
   `navigate(requested page ?? "/user", { replace: true })`.
2. **Auto-logout** (a session that ends against the user's will): anywhere
   in the app, dispatch
   `window.dispatchEvent(new CustomEvent("auth:logout", { detail: { reason } }))`.
   `MainLayout` listens for the whole life of the app and calls
   `clearAndRedirect(reason)` from `useLogout`, which removes the per-user
   query families, calls `signOut()`, shows a warning toast for `expired`
   ("Session expired") or `invalid` ("Invalid session") — silent for any
   other reason — then `navigate("/login", { replace: true })`.
   - During use: a 401 (`httpClient`) or the token reaching its `exp` (the
     store's timer, then `MainLayout`'s stale-token check) → toast + redirect.
   - At startup: a token already expired is dropped by
     `clearExpiredSession()` before the first render → no toast.
3. **Listener lifecycle** is centralized in
   `features/Auth/utils/authEventListener.ts` (singleton: `setup`/`remove`/
   `isActive`; exposed as `setupAuthLogoutListener` /
   `removeAuthLogoutListener`). Don't add raw
   `window.addEventListener("auth:logout", ...)` calls — go through these
   helpers to avoid duplicates.

When extending auth, **prefer dispatching `auth:logout` events** over calling
`useLogout` directly from non-React code (axios interceptors, the layout's
stale-token check, etc.).

Permissions are defined in `src/lib/utils/ability.ts`. Roles inherit upward.
Actions: `READ`, `CREATE`, `UPDATE`, `DELETE`, `MODERATE`. Subjects:
`ADMIN_CONTENT`, `MODERATOR_CONTENT`, `MEMBER_CONTENT`. Gate UI with the CASL
`Can` component and extend `ROLE_PERMISSIONS` when new (action, subject) pairs
are added.

**Gate rendering with `<Can>`.** `AbilityProvider` hands down a new
`AppAbility` instance whenever the session changes (sign-in, sign-out, another
account, another tab), so both `<Can>` and `useAbility()` see the current
rules; `<Can>` keeps the rule declarative and next to the markup it guards.
Reserve `useAbility()` for imperative use, such as a one-off `ability.can(...)`
inside an event handler. Never call `ability.update(...)`: the ability is
derived from the session, not kept in sync by hand.

## React Compiler

`babel-plugin-react-compiler` runs in `vite.config.ts` and in
`vitest.config.ts` (`reactCompilerPreset` through `@rolldown/plugin-babel`):
the tests exercise the compiled code that ships. It memoizes every
component and hook it accepts, and relies on the Rules of React, which
`eslint-plugin-react-hooks` checks.

- Existing `useMemo` / `useCallback` stay: the compiler keeps them. New
  code does without them, except for a reference an external system
  compares (an effect dependency read by a library).
- A function the compiler cannot handle is left uncompiled, silently. Known
  case: a `throw`, or a `??` / `?.` / ternary, inside a `try` block
  (`useLogin` computes such values before the `try`).
- `react-hook-form`: `reset(...)` must pass `{ keepFieldsRef: true }`.
  Without it, RHF unregisters the fields and relies on the next render to
  call `register` again, which the compiler memoizes: the inputs keep their
  old values and stop being tracked (`AddressForm`, `ContactForm`). Read
  watched values with `useWatch`, not `watch()`.

## Forms & Validation

Standard pattern (e.g. `LoginForm.tsx`): `react-hook-form` + `zodResolver` + a
Zod **schema factory** that takes a `TFunction` for localized messages
(`createLoginSchema(t)`). **Validation messages must come from i18n** (`t("...")`)
— never hardcode strings inside Zod schemas.

UI primitives are shadcn-style components in `src/components/ui/` (`Field`,
`FieldLabel`, `FieldContent`, `FieldError`, `FieldGroup`, `Input`). Submit
buttons use the project's `LoadingButton` (combines `Button` + `Spinner`,
manages `aria-busy` and `disabled`). Server-side validation errors are mapped to
form fields via `handleAxiosError(error, setError, true, defaultMessage)`.

For password-related logic, **reuse `PASSWORD_REGEX` and constants from
`src/lib/utils/form.ts`** rather than redefining them per schema.

## Internationalization (`src/i18n.ts`)

- Languages: `en` (default + fallback) and `fr`. Persisted in
  `localStorage.i18nextLng`. Detection order: `localStorage`, then `navigator`.
  `src/i18n.ts` copies the current one to `<html lang>` (`languageChanged`),
  which gives screen readers their pronunciation.
- **Lazy-loaded namespaces** via `i18next-resources-to-backend`:
  - Global namespaces (`common`, `navbar`, `home`, `about`, `contact-us`,
    `notFound`) → `src/locales/<lng>/<ns>.json`
  - Auth namespaces — anything starting with `auth-` plus the bare `auth`
    namespace → `src/features/Auth/locales/<lng>/<ns>.json`
  - `user` namespace → `src/features/User/locales/<lng>/<ns>.json`
  - Each community module routes its own namespaces to its feature
    (`news`, `news-comment` → `features/News/locales/…`; `contact` →
    `features/Contact/locales/…`; `mailbox` → `features/Mailbox/locales/…`;
    `forum`, `forum-sujet`, `forum-message` → `features/Forum/locales/…`).
- **The `ns` array of `src/i18n.ts` is loaded at startup**: it holds only the
  layout's namespaces (`common`, `navbar`). The others load with the page whose
  route names them, or else when a component first calls `useTranslation(ns)`,
  which suspends it until they arrive.
  `MainLayout` has a `<Suspense>` around the page and `Header` one around the
  member's links. A component rendered elsewhere in the layout with its own
  namespace needs one too: without it, showing it outside a navigation (at
  sign-in, on a click) freezes the whole site on its previous state until the
  texts arrive.
- When **adding a new namespace**: ensure both `en` and `fr` JSON files exist,
  and add a routing rule to the `resourcesToBackend` callback if the namespace
  lives outside `src/locales/` (`i18n.test.ts` fails without it). Do not add it
  to the `ns` array: name it on the routes of the pages that use it.
- The header language switcher (`components/layout/Header.tsx`) calls
  `queryClient.invalidateQueries()` + `refetchQueries({ type: "active" })` after
  `i18n.changeLanguage` so server data re-fetches with the new `Accept-Language`
  header.

## UI & Styling

- **shadcn-ui** ("new-york" style, base color `neutral`, no RSC) — generated
  components live in `src/components/ui/`, configured in `components.json`. CSS
  variables are defined in `src/index.css`: `:root` holds full `hsl(...)`
  colors and `@theme inline` maps them to Tailwind's color tokens (`primary`,
  `muted`, `destructive`, …). Tailwind 4 has no config file: theme changes go
  in `src/index.css`. Use the `cn()` helper when composing conditional
  Tailwind classes.
- **Tailwind 4 spacing**: `space-x/y-*` sets the margin on the *end* of each
  child but the last, so a child's own margin in the same axis overrides or
  adds to it. Prefer `flex` / `grid` with `gap-*` for new layouts.
- **No Sass**: style with Tailwind classes; avoid adding global CSS to
  `src/index.css` unless the styling is genuinely shared.
- **Icons**: `lucide-react` only (set as `iconLibrary` in `components.json`).
- **Toasts**: `sonner` (`<Toaster />` in `MainLayout`).
- **Confirmations**: never `window.confirm` (browser-styled, blind to the
  theme, blocks the page). Ask through `useConfirm()` from
  `contexts/ConfirmContext.tsx`, which opens the one `AlertDialog` that
  `ConfirmProvider` mounts in `App.tsx`:
  `if (!(await confirm({ title, confirmLabel, destructive }))) return;`.
  `title` is the question; `confirmLabel` names the action (the buttons
  default to « Confirmer » / « Annuler »); `destructive` turns the button
  red for a deletion, a trash or a refusal. It resolves to `false` on
  Cancel, Escape, or when another question replaces it. The render helpers
  mount the provider: a test clicks the dialog's buttons
  (`findByRole("alertdialog")`) instead of spying on `window.confirm`.
- **Dark mode**: class-based (`@custom-variant dark` in `src/index.css`); the
  `.dark` block repeats every `:root` variable with its dark value. The
  sun/moon `ThemeToggle` sits in the header, before the sign-in menu; the
  Sonner `Toaster` reads the same `useTheme()`. `next-themes` is not used: in
  a client-only app it renders a `<script>` that React 19 warns about and
  never runs.
- **Colors come from the theme tokens** (`bg-background`, `bg-card`,
  `bg-muted`, `bg-page`, `text-foreground`, `text-muted-foreground`,
  `border-border`…), never from fixed grays (`text-gray-600`, `bg-white`,
  `bg-gray-50`, `text-slate-900`) that stay light in dark mode. A fixed palette
  color (a blue link, a colored badge) needs its `dark:` variant. Exception:
  surfaces dark in both modes (header, modules menu, mobile menu, footer)
  and the blue hero keep their fixed colors.

**Accessibility expectations** (enforced by review, not by lint):

- Icon-only buttons need an `aria-label`.
- Form controls need an associated label (`<FieldLabel htmlFor=...>` or
  `<label>`).
- Loading/busy states must expose `role="status"` (Spinner) or `aria-busy`
  (LoadingButton).
- Use `<Link>` / `<NavLink>` for navigation, never manual `window.location`
  mutations.
- `SkipLink` stays the first focusable element of `MainLayout`: nothing
  focusable goes before it.

## Pre-commit Hook (Husky)

`.husky/pre-commit`:

1. **Refuses commits on `main` / `master`** (use a `feat/*`, `fix/*` or
   `chore/*` branch; `--no-verify` only in emergencies).
2. Runs `npm run lint`.
3. Runs `npm run test:staged`, which type-checks first through
   `pretest:staged`, then runs only the tests related to the staged files. A
   change to `package.json` or `vitest.config.ts` still runs the whole suite.

The hook does not replace the whole suite: run `npm run test:ci` once before
pushing (`/livrer` does it).

`main` is protected on GitLab: it only moves through a merge request.

## Testing Guidelines

### Configuration

- **Vitest 5 + jsdom**, globals enabled (`describe`, `it`, `expect`, `vi` are
  ambient — `tsconfig.app.json` has `"types": ["vitest/globals"]`).
- Test discovery: `src/**/*.test.{ts,tsx}` and `src/**/__tests__/**/*.{ts,tsx}`.
- Setup file `src/setupTests.ts`: imports `@testing-library/jest-dom/vitest`,
  loads every translation namespace up front (the app loads them on demand),
  resets `i18n` to `en` before each test, polyfills `scrollTo` /
  `URL.createObjectURL` / `matchMedia`, and trims Testing Library's verbose DOM
  dump. `vi.clearAllMocks()` runs before each test; `cleanup()` after.
- Reporter: `dot`. Test timeout: **10 s**. Locally, at most **5 workers**, so
  that two suites can run at the same time; CI keeps the Vitest default.
- **Pool `vmForks`**: jsdom is set up once per worker, not once per file, and
  each file still gets its own `window` and modules. `vmMemoryLimit` recycles
  a worker that keeps too much memory. As in a browser, `window` and
  `window.location` cannot be replaced (`vi.stubGlobal` throws): put the call
  in a helper and mock it (`lib/utils/reloadPage.ts`). Never set
  `isolate: false`: files would share their modules, mocked or not.
- **Coverage exclusions** (`vitest.config.ts`): `contexts/`, `layouts/`,
  `lib/api/`, `lib/utils/`, `types/`, `components/ui/`, `main.tsx`, `i18n.ts`,
  `features/Auth/utils/authEventListener.ts`. Still test these when behavior is
  risky, but don't expect them to improve coverage metrics.

### Render Helpers (`src/lib/utils/tests/`)

Pick the **smallest helper that fits**, never re-build providers manually:

- **`renderPage(path, userType?, customUser?, initialState?)`**
  (`renderPage.tsx`) — renders the full app via
  `createMemoryRouter(AppRoutes)` with HelmetProvider + BreadcrumbProvider +
  AbilityContext + QueryClientProvider + Suspense. Mocks `RequireAuthOutlet` to a
  passthrough `<Outlet />` so protected pages render unconditionally. Use for
  **page integration tests**. Pages load on demand, so the first lookup of a
  test waits for the page (`await screen.findBy…`), and an absence is only
  checked after it. It also returns the `router`: call
  `await act(() => router.navigate("/products/2"))` to change the URL while
  the page stays mounted (a route param change, as in `ProductDetailPage`).
- **`renderComponentQuery(children)` / `renderComponentAbility(children,
  userType?, customUser?)`** (`renderComponent.tsx`) — narrower providers for
  **component-level** tests. The providers go through Testing Library's
  `wrapper` option, so `rerender(<Component {...newProps} />)` keeps them and
  the component stays mounted with its state: never wrap the `rerender`
  element in a provider again.
- **`renderHookTest({ hook, queryClient? })`** (`renderHook.tsx`) — wraps in
  `QueryClientProvider` for **hook tests**.
- All three create a fresh `QueryClient` with `retry: false`, `staleTime: 0`,
  `gcTime: 0` and auto-import `mockAuthHelper` + `i18n`.

| Scenario | Helper |
|---|---|
| Full page with routing, breadcrumb, Helmet | `renderPage(path, userType?)` |
| Component using `useQuery` / `useMutation` | `renderComponentQuery(<Component />)` |
| Component using `<Can>` or `useAbility()` | `renderComponentAbility(<Component />, userType?)` |
| Custom hook (React Query or standalone) | `renderHookTest({ useHook: () => useMyHook() })` |

### Mock Helpers (`src/lib/utils/tests/mocks/`)

Import them at the **top of the test file** to apply their `vi.mock(...)` side
effects globally:

- **`mockAuthHelper.ts`** — mocks the session hooks
  (`useAuthSession`, `useIsAuthenticated`, `useAuthUser`) and replaces the
  store's `signIn` / `signOut` with spies, keeping its readers real. Exports
  the `signIn` / `signOut` spies (and the `useAuthUser` mock used by cross-account
  leak tests).
- **`mockRouterHelper.tsx`** — mocks `react-router`. Replaces `Link` /
  `NavLink` with an anchor that calls `preventDefault()` so jsdom doesn't
  navigate. Exports `navigate`, `location` (plus `setLocation(over)`), and
  `useSearchParams` (plus `setSearchParams(qs)`).
- **`mockToastHelper.ts`** — mocks `sonner`'s
  `toast.{success,error,warning,info}` (preserves the rest of the module).
- **`mockFunctionHelper.ts`** — mocks `@/lib/utils/helper.ts` formatters so
  date-driven snapshots stay stable.

### Session Tokens (`src/lib/utils/tests/makeJwt.ts`)

`makeJwt({ sub?, roles?, expiresIn? })` builds an unsigned JWT the session
store can decode (`expiresIn` negative for an expired one). Use it when a test
runs the real store instead of `mockAuthHelper` (`authSession.test.ts`,
`RequireAuthOutlet.test.tsx`, `AbilityContext.test.tsx`).

### Axios Builders (`src/lib/utils/tests/axiosHelper.ts`)

`makeAxiosResponse`, `AxiosResponseOK`, `makeAxiosError`,
`makeValidationError422(violations)`,
`makeRateLimitError429(message?, retryAfterSeconds?)` — use these instead of
hand-rolling `AxiosError` / `AxiosResponse` (axios v1 expects
`InternalAxiosRequestConfig`; the helpers stub it).

### Test Fixtures & User Types

`src/lib/utils/tests/userTypes.ts` exposes
`userMap: { UserAdmin, UserModer, UserMember }` backed by JSON fixtures in
`src/features/User/__tests__/fixtures/`. Pass
`"UserAdmin" | "UserModer" | "UserMember"` to the render helpers to get the
corresponding ability + auth state. There's also `user-member-empty.json` for
the "minimal-data" case.

### Test Generation Conventions (mandatory — base every generated test on this)

All generated tests **must** follow these conventions, derived from the existing
test suite. Do not invent patterns not listed here.

#### File structure and import order

Imports must appear in this exact order — mock side-effect imports first, then
everything else:

```typescript
// 1. Mock side-effect imports (must precede component imports so vi.mock hoisting works)
import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/lib/utils/tests/mocks/mockRouterHelper";
import "@/lib/utils/tests/mocks/mockToastHelper";
import "@/lib/utils/tests/mocks/mockFunctionHelper"; // only when testing date/string formatters

// 2. Named exports from mock helpers (after the side-effect import of the same file)
import { signIn, signOut } from "@/lib/utils/tests/mocks/mockAuthHelper";
import { navigate, toast } from "@/lib/utils/tests/mocks/mockToastHelper";

// 3. Testing library + vitest
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi, type Mock } from "vitest";

// 4. Render helpers
import { renderPage } from "@/lib/utils/tests/renderPage";
import { renderComponentQuery, renderComponentAbility } from "@/lib/utils/tests/renderComponent";
import { renderHookTest } from "@/lib/utils/tests/renderHook";

// 5. Axios builders
import { makeAxiosResponse, makeAxiosError, makeValidationError422 } from "@/lib/utils/tests/axiosHelper";

// 6. Fixtures and types
import rawUser from "@/features/User/__tests__/fixtures/user-admin.json";
import type { User } from "@/features/User/types/user";

// 7. vi.mock declarations (module mocks hoisted by Vitest)
vi.mock("@/features/Shop/lib/api/addresses", () => ({
  getAddresses: vi.fn(),
}));

// 8. Subject under test
import { ComponentOrHook } from "@/features/...";
```

#### Setup function pattern

Every `describe` block exposes a local `setup()` function. Render once per test,
never share render state across tests:

```typescript
describe("ComponentName", () => {
  const setup = (overrides?: Partial<Props>) => {
    return renderComponentQuery(<Component {...overrides} />);
  };

  it("should render correctly", () => {
    setup();
    expect(screen.getByRole("heading", { name: /title/i })).toBeInTheDocument();
  });
});
```

#### Mock patterns

**API functions**: cast the import to `Mock` at the top of the describe block,
then use `mockResolvedValueOnce` / `mockRejectedValueOnce` per test:

```typescript
import { getAddresses } from "@/features/Shop/lib/api/addresses";
const mockGetAddresses = getAddresses as Mock;

it("loads addresses", async () => {
  mockGetAddresses.mockResolvedValueOnce(makeAxiosResponse(addresses));
  // ...
});
```

**Hook returns**: mock hooks with `mockReturnValue` in `beforeEach`, then
override per test:

```typescript
import { useMe } from "@/features/User/hooks/useMe";
vi.mock("@/features/User/hooks/useMe");

beforeEach(() => {
  vi.mocked(useMe).mockReturnValue({ data: user, isPending: false, isError: false });
});
```

When the mocked hook is typed (`vi.mocked(...)`) and the component reads only a
few fields of a large result (`UseQueryResult`, `UseMutationResult`), wrap the
partial value in `partialMock<T>()` from `@/lib/utils/tests/partialMock`. Never
write `{ ... } as unknown as ReturnType<typeof useX>`: that cast accepts any
shape, while `partialMock` still type-checks every field you provide.

```typescript
vi.mocked(useClearCart).mockReturnValue(
  partialMock<ReturnType<typeof useClearCart>>({ mutate: clearCart })
);
```

**spyOn**: use `vi.spyOn` only for methods on already-constructed objects (e.g.
`queryClient`, `i18n`). Never spyOn a module function that could be mocked with
`vi.mock`.

#### Assertions and selectors

Prefer selectors in this priority order: ARIA role → label → placeholder →
visible text → `data-testid` (last resort).

```typescript
// ✅ preferred
screen.getByRole("button", { name: /sign in/i });
screen.getByLabelText(/email address/i);
screen.getByPlaceholderText(/name@example\.com/i);

// ✅ async variants
await screen.findByRole("alert");
await waitFor(() => expect(result.current.isSuccess).toBe(true));

// ⚠️ last resort
screen.getByTestId("my-element");
```

Use `within(container)` when multiple identical elements exist in the DOM:

```typescript
const nav = screen.getByRole("navigation", { name: /breadcrumb/i });
expect(within(nav).getByRole("link", { name: "Home" })).toBeInTheDocument();
```

#### Async interactions

Always set up `userEvent` before rendering:

```typescript
it("submits the form", async () => {
  const user = userEvent.setup();
  setup();

  await user.type(screen.getByLabelText(/email/i), "test@example.com");
  await user.click(screen.getByRole("button", { name: /submit/i }));

  await waitFor(() => {
    expect(mockSubmit).toHaveBeenCalledWith({ email: "test@example.com" });
  });
});
```

#### Testing React Query hooks

```typescript
describe("useAddresses", () => {
  const setup = () => renderHookTest({ useHook: () => useAddresses() });

  it("returns addresses on success", async () => {
    mockGetAddresses.mockResolvedValueOnce(makeAxiosResponse(addresses));
    const { result } = setup();
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(addresses);
  });

  it("invalidates cache on mutation", async () => {
    mockCreateAddress.mockResolvedValueOnce(makeAxiosResponse(newAddress));
    const { result, queryClient } = renderHookTest({ useHook: () => useCreateAddress() });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    result.current.mutate(payload);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(invalidateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: expect.arrayContaining(["shop", "addresses"]) })
    );
  });
});
```

For any per-user query, add a **cross-account leak test**: on a shared
`QueryClient`, render the hook with one `useAuthUser` id, then with another, and
assert the second account gets a fresh fetch and never the first account's
cached data. Models: `features/Shop/__tests__/hooks/useCart.test.ts` and
`useAddresses.test.ts`.

#### Fixtures

Store test data as JSON in `src/features/<Feature>/__tests__/fixtures/` and
type-cast it on import:

```typescript
import rawAddresses from "@/features/Shop/__tests__/fixtures/addresses.json";
import type { Address } from "@/features/Shop/types/address";
const addresses = rawAddresses as Address[];
```

**Any value typed as a domain model must come from a fixture file** — a `Cart`,
a `Product`, a `User`, an `Address`, an order… — regardless of its size. This
applies to a *single* object, not only to lists: an inline
`const cart: Cart = { ... }` in a test file is a rule violation, even when it is
only fifteen lines long. Fixtures are shared across test files, so the shape
stays in one place when the backend contract moves.

Conventions:

- **Naming**: singular file for one entity (`product.json`, `category.json`,
  `cart.json`), plural for a collection (`products.json`, `addresses.json`).
  Suffix variants of the same entity (`cart-empty.json`,
  `user-member-empty.json`).
- **Import alias**: `raw<Thing>` (`rawCart`, `rawAddresses`), then a cast into a
  typed local: `const cart = rawCart as Cart;`.
- **Variants**: prefer a second fixture file over deriving a variant by spread
  (`{ ...cart, items: [] }`) when the variant is a meaningful state of the
  domain — an empty cart, a user with no data. Reserve the spread for a one-off
  tweak local to a single assertion.
- Fixtures must be **valid JSON only** — no comments, no trailing commas, and no
  values a real API response could not return.

Ad hoc literals that are *not* domain models — a props override, a payload sent
to a mocked mutation, an auth user stub — stay inline in the test file.

#### Describe / it naming

- `describe`: component or hook name, exactly as exported (`"AddressForm"`,
  `"useAddresses"`). Nest with a topic string for grouping (`"validation"`,
  `"on success"`, `"loading state"`).
- `it`: starts with `"should"` + present-tense verb. Always in **English**.

```typescript
describe("AddressForm", () => {
  describe("validation", () => {
    it("should show required field errors on empty submission", async () => { ... });
    it("should accept a valid address", async () => { ... });
  });
  describe("on submit error", () => {
    it("should map 422 violations onto form fields", async () => { ... });
    it("should display a toast on 500 error", async () => { ... });
  });
});
```

#### What to cover per file type

| File type | Minimum coverage |
|---|---|
| Page component | renders without crashing; Helmet title; breadcrumb items; loading state (spinner); error state; happy-path data display |
| Form component | renders fields; client-side validation errors; successful submission (API called with correct payload, toast shown, navigation triggered); 422 violations mapped to fields; loading button disabled while submitting |
| Hook (query) | success path; error path; correct query key used |
| Hook (user-scoped query) | success / error / correct key **+ cross-account leak test** (see above) |
| Hook (mutation) | success path (correct API called, cache invalidated / refetched); error path (toast or `setError`); loading state |
| Non-form component | renders given props; conditional rendering branches |

#### Reusable test utilities

`src/lib/utils/tests/base-tests.ts` exposes helpers like
`expectSpinnerWhileLoading()`. Use them instead of duplicating the same
assertions across files.

## Common Contribution Patterns

- **Adding an API call**: put it in the feature's `lib/api/<entity>.ts` (or
  `src/lib/api/` if cross-cutting). Always go through the shared `httpClient`.
- **Adding a new query**: add the key factory to `lib/utils/queryKeys.ts`, then
  write the hook using `useQuery` + that key. Gate authenticated queries with
  `enabled: useIsAuthenticated()` (see `useMe`).
- **Adding a new mutation that touches user data**: invalidate or remove
  `userKeys.*` in `onSuccess`. On logout, `useLogout` removes `userKeys.all` —
  don't duplicate that elsewhere.
- **User-scoped queries (cross-account leak prevention)**: index the query key
  on the account id and gate with `enabled: !!userId`; ensure `useLogout` purges
  its key family (see "API, Data Fetching & Errors"). References: `useCart`,
  `useAddresses`.
- **Adding a permission-gated UI**: wrap with
  `<Can I={Action.READ} a={SubjectType.X}>`. Add the corresponding `can(...)`
  rule in `ROLE_PERMISSIONS` inside `lib/utils/ability.ts` for a new (action,
  subject) pair. Subjects are role-keyed and inherited via `ROLE_HIERARCHY`.
- **Adding a guarded route**: nest under
  `<Route element={<RequireAuthOutlet fallbackPath="/login" />}>` in `routes.tsx`. For
  guest-only flows, use the local `<GuestOnlyOutlet fallbackPath="/user" />`.
- **Adding a translated screen**: create `<ns>.json` files under the appropriate
  `locales/<lng>/`, add the `resourcesToBackend` routing in `src/i18n.ts` if
  they live outside `src/locales/`, then `useTranslation("<ns>")` in the
  component.

## End-to-end Tests (Playwright)

`e2e/` drives a real Chromium against the Vite dev server (port 4300) and the
running `back_php` stack. It covers what jsdom and mocked APIs cannot: the
auth session in a real browser, several tabs, real API and gateway answers.
How to run, debug and write them: `e2e/README.md`.

- Accounts come from `.env.e2e` (git-ignored, template `.env.e2e.dist`):
  never commit credentials.
- The `setup` project checks the stack and saves one session per role in
  `e2e/.auth/` (git-ignored); tests reuse it with
  `test.use({ storageState: STORAGE_STATE.member })` instead of signing in.
- The gateway allows 10 sign-ins a minute: only tests about the login form
  itself go through it, via `submitLoginForm` / `submitCredentials`, which
  wait out a 429.
- Import `test` and `expect` from `e2e/support/fixtures.ts`, not from
  `@playwright/test`, to get the shared fixtures.
- Titles in English, comments in French, as in the Vitest suite. `e2e/` has
  its own `tsconfig.json` (checked by `npm run typecheck`) and the same typed
  lint rules as `src/`.
- Not run by the pre-commit hook nor by the CI (no stack there): run
  `npm run e2e` before delivering a change to auth, routing or the session.
- **Agents**: the `/check-auth` skill (`.claude/skills/check-auth/`) runs the
  whole auth security check — the Vitest auth suites, source and bundle scans,
  `npm audit`, the gateway's login rate limit and this suite — and reports
  PASS / FAIL / WARN / KNOWN, with the known gaps in its
  `references/checks.md`.

## CI

GitLab CI uses **Node 24** (`node:24-slim`), the version pinned in `.nvmrc`
for local work: change both together. It runs `npm ci` (the job alone
fills the `.npm/` cache, keyed on `package-lock.json`), then `lint`,
`typecheck` and the tests in parallel:

- **MR and branch pipelines**: `test` splits the suite over 3 parallel jobs
  (`vitest run --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL`). The runners have
  2 vCPU, so the suite is CPU-bound: add shards rather than expect a faster
  single job.
- **`main`**: `coverage` runs the full suite once with coverage
  (`npm run test:cov --ignore-scripts`: the flag skips `pretest:cov`, since the
  `typecheck` job already ran it) and uploads `coverage/` as an artifact.

`workflow:rules` keep one pipeline per change: once a branch has an open MR,
only the MR pipeline runs. A change that touches no code or config file (only
`*.md`, images…) starts no pipeline at all; extend the `changes` pattern in
`.gitlab-ci.yml` if a new kind of file must be checked. A newer push cancels
the running pipeline (`interruptible`).

Keep tests fast and deterministic — no real network calls, no real timers
without `vi.useFakeTimers()`.

## Git & Hygiene

Same policy as the PHP backend (`back_php/AGENTS.md`).

- **Branches**: `main` is protected. Before any commit, create a dedicated
  branch from an up-to-date `main`, prefixed by scope: `feat/*`, `fix/*` or
  `chore/*`, in kebab-case (e.g. `feat/cart`, `fix/avatar-size-copy`,
  `chore/type-aware-lint`). One branch per merge request.
- **Cleanup branch** (exception to the backend policy): small cleanup and
  refactoring commits that change no behavior go together on one
  `chore/cleanup` branch, even when they are unrelated, so they share one MR
  and one pipeline instead of one each. Each commit still covers exactly one
  change, with its own subject: the merge is a fast-forward without squash,
  so they stay separate in `main`'s history. Rebase the branch onto `main`
  before merging; GitLab deletes it after the merge, and the next batch
  starts a new `chore/cleanup`. Features and fixes keep their own branch.
- **Commit**: `git cm "<message>"`. Imperative English subject, **≤ 70
  characters**, sentence case, no conventional-commit prefix, no trailing
  period (e.g. `Add …`, `Fix …`, `Refactor …`, `Memoize cart context value`).
  Use the body for context, breaking changes and design decisions.
- **Push**: `git ps && git f` (push to `origin`, then fetch with prune).
- **Remote**: GitLab (`origin`) is the only remote. GitHub is fed by the GitLab
  push mirror — never push to GitHub directly.
- **Merge**: through a GitLab merge request only. The project uses
  **fast-forward merge** without squash: when the branch is behind, update
  `main` (`git s main && git plr`), then rebase the branch onto it
  (`git rebase main`). GitLab deletes the source branch after the merge.
- **After the merge**: `git done` switches to `main`, pulls with rebase and
  deletes the local branches whose remote is gone.
- **Agents**: the `/livrer` skill (`.claude/skills/livrer/`) runs this whole
  flow — checks, commit split for approval, push, merge request, merge on
  explicit approval, cleanup — and knows the current CI state (no CI credits:
  pipelines are skipped or canceled).

## Commit & Pull Request Guidelines

Commit subjects: follow the Git & Hygiene convention above: imperative, in
English, ≤ 70 characters, and scoped to one change. The pre-commit hook blocks
`main`/`master` and runs lint + type-check + related tests; bypassing with
`--no-verify` is for emergencies only.

PR / MR descriptions should include:

- Summary of behavior and the affected routes/features.
- Linked issue if any.
- Test commands run + their results.
- Screenshots / recordings for visible UI changes.
- Any required env vars or backend assumptions.

## Security & Configuration Tips

- Never commit secrets, `.env.local`, generated `coverage/` / `dist/`, or
  `node_modules/`.
- Only `VITE_`-prefixed variables reach the browser bundle. Anything sensitive
  must stay backend-side.
- The front never relies on the backend's 401 message to tell an expired
  token from a refused one: it reads its own token (see `httpClient`). Keep
  it that way rather than matching LexikJWT's English messages.

## Migrating a Module from en_develop

Modules are ported from the old front `en_develop_v2/front_react`
(`src/features/<Name>/`); `docs/migration-community.md` tracks their progress.

A migration keeps the behaviors and user flows of the old module. Any
difference must be justified by a verified constraint of the new backend or by
an explicit request from the user.

- **Before implementing**: examine the old module's pages, components, hooks,
  API calls and tests. Note its navigation, the position of its actions, its
  forms, preview, validation, loading, errors and permissions. Examine the
  modules already migrated to reuse their visual conventions.
- **While implementing**: reuse the same presentation for a preview and the
  real page, adapt only what the contract imposes, and test the secondary
  interactions.
- **Before delivering**: compare the flows with the old module, check them
  visually when the tools allow it, and report the remaining differences as
  well as the checks not performed.

## Agent-Specific Instructions

- Run `git status --short` before editing — never overwrite uncommitted user
  work.
- Keep diffs scoped to the requested change; match existing architecture instead
  of refactoring opportunistically.
- For new features, add or update tests next to the code (mirroring `__tests__/`
  layout).
- Doc-only changes don't require tests — say so explicitly in the final report.
- Don't rewrite generated UI primitives in `src/components/ui/` or broad style
  files unless the task requires it.
