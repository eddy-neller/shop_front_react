# check-auth — les vérifications

Identifiants stables `A-<sujet>` : un `FAIL` se retrouve d'un run à l'autre. Les `A-e2e-<fichier>`
viennent des fichiers de `e2e/` (`auth/guards.spec.ts` → `A-e2e-guards`, le setup →
`A-e2e-setup`).

| Id                        | Groupe | Ce qui est prouvé                                                                                                                                                                                                                                          | Si FAIL                                                                                                                      |
| ------------------------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `A-unit`                  | code   | les tests Vitest de la session, des gardes, de `httpClient` (portée du jeton, 401), de l'ability et des clés par utilisateur passent ; dont la purge de **toute** famille de cache prenant un `userId` à la déconnexion                                    | `vitest.log` ; un test de `useLogout.test.ts` nommé d'après une famille : l'ajouter à `removeQueries` dans `useLogout.ts`    |
| `A-xss-sinks`             | code   | aucun `dangerouslySetInnerHTML`, `innerHTML =`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function` hors tests, sauf `src/components/ui/chart.tsx` (shadcn, variables CSS tirées de la config)                                                  | `WARN` : vérifier que la valeur injectée ne vient jamais d'une donnée utilisateur ou d'API ; sinon la rendre en texte        |
| `A-token-access`          | code   | le jeton n'est lu ou écrit dans `localStorage` que par `src/lib/auth/authSession.ts`                                                                                                                                                                       | passer par `getAuthToken` / `signIn` / `signOut` : un accès direct contourne la session réactive et la synchro entre onglets |
| `A-logout-listener`       | code   | aucun écouteur `auth:logout` posé à la main                                                                                                                                                                                                                | passer par `setupAuthLogoutListener` (`authEventListener.ts`)                                                                |
| `A-error-codes`           | code   | les codes `ERROR_CODES.JWT` attendus par `httpClient` existent dans `back_php`                                                                                                                                                                             | `WARN` aujourd'hui : voir « Écarts connus »                                                                                  |
| `A-e2e-secrets`           | code   | `.env.e2e` et `e2e/.auth/` sont ignorés par git et non versionnés                                                                                                                                                                                          | `git rm --cached`, puis changer les mots de passe concernés                                                                  |
| `A-token-in-localstorage` | code   | **KNOWN** : le jeton est en `localStorage`, lisible par tout script de l'origine                                                                                                                                                                           | — voir « Écarts connus »                                                                                                     |
| `A-logout-revocation`     | code   | **KNOWN** : la déconnexion est locale ; le détail donne la durée de vie du jeton                                                                                                                                                                           | — voir « Écarts connus »                                                                                                     |
| `A-npm-audit`             | deps   | aucune vulnérabilité haute ou critique dans les dépendances de production                                                                                                                                                                                  | `npm audit --omit=dev` ; monter la dépendance (voir le skill `monthly-update`)                                               |
| `A-bundle-secrets`        | bundle | le build de production ne contient ni les mots de passe de `.env.e2e`, ni clé privée PEM, AWS ou Stripe live, et aucune variable `VITE_*` au nom sensible n'existe                                                                                         | toute variable `VITE_` finit dans le navigateur : la retirer du front, le secret reste au back                               |
| `A-bundle-sourcemaps`     | bundle | le build ne publie pas de source maps                                                                                                                                                                                                                      | `WARN` : `build.sourcemap` dans `vite.config.ts`, ou les servir seulement en interne                                         |
| `A-csp`                   | bundle | une Content-Security-Policy est déclarée dans `index.html`                                                                                                                                                                                                 | `WARN` : l'hébergement de production n'est pas dans ce dépôt, ses en-têtes ne sont pas vérifiables d'ici                     |
| `A-login-rate-limit`      | stack  | la passerelle limite `/api/auth/login` (en-tête `X-RateLimit-Limit-Minute`)                                                                                                                                                                                | plugin `rate-limiting` de Kong sur la route de connexion (`back_php/gateway`)                                                |
| `A-e2e-setup`             | stack  | la pile répond, une session par rôle est enregistrée (ou réutilisée)                                                                                                                                                                                       | pile arrêtée ou comptes faux dans `.env.e2e`                                                                                 |
| `A-e2e-session`           | stack  | connexion, rechargement, mauvais identifiants sans rien stocker, `/login` refusé une fois connecté, déconnexion complète (jeton, en-tête, pages protégées)                                                                                                 | trace du test                                                                                                                |
| `A-e2e-guards`            | stack  | chaque page protégée renvoie le visiteur à `/login` sans appeler `/api/users/me` ni `/api/shop/me` ; jeton expiré (page protégée et publique) ou refusé par l'API oublié ; retour à la page demandée après connexion, jamais vers un autre site (`//hote`) | ajouter une page protégée à `PROTECTED_PAGES` ; la garde est `RequireAuthOutlet`                                             |
| `A-e2e-accounts`          | stack  | changement de compte sans rechargement : droits et données du nouveau compte seulement ; déconnexion et connexion suivies par les autres onglets (dont un onglet sans réseau, par l'événement `storage`) ; deux navigateurs séparés                        | `subscribe` dans `authSession.ts`, `AbilityProvider`, clés par utilisateur                                                   |
| `A-e2e-token-scope`       | stack  | en naviguant connecté, chaque requête portant `Authorization` va vers `/api/` ; le jeton n'apparaît ni dans l'URL ni dans le DOM                                                                                                                           | `isApiRequest` dans `httpClient.ts`                                                                                          |

## Écarts connus (état au 2026-12-20)

- **Jeton en `localStorage`** (`A-token-in-localstorage`). Une XSS sur l'origine lit le jeton.
  La parade complète serait un cookie `httpOnly` posé par le back, ce qui change le contrat
  d'authentification des trois services. En attendant, `A-xss-sinks`, `A-npm-audit` et une CSP
  à l'hébergement (`A-csp`) limitent le risque.
- **Pas de révocation à la déconnexion** (`A-logout-revocation`). Le back ne propose aucune
  route de révocation : un jeton copié avant la déconnexion reste valide jusqu'à son `exp`
  (15 min). Le claim `auth_version` des jetons suggère que le back sait invalider tous les
  jetons d'un compte (à vérifier dans `service_identity`) ; une déconnexion « partout » pourrait
  s'appuyer dessus. L'exemption `/token/invalidate` de `httpClient` est un vestige.
- **Codes d'erreur JWT jamais émis** (`A-error-codes`). `back_php` répond
  `{"code":401,"message":"Invalid JWT Token"}`, sans les codes `JWT*` que `errorCodes.ts`
  attend (`InfoCodes.php` n'existe plus). Tout 401 tombe donc dans « autre 401 » : la session
  est fermée sans message. C'est sûr, mais les toasts « session expirée » ou « jeton invalide »
  ne s'affichent jamais, et l'écouteur `auth:logout` n'est de toute façon posé qu'à la
  connexion, pas après un rechargement.

## Non couvert

- Les en-têtes de sécurité réellement servis en production (CSP, HSTS, `X-Frame-Options`) :
  l'hébergement n'est pas dans ce dépôt.
- La validation du jeton par le back (signature, expiration, rôles) : `check-contrat` de
  `back_php`.
- Les droits côté API : le front masque l'interface d'un rôle, seul le back refuse. Un
  utilisateur qui appelle l'API directement n'est pas arrêté par `<Can>`.
- Firefox et WebKit : la suite e2e ne tourne que sur Chromium.
- L'expiration d'un jeton pendant qu'une page reste ouverte sans aucune action : la session
  n'est relue qu'au prochain rendu ou à la prochaine requête.
