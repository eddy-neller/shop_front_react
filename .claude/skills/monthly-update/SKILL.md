---
name: monthly-update
description: Mise à jour mensuelle du front (mineures et patchs via npm-check-updates, npm audit, puis majeures choisies une à une par l'utilisateur) sur une branche chore/update-YYYYMMDD, commits validés par le hook husky, puis MR GitLab fast-forward créée et mergée via glab après accord.
disable-model-invocation: true
---

# Mise à jour mensuelle (front npm)

Routine mensuelle : versions mineures et patchs, audit de sécurité, puis montées majeures choisies par l'utilisateur, sur une branche poussée, puis MR GitLab créée et mergée en fast-forward avec `glab`. Ne jamais committer ni pousser directement sur `main` (commits sur `main` bloqués par `.husky/pre-commit`) : `main` ne bouge que par le merge de la MR.

**Mode test** (`/monthly-update test`, argument reçu : `$ARGUMENTS`) : même routine, mais branche `test/monthly-update-YYYYMMDD` (hors convention `feat/fix/chore` : branche locale jetable, jamais poussée), une seule majeure appliquée au plus (pour exercer le chemin), aucun push ni MR (étape 4 remplacée par le résumé), puis proposer de revenir sur `main` et de supprimer la branche avec `git branch -D`.

Tout tourne sur l'hôte (pas de Docker). Outil : `npm-check-updates`, appelé par `npx -y npm-check-updates` (abrégé `ncu` ci-dessous), jamais ajouté au `package.json`. Option `--cooldown 7d` partout : une version publiée il y a moins de 7 jours n'est pas proposée (réduit le risque de paquet compromis, cf. attaques de la chaîne npm).

**Contrôle complet** (abrégé CHECK) : `npm run lint && npm run test:ci && npm run build`. `test:ci` lance vitest une fois (pas de mode watch), `build` fait `tsc -b` puis `vite build` : c'est lui qui vérifie les types (vitest ne le fait pas) et qui valide une montée de Vite ou de ses plugins. Sortie longue : la rediriger vers un fichier du scratchpad et se fier au code de sortie.

## 1. Préparer

1. `git status` doit être propre, sinon s'arrêter et demander (proposer un `git stash` à restaurer à la fin avec `git stash pop --index`).
2. `git switch main && git pull --rebase --prune`.
3. `npm ci` : réinstallation propre depuis `package-lock.json` (relance aussi `prepare`, donc husky).
4. CHECK de référence, sur `main` avant toute mise à jour. S'il échoue, le problème existe déjà : le montrer et s'arrêter (ne pas le mélanger à la mise à jour).
5. `git switch -c chore/update-YYYYMMDD` avec la date du jour (ex. `chore/update-20261213`).

## 2. Mineures, patchs et sécurité

1. `ncu --target minor --cooldown 7d` : lister. La section « Major version zero » contient des passages `0.x` → `0.y` (ex. `eslint-plugin-react-refresh` 0.4 → 0.5) : en semver ce sont des montées **majeures**. Les retirer de cette étape (sauf simple patch `0.x.y` → `0.x.z`) et les reporter à l'étape 3.
2. `ncu -u --target minor --cooldown 7d --reject "<paquets 0.x retirés>"` : réécrit les plages du `package.json`.
3. `npm install && npm update` : installe les nouvelles versions et rafraîchit aussi les dépendances transitives du lock (`npm update` ne touche pas au `package.json`).
   Sortie dans le scratchpad, puis `grep -i 'npm warn deprecated'` : `ncu` propose aussi les versions dépréciées. Une dépendance **directe** dépréciée (ex. `@testing-library/jest-dom` 6.10.0, 2026-12 : changements cassants publiés en mineure) passe par la validation : rester sur la version précédente, ou monter à la majeure recommandée par le message (elle compte alors comme une majeure de l'étape 3). Pour redescendre, `npm install <paquet>@<version>` : corriger la plage du `package.json` ne suffit pas, le lock garde la version qu'elle accepte encore.
4. `npm audit` : noter le décompte avant/après pour le résumé. S'il reste des vulnérabilités, `npm audit fix` (**jamais** `--force`, qui fait des montées majeures sans le dire). Ce qui reste exige une majeure ou n'a pas de correctif : le signaler à l'étape 3 et dans le résumé.
5. `git diff package.json` : relire.
6. CHECK. Tout échec passe par la validation ci-dessous ; le correctif va dans le commit de l'étape.
7. Commit de `package.json` et `package-lock.json` (et des correctifs validés) : `Update Project YYYYMMDD`. Chaque contournement est justifié dans le corps du message.

## 3. Majeures : l'utilisateur choisit

1. Lire `majors.md` (dans le dossier de ce skill) : l'état du mois précédent, blocages compris. Lister : `ncu --target latest --cooldown 7d`, section « Major », plus les `0.x` écartés à l'étape 2. Les préversions sont exclues d'office (ex. `react-auth-kit 4.0.2-alpha` : ne jamais la proposer).
2. Regrouper ce qui doit monter ensemble : `react` + `react-dom` + `@types/react` + `@types/react-dom` ; `vitest` + `@vitest/*` ; `eslint` + `@eslint/js` (+ `typescript-eslint` s'il le faut) ; `vite` + `@vitejs/plugin-react` ; `i18next` + `react-i18next`, etc. Vérifier les `peerDependencies` des nouvelles versions (`npm view <paquet>@<version> peerDependencies engines`) : une majeure peut être **bloquée** par un autre paquet (ex. une lib qui ne supporte pas encore React 19) ou exiger une version de Node plus récente que celle du projet (`.nvmrc` et image CI `.gitlab-ci.yml`, à monter ensemble).
3. Présenter un **tableau numéroté** : n°, paquet(s), version actuelle → cible, ce qui casse (2-3 lignes tirées du CHANGELOG, des notes de release ou du guide de migration), bloqué par / prérequis (Node, autre groupe), effort estimé (faible / moyen / lourd). Indiquer l'ordre conseillé (outillage de dev d'abord, puis runtime ; les dépendances d'un groupe avant lui).
   Mettre `majors.md` à jour avec ce tableau (date, majeures appliquées retirées, blocages levés ou nouveaux) et le committer avec la dernière majeure appliquée, ou dans un commit `Update pending majors` si aucune ne l'est.
4. **Attendre la réponse de l'utilisateur** : il indique les numéros à appliquer ce mois-ci (ou « aucune »). Ne rien appliquer sans ce choix. Ceux qu'il ne retient pas sont reportés tels quels dans le résumé (« majeures reportées »), sans insister.
5. Pour chaque groupe retenu, dans l'ordre conseillé :
   1. `ncu -u --target latest --cooldown 7d --filter "<paquets du groupe>"` puis `npm install`.
   2. Conflit de peer deps (`ERESOLVE`) : ne **jamais** utiliser `--force` ni `--legacy-peer-deps` sans accord. Expliquer quel paquet bloque et proposer avec `AskUserQuestion` : ajouter le paquet bloquant au groupe, ou abandonner cette majeure.
   3. Lire le guide de migration et adapter le code (config ESLint, `vite.config.ts`, `vitest.config.ts`, imports...). Toute modification passe par la validation ci-dessous.
   4. CHECK.
   5. Commit `Upgrade <paquet> to vN` (ou `Upgrade React to v19`, etc. pour un groupe), avec dans le corps les changements cassants traités.
   6. **Abandon** d'une majeure (refus du correctif, blocage) : `git checkout -- .` puis `git clean -fd` limité aux fichiers créés par la tentative (vérifier avec `git status` avant), `npm ci`, et passer au groupe suivant. La noter dans le résumé avec la raison.

## Échecs du CHECK ou du hook au commit

Ne jamais utiliser `--no-verify`.

**Validation obligatoire** : l'utilisateur a un droit de veto sur chaque correctif.

1. Diagnostiquer (étape en échec : lint, types, tests, build ; fichier ; message), à partir du fichier de sortie dans le scratchpad.
2. Ne rien modifier encore. Présenter la solution avec `AskUserQuestion` : la cause en une phrase, le diff exact prévu dans `preview`, en options « Appliquer » (recommandé) plus une alternative crédible si elle existe (ex. corriger le code plutôt que désactiver une règle ESLint ; abandonner la majeure).
3. Appliquer seulement la solution validée, puis relancer le CHECK et recommiter. En cas de refus sans alternative, laisser la branche en l'état et s'arrêter.
4. Un nouvel échec repasse par cette validation.

Cas typiques :

- **Nouvelle règle ESLint** (montée d'`eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`) : corriger le code si c'est un vrai problème ; sinon proposer de configurer la règle dans `eslint.config.js`, en le justifiant.
- **Erreur de types** (montée de `typescript` ou `@types/*`) : corriger le code ; ne pas ajouter de `@ts-ignore` ni `any`.
- **Test qui échoue une fois puis passe en relance** (suite chargée par le hook, timeout de 10 s) : relancer le CHECK une fois ; s'il passe, noter le test dans le résumé comme instable, sans rien modifier. Garder la sortie complète dans le scratchpad pour l'identifier (ne pas la tronquer avec `tail`). Un second échec est un vrai échec.
- **Test cassé** : distinguer un changement de comportement réel de la lib (adapter le code) d'un détail de test (adapter le test).

## 4. Pousser

GitLab via `glab` (merge method du projet : `glab api projects/en-develop-v3%2Freact` → `merge_method`, attendu `ff`). Vérifier d'abord l'accès avec `glab api user` (`glab auth status` peut afficher « Invalid token » alors que l'API répond) ; si l'appel échoue, pousser seulement et donner le lien de création de MR affiché par `git push`.

1. `git log --oneline main..` : relire la liste des commits.
2. `git fetch -p origin` : si `origin/main` a bougé, `git rebase origin/main` (le fast-forward l'exige), puis CHECK.
3. `git push -u origin chore/update-YYYYMMDD`.
4. Écrire la description de la MR dans un fichier du scratchpad (sections **Scope**, **Risque / impact**, **Tests**, complétées des points demandés par `AGENTS.md` : routes / features touchées, commandes de test lancées et résultats, variables d'env ou hypothèses backend) : mineures notables, `npm audit` avant/après, majeures appliquées (avec les changements cassants traités), majeures reportées ou abandonnées (avec la raison), correctifs ajoutés, actions manuelles éventuelles (nouvelle version de Node, variable d'env...), terminée par la ligne d'attribution Claude Code. Puis :
   `glab mr create --source-branch chore/update-YYYYMMDD --target-branch main --title "Update Project YYYYMMDD" --description "$(cat <fichier>)" --remove-source-branch --yes`
5. Vérifier que la MR est mergeable : `glab mr view <iid> -F json`, champ `detailed_merge_status`.
   - `mergeable` : continuer.
   - Statut transitoire (`preparing`, `checking`, `unchecked`, `approvals_syncing`, `ci_still_running`) : revérifier avec une boucle d'attente bornée, lancée via Monitor ou en arrière-plan (pas de `sleep` au premier plan), par exemple `until s=$(glab mr view <iid> -F json | python3 -c 'import json,sys; print(json.load(sys.stdin)["detailed_merge_status"])'); [ "$s" != preparing ] && [ "$s" != checking ] && [ "$s" != unchecked ] && [ "$s" != approvals_syncing ] && [ "$s" != ci_still_running ]; do sleep 10; done; echo "$s"`. Bornes : 2 min pour le calcul de mergeabilité, 15 min si un pipeline CI tourne. Au-delà, le dire et s'arrêter.
   - Autre statut (`need_rebase`, `conflict`, `ci_must_pass`, `not_approved`, `draft_status`, `discussions_not_resolved`…) : dire pourquoi et s'arrêter. Pipeline en échec : lire le log du job (`glab ci view` / `glab ci trace`), en particulier un écart de version de Node entre l'hôte et l'image CI.
6. Demander l'accord avec `AskUserQuestion` (« Merger maintenant » / « Laisser la MR ouverte »), en rappelant les points à vérifier avant la prod. Sans accord, donner le lien de la MR et s'arrêter.
7. Merger : `glab mr merge <iid> --remove-source-branch --yes`, puis vérifier `state` = `merged`.
8. `git done` : retour sur `main`, pull, suppression de la branche locale. Vérifier `git status -sb` (`main` à jour, arbre propre).
9. Donner le lien de la MR et le résumé, en rappelant que GitHub est alimenté par le miroir de push GitLab (ne jamais pousser sur GitHub directement).
