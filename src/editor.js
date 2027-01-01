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
  return prepare({ id: t.id, mood: t.name, line: 'Made by you', about: 'Your own track, saved on this device', own: true, backdrop: t.backdrop || null, beat: 60 / t.bpm, glide: t.glide ?? 0.4, vib: t.vib || [5.5, 28], lead: 2, sound: Object.keys(INSTRUMENTS).includes(t.sound) ? t.sound : 'organ', drama: t.drama || 0, replay: !!t.replay, wet: t.wet ?? 0.34, gain: t.gain ?? 1, colors: COLORS, steps: t.steps });
}
const BUILTIN = new Set(PIECES.map(p => p.id)); // prebuilt tracks can be duplicated, never edited or deleted
const newId = () => 'my-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const fromPiece = p => ({ id: p.id, name: p.mood, bpm: 60 / p.beat, ...(p.replay ? { replay: true } : {}), sound: p.sound === 'original' ? p.near : p.sound || 'organ', drama: p.drama || 0, backdrop: p.backdrop || null, glide: p.glide, vib: p.vib, wet: p.wet, gain: p.gain, steps: p.chords.map(c => ({ d: +(c.d / p.beat).toFixed(3), n: [...c.notes], ...(c.again ? { again: [...c.again] } : {}) })) });
const trackOf = id => copy(tracks.find(t => t.id === id) || fromPiece(PIECES.find(p => p.id === id)));
const valid = t => t && t.id && Array.isArray(t.steps) && t.steps.length && t.steps.every(s => s.d > 0 && Array.isArray(s.n) && s.n.length === 4);
// What a track sounds like and is called, for telling whether anything really changed.
const mark = t => JSON.stringify([t.name, +t.bpm.toFixed(3), !!t.replay, t.backdrop || null, t.sound || 'organ', t.drama || 0, t.steps.map(s => [+s.d.toFixed(3), s.n, s.again?.some(Boolean) ? s.again : 0])]);
tracks = tracks.filter(valid); tracks.forEach(t => { if (t.sky === 'desert' && t.backdrop === undefined) t.backdrop = 'desert'; delete t.sky; });
// For a short while prebuilt tracks could be edited in place. Any such version is kept, as a track of your own.
if (tracks.some(t => BUILTIN.has(t.id))) { tracks.forEach(t => { if (BUILTIN.has(t.id)) { t.id = newId(); t.name = ('My ' + t.name).slice(0, 24); } }); save(); }
tracks.forEach(t => app.setPiece(toPiece(t)));

const E = $('#editor'), roll = $('#roll'), svg = $('#rollart'), barart = $('#barart');
let draft = null, base = '', at = 0, who = 3, undo = [], session = null, sessionPiece = null, held = null, raf = 0;
let pos = 0;               // where the bar is, in beats from the start
let cam = 0, camTo = null; // how far the roll is scrolled, and where it is gliding to
let tone = null;           // the one name each pitch goes by in this track
let fresh = null;          // a step that was just added, so it can flash
let hand = null, fling = 0, letGo = 0, span = null;
const step = () => draft.steps[at];

