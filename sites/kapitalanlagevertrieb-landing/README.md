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

## Before going live

1. Create a HubSpot form for this whitepaper (fields: email, firstname,
   lastname, phone) and put its ID into `FORM_ID` in `index.html`. Until then
   the form shows "Das Formular wird gerade eingerichtet".
2. Upload the folder `mehrfamilienhaus-verkaufen/` to the web space of the
   target (sub)domain.

The whitepaper is unlocked with the browser storage key
`kav_whitepaper_eigentuemer`; this is a convenience gate, not access control
(the PDF URL is public).
