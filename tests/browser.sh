#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
DB=:memory: PORT=3127 node dev.mjs &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for i in $(seq 1 50); do
  kill -0 "$pid"
  if curl -fsS http://127.0.0.1:3127/version 2>/dev/null >/dev/null; then
    python3 tests/browser.py
    exit
  fi
  sleep 0.2
done
exit 1
