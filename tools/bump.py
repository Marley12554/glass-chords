"""How much does a chord change stick out? Compares the 400 ms around each change with the held chords either side, by frequency band."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from listen import *
C = [[45,57,64,69],[41,57,65,69],[43,59,62,67],[45,60,64,69],[38,57,65,74],[40,56,64,71]]; OWN = {'beat': 1, 'glide': .4, 'steps': [{'d': 2, 'n': n} for n in C]}
BANDS = {'low': (20, 160), 'mid': (160, 1200), 'high': (1200, 9000)}
def bands(x):
    m = x.mean(1); S = np.fft.rfft(m); f = np.fft.rfftfreq(len(m), 1 / 44100); out = {}
    for k, (a, b) in BANDS.items():
        y = np.fft.irfft(np.where((f >= a) & (f < b), S, 0), len(m)); w = np.hanning(1764); out[k] = 10 * np.log10(np.convolve(y * y, w / w.sum(), 'same')[::441] + 1e-12)
    m2 = np.convolve(m * m, np.hanning(1764) / np.hanning(1764).sum(), 'same')[::441]; out['all'] = 10 * np.log10(m2 + 1e-12); return out
def report(ear, name, **k):
    """at the change vs. the same measurement taken inside a held chord"""
    x = ear(own={**OWN, **k.pop('own', {})}, secs=12, solo=True, **k); y = ear(own={**OWN, 'steps': [{'d': 4, 'n': n} for n in C[:3]]}, secs=12, solo=True, **k); line = []
    A, B = bands(x), bands(y)
    def stick(v, at):
        up, dn = [], []
        for i in at: z = v[i - 15:i + 30]; m = np.concatenate([v[i - 90:i - 25], v[i + 45:i + 110]]); lo, hi = sorted([np.median(v[i - 90:i - 25]), np.median(v[i + 45:i + 110])]); up.append(z.max() - hi); dn.append(z.min() - lo)
        return np.mean(up), np.mean(dn)
    for q in A: u, d = stick(A[q], [200, 400, 600, 800, 1000]); U, D = stick(B[q], [200, 600, 1000]); line.append(f'{q} {u:+.1f}/{d:+.1f} (held {U:+.1f}/{D:+.1f})')
    print(f'{name:18s}', '  '.join(line), flush=True)
if __name__ == '__main__':
    with Ear() as ear:
        print('dB above the louder held chord / below the quieter one, at the change')
        for s in sys.argv[1:] or ('church', 'organ', 'reed', 'strings', 'choir', 'tenorsax', 'horn', 'accordion', 'warmpad'): report(ear, s, sound=s, drama=0)
        for d in (.25, .75): report(ear, f'church drama {d}', sound='church', drama=d)
        report(ear, 'church replay', sound='church', drama=0, own={'replay': True}); report(ear, 'organ replay', sound='organ', drama=0, own={'replay': True}); report(ear, 'organ drama .5', sound='organ', drama=.5)
