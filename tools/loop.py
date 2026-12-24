"""Playing once, looping, switching between the two mid-song, and replaying held notes: heard and seen."""
from pathlib import Path
from playwright.sync_api import sync_playwright
url = (Path(__file__).parent.parent / 'dist/index.html').resolve().as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 393, 'height': 793}, has_touch=True, is_mobile=True, device_scale_factor=2); g = ctx.new_page(); errs = []
    g.on('pageerror', lambda e: errs.append(str(e))); check = lambda what, ok: print('ok  ' if ok else 'FAIL', what)
    g.goto(url); g.wait_for_timeout(500)
    # rendered offline, dry only, loudness of each 50 ms. Four 1-second chords; every note but the bass is held.
    hear = lambda loop, secs, at='null', replay='false': g.evaluate("""async ([loop, secs, at, replay]) => {
      looping = loop; const c = new OfflineAudioContext(1, 44100 * secs, 44100), e = new Engine(c); e.wet.disconnect();
      const s = prepare({ id: 't', beat: 1, glide: .3, vib: [5.5, 28], lead: 2, wet: .3, gain: 1, colors: PIECES[0].colors, replay, steps: [[45,57,64,69],[45,57,64,69],[43,57,64,69],[41,57,64,69]].map(n => ({ d: 1, n })) });
      const x = e.play(s, 0); x.scheduleTo(at === null ? secs : at); if (at !== null) c.suspend(at).then(() => { looping = !looping; x.rearrange(); x.scheduleTo(secs); c.resume(); });
      const d = (await c.startRendering()).getChannelData(0), out = []; for (let i = 0; i + 2205 <= d.length; i += 2205) { let q = 0; for (let k = 0; k < 2205; k++) q += d[i + k] ** 2; out.push(Math.sqrt(q / 2205)); } looping = false; return out; }""", [loop, secs, at if at != 'null' else None, replay == 'true'])
    r = lambda a: ' '.join(f'{x*100:.0f}' for x in a)
    one = hear(False, 9); full = one[30]; check(f'played once, it fades and stays silent: {one[-1]/full:.5f}', max(one[120:]) < full * .02)
    two = hear(True, 9); check(f'looped, there is no gap at the turn: quietest {min(two[10:170])/full:.2f} of full', min(two[10:170]) > full * .45); print('    around the turn', r(two[74:88]))
    on = hear(False, 9, 1.5); check(f'loop switched on mid-song: {min(on[10:170])/full:.2f}', min(on[10:170]) > full * .45)
    off = hear(True, 12, 5.5); check(f'loop switched off in round two: plays on, then ends ({off[130]/full:.2f}, {off[-1]/full:.4f})', off[130] > full * .3 and max(off[200:]) < full * .02)
    held = hear(False, 5); rep = hear(False, 5, replay='true'); print('    held  ', r(held[14:26])); print('    replay', r(rep[14:26])); check('replay takes a breath at the step, holding does not', min(rep[17:22]) < full * .6 and min(held[17:22]) > full * .7)
    # the buttons
    g.evaluate("localStorage['glass-chords-tracks'] = JSON.stringify([{ id: 'my-t', name: 'Short', bpm: 180, steps: [[45,57,64,69],[45,57,64,69],[43,57,64,69]].map(n => ({ d: 1, n })) }])"); g.reload(); g.wait_for_timeout(700); g.screenshot(path='/tmp/l1.png')
    g.evaluate("document.querySelector('#page').scrollTop=99999"); g.wait_for_timeout(400); on = lambda q: g.get_attribute(q, 'aria-pressed') == 'true'
    g.tap('#play-my-t'); g.wait_for_timeout(500); a = on('#play-my-t'); g.wait_for_timeout(2600); check('tile goes back to play by itself', a and not on('#play-my-t')); g.tap('#play-my-t'); g.wait_for_timeout(200); check('one tap plays it again', on('#play-my-t')); g.tap('#play-my-t')
    g.tap('#mine .dots'); g.wait_for_timeout(200); g.tap('#change'); g.wait_for_timeout(500); g.tap('#playdraft'); g.wait_for_timeout(600); a = on('#playdraft'); g.wait_for_timeout(2600); check('editor: button goes back to play, bar back to the start', a and not on('#playdraft') and 'translate(18' in g.get_attribute('#bar2', 'transform'))
    g.tap('#looped'); g.tap('#playdraft'); g.wait_for_timeout(5000); check('editor: loop keeps going', on('#playdraft') and on('#loop')); g.tap('#replay'); g.wait_for_timeout(300); check('replay is a change you can save: ' + g.inner_text('#saved'), g.get_attribute('#replay', 'aria-checked') == 'true' and g.inner_text('#saved') == 'Not saved yet'); g.screenshot(path='/tmp/l2.png')
    g.tap('#looped'); g.wait_for_timeout(4200); check('editor: loop off, song finishes', not on('#playdraft')); g.tap('#looped'); g.tap('#store'); g.wait_for_timeout(300); g.reload(); g.wait_for_timeout(700); check('loop and replay are remembered', on('#loop') and g.evaluate("JSON.parse(localStorage['glass-chords-tracks'])[0].replay") is True)
    g.evaluate("document.querySelector('#page').scrollTop=0"); g.wait_for_timeout(300); g.tap('#play-tragedy'); g.wait_for_timeout(1500); g.screenshot(path='/tmp/l3.png')
    d = b.new_page(viewport={'width': 1200, 'height': 760}); d.goto(url); d.wait_for_timeout(700); d.screenshot(path='/tmp/l4.png'); print('errors', errs); b.close()
