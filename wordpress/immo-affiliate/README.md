# Immo Affiliate Network — WordPress theme

Replica of the static page at https://immoaffiliate.de (as of 15.12.2026),
packaged as a WordPress theme so the partner portal (members' area) can be
built on top of it, like the Hansea Invest site.

Live (staging): https://immoaff.gerlach-group.de (Hostinger, account
`u873563229`, folder `domains/gerlach-group.de/public_html/immoaff`).

- `front-page.php` – the page markup (unchanged from immoaffiliate.de)
- `assets/site.css`, `assets/site.js` – styles, "Mehr anzeigen" toggle and the
  cookie/consent banner (HubSpot form loads only after consent)
- `assets/img/` – the images that were inlined as base64 in the original page

The page keeps `rel="canonical"` → `https://immoaffiliate.de/`, and the
staging WordPress has "Suchmaschinen davon abhalten" switched on, so the copy
does not compete with the original in search engines.

Deploy: upload the `immo-affiliate` folder to `wp-content/themes/` and
activate it (Design → Themes).
