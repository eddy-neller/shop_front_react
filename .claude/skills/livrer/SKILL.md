---
name: livrer
description: Livre le travail en cours du front React (dépôt GitLab en-develop-v3/react) — vérification lint + types + tests, découpage des commits soumis à validation, commit, push, merge request GitLab, pipeline (annulée tant que les crédits CI manquent), puis merge en avance rapide sur autorisation explicite et ménage des branches mergées. À utiliser dès que l'utilisateur dit « commit et pousse », « committe, pousse, ouvre la MR », « crée la MR et merge-la », « livre », « fais le ménage », « c'est mergé, maj main », « supprime les branches gone », même sans nommer ce skill. Argument `merge` pour merger sans redemander, `menage` pour le seul ménage après un merge fait à la main, `ci` pour laisser tourner et attendre la pipeline, `build` pour vérifier aussi le build de production. Pas pour le back PHP (il a son propre /livrer), ni pour pousser sur GitHub.
---

# Livrer — de l'arbre de travail au `main` à jour

Un seul dépôt : `front_react`, projet GitLab `en-develop-v3/react`. GitLab est le seul distant ; GitHub
est un miroir poussé par GitLab, on n'y pousse jamais. `main` est protégé et ne bouge que par une
MR, mergée en **avance rapide** (`merge_method: ff`, sans squash) : une branche en retard sur
`main` doit être rebasée avant le merge.

```
1. état des lieux → 2. vérifier → 3. découpage ⏸ validation → 4. commits → 5. push
→ 6. MR → 7. pipeline → 8. merge ⏸ (sauf argument `merge`) → 9. ménage
```

Le skill **reprend là où on en est** : des commits déjà faits passent l'étape 4, une branche déjà
poussée l'étape 5, une MR ouverte l'étape 6. Ne refaire que ce qui manque.

## Arguments

| Invocation       | Effet                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------ |
| `/livrer`        | Jusqu'à la MR prête, puis **demande** l'autorisation de merger.                            |
| `/livrer merge`  | Merge sans redemander dès que les vérifications sont vertes.                               |
| `/livrer menage` | Étape 9 seule — après un merge fait à la main.                                             |
| `/livrer ci`     | Pousse sans `ci.skip` et attend la pipeline (crédits CI revenus). Combinable avec `merge`. |
| `/livrer build`  | Ajoute `npm run build` à l'étape 2. Combinable.                                            |

**L'autorisation de merger est explicite ou n'est pas.** L'argument `merge`, ou une phrase de
l'utilisateur qui dit merger (« merge-la », « oui, merge »). « Commit et pousse » ou une validation
du découpage n'autorisent **pas** un merge. L'autorisation vaut pour les MR de cette livraison,
pas pour la suivante.

## État de la CI

**Depuis le 14/12/2026, le projet n'a plus de minutes CI.** Par défaut, aucune pipeline ne doit
tourner : on pousse avec `-o ci.skip`, on annule celles qui démarrent quand même (pipeline de la
MR, pipeline de `main` après le merge), et on merge avec `--auto-merge=false` (sinon glab attend
une pipeline). Le projet n'exige pas de pipeline verte pour merger. Le hook `pre-commit` (lint,
types, tests) et l'étape 2 tiennent lieu de contrôle.

Quand l'utilisateur dit que les crédits sont revenus, utiliser `/livrer ci` et mettre cette
section à jour.

## 1. État des lieux

- `git status -sb`, `git fetch -q -p`, branche courante, commits en avance sur `origin/main`
  (`git log --oneline origin/main..HEAD`), amont de la branche, MR existante
  (`glab mr list --source-branch <branche>`).
- **Branche empilée** : une autre branche locale non mergée dont les commits sont dans `HEAD`
  (`git merge-base --is-ancestor <autre> HEAD` et pas `--is-ancestor <autre> origin/main`). Sa
  livraison passe **avant** : on livre la branche de base, et la branche empilée seulement après
  le merge de la base (étape 5), sauf demande contraire.
- **Modifications de l'utilisateur** : un fichier suivi modifié que je n'ai pas touché est à
  livrer avec le reste — le lire, le signaler, lui prévoir un commit (à lui seul s'il s'agit d'un
  autre changement).
- Rien à livrer (ni changement, ni commit non poussé, ni MR ouverte) : le dire et s'arrêter.

Noter ce que l'utilisateur a **déjà indexé** : c'est son découpage, il prime (étape 3).

## 2. Vérifier

Toujours, **même si tout est déjà committé** : le hook ne lance que les tests liés aux fichiers
indexés, la suite complète ne tourne qu'ici.

```bash
npm run lint 2>&1 | tail -20
npm run test:ci 2>&1 | tail -20   # pretest:ci = typecheck
npx prettier --check <fichiers modifiés .ts .tsx .js .json .css .scss .md>
```

