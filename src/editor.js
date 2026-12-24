// ---------- The editor ----------
// A track is a row of steps. Each step holds four singers (pink, orange, yellow, white) for some beats.
// Tracks live only in this browser's storage. Nothing here is ever sent anywhere.
{
const app = GlassApp, $ = s => document.querySelector(s), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const WHO = ['Pink', 'Orange', 'Yellow', 'White'], COLORS = ['#f0808c', '#f5a04c', '#f6d55f', '#fff4dc'], LOW = 28, HIGH = 91;
const KEY = 'glass-chords-tracks';
let tracks = [];
try { tracks = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
let saving = true;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(tracks)); saving = true; } catch { saving = false; } };
const copy = x => JSON.parse(JSON.stringify(x));

// A saved track, turned into something the player understands.
function toPiece(t) {
  return prepare({ id: t.id, mood: t.name, line: 'Made by you', about: 'Your own track, saved on this device', own: true, sky: t.sky || 'nebula', ownSky: t.sky === 'desert', beat: 60 / t.bpm, glide: t.glide ?? 0.4, vib: t.vib || [5.5, 28], lead: 2, wet: t.wet ?? 0.34, gain: t.gain ?? 1, colors: COLORS, steps: t.steps });
}
const valid = t => t && t.id && Array.isArray(t.steps) && t.steps.length && t.steps.every(s => s.d > 0 && Array.isArray(s.n) && s.n.length === 4);
tracks = tracks.filter(valid); tracks.forEach(t => app.addPiece(toPiece(t)));

const E = $('#editor'), roll = $('#roll'), svg = $('#rollart');
let draft = null, isNew = false, touched = false, at = 0, who = 3, undo = [], session = null, sessionPiece = null, drag = null, span = [40, 80], raf = 0, held = null;
const step = () => draft.steps[at];
const NS = 'http://www.w3.org/2000/svg';

function open(source) {
  app.halt(0.5);
  const mine = source && tracks.find(t => t.id === source.id);
  if (mine) draft = copy(mine);
  else if (source) draft = { id: 'my-' + Date.now().toString(36), name: 'My ' + source.mood, bpm: Math.round(60 / source.beat), sky: source.sky, glide: source.glide, vib: source.vib, wet: source.wet, gain: source.gain, steps: source.chords.map(c => ({ d: +(c.d / source.beat).toFixed(3), n: [...c.notes] })) };
  else draft = { id: 'my-' + Date.now().toString(36), name: 'My track ' + (tracks.length + 1), bpm: 66, steps: [1, 2, 3, 4].map(() => ({ d: 4, n: [50, 57, 65, 74] })) };
  isNew = !mine; touched = !source; undo = []; at = 0; who = 3;
  $('#saved').textContent = mine || !source ? 'Saved on this device' : 'Saves once you change it';
  app.setEditing(true); E.hidden = false; $('#trackname').value = draft.name; $('#speed').value = draft.bpm;
  fit(); draw(); roll.scrollLeft = 0; svg.focus({ preventScroll: true });
}
function close() {
  stop(); hush();
  if (touched) { keep(); app.addPiece(toPiece(draft)); }
  E.hidden = true; app.setEditing(false); draft = null;
}
function keep() {
  const i = tracks.findIndex(t => t.id === draft.id);
  if (i < 0) tracks.push(copy(draft)); else tracks[i] = copy(draft);
  save(); $('#saved').textContent = saving ? 'Saved on this device' : 'This browser won’t save tracks';
}
// Every change goes through here: remember the old version, change, save, redraw, and keep the music going.
function change(fn, before = copy(draft)) {
  undo.push(before); if (undo.length > 100) undo.shift();
  fn?.(); touched = true; at = clamp(at, 0, draft.steps.length - 1); keep(); fit(); draw();
  if (session) start(playhead());
}
function back() { if (!undo.length) return; draft = undo.pop(); at = clamp(at, 0, draft.steps.length - 1); $('#trackname').value = draft.name; $('#speed').value = draft.bpm; keep(); fit(); draw(); if (session) start(playhead()); }

