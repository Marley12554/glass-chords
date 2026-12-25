"""The specific instruments: solo players, saxophones, keys, mallets. Uses prep.py's tuning and looping."""
import prep, json, re, sys, os
from urllib.parse import quote
B={'vsco':'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/master/','vcsl':'https://raw.githubusercontent.com/sgossner/VCSL/master/'}
W=[36,40,43,46,49,52,55,58,61,64,67,70,73,76,79,82,86]
def pick(repo,d,pat,lo=30,hi=92,up=12,only=None):
    have={}
    for f in open(repo+'.txt'):
        f=f.strip()
        if not f.startswith(d+'/') or '/' in f[len(d)+1:] or not re.search(pat,f): continue
        m=re.search(r'(?:^|[_/ ])([A-G]#?)(-?\d)(?=[_.])',f[len(d):])
        if m: have.setdefault(prep.NAME[m[1]]+12*(int(m[2])+1)+up,f)
    out=[]
    for w in W:
        if not lo-2<=w<=hi+2 or not have: continue
        k=min(have,key=lambda q:abs(q-w))
        if abs(k-w)<=3 and lo<=k<=hi and k not in [g for _,g in out]: out.append((B[repo]+quote(have[k]),k))
    return out
fl=lambda n:prep.fl(n,prep.FL); ST='Strings/'; WW='Woodwinds/'; BR='Brass/'; A='Aerophones/'; RE=A+'Reed Aerophones/'; E=A+'Edge-blown Aerophones/'; Z='Chordophones/Zithers/'; ID='Idiophones/Struck Idiophones/'
cello=lambda hi:pick('vsco',ST+'Cello Section/susvib','_v1_',hi=hi); bsn=lambda hi:pick('vsco',WW+'Bassoon/sus','_v1_',hi=hi); clar=lambda hi=92:pick('vsco',WW+'Clarinet/susLong','_v2_',hi=hi); horn=lambda lo,hi=92:pick('vsco',BR+'F Horn/sus','_v2_|D4_v1|F4_v1',lo,hi); tbn=lambda hi:pick('vsco',BR+'Tenor Trombone/sus','_v2_',hi=hi)
SPEC={
 'violin':(cello(54)+pick('vsco',ST+'Solo Violin/Arco Vib','_p\\.',55,up=0),0),'violas':(cello(47)+pick('vsco',ST+'Viola Section/susvib','_v1_',48),0),'cellos':(cello(80),0),
 'guitar':(fl('acoustic_guitar_nylon'),1),'eguitar':(fl('electric_guitar_clean'),1),'rock':(fl('distortion_guitar'),0),'sitar':(fl('sitar'),1),'dantranh':(pick('vcsl',Z+'Dan Tranh/Normal','_mf_'),1),
 'flute':(clar(57)+pick('vsco',WW+'Flute/susvib','_1\\.',58),0),'clarinet':(clar(),0),'oboe':(bsn(56)+pick('vsco',WW+'Oboe/Vib','_v1_',57),0),'bassoon':(bsn(80),0),'enghorn':(fl('english_horn'),0),
 'recorder':(pick('vcsl',E+'Baroque Bass Recorder/SusVib','.',hi=62)+pick('vcsl',E+'Baroque Tenor Recorder/SusVib','.',63,80)+pick('vcsl',E+'Baroque Soprano Recorder/Sustain','.',81),0),
 'panflute':(fl('pan_flute'),0),'shaku':(fl('shakuhachi'),0),'harmonica':(pick('vcsl',A+'Free Aerophones/Harmonica-Hohner-Super64/Sustains/Vib','.'),0),
 'sopsax':(pick('vcsl',RE+'Tenor Saxophone/Vibrato','.',hi=56)+pick('vcsl',RE+'Saxello/Vibrato','.',57),0),'altosax':(fl('alto_sax'),0),'tenorsax':(pick('vcsl',RE+'Tenor Saxophone/Vibrato','.'),0),'barisax':(fl('baritone_sax')[:10]+fl('alto_sax')[10:],0),
 'trumpet':(tbn(52)+pick('vsco',BR+'Trumpet/susvib','_v1_|_v2_',53),0),'muted':(tbn(52)+pick('vsco',BR+'Trumpet/harmonM-sus','.',53),0),'horn':(horn(30),0),'trombone':(tbn(65)+horn(66),0),'tuba':(pick('vsco',BR+'Tuba/sus','_v1_',hi=62)+horn(63),0),
 'church':(pick('vcsl',E+'Pipe Organ/Loud','.',up=0),0),'grand':(pick('vcsl',Z+'Grand Piano, Steinway B/Sus','Close.*vl2_rr1',up=0),1),'harpsi':(pick('vcsl',Z+'Harpsichord, French/Sustains','rr1'),1),'accordion':(fl('accordion'),0),'celesta':(fl('celesta'),1),
 'vibes':(pick('vcsl',ID+'Vibraphone/Soft Mallets','_v2_'),1),'marimba':(pick('vcsl',ID+'Marimba','_med_'),1),'kalimba':(pick('vcsl','Idiophones/Plucked Idiophones/Kalimba, Kenya','.'),1),'bells':(pick('vcsl',ID+'Tubular Bells 1','_p_|_pp_',up=24),1)}
if __name__=='__main__':
    for n in (sys.argv[1:] or SPEC):
        if os.path.exists(f'out/{n}.mp3') and not sys.argv[1:]: continue
        print(n,len(SPEC[n][0]),[g for _,g in SPEC[n][0]] if not SPEC[n][0][0][0].startswith(prep.F) else 'fluid') if '-l' in os.environ.get('M','') else None
        if os.environ.get('M'): continue
        src,k=SPEC[n]; src=[src[round(i*(len(src)-1)/11)] for i in range(12)] if len(src)>13 else src; prep.INS[n]=(src,k); prep.build(n); t=json.load(open('table.json')); t[n]=prep.table[n]; json.dump(t,open('table.json','w'))
