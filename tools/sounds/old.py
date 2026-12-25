"""The sounds of the very first version, rebuilt from its own recipes (old.json) as loopable notes."""
import numpy as np, json, subprocess, os
SR=44100; L=4.0; O=json.load(open('old.json')); rng=np.random.default_rng(7); q=lambda f: max(1,round(f*L))/L
def bp(f,f0,Q): x=f/f0; return 1/np.sqrt(1+(Q*(x-1/np.maximum(x,1e-6)))**2)
def lp(f,f0,Q=.7): x=f/f0; return 1/np.sqrt((1-x*x)**2+(x/max(Q,.5))**2)
def body(name,f,high):
    if name in('ah','oo'): return sum(g*bp(f,c,c/b) for c,g,b in O['V'][name+('High' if high else 'Low')])+(.4 if name=='oo' else .2)*lp(f,900 if high else 420)
    if name=='cello': return lp(f,1900)*lp(f,4180)*(1+.41*bp(f,290,1.2))*(1+.26*bp(f,520,1.6))*(1-.25*bp(f,1350,1.2))
    if name=='pad': return lp(f,1150)
    return np.ones_like(f)
def sus(name,m):
    I=O['I'][name]; A=1.3; n=int((A+L+.16)*SR); t=np.arange(n)/SR; f0=440*2**((m-69)/12); y=np.zeros(n); high=m>=62
    for u in range(I['uni']):
        det=(u/(I['uni']-1)*2-1)*I['spread'] if I['uni']>1 else 0; base=q(f0*2**(det/1200)); vr=q(rng.uniform(4.9,5.8)); vib=I['vib']*np.clip((t-.5)/.5,0,1)*np.sin(2*np.pi*vr*t+rng.uniform(0,6))
        wander=I['jitter']*sum(np.sin(2*np.pi*k/L*t+rng.uniform(0,6))/k**.5 for k in (1,2,3,5,7))/2.2; ph=2*np.pi*np.cumsum(base*(2**((vib+wander)/1200)))/SR
        # whole cycles over the loop, so there is no seam
        a=int((A+.05)*SR); b=a+int(L*SR); drift=(ph[b]-ph[a]); ph*=round(drift/(2*np.pi))*2*np.pi/drift
        for h,amp in enumerate(I['h'],1):
            if amp<=0 or f0*h>11000: continue
            # brightness follows the pitch as it moves through the body, which is what made it feel alive
            fi=f0*h*2**((vib+wander)/1200); g=body(name,fi[::64],high); g=np.interp(np.arange(n),np.arange(0,n,64),g); y+=amp*g*np.sin(h*ph+rng.uniform(0,6.28))
    if I.get('air'):
        N=int(L*SR); no=np.fft.irfft(np.fft.rfft(rng.standard_normal(N))*bp(np.fft.rfftfreq(N,1/SR)+1,2400,.6),N); y+=np.tile(no/np.std(no),3)[:n]*np.std(y)*I['air']*1.2
    y*=1-np.exp(-t/(I['attack']*.45)); return y,A
def hit(name,m):
    S=O['S'][name]; n=int(min(S['len'],6)*SR); t=np.arange(n)/SR; f0=440*2**((m-69)/12); reg=2**((60-m)/30); y=np.zeros(n)
    for r,a,d in S['parts']:
        if f0*r<SR*.42: y+=a*.5*np.sin(2*np.pi*f0*r*t)*np.exp(-t/(d*reg))
    k=int(.03*SR); no=rng.uniform(-1,1,k); l=0
    for i in range(k): l+=.25*(no[i]-l); y[i]+=l*S['click']*np.exp(-i/(SR*.006))
    fi=int(SR*(.005 if name=='piano' else .0015)); y[:fi]*=np.arange(fi)/fi; o=int(SR*.3); y[-o:]*=np.linspace(1,0,o); return y
table=json.load(open('table.json'))
for out,(name,kind) in {'warmpad':('pad',0),'oldchoir':('ah',0),'humming':('oo',0),'oldcello':('cello',0),'glassharm':('glass',0),'feltpiano':('piano',1),'oldcelesta':('celesta',1)}.items():
    P=[np.zeros(int(.2*SR))]; P[0][int(.1*SR)]=.95; pos=len(P[0]); rows=[]
    for m in range(36,88,4 if name in('ah','oo') else 5):
        if kind: y=hit(name,m); A=B=0; lev=np.sqrt(np.mean(y[:int(.25*SR)]**2))
        else: y,A=sus(name,m); A+=.05; B=A+L; lev=np.sqrt(np.mean(y[int(A*SR):int(B*SR)]**2))
        y=y*.12/lev; g=max(1,np.abs(y).max()/.9); y/=g; rows.append([m,round(pos/SR,4),round(A,4),round(B,4),round(len(y)/SR,3),round(g,2)]); P+=[y,np.zeros(int(.08*SR))]; pos+=len(y)+int(.08*SR)
    subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k',f'out/{out}.mp3'],input=(np.concatenate(P)*32767).astype('<i2').tobytes(),check=True); table[out]=rows; print(out,len(rows),os.path.getsize(f'out/{out}.mp3')//1024,flush=True)
t=json.load(open('table.json')); t.update({k:table[k] for k in ('warmpad','oldchoir','humming','oldcello','glassharm','feltpiano','oldcelesta')}); json.dump(t,open('table.json','w'))