const DRAFT = 'glass-chords-draft'; // unsaved work, so a phone closing the app mid-edit loses nothing
const changed = () => mark(draft) !== base;
function open(track, was = mark(track), isNew = false) {
  app.halt(0.5); draft = track; base = was;
  undo = []; at = 0; who = 3; pos = cam = fling = 0; camTo = null; span = null; draft.isNew = isNew;
  E.hidden = false; app.setEditing(true, [...E.querySelectorAll('[data-pane]')]); dress(true);
  $('#trackname').value = draft.name; showSpeed(); draw(); status(); svg.focus({ preventScroll: true });
  cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(tick);
}
const startNew = () => open({ id: newId(), name: 'My track', bpm: 66, steps: [1, 2, 3, 4].map(() => ({ d: 4, n: [50, 57, 65, 74] })) }, undefined, true);
function close() {
  app.closeSounds(); stop(); held?.hush(); cancelAnimationFrame(raf); hand = null;
  try { localStorage.removeItem(DRAFT); } catch {}
  E.hidden = true; app.setEditing(false); app.showSky(null); draft = null;
}
async function cancel() {
  if (changed() && !await ask('Discard your changes?', draft.isNew ? `“${draft.name}” won’t be kept.` : `“${draft.name}” will go back to how it was before you opened it.`, 'Discard', 'Keep editing')) return;
  if (draft) close();
}
async function store() {
  const { isNew, ...t } = copy(draft);
  if (isNew || changed()) {
    const before = tracks;
    tracks = tracks.some(q => q.id === t.id) ? tracks.map(q => q.id === t.id ? t : q) : [...tracks, t];
    save(); if (!saving) { tracks = before; ask('Couldn’t save', 'This browser isn’t letting the app store anything. Copy the track as text to keep it.', 'OK'); return; }
    app.setPiece(toPiece(t));
  }
  close();
}
// The row of backdrops at the top. It belongs to the track like everything else here: undo, Cancel and Save all cover it.
const row = $('#scenery');
row.innerHTML = app.SCENES.map(([id, name, look]) => `<button type="button" data-scene="${id}" aria-label="${name}" title="${name}" aria-pressed="false"><i${look ? ` style="background-image:${look}"` : ' class="none"'}></i></button>`).join('');
function dress(reveal) {
  app.showSky(draft); let on = null; row.querySelectorAll('button').forEach(b => { const is = b.dataset.scene === (draft.backdrop || ''); b.setAttribute('aria-pressed', is); if (is) on = b; });
  if (reveal && on) row.scrollLeft = on.offsetLeft - row.clientWidth / 2 + on.offsetWidth / 2;
}
row.addEventListener('click', e => {
  const b = e.target.closest('[data-scene]'); if (!b || b.dataset.scene === (draft.backdrop || '')) return;
  undo.push(copy(draft)); draft.backdrop = b.dataset.scene || null; dress(); status(); labels(); // nothing you can hear changed, so the music plays on
  if (!draft.backdrop) app.tell('Same backdrop as the app');
});
function status() {
  const now = changed(); $('#saved').textContent = now ? 'Not saved yet' : draft.isNew ? 'New track' : 'No changes';
  try { if (now) localStorage.setItem(DRAFT, JSON.stringify({ draft, base })); else localStorage.removeItem(DRAFT); } catch {}
}
// One small dialog for every "are you sure", and for naming things: with `name` it holds a text box and gives back what was typed.
function ask(title, text, yes, no, name) {
  const box = $('#ask'); $('#asktitle').textContent = title; $('#asktext').textContent = text; $('#yes').textContent = yes; $('#no').textContent = no || ''; $('#no').hidden = !no;
  const typed = $('#newname'), naming = name !== undefined; typed.hidden = !naming; $('#asktext').hidden = !text; typed.value = name || '';
  box.returnValue = ''; box.showModal(); if (naming) { typed.focus(); typed.select(); } else (no ? $('#no') : $('#yes')).focus();
  return new Promise(done => box.addEventListener('close', () => done(box.returnValue === 'yes' && (naming ? typed.value.trim() : true)), { once: true }));
}
$('#ask').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && e.target.id === 'newname') { e.preventDefault(); $('#ask').close('yes'); } });
$('#yes').addEventListener('click', () => $('#ask').close('yes')); $('#no').addEventListener('click', () => $('#ask').close(''));
// Every change goes through here: remember the old version, change, save, redraw, and keep the music going.
function change(fn, before = copy(draft)) {
  undo.push(before); if (undo.length > 100) undo.shift();
  const was = at, seen = X[at] - cam; fn?.(); settle(seen, was);
}
function back() { if (!undo.length) return; const was = at, seen = X[at] - cam; draft = undo.pop(); $('#trackname').value = draft.name; showSpeed(); settle(seen, was); }
function settle(seen, was) {
  at = clamp(at, 0, draft.steps.length - 1); status(); draw();
  if (!session) cam = clamp(X[Math.min(was, draft.steps.length - 1)] - seen, 0, camMax()); // nothing jumps; if a new chord got picked, the roll then glides over to it
  dress(); pos = Math.min(pos, beats()); show(at); if (session) start(pos);
}
// The slider runs from 40 to 600 with equal steps feeling equally faster. Typing the number goes down to 20.
const SLOW = 40, FAST = 600, slideTo = bpm => 1000 * Math.log(bpm / SLOW) / Math.log(FAST / SLOW), slidBpm = () => { const b = SLOW * (FAST / SLOW) ** ($('#speed').value / 1000); return b < 200 ? Math.round(b) : Math.round(b / 5) * 5; };
const showSpeed = () => { $('#speed').value = slideTo(draft.bpm); $('#bpm').value = Math.round(draft.bpm); };

