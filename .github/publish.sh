#!/usr/bin/env bash
# publish.sh <runtime> [apk address]: writes the "updates" branch, which installed apps read.
# With an APK address it only announces the APK. Without one it publishes the design in dist/.
set -euo pipefail
BRANCH=${UPDATES_BRANCH:-updates}
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
if git fetch -q --depth 1 origin "$BRANCH"; then git worktree add -q -B "$BRANCH" ../out FETCH_HEAD; else git worktree add -q --orphan -b "$BRANCH" ../out; fi
if [ $# -eq 1 ]; then node scripts/publish-update.mjs dist ../out "$1"; fi
node scripts/latest.mjs ../out "$@"
cd ../out && git add -A && git commit -qm "Version 1.0.$EXPO_PUBLIC_BUILD" && git push -q origin "HEAD:refs/heads/$BRANCH"
