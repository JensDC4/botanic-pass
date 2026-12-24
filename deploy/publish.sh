#!/bin/sh
# Publishes the pass to both sites:
#   test: github.com/JensDC4/botanic-pass   -> pass.dc-coaching.be
#   live: github.com/<org>/botanic-pass     -> pass.botanicantwerp.com
# Same files; only the CNAME file differs. Run from the repo root on branch main.
set -e
LIVE_REMOTE=${LIVE_REMOTE:-live}
git push origin main
if git remote get-url "$LIVE_REMOTE" >/dev/null 2>&1; then
  git branch -f live-build main
  git checkout -q live-build
  echo "pass.botanicantwerp.com" > CNAME
  git commit -qam "Live site: pass.botanicantwerp.com" || true
  git push -f "$LIVE_REMOTE" live-build:main
  git checkout -q main
  echo "Published to test and live."
else
  echo "Published to test only (no '$LIVE_REMOTE' remote yet)."
fi
