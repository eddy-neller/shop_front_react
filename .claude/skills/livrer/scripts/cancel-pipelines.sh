#!/usr/bin/env bash
# Annule les pipelines en cours ou en attente des refs donnees, tant que les credits CI manquent.
#
# Usage : cancel-pipelines.sh <ref>…   (ex. feat/survey refs/merge-requests/31/head main)
#
# Une pipeline met quelques secondes a apparaitre (MR creee, merge sur main) : le script observe
# les refs pendant GRACE secondes et annule tout ce qui demarre. `ci.skip` au push ne suffit pas :
# il n'empeche ni la pipeline de la MR, ni celle de main apres le merge. Sans quota, une pipeline
# peut aussi finir d'elle-meme en `failed` (`ci_quota_exceeded`) sans qu'aucun job ne tourne.
#
# Un seul appel par ref et par tour : l'API de GitLab repond 429 au-dela de quelques appels par
# seconde, et une reponse illisible n'est jamais prise pour « aucune pipeline ».
#
# Codes de sortie : 0 rien ne reste actif, 1 une annulation ou une lecture a echoue.
set -uo pipefail
[ $# -gt 0 ] || { echo "usage : $0 <ref>…"; exit 1; }

cd "$(dirname "$0")/../../../.." || exit 1
GRACE=${CANCEL_PIPELINES_GRACE:-45}
INTERVAL=10

# Imprime « id statut source » des pipelines actives de la ref ; code 1 si l'API ne repond pas.
active_pipelines() {
  local ref
  ref=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=""))' "$1")
  glab api "projects/:id/pipelines?ref=$ref&per_page=10" 2>/dev/null | python3 -c '
import sys, json
ACTIVE = {"created", "waiting_for_resource", "preparing", "pending", "running", "scheduled"}
try:
    pipelines = json.load(sys.stdin)
except ValueError:
    sys.exit(1)
for p in pipelines:
    if p["status"] in ACTIVE:
        print(p["id"], p["status"], p["source"])
'
}

START=$(date +%s)
FAILED=0
CANCELED=""
while :; do
  for REF in "$@"; do
    if ! LIST=$(active_pipelines "$REF"); then
      echo "lecture impossible des pipelines de $REF (API GitLab, 429 ?)"
      FAILED=1
      continue
    fi
    while read -r ID STATUS SOURCE; do
      [ -n "${ID:-}" ] || continue
      case " $CANCELED " in *" $ID "*) continue ;; esac
      if glab api -X POST "projects/:id/pipelines/$ID/cancel" >/dev/null 2>&1; then
        echo "annulee : pipeline $ID ($REF, $SOURCE, etait $STATUS)"
        CANCELED="$CANCELED $ID"
      else
        echo "annulation impossible : pipeline $ID ($REF, $STATUS)"
        FAILED=1
      fi
    done <<<"$LIST"
  done
  [ $(( $(date +%s) - START )) -ge "$GRACE" ] && break
  sleep "$INTERVAL"
done

[ -z "$CANCELED" ] && [ "$FAILED" -eq 0 ] && echo "aucune pipeline active sur : $*"
exit $FAILED
