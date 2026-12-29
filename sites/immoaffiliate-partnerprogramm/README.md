# ImmoAffiliate: Landingpage Partnerprogramm

Zusätzliche, eigenständige Landingpage zur Gewinnung von Affiliate-Partnern.
Die bestehende Website immoaffiliate.de gehört nicht zu diesem Repository und
bleibt unverändert. Diese Seite also **nicht** in deren Hauptverzeichnis
hochladen (dort würde `index.html` die Startseite überschreiben), sondern auf
eine eigene Subdomain oder in einen neuen, leeren Unterordner.

Reines HTML, CSS und JavaScript ohne Build. Schrift und Bilder liegen lokal; vor
dem Absenden des Formulars werden keine Daten an Dritte übertragen, keine
Cookies gesetzt.

- `index.html`: Seite mit allen Texten, `danke.html`: Danke-Seite
- `config.js`: Links und HubSpot-Formular
- `assets/logic.js`: Provision (3 %), Auswertung des Potenzial-Checks, Herkunft
- Vorschau: `python3 -m http.server` in diesem Ordner
- Tests: `node --test sites/immoaffiliate-partnerprogramm/logic.test.mjs`

## Hosting

Eigene Website `partner.immoaffiliate.de` im Hostinger-Konto der Gruppe,
getrennt von immoaffiliate.de (netcup). DNS liegt bei netcup: A-Record
`partner` auf die Hostinger-IP. Hochgeladen werden `index.html`, `danke.html`,
`config.js` und `assets/` nach `public_html`.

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
   | `affiliate_erfahrung` | einzeiliger Text |
   | `affiliate_potenzial_check` | einzeiliger Text |
   | `affiliate_werbeeinwilligung` | mehrzeiliger Text (Zeitpunkt und Wortlaut; leer = keine Einwilligung) |
   | `affiliate_herkunft` | einzeiliger Text (UTM-Parameter und `ref`) |

   Werbe-E-Mails erst nach bestätigtem Double-Opt-in versenden.
2. **Partnerbedingungen** veröffentlichen und verlinken (`partnerbedingungenUrl`).
3. **Partner-Login** (`partnerLoginUrl`): solange leer, fehlt der Menüpunkt.
   Die Seite nennt Affiliate-Links und Fortschritt im Portal als verfügbar,
   daher vor den ersten Partnern eintragen.
4. **Kennzahlen** intern bestätigen, ebenso die Statusangaben im Abschnitt
   „Dein Marketing Hub“. Der Status der Kampagnenkarten ist bestätigt
   (29.12.2026).
5. **Datenschutzerklärung** um diese Seite und das HubSpot-Formular ergänzen.
6. **Provisionsregeln**: Auszahlungszeitpunkt, Tracking-Dauer und Umgang mit
   bestehenden Kundenkontakten verweisen auf die Partnervereinbarung. Konkrete
   Regeln erst nach Bestätigung eintragen. Bestätigt ist der Satz von 3 %
   (29.12.2026); der AGB-Entwurf vom 01.04.2026 nennt noch 1 % und muss
   angepasst werden, bevor Partner ihn erhalten.
7. **Hansea Invest**: Vergütung bestätigen, erst dann Beispielrechnungen
   zeigen und die Invest-Kampagnen auf „Verfügbar“ setzen.

Kampagnenvorschauen in `assets/img/kampagnen/` stammen aus den eigenen
Werbemitteln (Meta-Anzeigen, Canva, Drive, Landingpages; Stand 12/2026).
Bei Änderungen an CSS oder JS die Versionsnummer `?v=` in den HTML-Dateien
hochzählen.
