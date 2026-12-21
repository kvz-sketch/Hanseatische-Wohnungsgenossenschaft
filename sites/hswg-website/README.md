# HSWG Website-Test (Hanseatische Wohnungsgenossenschaft eG)

Landing page in navy and gold (German copy, FAQ, contact section), unpacked
from the self-contained bundle `HSWG Website-Test` (a single 3 MB HTML file
that unpacked itself in the browser) into plain files that can be edited.

```
index.html              page markup, styles and scripts
assets/img/             photos and graphics (were inlined as base64)
assets/fonts/           self-hosted web fonts (woff2)
assets/js/runtime-*.js  page runtime that renders the layout
assets/vendor/          React 18.3.1 (loaded by the runtime via window.__resources)
```

Open `index.html` directly in a browser or serve the folder with any static
server, e.g.:

```bash
npx serve sites/hswg-website
```

Grey boxes mark photos, videos, award logos and charts still to be filled in.

## Videos

Both explainer videos are YouTube videos (`data-youtube` on the `.hs-video`
wrapper). The page shows the cover image first and loads the
youtube-nocookie player only after the play button is clicked. YouTube needs
a referrer, so the videos play only when the page is served over http(s),
not when `index.html` is opened from disk.

- Hero: `z2aJvDymTsI` (Erklärvideo, 1:39)
- Hansea Invest eG section: `wj6RIZHIldA` (2:07)

## Legal pages

`impressum.html`, `datenschutz.html` and `cookie-richtlinie.html` (styles in
`assets/legal.css`) are linked from the footer. They name the Gerlach
Verwaltungs- und Beteiligungsges.mbH as provider, based on the gerlachgroup.de
pages and updated to the DDG. Highlighted boxes on the Datenschutz page mark
facts still to be filled in: the hosting provider and the system the contact
form sends to.

## Testimonials

Data is in the `cases` list in `index.html` (search for `cases: [`). Set `yt`
to a YouTube ID and `poster` to a cover image to replace the "Video folgt"
slot.
