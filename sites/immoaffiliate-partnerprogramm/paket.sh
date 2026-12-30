#!/bin/sh
# Baut die beiden Websites: ./paket.sh <neuer-zielordner>
#   partner.zip: Einführung, dazu /hansea-invest/ und /hswg/
#   hswg.zip:    HSWG-Seite für hswgpartner.immoaffiliate.de
set -eu
ziel=${1:?Zielordner fehlt}
cd "$(dirname "$0")"
mkdir "$ziel" # bricht ab, wenn es den Ordner schon gibt
seite() { # <html-datei> <ordner>
  mkdir "$ziel/$2"
  cp -r assets config.js danke.html "$ziel/$2/"
  cp "$1" "$ziel/$2/index.html"
}
seite index.html partner
seite invest.html partner/hansea-invest
seite hswg.html partner/hswg
seite hswg.html hswg
for s in partner hswg; do (cd "$ziel/$s" && zip -qr "../$s.zip" .); done
