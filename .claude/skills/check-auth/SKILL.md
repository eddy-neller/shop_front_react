---
name: check-auth
description: Vérifie la sécurité de l'authentification du front React (dépôt en-shop/react) — tests unitaires de la session, accès au jeton réservé au store, points d'injection HTML (XSS), contrat des codes d'erreur JWT avec back_php, dépendances vulnérables, secrets et source maps dans le bundle de production, limite de connexion de la passerelle, puis la suite Playwright contre la vraie pile (pages protégées, jetons expirés ou refusés, déconnexion, changement de compte, onglets, portée du jeton). Rend un rapport PASS / FAIL / WARN / KNOWN. À utiliser dès que l'utilisateur demande de vérifier, auditer ou tester la sécurité de l'auth, de la session, du jeton, des routes protégées ou de la déconnexion côté front, avant de livrer un changement qui y touche, ou de « refaire le check auth », même sans nommer ce skill. Pas pour le back (son check-contrat couvre la signature et la validation des JWT), ni pour une revue de code générale.
---

# Vérifier la sécurité de l'authentification — front React

Ce skill répond à une question : **le front protège-t-il encore la session et le jeton ?**,
vérifié sur le code, le bundle et l'application en marche, pas à la lecture seule.

Le front ne protège aucune donnée à lui seul : masquer une page ou un bouton relève de
l'interface, c'est le back qui refuse. Ce que le front doit garantir, et que ce skill met à
l'épreuve :

- **la session se ferme vraiment** : jeton, cache par utilisateur, droits, autres onglets ;
- **aucune donnée d'un compte sous un autre** ;
- **un jeton périmé ou refusé est oublié**, et la page protégée quittée ;
- **le jeton ne fuit pas** : seulement vers l'API, jamais dans l'URL, la page ou le bundle ;
- **rien n'ouvre la porte au vol du jeton** : point d'injection HTML, dépendance vulnérable,
  redirection hors du site après connexion.

## Les groupes

| Groupe   | Ce qu'il fait                                                                 | Besoin                      | Durée     |
| -------- | ----------------------------------------------------------------------------- | --------------------------- | --------- |
| `code`   | tests Vitest de l'auth, analyses du code source, contrat avec back_php        | rien                        | ~10 s     |
| `deps`   | `npm audit` des dépendances de production                                     | registre npm                | ~2 s      |
| `bundle` | build de production dans `--out`, recherche de secrets et de source maps, CSP | rien                        | ~10 s     |
| `stack`  | limite de connexion de la passerelle, suite Playwright `e2e/`                 | pile `back_php`, `.env.e2e` | 1 à 3 min |

Mode `rapide` : `code` et `deps`. Mode `complet` (défaut) : tous. `--only` choisit les groupes.

Le groupe `stack` consomme des connexions : la passerelle en accepte 10 par minute et 60 par
heure. La suite en utilise environ 7 et attend d'elle-même la fin de la fenêtre sur un 429 ;
deux runs complets rapprochés sont donc plus lents, et une dizaine dans l'heure épuise la limite
horaire.

## Lancer

Depuis la racine du front, le rapport dans le scratchpad :

```bash
.claude/skills/check-auth/scripts/check-auth.sh complet --out <scratchpad>/check-auth-<date>
.claude/skills/check-auth/scripts/check-auth.sh rapide  --out <scratchpad>/check-auth-<date>
.claude/skills/check-auth/scripts/check-auth.sh --only stack --out …
```

- Au premier plan, timeout de 10 min.
- Sorties dans `--out` : `report.md` (le tableau), `results.tsv`, `run.log`, et selon les
  groupes `vitest.log`, `build.log`, `dist/`, `e2e.log`, `e2e.json`.
- Code de sortie : 0 sans `FAIL`, 1 avec au moins un `FAIL`, 2 si l'usage est incorrect.
- Pile absente ou `.env.e2e` manquant : le groupe `stack` passe en `SKIP` avec la raison. Le
  dire, et proposer `make up` dans `back_php` ou la copie de `.env.e2e.dist`.
