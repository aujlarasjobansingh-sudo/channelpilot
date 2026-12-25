#!/bin/sh
# once: Node 20+, ffmpeg and python3 must already be there
set -e
for c in node npm ffmpeg python3; do command -v $c >/dev/null || { echo "missing: $c"; exit 1; }; done
npm install
[ -n "$CHROMIUM" ] || npx playwright install chromium
node build.mjs && echo ready
