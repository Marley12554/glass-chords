"""Backup and restore. Needs: python3 -m http.server 8123 in dist/."""
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']); errs=[]; ok=lambda w,t:print('ok  ' if t else 'FAIL',w)
    T=[{'id':'my-a1','name':'Manor','bpm':72.5,'replay':True,'sound':'church','drama':.4,'backdrop':'gradient:ember','glide':.4,'vib':[5.5,28],'wet':.34,'gain':1,'steps':[{'d':4,'n':[45,57,64,69]},{'d':2.5,'n':[41,None,65,69],'again':[True,False,True,False]}]},{'id':'my-b2','name':'Two <b>x</b>','bpm':66,'steps':[{'d':4,'n':[50,57,65,74]}]}]
    def phone(tracks=None, share=False):
        c=b.new_context(viewport={'width':393,'height':793},has_touch=True,is_mobile=True,device_scale_factor=2,accept_downloads=True); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)))
        if share: g.add_init_script("window.sent=[];navigator.canShare=()=>true;navigator.share=async d=>{sent.push([d.files[0].name,d.files[0].type,await d.files[0].text()])}")
        g.goto('http://localhost:8123/')
        if tracks: g.evaluate("t=>{localStorage['glass-chords-tracks']=JSON.stringify(t);localStorage['glass-chords-sounds']=JSON.stringify({grief:['altosax',0.5]});localStorage['glass-chords-backdrops']=JSON.stringify({grief:'sea'})}",tracks); g.reload()
        g.wait_for_timeout(500); g.evaluate("document.querySelector('#page').scrollTop=99999"); g.wait_for_timeout(400); return g
    get=lambda g:g.evaluate("JSON.parse(localStorage['glass-chords-tracks']||'[]')"); said=lambda g:g.inner_text('.tell')
    def restore(g,data): g.set_input_files('#backupfile',files=[{'name':'Glass Chords backup.json','mimeType':'application/json','buffer':data.encode()}]); g.wait_for_timeout(1500)
    one=phone(T,share=True); one.screenshot(path='/tmp/k1.png'); one.tap('#backup'); one.wait_for_timeout(300); name,kind,text=one.evaluate('sent[0]'); ok('phone: share sheet gets '+name,name.startswith('Glass Chords tracks 20') and name.endswith('.json')); ok('says: '+said(one),True)
    two=phone(); ok('a fresh app can restore',two.is_visible('#restore')); restore(two,text); ok(said(two),said(two)=='Imported 2 tracks'); new=get(two)
    want=lambda t:(t['name'],t['bpm'],t['steps'],t.get('sound','organ'),t.get('drama',0),t.get('backdrop'),bool(t.get('replay'))); ok('identical to the originals',[want(t) for t in new]==[want(t) for t in T]); ok('prebuilt picks came along',two.evaluate("[PIECES[1].sound,PIECES[1].drama,PIECES[1].backdrop].join()")=='altosax,0.5,sea')
    two.screenshot(path='/tmp/k2.png'); restore(two,text); ok('again: '+said(two),len(get(two))==2); two.evaluate("document.querySelector('#play-my-a1').click()"); two.wait_for_timeout(900); ok('restored track plays',two.get_attribute('#play-my-a1','aria-pressed')=='true'); two.reload(); two.wait_for_timeout(700); ok('and survives a reload',two.locator('#mine li').count()==2)
    ch=json.loads(json.dumps(T)); ch[0]['bpm']=100; three=phone(ch); restore(three,text); r=get(three); ok('a track changed since is kept, the old one added: '+', '.join(t['name'] for t in r),len(r)==3 and r[0]['bpm']==100 and r[2]['name']=='Manor imported' and r[2]['bpm']==72.5); restore(three,text); ok('and not added twice',len(get(three))==3)
    for bad in ('not json','{}','[]','{"app":"Glass Chords","tracks":"x"}'): restore(three,bad); ok('refuses '+bad[:20],three.evaluate("document.querySelector('#ask').open") and len(get(three))==3); three.tap('#yes'); three.wait_for_timeout(100)
    evil={'app':'Glass Chords','version':1,'tracks':[{'id':'"><img src=x onerror=alert(1)>','name':'<img src=x>','bpm':1e9,'sound':'__proto__','backdrop':'nope','steps':[{'d':1e9,'n':[1e9,'a',60,None]}]},{'id':'my-z','name':'broken','bpm':60,'steps':[{'d':-1,'n':[1]}]},None]}
    restore(three,json.dumps(evil)); t=get(three)[-1]; ok('odd values are tamed: '+json.dumps(t)[:150],t['bpm']==600 and t['sound']=='organ' and t['id'].startswith('my-') and three.locator('#mine img').count()==0); ok('says what it could not read: '+three.inner_text('#asktext'),'2 tracks' in three.inner_text('#asktext'))
    d=b.new_page(viewport={'width':1200,'height':760},accept_downloads=True); d.goto('http://localhost:8123/'); d.wait_for_timeout(500); d.evaluate("document.querySelector('#page').scrollTop=99999"); d.wait_for_timeout(300)
    with d.expect_download() as f: d.click('#backup')
    ok('computer: downloads '+f.value.suggested_filename,True); d.screenshot(path='/tmp/k3.png'); print('errors',errs); b.close()
