"""Pretends to be an iPhone sending the app to the background, and measures what is still coming out."""
from pathlib import Path
from playwright.sync_api import sync_playwright
url = (Path(__file__).parent.parent / 'dist/index.html').resolve().as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); g = b.new_page(); errs = []
    g.on('pageerror', lambda e: errs.append(str(e)))
    g.add_init_script("navigator.standalone=true; let hid=false; Object.defineProperty(document,'hidden',{get:()=>hid}); window.away=v=>{hid=v;document.dispatchEvent(new Event('visibilitychange'))}")
    g.goto(url); g.wait_for_timeout(600); g.click('#play-tragedy'); g.wait_for_timeout(2500)
    g.evaluate("() => { const e = GlassApp.engine(), a = e.ctx.createAnalyser(); a.fftSize = 512; e.gate.connect(a); window.loud = () => { const d = new Float32Array(512); a.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); }; }"); g.wait_for_timeout(300)
    say = lambda t: print(f"{t}: {g.evaluate('loud()'):.4f} {g.evaluate('GlassApp.engine().ctx.state')} at {g.evaluate('GlassApp.engine().ctx.currentTime'):.2f}s, playing {g.get_attribute('#play-tragedy', 'aria-pressed')}")
    say('playing'); print('50 ms after leaving:', g.evaluate("() => { away(true); return new Promise(r => setTimeout(() => r(loud()), 50)); }")); g.wait_for_timeout(1500); say('away'); g.evaluate('away(false)'); g.wait_for_timeout(900); say('back')
    g.evaluate('away(true)'); g.wait_for_timeout(20); g.evaluate('away(false)'); g.wait_for_timeout(700); say('gone for a blink'); print('errors', errs); b.close()
