# GIG-Projektseite (gerlachgroup.de/projekte/)

Generiert von `scripts/build-gig-site.py` (Funktion `projekte()`), Logik in `sites/gig/assets/gig.js`
(Abschnitt „Projektseite“), Gestaltung in `sites/gig/assets/gig.css` (Abschnitt „Projektseite“).

## Seitenstruktur

1. Hero mit zwei CTAs (springen zu `#projekte` und `#investieren`)
2. Kennzahlen (die ersten drei Einträge aus `FIGURES`)
3. Portfolio mit Filter, Gruppe „Aktuelle Projekte“
4. Investmentbereich (Hanseatische Invest eG, Hanseatische Wohnungsgenossenschaft eG)
5. Abgeschlossene Projekte und Referenzen
6. Fallstudien Hamburg-Borgfelde (`#borgfelde`) und Pinneberg (`#pinneberg`)
7. Conversion-Bereich „Unsere Projekte sind abgeschlossen …“
8. Anfrageformular (`#anfrage`)
9. Ankauf-CTA „Sie haben ein Objekt mit Potenzial?“ (→ `kontakt/?anliegen=verkauf`)

## Projekte ergänzen

Einen Eintrag in `PORTFOLIO` anlegen und die Seite neu bauen. Daraus entstehen Karte, Filter,
Dropdown im Formular und strukturierte Daten (`ItemList`).

- `status`: `entwicklung`, `vermarktung`, `abgeschlossen` oder `referenz`. Der CTA ergibt sich aus dem Status.
- Mit `img` erscheint das Projekt als Karte, ohne Bild in der kompakten Liste „Weitere Projekte“.
- `slug` ist zugleich der Anker (`#projekt-<slug>`) und die vorgesehene URL künftiger
  Detailseiten: `/projekte/<slug>/`.
- Fallstudien stehen in `CASES`. Leere Abschnitte erscheinen nur in der Vorschau
  (gigneu) als gelbe Platzhalter „Wird ergänzt“, auf der Live-Seite werden sie weggelassen.

Vorbelegung des Formulars per Link ist möglich, z. B. `/projekte/?interesse=projekt&projekt=pinneberg-im-bans#anfrage`
(`interesse`: `invest`, `wohnung`, `projekt`, `kooperation`).

## Vor Veröffentlichung prüfen (Daten)

Quelle der Projektliste: `src/data/content.ts` (Hansea-Invest-Projekt), Stand der Einträge 2026.

- Pinneberg, Im Bans: aktueller Verkaufsstatus. Laut bisheriger Seite 15 von 18 verkauft, Abschluss „vsl. Mai 26“.
  Die Verkaufszahl wird deshalb derzeit nicht genannt.
- Eckernförde, Diestelkamp 23–33: Status „Im Verkauf, vsl. Apr 26“. Wahrscheinlich inzwischen verkauft.
- Norderstedt, Langer Kamp, und Düsseldorf, Oberbilker Allee: noch in der Vermarktung der HSWG? Preise und Verkaufsquoten werden bewusst nicht gezeigt.
- Oldenburg, Cloppenburger Straße: Bild `projekt-oldenburg.jpg` (Dachgeschosswohnung) dem Projekt zugeordnet; Zuordnung bestätigen.
- Borgfelde: Vertriebszeit 7 Monate (bisherige GIG-Seite). Im Hansea-Invest-Text steht „unter sechs Monaten“. Einheitlich festlegen.
- Kennzahlen 1.000+ Wohneinheiten, 100+ Mio. € und 300+ verkaufte Wohnungen (2024): Freigabe bestätigen.
- Hansea-Invest-Konditionen (ab 10.000 €, 7 % p. a. vorgesehen, quartalsweise, 12 Monate Mindestlaufzeit)
  und HSWG-Vorteile (10 Jahre Mietausfallgarantie, Renovierungsversprechen, keine Maklerprovision):
  rechtliche Freigabe und Abgleich mit hanseainvest.de bzw. hanseatische-wohnungsgenossenschaft.de.
- Fallstudien: Ausgangssituation, Ankaufsstrategie, Modernisierung und Wertsteigerung sowie Vorher-Nachher-Aufnahmen fehlen.
- Weitere Projektbilder für die Projekte der Liste „Weitere Projekte“.

## HubSpot (offene technische Anforderungen)

Das Formular sendet an dasselbe HubSpot-Formular wie das Kontaktformular
(Portal `19607021`, Formular `a48a5038-…`). Das Formular kennt nur Vorname, Nachname, E-Mail,
Telefon und Nachricht. Alle weiteren Angaben stehen deshalb strukturiert am Anfang der Nachricht:

```
Leadquelle: GIG Website – Projekte
Interesse: …
Projekt: …
Investitionsbetrag: … | Eigenkapital: … | Nettoeinkommen: …
Erreichbarkeit: …
Marketing-Einwilligung: ja/nein
UTM: utm_source=…, utm_medium=…
Herkunft: <Referrer oder "direkt">
Seite: <URL>
```

Die Einwilligungen werden wie bisher getrennt übertragen (`legalConsentOptions`: Verarbeitung der
Anfrage und optional Marketing, Subscription `12241387`).

Für die Zuordnung per Workflow an das zuständige Vertriebsteam sollten in HubSpot angelegt werden:

| Eigenschaft (Vorschlag) | Typ | Werte |
| --- | --- | --- |
| `gig_interesse` | Dropdown | Hansea Invest, Kapitalanlagewohnung, Projekt, Kooperation |
| `gig_projekt` | Text | Projekt-Slug |
| `gig_investitionsbetrag` | Dropdown | 5 Stufen |
| `gig_eigenkapital` | Dropdown | 4 Stufen |
| `gig_nettoeinkommen` | Dropdown | 4 Stufen |
| `gig_erreichbarkeit` | Dropdown | Vormittags, Nachmittags, Abends, Flexibel |
| `lead_source_detail` | Text | „GIG Website – Projekte“ |
| `utm_source` … `utm_content` | Text | |

Danach die Felder dem HubSpot-Formular hinzufügen (oder ein eigenes Formular „GIG Projekte“
anlegen) und in `gig.js` zusätzlich als eigene `fields` senden. Workflows: je Interesse
einem Team zuweisen (Hansea Invest, HSWG-Vertrieb, Projektvertrieb, Geschäftsführung).

## Tracking

Events gehen nur nach Einwilligung („Akzeptieren“) an den `dataLayer`. In GTM als Trigger
„Benutzerdefiniertes Ereignis“ anlegen und an GA4 weitergeben:

| Event | Parameter |
| --- | --- |
| `project_card_click` | `project` |
| `project_details_view` | `project` |
| `project_filter` | `filter` |
| `investment_cta_click` | `target` |
| `form_start` | `form` |
| `form_submit_success` | `form`, `interest`, `project` |
| `outbound_hansea_invest` | `link_url` |
| `outbound_hswg` | `link_url` |

Die Weiterleitungs-Events gelten auf der ganzen Website.
