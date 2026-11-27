#!/bin/sh
# Commit everything and push to GitHub Pages (https://uxmayank.github.io/rupeeq-lms-prototype/)
cd "$(dirname "$0")" || exit 1
git add -A
git -c user.name=uxmayank -c user.email=uxmayank@users.noreply.github.com commit -q -m "${1:-Update prototype}" || { echo "Nothing to deploy"; exit 0; }
git push -q && echo "Pushed. Live in ~1 min: https://uxmayank.github.io/rupeeq-lms-prototype/"
