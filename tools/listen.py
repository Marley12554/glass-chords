"""Renders pieces offline on every instrument and measures them. Needs: python3 -m http.server 8123 in dist/."""
import sys, json, numpy as np, base64, wave
from playwright.sync_api import sync_playwright
JS = """async ({ id, sound, drama, secs, own, loop, flow, solo }) => {
  seamless = !!flow; loop = loop || flow;
  const c = new OfflineAudioContext(2, 44100 * secs, 44100), e = new Engine(c), src = own ? { ...PIECES[0], score: undefined, id: 'x', ...own } : { ...PIECES.find(p => p.id === id) };
  const p = own ? prepare(src) : src; if (sound) p.sound = sound; if (drama !== undefined) p.drama = drama; arrange(p); await e.prepare(p);
  if (solo) e.wet.disconnect(); looping = !!loop; const s = e.play(p, 0); s.scheduleTo(secs * 3); looping = false; seamless = false;
  const d = await c.startRendering(), a = new Int16Array(d.length * 2), l = d.getChannelData(0), r = d.getChannelData(1); for (let i = 0; i < d.length; i++) { a[i * 2] = Math.max(-1, Math.min(1, l[i])) * 32767; a[i * 2 + 1] = Math.max(-1, Math.min(1, r[i])) * 32767; }
  let t = ''; const b = new Uint8Array(a.buffer); for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(t); }"""
class Ear:
    def __enter__(s):
        s.p = sync_playwright().start(); s.b = s.p.chromium.launch(); s.g = s.b.new_page(); s.g.goto('http://localhost:8123/'); s.g.wait_for_timeout(500); return s
    def __exit__(s, *a): s.b.close(); s.p.stop()
    def __call__(s, **k): return np.frombuffer(base64.b64decode(s.g.evaluate(JS, {'secs': 18, **k})), '<i2').reshape(-1, 2) / 32767
def loud(x):  # rough ear weighting: little weight below 150 Hz
    m = x.mean(1); S = np.fft.rfft(m); f = np.fft.rfftfreq(len(m), 1 / 44100); S *= (f / 200) ** 2 / (1 + (f / 200) ** 2); y = np.fft.irfft(S, len(m)); e = np.sqrt(np.convolve(y * y, np.ones(17640) / 17640, 'same')[::4410]); return float(np.sqrt(np.mean(np.sort(e)[len(e) // 3:] ** 2)))
if __name__ == '__main__':
    with Ear() as ear:
        names = ear.g.evaluate('Object.keys(INSTRUMENTS)'); ref = loud(ear(id='tragedy', sound='organ'))
        for n in names:
            x = ear(id='tragedy', sound=n); print(f'{n:9s} x{ref / loud(x):.2f} to match  peak {np.abs(x).max():.2f}', flush=True)
