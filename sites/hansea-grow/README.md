# Hansea Grow — website

Rebuild of www.hanseagrow.de (previously Wix) as a plain static site: no
framework and no build step, so it runs on any PHP web host. Content, images,
links and documents were taken over from the Wix site (December 2026).

| URL                  | File                                   |
| -------------------- | -------------------------------------- |
| `/`                  | `index.html`                           |
| `/mitgliederportal/` | `mitgliederportal/index.html` (downloads) |
| `/impressum/`        | `impressum/index.html`                 |
| `/datenschutz/`      | `datenschutz/index.html`               |
| form POST            | `kontakt.php` → emails `info@hanseagrow.de` |

- Styles: `assets/css/site.css`; script (menu, header, reveal, form status): `assets/js/site.js`.
- Inter is self-hosted (`assets/fonts`), so no request goes to Google.
- Documents from the old members' portal are in `assets/docs/`; the membership
  application links to the DocuSign PowerForm.
- Subpages share the homepage header and footer. Edit the body in `_pages/` (or
  the header/footer in `index.html`), then run `python3 sites/hansea-grow/_build.py`.
- `kontakt.php` uses PHP `mail()` with sender `website@hanseagrow.de`; the host
  must be allowed to send for that address (SPF), otherwise change `FROM`.

Preview: `cd sites/hansea-grow && php -S 127.0.0.1:8099`.

Deploy: upload the folder's contents (without `_pages/`, `_build.py`,
`README.md`) to the web root. Staging: hanseagrow.gerlach-group.de (Hostinger,
next to an unused WordPress install; `.htaccess` starts with
`DirectoryIndex index.html index.php` so the static homepage wins, plus
`no-cache` for HTML so updates show at once; WordPress's own block caches
everything else for a week or more, so bump the `?v=` on CSS/JS links when
changing them).
