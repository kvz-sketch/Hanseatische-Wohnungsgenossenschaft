"""Writes one self-contained HTML file of the landing page (stylesheet, scripts, images and fonts inlined).
Usage: python3 scripts/export-single-file.py OUT.html   (run from sites/hswg-website)"""
import base64, mimetypes, re, sys
MIME = {'.woff2': 'font/woff2', '.svg': 'image/svg+xml'}
cache = {}
def data_uri(path):
    if path not in cache:
        ext = path[path.rfind('.'):]
        mime = MIME.get(ext) or mimetypes.guess_type(path)[0] or 'application/octet-stream'
        cache[path] = 'data:%s;base64,%s' % (mime, base64.b64encode(open(path, 'rb').read()).decode())
    return cache[path]

def css(path):
    s = open(path, encoding='utf-8').read()
    return re.sub(r'url\((fonts/[^)]+)\)', lambda m: 'url(%s)' % data_uri('assets/' + m.group(1)), s)

def js(path):
    return open(path, encoding='utf-8').read().replace('</script', '<\\/script')

t = open('index.html', encoding='utf-8').read()
t = re.sub(r'<link rel="preload"[^>]*>\n?', '', t)
t = re.sub(r'<link rel="stylesheet" href="(assets/[^"?]+\.css)(?:\?v=[0-9a-f]+)?">', lambda m: '<style>\n%s\n</style>' % css(m.group(1)), t)
t = re.sub(r'<script src="(assets/[^"?]+\.js)(?:\?v=[0-9a-f]+)?"( defer)?></script>',
           lambda m: '<script>\n%s\n</script>' % (js(m.group(1)) if not m.group(2) else
                     "document.addEventListener('DOMContentLoaded',function(){\n%s\n});" % js(m.group(1))), t)
t = re.sub(r'assets/[A-Za-z0-9_./-]+\.(?:png|jpg|svg|woff2)', lambda m: data_uri(m.group(0)), t)
open(sys.argv[1], 'w', encoding='utf-8').write(t)
print(sys.argv[1], len(t) // 1024, 'KB')
