# Majeures en attente

État au **2026-12-13** (`ncu --target latest --cooldown 7d` sur `main` après
`Update Project 20261213`). Lu par `/monthly-update` à l'étape 3 : repartir de
ce fichier, vérifier ce qui a changé (nouvelles versions, blocages levés), puis
le mettre à jour dans le commit de la majeure appliquée, ou dans un commit à
part si aucune ne l'est.

Sources : notes de version et guides de migration officiels, et
`npm view <paquet>@<version> peerDependencies engines`. Non vérifié : Sass,
PostCSS, alias et proxy sous Vite 8 (non cités dans le guide) ; React Router 8
en partie d'après un résumé du changelog.

## Applicables (ordre conseillé)

| # | Groupe | Actuel → cible | Ce qui casse, appliqué au projet | Prérequis | Effort |
|---|---|---|---|---|---|
| 1 | `vitest`, `@vitest/coverage-v8`, `@vitest/ui`, `@testing-library/jest-dom` | 4.1 → 5.1 ; jest-dom 7 → 8 | `clearMocks: true` par défaut (`setupTests` fait déjà `vi.clearAllMocks()`) ; une assertion async non attendue (`resolves`/`rejects`) fait échouer le test ; `vi.mock` hors du niveau racine lève une erreur (aucun cas trouvé) ; `@vitest/ui` demande un jeton (`?token=`). | Node ≥ 22.12. jest-dom 8 exige vitest 5. | faible |
| 2 | `jsdom` | 29.1 → 31.2 | Nouveau moteur CSS : styles calculés et sérialisation peuvent différer. Moteur canvas changé (non utilisé). | Node ^24.15 (hôte et `node:24-slim` OK). | faible |
| 3 | `vite`, `@vitejs/plugin-react` | 7.3 → 8.4 ; 5.2 → 6.3 | Rolldown + Oxc remplacent esbuild/Rollup ; minification Oxc + Lightning CSS ; cible de build Chrome 111 / Safari 16.4. plugin-react 6 retire Babel (option non utilisée). | plugin-react 6 exige vite 8 ; vite peut monter seul d'abord. | moyen |
| 4 | `eslint-plugin-react-hooks` | 5.2 → 7.1 | La montée seule ne change rien : **aucune règle `react-hooks/*` n'est activée** dans `eslint.config.js` (plugin déclaré sans règles). Activer `recommended` ajoute les règles React Compiler (`set-state-in-effect`, `refs`, `purity`…) : décision à part. | Supporte eslint 9 et 10. | faible (moyen si règles activées) |
| 5 | `@hookform/resolvers` | 5.9 → 7.0 | v6 et v7 ne cassent que les résolveurs Effect et TypeBox. Rien pour `zodResolver` ; 7.0.7 corrige la surcharge Zod 4. | aucun | faible |
| 6 | `i18next`, `react-i18next` | 26.7 → 27.2 ; 17.1 → 18.0 | `fallbackLng` par défaut à `false` (fixé à `"en"` dans `src/i18n.ts`) ; `returnEmptyString` à `false` ; `<Trans>` décode toujours les entités (1 usage : `RegisterActivationEmailResendForm`) ; un mock d'i18n doit fournir `on`/`off` ; `strictInterpolationChecks` seulement avec des types de clés déclarés (aucun trouvé). | Node ≥ 22. Monter les deux ensemble. | faible à moyen |
| 7 | `@casl/ability`, `@casl/react` | 6.8 → 7.1 ; 6.0 → 7.1 | `createContextualCan` remplacé par `<AbilityProvider>` de CASL, `useAbility` sans contexte : **réécrire `src/contexts/AbilityContext.tsx`** (mêmes noms `AbilityProvider` / `useAbility`) et revérifier que `<Can>` suit `ability.update()` (cf. `AGENTS.md`). 7.1.1 impose la validation du type de sujet (sécurité). `createMongoAbility` / `AbilityBuilder` inchangés. | aucun | moyen |
| 8 | `react-helmet-async` | 2.0 → 3.2 | Sous React 18, comportement 2.x conservé, mais 3.1/3.2 changent le moment de montage et certains attributs (tests de titre, 22 fichiers avec `<Helmet>`). Les gros changements ne concernent que React 19. | aucun | faible |
| 9 | `tailwindcss` | 3.4 → 4.3 | Config en CSS (`@import "tailwindcss"`), plugin `@tailwindcss/postcss` ou `@tailwindcss/vite` ; `tailwindcss-animate` → `tw-animate-css` ; variables shadcn dans `@theme inline` ; renommages (`shadow-sm`→`shadow-xs`, `ring`→`ring-3`, `outline-none`→`outline-hidden`) ; bordure par défaut `currentColor` ; Sass non supporté dans les fichiers traités par Tailwind. Outil : `npx @tailwindcss/upgrade`. MR à part, avec vérification visuelle. | Navigateurs : Safari 16.4+, Chrome 111+, Firefox 128+. | lourd |

## Bloquées

| # | Groupe | Actuel → cible | Bloqué par | Piste |
|---|---|---|---|---|
| 10 | `eslint`, `@eslint/js` | 9.39 → 10.16 | `eslint-plugin-react` 7.37.5 (dernière version) : peer `eslint` ≤ ^9.7, l'installation échouera sur un conflit de peers (`ERESOLVE`). Sinon effort faible (3 règles ajoutées à `recommended`, suivi du JSX dans `no-unused-vars`). | Attendre une version du plugin, ou le remplacer. |
| 11 | `typescript` | 5.9 → 7.0 | `typescript-eslint` n'accepte que TS `<6.1.0`. TS 7 (natif, Go) n'a pas d'API JS avant 7.1. | Passer en **6.0.x** (accepté) ; le `tsconfig` n'utilise aucune option retirée. |
| 12 | `react`, `react-dom`, `@types/react`, `@types/react-dom` | 18.3 → 19.3 | `react-auth-kit` 3.1.3 et `@auth-kit/react-router` 3.1.3 : peer `react` ≤ ^18 ; la v4 (React 19) n'existe qu'en alpha. Les autres bibliothèques React acceptent déjà 19. Code : 12 `forwardRef` (encore supportés), `createRoot` déjà en place. | Attendre une version stable de `react-auth-kit`, ou changer de bibliothèque d'authentification (lourd). |
| 13 | `react-router` | 7.18 → 8.5 | Exige React ≥ 19.2.7 (n° 12) et Node ≥ 22.22. `react-router-dom` supprimé : 44 imports, `mockRouterHelper.tsx`, `RouterProvider` depuis `react-router/dom`. ESM uniquement. | Après le n° 12. Effort moyen. |

## Déconseillé

| # | Paquet | Actuel → cible | Raison |
|---|---|---|---|
| 14 | `@types/node` | 25.9 → 26.6 | Le projet tourne sous Node 24 (`.nvmrc`) : aligner plutôt sur `@types/node@^24`. |
