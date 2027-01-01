"""Builds the web app into docs/ (served by GitHub Pages) and a plain single page into dist/."""
import hashlib, json, re, shutil
from pathlib import Path

root = Path(__file__).parent
src, docs, dist = root / 'src', root / 'docs', root / 'dist'
docs.mkdir(exist_ok=True); dist.mkdir(exist_ok=True)
read = lambda name: (src / name).read_text().strip()

page = read('page.html')
for mark, name in [('CHORDS', 'chords.js'), ('ENGINE', 'engine.js'), ('LEGACY', 'legacy.js'), ('SKIES', 'skies.js'), ('VIEW', 'view.js'), ('EDITOR', 'editor.js')]:
    page = page.replace(f'/*{mark}*/', read(name))
# Recordings carry a hash in their name, so a phone can keep each one for good.
zones = {}
for d in (docs, dist): (d / 'sounds').mkdir(exist_ok=True)
for name, rows in json.loads(read('sounds/table.json')).items():
    data = (src / f'sounds/{name}.mp3').read_bytes(); file = f'sounds/{name}.{hashlib.sha256(data).hexdigest()[:8]}.mp3'
    zones[name] = {'file': file, 'zones': rows}
    for d in (docs, dist):
        for old in (d / 'sounds').glob(f'{name}.*.mp3'):
            if old.name != Path(file).name: old.unlink()
        (d / file).write_bytes(data)
page = page.replace('/*ZONES*/{}/**/', json.dumps(zones, separators=(',', ':')))
(dist / 'index.html').write_text(page)

app = re.sub(r'<meta name="claude:search"[^>]*>\n', '', page)
app = app.replace('initial-scale=1">', '''initial-scale=1, viewport-fit=cover">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="theme-color" content="#050a24">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Glass Chords">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">''')
# The updater runs before the app, so even a broken build can still be replaced by the next one.
app = app.replace('<canvas id="gl"', f'<script>\n{read("update.js")}\n</script>\n<canvas id="gl"', 1)
build = hashlib.sha256(app.encode()).hexdigest()[:12]
(docs / 'index.html').write_text(app.replace('__BUILD__', build))
(docs / 'version.json').write_text(json.dumps({'build': build}) + '\n')
for name in ['sw.js', 'manifest.webmanifest']: shutil.copy(src / name, docs / name)
(docs / '.nojekyll').touch()
print('build', build)
