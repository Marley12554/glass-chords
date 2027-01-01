"""The Legacy tab: playing, looping, other sounds, copies in the editor. Needs: python3 -m http.server 8123 in dist/."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']); errs=[]
    c=b.new_context(viewport={'width':393,'height':852},has_touch=True,is_mobile=True,device_scale_factor=1); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:m.type=='error' and errs.append(m.text)); g.goto('http://localhost:8123/'); wait=g.wait_for_timeout; wait(700); ok=lambda w,t:print('ok  ' if t else 'FAIL',w,flush=True)
    js=lambda s:g.evaluate(s); click=lambda s:js(f"document.querySelector({s!r}).click()"); sound=lambda:g.inner_text('#sound span'); on=lambda i:g.get_attribute('#play-'+i,'aria-pressed')=='true'; title=lambda:g.inner_text('#title')
    ok('opens on Tracks',js("document.querySelector('#legacy').hidden") and g.locator('#tiles li').count()==13)
    click('#tabold'); wait(300); ok('24 legacy tiles, Yearning first',js("[...document.querySelectorAll('#legacy li b')].length")==24 and js("document.querySelector('#legacy li b').textContent")=='Yearning')
    ok('tracks hidden',not g.is_visible('#tiles') and not g.is_visible('#studio'))
    click('#play-v2-yearning'); wait(2500); ok('violin plays as first written',on('v2-yearning') and sound()=='Original' and bool(g.inner_text('#chord')))
    click('#tabnow'); wait(300); ok('keeps playing on the other tab',title()=='Yearning'); click('#tabold'); wait(200)
    for m in (2,1,0): click('#loop'); click(f'#loopmenu [data-loop="{m}"]'); wait(900); ok(f'loop {m} mid-song',on('v2-yearning'))
    for i in ('v1-celestial','v2-celestial','v2-serene','v2-charming','v1-hopeful','v1-yearning'): click('#play-'+i); wait(1700); ok(i+' plays '+g.inner_text('#chord'),on(i) and bool(g.inner_text('#chord')))
    tags=js("[...document.querySelectorAll('#names span')].filter(s=>+s.style.opacity).length"); ok(f'five singers named: {tags}',tags==5)
    for s in ('choir','organ','harp','original'):
        click('#sound'); wait(150); click(f'#soundlist [data-sound={s}]'); wait(1300); ok(f'five voices on {s}: '+sound(),on('v1-yearning')); click('#sound'); wait(100)
    js("(()=>{const d=document.querySelector('#drama');document.querySelector('#sound').click();d.value=80;d.dispatchEvent(new Event('change'))})()"); wait(1200); ok('Drama on an original',on('v1-yearning')); click('#sound'); wait(150)
    click('#play-dune'); wait(900); click('#sound'); wait(150); ok('today’s tracks have no Original',g.is_visible('#sounds') and js("document.querySelector('#asmade').hidden")); click('#sound'); click('#restart'); wait(700)
    click('#tabold'); click('.dots[data-id=v1-yearning]'); wait(100); ok('first version: no Duplicate',not g.is_visible('#dupetrack') and g.is_visible('#scene')); g.keyboard.press('Escape'); js("document.querySelector('#menu').hidden||document.querySelector('.dots[data-id=v1-yearning]').click()")
    click('.dots[data-id=v2-yearning]'); wait(100); click('#dupetrack'); wait(900); t=js("JSON.parse(localStorage['glass-chords-tracks'])[0]"); ok(f"duplicate: {t['name']}, {t['sound']}, {len(t['steps'])} steps, gain {t['gain']}",t['sound']=='violin' and len(t['steps'])==35 and t['gain']==1); ok('and shows it on Tracks',g.is_visible('#mine'))
    click('#mine .dots'); wait(100); click('#change'); wait(900); ok('opens in the editor',g.is_visible('#editor')); click('#cancel'); wait(300)
    g.reload(); wait(900); click('#tabold'); click('#play-v1-yearning'); wait(1500); ok('sound choice and drama remembered',sound()=='Original' and js("JSON.parse(localStorage['glass-chords-sounds'])['v1-yearning'][1]")==0.8)
    js("localStorage['glass-chords-loop']='2'"); g.reload(); wait(900); click('#play-v1-dreamy'); wait(1500); ok('opens with Seamless on',on('v1-dreamy')); print('errors',errs); b.close()
