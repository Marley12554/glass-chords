"""What each frame costs. GPU passes are timed on a software renderer, so only compare the numbers with each other. Needs dist/ on :8123."""
import sys, json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    c = b.new_context(viewport={'width': 393, 'height': 852}, has_touch=True, is_mobile=True, device_scale_factor=3); g = c.new_page(); g.goto('http://localhost:8123/')
    g.wait_for_timeout(500); x = c.new_cdp_session(g); x.send('Performance.enable')
    def run(name, secs=4):
        m = lambda: {k['name']: k['value'] for k in x.send('Performance.getMetrics')['metrics']}
        a = m(); n0 = g.evaluate("window.__n||(window.__n=0,(function f(){__n++;requestAnimationFrame(f)})()),__n"); g.wait_for_timeout(secs * 1000); n = g.evaluate('__n') - n0; z = m(); f = lambda k: (z[k] - a[k]) * 1000 / max(1, n)
        print(f"{name:26s} {n / secs:5.1f} fps here   per frame: script {f('ScriptDuration'):.2f} ms, layout {f('LayoutDuration'):.2f}, style {f('RecalcStyleDuration'):.2f}, layouts {(z['LayoutCount'] - a['LayoutCount']) / max(1, n):.1f}", flush=True)
    run('main, idle'); g.evaluate("document.querySelector('#play-tragedy').click()"); g.wait_for_timeout(1500); run('main, playing')
    g.evaluate("GlassApp.halt(.1)"); g.evaluate("document.querySelector('#play-dune').click()"); g.wait_for_timeout(1500); run('dune, playing'); g.evaluate("GlassApp.halt(.1)")
    g.evaluate("document.querySelector('#newtrack').click()"); g.wait_for_timeout(700); run('editor, still'); g.evaluate("document.querySelector('#playdraft').click()"); g.wait_for_timeout(900); run('editor, playing'); b.close()