// ---------- Drawing the singers ----------
const width = s => Math.max(46, 12 + s.d * 21);
let xs = [], total = 0, hgt = 300;
const TOP = 34, BOTTOM = 14;
const yOf = n => TOP + (span[1] - n) / (span[1] - span[0]) * (hgt - TOP - BOTTOM);
function fit() { // leave room to drag above and below what is there
  const all = draft.steps.flatMap(s => s.n).filter(n => n !== null), lo = Math.min(...all, 60), hi = Math.max(...all, 60);
  span = [Math.max(LOW, lo - 4), Math.min(HIGH, hi + 5)];
}
function draw() {
  hgt = Math.max(180, roll.clientHeight - 2); xs = []; total = 0;
  draft.steps.forEach(s => { xs.push(total); total += width(s); });
  const W = total + 64, out = [];
  for (let n = Math.ceil(span[0]); n <= span[1]; n++) out.push(`<line x1="0" x2="${W}" y1="${yOf(n)}" y2="${yOf(n)}" stroke="#fff" stroke-opacity="${pc(n) === 0 ? 0.2 : 0.055}"/>`);
  draft.steps.forEach((s, i) => {
    const c = nameChord(s.n), x = xs[i], w = width(s), prev = i ? nameChord(draft.steps[i - 1].n).name : '';
    out.push(`<rect x="${x + 1}" y="1" width="${w - 2}" height="${hgt - 2}" rx="12" fill="#fff" fill-opacity="${i === at ? 0.13 : 0}"/><line x1="${x}" x2="${x}" y1="26" y2="${hgt - 6}" stroke="#fff" stroke-opacity=".13"/>`);
    if (c.name !== prev) out.push(`<text x="${x + 9}" y="20" fill="#fff" fill-opacity="${i === at ? 1 : 0.72}" font-size="14" font-weight="600">${c.name}</text>`);
  });
  for (let v = 0; v < 4; v++) {
    let d = '';
    draft.steps.forEach((s, i) => {
      const n = s.n[v], x = xs[i], w = width(s), next = draft.steps[i + 1]; if (n === null) return;
      const y = yOf(n), from = i && draft.steps[i - 1].n[v] !== null && !s.again?.[v], a = from ? x : x + 5, slide = next && next.n[v] !== null && next.n[v] !== n && !next.again?.[v];
      d += (from ? 'L' : 'M') + a + ' ' + y + 'L' + (slide ? x + w - Math.min(14, w * 0.3) : x + w - (next && next.n[v] !== null && !next.again?.[v] ? 0 : 5)) + ' ' + y;
    });
    out.push(`<path d="${d}" fill="none" stroke="${COLORS[v]}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".8"/>`);
  }
  draft.steps.forEach((s, i) => {
    const names = nameChord(s.n).names;
    s.n.forEach((n, v) => {
      const cx = xs[i] + 20, on = i === at && v === who;
      if (n === null) { if (on) out.push(`<circle cx="${cx}" cy="${hgt - 22}" r="12" fill="none" stroke="${COLORS[v]}" stroke-width="2" stroke-dasharray="3 4"/>`); return; }
      out.push(`${on ? `<circle cx="${cx}" cy="${yOf(n)}" r="19" fill="${COLORS[v]}" fill-opacity=".28" stroke="#fff" stroke-width="2"/>` : ''}<circle cx="${cx}" cy="${yOf(n)}" r="13.5" fill="${COLORS[v]}"/><text x="${cx}" y="${yOf(n) + 4.5}" text-anchor="middle" font-size="12.5" font-weight="600" fill="#1a1030">${names[v]}</text>`);
    });
  });
  out.push(`<g id="addstep"><rect x="${total + 10}" y="30" width="44" height="${hgt - 44}" rx="14" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".3"/><path d="M${total + 32} ${hgt / 2 - 6}v20M${total + 22} ${hgt / 2 + 4}h20" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g><line id="ph" x1="0" x2="0" y1="26" y2="${hgt - 6}" stroke="#fff" stroke-width="2" visibility="hidden"/>`);
  svg.setAttribute('width', W); svg.setAttribute('height', hgt); svg.innerHTML = out.join('');
  read(at);
  const n = step().n[who], prev = at ? draft.steps[at - 1].n[who] : null, same = n !== null && prev === n;
  $('#who').textContent = WHO[who]; $('#who').style.color = COLORS[who]; $('#whatnote').textContent = n === null ? 'silent' : nameChord(step().n).names[who];
  $('#mute').textContent = n === null ? 'Bring back' : 'Silence'; $('#up').disabled = n === null || n >= HIGH; $('#down').disabled = n === null || n <= LOW;
  $('#again').disabled = !same; $('#again').setAttribute('aria-pressed', !!(same && step().again?.[who]));
  $('#beats').textContent = +step().d.toFixed(2); $('#shorter').disabled = step().d <= 0.5; $('#longer').disabled = step().d >= 16; $('#split').disabled = step().d < 1; $('#remove').disabled = draft.steps.length < 2; $('#undo').disabled = !undo.length;
}
// The big chord name, plus who is grinding against whom.
function read(i) {
  const s = draft.steps[i]; if (!s) return;
  const c = nameChord(s.n), rubs = [];
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
    if (s.n[a] === null || s.n[b] === null) continue;
    const gap = Math.abs(s.n[a] - s.n[b]) % 12, pair = `${WHO[b].toLowerCase()} ${c.names[b]} and ${WHO[a].toLowerCase()} ${c.names[a]}`;
    if (gap === 1) rubs.unshift(['Harsh clash: ' + pair, 1]); else if (gap === 11) rubs.push(['Soft clash: ' + pair, 0]);
  }
  $('#bigchord').textContent = c.name; $('#words').textContent = c.words;
  $('#rub').textContent = rubs.length ? rubs[0][0] : 'No clashes'; $('#rub').className = rubs.length ? rubs[0][1] ? 'hard' : 'gentle' : '';
}

