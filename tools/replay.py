"""Can you hear a held note being played again? For the same chord held over four steps, with and without Replay held:
step = how much the sound changes in character (spectral flux) at each step against the moments between; dip and peak = loudness around it, in dB."""
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from listen import *
def look(x, beat):
    m = x.mean(1); hop, n = 441, 2048; F = np.array([np.abs(np.fft.rfft(m[i:i + n] * np.hanning(n))) for i in range(0, len(m) - n, hop)]); L = np.log1p(F * 3); flux = np.maximum(0, L[4:] - L[:-4]).sum(1)
    e = 10 * np.log10(np.convolve(m * m, np.hanning(2205) / np.hanning(2205).sum(), 'same')[::hop] + 1e-12); at = [int(k * beat * 100) for k in (1, 2, 3)]
    near = np.mean([flux[a - 12:a + 14].max() for a in at]); rest = np.median(np.concatenate([flux[a + 60:a + int(beat * 100) - 30] for a in at])); held = np.median(np.concatenate([e[a + 60:a + int(beat * 100) - 30] for a in at]))
    return near / rest, np.mean([e[a - 10:a + 30].min() for a in at]) - held, np.mean([e[a - 5:a + 35].max() for a in at]) - held
if __name__ == '__main__':
    with Ear() as ear:
        for s in sys.argv[1:] or ('shaku', 'flute', 'tenorsax', 'church', 'choir', 'strings', 'trumpet', 'accordion', 'synth', 'organ', 'piano'):
            line = []
            for rep in (False, True): a, d, p = look(ear(own={'beat': 1, 'replay': rep, 'steps': [{'d': 2, 'n': [50, 57, 65, 69]}] * 4}, sound=s, drama=0, secs=9, solo=True), 2); line.append(f"{'replay' if rep else 'held'}: step x{a:.1f} dip {d:+.1f} peak {p:+.1f}")
            print(f'{s:10s}', '   '.join(line), flush=True)
