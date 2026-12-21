# Majeures en attente

État au **2026-12-13** (`ncu --target latest --cooldown 7d` sur `main` après
`Update Project 20261213`). Lu par `/monthly-update` à l'étape 3 : repartir de
ce fichier, vérifier ce qui a changé (nouvelles versions, blocages levés), puis
le mettre à jour dans le commit de la majeure appliquée, ou dans un commit à
part si aucune ne l'est.

Sources : notes de version et guides de migration officiels, et
`npm view <paquet>@<version> peerDependencies engines`.

## Applicables (ordre conseillé)

Aucune : toutes ont été appliquées.

## Bloquées

| # | Groupe | Actuel → cible | Bloqué par | Piste |
|---|---|---|---|---|
| 10 | `eslint`, `@eslint/js` | 9.39 → 10.16 | Plus bloqué : `eslint-plugin-react` (peer `eslint` ≤ ^9.7) a été remplacé par `@eslint-react/eslint-plugin` (peer `*`) ; `eslint-plugin-react-hooks` et `typescript-eslint` acceptent ESLint 10. Effort faible (3 règles ajoutées à `recommended`, suivi du JSX dans `no-unused-vars`). | Faisable. |
| 11 | `typescript` | 6.0 → 7.0 | `typescript-eslint` n'accepte que TS `<6.1.0` (d'où `~6.0.3` dans `package.json`). TS 7 (natif, Go) n'a pas d'API JS avant 7.1. | Attendre `typescript-eslint`. Les options dépréciées en 6.0 (`baseUrl`…) disparaissent en 7 : n'en réintroduire aucune. |

## Déconseillé

| # | Paquet | Actuel → cible | Raison |
|---|---|---|---|
| 14 | `@types/node` | 24.19 → 26.6 | Aligné sur Node 24 (`.nvmrc`, image CI `node:24-slim`) : les types d'une version plus récente décrivent des API absentes de Node 24. Ne le monter qu'avec Node, les trois ensemble. |