// ---------- Hearing a chord while dragging ----------
class Hold {
  constructor(engine) {
    const ctx = engine.ctx, g = v => { const n = ctx.createGain(); n.gain.value = v; return n; }, lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; this.ctx = ctx;
    this.out = g(0); lp.connect(g(0.36)).connect(this.out); this.out.connect(engine.dry); this.out.connect(g(0.22)).connect(engine.wet);
    this.pipes = WHO.map(() => { const o = ctx.createOscillator(), e = g(0); o.setPeriodicWave(engine.pipe); o.connect(e).connect(lp); o.start(); return { o, e }; });
  }
  sing(notes) {
    const now = this.ctx.currentTime; clearTimeout(this.timer);
    this.pipes.forEach((p, v) => { p.e.gain.setTargetAtTime(notes[v] === null ? 0 : 1, now, 0.02); if (notes[v] !== null) p.o.frequency.setTargetAtTime(hz(notes[v] - 12), now, 0.012); });
    this.out.gain.setTargetAtTime(0.8, now, 0.02);
  }
  rest(after = 700) { clearTimeout(this.timer); this.timer = setTimeout(() => this.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12), after); }
}
function sing(brief) { if (session) return; held ||= new Hold(app.engine()); held.sing(step().n); if (brief) held.rest(); }
function hush() { held?.rest(0); }

