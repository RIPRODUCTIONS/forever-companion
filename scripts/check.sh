#!/usr/bin/env bash
# All checks of this repository, offline. Exit 0 only when every check that ran passed.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== guide";  node tools/check_app.js --strict
echo "== sync";   python3 -B tools/test_sync.py
echo "== addon"
lua=""
for l in lua lua5.4 lua5.3 lua5.2; do if command -v "$l" >/dev/null 2>&1; then lua=$l; break; fi; done
if [ -n "$lua" ]; then "$lua" tools/test_addon.lua
else echo "SKIP: lua is not installed, so the addon test was NOT run"; fi
echo "checks: PASS"
