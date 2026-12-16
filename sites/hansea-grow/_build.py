#!/usr/bin/env python3
"""Builds the Hansea Grow subpages (impressum/, datenschutz/, mitgliederportal/).

Header and footer come from index.html, so they stay identical on every page;
the page bodies live in _pages/*.html (first two lines: title and description
comments). Run after changing index.html's header/footer or a page body:

    python3 sites/hansea-grow/_build.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
index = (ROOT / "index.html").read_text(encoding="utf-8")

head = index[: index.index("<title>")]
header = index[index.index('<a class="skip"') : index.index("<main")]
footer = index[index.index('<footer class="site-footer">') : index.index("</footer>") + len("</footer>")]


def relink(html: str) -> str:
    """Rewrite links from the site root to one folder deeper."""
    html = re.sub(r'(href|src)="#(?!inhalt")', r'\1="../#', html)
    html = re.sub(r'(href|src)="\./"', r'\1="../"', html)
    html = re.sub(r'(href|src)="(assets/|impressum/|datenschutz/|mitgliederportal/)', r'\1="../\2', html)
    return html


def build(slug: str) -> None:
    body = (ROOT / "_pages" / f"{slug}.html").read_text(encoding="utf-8")
    title = re.search(r"<!-- title: (.+?) -->", body).group(1)
    desc = re.search(r"<!-- description: (.+?) -->", body).group(1)
    body = re.sub(r"<!-- (title|description): .+? -->\n", "", body)
    page_head = relink(head).replace('<html lang="de">', '<html lang="de">')
    nav = relink(header).replace(f'href="../{slug}/"', f'href="../{slug}/" aria-current="page"')
    out = (
        page_head
        + f"<title>{title}</title>\n"
        + f'  <meta name="description" content="{desc}">\n'
        + f'  <link rel="canonical" href="https://www.hanseagrow.de/{slug}/">\n'
        + '  <meta name="theme-color" content="#141a45">\n'
        + '  <link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">\n'
        + '  <link rel="preload" href="../assets/fonts/inter-latin-wght.woff2" as="font" type="font/woff2" crossorigin>\n'
        + '  <link rel="stylesheet" href="../assets/css/site.css?v=11">\n'
        + '  <script defer src="../assets/js/site.js?v=11"></script>\n'
        + "</head>\n<body>\n"
        + nav
        + '<main id="inhalt">\n'
        + body
        + "</main>\n\n"
        + relink(footer)
        + "\n</body>\n</html>\n"
    )
    target = ROOT / slug / "index.html"
    target.parent.mkdir(exist_ok=True)
    target.write_text(out, encoding="utf-8")
    print("wrote", target.relative_to(ROOT))


for page in ("impressum", "datenschutz", "mitgliederportal"):
    build(page)