// ---------- Playing ----------
function playhead() { const c = app.engine().ctx; return Math.max(0, (c.currentTime - (c.outputLatency || c.baseLatency || 0) - session.t0) % sessionPiece.length); }
function start(from = 0) {
  if (session) session.stop(0.12); else hush();
  sessionPiece = toPiece(draft); const ctx = app.engine().ctx, now = ctx.currentTime;
  if (from >= sessionPiece.chords.at(-1).t + sessionPiece.chords.at(-1).d) from = 0;
  session = app.engine().play(sessionPiece, now + 0.06 - from); session.scheduleTo(now + 3);
  const g = session.out.gain; g.setValueAtTime(0, now); g.linearRampToValueAtTime(sessionPiece.gain, now + 0.1);
  $('#playdraft').setAttribute('aria-pressed', 'true'); $('#playdraft').setAttribute('aria-label', 'Stop'); cancelAnimationFrame(raf); raf = requestAnimationFrame(follow);
}
function stop() { if (!session) return; session.stop(0.6); session = null; cancelAnimationFrame(raf); $('#playdraft').setAttribute('aria-pressed', 'false'); $('#playdraft').setAttribute('aria-label', 'Play from the selected chord'); $('#ph')?.setAttribute('visibility', 'hidden'); if (draft) read(at); }
let lastRead = -1;
function follow() {
  if (!session) return; raf = requestAnimationFrame(follow);
  const t = playhead(), i = chordAt(sessionPiece, t), c = sessionPiece.chords[i], x = xs[i] + clamp((t - c.t) / c.d, 0, 1) * width(draft.steps[i]), ph = $('#ph');
  ph.setAttribute('visibility', 'visible'); ph.setAttribute('transform', `translate(${x} 0)`);
  if (i !== lastRead) { lastRead = i; read(i); }
  if (!drag && (x < roll.scrollLeft + 30 || x > roll.scrollLeft + roll.clientWidth * 0.75)) roll.scrollLeft = x - roll.clientWidth * 0.3;
}
setInterval(() => session?.scheduleTo(app.engine().ctx.currentTime + 3), 250);

