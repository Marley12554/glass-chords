import subprocess, numpy as np, json, re, os, sys
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote
SR=44100; NAME={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11,'Db':1,'Eb':3,'Gb':6,'Ab':8,'Bb':10}
os.makedirs('raw',exist_ok=True); os.makedirs('out',exist_ok=True)
V='https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/'; F='https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/'
def midi(label): m=re.match(r'([A-G]#?b?)(-?\d)',label); return NAME[m[1]]+12*(int(m[2])+1)
def vs(pattern,labels): return [(V+quote(pattern.replace('*',l)),midi(l)) for l in labels.split()]
def fl(name,labels): return [(F+f'{name}-mp3/{l}.mp3',midi(l)) for l in labels.split()]
FL='C2 E2 Ab2 C3 E3 Ab3 C4 E4 Ab4 C5 E5 Ab5 C6'
INS={ # (sources, struck, shift of labels in octaves is detected)
 'strings':(vs('Strings/Cello Section/susvib/susvib_*_v1_1.wav','C1 E1 G1 B1 D2 F2')+vs('Strings/Viola Section/susvib/ViolaEns_susvib_*_v1_1.wav','A3 C4')[:0]+vs('Strings/Viola Section/susvib/ViolaEns_susvib_*_v1_1.wav','G2 B2 D3')+vs('Strings/Violin Section/susVib/VlnEns_susVib_*_v1.wav','D3 F#3 A3 C4 E4 G4 B4 D5'),0),
 'winds':(vs('Woodwinds/Bassoon/sus/PSBassoon_*_v1_1.wav','C#1 F1 A1 C2')+vs('Woodwinds/Clarinet/susLong/DCClar_susLong_*_v2_rr1_sum.wav','D2 F2 A#2 D3')+vs('Woodwinds/Flute/susvib/LDFlute_susvib_*_v1_1.wav','C3 E3 A3 C4 E4 A4 C5'),0),
 'brass':(vs('Brass/Tuba/sus/Tuba3_sus_*_v1_rr1_Mid.wav','A#0 D#1')+vs('Brass/F Horn/sus/MOHorn_sus_*_v2_1.wav','G1 A#1 D2 F2 A2 C3')+vs('Brass/Trumpet/sus/Sum_SHTrumpet_sus_*_v1_rr1.wav','D#3 G3 A#3 D4 F4 A4'),0),
 'choir':(fl('choir_aahs',FL),0),'voices':(fl('voice_oohs',FL),0),'reed':(fl('reed_organ',FL),0),
 'epiano':(fl('electric_piano_1',FL),1),'musicbox':(fl('music_box',FL),1),
 'piano':(vs('Keys/Upright Nr1/UR1_*_mf_RR1.wav','C2 G2 C3 G3 C4 G4 C5 G5 C6')+vs('Keys/Upright Nr1/UR1_*_mf_RR2.wav','G1'),1),
 'harp':(vs('Strings/Harp/KSHarp_*_mf.wav','D2 F2 A2 C3 E3 G3 B3 D4 F4 A4 C5 E5 G5 B5'),1)}
def get(u):
    p='raw/'+re.sub(r'[^\w.]','_',u.split('master/')[-1].split('FluidR3_GM/')[-1])
    if not os.path.exists(p) or os.path.getsize(p)<2000: subprocess.run(['curl','-sSf','-m','90','-o',p,u],check=True)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); return x
def pitch(x,guess):
    a=int(.6*SR) if len(x)>1.6*SR else len(x)//4; seg=x[a:a+int(.6*SR)]; w=seg*np.hanning(len(seg)); S=np.abs(np.fft.rfft(w,1<<19)); f=SR/(1<<19); best=(-1,0)
    for o in (-12,0,12,24):
        for c in np.arange(-60,61,2):
            f0=440*2**((guess+o+c/100-69)/12); s=0; e=0
            for h in range(1,9):
                k=int(round(f0*h/f)); k2=int(round(f0*(h-.5)/f)); r=max(1,int(1.2/f/2))
                if k+r>=len(S): break
                s+=S[k-r:k+r+1].max()/h**.3; e+=S[max(0,k2-r):k2+r+1].max()/h**.3
            v=s-.9*e
            if v>best[0]: best=(v,guess+o+c/100)
    return best[1]
