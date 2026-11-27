#!/bin/sh
# Commit everything and push to GitHub Pages (https://uxmayank.github.io/rupeeq-lms-prototype/)
# Also writes version.json (build ID + file list) so js/boot.js can refresh stale browser caches.
cd "$(dirname "$0")" || exit 1
git add -A
if git diff --cached --quiet; then echo "Nothing to deploy"; exit 0; fi

BUILD="$(date -u +%Y%m%d%H%M%S)"
FILES="$(git ls-files --cached | grep -E '^(index\.html|js/.*\.js|css/.*\.css|screens/.*\.html|partials/.*\.html|assets/icons/.*\.svg)$' | sed 's/.*/"&"/' | paste -sd, -)"
printf '{"version":"%s","files":[%s]}\n' "$BUILD" "$FILES" > version.json
git add version.json

git -c user.name=uxmayank -c user.email=uxmayank@users.noreply.github.com commit -q -m "${1:-Update prototype}"
git push -q && echo "Pushed build $BUILD. Live in ~1 min: https://uxmayank.github.io/rupeeq-lms-prototype/"
