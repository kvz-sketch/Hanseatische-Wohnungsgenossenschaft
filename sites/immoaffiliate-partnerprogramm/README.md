# ImmoAffiliate: Landingpages Partnerprogramm

Einführung und zwei kurze Partnerseiten zur Gewinnung von Affiliate-Partnern:

| Datei | Adresse | Inhalt |
| --- | --- | --- |
| `index.html` | partner.immoaffiliate.de | Einführung: beide Marken und Produkte, Vergleich |
| `invest.html` | partner.immoaffiliate.de/hansea-invest/ | Hanseatische Invest eG, gesonderte Vergütung |
| `hswg.html` | hswgpartner.immoaffiliate.de und partner.immoaffiliate.de/hswg/ | Hanseatische Wohnungsgenossenschaft eG, 3 % Provision |

`assets/`, `config.js` und `danke.html` gelten für alle. Die Website
immoaffiliate.de gehört nicht zu diesem Repository und bleibt unverändert:
nichts in deren Hauptverzeichnis hochladen.

Reines HTML, CSS und JavaScript ohne Build. Schrift und Bilder liegen lokal; vor
dem Absenden des Formulars werden keine Daten an Dritte übertragen, keine
Cookies gesetzt.

- `config.js`: Links und HubSpot-Formular
- `assets/logic.js`: Provision (3 %), Herkunft
- Vorschau: `python3 -m http.server` in diesem Ordner
- Tests: `node --test sites/immoaffiliate-partnerprogramm/logic.test.mjs`

## Hosting

Zwei Websites im Hostinger-Konto der Gruppe (72.60.86.52), DNS bei netcup.
`./paket.sh <neuer-ordner>` baut `partner.zip` und `hswg.zip`; der Inhalt kommt
jeweils nach `public_html`. `hswgpartner` braucht bei netcup einen A-Record mit
Host `hswgpartner` (nicht der volle Name) auf 72.60.86.52. Sobald die Adresse
mit Zertifikat läuft, die Links auf `hswg/` dorthin umstellen.

## Offene Punkte

1. **HubSpot-Formular** im Portal 19607021 anlegen und die Formular-GUID in
   `config.js` bei `hubspotFormId` eintragen. Bis dahin zeigt die Seite
   statt des Formulars E-Mail-Bewerbung und Terminbuchung. Nicht das Formular der bestehenden Website
   verwenden: dessen Felder passen nicht. reCAPTCHA muss im Formular aus sein.
   Felder (interne Namen):

   | Feld | Typ |
   | --- | --- |
   | `firstname`, `lastname`, `email`, `phone`, `company`, `website`, `message` | Standard |
   | `affiliate_vermarktung` | Dropdown: `social_media`, `website_blog`, `newsletter`, `netzwerk`, `paid`, `beratung`, `sonstiges` |
   | `affiliate_werbeeinwilligung` | mehrzeiliger Text (Zeitpunkt und Wortlaut; leer = keine Einwilligung) |
   | `affiliate_herkunft` | einzeiliger Text (UTM-Parameter und `ref`) |

   Werbe-E-Mails erst nach bestätigtem Double-Opt-in versenden.
2. **Partnerbedingungen** veröffentlichen und verlinken (`partnerbedingungenUrl`).
3. **Partner-Login** (`partnerLoginUrl`): solange leer, fehlt der Menüpunkt.
   Die Seite nennt Affiliate-Links und Fortschritt im Portal als verfügbar,
   daher vor den ersten Partnern eintragen.
4. **Kennzahlen** (1.000+ Wohneinheiten, 100+ Mio. €) intern bestätigen.
5. **Datenschutzerklärung** um diese Seite und das HubSpot-Formular ergänzen.
6. **Provisionsregeln**: Auszahlungszeitpunkt, Tracking-Dauer und Umgang mit
   bestehenden Kundenkontakten verweisen auf die Partnervereinbarung. Konkrete
   Regeln erst nach Bestätigung eintragen. Bestätigt ist der Satz von 3 %
   (29.12.2026); der AGB-Entwurf vom 01.04.2026 nennt noch 1 % und muss
   angepasst werden, bevor Partner ihn erhalten.
7. **Hansea Invest**: Vergütung bestätigen. Eigene Inhalte der Partner brauchen
   keine vorherige Freigabe (bestätigt am 30.12.2026); der AGB-Entwurf vom
   01.04.2026 verlangt sie noch und muss angepasst werden.

Kampagnenvorschauen in `assets/img/kampagnen/` stammen aus den eigenen
Werbemitteln (Meta-Anzeigen, Canva, Drive, Landingpages; Stand 12/2026).
Bei Änderungen an CSS oder JS die Versionsnummer `?v=` in den HTML-Dateien
hochzählen.
