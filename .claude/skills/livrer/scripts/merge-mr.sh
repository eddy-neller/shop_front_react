#!/usr/bin/env bash
# Merge une merge request GitLab seulement si elle est fusionnable, sur le SHA pousse.
#
# Usage : merge-mr.sh <iid>
#
# Le projet merge en avance rapide (`merge_method: ff`) : une MR en retard sur main sort en
# `need_rebase` (code 1), il faut rebaser la branche et la repousser. Le merge passe
# `--auto-merge=false` : sinon glab attend une pipeline, qui ne tourne pas sans credits CI.
#
# Codes de sortie : 0 mergee, 1 non fusionnable (rien n'est merge), 2 la MR ne porte pas le
# commit pousse, 3 merge refuse ou non confirme.
set -uo pipefail

IID=${1:?numero de la MR}
# Apres un merge sur main, GitLab recalcule l'etat des autres MR : `unchecked` le temps du calcul.
WAIT=${MERGE_MR_WAIT:-60}

cd "$(dirname "$0")/../../../.." || exit 1

mr() {
  glab api "projects/:id/merge_requests/$IID" 2>/dev/null \
    | python3 -c 'import sys,json; d=json.load(sys.stdin); print(d["state"], d["detailed_merge_status"], d["has_conflicts"], d["sha"], d["source_branch"])' 2>/dev/null
}

START=$(date +%s)
while :; do
  read -r STATE STATUS CONFLICTS SHA BRANCH <<<"$(mr)"
  if [ -z "${STATE:-}" ]; then
    echo "!$IID introuvable"
    exit 1
  fi
  case "$STATUS" in
    unchecked|checking|preparing|approvals_syncing)
      if [ $(( $(date +%s) - START )) -ge "$WAIT" ]; then
        echo "!$IID encore $STATUS apres ${WAIT}s : rien n'est merge"
        exit 1
      fi
      sleep 5 ;;
    *) break ;;
  esac
done

if [ "$STATE" != "opened" ] || [ "$STATUS" != "mergeable" ] || [ "$CONFLICTS" != "False" ]; then
  echo "!$IID non fusionnable : state=$STATE status=$STATUS conflits=$CONFLICTS — rien n'est merge"
  exit 1
fi

git fetch -q origin "$BRANCH" || { echo "fetch de $BRANCH impossible : rien n'est merge"; exit 1; }
PUSHED=$(git rev-parse "origin/$BRANCH")
if [ "$SHA" != "$PUSHED" ]; then
  echo "!$IID porte $SHA, origin/$BRANCH est $PUSHED : rien n'est merge"
  exit 2
fi

echo "!$IID fusionnable, $BRANCH @ ${SHA:0:7} : merge"
glab mr merge "$IID" --sha "$SHA" --remove-source-branch --auto-merge=false --yes 2>&1 | tail -2

for _ in 1 2 3 4 5 6; do
  read -r STATE STATUS CONFLICTS SHA BRANCH <<<"$(mr)"
  if [ "$STATE" = "merged" ]; then
    # Avance rapide : pas de commit de merge, la preuve est que main contient le commit pousse.
    git fetch -q origin main
    if git merge-base --is-ancestor "$PUSHED" origin/main; then
      echo "!$IID mergee en avance rapide : main a $(git rev-parse --short origin/main)"
      exit 0
    fi
    echo "!$IID dite mergee, mais origin/main ne contient pas ${PUSHED:0:7}"
    exit 3
  fi
  sleep 5
done
echo "!$IID non confirmee mergee (state=$STATE)"
exit 3