// ---------- Drawing ----------
const RULER = 34, FOOT = 20;
let X = [0], ppb = 24, wide = 300, hgt = 300; // X: left edge of each step. ppb: pixels per beat, the same everywhere, so scrolling is even
const beats = () => draft.steps.reduce((a, s) => a + s.d, 0);
const xOf = b => 18 + b * ppb, beatAt = x => clamp((x - 18) / ppb, 0, beats()), stepAt = b => { let i = 0, t = 0; while (i < draft.steps.length - 1 && b >= t + draft.steps[i].d - 1e-6) t += draft.steps[i++].d; return i; };
const startOf = i => draft.steps.slice(0, i).reduce((a, s) => a + s.d, 0);
const yOf = n => RULER + 16 + (span[1] - n) * per(), per = () => (hgt - RULER - FOOT - 32) / (span[1] - span[0]);
const camMax = () => Math.max(0, X.at(-1) + 84 - wide);
const f1 = x => x.toFixed(1);
// Which octave a note is in, counted from how it is spelled (so C♭5 stays a 5, though it sounds as B4).
const octave = (n, name) => Math.floor((n - (name.endsWith('♯') ? 1 : name.endsWith('♭') ? -1 : 0)) / 12) - 1;
// The line one singer draws: flat while holding, a ripple when about to move, then a smooth slide.
// The singers in step i that were already singing just before it, and so can sing again; and whether they all do.
const afresh = i => [0, 1, 2, 3].filter(v => i && draft.steps[i].n[v] !== null && draft.steps[i - 1].n[v] !== null);
const replayed = i => { const all = afresh(i); return !!all.length && all.every(v => draft.steps[i].again?.[v] || (draft.replay && draft.steps[i].n[v] === draft.steps[i - 1].n[v])); };
const resung = (i, v) => draft.replay || draft.steps[i].again?.[v];
function lineOf(v) {
  let d = '';
  draft.steps.forEach((s, i) => {
    const n = s.n[v]; if (n === null) return;
    const xa = X[i], xb = X[i + 1], w = xb - xa, y = yOf(n), prev = i ? draft.steps[i - 1].n[v] : null, next = draft.steps[i + 1], joins = prev !== null && (prev === n || !s.again?.[v]);
    if (!joins) d += `M${f1(xa + 7)} ${f1(y)}`;
    const m = next ? next.n[v] : null, moves = m !== null && m !== n && !next.again?.[v];
    if (moves) {
      const slide = Math.min(20, w * 0.36), from = prev === n ? xa + 24 : xa + Math.max(24, w * 0.48), to = xb - slide;
      if (to - from > 14) { d += `L${f1(from)} ${f1(y)}`; for (let x = from + 1.5; x <= to; x += 1.5) d += `L${f1(x)} ${f1(y + 2.8 * Math.min(1, (x - from) / 14, (to - x) / 6) * Math.sin((x - from) * 0.55))}`; }
      d += `L${f1(to)} ${f1(y)}C${f1(xb - slide * 0.45)} ${f1(y)} ${f1(xb - slide * 0.55)} ${f1(yOf(m))} ${f1(xb)} ${f1(yOf(m))}`;
    } else d += `L${f1(m !== n ? xb - 7 : xb)} ${f1(y)}`;
  });
  return d;
}
function draw() {
  tone = trackNames(draft.steps);
  wide = roll.clientWidth; hgt = Math.max(170, roll.clientHeight);
  ppb = clamp(44 / Math.min(...draft.steps.map(s => s.d)), 24, 64);
  X = [18]; draft.steps.forEach(s => X.push(X.at(-1) + s.d * ppb));
  const all = draft.steps.flatMap(s => s.n).filter(n => n !== null), lo = Math.min(...all, 60) - 3, hi = Math.max(...all, 60) + 4;
  span = span ? [Math.min(span[0], Math.max(LOW, lo)), Math.max(span[1], Math.min(HIGH, hi))] : [Math.max(LOW, lo), Math.min(HIGH, hi)];
  const end = X.at(-1), rows = [], out = [];
  for (let n = Math.ceil(span[0]); n <= span[1]; n++) {
    if ([1, 3, 6, 8, 10].includes(pc(n))) rows.push(`<rect x="0" width="${wide * 3}" y="${f1(yOf(n) - per() / 2)}" height="${f1(per())}" fill="#fff" fill-opacity=".028"/>`);
    if (pc(n) === 0) rows.push(`<line x1="0" x2="${wide * 3}" y1="${f1(yOf(n))}" y2="${f1(yOf(n))}" stroke="#fff" stroke-opacity=".13"/>`);
  }
  let t = 0, shown = '';
  draft.steps.forEach((s, i) => {
    const x = X[i], w = X[i + 1] - x, c = nameChord(s.n, tone);
    if (i === at) out.push(`<rect x="${f1(x + 1)}" y="${RULER}" width="${f1(w - 2)}" height="${hgt - RULER - FOOT}" rx="14" fill="url(#pick)" stroke="#fff" stroke-opacity=".28"/>`);
    else if (i) out.push(`<line x1="${f1(x)}" x2="${f1(x)}" y1="${RULER + 6}" y2="${hgt - FOOT - 6}" stroke="#fff" stroke-opacity=".10"/>`);
    for (let b = 0; b < s.d; b++) out.push(`<line x1="${f1(x + b * ppb)}" x2="${f1(x + b * ppb)}" y1="${RULER - (b ? 5 : 9)}" y2="${RULER - 1}" stroke="#fff" stroke-opacity="${b ? 0.28 : 0.6}"/>`);
    out.push(`<text x="${f1(x + 12)}" y="20" fill="#fff" fill-opacity="${i === at ? 1 : c.name === shown ? 0.42 : 0.72}" font-size="14" font-weight="600">${c.name}</text>`);
    shown = c.name; t += s.d;
  });
  for (let v = 0; v < 4; v++) { const d = lineOf(v); if (d) out.push(`<g fill="none" stroke="${COLORS[v]}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke-width="15" stroke-opacity=".10"/><path d="${d}" stroke-width="8" stroke-opacity=".20"/><path d="${d}" stroke-width="3.2"/></g>`); }
  draft.steps.forEach((s, i) => {
    const names = nameChord(s.n, tone).names, cx = f1(X[i] + 14);
    s.n.forEach((n, v) => {
      const on = i === at && v === who, y = f1(n === null ? hgt - FOOT - 18 : yOf(n));
      if (n === null) { if (on) out.push(`<circle cx="${cx}" cy="${y}" r="12" fill="none" stroke="${COLORS[v]}" stroke-width="2" stroke-dasharray="3 4.5"/>`); return; }
      if (on) out.push(`<circle cx="${cx}" cy="${y}" r="20" fill="${COLORS[v]}" fill-opacity=".28" stroke="#fff" stroke-width="2"/>`);
      if (i && draft.steps[i - 1].n[v] !== null && (draft.steps[i].again?.[v] || (draft.replay && draft.steps[i - 1].n[v] === n))) out.push(`<circle cx="${cx}" cy="${y}" r="18" fill="none" stroke="${COLORS[v]}" stroke-width="2" stroke-opacity=".75"/>`); // sung again
      out.push(`<circle class="dot" data-i="${i}" data-v="${v}" cx="${cx}" cy="${y}" r="14.5" fill="${COLORS[v]}"/><text x="${cx}" y="${f1(+y + 4.2)}" text-anchor="middle" font-size="${names[v].length > 1 ? 11 : 12.5}" font-weight="600" fill="#1a1030">${names[v]}<tspan font-size="${names[v].length > 1 ? 10 : 11}">${octave(n, names[v])}</tspan></text>`);
    });
  });
  out.push(`<rect x="${f1(end + 14)}" y="${RULER + 6}" width="46" height="${hgt - RULER - FOOT - 12}" rx="16" fill="url(#pick)" stroke="#fff" stroke-opacity=".22"/><path d="M${f1(end + 37)} ${hgt / 2 - 3}v20m-10-10h20" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`);
  if (fresh !== null) out.push(`<rect class="fresh" x="${f1(X[fresh] + 1)}" y="${RULER}" width="${f1(X[fresh + 1] - X[fresh] - 2)}" height="${hgt - RULER - FOOT}" rx="14" fill="#fff"/>`);
  $('#count').textContent = `Chord ${at + 1} of ${draft.steps.length}`; if (fresh !== null) { const c = $('#count'); c.classList.remove('bump'); c.offsetWidth; c.classList.add('bump'); } fresh = null;
  const foot = hgt - 4;
  svg.setAttribute('width', wide * 3); barart.setAttribute('height', hgt); svg.setAttribute('height', hgt);
  svg.innerHTML = `<defs><linearGradient id="pick" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".20"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity=".13"/></linearGradient></defs>
<g>${rows.join('')}</g><line x1="0" x2="${wide * 3}" y1="${RULER}" y2="${RULER}" stroke="#fff" stroke-opacity=".16"/><g id="cam">${out.join('')}</g>`;
  barart.innerHTML = `<g transform="translate(12 0)"><path d="M0 14V${foot - 12}" stroke="#fff" stroke-width="9" stroke-opacity=".16" stroke-linecap="round"/><path d="M0 12V${foot - 10}" stroke="#fff" stroke-width="2.2"/><path d="M-8 4H8L0 16Z M-8 ${foot}H8L0 ${foot - 12}Z" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></g>`;
  place(true); if (!session) read(at); labels();
}
// The drawing is three screens wide and slides as one finished picture; it is only drawn again when the view nears its end.
// The bar is a picture of its own on top. So scrolling and playing cost next to nothing.
let from = 0;
function place(fresh) {
  if (fresh || Math.abs(cam - from - wide) > wide * 0.85) { from = Math.round(cam - wide); $('#cam')?.setAttribute('transform', `translate(${-from} 0)`); }
  svg.style.transform = `translate3d(${(from - cam).toFixed(2)}px,0,0)`; barart.style.transform = `translate3d(${(xOf(pos) - cam - 12).toFixed(2)}px,0,0)`;
}
app.look = () => ({ cam, bar: xOf(pos) }); // for the tests
function labels() {
  const n = step().n[who], prev = at ? draft.steps[at - 1].n[who] : null, same = n !== null && prev === n;
  $('#who').style.background = COLORS[who]; $('#whatnote').textContent = `${WHO[who]} ${n === null ? 'off' : (x => x + octave(n, x))(nameChord(step().n, tone).names[who])}`;
  $('#mute span').textContent = n === null ? 'Bring back' : 'Silence'; $('#up').disabled = n === null || n >= HIGH; $('#down').disabled = n === null || n <= LOW;
  $('#again').setAttribute('aria-pressed', replayed(at));
  $('#voice span').textContent = INSTRUMENTS[draft.sound || 'organ'].name; $('#replay').setAttribute('aria-checked', !!draft.replay);
  const d = +step().d.toFixed(2); $('#beats b').textContent = d; $('#beats span').textContent = d === 1 ? 'beat' : 'beats';
  $('#shorter').disabled = step().d <= 0.5; $('#longer').disabled = step().d >= 16; $('#split').disabled = step().d < 1; $('#remove').disabled = draft.steps.length < 2; $('#undo').disabled = !undo.length;
}
// The big chord name, plus who is grinding against whom.
function read(i) {
  const s = draft.steps[i]; if (!s) return;
  const c = nameChord(s.n, tone), rubs = [];
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
    if (s.n[a] === null || s.n[b] === null) continue;
    const gap = Math.abs(s.n[a] - s.n[b]) % 12, pair = `${WHO[b].toLowerCase()} ${c.names[b]} and ${WHO[a].toLowerCase()} ${c.names[a]}`;
    if (gap === 1) rubs.unshift(['Harsh clash: ' + pair, 1]); else if (gap === 11) rubs.push(['Soft clash: ' + pair, 0]);
  }
  $('#bigchord').textContent = c.name; $('#bigchord').className = c.name.length > 7 ? 'long' : c.name.length > 5 ? 'mid' : ''; $('#words').textContent = c.words;
  $('#rub').textContent = rubs.length ? rubs[0][0] : 'No clashes'; $('#rub').className = rubs.length ? rubs[0][1] ? 'hard' : 'gentle' : '';
}


