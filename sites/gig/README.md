# Gerlach Immobilien Gruppe (GIG): Website

Static rebuild of gerlachgroup.de (Home, Über uns, Kontakt, Öffentlichkeitsarbeit,
Karriere) in the GIG look, aligned with the Hansea Invest design system:
Navy `#141A46`, Gold `#DDB851`, Cormorant Garamond for headings, Inter for text,
and the layout patterns of hanseainvest.de (photo hero with navy panel, navy
band, white cards on grey, cream statement band, navy footer with gold labels).

Copy, photos, logos and press links come from the live gerlachgroup.de.

## Files

- `index.html`, `ueber-uns/`, `kontakt/`, `oeffentlichkeitsarbeit/`, `karriere/`:
  generated pages; do not edit by hand.
- `../../scripts/build-gig-site.py`: all texts, header and footer. Edit there, then
  run `python3 scripts/build-gig-site.py` from the repository root.
- `assets/gig.css`, `assets/gig.js`: styles; mobile menu, scroll animations,
  contact form. Fonts are self-hosted (`assets/fonts/`), no external requests.

Preview locally: `cd sites/gig && python3 -m http.server`, then open
http://localhost:8000/. The site runs on any static host (no rewrite rules).

## Open items

- The contact form opens the visitor's e-mail program with a prepared message
  to info@gerlachgroup.de. For real form submissions, connect it to a backend
  (for example the lead endpoint of the Hansea Invest theme).
- Impressum, Datenschutz and Cookie-Richtlinie link to the existing pages on
  gerlachgroup.de; they need to move with the site at go-live.
- The newsletter field, the empty "Immobilienangebot" block (placeholder
  listings) and the Google Maps embed of the old site were left out; the map
  is a link to OpenStreetMap (no third-party request on page load).
- Hanseatische Invest eG figures use the wording of hanseainvest.de
  ("vorgesehene Verzinsung", "nicht garantiert"); have them checked with the
  legal advisers like the rest of the copy.
