{
const $ = s => document.querySelector(s), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get(k) { try { return localStorage.getItem('glass-chords-' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('glass-chords-' + k, v); } catch {} } };
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
PIECES.forEach(p => {
  p.rgb = p.colors.map(rgb); // one colour per voice, low to high
});

// ---------- Page ----------
function tileFor(p) {
  const li = document.createElement('li'); if (p.id === 'dune' || p.wide) li.className = 'wide';
  li.innerHTML = `<button type="button" id="play-${p.id}" aria-pressed="false" data-glass><span><b></b><small></small></span>
<svg class="go" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 5.2c0-1 1.1-1.6 2-1.1l10.6 6.6c.9.5.9 1.8 0 2.4L9 19.8c-.9.5-2-.1-2-1.1z"/></svg>
<svg class="stop" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3.5"/></svg></button>
<button type="button" class="dots" data-id="${p.id}" aria-haspopup="menu"><svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><circle cx="5" cy="12" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="19" cy="12" r="2.1"/></svg></button>`;
  li.querySelector('b').textContent = p.mood; li.querySelector('small').textContent = p.line; li.querySelector('.dots').setAttribute('aria-label', 'Options for ' + p.mood);
  return li;
}
PIECES.forEach(p => $(p.era ? '#era' + p.era : '#tiles').append(tileFor(p)));
$('#skies').insertAdjacentHTML('beforeend', SKIES.map(s => `<label title="${s.name}"><input type="radio" name="sky" id="sky-${s.id}" value="${s.id}" aria-label="${s.name}"><i style="background:${s.dot}"></i></label>`).join(''));
$('#names').innerHTML = '<span></span>'.repeat(5); $('#coming').innerHTML = '<span></span>'.repeat(8);
const nameTags = [...document.querySelectorAll('#names span')], comingTags = [...document.querySelectorAll('#coming span')];

// ---------- Playing ----------
let editing = false, engine = null, live = null, clock = 0, lastChord = -1;
const visuals = [];   // what the sky is drawing: the playing piece, plus any that are fading out
const ghost = { piece: arrange({ ...PIECES[0], passes: Infinity }), now: 12, alpha: 1, level: 0.6 }; // a silent one, so the stage is never empty
const HINT = $('#how').textContent;
function wake() {
  if (!engine) {
    const AC = window.AudioContext || window.webkitAudioContext;
    engine = new Engine(new AC({ latencyHint: 'balanced' }));
    setVolume(); speaker?.attach();
  }
  return engine;
}
// Someone's own choice of sound for a built-in track, remembered on this device.
let picks = {}; try { picks = JSON.parse(store.get('sounds')) || {}; } catch {}
PIECES.forEach(p => { const pick = picks[p.id]; if (pick && INSTRUMENTS[pick[0]] && (pick[0] !== 'original' || p.era)) { p.sound = pick[0]; p.drama = pick[1]; arrange(p); } });

// And their own backdrops. A backdrop is a sky's id, 'gradient:' and a palette's id, or nothing, for the one chosen at the top of the app.
let scenes = {}; try { scenes = JSON.parse(store.get('backdrops')) || {}; } catch {}
const knownScene = b => { const [sky, colors] = (b || '').split(':'); return !!SKIES.find(s => s.id === sky) && (sky !== 'gradient' || !!PALETTES.find(p => p.id === colors)); };
PIECES.forEach(p => { if (p.id in scenes) p.backdrop = knownScene(scenes[p.id]) ? scenes[p.id] : null; });

let recent = PIECES[0], pending = null; // recent: what the player's buttons act on. pending: waiting for its sound to load
const showDeck = () => { const on = !!(live || pending); $('#deckplay').setAttribute('aria-pressed', on); $('#deckplay').setAttribute('aria-label', (on ? 'Stop ' : 'Play ') + recent.mood); $('#sound span').textContent = instrumentOf(recent).name; $('#sound').classList.toggle('wait', !!pending); };
function play(piece) {
  wake().ctx.resume();
  const again = (live?.piece || pending) === piece;
  halt(again ? 1.4 : 1.0);
  if (again) return;
  recent = pending = piece; $('#play-' + piece.id).setAttribute('aria-pressed', 'true'); showDeck(); showSky(piece);
  whenReady(piece, () => { if (pending === piece) { pending = null; begin(piece); } });
}
function whenReady(piece, go) { if (engine.prepared(piece)) go(); else engine.prepare(piece).then(go, () => { tell(piece.sound === 'original' ? 'The violin didn’t load. A synth is standing in.' : instrumentOf(piece).name + ' didn’t load. Playing the organ.'); go(); }); }
function tell(text) { document.querySelector('.tell')?.remove(); const d = document.createElement('div'); d.className = 'tell'; d.setAttribute('role', 'status'); d.textContent = text; document.body.append(d); setTimeout(() => d.remove(), 3200); }
function begin(piece) {
  const session = engine.play(piece, engine.ctx.currentTime + 0.12);
  session.scheduleTo(engine.ctx.currentTime + 3);
  live = { piece, session, now: -0.12, alpha: 1, level: 1, playing: true };
  visuals.push(live); clock = engine.ctx.currentTime; lastChord = -1;
  $('#title').textContent = piece.mood; $('#how').textContent = piece.about; showDeck();
  showSky(piece);
}
function halt(fade) {
  if (pending) { $('#play-' + pending.id)?.setAttribute('aria-pressed', 'false'); pending = null; showDeck(); showSky(null); }
  if (!live) return;
  live.session.stop(fade); live.playing = false;
  $('#play-' + live.piece.id)?.setAttribute('aria-pressed', 'false');
  live = null; showSky(null); showDeck();
  $('#title').textContent = 'Glass Chords'; $('#how').textContent = HINT; $('#chord').textContent = '';
}
// A new sound takes over mid-song, from the same spot.
function swap() {
  const was = live; whenReady(was.piece, () => {
    if (live !== was) return;
    const old = was.session, now = engine.ctx.currentTime, fresh = engine.play(was.piece, old.t0, Math.max(0, Math.floor((now - old.t0) / was.piece.length))), g = fresh.out.gain;
    g.setValueAtTime(0, now); g.linearRampToValueAtTime(fresh.level, now + 0.12); fresh.scheduleTo(now + 3); old.stop(0.25); was.session = fresh;
  });
}
let keepOwn = null; // the editor module saves changes to someone's own track
function setSound(piece, sound, drama) {
  piece.sound = sound; piece.drama = drama; arrange(piece);
  if (piece.own) keepOwn?.(piece.id, sound, drama); else { picks[piece.id] = [sound, drama]; store.set('sounds', JSON.stringify(picks)); }
  showDeck(); if (live?.piece === piece) swap(); else if (pending !== piece) play(piece);
}
$('#deckplay').addEventListener('click', () => play(recent));
$('#restart').addEventListener('click', () => { halt(0.3); play(recent); });

// ---------- The sound picker, shared with the editor ----------
const sounds = $('#sounds'); let picking = null;
$('#soundlist').innerHTML = '<section id="asmade" hidden><h3>As first written</h3><div><button type="button" data-sound="original" aria-pressed="false">Original</button></div></section>' + Object.entries(FAMILIES).map(([family, set]) => `<h3>${family}</h3><div>${Object.entries(set).map(([id, k]) => `<button type="button" data-sound="${id}" aria-pressed="false">${k.name}</button>`).join('')}</div>`).join('');
const markSound = () => sounds.querySelectorAll('[data-sound]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sound === picking.sound));
function openSounds(anchor, name, sound, drama, choose, original = false) {
  if (!sounds.hidden && picking?.anchor === anchor) return closeSounds();
  picking = { anchor, sound, drama, choose }; $('#asmade').hidden = !original; $('#soundtitle').textContent = 'Sound for ' + name; $('#drama').value = Math.round(drama * 100); fillDrama(); markSound(); sounds.hidden = false; const now = sounds.querySelector('[data-sound][aria-pressed=true]'), list = $('#soundlist'); if (now) list.scrollTop = now.offsetTop - list.clientHeight / 2 + 22; anchor.setAttribute('aria-expanded', 'true');
  const r = anchor.getBoundingClientRect(), h = sounds.offsetHeight, w = sounds.offsetWidth, under = r.bottom + 8 + h < innerHeight - 10;
  sounds.style.left = clamp(r.right - w, 12, innerWidth - w - 12) + 'px'; sounds.style.top = (under ? r.bottom + 8 : Math.max(12, r.top - h - 8)) + 'px';
}
function closeSounds(focus) { if (sounds.hidden) return; sounds.hidden = true; picking.anchor.setAttribute('aria-expanded', 'false'); if (focus) picking.anchor.focus(); }
const fillDrama = () => $('#drama').style.setProperty('--v', $('#drama').value + '%');
$('#soundlist').addEventListener('click', e => { const b = e.target.closest('[data-sound]'); if (!b) return; picking.sound = b.dataset.sound; markSound(); picking.choose(picking.sound, picking.drama); });
$('#drama').addEventListener('input', fillDrama); $('#drama').addEventListener('change', () => { picking.drama = $('#drama').value / 100; picking.choose(picking.sound, picking.drama); });
document.addEventListener('pointerdown', e => { if (!sounds.hidden && !sounds.contains(e.target) && !picking.anchor.contains(e.target)) closeSounds(); });
sounds.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') closeSounds(true); }); addEventListener('resize', () => closeSounds());
$('#sound').addEventListener('click', () => { const p = recent; openSounds($('#sound'), p.mood, p.sound || 'organ', p.drama || 0, (sound, drama) => setSound(p, sound, drama), !!p.era); });
// ---------- A backdrop for each track ----------
const backdrops = $('#backdrops'); let dressing = null, keepScene = null;
const SCENES = [['', 'Same as app', ''], ...SKIES.filter(s => s.id !== 'gradient').map(s => [s.id, s.name, s.dot]), ...PALETTES.map(p => ['gradient:' + p.id, p.name, p.multi ? 'linear-gradient(110deg,#ff5f7a,#ffb54a,#3fe0a0,#4fb8ff,#8a6bff)' : `linear-gradient(110deg,${p.c.join()})`])];
$('#scenes').innerHTML = SCENES.map(([id, name, look]) => `<button type="button" data-scene="${id}" aria-pressed="false"><i${look ? ` style="background-image:${look}"` : ' class="none"'}></i>${name}</button>`).join('');
const markScene = () => backdrops.querySelectorAll('[data-scene]').forEach(b => b.setAttribute('aria-pressed', b.dataset.scene === (dressing.piece.backdrop || '')));
function openBackdrops(anchor, piece) {
  dressing = { anchor, piece }; $('#backdroptitle').textContent = 'Backdrop for ' + piece.mood; markScene(); backdrops.hidden = false; showSky(piece);
  const r = anchor.getBoundingClientRect(), h = backdrops.offsetHeight, w = backdrops.offsetWidth, under = r.bottom + 8 + h < innerHeight - 10;
  backdrops.style.left = clamp(r.right - w, 12, innerWidth - w - 12) + 'px'; backdrops.style.top = clamp(under ? r.bottom + 8 : r.top - h - 8, 12, Math.max(12, innerHeight - h - 12)) + 'px';
}
function closeBackdrops(focus) { if (backdrops.hidden) return; backdrops.hidden = true; if (!editing) showSky(live?.piece || pending); if (focus) dressing.anchor.focus(); }
$('#scenes').addEventListener('click', e => {
  const b = e.target.closest('[data-scene]'); if (!b) return; const p = dressing.piece; p.backdrop = b.dataset.scene || null;
  if (p.own) keepScene?.(p.id, p.backdrop); else { scenes[p.id] = p.backdrop; store.set('backdrops', JSON.stringify(scenes)); }
  markScene(); showSky(p);
});
document.addEventListener('pointerdown', e => { if (!backdrops.contains(e.target)) closeBackdrops(); });
backdrops.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') closeBackdrops(true); }); addEventListener('resize', () => closeBackdrops());
// Once the app has settled, quietly fetch the recordings your tracks use, so they work offline. Any other sound is kept once you've tried it.
if (navigator.serviceWorker && location.protocol === 'https:') setTimeout(async () => { for (const id of new Set(PIECES.map(p => hasViolin(p) ? 'oldviolin' : p.sound))) try { if (ZONES[id]) await fetch(ZONES[id].file); } catch { break; } }, 6000);
setInterval(() => { if (!live) return; if (live.session.over) halt(1.4); else live.session.scheduleTo(engine.ctx.currentTime + 3); }, 250);
// Looping is one setting for the whole app, with a button on the main page and one in the editor.
let onLoop = null;
function setLoop(mode) { // 0: off. 1: play to the end, then start over. 2: seamless
  const turned = seamless !== (mode === 2); looping = mode > 0; seamless = mode === 2; store.set('loop', mode || '');
  if (turned) { if (live) live.session = engine.carryOn(live.session); PIECES.forEach(p => { if (p !== live?.piece) arrange(p); }); miniDirty = true; } else live?.session.setPasses();
  onLoop?.(turned);
  document.querySelectorAll('.loop').forEach(b => { b.dataset.mode = mode; b.setAttribute('aria-label', 'Loop: ' + ['off', 'normal', 'seamless'][mode]); });
  loopMenu.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', +b.dataset.loop === mode));
}
const loopMenu = $('#loopmenu'); let loopAt = null;
function closeLoop(focus) { if (loopMenu.hidden) return; loopMenu.hidden = true; loopAt.setAttribute('aria-expanded', 'false'); if (focus) loopAt.focus(); }
document.querySelectorAll('.loop').forEach(b => b.addEventListener('click', () => {
  if (!loopMenu.hidden) return closeLoop();
  loopAt = b; loopMenu.hidden = false; b.setAttribute('aria-expanded', 'true');
  const r = b.getBoundingClientRect(), h = loopMenu.offsetHeight, w = loopMenu.offsetWidth, under = r.bottom + 10 + h < innerHeight - 10;
  loopMenu.style.left = clamp(r.left + r.width / 2 - w / 2, 12, innerWidth - w - 12) + 'px'; loopMenu.style.top = (under ? r.bottom + 10 : Math.max(12, r.top - h - 10)) + 'px';
  if (b.matches(':focus-visible')) loopMenu.querySelector('[aria-checked=true]').focus();
}));
loopMenu.addEventListener('click', e => { const b = e.target.closest('[data-loop]'); if (b) { setLoop(+b.dataset.loop); closeLoop(loopMenu.matches(':has(:focus-visible)')); } });
loopMenu.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' || e.key === 'Tab') return closeLoop(true); const by = { ArrowDown: 1, ArrowUp: 2 }[e.key]; if (by) { e.preventDefault(); const all = [...loopMenu.children]; all[(all.indexOf(document.activeElement) + by) % 3].focus(); } });
document.addEventListener('pointerdown', e => { if (!loopMenu.contains(e.target) && !e.target.closest('.loop')) closeLoop(); }); addEventListener('resize', () => closeLoop());
{ const kept = Math.min(2, +store.get('loop') || 0); seamless = kept === 2; if (seamless) PIECES.forEach(p => arrange(p)); setLoop(kept); } showDeck();
addEventListener('keydown', e => { if (e.key === 'Escape') halt(1.4); });

// When an installed iPhone app is left, iOS cuts Web Audio off mid-sound and holds the last scrap as a buzz,
// before the page is even told. A media stream played by an <audio> element isn't cut off that way, so on iOS
// the sound goes out through one. That leaves time to fade to true silence and pause properly.
// Other systems let a page keep playing in the background, so they are left alone.
let speaker = null;
if ('standalone' in navigator) {
  let nap = 0, away = false, direct = false;
  const plug = on => { if (on === direct) return; direct = on; on ? engine.gate.connect(engine.ctx.destination) : engine.gate.disconnect(engine.ctx.destination); };
  const speak = () => speaker.play().then(() => plug(false), () => plug(true)); // if iOS says no, sound still comes out the ordinary way until the next touch
  speaker = { el: null, play() { return this.el.play(); }, attach() {
    const out = engine.ctx.createMediaStreamDestination(); engine.gate.disconnect(); engine.gate.connect(out);
    this.el = new Audio(); this.el.setAttribute('playsinline', ''); this.el.srcObject = out.stream; speak();
  } };
  const gate = (to, secs) => { const g = engine.gate.gain, now = engine.ctx.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(to, now + secs); };
  const leave = () => { if (!engine) return; if (!away) gate(0, 0.02); away = true; clearTimeout(nap); nap = setTimeout(() => { if (away) { speaker.el.pause(); engine.ctx.suspend(); } }, 160); };
  const back = () => { clearTimeout(nap); if (!engine || document.hidden) return; away = false; engine.ctx.resume().catch(() => {}); if (speaker.el.paused) speak(); gate(1, 0.25); };
  document.addEventListener('visibilitychange', () => document.hidden ? leave() : back());
  addEventListener('pagehide', leave); addEventListener('pageshow', back);
  // Any touch puts things right if iOS wanted one before letting sound start again.
  ['pointerup', 'click'].forEach(n => addEventListener(n, () => { if (engine && !document.hidden && (away || speaker.el.paused || engine.ctx.state !== 'running')) back(); }, true));
}

const volume = $('#volume');
volume.value = store.get('volume') ?? 80;
function setVolume() {
  volume.style.setProperty('--v', volume.value + '%');
  if (engine) engine.volume.gain.setTargetAtTime((volume.value / 100) ** 1.6 * 1.5, engine.ctx.currentTime, 0.03);
}
volume.addEventListener('input', () => { setVolume(); store.set('volume', volume.value); }); setVolume();

// ---------- Sky choice ----------
let skyChoice = 'nebula', sky = null, oldSky = null, skyMix = 1;
function setSky(id) {
  const next = SKIES.find(s => s.id === id);
  if (next === sky) return;
  oldSky = sky; sky = next; skyMix = oldSky ? 0 : 1;
}
// The colour picker behind the rainbow dot.
let palette = PALETTES.find(p => p.id === store.get('palette')) || PALETTES[0], shown = palette; // shown: the colors on screen, which may be a track's own
// Puts up a track's own backdrop, or the app's if it has none.
function showSky(piece) {
  const [id, colors] = (piece?.backdrop || skyChoice).split(':');
  if (id === 'gradient') shown = PALETTES.find(p => p.id === colors) || palette;
  setSky(id);
}
const linear = p => p.c.flatMap(rgb).map(x => x * 1.05), inks = Float32Array.from(linear(palette)); let rainbow = palette.multi ? 1 : 0;
const picker = $('#palette');
picker.innerHTML = PALETTES.map(p => `<button type="button" id="palette-${p.id}" aria-pressed="false"><i style="background-image:${p.multi ? 'linear-gradient(110deg,#ff5f7a,#ffb54a,#f6e55f,#3fe0a0,#4fb8ff,#8a6bff,#ff5fc8,#ff5f7a)' : `linear-gradient(110deg,${[...p.c, p.c[0]].join()})`}"></i>${p.name}</button>`).join('');
function choosePalette(p) {
  palette = shown = p; store.set('palette', p.id); chooseSky('gradient');
  PALETTES.forEach(q => $('#palette-' + q.id).setAttribute('aria-pressed', q === p));
}
PALETTES.forEach(p => $('#palette-' + p.id).addEventListener('click', () => choosePalette(p)));
function showPicker(on) { picker.hidden = !on; $('#sky-gradient').setAttribute('aria-expanded', on); }
$('#sky-gradient').addEventListener('click', () => { showPicker(picker.hidden); choosePalette(palette); });
document.addEventListener('pointerdown', e => { if (!picker.hidden && !picker.contains(e.target) && !e.target.closest('#sky-gradient')) showPicker(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !picker.hidden) { e.stopImmediatePropagation(); showPicker(false); $('#sky-gradient').focus(); } }, true);
function chooseSky(id) {
  skyChoice = id; store.set('sky', id);
  $('#sky-' + id).checked = true;
  $('#skyName').textContent = id === 'gradient' ? palette.name : SKIES.find(s => s.id === id).name;
  showSky(null);
}
$('#skies').addEventListener('change', e => { chooseSky(e.target.value); if (e.target.value !== 'gradient') showPicker(false); });
const saved = store.get('sky');
chooseSky(saved && document.getElementById('sky-' + saved) ? saved : 'nebula');

// ---------- Glass panes: where they are, and how they spring ----------
const pointer = { x: -999, y: -999, on: false };
let desk = []; // the editor's own glass
const paneFor = el => {
  const piece = PIECES.find(p => el.id === 'play-' + p.id) || null;
  return { el, piece, stage: el.id === 'stage', ...(el.dataset.calm ? { calm: +el.dataset.calm } : {}), x: 0, y: 0, top: 0, w: 0, h: 0, s: 1, v: 0, hover: 0, over: false, down: false, gleam: 9, dx: 0, dy: 0, play: 0, lx: -0.55, ly: -0.83 };
};
const panes = [...document.querySelectorAll('[data-glass]')].map(paneFor);
const page = $('#page'), list = $('#list');
// The browser scrolls on its own thread, so anything it moved would run ahead of the glass drawn
// here. Instead the scroller only reports a distance, and text and glass both move by that number.
let scrolled = 0;
function follow() {
  const to = clamp(page.scrollTop, 0, Math.max(0, page.scrollHeight - page.clientHeight));
  if (to !== scrolled) { scrolled = to; list.style.transform = `translate3d(0,${-to}px,0)`; }
}
page.addEventListener('scroll', follow, { passive: true }); page.addEventListener('scroll', () => { closeSounds(); closeBackdrops(); closeLoop(); }, { passive: true });
let W = 1, H = 1, clipTop = -999, miniDirty = true; // clipTop: where glass fades out under a phone's clock
const stage = panes.find(p => p.stage);
// iOS can move things after launch (the status bar area, the screen height) without a resize event,
// so the page's real shape is compared every frame and the glass follows whatever changed.
let shape = '', tall = false, budget = 6; // budget: at most 6 catch-up layouts at once, refilled at 2 a second
const measure = () => [innerWidth, innerHeight, $('#bar').offsetTop, stage.el.offsetTop, stage.el.offsetHeight, page.offsetTop, page.clientHeight, list.offsetHeight].join();
function layout() {
  // An installed iPhone app can report a screen that is short by exactly the status bar.
  // Asking for the full height makes iOS grow the screen, so once asked, never take it back:
  // undoing it shrinks the screen again and the two fight forever. Only turning the phone resets it.
  const upright = innerHeight > innerWidth, short = screen.height - innerHeight, bar = $('#bar').offsetTop - 16;
  if (tall && !upright) { tall = false; root.style.removeProperty('--full'); }
  else if (!tall && navigator.standalone && upright && bar > 0 && Math.abs(short - bar) < 4) { tall = true; root.style.setProperty('--full', screen.height + 'px'); }
  W = innerWidth; H = $('#gl').clientHeight || innerHeight;
  $('#run').style.height = Math.max(0, list.offsetHeight - page.clientHeight) + 'px'; follow();
  panes.forEach(p => { p.el.style.transform = p.key = ''; const r = p.el.getBoundingClientRect(); Object.assign(p, { x: r.left + r.width / 2, y: r.top + r.height / 2 + scrolled, w: r.width, h: r.height, r: parseFloat(getComputedStyle(p.el).borderRadius) }); });
  clipTop = bar > 0 ? bar - 14 : -999; root.classList.toggle('clock', bar > 0);
  panes.forEach(p => p.top = p.y - scrolled);
  shape = measure();
  miniDirty = true;
}
new ResizeObserver(layout).observe(list); addEventListener('resize', layout);
document.fonts?.ready.then(layout); layout();
addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.on = e.pointerType === 'mouse'; }, { passive: true });
document.addEventListener('pointerleave', () => pointer.on = false);
const wire = p => {
  const gleam = () => { if (p.gleam > 0.9) p.gleam = 0; };
  if (p.stage) return;
  p.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { p.over = true; gleam(); } });
  p.el.addEventListener('pointerleave', () => { p.over = p.down = false; });
  if (!p.piece) return;
  p.el.addEventListener('pointerdown', () => { p.down = true; gleam(); });
  ['pointerup', 'pointercancel'].forEach(n => p.el.addEventListener(n, () => p.down = false));
  p.el.addEventListener('focus', () => {
    if (!p.el.matches(':focus-visible')) return;
    gleam();
    const top = p.y - p.h / 2 - page.getBoundingClientRect().top, room = page.clientHeight - p.h;
    page.scrollTop = clamp(page.scrollTop, top - room + 16, top - Math.min(44 + Math.max(0, clipTop), room / 2));
  });
  p.el.addEventListener('click', () => play(p.piece));
};
panes.forEach(wire);

