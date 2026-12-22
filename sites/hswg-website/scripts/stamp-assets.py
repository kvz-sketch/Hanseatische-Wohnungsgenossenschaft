"""Adds ?v=<content hash> to the stylesheet and script links of every page, so browsers
fetch a changed file at once instead of using a cached copy.
Usage: python3 scripts/stamp-assets.py   (run from sites/hswg-website, after build-legal-pages.py)"""
import glob, hashlib, re
def stamp(m):
    path = m.group(2)
    v = hashlib.md5(open(path, 'rb').read()).hexdigest()[:8]
    return '%s="%s?v=%s"' % (m.group(1), path, v)
for page in sorted(glob.glob('*.html')):
    s = open(page, encoding='utf-8').read()
    t = re.sub(r'(href|src)="(assets/[^"?]+\.(?:css|js))(?:\?v=[0-9a-f]+)?"', stamp, s)
    if t != s:
        open(page, 'w', encoding='utf-8').write(t)
    print(page, re.findall(r'assets/[^"]+\.(?:css|js)\?v=[0-9a-f]+', t))
