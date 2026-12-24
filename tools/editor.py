"""Uses the editor the way a person would: opens a copy, drags a singer, adds, splits, plays, undoes, reloads, deletes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
url = (Path(__file__).parent.parent / 'dist/index.html').resolve().as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 393, 'height': 793}, has_touch=True, is_mobile=True, device_scale_factor=2); g = ctx.new_page(); errs = []
    g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    g.goto(url); g.wait_for_timeout(800); T = lambda s: g.inner_text(s)
    g.tap('#play-tragedy'); g.wait_for_timeout(1200); print('button says', T('#edit')); g.screenshot(path='/tmp/e0.png'); g.tap('#edit'); g.wait_for_timeout(600)
    print('opened', g.input_value('#trackname'), '|', T('#bigchord'), '|', T('#words'), '|', T('#rub')); g.screenshot(path='/tmp/e1.png')
    cdp = ctx.new_cdp_session(g)
    def drag(x, y, dy, dx=0):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
        for i in range(1, 11): cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x + dx * i / 10, 'y': y + dy * i / 10}]}); g.wait_for_timeout(25)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); g.wait_for_timeout(250)
    dot = lambda col, v: g.evaluate(f"(()=>{{const c=[...document.querySelectorAll('#rollart circle')].filter(c=>c.getAttribute('r')==='13.5')[{col}*4+{v}].getBoundingClientRect();return [c.x+c.width/2,c.y+c.height/2]}})()")
    x, y = dot(1, 3); drag(x, y, -30); print('dragged white up on chord 2:', T('#who'), T('#whatnote'), '|', T('#bigchord'), '|', T('#rub')); g.screenshot(path='/tmp/e2.png')
    drag(300, 420, 4, -200); print('sideways swipe scrolls to', g.evaluate("document.querySelector('#roll').scrollLeft"), 'notes unchanged', T('#bigchord'))
    g.evaluate("document.querySelector('#roll').scrollLeft=0"); g.tap('#split'); g.tap('#split'); g.tap('#again'); print('split twice, beats', T('#beats'), '| sing again on', g.get_attribute('#again', 'aria-pressed'))
    g.tap('#mute'); print('silenced', T('#whatnote'), T('#bigchord')); g.tap('#undo'); print('undo', T('#whatnote'))
    g.tap('#playdraft'); g.wait_for_timeout(2500); g.screenshot(path='/tmp/e3.png'); print('playing', g.get_attribute('#playdraft', 'aria-pressed'), 'moving line at', g.get_attribute('#ph', 'transform')); g.tap('#up'); g.wait_for_timeout(400); print('edit while playing keeps going', g.get_attribute('#playdraft', 'aria-pressed')); g.tap('#playdraft')
    g.fill('#trackname', 'Mine <b>x</b>'); g.press('#trackname', 'Enter'); g.tap('#done'); g.wait_for_timeout(500); g.evaluate("document.querySelector('#page').scrollTop=9999"); g.wait_for_timeout(700); g.screenshot(path='/tmp/e4.png')
    print('tile', g.evaluate("[...document.querySelectorAll('#tiles b')].slice(-2).map(x=>x.textContent)")); g.reload(); g.wait_for_timeout(900); print('after reload', g.evaluate("[...document.querySelectorAll('#tiles b')].slice(-2).map(x=>x.textContent)"))
    g.evaluate("document.querySelector('[id^=play-my-]').click()"); g.wait_for_timeout(1200); print('plays', T('#title')); g.evaluate("document.querySelector('#edit').click()"); g.wait_for_timeout(300); g.tap('#scrap'); g.tap('#scrap'); g.wait_for_timeout(300); print('deleted, tiles left', g.locator('#tiles li').count())
    g.evaluate("document.querySelector('#newtrack').click()"); g.wait_for_timeout(300); print('new track', T('#bigchord'), g.input_value('#trackname')); print('errors', errs); b.close()
