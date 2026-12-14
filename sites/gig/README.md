# Gerlach Immobilien Gruppe (GIG): Website (relaunch preview)

Static site for the GIG relaunch: GIG as the umbrella group of a real-estate
ecosystem. CI: Navy `#141A46`, Light Grey `#DFE7E9`, Gold `#DDB851` (accent),
White; Inter throughout; navy primary buttons.

Preview: https://gigneu.gerlach-group.de (not indexed).

## Structure

| Page | Path | Contents |
|---|---|---|
| Start | `/` | Hero, figures (count-up), 4 audience paths, 6-step value chain, brand architecture, HSWG Full-Service, projects, people, insights, FAQ, contact |
| Unternehmen | `/unternehmen/` | Über die GIG, principles, Geschäftsführung & Team, Verantwortung & Engagement (sponsoring), Auszeichnungen |
| Geschäftsbereiche | `/geschaeftsbereiche/` | 5 business areas + Unternehmen & Marken (brand cards), customer quotes |
| Projekte | `/projekte/` | Borgfelde, Pinneberg, Kiel, Eilbek vorher/nachher, Borgfelde case study |
| Partnerschaften | `/partner/` | Vertriebspartner, Affiliate, Makler & Projektentwickler, institutionelle Investoren |
| Insights & Wissen | `/insights/` | SPIEGEL-Bestseller, 18 press articles, reports/blog/videos (in preparation) |
| Karriere, Kontakt | `/karriere/`, `/kontakt/` | Jobs (Personio), contact form with Anliegen |

Old URLs `/ueber-uns/` and `/oeffentlichkeitsarbeit/` redirect (301 in `.htaccess`,
meta refresh as fallback). Navigation: mega menu on desktop, accordion on mobile.
Structured data: Organization (all main pages), FAQPage (start page).

## Files

- `../../scripts/build-gig-site.py`: all texts, data, header, mega menu, footer,
  `.htaccess`, `robots.txt`, `sitemap.xml`. Edit there, then run
  `python3 scripts/build-gig-site.py` from the repository root.
- `assets/gig.css`, `assets/gig.js`: styles; menu, count-up, reveal animations,
  contact form. Fonts are self-hosted (Inter), no external requests on load.

Local preview: `cd sites/gig && python3 -m http.server`.

## Preview mode / go-live

`PREVIEW = True` in the script adds `noindex, nofollow` to every page, an
`X-Robots-Tag` header, `robots.txt` with `Disallow: /` and the gold preview
banner. For go-live set `PREVIEW = False` and rebuild. Canonicals and the
sitemap already point at `https://gerlachgroup.de`.

## Contact form / HubSpot

Fields: `anliegen` (radio), `firstname`, `lastname`, `email`, `phone`, `message`,
required processing consent, separate optional marketing consent.
Set `HUBSPOT_PORTAL_ID` and `HUBSPOT_FORM_ID` (and for the marketing consent
`HUBSPOT_MARKETING_SUBSCRIPTION_ID`) to submit via the HubSpot Forms API v3.
The HubSpot form needs the same field names, including a custom property
`anliegen`. Without IDs the form opens a prepared e-mail to info@gerlachgroup.de.
Links with `?anliegen=verkauf|wohnung|beteiligung|vermoegensaufbau|zusammenarbeit|anderes`
preselect the request type.

## To verify before publication

- Figures: 1.000+ Wohneinheiten and 100+ Mio. € (both "seit Gründung"),
  300+ verkaufte Wohnungen 2024, 45 Mitarbeitende (source: hanseainvest.de).
  The review's 20+ Jahre / 30+ Mitarbeitende / 250+ Investoren are not used.
- Pinneberg: hanseainvest.de gives conflicting financials; only units and
  status are shown.
- Legal relationship of each company/brand to the GIG (holding, stake,
  cooperation, brand); Köln location (not mentioned); NRW wording.
- Award recipients (shown as "Auszeichnungen für Stephan Gerlach").
- HSWG "10 Jahre Mietausfallgarantie gemäß den jeweiligen Vertragsbedingungen";
  Hansea Grow details (ab 100 € monatlich, Einmalzahlung); risk notes.
- Partner programmes: no commissions or conditions are published by design.
- Missing: Unternehmensgeschichte, Hausverwaltung and GIG Akademie URLs,
  Monteurhero logo, reports/blog/video content.
- Impressum, Datenschutz, Cookie-Richtlinie link to the current gerlachgroup.de
  pages and must move with the site.
