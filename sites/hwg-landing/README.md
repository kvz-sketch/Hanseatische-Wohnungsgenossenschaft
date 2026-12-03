# Taboola landing pages: Impressum

The lead-magnet pages of the Hanseatische Wohnungsgenossenschaft run on a
separate Hostinger site (`hanseainvest-de-735810.hostingersite.com`, served as
`superreichensteuer.` and `120wohnungen.hanseatische-wohnungsgenossenschaft.de`).
That site is not part of this repository; only the files added for it are here.

Deploy:

1. Upload `superreichensteuer/impressum.html` and `120-wohnungen/impressum.html`
   to the same folders in that site's `public_html`.
2. In `superreichensteuer/index.html`, `superreichensteuer/leitfaden.html`,
   `120-wohnungen/index.html` and `120-wohnungen/case-study.html`, replace

   `<a href="https://gerlachgroup.de/impressum/" target="_blank" rel="noopener">Impressum</a>`

   with

   `<a href="impressum.html">Impressum</a>`

3. In the footer of all six pages (the four above and both `impressum.html`),
   after the "Adresse" column in `.footer-cols`, add the provider column
   Taboola requires (Handelsregister and USt-IdNr. on the landing page itself):

   `<div><span class="label">Anbieter</span><span>Gerlach Verwaltungs- und<br>Beteiligungsges.mbH</span><span>HRB 153780 · Amtsgericht Hamburg</span><span>USt-IdNr. DE320623851</span></div>`

The text is the Impressum of gerlachgroup.de (Gerlach Verwaltungs- und
Beteiligungsges.mbH), updated: it cites the DDG instead of the TMG (§ 5,
§ 7 Abs. 1, §§ 8 bis 10) and no longer links the EU online dispute
platform, which closed in July 2025.

# Full-Service-Broschüre (fullservice.*)

`fullservice.hanseatische-wohnungsgenossenschaft.de` is served from the
`fullservice/` folder of the same Hostinger site.

- `fullservice/index.html`: web view of the brochure. Each page is an image
  (`seiten/s-01.jpg` … `s-10.jpg`, not in this repository); page 10 has
  clickable areas for the Calendly booking link and diefamiliengenossenschaft.de.
  The PDF is offered as a download at the bottom.
- `fullservice/HSWG-Full-Service-Broschuere.pdf`: the brochure. Its page-10
  button links to the 15-minute Calendly call
  (`https://calendly.com/mv-gerlachgroup/15-minuten-telefonat-klon`).
  When changing the booking link, update it in both files.

`.htaccess` is a copy of the site's `public_html/.htaccess` (subdomain routing
for all landing pages). `fullservice.*` used to redirect straight to the PDF;
that redirect was removed so the address opens the web view.