- Le build va dans `--out/dist`, jamais dans `dist/` du dépôt.

## Lire les résultats

| Statut  | Sens                                                                             |
| ------- | -------------------------------------------------------------------------------- |
| `PASS`  | la propriété est vérifiée                                                        |
| `FAIL`  | elle ne l'est pas — à comprendre avant d'en parler                               |
| `WARN`  | non déterminable automatiquement, ou écart sans danger immédiat ; à regarder     |
| `KNOWN` | limite connue de l'architecture actuelle, assumée tant qu'elle n'est pas traitée |
| `SKIP`  | non joué ; la raison est dans le détail                                          |

**Un `FAIL` n'est pas encore un constat.** Pour chacun, lire sa ligne dans
`references/checks.md` (« Si FAIL ») et ses journaux :

- `A-unit` : `vitest.log` ;
- `A-e2e-*` : `e2e.log`, puis la trace du test (`npx playwright show-trace
test-results/<test>/trace.zip`) ou `error-context.md`, qui donne l'arbre d'accessibilité de
  la page au moment de l'échec ;
- les autres : le détail cite le fichier et la ligne.

Distinguer une vraie régression d'un artefact :

- un sélecteur Playwright cassé par un changement d'interface (texte, rôle) ;
- la limite de connexion épuisée (« Too many requests », 429 dans `e2e.log`) ;
- une pile back à moitié démarrée.

Un `KNOWN` ne se présente jamais comme un problème nouveau. S'il devient `PASS`, l'écart est
refermé : le signaler et proposer de mettre à jour `references/checks.md`.

Un `PASS` partout ne prouve que ce qui est vérifié. La liste de ce qui ne l'est pas est dans
`references/checks.md`, « Non couvert » : si la question de l'utilisateur y tombe, le dire.

## Rendre compte

Répondre dans la langue de l'utilisateur :

```markdown
# Check auth — <date>, mode <mode>

<Verdict en une ou deux phrases : la session et le jeton sont-ils protégés, et combien d'écarts.>

## Ce qui a été vérifié

| Garantie | Vérifié | Résultat |
<une ligne par garantie de la liste ci-dessus, pas une ligne par check>

## Écarts

<Pour chaque FAIL puis WARN : ce qui a été observé, la conséquence concrète pour un
utilisateur ou un attaquant, la cause, et où elle se corrige. Regrouper ce qui relève d'une
même cause.>

## Limites connues

<Les KNOWN, une ligne chacun.>

## Non vérifié

<Les SKIP avec leur raison, et ce que « Non couvert » laisse de côté si c'est pertinent.>

Rapport : <chemin complet de report.md>
```

Ce skill **constate, il ne corrige pas**. Pour un écart, proposer le correctif et attendre
l'accord avant d'y toucher, sur une branche dédiée (`main` est protégée). Après le correctif,
relancer le groupe concerné (`--only <groupe>`), puis un `complet` : un écart n'est refermé
que quand son `FAIL` est devenu `PASS`.

## Faire évoluer

- **Nouvelle page protégée** : l'ajouter à `PROTECTED_PAGES` dans `e2e/auth/guards.spec.ts`.
- **Nouvelle famille de cache par utilisateur** : rien à faire ici, `useLogout.test.ts` la
  détecte (`A-unit`).
- **Nouveau scénario navigateur** : un test dans `e2e/auth/` ; il apparaît seul dans le
  rapport (`A-e2e-<fichier>`). Vérifier qu'il échoue quand la propriété est cassée, en cassant
  le code un instant (`e2e/README.md`).
- **Nouvelle vérification hors navigateur** : une fonction dans le groupe concerné de
  `scripts/check-auth.sh`, un appel à `result <id> <statut> <détail>`, et sa ligne dans
  `references/checks.md`.
- **Le back change** (codes d'erreur, révocation, cookie `httpOnly`) : relancer, puis mettre à
  jour les `KNOWN` et `WARN` concernés de `references/checks.md`.