// ---------- Hearing the one note you are moving ----------
class Solo {
  constructor(engine, sound) {
    const ctx = this.ctx = engine.ctx, g = v => { const n = ctx.createGain(); n.gain.value = v; return n; }; Object.assign(this, { engine, sound, inst: INSTRUMENTS[sound] });
    this.out = g(sound === 'organ' ? 0 : 0.9 * this.inst.level); this.out.connect(engine.dry); this.out.connect(g(0.2)).connect(engine.wet);
    if (sound === 'organ') { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; this.o = ctx.createOscillator(); this.o.setPeriodicWave(engine.pipe); this.o.connect(lp).connect(g(0.42)).connect(this.out); this.o.start(); }
  }
  sing(n) {
    const now = this.ctx.currentTime; clearTimeout(this.timer);
    if (this.o) { this.o.frequency.setTargetAtTime(hz(n - 12), now, 0.008); this.out.gain.setTargetAtTime(0.9, now, 0.015); }
    else { this.hush(); const { src, gain, begin } = this.engine.sample(this.sound, n), env = this.ctx.createGain(); env.gain.setValueAtTime(gain, now); src.connect(env).connect(this.out); begin(now, this.inst.struck ? 0 : 0.05); this.note = { src, env }; src.addEventListener('ended', () => env.disconnect()); }
    this.timer = setTimeout(() => this.hush(), this.inst.struck ? 2200 : 750);
  }
  hush() {
    clearTimeout(this.timer); const now = this.ctx.currentTime;
    if (this.o) return this.out.gain.setTargetAtTime(0, now, 0.1);
    if (this.note) { this.note.env.gain.setTargetAtTime(0, now, 0.1); this.note.src.stop(now + 0.8); this.note = null; }
  }
}
function solo() {
  const n = step().n[who]; if (session || n === null) return; const engine = app.engine(); engine.ctx.resume();
  const sound = draft.sound || 'organ'; if (!engine.ready(sound)) return void engine.load(sound).then(() => { if (draft?.sound === sound) solo(); }, () => {});
  if (held?.sound !== sound) { held?.hush(); held = new Solo(engine, sound); } held.sing(n);
}

