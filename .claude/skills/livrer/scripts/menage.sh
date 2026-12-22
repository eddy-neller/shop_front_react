#!/usr/bin/env bash
# Remet main a jour et supprime les branches locales dont la branche distante a disparu.
#
# Usage : menage.sh
#
# Ne supprime qu'une branche mergee : `git branch -d`, ou `-D` seulement apres avoir verifie
# qu'elle est contenue dans main. Les modifications locales suivent : git refuse de lui-meme un
# changement de branche ou une avance rapide qui ecraserait un fichier modifie.
set -uo pipefail

cd "$(dirname "$0")/../../../.." || exit 1

# Sur main, les fichiers non suivis que main apporte bloquent son avance rapide (un fichier cree sur
# place, puis livre depuis une autre branche). Identiques a origin/main, ils sont retires : main
# les remet aussitot. Differents, ils sont gardes, et main n'avance pas.
clear_untracked() {
  local blocked=0 file
  while IFS= read -r file; do
    [ -e "$file" ] || continue
    git ls-files --error-unmatch -- "$file" >/dev/null 2>&1 && continue
    if git show "origin/main:$file" | cmp -s - "$file"; then
      rm -- "$file" && echo "  non suivi identique a origin/main, retire : $file"
    else
      echo "  non suivi different de origin/main, garde : $file"
      blocked=1
    fi
  done < <(git diff --name-only --diff-filter=A main origin/main)
  return $blocked
}

git fetch -q -p origin || { echo "fetch impossible"; exit 1; }

CURRENT=$(git branch --show-current)
DIRTY=$(git status --porcelain --untracked-files=no | tr '\n' ' ')
[ -n "$DIRTY" ] && echo "  modifications locales (elles suivent) : $DIRTY"

# Branche courante disparue du distant : revenir sur main.
if [ "$CURRENT" != "main" ] && git branch -vv --list "$CURRENT" | grep -q ': gone]'; then
  git switch -q main 2>&1 | sed 's/^/  /'
  if [ "$(git branch --show-current)" = "main" ]; then
    CURRENT=main
  else
    echo "  sur $CURRENT (gone) : impossible de revenir sur main, laisse en place"
  fi
fi

if [ "$CURRENT" = "main" ]; then
  if clear_untracked; then
    git merge -q --ff-only origin/main 2>&1 | sed 's/^/  /' || echo "  main ne peut pas avancer en rapide : a regarder"
  else
    echo "  main n'avance pas : des fichiers non suivis different de ce que main apporte"
  fi
else
  # main n'est pas extraite : l'avancer sans la quitter.
  git fetch -q origin main:main 2>&1 | sed 's/^/  /' || echo "  main ne peut pas avancer en rapide : a regarder"
fi

# Branches lues par for-each-ref, et non `git branch -vv` : celle-ci prefixe d'un `+` une branche
# ouverte dans un autre worktree, et ce `+` etait pris pour son nom. Champs separes par 0x1f :
# une tabulation, blanc pour `read`, fusionnerait un champ vide avec le suivant.
# Branche, amont, suivi de l'amont ([gone]…), worktree ou elle est ouverte.
list_branches() {
  git for-each-ref --format='%(refname:short)%1f%(upstream)%1f%(upstream:track)%1f%(worktreepath)' refs/heads
}

while IFS=$'\x1f' read -r B _ TRACK WT; do
  if [ "$TRACK" != "[gone]" ] || [ "$B" = "$CURRENT" ]; then continue; fi
  # Ouverte dans un autre worktree : git refuse de la supprimer, et ce worktree peut etre celui
  # d'une autre session. A retirer a la main, une fois le worktree verifie.
  if [ -n "$WT" ]; then
    echo "  ouverte dans le worktree $WT, gardee : $B"
    continue
  fi
  # Sans amont, `branch -d` compare a HEAD, pas a main : une branche mergee serait refusee
  # tant qu'on est sur une autre branche. Contenue dans main, -D ne perd rien.
  if git branch -q -d "$B" 2>/dev/null; then
    echo "  supprimee : $B"
  elif git merge-base --is-ancestor "$B" main && git branch -q -D "$B"; then
    echo "  supprimee (contenue dans main) : $B"
  else
    echo "  conservee (non mergee) : $B"
  fi
done < <(list_branches)

# Une branche poussee avant que `git ps` ne pose l'amont (`push -u`) n'est jamais vue `gone`.
# Ouverte dans un worktree, une branche sans amont ni commit est un travail qui commence :
# contenue dans main, elle n'est pas pour autant a retirer.
while IFS=$'\x1f' read -r B UPSTREAM _ WT; do
  if [ -n "$UPSTREAM" ] || [ -n "$WT" ] || [ "$B" = main ] || [ "$B" = "$CURRENT" ]; then
    continue
  fi
  if git merge-base --is-ancestor "$B" main; then
    echo "  sans amont, contenue dans main (git branch -d $B pour la retirer) : $B"
  fi
done < <(list_branches)

echo "  courante : $CURRENT · main : $(git log -1 --format='%h %s' main)"
OTHERS=$(git branch --format='%(refname:short)' | grep -vx main | tr '\n' ' ')
if [ -n "$OTHERS" ]; then echo "  autres branches locales : $OTHERS"; fi
