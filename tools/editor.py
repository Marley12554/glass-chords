"""Uses the editor the way a person would, with real touch gestures."""
from pathlib import Path
from playwright.sync_api import sync_playwright
url = (Path(__file__).parent.parent / 'dist/index.html').resolve().as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 393, 'height': 793}, has_touch=True, is_mobile=True, device_scale_factor=2); g = ctx.new_page(); errs = []
    g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    g.goto(url); g.wait_for_timeout(700); T = lambda s: g.inner_text(s).replace('\n', ' ')
    g.tap('#play-tragedy'); g.wait_for_timeout(700); print('edit button on the player:', g.locator('#stage button').count())
    mine = "document.querySelector('#mine .dots:not(.x)')"
    g.tap('.dots[data-id=tragedy]'); g.wait_for_timeout(300); items = lambda: g.evaluate("[...document.querySelectorAll('#menu button')].filter(b=>!b.hidden).map(b=>b.textContent).join()"); print('prebuilt menu:', items()); g.screenshot(path='/tmp/e6.png')
    g.tap('#dupetrack'); g.wait_for_timeout(1300); g.tap('#mine .dots'); g.wait_for_timeout(300); print('own menu:', items()); g.screenshot(path='/tmp/e7.png'); g.tap('#change'); g.wait_for_timeout(900); g.screenshot(path='/tmp/e1.png')
    cdp = ctx.new_cdp_session(g); shift = lambda s: g.evaluate(f"+/translate\\(([-\\d.]+)/.exec(document.querySelector('{s}').getAttribute('transform'))[1]")
    notes = lambda: g.evaluate("[...document.querySelectorAll('.dot')].map(d=>d.getAttribute('cy')).join()"); box = g.locator('#rollart').bounding_box()
    def drag(x, y, dx, dy, hold=0, end=True, n=12):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
        for i in range(1, n + 1): cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x + dx * i / n, 'y': y + dy * i / n}]}); g.wait_for_timeout(16)
        g.wait_for_timeout(hold)
        if end: cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); g.wait_for_timeout(700)
    dot = lambda i, v: g.evaluate(f"(()=>{{const c=document.querySelector('.dot[data-i=\"{i}\"][data-v=\"{v}\"]').getBoundingClientRect();return [c.x+c.width/2,c.y+c.height/2]}})()")
    def check(what, ok): print('ok  ' if ok else 'FAIL', what)
    before = notes(); x, y = dot(0, 2); ex, ey = x + 40, y + 34
    drag(ex, ey, 0, -90); check('dragging up from empty space moves nothing', notes() == before)
    drag(300, y + 30, -160, 12); check(f'swiping empty space scrolls ({shift("#cam"):.0f}px, with glide)', notes() == before and shift('#cam') < -130)
    g.tap('#rewind'); g.wait_for_timeout(250); g.tap('#playdraft'); g.wait_for_timeout(700); x, y = dot(1, 3); drag(x, y, -120, 8); check('swiping sideways from on top of a note scrolls, not drags', notes() == before and shift('#cam') < -60)
    g.tap('#rewind'); g.wait_for_timeout(250); g.tap('#playdraft'); g.wait_for_timeout(700); x, y = dot(1, 3); drag(x, y, 2, -40); check('dragging a note up moves it: ' + T('#whatnote') + ', ' + T('#bigchord'), notes() != before); g.screenshot(path='/tmp/e2.png')
    a = shift('#bar2'); drag(box['x'] + a + shift('#cam'), box['y'] + 10, 120, 0); check(f'bar drags along the ruler while stopped ({a:.0f} to {shift("#bar2"):.0f})', shift('#bar2') > a + 90)
    g.tap('#rewind'); g.wait_for_timeout(500); g.wait_for_timeout(5500); cams = []
    for _ in range(24): cams.append(shift('#cam')); g.wait_for_timeout(50)
    steps = [cams[i] - cams[i + 1] for i in range(23)]; check(f'autoscroll is continuous (each 50 ms moves {min(steps):.1f} to {max(steps):.1f}px)', min(steps) > 0 and max(steps) < 8); g.screenshot(path='/tmp/e3.png')
    s0 = shift('#bar2'); drag(box['x'] + s0 + shift('#cam'), box['y'] + box['height'] - 12, -90, 0); s1 = shift('#bar2'); g.wait_for_timeout(500); check(f'bar can be pulled back mid-song and it carries on ({s0:.0f} to {s1:.0f} to {shift("#bar2"):.0f})', s1 < s0 - 25 and shift('#bar2') > s1 and g.get_attribute('#playdraft', 'aria-pressed') == 'true')
    g.tap('#playdraft'); g.tap('#split'); g.tap('#split'); check('split twice: ' + T('#beats'), T('#beats').startswith('1')); g.tap('#again'); check('replay measure turns on', g.get_attribute('#again', 'aria-pressed') == 'true'); g.wait_for_timeout(400); g.screenshot(path='/tmp/e4.png')
    g.tap('#mute'); check('silence: ' + T('#whatnote'), 'off' in T('#whatnote')); g.tap('#undo'); check('undo: ' + T('#whatnote'), 'off' not in T('#whatnote'))
    tiles = lambda: g.locator('.tiles li').count(); hid = lambda q: g.evaluate(f"document.querySelector('{q}').hidden"); wait = lambda n=350: g.wait_for_timeout(n)
    def pick(item): g.evaluate("document.querySelector('#page').scrollTop=99999"); wait(500); g.evaluate("document.querySelector('#mine .dots').click()"); wait(150); g.tap('#' + item); wait()
    is_open = lambda: g.evaluate("document.querySelector('#ask').open"); name = lambda: g.evaluate("document.querySelector('#mine b').textContent")
    g.tap('#cancel'); wait(); check('cancel after changes asks first', is_open()); g.tap('#no'); wait(); g.reload(); wait(900); check('closing the app mid-edit loses nothing', not hid('#editor') and T('#saved') == 'Not saved yet')
    g.tap('#cancel'); wait(); g.tap('#yes'); wait(); check('discard', hid('#editor') and tiles() == 14)
    pick('change'); g.tap('#cancel'); wait(); check('cancel with no changes just closes', hid('#editor') and not is_open())
    pick('change'); g.tap('#store'); wait(); check('save with no changes adds nothing', hid('#editor') and tiles() == 14)
    pick('change'); g.tap('#up'); g.fill('#trackname', 'Mine <b>x</b>'); g.press('#trackname', 'Enter'); g.tap('#store'); wait(); check('save changes that track', name() == 'Mine <b>x</b>' and tiles() == 14); g.reload(); wait(900); check('still there after a reload', name() == 'Mine <b>x</b>' and tiles() == 14)
    pick('dupetrack'); wait(900); check('duplicate of my own', tiles() == 15); pick('scrap'); g.tap('#yes'); wait(); check('deleted', tiles() == 14)
    g.evaluate("""() => { const t = JSON.parse(localStorage['glass-chords-tracks']); t[0].id = 'grief'; t[0].name = 'Grief'; localStorage['glass-chords-tracks'] = JSON.stringify(t); }"""); g.reload(); wait(900); check('an edited prebuilt track becomes your own', name() == 'My Grief' and tiles() == 14 and g.evaluate("document.querySelector('#play-grief b').textContent") == 'Grief')
    g.evaluate("document.querySelector('#newtrack').click()"); wait(); g.tap('#cancel'); wait(); check('untouched new track leaves nothing', hid('#editor') and tiles() == 14)
    seq = [[47,57,65,74],[47,55,65,74],[47,61,65,74],[50,61,65,74]]
    out = g.evaluate("q => { const st = q.map(n => ({ d: 4, n })), t = trackNames(st); return st.map(s => { const c = nameChord(s.n, t); return c.name + ' [' + c.names.join(' ') + ']'; }); }", seq); print(out)
    check('a held B stays B, and C sharp keeps one name', all('[B ' in x for x in out[:3]) and 'C♯' in out[2] and 'C♯' in out[3])
    g.evaluate("q => localStorage['glass-chords-tracks'] = JSON.stringify([{ id: 'my-t', name: 'My track', bpm: 66, steps: q.map(n => ({ d: 4, n })) }])", seq); g.reload(); wait(700); pick('change'); g.touchscreen.tap(box['x'] + 330, box['y'] + 60); wait(500); g.screenshot(path='/tmp/s5.png')
    # Replay measure works anywhere after the first step; there, it says why
    g.evaluate("localStorage['glass-chords-tracks'] = JSON.stringify([{ id: 'my-t', name: 'My track', bpm: 66, steps: [[45,57,64,69],[45,57,64,76],[43,57,64,72]].map(n => ({ d: 4, n })) }])"); g.reload(); wait(700); pick('change')
    pressed = lambda: g.get_attribute('#again', 'aria-pressed') == 'true'
    check('replay measure is never grey', not g.locator('#again').is_disabled()); g.tap('#again'); wait(150); check('first step explains: ' + T('.tell'), not pressed() and 'fresh' in T('.tell'))
    x, y = dot(1, 3); g.touchscreen.tap(x, y); wait(); g.tap('#again'); wait(150); check('replays the whole measure', pressed() and g.evaluate("JSON.parse(localStorage['glass-chords-draft']).draft.steps[1].again.join()") == 'true,true,true,true');
    print('too wide:', g.evaluate("[...document.querySelectorAll('#editor button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.id)")); g.screenshot(path='/tmp/r1.png'); g.tap('#store'); wait()
    g.evaluate("document.querySelector('#page').scrollTop=99999"); wait(500); g.tap('#mine .dots'); wait(); print('menu:', items()); g.screenshot(path='/tmp/r2.png'); g.tap('#rename'); wait(); g.screenshot(path='/tmp/r3.png'); g.fill('#newname', 'Sandstorm'); g.tap('#yes'); wait(); check('renamed', name() == 'Sandstorm' and not is_open())
    pick('rename'); g.fill('#newname', '  '); g.tap('#yes'); wait(); check('an empty name changes nothing', name() == 'Sandstorm'); g.reload(); wait(800); check('new name survives a reload', name() == 'Sandstorm')
    pick('change'); g.tap('#pencil'); wait(150); check('pencil in the editor goes to the name', g.evaluate("document.activeElement.id") == 'trackname')
    print('errors', errs); b.close()
