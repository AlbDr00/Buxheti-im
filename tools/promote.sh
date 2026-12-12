#!/bin/sh
# Kalon versionin e provës (beta/) te të gjithë klientët.
set -e
cd "$(dirname "$0")/.."
for f in index.html i18n.js qr.js sw.js manifest.webmanifest privatesia.html kushtet.html; do cp "beta/$f" "$f"; done
V=$(TZ=Europe/Belgrade date +%Y%m%d%H%M); echo "$V" > version.txt; echo "$V" > beta/version.txt
sed -i "s/const APP_VER=\"[0-9]*\"/const APP_VER=\"$V\"/" index.html beta/index.html
echo "Versioni $V kaloi te të gjithë"