// ---------- Two tabs: today's tracks, and the ones from earlier versions ----------
const tabs = [...document.querySelectorAll('#tabs button')];
function showTab(name) {
  if (!$('#' + name).hidden) return;
  tabs.forEach(b => { const on = b.getAttribute('aria-controls') === name; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; });
  closeSounds(); closeBackdrops(); layout();
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showTab(b.getAttribute('aria-controls')); });
$('#tabs').addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; const b = tabs[1 - tabs.indexOf(document.activeElement)]; if (b) { showTab(b.getAttribute('aria-controls')); b.focus(); } });

// ---------- What the editor needs from here ----------
globalThis.GlassApp = {
  engine: wake, halt, tell, openSounds, closeSounds, openBackdrops, SCENES, knownScene, showSky, get scene() { return sky.id === 'gradient' ? 'gradient:' + shown.id : sky.id; }, whenReady, set keepScene(fn) { keepScene = fn; }, set keepOwn(fn) { keepOwn = fn; }, set onLoop(fn) { onLoop = fn; },
  // What has been picked for the prebuilt tracks, for a backup; and taking it back in, without replacing anything picked here since.
  get choices() { return { sounds: picks, backdrops: scenes }; },
  takeChoices({ sounds, backdrops: skies } = {}) {
    PIECES.forEach(p => {
      if (p.own) return; const pick = sounds?.[p.id];
      if (Array.isArray(pick) && (Object.keys(INSTRUMENTS).includes(pick[0]) || (pick[0] === 'original' && p.era)) && !(p.id in picks)) { p.sound = pick[0]; p.drama = clamp(+pick[1] || 0, 0, 1); picks[p.id] = [p.sound, p.drama]; if (p !== live?.piece) arrange(p); }
      if (skies && p.id in skies && !(p.id in scenes)) { p.backdrop = scenes[p.id] = knownScene(skies[p.id]) ? skies[p.id] : null; }
    });
    store.set('sounds', JSON.stringify(picks)); store.set('backdrops', JSON.stringify(scenes)); showDeck();
  },
  setEditing(on, glass = []) { editing = on; desk = glass.map(el => Object.assign(paneFor(el), { calm: +el.dataset.pane, sx: 1, sy: 1 })); page.style.visibility = on ? 'hidden' : ''; if (!on) { miniDirty = true; layout(); } },
  // Adds a track, or changes one that is already here without moving its tile.
  setPiece(piece) {
    piece.rgb = piece.colors.map(rgb); piece.sound ||= 'organ'; const was = PIECES.find(p => p.id === piece.id);
    if (was) {
      if (live?.piece === was || pending === was) halt(0.4);
      Object.keys(was).forEach(k => delete was[k]); Object.assign(was, piece);
      const li = $('#play-' + piece.id).closest('li'); li.querySelector('b').textContent = piece.mood; li.querySelector('small').textContent = piece.line; li.querySelector('.dots').setAttribute('aria-label', 'Options for ' + piece.mood);
    } else {
      PIECES.push(piece); const li = tileFor(piece); $('#mine').append(li); $('#minename').hidden = false;
      const p = paneFor(li.querySelector('button')); panes.push(p); wire(p);
    }
    layout();
  },
  // A new name only: whatever is playing keeps playing.
  rename(id, name) {
    const p = PIECES.find(q => q.id === id), li = $('#play-' + id).closest('li'); p.mood = name; li.querySelector('b').textContent = name; li.querySelector('.dots').setAttribute('aria-label', 'Options for ' + name);
    if (live?.piece === p) $('#title').textContent = name; showDeck();
  },
  // Scrolls to a tile and lets it catch the light, so it is clear where a new one went.
  reveal(id) { showTab('now-tracks'); const p = panes.find(q => q.piece?.id === id); page.scrollTo({ top: p.y - page.clientHeight / 2, behavior: calm.matches ? 'auto' : 'smooth' }); setTimeout(() => p.gleam = 0, 550); },
  removePiece(id) {
    const i = PIECES.findIndex(p => p.id === id && p.own); if (i < 0) return;
    if ((live?.piece || pending)?.id === id) halt(0.4); if (recent.id === id) { recent = PIECES[0]; showDeck(); }
    PIECES.splice(i, 1); panes.splice(panes.findIndex(p => p.piece?.id === id), 1); $('#play-' + id).closest('li').remove(); $('#minename').hidden = !$('#mine').children.length;
    layout();
  }
};

