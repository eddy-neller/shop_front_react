#!/usr/bin/env bash
# Annule les pipelines en cours ou en attente des refs donnees, tant que les credits CI manquent.
#
# Usage : cancel-pipelines.sh <ref>…   (ex. feat/survey refs/merge-requests/31/head main)
#
# Une pipeline met quelques secondes a apparaitre (MR creee, merge sur main) : le script observe
# les refs pendant GRACE secondes et annule tout ce qui demarre. `ci.skip` au push ne suffit pas :
# il n'empeche ni la pipeline de la MR, ni celle de main apres le merge.
#
# Codes de sortie : 0 rien ne reste actif, 1 une annulation a echoue.
set -uo pipefail
[ $# -gt 0 ] || { echo "usage : $0 <ref>…"; exit 1; }

cd "$(dirname "$0")/../../../.." || exit 1
GRACE=${CANCEL_PIPELINES_GRACE:-45}
ACTIVE="created waiting_for_resource preparing pending running scheduled"

active_pipelines() {
  local ref=$1 status
  for status in $ACTIVE; do
    glab api "projects/:id/pipelines?ref=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=""))' "$ref")&status=$status&per_page=20" 2>/dev/null \
      | python3 -c 'import sys,json; [print(p["id"], p["status"], p["source"]) for p in json.load(sys.stdin)]' 2>/dev/null
  done
}

START=$(date +%s)
FAILED=0
CANCELED=""
while :; do
  for REF in "$@"; do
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
    done < <(active_pipelines "$REF")
  done
  [ $(( $(date +%s) - START )) -ge "$GRACE" ] && break
  sleep 5
done

[ -z "$CANCELED" ] && echo "aucune pipeline active sur : $*"
exit $FAILED