- `test:ci` prend environ 1 min : timeout 10 min.
- Prettier : seulement les fichiers de la livraison (`git diff --name-only origin/main...HEAD`
  plus l'arbre de travail). Un fichier déjà non conforme sur `main` n'est pas reformaté en entier :
  le signaler, sans élargir le diff.
- `npm run build` seulement avec l'argument `build` (AGENTS.md le réserve aux vérifications
  demandées).
- **Rouge : on s'arrête.** Montrer les erreurs, proposer la correction, ne rien committer. Une
  correction appliquée relance la vérification.

## 3. Proposer le découpage — ⏸ attendre la validation

Présenter :

- **la branche** : la courante, ou une à créer depuis `origin/main` si l'on est sur `main`
  (le hook refuse un commit sur `main`) — `feat/*`, `fix/*`, `chore/*`, en kebab-case, une branche
  par MR. Les petits nettoyages et refactorings sans changement de comportement vont ensemble sur
  `chore/cleanup`, un commit par changement ;
- **chaque commit** : sujet en anglais, impératif, ≤ 70 caractères, sans préfixe conventionnel ni
  point final (« Add … », « Fix … », « Port … »), corps quand le changement le mérite (le
  _pourquoi_ et les choix, pas la liste des fichiers), puis les fichiers — en signalant un fichier
  **partiel** (certains hunks seulement) et ceux que l'utilisateur avait déjà indexés ;
- **la MR** : titre et idée de la description ;
- **l'ordre**, quand il y a une branche empilée : la base d'abord.

Puis **s'arrêter et attendre**. Pas de commit tant que l'utilisateur n'a pas validé. S'il ajuste,
représenter le découpage modifié. Une validation déjà donnée plus haut dans la conversation pour ce
même découpage compte (« ok pour les 3 commits »).

## 4. Committer

Pour chaque commit validé, dans l'ordre :

1. Indexer exactement ce qui est prévu : `git add -- <fichiers>`. Pour un fichier partiel
   (certains hunks seulement), `git add -p` est interactif et indisponible : écrire le patch des hunks retenus et `git apply --cached <patch>` (le patch
   dans le scratchpad, pas dans le dépôt).
2. Contrôler avec `git diff --cached --stat` que l'index correspond au plan, ni plus ni moins.
3. `git commit -F -` avec le message validé, terminé par la ligne d'attribution en vigueur dans la
   session (`Co-Authored-By: …`). Le hook lance lint et tests : timeout 10 min.
4. Hook rouge : s'arrêter, montrer, corriger, et reproposer ; `--no-verify` interdit, jamais
   `--amend` sur un commit déjà poussé sans le dire.

## 5. Pousser

