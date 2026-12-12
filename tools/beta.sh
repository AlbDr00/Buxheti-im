#!/bin/sh
# Kopjon versionin aktual të aplikacionit te beta/ (versioni i provës).
set -e
cd "$(dirname "$0")/.."
for f in index.html i18n.js qr.js sw.js manifest.webmanifest version.txt icon-192.png icon-512.png apple-touch-icon.png privatesia.html kushtet.html; do cp "$f" beta/; done
echo "beta/ u përditësua"
