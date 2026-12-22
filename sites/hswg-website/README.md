# Hanseatische Wohnungsgenossenschaft eG: Startseite

Landing page in navy and gold with German copy. It is styled like gerlachgroup.de (GIG):
- Inter throughout, bold tightly set headlines, small gold labels above headings;
- sticky header that slides away while scrolling down;
- full-width hero photo under a navy gradient: white headline with a gold second line,
  buttons and three key figures;
- video band (video on light grey, text on navy);
- navy and light-grey bands set 20px in from the page edge, with rounded corners;
- ERFOLG seals that lift on hover and open enlarged on click;
- a timeline with navy number dots;
- testimonial cards (white, gold, navy);
- FAQ tiles;
- navy footer with legal links.

Motion is used only on photos, videos and charts and is switched off with
"reduce motion". The page is plain static HTML: no build step, no framework.

```
index.html               page markup
assets/site.css          styles (fonts, colours, layout, responsive)
assets/site.js           header, menu, motion, video/podcast click-to-load, FAQ, phone mockup, contact form
assets/consent.js        cookie banner + Google Tag Manager (only after consent), also used by the legal pages
assets/legal.css         styles of the legal pages
assets/img/              photos and graphics
assets/fonts/            self-hosted Inter (woff2)
```

Serve the folder with any static server, e.g. `npx serve sites/hswg-website`.

## Videos (YouTube)

Every `.video` box with `data-youtube="ID"` shows its cover image and loads the
youtube-nocookie player only after the play button is clicked. YouTube needs a
referrer, so videos play only over http(s), not from a file opened on disk.

- Hero: `z2aJvDymTsI` (Erklärvideo, 1:39)
- Hansea Invest eG: `wj6RIZHIldA` (2:07)
- Testimonial Melanie: `btXzikYNqD8` (cover `assets/img/testimonial-melanie.jpg`)
- Testimonial Jonas: `ZCkPZh4rWq4` (cover `assets/img/testimonial-jonas.jpg`)
- Testimonial Tim: `pe7ltzIOz7A` (cover `assets/img/testimonial-tim.jpg`)

An empty `data-youtube=""` shows "Video folgt"; to fill a slot, set the ID and
add an `<img>` cover inside the box.

## Podcast

The section `#podcast` ("Cashflow statt Cappuccino") links to Spotify and
Instagram. The Spotify player (`data-src` on `.spotify`) loads only after
"Folgen hier anhören" is clicked. The Datenschutz page covers it (section 8).

## Google Tag Manager

`assets/consent.js` loads container `GTM-TH3C3NBH` only after "Akzeptieren"
in the cookie banner.
- The choice is stored for 12 months in the cookie `hswg_consent`.
- Consent Mode starts with everything denied. After consent, only
  `analytics_storage` is granted; advertising storage stays denied.
- The footer link "Cookie-Einstellungen" (`#cookie-einstellungen`) reopens the banner.
- Datenschutz (section 9) and the Cookie-Richtlinie describe this. If the
  container gets advertising tags (Google Ads, Meta), the banner, the consent
  update and both legal texts need a marketing category first.

## Browser cache

After changing CSS or JS, run `python3 scripts/stamp-assets.py`. It adds `?v=<hash>` to
the stylesheet and script links of every page, so browsers load the new file at once.
Run it after `build-legal-pages.py` too, which writes the links without a version.
`.htaccess` tells browsers to re-check the HTML pages on every visit.

## Legal pages

`impressum.html`, `datenschutz.html` and `cookie-richtlinie.html` are generated
by `scripts/build-legal-pages.py` (`python3 scripts/build-legal-pages.py .`).
They name the Hanseatische Wohnungsgenossenschaft eG as provider (details in `EG` at the top of the script). Hosting:
Hostinger (Datenschutz section 4).

## Contact form

The form keeps the site's own design and posts to the HubSpot form
`612d4d58-0b0e-4dac-8a31-ab873e03c340` (portal 19607021) through the HubSpot
Forms API (end of `assets/site.js`). Fields: firstname, lastname, email,
weitere_telefonnummer, plus the form's consent texts.

## Single-file preview

```bash
cd sites/hswg-website && python3 scripts/export-single-file.py ../../hswg-website-vorschau.html
```