def rms(x,w):
    c=np.cumsum(np.r_[0,x*x]); n=len(x); i=np.arange(n); a=np.clip(i-w//2,0,n); b=np.clip(i+w//2,0,n); return np.sqrt((c[b]-c[a])/np.maximum(1,b-a)+1e-14)
def trim(x):
    e=rms(x,int(.008*SR)); t=np.argmax(e>e.max()*.02); t=max(0,t-int(.012*SR)); y=x[t:].copy(); r=int(.004*SR); y[:r]*=np.linspace(0,1,r); return y
def loop(x):
    e=rms(x,int(.25*SR)); top=np.median(e[int(.3*SR):int(min(len(x)*.7,4*SR))]); on=np.where(e>top*.5)[0]; end=on[-1]-int(.25*SR); X=int(.35*SR) if end>2.6*SR else int(.18*SR)
    A=int(min(.9*SR,max(.45*SR,end*.3)))+X; end=min(end,A+int(4.2*SR))
    y=x.copy(); g=rms(x,int((.22 if LEVEL else .5)*SR)); target=np.median(g[A:end]); k=np.clip(target/g,.4 if LEVEL else .5,3 if LEVEL else 2); ramp=np.clip((np.arange(len(x))-(.06*SR if LEVEL else A-X-int(.3*SR)))/((.1 if LEVEL else .3)*SR),0,1); y=y*(1+(k-1)*ramp)
    ref=y[A-X:A]; best=(-2,0); lo=max(A+int(1.0*SR),end-int(1.2*SR))
    if lo>=end: lo=A+int((end-A)*.6)
    n=1<<int(np.ceil(np.log2(end-lo+2*X))); seg=y[lo-X:end]; cor=np.fft.irfft(np.fft.rfft(seg,n)*np.conj(np.fft.rfft(ref,n)),n)[:len(seg)-X]
    c=np.cumsum(np.r_[0,seg**2]); en=np.sqrt((c[X:X+len(cor)]-c[:len(cor)])*(ref**2).sum()+1e-12); q=cor/en; j=int(np.argmax(q)); B=lo+j; r=float(q[j])  # y[B-X:B] resembles y[A-X:A]
    th=np.linspace(0,1,X); fi,fo=th,1-th; comp=1/np.sqrt(fi**2+fo**2+2*fi*fo*max(0,r)); L=B-A
    body=y[A:B].copy(); body[-X:]=(body[-X:]*fo+y[A-X:A]*fi)*comp
    ext=int(.16*SR); full=np.r_[y[:A],body,np.tile(body,3)[:ext]]
    return full,(A+int(.06*SR))/SR,(A+int(.06*SR)+L)/SR,r
table={}; SHIFTED=('strings','winds','brass','piano','harp'); LEVEL=False # strings bloom unevenly, so they are levelled from the very start of each note
def build(name):
    global LEVEL; LEVEL=name in('strings','violin','violas','cellos')
    src,struck=INS[name]
    with ThreadPoolExecutor(6) as ex: raws=list(ex.map(lambda s:get(s[0]),src))
    out=[np.zeros(int(.2*SR))]; out[0][int(.1*SR)]=.95; pos=len(out[0]); rows=[]; info=[]
    for (u,g),x in zip(src,raws):
        x=trim(x); p=pitch(x,g)
        p=g if name=='bells' else g+((p-g+6)%12-6) if g in range(30,93) and name not in SHIFTED else p
        if struck:
            n=min(len(x),int(6*SR)); y=x[:n].copy(); r=int(.5*SR) if n>1.5*SR else n//4; y[-r:]*=np.linspace(1,0,r)**2; A=B=0; q=1; level=rms(y,int(.25*SR))[:int(.5*SR)].max()
        else: y,A,B,q=loop(x); level=np.sqrt(np.mean(y[int(A*SR):int(B*SR)]**2))
        y=y/level*.12; pk=np.abs(y).max(); gain=1
        if pk>.9: gain=pk/.9; y/=gain
        rows.append([round(p,2),round(pos/SR,4),round(A,4),round(B,4),round(len(y)/SR,3),round(gain,2)]); info.append(f'{p:.2f}({p-g:+.2f}) q{q:.2f} L{B-A:.1f}')
        out+= [y,np.zeros(int(.08*SR))]; pos+=len(y)+int(.08*SR)
    o=np.concatenate(out); rows.sort(); wav=(np.clip(o,-1,1)*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k',f'out/{name}.mp3'],input=wav,check=True)
    table[name]=rows; print(name,f'{pos/SR:.0f}s {os.path.getsize(f"out/{name}.mp3")//1024}KB',' | '.join(info),flush=True)
if __name__=='__main__':
    for n in (sys.argv[1:] or INS): build(n)
    old=json.load(open('table.json')) if os.path.exists('table.json') else {}; old.update(table); json.dump(old,open('table.json','w'))
