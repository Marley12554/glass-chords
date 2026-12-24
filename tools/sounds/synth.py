import numpy as np, json, subprocess, os
SR=44100; L=4.0; rng=np.random.default_rng(4); table=json.load(open('table.json'))
q=lambda f: round(f*L)/L  # whole cycles per loop, so the loop is perfect
def tones(name,f0):
    A=1.2; n=int((A+L+.16)*SR); t=np.arange(n)/SR; y=np.zeros(n)
    if name=='glass':
        for h,a in [(1,1),(2,.10),(3,.05),(4,.018),(5.0,.008)]:
            f=f0*h
            if f>12000: continue
            for d,b in [(0,.7),(.5,.22),(-.25,.2)]: y+=a*b*np.sin(2*np.pi*q(f+d*(1+h*.3))*t+rng.uniform(0,6.28))*(1-np.exp(-t/(.10+.05/h)))
        y*=1+.05*np.sin(2*np.pi*q(1.25)*t)
    else:
        for c in (-6,-1.5,5.5):
            r=2**(c/1200)
            for h in range(1,60):
                f=f0*h*r
                if f>9000: break
                a=1/h/(1+(f/1150)**2.4)**.5; opening=1-np.exp(-t/(.05+.00009*f)); y+=a*np.sin(2*np.pi*q(f)*t+rng.uniform(0,6.28))*opening
        y+=.35*np.sin(2*np.pi*q(f0/2)*t)*(1-np.exp(-t/.08)) if f0>90 else 0
    y[:300]*=np.linspace(0,1,300); return y,A
for name in ('glass','synth'):
    out=[np.zeros(int(.2*SR))]; out[0][int(.1*SR)]=.95; pos=len(out[0]); rows=[]
    for m in range(34,92,5):
        y,A=tones(name,440*2**((m-69)/12)); y*=.12/np.sqrt(np.mean(y[int(A*SR):int((A+L)*SR)]**2)); pk=np.abs(y).max(); g=max(1,pk/.9); y/=g
        rows.append([m,round(pos/SR,4),round(A+.05,4),round(A+.05+L,4),round(len(y)/SR,3),round(g,2)]); out+=[y,np.zeros(int(.08*SR))]; pos+=len(y)+int(.08*SR)
    subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k',f'out/{name}.mp3'],input=(np.concatenate(out)*32767).astype('<i2').tobytes(),check=True); table[name]=rows; print(name,os.path.getsize(f'out/{name}.mp3')//1024)
for r,g in zip(table['choir'],[36,40,44,48,52,56,60,64,68,72,76,80,84]): r[0]=g
json.dump(table,open('table.json','w'))
