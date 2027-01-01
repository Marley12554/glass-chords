"""Compares each legacy track with a recording of the version it came from. Usage: legacy.py [folder of first-version wavs] [second-version wavs] [id...]"""
import sys, numpy as np
from scipy.io import wavfile
from listen import Ear
def read(f):
    sr, x = wavfile.read(f); return x.mean(1).astype(float), sr
def bands(x):  # level of each semitone-ish band over time: what is heard, without caring about phase
    n = 8192; w = np.hanning(n); S = np.array([np.abs(np.fft.rfft(x[i:i + n] * w)) ** 2 for i in range(0, len(x) - n, 11025)]); f = np.fft.rfftfreq(n, 1 / 44100); k = np.round(6 * np.log2(np.maximum(f, 1) / 80)).astype(int); return np.array([S[:, k == q].sum(1) for q in range(0, 42)]).T
with Ear() as ear:
    errs = []; ear.g.on('pageerror', lambda e: errs.append(str(e)))
    for id in sys.argv[3:] or ear.g.evaluate('LEGACY.map(p => p.id)'):
        x, sr = read(f"{sys.argv[1] if id[1] == '1' else sys.argv[2]}/{id[3:]}.wav"); y = ear(id=id, secs=min(34, len(x) // sr)).mean(1); n = min(len(x), len(y)); a, b = bands(x[:n]), bands(y[:n]); A, B = 10 * np.log10(a + 1e-3 * a.max()), 10 * np.log10(b + 1e-3 * a.max())
        print(f'{id:16s} loudness {10 * np.log10((y[:n] ** 2).mean() / (x[:n] ** 2).mean()):+5.1f} dB  spectrum matches to {np.abs((A - B) - np.median(A - B)).mean():.1f} dB, r={np.corrcoef(A.ravel(), B.ravel())[0, 1]:.3f}  peak {np.abs(y).max():.2f} (was {np.abs(x).max():.2f})', flush=True)
    print('errors', errs)
