#!/usr/bin/env bash
# Vérifie la sécurité de l'authentification du front React.
# Usage : check-auth.sh [rapide|complet] [--only code,deps,bundle,stack] --out <dossier>
# Sortie : 0 sans FAIL, 1 avec au moins un FAIL, 2 usage incorrect.
# Les vérifications sont décrites dans ../references/checks.md.
set -u

MODE="complet"
ONLY=""
OUT=""
while [ $# -gt 0 ]; do
  case "$1" in
    rapide | complet) MODE="$1" ;;
    --only) ONLY="${2:-}"; shift ;;
    --out) OUT="${2:-}"; shift ;;
    *) echo "argument inconnu : $1" >&2; exit 2 ;;
  esac
  shift
done
[ -n "$OUT" ] || { echo "--out <dossier> obligatoire" >&2; exit 2; }

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "hors dépôt git" >&2; exit 2; }
cd "$ROOT" || exit 2
BACK="$ROOT/../back_php"
GATEWAY="${CHECK_AUTH_GATEWAY:-http://localhost:20800}"
AUTH_KEY="_auth_en_develop"

mkdir -p "$OUT"
RESULTS="$OUT/results.tsv"
LOG="$OUT/run.log"
: >"$RESULTS"
: >"$LOG"

case "$MODE" in
  rapide) GROUPS_DEFAULT="code,deps" ;;
  complet) GROUPS_DEFAULT="code,deps,bundle,stack" ;;
esac
GROUPS_RUN="${ONLY:-$GROUPS_DEFAULT}"
for g in ${GROUPS_RUN//,/ }; do
  case "$g" in code | deps | bundle | stack) ;; *) echo "groupe inconnu : $g" >&2; exit 2 ;; esac
done
wants() { [[ ",$GROUPS_RUN," == *",$1,"* ]]; }

log() { printf '%s %s\n' "$(date +%H:%M:%S)" "$*" | tee -a "$LOG" >&2; }
result() { # id statut détail
  printf '%s\t%s\t%s\n' "$1" "$2" "$3" >>"$RESULTS"
  log "$2 $1 — $3"
}

# Fichiers source hors tests.
src_files() {
  git ls-files --cached --others --exclude-standard 'src/*.ts' 'src/*.tsx' \
    | grep -vE '(__tests__/|\.test\.tsx?$|src/lib/utils/tests/|src/setupTests\.ts)'
}