// ---------- Playing ----------
function playhead() { const c = app.engine().ctx; const t = Math.max(0, c.currentTime - (c.outputLatency || c.baseLatency || 0) - session.t0); return sessionPiece.passes > 1 ? t % sessionPiece.length : t; }
let wanted = 0; // the newest request to play; anything older that was still loading gives up
const showPlaying = on => { $('#playdraft').setAttribute('aria-pressed', on); $('#playdraft').setAttribute('aria-label', on ? 'Pause' : 'Play from the bar'); };
function start(from = 0) {
  const mine = ++wanted, piece = toPiece(draft); app.engine().ctx.resume(); if (from >= beats() - 0.05) from = 0; pos = from; showPlaying(true);
  app.whenReady(piece, () => {
    if (mine !== wanted || !draft) return;
    if (session) session.stop(0.25); else held?.hush();
    const now = app.engine().ctx.currentTime; sessionPiece = piece; session = app.engine().play(piece, now + 0.05 - from * 60 / draft.bpm); session.scheduleTo(now + 3);
    const g = session.out.gain; g.setValueAtTime(0, now); g.linearRampToValueAtTime(piece.gain, now + 0.08);
  });
}
function stop(fade = 0.4) { wanted++; showPlaying(false); if (!session) return; session.stop(fade); session = null; if (draft) read(at); }
setInterval(() => {
  if (!session) return; if (!session.over) return session.scheduleTo(app.engine().ctx.currentTime + 3);
  stop(1.4); if (hand) return; pos = 0; at = 0; draw(); camTo = 0; // the song is done: back to the top, ready to play again
}, 250);
app.onLoop = turned => { if (!session) return; if (turned) { session = app.engine().carryOn(session); } else session.setPasses(); };
app.keepScene = (id, backdrop) => { const t = tracks.find(q => q.id === id); if (t) { t.backdrop = backdrop; save(); } };
app.keepOwn = (id, sound, drama) => { const t = tracks.find(q => q.id === id); if (t) { t.sound = sound; t.drama = drama; save(); } };
// Runs every frame: the bar follows the music, and the roll follows the bar.
let last = 0, lastRead = -1;
function tick(ms) {
  if (!draft) return; raf = requestAnimationFrame(tick);
  const dt = Math.min(0.05, (ms - last) / 1000 || 0.016); last = ms;
  if (session && hand?.kind !== 'bar') {
    pos = Math.min(beats(), playhead() * draft.bpm / 60); const i = stepAt(pos); if (i !== lastRead) { lastRead = i; read(i); }
    if (!hand && !fling && ms - letGo > 900) { const want = clamp(xOf(pos) - wide * 0.38, 0, camMax()), gap = want - cam; cam += Math.abs(gap) < 1.5 ? gap : gap * (1 - Math.exp(-dt * 7)); }
  } else lastRead = -1;
  if (hand?.kind === 'bar') { // dragging the bar into an edge keeps the roll moving under it
    const x = hand.x, push = x < 44 ? x - 44 : x > wide - 44 ? x - wide + 44 : 0; if (push) { cam = clamp(cam + push * dt * 9, 0, camMax()); pos = beatAt(x + cam - hand.grab); peek(); }
  }
  if (fling) { cam = clamp(cam + fling * dt, 0, camMax()); fling *= Math.exp(-dt * 3.6); letGo = ms; if (Math.abs(fling) < 12 || cam === 0 || cam === camMax()) fling = 0; }
  if (camTo !== null && !hand) { cam += (camTo - cam) * (1 - Math.exp(-dt * 11)); if (Math.abs(camTo - cam) < 0.5) { cam = camTo; camTo = null; } }
  place();
}
const peek = () => { const i = stepAt(pos); if (i !== lastRead) { lastRead = i; read(i); } };

