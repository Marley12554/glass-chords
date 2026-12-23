"""Checks scrolling, every tile, offline launch and the updater against a local copy of docs/."""
import http.server, json, shutil, tempfile, threading, functools, re
from pathlib import Path
from playwright.sync_api import sync_playwright
root = Path(__file__).parent.parent
site = Path(tempfile.mkdtemp()) / 'glass-chords'; shutil.copytree(root / 'docs', site)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(site.parent)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/glass-chords/'
def release(name):
    html = (root / 'docs/index.html').read_text(); old = json.loads((root / 'docs/version.json').read_text())['build']
    (site / 'index.html').write_text(html.replace(old, name)); (site / 'version.json').write_text(json.dumps({'build': name}))
BUILD = "[...document.scripts].map(s=>/BUILD = '(.*?)'/.exec(s.textContent)?.[1]).find(Boolean)"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True); g = ctx.new_page(); errs = []
    g.on('pageerror', lambda e: errs.append(str(e)))
    g.goto(url); g.evaluate('navigator.serviceWorker.ready.then(()=>1)'); g.wait_for_timeout(1500)
    print('build', g.evaluate(BUILD), '| scroll range', g.evaluate("[page0=document.querySelector('#page'),page0.scrollHeight-page0.clientHeight][1]"))
    g.mouse.move(200, 650); g.mouse.wheel(0, 260); g.wait_for_timeout(900)
    print('scrolled', g.evaluate("[document.querySelector('#page').scrollTop, document.querySelector('#list').style.transform, document.querySelector('#hold').getBoundingClientRect().top - document.querySelector('#page').getBoundingClientRect().top]"))
    g.screenshot(path='/tmp/scrolled.png')
    g.evaluate("document.querySelector('#page').scrollTop = 0"); g.wait_for_timeout(300)
    seen = []
    g.focus('#play-tragedy')
    for _ in range(11):
        g.keyboard.press('Tab'); g.wait_for_timeout(350)
        seen.append(g.evaluate("(()=>{const r=document.activeElement.getBoundingClientRect(),q=document.querySelector('#page').getBoundingClientRect();return r.top>=q.top-1&&r.bottom<=q.bottom+1})()"))
    print('every tile reachable by keyboard', all(seen), seen.count(True))
    g.evaluate("document.querySelector('#play-acceptance').click()"); g.wait_for_timeout(800)
    off = g.evaluate('''async()=>{document.documentElement.style.setProperty('--sat','59px');await new Promise(r=>setTimeout(r,700));
      const y=document.querySelector('#stage').getBoundingClientRect().top;return y}'''); g.screenshot(path='/tmp/shifted.png'); print('status bar appears late, stage text at', off)
    print('plays', g.inner_text('#title'), errs)
    release('while-playing'); g.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); g.wait_for_timeout(1500)
    print('while playing:', g.inner_text('#update'), '| still playing', g.inner_text('#title')); g.close()
    release('second'); g = ctx.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(url); g.wait_for_timeout(2500)
    print('fresh launch is now', g.evaluate(BUILD), '|', g.locator('#update').all_inner_texts())
    (site / 'version.json').write_text('{"build":"stale-cdn"}'); g.reload(); g.wait_for_timeout(1500); print('stale server, stays on', g.evaluate(BUILD))
    ctx.set_offline(True); g.reload(); g.wait_for_timeout(1500); print('offline', g.inner_text('#title'), g.evaluate(BUILD)); print('errors', errs); b.close()
