#!/bin/bash
set -eu
node scripts/trailer/shots.mjs
if command -v node.exe >/dev/null; then
  export PLAYWRIGHT_PATH="$(wslpath -w "$(realpath node_modules/playwright)")"
  export WSLENV="${WSLENV:-}:PLAYWRIGHT_PATH"
  exec node.exe scripts/trailer/render.mjs "$@"
fi
exec node scripts/trailer/render.mjs "$@"