// ---------- Drawing ----------
const canvas = $('#gl');
const VS = `#version 300 es
layout(location=0) in vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`;
const SOFT = `
void main(){ vec2 uv=gl_FragCoord.xy/Q; vec2 p=(uv-.5)*vec2(R.x/R.y,1.); O=vec4(max(soft(p),0.),1.); }`;
const CRISP = `uniform sampler2D S; uniform float A;
void main(){ vec2 uv=gl_FragCoord.xy/Q; vec2 p=(uv-.5)*vec2(R.x/R.y,1.); vec3 c=crisp(uv*R,p,texture(S,uv).rgb);
  c=1.-exp(-c*1.35); c=pow(c,vec3(1.04)); O=vec4(c+(h(gl_FragCoord.xy+fract(t)*91.)-.5)/200.,A); }`;
const BLIT = `#version 300 es
precision highp float; uniform sampler2D S; uniform vec2 Q; out vec4 O;
void main(){ vec2 uv=gl_FragCoord.xy/Q; vec2 d=uv-.5; O=vec4(texture(S,uv).rgb*(1.-.30*dot(d,d)),1.); }`;

// Ribbons. side runs -1..1 across the strip; core>0 is a line, core=0 is the silk between two voices.
const RVS = `#version 300 es
layout(location=0) in vec2 a; layout(location=1) in float side; layout(location=2) in float core; layout(location=3) in vec4 col;
uniform vec2 R, U, K; uniform float mini, wide; out vec4 C; out float s, k, Y, X;
void main(){ vec2 p=a*K+U; X=p.x; if(mini>0.) X=col.a; p.y+=side*wide*K.y; C=col; s=side; k=core; Y=p.y; gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.); }`;
const RFS = `#version 300 es
precision highp float; in vec4 C; in float s, k, Y, X; uniform float mini, wide, head, bright, clipY, dash, shift; out vec4 O;
void main(){
  vec3 c=C.rgb; float d=abs(s)*wide, edge=1.-smoothstep(.75,1.,abs(s));
  if(mini>0.){
    float clip=smoothstep(clipY-4.,clipY+16.,Y), past=head<0.?0.:smoothstep(.02,-.004,X-head), near=head<0.?0.:exp(-pow((X-head)*22.,2.));
    float b=bright*(head<0.?.80:mix(.42,1.,past))+near*.5;
    float line=smoothstep(1.3*min(k,2.5)+.2,.35,d), glow=exp(-d*d/9.)*.20*(b+near);
    float ends=smoothstep(0.,.05,X)*smoothstep(1.,.95,X);
    O=vec4((mix(c,vec3(1),.18)*line*min(b,1.)+c*glow)*ends,(line*.9+glow*.3)*min(b,1.)*ends)*clip*edge; return; }
  float a=C.a;
  if(dash>0.){ // notes still to come: a dotted line that travels with the music
    float f=abs(fract((X+shift)/6.)-.5)*6.; float dot=smoothstep(1.5,.8,length(vec2(f,d/max(k,1.)))); O=vec4(c*dot*a,dot*a); return; }
  // a solid coloured line, a thin dark edge so neighbours stay separate, and a close, quiet glow
  float w=1.55*k, line=smoothstep(w+.55,w-.45,d), rim=smoothstep(w+3.2,w+.4,d)*.55, glow=exp(-d*d/44.)*.26;
  O=vec4((mix(c,vec3(1),.12)*line+c*glow*(1.-line))*a,max(line,rim)*a)*edge;
}`;
const PVS = `#version 300 es
layout(location=0) in vec2 a; layout(location=1) in float side; layout(location=2) in float core; layout(location=3) in vec4 col;
uniform vec2 R; uniform float dpr; out vec4 C; out float f; void main(){ C=col; f=core; gl_Position=vec4(a.x/R.x*2.-1.,1.-a.y/R.y*2.,0.,1.); gl_PointSize=side*dpr; }`;
const PFS = `#version 300 es
precision highp float; in vec4 C; in float f; out vec4 O;
void main(){ vec2 p=gl_PointCoord*2.-1.; float l=length(p); if(l>1.) discard;
  float core=smoothstep(.17,.12,l), glow=pow(1.-l,3.)*.5, ring=smoothstep(.07,0.,abs(l-f))*step(.01,f)*(1.-f);
  O=vec4(mix(C.rgb,vec3(1),.80)*core+C.rgb*(glow+ring*.9),core)*C.a; }`;

