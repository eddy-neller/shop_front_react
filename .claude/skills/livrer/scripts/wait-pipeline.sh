#!/usr/bin/env bash
# Attend la fin de la pipeline GitLab d'un commit.
#
# Usage : wait-pipeline.sh <sha> [delai-max-en-secondes]
#
# Seulement quand la CI a des credits (`/livrer ci`) : sinon les pipelines sont annulees.
#
# Codes de sortie : 0 verte, 1 echouee ou annulee, 2 aucune pipeline (pas de CI, ou un changement
# que `workflow:rules` ne verifie pas : *.md, images), 3 delai depasse.
set -uo pipefail

SHA=${1:?sha du commit}
TIMEOUT=${2:-1800}
# Une pipeline met quelques secondes a apparaitre apres le push.
APPEAR_GRACE=120
INTERVAL=15

cd "$(dirname "$0")/../../../.." || exit 2

if ! git cat-file -e "$SHA:.gitlab-ci.yml" 2>/dev/null; then
  echo "pas de .gitlab-ci.yml dans $SHA : aucune pipeline a attendre"
  exit 2
fi

pipeline() {
  glab api "projects/:id/pipelines?sha=$SHA&per_page=1" 2>/dev/null \
    | python3 -c 'import sys,json; d=json.load(sys.stdin); print(d[0]["id"], d[0]["status"], d[0]["web_url"]) if d else print("")'
}

START=$(date +%s)
LAST=""
while :; do
  ELAPSED=$(( $(date +%s) - START ))
  read -r ID STATUS URL <<<"$(pipeline)"

  if [ -z "${ID:-}" ]; then
    if [ "$ELAPSED" -ge "$APPEAR_GRACE" ]; then
      echo "aucune pipeline pour $SHA apres ${APPEAR_GRACE}s (changement sans code ?)"
      exit 2
    fi
  else
    [ "$STATUS" != "$LAST" ] && echo "[$ELAPSED s] pipeline $ID : $STATUS" && LAST=$STATUS
    case "$STATUS" in
      success)
        echo "verte : $URL"
        exit 0 ;;
      failed|canceled|skipped)
        echo "$STATUS : $URL"
        glab api "projects/:id/pipelines/$ID/jobs?scope[]=failed&scope[]=canceled" 2>/dev/null \
          | python3 -c 'import sys,json; [print("  job", j["id"], j["name"], "(" + j["status"] + ")", j["web_url"]) for j in json.load(sys.stdin)]'
        exit 1 ;;
    esac
  fi

  if [ "$ELAPSED" -ge "$TIMEOUT" ]; then
    echo "delai de ${TIMEOUT}s depasse, pipeline ${ID:-?} encore ${STATUS:-absente} : ${URL:-}"
    exit 3
  fi
  sleep "$INTERVAL"
done
