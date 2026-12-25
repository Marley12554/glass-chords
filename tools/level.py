"""Plays the same piece on every instrument, measures it, and writes LEVELS into src/engine.js so they all sit at one volume."""
import json, re, sys
from pathlib import Path
from listen import Ear, loud, np
src = Path(__file__).parent.parent / 'src/engine.js'
with Ear() as ear:
    ins = ear.g.evaluate('Object.entries(INSTRUMENTS).map(([k, v]) => [k, !!v.struck, v.level])'); ref = loud(ear(id='tragedy', sound='organ', secs=12)); out = {}
    for k, struck, level in ins:
        if k == 'organ': continue
        x = ear(id='tragedy', sound=k, secs=12); peak = np.abs(x).max(); want = ref / loud(x) * (0.62 if struck else 0.97); want = min(want, 0.62 / peak); out[k] = round(level * want, 2); print(f'{k:11s} {out[k]:6.2f}  peak then {peak * want:.2f}', flush=True)
s = src.read_text(); src.write_text(re.sub(r'const LEVELS = \{[^}]*\};', 'const LEVELS = ' + json.dumps(out).replace('"', '') + ';', s)); print('written')