// The glass itself. Each pane is a thick slab with a rounded bevel. Light bends at the bevel
// by Snell's law, colours separate a little, and the rim catches the light source.
const GVS = `#version 300 es
layout(location=0) in vec2 a; uniform vec2 R; uniform vec4 B; out vec2 P;
void main(){ P=a*(B.zw+vec2(46.)); vec2 p=P+B.xy; gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.); }`;
const GFS = `#version 300 es
precision highp float; in vec2 P; out vec4 O;
uniform sampler2D S; uniform vec2 R; uniform vec4 B; uniform float rad, dpr, gleam, hover, play, clipY, beat, calm;
uniform vec2 L, ptr; uniform vec3 tint;
float sd(vec2 p){ vec2 q=abs(p)-B.zw+rad, m=max(q,0.); return min(max(q.x,q.y),0.)+pow(pow(m.x,2.35)+pow(m.y,2.35),1./2.35)-rad; }
void main(){
  float d=sd(P), clip=smoothstep(clipY-4.,clipY+22.,P.y+B.y); if(clip<=0.) discard;
  float aa=.75/dpr, inside=smoothstep(aa,-aa,d);
  float sh=sd(P-vec2(0.,9.)); float shade=.30*exp(-max(sh,0.)/13.)*smoothstep(46.,20.,sh);
  if(inside<=0.){ vec2 w=P+B.xy; shade*=1.-.85*smoothstep(.62,.95,dot(texture(S,vec2(w.x/R.x,1.-w.y/R.y)).rgb,vec3(.3,.59,.11))); O=vec4(tint*play*.16*exp(-max(d,0.)/11.),shade)*clip; return; }
  float bez=min(26.,rad*.86); bool flat_=-d>bez; // the middle of a pane is flat: nothing bends there, so it needs far less work than the rim
  vec2 g=vec2(0.,-1.); if(!flat_) g=vec2(sd(P+vec2(.6,0.))-sd(P-vec2(.6,0.)),sd(P+vec2(0.,.6))-sd(P-vec2(0.,.6))); g=normalize(g+1e-5);
  float x=clamp(-d/bez,0.,1.), u=1.-x;
  float height=pow(1.-u*u*u*u,.25), slope=min(u*u*u/pow(max(1.-u*u*u*u,1e-4),.75),7.);
  float th=atan(slope*.95), dev=th-asin(sin(th)/1.5);
  float bend=tan(dev)*(height*bez+30.)*1.55;
  vec2 base=B.xy+P*.965-g*bend;
  vec3 c=vec3(0), w=vec3(0); float blur=mix(1.6,mix(3.4,7.,calm),smoothstep(.2,1.,x));
  if(flat_){ float lod=log2(max(blur*dpr*.8,1.)); for(int i=0;i<4;i++){ float an=float(i)*1.5708+.6; vec2 q=base+vec2(cos(an),sin(an))*blur*.62; c+=textureLod(S,vec2(q.x/R.x,1.-q.y/R.y),lod).rgb; } w=vec3(4.); }
  else for(int i=0;i<14;i++){ float f=(float(i)+.5)/14., k=f*2.-1., an=float(i)*2.39996;
    vec2 q=base-g*bend*k*.16+vec2(cos(an),sin(an))*sqrt(f)*blur;
    vec3 ww=vec3(smoothstep(.15,-.75,k)+.06,exp(-k*k*5.),smoothstep(-.15,.75,k)+.06);
    c+=textureLod(S,vec2(q.x/R.x,1.-q.y/R.y),log2(max(blur*dpr*.55,1.))).rgb*ww; w+=ww; }
  c/=w;
  float lum=dot(c,vec3(.3,.59,.11));
  c=mix(vec3(lum),c,1.22);
  // keep text readable: bright scenes are toned down, dark ones lifted slightly
  float low=smoothstep(-.35,.9,P.y/B.w);
  vec3 amb=textureLod(S,vec2(B.x/R.x,1.-B.y/R.y),8.).rgb; amb=mix(vec3(1),amb/max(max(amb.r,amb.g),max(amb.b,.05)),.75);
  c*=mix(vec3(1),amb*.80,smoothstep(.40,.95,lum)*(1.-calm))*mix(1.,.80,low*step(.5,B.w/60.)); c+=.028+.030*(1.-low);
  if(calm>0.){ vec3 deep=c/max(lum,.25)*.05+.012; c=mix(c,mix(deep,c*.36,.66),smoothstep(.0,.75,x)*calm); }
  c+=tint*play*(.07+.10*beat)*(.5+.5*low);
  vec2 l=normalize(L); float a=dot(g,l);
  float rimLine=smoothstep(1.7,.2,abs(d+1.1)), spec=pow(abs(a),2.6)*(a>0.?1.:.62);
  c+=rimLine*(.13+.92*spec)*mix(vec3(1),tint,.25*play);
  c+=pow(u,2.6)*(.05+.26*pow(max(a,0.),2.)+.13*pow(max(-a,0.),2.));
  c+=tint*play*pow(u,3.)*(.20+.26*beat);
  c*=1.-.16*smoothstep(.0,.35,x)*smoothstep(.9,.35,x)*(1.-max(a,0.));
  // the gleam: a wide soft band with a thin bright one behind it, split slightly into colour
  float s=(P.x+P.y*.55)/(B.z+B.w*.55), at=mix(-1.75,1.95,gleam), on=gleam<1.?smoothstep(0.,.12,gleam)*smoothstep(1.,.86,gleam):0.;
  vec3 off=s-at+vec3(-.022,0.,.022);
  vec3 band=exp(-pow(off/.15,vec3(2.)))*.34+exp(-pow((off+.31)/.035,vec3(2.)))*.30;
  c+=band*on*(1.+1.7*pow(u,2.));
  c+=hover*(.15*exp(-dot(P-ptr,P-ptr)/7200.)+.02);
  O=vec4(c*inside,mix(shade,1.,inside))*clip;
}`;

