"""Playing once, looping, switching between the two mid-song, and replaying held notes: heard and seen."""
from pathlib import Path
from playwright.sync_api import sync_playwright
url = 'http://localhost:8123/' # python3 -m http.server 8123 in dist/
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 393, 'height': 793}, has_touch=True, is_mobile=True, device_scale_factor=2); g = ctx.new_page(); errs = []
    g.on('pageerror', lambda e: errs.append(str(e))); check = lambda what, ok: print('ok  ' if ok else 'FAIL', what)
    g.goto(url); g.wait_for_timeout(500)
    # the buttons
    g.evaluate("localStorage['glass-chords-tracks'] = JSON.stringify([{ id: 'my-t', name: 'Short', bpm: 180, steps: [[45,57,64,69],[45,57,64,69],[43,57,64,69]].map(n => ({ d: 1, n })) }])"); g.reload(); g.wait_for_timeout(700); g.screenshot(path='/tmp/l1.png')
    g.evaluate("document.querySelector('#page').scrollTop=99999"); g.wait_for_timeout(400); on = lambda q: g.get_attribute(q, 'aria-pressed') == 'true'
    g.tap('#play-my-t'); g.wait_for_timeout(500); a = on('#play-my-t'); g.wait_for_timeout(2600); check('tile goes back to play by itself', a and not on('#play-my-t')); g.tap('#play-my-t'); g.wait_for_timeout(200); check('one tap plays it again', on('#play-my-t')); g.tap('#play-my-t')
    g.tap('#mine .dots'); g.wait_for_timeout(200); g.tap('#change'); g.wait_for_timeout(500); g.tap('#playdraft'); g.wait_for_timeout(600); a = on('#playdraft'); g.wait_for_timeout(2600); check('editor: button goes back to play, bar back to the start', a and not on('#playdraft') and 'translate(18' in g.get_attribute('#bar2', 'transform'))
    mode = lambda m, q='#looped': (g.tap(q), g.wait_for_timeout(150), g.tap(f'[data-loop="{m}"]'), g.wait_for_timeout(150)); is_on = lambda: g.get_attribute('#loop', 'data-mode')
    mode(1); g.tap('#playdraft'); g.wait_for_timeout(5000); check('editor: loop keeps going', on('#playdraft') and is_on() == '1');
    g.tap('#looped'); g.wait_for_timeout(200); g.screenshot(path='/tmp/m1.png'); g.tap('[data-loop="2"]'); g.wait_for_timeout(4000); check('editor: switched to seamless mid-song, keeps going', on('#playdraft') and is_on() == '2'); g.screenshot(path='/tmp/m2.png'); mode(1); g.tap('#replay'); g.wait_for_timeout(300); check('replay is a change you can save: ' + g.inner_text('#saved'), g.get_attribute('#replay', 'aria-checked') == 'true' and g.inner_text('#saved') == 'Not saved yet'); g.screenshot(path='/tmp/l2.png')
    mode(0); g.wait_for_timeout(4800); check('editor: loop off, song finishes', not on('#playdraft')); mode(2); g.tap('#store'); g.wait_for_timeout(300); g.reload(); g.wait_for_timeout(700); check('loop and replay are remembered', g.get_attribute('#loop', 'data-mode') == '2' and g.evaluate("JSON.parse(localStorage['glass-chords-tracks'])[0].replay") is True)
    g.evaluate("document.querySelector('#page').scrollTop=0"); g.wait_for_timeout(300); g.tap('#play-tragedy'); g.wait_for_timeout(1500); g.screenshot(path='/tmp/l3.png')
    # the player bar and the sounds
    g.tap('#play-tragedy'); g.wait_for_timeout(300); check('player bar follows: stopped', not on('#deckplay')); g.tap('#deckplay'); g.wait_for_timeout(1800); check('and starts', on('#deckplay') and on('#play-tragedy'))
    g.tap('#restart'); g.wait_for_timeout(500); check('restart keeps playing', on('#deckplay') and on('#play-tragedy')); g.tap('#sound'); g.wait_for_timeout(300); g.screenshot(path='/tmp/l5.png'); g.tap('[data-sound=strings]'); g.wait_for_timeout(1500); check('sound changed mid-song: ' + g.inner_text('#sound'), g.inner_text('#sound').strip() == 'String section' and on('#play-tragedy') and not errs)
    g.evaluate("()=>{const d=document.querySelector('#drama');d.value=70;d.dispatchEvent(new Event('input'));d.dispatchEvent(new Event('change'))}"); g.wait_for_timeout(1500); check('drama sticks', g.evaluate("JSON.parse(localStorage['glass-chords-sounds']).tragedy.join()") == 'strings,0.7'); g.screenshot(path='/tmp/l6.png'); g.mouse.click(200, 5)
    for pid in g.evaluate('PIECES.map(p=>p.id)'): g.evaluate(f"document.querySelector('#play-{pid}').click()"); g.wait_for_timeout(700)
    check('every track plays one after another', not errs); g.evaluate("GlassApp.halt(.1)")
    g.evaluate("document.querySelector('#page').scrollTop=99999"); g.wait_for_timeout(400); g.tap('#mine .dots'); g.wait_for_timeout(200); g.tap('#change'); g.wait_for_timeout(500); g.tap('#voice'); g.wait_for_timeout(300); g.tap('[data-sound=harp]'); g.wait_for_timeout(900); g.screenshot(path='/tmp/l7.png'); g.touchscreen.tap(200, 20); g.wait_for_timeout(200)
    if not g.evaluate("document.querySelector('#sounds').hidden"): print('panel still open')
    g.tap('#playdraft'); g.wait_for_timeout(900); check('editor plays it on harp', on('#playdraft')); g.tap('#store'); g.wait_for_timeout(300); check('saved with its sound', g.evaluate("JSON.parse(localStorage['glass-chords-tracks'])[0].sound") == 'harp')
    d = b.new_page(viewport={'width': 1200, 'height': 760}); d.goto(url); d.wait_for_timeout(900); d.screenshot(path='/tmp/l4.png'); print('errors', errs); b.close()