// ---------- Hands ----------
const spot = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const goto = i => { at = clamp(i, 0, draft.steps.length - 1); draw(); const x = xs[at]; if (x < roll.scrollLeft + 20) roll.scrollLeft = x - 40; else if (x + width(step()) > roll.scrollLeft + roll.clientWidth - 20) roll.scrollLeft = x + width(step()) - roll.clientWidth + 60; };
svg.addEventListener('pointerdown', e => {
  if (e.button) return;
  const [x, y] = spot(e);
  if (x > total) { drag = { add: true, x: e.clientX, y: e.clientY }; return; }
  const i = xs.findLastIndex(q => q <= x), s = draft.steps[Math.max(0, i)]; if (!s) return;
  at = Math.max(0, i);
  let near = 1e9; s.n.forEach((n, v) => { const d = Math.abs((n === null ? hgt - 22 : yOf(n)) - y); if (d < near && (n !== null || v === who)) { near = d; who = v; } });
  drag = { y: e.clientY, from: s.n[who], before: copy(draft), moved: false }; svg.setPointerCapture(e.pointerId); draw();
});
svg.addEventListener('pointermove', e => {
  if (!drag || drag.add || drag.from === null) return;
  const per = (hgt - TOP - BOTTOM) / (span[1] - span[0]), n = clamp(drag.from + Math.round((drag.y - e.clientY) / per), Math.ceil(span[0]), Math.floor(span[1]));
  if (n === step().n[who]) return;
  drag.moved = true; step().n[who] = n; draw(); sing();
});
function drop(e) {
  const d = drag; drag = null; if (!d || !draft) return;
  if (d.add) { if (e.type === 'pointerup' && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12) add(); return; }
  if (d.moved && step().n[who] !== d.from) change(null, d.before);
  if (e.type === 'pointerup') sing(true); else hush();
  held?.rest();
}
svg.addEventListener('pointerup', drop); svg.addEventListener('pointercancel', drop);
function add() { change(() => { const s = copy(draft.steps.at(-1)); delete s.again; draft.steps.push(s); at = draft.steps.length - 1; }); goto(at); }
const nudge = by => { const n = step().n[who]; if (n === null) return; change(() => step().n[who] = clamp(n + by, LOW, HIGH)); sing(true); };
const length = by => change(() => { const d = step().d; step().d = clamp(by > 0 ? (d < 1 ? 1 : Math.floor(d) + 1) : (d <= 1 ? 0.5 : Math.ceil(d) - 1), 0.5, 16); });
const act = {
  up: () => nudge(1), down: () => nudge(-1), shorter: () => length(-1), longer: () => length(1), undo: back, done: close,
  mute: () => { change(() => { const s = step(); if (s.n[who] !== null) s.n[who] = null; else s.n[who] = draft.steps[at - 1]?.n[who] ?? draft.steps.find(q => q.n[who] !== null)?.n[who] ?? [50, 57, 65, 74][who]; }); sing(true); },
  again: () => change(() => { const s = step(); s.again ||= [false, false, false, false]; s.again[who] = !s.again[who]; }),
  split: () => change(() => { const s = step(), half = copy(s); s.d /= 2; half.d = s.d; delete half.again; draft.steps.splice(at + 1, 0, half); at++; }),
  dupe: () => change(() => { const s = copy(step()); delete s.again; draft.steps.splice(at + 1, 0, s); at++; }),
  remove: () => change(() => draft.steps.splice(at, 1)),
  playdraft: () => { if (session) stop(); else start(toPiece(draft).chords[at].t); },
  copytext: async () => {
    const text = `${draft.name}, ${draft.bpm} beats a minute (beats, chord, pink, orange, yellow, white)\n` + draft.steps.map(s => { const c = nameChord(s.n); return [+s.d.toFixed(2), c.name.replace(/ /g, ''), ...s.n.map((n, v) => n === null ? '-' : c.names[v] + (Math.floor((n - (c.names[v].endsWith('♯') ? 1 : c.names[v].endsWith('♭') ? -1 : 0)) / 12) - 1) + (s.again?.[v] ? '*' : ''))].join(' '); }).join('\n');
    try { await navigator.clipboard.writeText(text); $('#copytext').textContent = 'Copied'; } catch { $('#copytext').textContent = 'Couldn’t copy'; }
    setTimeout(() => $('#copytext').textContent = 'Copy as text', 1600);
  },
  scrap: () => {
    const b = $('#scrap'); if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Really delete?'; setTimeout(() => { b.dataset.sure = ''; b.textContent = 'Delete track'; }, 2600); return; }
    b.dataset.sure = ''; b.textContent = 'Delete track'; tracks = tracks.filter(t => t.id !== draft.id); save(); app.removePiece(draft.id); touched = false; close();
  }
};
Object.keys(act).forEach(id => $('#' + id).addEventListener('click', act[id]));
$('#trackname').addEventListener('change', e => { const name = e.target.value.trim() || 'My track'; e.target.value = name; if (name !== draft.name) change(() => draft.name = name); });
$('#speed').addEventListener('change', e => change(() => draft.bpm = +e.target.value));
E.addEventListener('keydown', e => {
  e.stopPropagation(); if (e.target.tagName === 'INPUT') { if (e.key === 'Enter') e.target.blur(); return; }
  const k = e.key, on = document.activeElement === svg || !document.activeElement || document.activeElement === document.body;
  if ((e.metaKey || e.ctrlKey) && k === 'z') { e.preventDefault(); back(); }
  else if (k === 'Escape') close();
  else if (on && k === 'ArrowUp') { e.preventDefault(); nudge(1); } else if (on && k === 'ArrowDown') { e.preventDefault(); nudge(-1); }
  else if (on && k === 'ArrowLeft') { e.preventDefault(); goto(at - 1); } else if (on && k === 'ArrowRight') { e.preventDefault(); goto(at + 1); }
  else if (on && k === ' ') { e.preventDefault(); act.playdraft(); } else if ('1234'.includes(k)) { who = +k - 1; draw(); }
});
new ResizeObserver(() => { if (draft) draw(); }).observe(roll);
$('#newtrack').addEventListener('click', () => { app.engine().ctx.resume(); open(null); });
$('#edit').addEventListener('click', () => { app.engine().ctx.resume(); open(app.current()); });
}