const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
let G = null;
function program(vs, fs) {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  });
  gl.linkProgram(p);
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
  for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
  return { p, u };
}
function target(w, h, float, mips) {
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, float ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, float ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return { tex, fb, w, h };
}
let quality = 1, size = '';
function start() {
  const float = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const quad = gl.createVertexArray(), qb = gl.createBuffer();
  gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const strip = () => {
    const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    [[0, 2, 0], [1, 1, 8], [2, 1, 12], [3, 4, 16]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); });
    return { vao, buf };
  };
  G = { float, quad, ribbons: strip(), points: strip(), minis: strip(), skies: {}, blit: program(VS, BLIT), glass: program(GVS, GFS), ribbon: program(RVS, RFS), point: program(PVS, PFS) };
  gl.disable(gl.DEPTH_TEST); size = ''; miniDirty = true;
}
function skyPrograms(s) {
  const q = '\nuniform vec2 Q;\n';
  return G.skies[s.id] ||= { soft: program(VS, GLSL + q + s.soft + SOFT), crisp: program(VS, GLSL + q + s.crisp + CRISP) };
}
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2) * quality, w = Math.max(1, Math.round(W * dpr)), h = Math.max(1, Math.round(H * dpr)), key = w + 'x' + h;
  if (key === size) return; size = key;
  canvas.width = w; canvas.height = h; G.dpr = w / W;
  if (G.scene) [G.scene, G.softA, G.softB].forEach(t => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); });
  const k = Math.min(0.5, 560 / Math.max(W, H) * 1.15), sw = Math.round(W * k), sh = Math.round(H * k);
  G.scene = target(w, h, false, true); G.softA = target(sw, sh, G.float, false); G.softB = target(sw, sh, G.float, false); G.unseen = true;
}

