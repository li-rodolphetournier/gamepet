#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
pnpm build
mkdir -p apps/web/public/widget
cp dist/gamepet.js apps/web/public/widget/gamepet.js
cp -a public/gamepet-avatars apps/web/public/widget/
