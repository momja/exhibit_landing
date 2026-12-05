#!/usr/bin/env bash
# Build a GitHub Pages copy of the site into _site/.
#
# GitHub Pages serves a project repository under /<repo>/, not at the domain
# root, but the demo bundle is generated with absolute /demo/ links (the
# manifest's basePath). This script copies the site, rebases the bundle's links
# to /<repo>/demo/, and adds .nojekyll so Pages serves the directory as-is.
#
#   scripts/pages.sh            # uses this directory's name as the repo
#   scripts/pages.sh my-repo    # or name it explicitly
#
# Then publish _site/ (for example with `gh-pages -d _site`).
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
repo="${1:-$(basename "$root")}"
out="$root/_site"

rm -rf "$out"
mkdir -p "$out"
cp -R \
  "$root/index.html" \
  "$root/privacy.html" \
  "$root/og-image.png" \
  "$root/styles.css" \
  "$root/demo.js" \
  "$root/fonts" \
  "$root/demo" \
  "$out/"
touch "$out/.nojekyll"

# The bundle is the only thing that hard-codes /demo/: index.html and
# privacy.html use demo/ relative to the page.
while IFS= read -r file; do
  sed -i.bak "s#\"/demo/#\"/$repo/demo/#g" "$file"
  rm -f "$file.bak"
done < <(grep -rl '"/demo/' "$out/demo" --include='*.html')

echo "built $out for /$repo/"