// ---------- Ribbon geometry ----------
const verts = new Float32Array(8 * 56000); let vn = 0;
const put = (x, y, side, core, c, a) => { const i = vn * 8; verts[i] = x; verts[i + 1] = y; verts[i + 2] = side; verts[i + 3] = core; verts[i + 4] = c[0]; verts[i + 5] = c[1]; verts[i + 6] = c[2]; verts[i + 7] = a; vn++; };
const pts = []; const addPoint = (x, y, s, ring, c, a) => pts.push(x, y, s, ring, c[0], c[1], c[2], a);
let minis = [];
const lastSound = p => p.round ? p.length : p.end + TAIL * 0.5;
function buildMinis() {
  miniDirty = false; minis = []; vn = 0;
  const tiles = panes.filter(p => p.piece && p.w), tile = tiles[0]; if (!tile) return;
  const top = -tile.h / 2 + 22, room = Math.floor(verts.length / 8 / 5 / 2 / (tiles.length + 1)) - 2, text = Math.max(...[...document.querySelectorAll('.tiles span')].map(s => s.offsetHeight + parseFloat(getComputedStyle(s).bottom))), h = Math.max(24, tile.h - text - 34), M = Math.min(150, room);
  tiles.forEach(({ piece, w: full }) => {
    const strips = [], end = lastSound(piece), w = full - 34;
    if (piece.mini?.M !== M) {
      // each step is eased over a longer stretch than you hear, so the small score reads as curves
      piece.mini = { M, rows: piece.voices.map((_, v) => Float32Array.from({ length: M + 1 }, (_, i) => { let y = 0, sum = 0; for (let k = -8; k <= 8; k++) { const g = Math.exp(-k * k / 18); y += g * voiceAt(piece, v, clamp(i / M * end + k * 0.08, 0.001, end)).n; sum += g; } return y / sum; })) };
    }
    piece.mini.rows.forEach((row, v) => {
      const first = vn; let py = null;
      row.forEach((y, i) => {
        const yy = top + h * (1 - (y - piece.low) / (piece.high - piece.low)), slope = py === null ? 0 : (yy - py) / (w / M), x = -w / 2 + i / M * w, core = Math.sqrt(1 + slope * slope); py = yy;
        put(x, yy, -1, core, piece.rgb[v], i / M); put(x, yy, 1, core, piece.rgb[v], i / M);
      });
      strips.push([first, vn - first]);
    });
    minis.push({ piece, strips, w, top, h });
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, G.minis.buf); gl.bufferData(gl.ARRAY_BUFFER, verts.subarray(0, vn * 8), gl.STATIC_DRAW);
}
const sparks = [];
const NOW = 0.38; // where 'now' sits across the stage: past to the left, what's coming to the right
const rows = Array.from({ length: 5 }, () => []);
const lines = new Float32Array(8 * 64);
function ribbonsFor(vis, strips, dotted) {
  const { piece, now } = vis, left = stage.x - stage.w / 2, speed = vis.speed = clamp(stage.w * 0.088, 58, 108), headX = vis.headX = left + stage.w * NOW, step = Math.min(3, speed / piece.vib[0] / 12); // at least 12 points per tremble, or it draws as zigzags
  const top = stage.top - stage.h / 2 + Math.min(96, stage.h * 0.27), bottom = stage.top + stage.h / 2 - 30, semis = piece.high - piece.low;
  const scale = Math.min((bottom - top) / semis, 14), mid = (top + bottom) / 2, centre = (piece.low + piece.high) / 2, swing = 1.5;
  const yOf = o => mid - (o.n - centre + o.vib * swing) * scale, dt = step / speed, live = vis.playing !== false, stopAt = live ? now : vis.end;
  const A = vis.alpha * vis.level;
  const smooth = k => k * k * (3 - 2 * k);
  for (let v = 0; v < piece.voices.length; v++) {
    // the past: thin and faint far away, full and bright at the playhead
    const r = rows[v]; r.length = 0;
    const add = tp => { const o = voiceAt(piece, v, tp); r.push(headX - (now - tp) * speed, yOf(o), o.gate); };
    if (stopAt > 0) { add(stopAt); for (let k = Math.ceil(stopAt / dt) - 1; k > 0; k--) { add(k * dt); if (r[r.length - 3] < left) break; } }
    const first = vn, n = r.length / 3;
    for (let i = 0; i < n; i++) {
      const x = r[i * 3], y = r[i * 3 + 1], j = Math.min(i + 1, n - 1), slope = j > i ? (r[j * 3 + 1] - y) / (r[j * 3] - x || 1) : 0;
      const near = smooth(clamp((x - left) / (headX - left), 0, 1)), thick = Math.min(2.4, Math.sqrt(1 + slope * slope)) * (0.45 + 0.65 * near), a = A * (0.12 + 0.88 * near) * r[i * 3 + 2];
      put(x, y, -1, thick, piece.rgb[v], a); put(x, y, 1, thick, piece.rgb[v], a);
    }
    if (n > 1) strips.push([first, vn - first]);
    if (!live) continue;
    // what is coming
    const start = vn, right = left + stage.w;
    for (let k = Math.max(0, Math.floor(now / dt) + 1); ; k++) {
      const tp = k * dt, x = headX + (tp - now) * speed; if (x > right) break;
      const o = voiceAt(piece, v, tp), k2 = k * dt + dt, y = yOf(o), gate = o.gate, slope = (yOf(voiceAt(piece, v, k2)) - y) / step;
      const a = A * gate * 0.62 * clamp((right - x) / 90, 0, 1) * clamp((x - headX - 34) / 16, 0, 1), thick = Math.sqrt(1 + slope * slope);
      put(x, y, -1, thick, piece.rgb[v], a); put(x, y, 1, thick, piece.rgb[v], a);
    }
    if (vn - start > 2) dotted.push([start, vn - start]);
    const o = voiceAt(piece, v, now), y = yOf(o), age = o.age, flash = Math.exp(-age * 2.6); (vis.heads ||= [])[v] = y; (vis.gates ||= [])[v] = now > 0 ? o.gate : 0;
    if (now <= 0 || o.gate <= 0) continue;
    addPoint(headX, y, 46 + 20 * flash, 0, piece.rgb[v], A * o.gate * (0.8 + 0.2 * flash));
    if (vis.playing && age < 0.9) {
      addPoint(headX, y, 74, 0.2 + age * 0.8, piece.rgb[v], 0.4);
      if (vis.sparked?.[v] === undefined || age < vis.sparked[v]) for (let k = 0; k < 5; k++) sparks.push({ x: headX, y: y - stage.top, vx: -speed * (0.5 + 0.5 * Math.random()), vy: (Math.random() - 0.5) * 60, life: 1, s: 7 + 9 * Math.random(), c: piece.rgb[v] });
    }
    (vis.sparked ||= [])[v] = age;
  }
}
// The moments when chords land, from the left edge of the stage to the right.
function chordLines(vis) {
  const { piece, now, speed, headX } = vis, out = [], L = piece.length, left = stage.x - stage.w / 2, right = left + stage.w;
  for (let loop = Math.max(0, Math.floor((now - (headX - left) / speed) / L)); ; loop++) {
    for (const c of piece.chords) { const x = headX + (loop * L + c.t - now) * speed; if (x > right) return out; if (x > left && !c.same) out.push({ x, name: c.name }); }
    if (loop + 1 >= piece.passes || loop > now / L + 4) return out;
  }
}

// ---------- Every frame ----------
let last = 0, travel = 40, speed = 0.4, energy = 0, time = 0, lookAgain = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  if (gl.isContextLost() || !G) return;
  const dt = Math.min(0.1, (ms - last) / 1000 || 0.016); last = ms; step(dt); pace(dt);
}
// Keeps it smooth. Twice a second it looks at how frames have been landing. If many miss their turn, resolution drops a notch;
// if that turns out not to help (Low Power Mode holds every page at 30), it goes back up and leaves things be. When all is well for a while, it tries a notch up.
const NOTCHES = [1, 0.86, 0.74, 0.62]; let notch = 0, gaps = [], calmFor = 0, tried = 0, before = 0, held = false, settle = 1;
function pace(dt) {
  if (document.hidden || dt >= 0.1 || (settle -= dt) > 0) { gaps = []; return; }
  gaps.push(dt); if (gaps.length < 45) return;
  const sorted = [...gaps].sort((a, b) => a - b), mean = gaps.reduce((a, b) => a + b) / gaps.length, best = sorted[4]; gaps = [];
  const missing = mean > Math.min(best, 1 / 58) * 1.18;
  if (tried && mean > before * 0.93 && ++tried > 2) { notch = 0; held = true; tried = 0; settle = 0.6; } // two notches down and no faster: something else is holding it
  else if (missing && !held && notch < NOTCHES.length - 1) { if (!tried) { before = mean; tried = 1; } notch++; calmFor = 0; settle = 0.6; }
  else if (!missing) { tried = 0; calmFor++; if (notch && calmFor > 30) { notch--; calmFor = 0; settle = 0.6; } }
  quality = NOTCHES[notch];
}
document.addEventListener('visibilitychange', () => { held = false; tried = 0; gaps = []; settle = 1.5; calmFor = 0; });
function step(dt) {
  budget = Math.min(6, budget + dt * 2);
  if ((lookAgain -= dt) <= 0) { lookAgain = 0.1; if (budget >= 1 && measure() !== shape) { budget--; layout(); } }
  follow();
  const move = calm.matches ? 0.25 : 1;
  time += dt;
  if (live) {
    const ctx = engine.ctx, real = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0);
    clock += ctx.state === 'running' ? dt : 0; const gap = real - clock; clock += Math.abs(gap) > 0.12 ? gap : gap * 0.08;
    live.now = clock - live.session.t0;
    const i = live.now > 0 ? chordAt(live.piece, live.now) : 0, c = live.piece.chords[i];
    if (live.now > 0 && i !== lastChord) { lastChord = i; $('#chord').textContent = c.name; energy = Math.max(energy, c.same ? 0.5 : 0.9); }
  }
  energy = mix(energy, live ? 0.25 : 0, 1 - Math.exp(-dt * 1.3));
  ghost.alpha = mix(ghost.alpha, live || visuals.length ? 0 : 1, 1 - Math.exp(-dt * 1.6)); ghost.now += dt * move;
  for (let i = visuals.length - 1; i >= 0; i--) {
    const v = visuals[i]; if (v.playing) continue;
    v.end ??= v.now; v.now += dt; v.alpha -= dt * 0.55; if (v.alpha <= 0) visuals.splice(i, 1);
  }
  speed = mix(speed, live ? 1 : 0.45, 1 - Math.exp(-dt * 0.9)); travel += dt * (speed + energy * 0.5) * move;
  { const k = 1 - Math.exp(-dt * 2.6), to = linear(shown); inks.forEach((x, i) => inks[i] = mix(x, to[i], k)); rainbow = mix(rainbow, shown.multi ? 1 : 0, k); }
  if (skyMix < 1) { skyMix = Math.min(1, skyMix + dt / 1.6); if (skyMix === 1) oldSky = null; }
  panes.forEach(p => {
    const goal = p.down ? 0.955 : p.over && p.piece ? 1.035 : 1, k = calm.matches ? 60 : 1;
    if (k > 1) { p.s = 1; p.v = 0; } else { for (let i = 0; i < 2; i++) { p.v += ((goal - p.s) * 260 - p.v * 15) * dt / 2; p.s += p.v * dt / 2; } p.s = clamp(p.s, 0.9, 1.1); }
    p.hover = mix(p.hover, p.over && !p.stage ? 1 : 0, 1 - Math.exp(-dt * 9)); p.play = mix(p.play, live?.piece === p.piece && p.piece ? 1 : 0, 1 - Math.exp(-dt * 4));
    if (p.gleam < 1) p.gleam = calm.matches ? 1 : p.gleam + dt / 1.05;
    p.top = p.y - scrolled;
    const tx = p.over && p.piece && !calm.matches ? clamp((pointer.x - p.x) * 0.035, -5, 5) : 0, ty = p.over && p.piece && !calm.matches ? clamp((pointer.y - p.top) * 0.045, -4, 4) : 0;
    p.dx = mix(p.dx, tx, 1 - Math.exp(-dt * 10)); p.dy = mix(p.dy, ty, 1 - Math.exp(-dt * 10));
    const jelly = clamp(p.v * 0.012, -0.02, 0.02); p.sx = p.s + jelly; p.sy = p.s - jelly;
    if (p.piece) { const key = `translate(${p.dx.toFixed(2)}px,${p.dy.toFixed(2)}px) scale(${p.sx.toFixed(4)},${p.sy.toFixed(4)})`; if (key !== p.key) p.el.style.transform = p.key = key; }
    let lx = -0.55, ly = -0.83; if (pointer.on) { lx = pointer.x - p.x; ly = pointer.y - p.top; const l = Math.hypot(lx, ly) || 1, near = clamp(l / 60, 0, 1); lx = mix(-0.55, lx / l, near); ly = mix(-0.83, ly / l, near); }
    p.lx = mix(p.lx, lx, 1 - Math.exp(-dt * 7)); p.ly = mix(p.ly, ly, 1 - Math.exp(-dt * 7));
  });
  draw(dt);
}
function pass(prog, to) { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null); const w = to ? to.w : canvas.width, h = to ? to.h : canvas.height; gl.viewport(0, 0, w, h); gl.useProgram(prog.p); if (prog.u.Q) gl.uniform2f(prog.u.Q, w, h); if (prog.u.R) gl.uniform2f(prog.u.R, W, H); return prog.u; }
const skyUniforms = u => { gl.uniform1f(u.T, travel); gl.uniform1f(u.t, time); gl.uniform1f(u.E, energy); if (u['pal[0]']) { gl.uniform3fv(u['pal[0]'], inks); gl.uniform1f(u.multi, rainbow); } };
let skyWait = 0, skyHalf = false;
function softSky(s, soft) { gl.disable(gl.BLEND); const u = pass(skyPrograms(s).soft, soft); skyUniforms(u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
function crispSky(s, soft, alpha) {
  gl.disable(gl.BLEND); const u = pass(skyPrograms(s).crisp, G.scene); skyUniforms(u); gl.uniform1f(u.A, alpha); gl.bindTexture(gl.TEXTURE_2D, soft.tex);
  if (alpha < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
function drawStrips(u, strips) { strips.forEach(([a, n]) => gl.drawArrays(gl.TRIANGLE_STRIP, a, n)); }
function draw(dt) {
  resize(); if (miniDirty) buildMinis();
  gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(G.quad);
  const k = skyMix * skyMix * (3 - 2 * skyMix);
  // The sky drifts slowly, so it is redrawn 30 times a second whatever the screen does, half of the work at a time.
  // Everything that moves with the music or a finger is drawn on every frame.
  skyWait -= dt;
  if (skyWait <= 0 || G.unseen) {
    skyWait = Math.max(skyWait + 1 / 60, -1 / 60); const both = G.unseen || skyMix < 1; G.unseen = false;
    if (both || !skyHalf) { if (oldSky && skyMix < 1) softSky(oldSky, G.softB); softSky(sky, G.softA); }
    if (both || skyHalf) { if (oldSky && skyMix < 1) crispSky(oldSky, G.softB, 1); crispSky(sky, G.softA, oldSky ? k : 1); gl.bindTexture(gl.TEXTURE_2D, G.scene.tex); gl.generateMipmap(gl.TEXTURE_2D); }
    skyHalf = !skyHalf;
  }
  gl.bindTexture(gl.TEXTURE_2D, G.scene.tex);
  gl.disable(gl.BLEND); gl.bindVertexArray(G.quad); pass(G.blit, null); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  const shownPanes = editing ? desk : panes;
  if (editing) desk.forEach(p => { const r = p.el.getBoundingClientRect(); Object.assign(p, { x: r.left + r.width / 2, top: r.top + r.height / 2, w: r.width, h: r.height, r: p.r || parseFloat(getComputedStyle(p.el).borderRadius) }); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  u = pass(G.glass, null); gl.uniform1f(u.dpr, G.dpr); gl.uniform1f(u.beat, energy);
  const inView = p => p.w > 0 && p.top - p.h / 2 - 50 < H && p.top + p.h / 2 + 50 > (editing ? 0 : p.piece || p.y > stage.y + stage.h ? clipTop : 0);
  shownPanes.forEach(p => {
    if (!inView(p)) return;
    const c = p.piece ? p.piece.rgb[1] : [1, 1, 1];
    gl.uniform4f(u.B, p.x + p.dx, p.top + p.dy, p.w / 2 * p.sx, p.h / 2 * p.sy); gl.uniform1f(u.rad, Math.min(p.r, p.h / 2)); gl.uniform1f(u.gleam, p.gleam); gl.uniform1f(u.hover, p.hover); gl.uniform1f(u.play, p.play);
    gl.uniform1f(u.clipY, editing ? -999 : clipTop); gl.uniform1f(u.calm, p.calm ?? (p.stage ? 1 : 0)); gl.uniform2f(u.L, p.lx, p.ly); gl.uniform2f(u.ptr, pointer.x - p.x, pointer.y - p.top); gl.uniform3f(u.tint, c[0], c[1], c[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  });
  if (editing) return;
  u = pass(G.ribbon, null); gl.bindVertexArray(G.minis.vao); gl.uniform1f(u.mini, 1); gl.uniform1f(u.wide, 8); gl.uniform1f(u.clipY, clipTop);
  const dots = [];
  panes.forEach(p => {
    const m = p.piece && inView(p) && minis.find(x => x.piece === p.piece); if (!m) return;
    const on = live?.piece === p.piece && live.now > 0, head = on ? Math.min(1, (p.piece.passes > 1 ? live.now % p.piece.length : live.now) / lastSound(p.piece)) : -1;
    gl.uniform2f(u.U, p.x + p.dx, p.top + p.dy); gl.uniform2f(u.K, p.sx, p.sy); gl.uniform1f(u.head, head); gl.uniform1f(u.bright, 1 + 0.35 * p.hover);
    drawStrips(u, m.strips);
    if (on && p.top - p.h / 2 > clipTop) for (let v = 0; v < p.piece.voices.length; v++) { const o = voiceAt(p.piece, v, live.now); if (o.gate > 0.05) dots.push(p.x + p.dx + (-m.w / 2 + head * m.w) * p.sx, p.top + p.dy + (m.top + m.h * (1 - (o.n + o.vib * 2 - p.piece.low) / (p.piece.high - p.piece.low))) * p.sy, 20, 0, ...p.piece.rgb[v], 1); }
  });
  if (dots.length) { u = pass(G.point, null); gl.uniform1f(u.dpr, G.dpr); gl.bindVertexArray(G.points.vao); gl.bindBuffer(gl.ARRAY_BUFFER, G.points.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dots), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, dots.length / 8); }

  drawStage(dt);
}
// Everything on the stage is drawn on top of the glass, so it stays sharp and evenly lit.
function drawStage(dt) {
  vn = 0; pts.length = 0; const strips = [], dotted = [], shown = live || ghost, sx = stage.x - stage.w / 2, sy = stage.top - stage.h / 2;
  if (sy + stage.h < 0 || sy > H) return; // scrolled out of sight
  if (ghost.alpha > 0.01) ribbonsFor(ghost, strips, dotted);
  visuals.forEach(v => ribbonsFor(v, strips, dotted));
  const marks = chordLines(shown), hair = [], y0 = sy + Math.min(84, stage.h * 0.23), y1 = sy + stage.h - 22;
  const rule = (x, w, a) => { const f = vn; [[x - w, y0], [x + w, y0], [x - w, y1], [x + w, y1]].forEach(([px, py]) => put(px, py, 0, 9, [1, 1, 1], a)); hair.push([f, 4]); };
  marks.forEach(m => rule(m.x, 0.5, 0.15 * clamp((m.x - sx) / 60, 0, 1) * clamp((sx + stage.w - m.x) / 60, 0, 1)));
  rule(shown.headX, 0.75, 0.6);
  for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.life -= dt * 0.8; s.x += s.vx * dt; s.y += s.vy * dt; s.vy *= 1 - dt; if (s.life <= 0) sparks.splice(i, 1); else addPoint(s.x, s.y + stage.top, s.s, 0, s.c, s.life * s.life * 0.7); }

  gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round((sx + 3) * G.dpr), Math.round((H - sy - stage.h + 3) * G.dpr), Math.round((stage.w - 6) * G.dpr), Math.max(0, Math.round((sy + stage.h - 3 - Math.max(sy + 3, clipTop + 8)) * G.dpr)));
  let u = pass(G.ribbon, null);
  gl.bindVertexArray(G.ribbons.vao); gl.bindBuffer(gl.ARRAY_BUFFER, G.ribbons.buf); gl.bufferData(gl.ARRAY_BUFFER, verts.subarray(0, vn * 8), gl.DYNAMIC_DRAW);
  gl.uniform2f(u.U, 0, 0); gl.uniform2f(u.K, 1, 1); gl.uniform1f(u.mini, 0); gl.uniform1f(u.wide, 16);
  gl.uniform1f(u.dash, 0); drawStrips(u, hair);
  gl.uniform1f(u.dash, 1); gl.uniform1f(u.shift, (shown.now * shown.speed) % 6 - shown.headX % 6 + 600); drawStrips(u, dotted);
  gl.uniform1f(u.dash, 0); drawStrips(u, strips);
  u = pass(G.point, null); gl.uniform1f(u.dpr, G.dpr);
  gl.bindVertexArray(G.points.vao); gl.bindBuffer(gl.ARRAY_BUFFER, G.points.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, pts.length / 8);
  gl.disable(gl.SCISSOR_TEST);

  // note names sit beside the playhead, nudged apart when voices are close
  const ys = (shown.heads || []).slice(), px = shown.headX - sx;
  const order = ys.map((_, v) => v).sort((a, b) => ys[b] - ys[a] || a - b); // singers may cross in someone's own track
  for (let r = 0; r < 4; r++) for (let q = 0; q < order.length - 1; q++) { const v = order[q], w = order[q + 1], gap = ys[v] - ys[w]; if (gap < 17) { ys[v] += (17 - gap) / 2; ys[w] -= (17 - gap) / 2; } }
  nameTags.forEach((tag, v) => {
    const on = live && shown.gates?.[v] > 0.3, text = on ? live.piece.chords[chordAt(live.piece, live.now)].names[v] : '-';
    tag.style.opacity = on ? 1 : 0; if (text === '-') return;
    if (tag.textContent !== text) tag.textContent = text;
    tag.style.color = shown.piece.colors[v]; tag.style.transform = `translate(${px + 14}px,${ys[v] - sy - 10}px)`;
  });
  const coming = marks.filter(m => m.x > shown.headX + 40);
  comingTags.forEach((tag, i) => {
    const m = coming[i]; tag.style.opacity = m ? clamp((m.x - shown.headX - 40) / 40, 0, 1) * clamp((sx + stage.w - m.x - 20) / 50, 0, 1) : 0; if (!m) return;
    if (tag.textContent !== m.name) tag.textContent = m.name; tag.style.transform = `translate(${m.x - sx - 1}px,${y0 - sy - 24}px)`;
  });
}
if (gl) {
  try { start(); requestAnimationFrame(frame); } catch (e) { console.error(e); G = null; root.classList.add('plain'); canvas.hidden = true; }
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', start);
} else { root.classList.add('plain'); canvas.hidden = true; }
}