// ---------- Hands ----------
// Empty space only ever scrolls. A note moves only when the finger starts on it and goes up or down.
// The bar is grabbed by its line, its caps, or anywhere along the ruler.
const spot = e => { const r = roll.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function show(i) { const a = X[i] - 24, b = X[i + 1] + 24; if (session) return; if (a < cam) camTo = clamp(a, 0, camMax()); else if (b > cam + wide) camTo = clamp(Math.min(a, b - wide), 0, camMax()); }
const goto = i => { at = clamp(i, 0, draft.steps.length - 1); draw(); show(at); };
function noteUnder(x, y, reach) {
  let best = null, near = reach;
  draft.steps.forEach((s, i) => s.n.forEach((n, v) => { if (n === null) return; const d = Math.hypot(X[i] + 14 - cam - x, yOf(n) - y) - (i === at && v === who ? 4 : 0); if (d < near) { near = d; best = { i, v }; } }));
  return best;
}
svg.addEventListener('pointerdown', e => {
  if (e.button || hand) return;
  const [x, y] = spot(e), touch = e.pointerType !== 'mouse', bx = xOf(pos) - cam; fling = 0; camTo = null; svg.setPointerCapture(e.pointerId);
  hand = { id: e.pointerId, kind: 'wait', x, y, x0: x, y0: y, cam0: cam, note: y > RULER ? noteUnder(x, y, touch ? 25 : 17) : null, onBar: Math.abs(x - bx) < (touch ? 18 : 10), grab: 0, trail: [[e.timeStamp, x]] };
  if (y <= RULER) takeBar(Math.abs(x - bx) < 22 ? x - bx : 0);
});
function takeBar(grab) { hand.kind = 'bar'; hand.grab = grab; hand.resume = !!session; stop(0.12); pos = beatAt(hand.x + cam - grab); peek(); place(); }
svg.addEventListener('pointermove', e => {
  if (!hand || e.pointerId !== hand.id) return;
  const [x, y] = spot(e), dx = x - hand.x0, dy = y - hand.y0; hand.x = x; hand.y = y;
  if (hand.kind === 'wait') {
    if (Math.hypot(dx, dy) < (e.pointerType === 'mouse' ? 4 : 8)) return;
    const upright = Math.abs(dy) > Math.abs(dx) * 1.2;
    if (hand.note && upright) { at = hand.note.i; who = hand.note.v; Object.assign(hand, { kind: 'note', y0: y, from: step().n[who], before: copy(draft) }); draw(); }
    else if (hand.onBar && !upright) takeBar(hand.x0 - (xOf(pos) - cam));
    else { hand.kind = 'pan'; hand.x0 = x; hand.cam0 = cam; }
  }
  if (hand.kind === 'pan') { cam = clamp(hand.cam0 - (x - hand.x0), 0, camMax()); hand.trail.push([e.timeStamp, x]); while (hand.trail.length > 2 && e.timeStamp - hand.trail[0][0] > 90) hand.trail.shift(); }
  else if (hand.kind === 'bar') { pos = beatAt(x + cam - hand.grab); peek(); }
  else if (hand.kind === 'note') {
    const n = clamp(hand.from + Math.round((hand.y0 - y) / per()), Math.ceil(span[0]), Math.floor(span[1]));
    if (n !== step().n[who]) { step().n[who] = n; draw(); solo(); }
  }
});
function release(e) {
  if (!hand || e.pointerId !== hand.id) return;
  const h = hand, ok = e.type === 'pointerup'; hand = null; letGo = performance.now(); if (!draft) return;
  if (h.kind === 'note') { if (step().n[who] !== h.from) change(null, h.before); }
  else if (h.kind === 'bar') { if (h.resume) start(pos); else { at = stepAt(pos); draw(); } letGo = 0; }
  else if (h.kind === 'pan') { const [t0, x0] = h.trail[0], dt = (e.timeStamp - t0) / 1000; if (ok && dt > 0.01) fling = clamp(-(h.x - x0) / dt, -3200, 3200); if (Math.abs(fling) < 60) fling = 0; }
  else if (ok) {
    const x = h.x + cam;
    if (h.note) { at = h.note.i; who = h.note.v; draw(); solo(); }
    else if (x > X.at(-1) + 8) add();
    else { at = clamp(X.findLastIndex(q => q <= x), 0, draft.steps.length - 1); if (!session) pos = startOf(at); draw(); }
  }
}
svg.addEventListener('pointerup', release); svg.addEventListener('pointercancel', release);
roll.addEventListener('wheel', e => { e.preventDefault(); fling = 0; camTo = null; letGo = performance.now(); cam = clamp(cam + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY), 0, camMax()); }, { passive: false });

