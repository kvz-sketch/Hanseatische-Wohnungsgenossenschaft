#!/bin/sh
# Baut die beiden Websites: ./paket.sh <neuer-zielordner>. Ergebnis: invest.zip und hswg.zip.
set -eu
ziel=${1:?Zielordner fehlt}
cd "$(dirname "$0")"
mkdir "$ziel" # bricht ab, wenn es den Ordner schon gibt
for s in invest hswg; do
  mkdir "$ziel/$s"
  cp -r assets config.js danke.html "$ziel/$s/"
  cp "$s.html" "$ziel/$s/index.html"
done
# Übergang, bis hswgpartner.immoaffiliate.de per DNS erreichbar ist: HSWG-Seite auch unter /hswg/
cp -r "$ziel/hswg" "$ziel/invest/hswg"
for s in invest hswg; do (cd "$ziel/$s" && zip -qr "../$s.zip" .); done
