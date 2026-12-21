#!/bin/bash
# Joins these source files into the one-page game, ../index.html (the only page the site needs).
set -e
cd "$(dirname "$0")"
cat 00-head.html 10-core.js 20-art-girl.js 21-art-items.js 22-art-world.js 23-art-mussel.js 24-art-forest.js \
  25-art-shroom.js 26-art-bath.js 27-art-mucus.js 28-art-candy.js 29-art-pigeon.js 2c-art-castle.js 2d-art-cuttle.js \
  30-levels.js 40-game.js 50-render.js 55-room.js 60-boot.js > ../index.html
# syntax check of the script part, when node is installed
if command -v node >/dev/null; then
  dir=$(mktemp -d)
  sed -n '/^<script>$/,/^<\/script>$/p' ../index.html | sed '1d;$d' > "$dir/check.js"
  node --check "$dir/check.js" || { rm -rf "$dir"; echo "syntax error in the game script"; exit 1; }
  rm -rf "$dir"
fi
echo "built ../index.html ($(wc -c < ../index.html) bytes)"