function add() { change(() => { const s = copy(draft.steps.at(-1)); delete s.again; draft.steps.push(s); fresh = at = draft.steps.length - 1; }); }
const nudge = by => { const n = step().n[who]; if (n === null) return; change(() => step().n[who] = clamp(n + by, LOW, HIGH)); solo(); };
const length = by => change(() => { const d = step().d; step().d = clamp(by > 0 ? (d < 1 ? 1 : Math.floor(d) + 1) : (d <= 1 ? 0.5 : Math.ceil(d) - 1), 0.5, 16); });
const act = {
  up: () => nudge(1), down: () => nudge(-1), shorter: () => length(-1), longer: () => length(1), undo: back, cancel, store,
  mute: () => { change(() => { const s = step(); if (s.n[who] !== null) s.n[who] = null; else s.n[who] = draft.steps[at - 1]?.n[who] ?? draft.steps.find(q => q.n[who] !== null)?.n[who] ?? [50, 57, 65, 74][who]; }); solo(); },
  voice: () => app.openSounds($('#voice'), draft.name, draft.sound || 'organ', draft.drama || 0, (sound, drama) => { change(() => { draft.sound = sound; draft.drama = drama; }); solo(); }),
  replay: () => change(() => draft.replay = !draft.replay),
  // Every singer in this measure sings its note afresh, held or not.
  again: () => {
    const who4 = afresh(at); if (!who4.length) return app.tell(at ? 'Nothing here to replay' : 'The first measure always starts fresh');
    if (draft.replay && who4.every(v => step().n[v] === draft.steps[at - 1].n[v])) return app.tell('Replay held already does this');
    change(() => { const on = !replayed(at); step().again = [0, 1, 2, 3].map(v => on && who4.includes(v)); });
  },
  split: () => change(() => { const s = step(), half = copy(s); s.d /= 2; half.d = s.d; delete half.again; draft.steps.splice(at + 1, 0, half); fresh = ++at; }),
  dupe: () => change(() => { const s = copy(step()); delete s.again; draft.steps.splice(at + 1, 0, s); fresh = ++at; }),
  remove: () => change(() => draft.steps.splice(at, 1)),
  playdraft: () => { if ($('#playdraft').getAttribute('aria-pressed') === 'true') stop(); else { letGo = 0; start(pos); } },
  rewind: () => { letGo = 0; at = 0; draw(); if (!session) camTo = 0; start(0); },
  copytext: async () => {
    const text = `${draft.name}, ${Math.round(draft.bpm)} beats a minute${draft.replay ? ', held notes replay every step' : ''} (beats, chord, pink, orange, yellow, white)\n` + draft.steps.map(s => { const c = nameChord(s.n, tone); return [+s.d.toFixed(2), c.name.replace(/ /g, ''), ...s.n.map((n, v) => n === null ? '-' : c.names[v] + octave(n, c.names[v]) + (s.again?.[v] ? '*' : ''))].join(' '); }).join('\n');
    try { await navigator.clipboard.writeText(text); $('#copytext').classList.add('done'); $('#saved').textContent = 'Copied as text'; } catch { $('#saved').textContent = 'Couldn’t copy'; }
    setTimeout(() => { $('#copytext').classList.remove('done'); if (draft) status(); }, 1600);
  },
};
// A tapped button lights up white, and stays lit just long enough to see from under a finger.
let lit = null, litAt = 0;
const dim = () => { const b = lit; lit = null; if (b) setTimeout(() => { if (b !== lit) b.classList.remove('hit'); }, Math.max(0, 170 - (performance.now() - litAt))); };
E.addEventListener('pointerdown', e => { const b = e.target.closest('button'); dim(); if (b && !b.disabled) { lit = b; litAt = performance.now(); b.classList.add('hit'); } });
['pointerup', 'pointercancel'].forEach(n => addEventListener(n, dim));
Object.keys(act).forEach(id => $('#' + id).addEventListener('click', act[id]));
$('#pencil').addEventListener('click', () => { $('#trackname').focus(); $('#trackname').select(); });
$('#trackname').addEventListener('change', e => { const name = e.target.value.trim() || 'My track'; e.target.value = name; if (name !== draft.name) change(() => draft.name = name); });
$('#speed').addEventListener('input', () => $('#bpm').value = slidBpm());
const setSpeed = bpm => { if (bpm && bpm !== Math.round(draft.bpm)) change(() => draft.bpm = bpm); showSpeed(); };
$('#speed').addEventListener('change', () => setSpeed(slidBpm()));
$('#bpm').addEventListener('focus', e => e.target.select());
$('#bpm').addEventListener('change', e => { const typed = parseInt(e.target.value, 10); setSpeed(typed ? clamp(typed, 20, FAST) : 0); });
E.addEventListener('keydown', e => {
  e.stopPropagation(); if (e.target.tagName === 'INPUT') { if (e.key === 'Enter') e.target.blur(); return; }
  const k = e.key, on = document.activeElement === svg || !document.activeElement || document.activeElement === document.body;
  if ((e.metaKey || e.ctrlKey) && k === 'z') { e.preventDefault(); back(); }
  else if (k === 'Escape') cancel();
  else if (on && k === 'ArrowUp') { e.preventDefault(); nudge(1); } else if (on && k === 'ArrowDown') { e.preventDefault(); nudge(-1); }
  else if (on && k === 'ArrowLeft') { e.preventDefault(); goto(at - 1); } else if (on && k === 'ArrowRight') { e.preventDefault(); goto(at + 1); }
  else if (on && k === ' ') { e.preventDefault(); act.playdraft(); } else if ('1234'.includes(k)) { who = +k - 1; draw(); }
});
new ResizeObserver(() => { if (draft) { draw(); cam = clamp(cam, 0, camMax()); } }).observe(roll);
// A small still of the editor, so the section explains itself.
$('#demo').innerHTML = [[118, 134, 118, 112, 118], [92, 84, 92, 84, 92], [62, 54, 44, 54, 62], [30, 30, 20, 34, 24]].map((ys, v) => {
  const x = i => 40 + i * 140; let d = `M-60 ${ys[0]}`; ys.forEach((y, i) => d += `L${x(i) + 88} ${y}` + (i < 4 ? `C${x(i) + 116} ${y} ${x(i) + 112} ${ys[i + 1]} ${x(i + 1)} ${ys[i + 1]}` : ''));
  return `<g fill="none" stroke="${COLORS[v]}" stroke-linecap="round"><path d="${d}" stroke-width="10" stroke-opacity=".16"/><path d="${d}" stroke-width="3"/></g>` + ys.map((y, i) => `<circle cx="${x(i)}" cy="${y}" r="${v === 3 && i === 2 ? 13 : 10}" fill="${COLORS[v]}"/>`).join('');
}).join('') + `<circle cx="320" cy="20" r="17" fill="none" stroke="#fff" stroke-width="2"/><path d="M345 13l6-7 6 7M345 27l6 7 6-7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
$('#newtrack').addEventListener('click', startNew);

// ---------- The three dots on every tile ----------
const menu = $('#menu'); let dots = null;
function shut(focus) { if (menu.hidden) return; menu.hidden = true; dots.setAttribute('aria-expanded', 'false'); if (focus) dots.focus(); }
document.addEventListener('click', e => {
  const b = e.target.closest('.dots'); if (!b) return;
  if (!menu.hidden && dots === b) return shut();
  shut(); dots = b; const id = b.dataset.id, mine = !BUILTIN.has(id);
  $('#change').hidden = $('#rename').hidden = $('#scrap').hidden = !mine; $('#scene').hidden = mine; $('#dupetrack').hidden = PIECES.find(p => p.id === id).era === 1; // five voices don't fit an editor for four
  // your own tracks pick theirs in the editor; prebuilt ones can't open it
  menu.hidden = false; b.setAttribute('aria-expanded', 'true');
  const r = b.getBoundingClientRect(), h = menu.offsetHeight, under = r.bottom + 6 + h < innerHeight - 12;
  menu.style.left = clamp(r.right - menu.offsetWidth, 12, innerWidth - menu.offsetWidth - 12) + 'px'; menu.style.top = (under ? r.bottom + 6 : Math.max(12, r.top - h - 6)) + 'px';
  if (b.matches(':focus-visible')) [...menu.children].find(x => !x.hidden).focus();
});
document.addEventListener('pointerdown', e => { if (!menu.contains(e.target) && !e.target.closest('.dots')) shut(); });
$('#page').addEventListener('scroll', () => shut(), { passive: true }); addEventListener('resize', () => shut());
menu.addEventListener('keydown', e => {
  e.stopPropagation(); if (e.key === 'Escape') return shut(true); if (e.key === 'Tab') return shut();
  const items = [...menu.children].filter(b => !b.hidden), by = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (by) { e.preventDefault(); items[(items.indexOf(document.activeElement) + by + items.length) % items.length].focus(); }
});
const nameOf = id => PIECES.find(p => p.id === id).mood;
const pick = {
  change: id => open(trackOf(id)),
  dupetrack: id => {
    const t = trackOf(id), stem = t.name.replace(/ copy( \d+)?$/, '').slice(0, 16); t.id = newId();
    for (let i = 1; ; i++) { t.name = stem + ' copy' + (i > 1 ? ' ' + i : ''); if (!tracks.some(q => q.name === t.name)) break; }
    tracks.push(t); save(); if (!saving) { tracks.pop(); ask('Couldn’t save', 'This browser isn’t letting the app store anything.', 'OK'); return; }
    app.setPiece(toPiece(t)); app.reveal(t.id);
  },
  scene: id => app.openBackdrops(dots, PIECES.find(p => p.id === id)),
  rename: async id => {
    const name = await ask('Rename track', '', 'Rename', 'Cancel', nameOf(id)), t = tracks.find(q => q.id === id); if (!name || !t || name === t.name) return;
    const was = t.name; t.name = name; save(); if (!saving) { t.name = was; ask('Couldn’t save', 'This browser isn’t letting the app store anything.', 'OK'); return; }
    app.rename(id, name);
  },
  scrap: async id => { if (!await ask('Delete this track?', `“${nameOf(id)}” will be gone for good.`, 'Delete', 'Keep it')) return; tracks = tracks.filter(t => t.id !== id); save(); app.removePiece(id); }
};
Object.keys(pick).forEach(k => $('#' + k).addEventListener('click', () => { const id = dots.dataset.id; shut(); pick[k](id); }));

// ---------- Exporting and importing tracks ----------
// Everything goes into one file, for the person to keep. Importing only ever adds: nothing already here is changed or replaced.
$('#backup').addEventListener('click', async () => {
  const day = new Date(), name = `Glass Chords tracks ${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}.json`;
  const text = JSON.stringify({ app: 'Glass Chords', version: 1, saved: day.toISOString(), tracks, choices: app.choices }, null, 1), file = new File([text], name, { type: 'application/json' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); app.tell('Tracks exported'); return; } catch (e) { if (e.name === 'AbortError') return; } // closed the share sheet; anything else, try a download
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); app.tell('Exported to your downloads');
});
// Rebuilds a track from a file piece by piece, keeping only what makes sense.
function clean(t) {
  if (!valid(t) || !(t.bpm > 0) || t.steps.length > 4000) return null;
  const num = (x, low, high, or) => Number.isFinite(x) ? clamp(x, low, high) : or, vib = Array.isArray(t.vib) ? t.vib : [];
  return {
    id: /^my-[a-z0-9]{1,24}$/.test(t.id) ? t.id : newId(), name: String(t.name || 'My track').slice(0, 24), bpm: clamp(t.bpm, 20, FAST), ...(t.replay ? { replay: true } : {}),
    sound: Object.keys(INSTRUMENTS).includes(t.sound) ? t.sound : 'organ', drama: num(t.drama, 0, 1, 0), backdrop: app.knownScene(t.backdrop) ? t.backdrop : null,
    glide: num(t.glide, 0, 3, 0.4), vib: [num(vib[0], 0, 12, 5.5), num(vib[1], 0, 100, 28)], wet: num(t.wet, 0, 1, 0.34), gain: num(t.gain, 0, 1.5, 1),
    steps: t.steps.map(s => ({ d: num(s.d, 0.01, 64, 1), n: s.n.map(n => Number.isInteger(n) ? clamp(n, 12, 108) : null), ...(Array.isArray(s.again) ? { again: [0, 1, 2, 3].map(v => !!s.again[v]) } : {}) }))
  };
}
$('#restore').addEventListener('click', () => $('#backupfile').click());
$('#backupfile').addEventListener('change', async e => {
  const file = e.target.files[0]; if (!file) return; let data = null;
  try { if (file.size < 2e7) data = JSON.parse(await file.text()); } catch {} e.target.value = '';
  if (data?.app !== 'Glass Chords' || !Array.isArray(data.tracks)) return void ask('That file won’t work here', 'Pick one made with Export tracks. Its name starts with “Glass Chords”.', 'OK');
  const before = tracks, added = [], all = data.tracks.map(clean), read = all.filter(Boolean), here = t => tracks.some(q => mark(q) === mark(t));
  tracks = [...tracks];
  read.forEach(t => {
    if (here(t)) return;
    if (tracks.some(q => q.id === t.id)) { t.id = newId(); t.name = t.name.slice(0, 15) + ' imported'; if (here(t)) return; } // changed here since it was exported: keep both
    tracks.push(t); added.push(t);
  });
  save(); if (!saving) { tracks = before; save(); return void ask('Couldn’t import', 'This browser isn’t letting the app store anything.', 'OK'); }
  added.forEach(t => app.setPiece(toPiece(t))); app.takeChoices(data.choices);
  const lost = all.length - read.length, count = n => n === 1 ? '1 track' : n + ' tracks';
  if (lost) ask(added.length ? 'Imported ' + count(added.length) : 'Nothing imported', `${count(lost)} in that file couldn’t be read.`, 'OK'); else app.tell(added.length ? 'Imported ' + count(added.length) : 'Everything in it is already here');
  if (added.length) app.reveal(added[0].id);
});

// If the app was closed in the middle of an edit, carry on from there.
try { const kept = JSON.parse(localStorage.getItem(DRAFT)); if (kept && valid(kept.draft) && kept.base) { if (BUILTIN.has(kept.draft.id)) Object.assign(kept.draft, { id: newId(), name: ('My ' + kept.draft.name).slice(0, 24), isNew: true }); open(kept.draft, kept.base, kept.draft.isNew); } } catch {}
}
