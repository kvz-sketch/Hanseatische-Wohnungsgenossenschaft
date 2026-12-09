# Kapitalanlagevertrieb.de: Whitepaper für Eigentümer

Lead-magnet landing page for owners of apartment buildings, built like the
120-Wohnungen page (`120wohnungen.hanseatische-wohnungsgenossenschaft.de`):
landing page with a HubSpot form → gated web version of the whitepaper with
the PDF download. Static HTML, no build step.

`mehrfamilienhaus-verkaufen/`

| File               | What                                                              |
| ------------------ | ----------------------------------------------------------------- |
| `index.html`       | Landing page with lead form                                       |
| `whitepaper.html`  | Web version of the PDF; redirects to the form without access      |
| `impressum.html`   | Impressum (same provider as the 120-Wohnungen page)               |
| `assets/`          | CSS, logos and photos taken from the PDF, the PDF itself          |

Colors and fonts (Noto Serif, Manrope) follow the whitepaper PDF.

## Live

`https://mehrfamilienhaus.hanseatische-wohnungsgenossenschaft.de/`

Runs on the same Hostinger site as the other lead-magnet pages
(`hanseainvest-de-735810.hostingersite.com`, user `u873563229`):

- files in `public_html/mehrfamilienhaus/` (this folder's contents)
- `mehrfamilienhaus.hanseatische-wohnungsgenossenschaft.de` is a parked domain
  of that site
- `public_html/.htaccess` serves that host from `/mehrfamilienhaus/` and
  redirects `exposees.…/mehrfamilienhaus/` to it
- DNS (netcup): `A mehrfamilienhaus → 72.60.86.52`, like `120wohnungen`

Open item: create a HubSpot form for this whitepaper (fields: email,
firstname, lastname, phone) and put its ID into `FORM_ID` in `index.html`.
Until then the form shows "Das Formular wird gerade eingerichtet".

The whitepaper is unlocked with the browser storage key
`kav_whitepaper_eigentuemer`; this is a convenience gate, not access control
(the PDF URL is public).
