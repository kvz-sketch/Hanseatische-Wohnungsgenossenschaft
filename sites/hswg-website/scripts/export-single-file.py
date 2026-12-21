"""Writes one self-contained HTML file of the landing page (all images, fonts and scripts inlined).
Usage: python3 scripts/export-single-file.py OUT.html   (run from sites/hswg-website)"""
import base64, mimetypes, re, sys
MIME = {'.woff2': 'font/woff2', '.js': 'text/javascript', '.svg': 'image/svg+xml'}
cache = {}
def data_uri(path):
    if path not in cache:
        ext = path[path.rfind('.'):]
        mime = MIME.get(ext) or mimetypes.guess_type(path)[0] or 'application/octet-stream'
        cache[path] = 'data:%s;base64,%s' % (mime, base64.b64encode(open(path, 'rb').read()).decode())
    return cache[path]
t = open('index.html', encoding='utf-8').read()
t = re.sub(r'assets/[A-Za-z0-9_./-]+\.(?:png|jpg|svg|woff2|js)', lambda m: data_uri(m.group(0)), t)
open(sys.argv[1], 'w', encoding='utf-8').write(t)
print(sys.argv[1], len(t) // 1024, 'KB')