# ---------------------------------------------------------------- code
check_code() {
  log "== code"

  local out
  out=$(npx vitest run src/lib/auth src/features/Auth \
    src/lib/api/__tests__/httpClient.test.ts src/contexts/__tests__ \
    src/features/Shop/__tests__/hooks/useCart.test.ts \
    src/features/Shop/__tests__/hooks/useAddresses.test.ts 2>&1)
  local summary
  summary=$(grep -E '^\s+Tests ' <<<"$out" | tr -s ' ' | sed 's/^ //')
  echo "$out" >"$OUT/vitest.log"
  if grep -q 'failed' <<<"$summary"; then
    result A-unit FAIL "$summary (détail : $OUT/vitest.log)"
  elif [ -n "$summary" ]; then
    result A-unit PASS "$summary"
  else
    result A-unit FAIL "Vitest n'a pas rendu de bilan (détail : $OUT/vitest.log)"
  fi

  # Points d'injection HTML / code. chart.tsx (shadcn) écrit des variables
  # CSS tirées de la config des graphiques, jamais d'une donnée utilisateur.
  local sinks
  sinks=$(src_files | xargs grep -nE 'dangerouslySetInnerHTML|\.innerHTML\s*=|outerHTML\s*=|insertAdjacentHTML|document\.write|\beval\(|new Function\(' 2>/dev/null \
    | grep -v '^src/components/ui/chart.tsx:')
  if [ -z "$sinks" ]; then
    result A-xss-sinks PASS "aucun point d'injection hors src/components/ui/chart.tsx (connu, CSS de config)"
  else
    result A-xss-sinks WARN "à examiner : $(tr '\n' ' ' <<<"$sinks")"
  fi

  # Le jeton ne se lit et ne s'écrit que par le store de session.
  local direct
  direct=$(src_files | grep -v '^src/lib/auth/authSession.ts$' \
    | xargs grep -nE "localStorage\.(getItem|setItem|removeItem)\(\s*[\"'\`]?($AUTH_KEY|AUTH_STORAGE_KEY)" 2>/dev/null)
  if [ -z "$direct" ]; then
    result A-token-access PASS "jeton lu et écrit seulement par src/lib/auth/authSession.ts"
  else
    result A-token-access FAIL "accès direct au jeton : $(tr '\n' ' ' <<<"$direct")"
  fi

  local raw
  raw=$(src_files | grep -v '^src/features/Auth/utils/authEventListener.ts$' \
    | xargs grep -nE "addEventListener\(\s*[\"']auth:logout" 2>/dev/null)
  if [ -z "$raw" ]; then
    result A-logout-listener PASS "écouteur auth:logout seulement via authEventListener.ts"
  else
    result A-logout-listener FAIL "écouteur posé à la main : $(tr '\n' ' ' <<<"$raw")"
  fi

  # Codes JWT attendus par httpClient : le back doit encore les émettre.
  if [ ! -d "$BACK" ]; then
    result A-error-codes SKIP "back_php absent à côté du front"
  else
    local missing=() code
    for code in $(grep -oE '"JWT[A-Z0-9]+"' src/lib/utils/errorCodes.ts | tr -d '"'); do
      grep -rqF --include='*.php' --exclude-dir=vendor --exclude-dir=var "$code" "$BACK" || missing+=("$code")
    done
    if [ ${#missing[@]} -eq 0 ]; then
      result A-error-codes PASS "codes JWT de errorCodes.ts présents dans back_php"
    else
      result A-error-codes WARN "jamais émis par back_php : ${missing[*]} — tout 401 tombe dans « autre 401 » (déconnexion silencieuse, pas de message expiré/invalide)"
    fi
  fi

  # Comptes et sessions de test hors dépôt.
  local tracked
  tracked=$(git ls-files .env.e2e 'e2e/.auth/*')
  if [ -n "$tracked" ]; then
    result A-e2e-secrets FAIL "versionnés : $tracked"
  elif ! git check-ignore -q .env.e2e || ! git check-ignore -q e2e/.auth/member.json; then
    result A-e2e-secrets FAIL ".env.e2e ou e2e/.auth/ n'est pas ignoré par git"
  else
    result A-e2e-secrets PASS ".env.e2e et e2e/.auth/ ignorés et non versionnés"
  fi

  result A-token-in-localstorage KNOWN "jeton en localStorage, lisible par tout script de la page : une XSS le vole (pas de cookie httpOnly, choix du back)"

  local ttl="durée inconnue (aucune session e2e enregistrée)"
  if [ -f e2e/.auth/member.json ]; then
    ttl=$(node -e '
      const s = require(process.argv[1]);
      const t = s.origins.flatMap((o) => o.localStorage).find((i) => i.name === process.argv[2]);
      const p = JSON.parse(Buffer.from(t.value.split(".")[1], "base64url"));
      console.log(`jeton valable ${Math.round((p.exp - p.iat) / 60)} min`);
    ' "$ROOT/e2e/.auth/member.json" "$AUTH_KEY" 2>/dev/null || echo "durée illisible")
  fi
  result A-logout-revocation KNOWN "déconnexion locale seulement, sans révocation côté back : un jeton copié reste valide jusqu'à son exp ($ttl)"
}

# ---------------------------------------------------------------- deps
check_deps() {
  log "== deps"
  # npm audit sort en 1 dès qu'il trouve quelque chose : seul le JSON compte.
  local json
  json=$(npm audit --omit=dev --json 2>/dev/null)
  local counts
  counts=$(node -e '
    let d = ""; process.stdin.on("data", (c) => (d += c)).on("end", () => {
      try {
        const v = JSON.parse(d).metadata.vulnerabilities;
        console.log([v.critical, v.high, v.moderate, v.low].join(" "));
      } catch { console.log("err"); }
    });' <<<"$json")
  if [ "$counts" = "err" ]; then
    result A-npm-audit SKIP "npm audit illisible (registre injoignable ?)"
    return
  fi
  read -r crit high mod low <<<"$counts"
  local detail="dépendances de production : $crit critique(s), $high haute(s), $mod moyenne(s), $low faible(s)"
  if [ $((crit + high)) -gt 0 ]; then
    result A-npm-audit FAIL "$detail — npm audit --omit=dev"
  elif [ $((mod + low)) -gt 0 ]; then
    result A-npm-audit WARN "$detail — npm audit --omit=dev"
  else
    result A-npm-audit PASS "$detail"
  fi
}

# ---------------------------------------------------------------- bundle
check_bundle() {
  log "== bundle (build de production dans $OUT/dist)"
  if ! npx vite build --outDir "$OUT/dist" --emptyOutDir >"$OUT/build.log" 2>&1; then
    result A-bundle-secrets FAIL "build impossible (détail : $OUT/build.log)"
    return
  fi

  local hits=() name value
  # Mots de passe des comptes de test, s'ils sont connus.
  if [ -f .env.e2e ]; then
    while IFS='=' read -r name value; do
      [[ "$name" == *_PASSWORD && -n "$value" ]] || continue
      grep -rqF -- "$value" "$OUT/dist" && hits+=("valeur de $name")
    done <.env.e2e
  fi
  grep -rqE 'BEGIN (RSA |EC )?PRIVATE KEY' "$OUT/dist" && hits+=("clé privée PEM")
  grep -rqE 'AKIA[0-9A-Z]{16}' "$OUT/dist" && hits+=("clé AWS")
  grep -rqE 'sk_live_[0-9A-Za-z]+' "$OUT/dist" && hits+=("clé Stripe live")
  # Toute variable VITE_ au nom sensible finit dans le bundle.
  local sensitive
  sensitive=$(cat .env .env.local .env.production 2>/dev/null \
    | grep -oE '^VITE_[A-Z0-9_]*(SECRET|PASSWORD|PRIVATE|TOKEN|API_KEY)[A-Z0-9_]*' | sort -u | tr '\n' ' ')
  [ -n "$sensitive" ] && hits+=("variables exposées au navigateur : $sensitive")

  if [ ${#hits[@]} -eq 0 ]; then
    result A-bundle-secrets PASS "aucun secret connu dans le bundle de production"
  else
    result A-bundle-secrets FAIL "${hits[*]}"
  fi

  local maps
  maps=$(find "$OUT/dist" -name '*.map' | wc -l)
  if [ "$maps" -eq 0 ]; then
    result A-bundle-sourcemaps PASS "aucune source map publiée"
  else
    result A-bundle-sourcemaps WARN "$maps source map(s) dans le build : le code source est servi"
  fi

  if grep -qi 'Content-Security-Policy' index.html; then
    result A-csp PASS "CSP déclarée dans index.html"
  else
    result A-csp WARN "aucune CSP dans index.html, et l'hébergement de production n'est pas dans ce dépôt : non vérifiable d'ici (c'est la défense principale d'un jeton en localStorage)"
  fi
}

# ---------------------------------------------------------------- stack
check_stack() {
  log "== stack"
  if ! curl -s -m 5 -o /dev/null "$GATEWAY/api/shop/categories"; then
    result A-login-rate-limit SKIP "passerelle injoignable ($GATEWAY) : make up dans back_php"
    result A-e2e SKIP "passerelle injoignable"
    return
  fi

  # Une tentative avec un mot de passe faux : la passerelle doit limiter.
  local headers limit
  headers=$(curl -s -m 10 -D - -o /dev/null -X POST "$GATEWAY/api/auth/login" \
    -H 'Content-Type: application/json' \
    -d '{"email":"check-auth@example.invalid","password":"not-the-password"}')
  limit=$(grep -iE '^x-ratelimit-limit-minute:' <<<"$headers" | tr -dc '0-9')
  if [ -n "$limit" ]; then
    result A-login-rate-limit PASS "connexions limitées par la passerelle : $limit par minute"
  else
    result A-login-rate-limit FAIL "aucune limite de débit sur /api/auth/login : forçage de mots de passe possible"
  fi

  if [ ! -f .env.e2e ]; then
    result A-e2e SKIP ".env.e2e absent : cp .env.e2e.dist .env.e2e et remplir les comptes"
    return
  fi
  log "suite Playwright (1 à 3 min selon la limite de connexion)"
  PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/e2e.json" npx playwright test \
    --reporter=list,json >"$OUT/e2e.log" 2>&1
  node -e '
    const r = require(process.argv[1]);
    const byFile = {};
    const walk = (suite, file) => {
      const f = suite.file ?? file;
      for (const spec of suite.specs ?? []) {
        for (const t of spec.tests) {
          const status = t.results.at(-1)?.status ?? "skipped";
          (byFile[f] ??= []).push({ title: spec.title, status });
        }
      }
      for (const s of suite.suites ?? []) walk(s, f);
    };
    for (const s of r.suites) walk(s);
    for (const [file, tests] of Object.entries(byFile)) {
      // auth/session.spec.ts → A-e2e-session ; auth.setup.ts → A-e2e-setup
      const base = file.replace(/^.*\//, "").replace(/\.ts$/, "");
      const id = "A-e2e-" + (base.endsWith(".setup") ? "setup" : base.replace(/\.spec$/, ""));
      const failed = tests.filter((t) => !["passed", "skipped"].includes(t.status));
      const passed = tests.filter((t) => t.status === "passed").length;
      const status = failed.length ? "FAIL" : "PASS";
      const detail = failed.length
        ? `${failed.length} en échec : ${failed.map((t) => t.title).join(" ; ")}`
        : `${passed} test(s) passés`;
      console.log([id, status, detail].join("\t"));
    }
  ' "$OUT/e2e.json" >"$OUT/e2e.tsv" 2>>"$LOG"
  if [ ! -s "$OUT/e2e.tsv" ]; then
    result A-e2e FAIL "Playwright n'a pas rendu de résultat (détail : $OUT/e2e.log)"
    return
  fi
  while IFS=$'\t' read -r id status detail; do
    result "$id" "$status" "$detail"
  done <"$OUT/e2e.tsv"
}

log "check-auth $MODE — groupes : $GROUPS_RUN"
wants code && check_code
wants deps && check_deps
wants bundle && check_bundle
wants stack && check_stack

# ---------------------------------------------------------------- rapport
{
  echo "# check-auth — $(date '+%Y-%m-%d %H:%M'), mode $MODE"
  echo
  echo "Branche : $(git branch --show-current), commit $(git rev-parse --short HEAD)$(git diff --quiet || echo ' + modifications non committées')"
  echo
  for s in FAIL WARN PASS KNOWN SKIP; do
    n=$(awk -F'\t' -v s="$s" '$2 == s' "$RESULTS" | wc -l)
    printf -- '- %s : %s\n' "$s" "$n"
  done
  echo
  echo "| Id | Statut | Détail |"
  echo "|---|---|---|"
  for s in FAIL WARN PASS KNOWN SKIP; do
    awk -F'\t' -v s="$s" '$2 == s { gsub(/\|/, "\\|", $3); printf "| `%s` | %s | %s |\n", $1, $2, $3 }' "$RESULTS"
  done
} >"$OUT/report.md"
log "rapport : $OUT/report.md"

grep -qP '\tFAIL\t' "$RESULTS" && exit 1
exit 0