1. `git fetch -q -p` puis `git rev-list --count HEAD..origin/main`. Si `main` a avancé (le merge
   en avance rapide l'impose) :
   - branche **jamais poussée** : `git -c rebase.autoStash=true rebase origin/main` — une
     modification locale non commitée bloque un rebase simple (« You have unstaged changes ») ;
     `autoStash` la met de côté et la remet ;
   - branche **déjà poussée** : le rebase impose un force-push → demander, sauf si le merge est
     autorisé (le rebase en fait alors partie, le dire), puis `git push --force-with-lease`.
   - **branche empilée dont la base vient d'être mergée** : le même rebase retire les
     commits de la base, déjà dans `main` ; vérifier que `git log --oneline origin/main..HEAD` ne
     montre plus que les siens.
     Conflit de rebase : s'arrêter et montrer.
2. Pousser, en filtrant la sortie (`2>&1 | grep -E 'merge_requests|->|error|rejected'`) :
   - sans CI (défaut) : `git push -u -o ci.skip origin <branche>` ;
   - `/livrer ci` : `git push -u origin <branche>`.

   `-u` pose l'amont : sans lui, la branche ne sera jamais vue `gone` au ménage.

## 6. Ouvrir la merge request

MR existante pour la branche : la réutiliser. Sinon :

```bash
glab mr create --source-branch <branche> --target-branch main --remove-source-branch --yes \
  --title "<titre>" --description "$(cat <<'EOF'
## Résumé
Comportement livré, routes et features touchées.

## Tests
Commandes lancées et leurs résultats (lint, test:ci, prettier, build), vérification dans le
navigateur s'il y en a eu.

## Captures
Pour un changement visible ; sinon « sans changement visible ».

## Back et configuration
Variables d'environnement, endpoints ou version du back supposés ; « aucun » sinon.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

Ajouter `## Issue` si une issue est liée. Noter l'IID (`!N`) et le lien. La description termine
par la ligne d'attribution en vigueur dans la session. Les captures prises pendant le travail
ne s'attachent pas par `glab` : les signaler à l'utilisateur pour qu'il les ajoute.

Sans CI, annuler la pipeline que la MR déclenche (`ci.skip` ne l'empêche pas) :

```bash
.claude/skills/livrer/scripts/cancel-pipelines.sh <branche> refs/merge-requests/<N>/head
```

Sans quota, cette pipeline peut aussi finir d'elle-même en `failed` avant d'être annulée, tous ses
jobs en `failure_reason: ci_quota_exceeded` : aucun job n'a tourné, la MR reste mergeable. Code 1
du script avec « lecture impossible » : l'API de GitLab a répondu 429, relancer un peu plus tard.

## 7. Pipeline

**Sans CI (défaut)** : pas de pipeline à attendre ; les vérifications de l'étape 2 et du hook
font foi. Passer à l'étape 8.

**`/livrer ci`** : lancer **en arrière-plan** et attendre la notification, sans sonder :

```bash
.claude/skills/livrer/scripts/wait-pipeline.sh "$(git rev-parse origin/<branche>)"
```

| Code | Sens                                                                                           | Suite                                                                                                                                                                                                                                     |
| ---- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | pipeline verte                                                                                 | étape 8                                                                                                                                                                                                                                   |
| 1    | échouée ou annulée                                                                             | montrer les jobs en échec (le script les liste) et leur log (`glab ci trace <job-id>`), proposer la correction ; **pas de merge**. `failure_reason: ci_quota_exceeded` sur tous les jobs : c'est le quota, pas le code — repasser sans CI |
| 2    | aucune pipeline : `workflow:rules` ne lance rien pour un changement sans code (`*.md`, images) | étape 8                                                                                                                                                                                                                                   |
| 3    | délai dépassé (30 min)                                                                         | le dire, donner le lien, attendre l'utilisateur                                                                                                                                                                                           |

## 8. Merger — ⏸ sur autorisation explicite

**Sans autorisation** (`/livrer` sans `merge`) : rendre compte — MR, lien, vérifications vertes —
et **demander** « je merge ? ». S'arrêter là.

**Avec autorisation**, MR par MR (la base d'une pile d'abord), et seulement par le script :

```bash
.claude/skills/livrer/scripts/merge-mr.sh <N>
```

Ne jamais appeler `glab mr merge` à la main, ni le chaîner derrière un contrôle qui ne fait
qu'afficher l'état : une MR encore `unchecked` partirait sans contrôle. Le script :

- attend que GitLab ait calculé l'état — `unchecked` juste après un merge sur `main` (60 s au
  plus) ;
- exige `opened`, `mergeable`, aucun conflit, et que la MR porte le commit de `origin/<branche>` ;
- merge avec `--sha`, `--remove-source-branch` et `--auto-merge=false`, puis confirme que
  `origin/main` contient le commit poussé.

| Code | Sens                                       | Suite                                                                                                                                                                                                |
| ---- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | mergée                                     | sans CI : `cancel-pipelines.sh main` ; MR suivante, puis étape 9                                                                                                                                     |
| 1    | non fusionnable — le script affiche l'état | `need_rebase` : retour à l'étape 5 (rebase, force-push avec `ci.skip`, annuler la pipeline de la MR), puis relancer le script. Autre état (`conflict`, `ci_still_running`…) : s'arrêter et expliquer |
| 2    | la MR ne porte pas le commit poussé        | s'arrêter : un push est arrivé entre-temps, ou n'est pas parti                                                                                                                                       |
| 3    | merge refusé ou non confirmé               | montrer la sortie, s'arrêter                                                                                                                                                                         |

Après le merge, le miroir GitHub suit en quelques minutes. S'il échoue
(`glab api "projects/:id/remote_mirrors"` : `update_status` à `to_retry` ou `failed`,
`last_error` en `GH013`), le signaler : c'est un problème de jeton du miroir, pas de la livraison.

## 9. Faire le ménage

```bash
.claude/skills/livrer/scripts/menage.sh
```

`fetch -p`, `main` local remis en avance rapide sur `origin/main`, retour sur `main` si la branche
courante a disparu du distant, suppression des branches `gone` **mergées** : `git branch -d`, ou
`-D` après avoir vérifié qu'elle est contenue dans `main`. Une branche absente de `main` est
signalée, jamais supprimée ; une branche sans amont mais contenue dans `main` est signalée
(poussée avant que `git ps` ne pose l'amont). Une branche ouverte dans un autre worktree n'est
jamais supprimée : `gone`, elle est signalée avec le chemin du worktree, à retirer à la main après
l'avoir vérifié (il peut être celui d'une autre session) ; sans amont, c'est un travail qui
commence, et elle est passée sous silence.

Les modifications locales suivent le changement de branche ; git refuse de lui-même ce qui les écraserait, et le script le montre. Un fichier
**non suivi** que `main` apporte bloquerait l'avance rapide : identique à `origin/main`, le script
le retire et `main` le remet ; différent, il est gardé, et `main` n'avance pas.

Une branche empilée sur celle qui vient d'être mergée se livre ensuite : `/livrer` depuis elle
(étape 5, rebase sur `origin/main`).

## Rendre compte

Branche, commits, MR (lien), pipeline (ou « sans CI, annulée »), merge, état de `main`, miroir s'il
a échoué. Puis ce qui attend l'utilisateur : une validation, une autorisation de merger, une
branche empilée à livrer ensuite, un échec à regarder.
