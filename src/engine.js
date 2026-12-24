// ---------- The music ----------
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const toMidi = s => {
  const m = /^([A-G])([#b]?)(\d)$/.exec(s);
  return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1);
};

// Each line of a score: beats, chord name, then the voices.
// Four voices, low to high. A dash means that voice is silent. A dot means the same chord, new note.
// Every piece is played on the same organ. The tunes are relatives: most take one step up, then fall.
// about: where the pattern comes from. glide: seconds of slide before each chord, landing on the beat.
// vib: [rate, depth in cents]. lead: the voice that trembles first on the last chord.
const PIECES = [
  {
    id: 'tragedy', mood: 'Tragedy', line: 'One step up, then a long fall', about: 'Chords falling by fifths, as in Baroque arias and Autumn Leaves',
    sky: 'sea', beat: 0.909, glide: 0.4, vib: [5.5, 28], lead: 2, wet: 0.34, gain: 0.92,
    colors: ['#f0808c', '#f5a04c', '#f6d55f', '#fff4dc'],
    score: `4 Dm D3 A3 F4 D5
4 Gm G2 Bb3 G4 D5
4 C7 C3 Bb3 Bb4 E5
4 Fmaj7 F3 A3 A4 E5
4 Bbmaj7 Bb2 Bb3 A4 D5
4 Eø7 E3 Bb3 G4 D5
4 A7 A2 A3 G4 C#5
5 Dm D2 A3 F4 D5`
  },
  {
    id: 'grief', mood: 'Grief', line: 'The ground sinks by half steps', about: 'Built on the sinking bass line of Purcell’s Dido’s Lament',
    sky: 'water', beat: 1.0, glide: 0.5, vib: [5.0, 28], lead: 3, wet: 0.34, gain: 1.02,
    colors: ['#6fa0ff', '#58c4c9', '#a9b8d8', '#eef3ff'],
    score: `4 Gm G3 Bb3 G4 D5
4 F#dim7 F#3 C4 A4 Eb5
4 F7 F3 C4 A4 Eb5
4 Eø7 E3 Bb3 G4 D5
4 Ebmaj7 Eb3 Bb3 G4 D5
2 Dsus4 D3 A3 G4 D5
2 D7 D3 A3 F#4 C5
5 Gm G2 Bb3 G4 Bb4`
  },
  {
    id: 'elegy', mood: 'Elegy', line: 'One sigh, while the chords melt', about: 'Built on the slowly melting chords of Chopin’s E minor Prelude',
    sky: 'nebula', beat: 0.74, glide: 0.26, vib: [5.2, 26], lead: 2, wet: 0.34, gain: 0.97,
    colors: ['#7f8cff', '#3fb7c4', '#c08cff', '#f3eaff'],
    score: `3 Em/G G3 B3 E4 B4
1 . G3 B3 E4 C5
3 B7sus4/F# F#3 A3 E4 B4
1 . F#3 A3 E4 C5
3 B7/F# F#3 A3 D#4 B4
1 . F#3 A3 D#4 C5
3 B7b5/F F3 A3 D#4 B4
1 . F3 A3 D4 B4
3 E7sus4 E3 A3 D4 A4
1 E7 E3 G#3 D4 A4
3 Em7 E3 G3 D4 A4
1 . E3 G3 D4 B4
4 A7/E E3 G3 C#4 A4
4 F#ø7/E E3 F#3 C4 A4
4 B7 B2 F#3 D#4 A4
5 Em E2 G3 E4 G4`
  },
  {
    id: 'farewell', mood: 'Farewell', line: 'Four steps down, twice', about: 'Built on the four falling bass notes of Monteverdi’s Lament of the Nymph',
    sky: 'dusk', beat: 0.85, glide: 0.4, vib: [5.4, 27], lead: 3, wet: 0.34, gain: 0.96,
    colors: ['#8a7bff', '#e07bb0', '#ff9a7a', '#ffe9df'],
    score: `4 Fm F3 Ab3 F4 C5
4 Eb7 Eb3 G3 Eb4 Db5
4 Dbmaj7 Db3 Ab3 F4 C5
2 C7sus4 C3 G3 F4 Bb4
2 C7 C3 G3 E4 Bb4
4 Fm F3 Ab3 F4 Ab4
4 Eb Eb3 G3 Eb4 Bb4
4 Dbmaj7 Db3 F3 C4 Ab4
4 C7 C3 E3 Bb3 G4
5 Fm F2 F3 Ab3 F4`
  },
  {
    id: 'regret', mood: 'Regret', line: 'A bright chord goes dark', about: 'Built on the major chord that turns minor, from a hundred old ballads',
    sky: 'dusk', beat: 0.86, glide: 0.42, vib: [5.3, 27], lead: 2, wet: 0.34, gain: 1.00,
    colors: ['#c98bff', '#ff8e7a', '#ffc08a', '#fff0d2'],
    score: `4 Bb Bb2 D4 Bb4 F5
4 D7/A A2 D4 C5 F#5
4 Gm7 G2 D4 Bb4 F5
4 Bb7/F F2 D4 Ab4 F5
4 Eb Eb3 Bb3 G4 Eb5
4 Ebm6 Eb3 C4 Gb4 Eb5
4 Bb/F F3 Bb3 F4 D5
4 F7 F2 A3 Eb4 C5
5 Bb Bb2 Bb3 D4 Bb4`
  },
  {
    id: 'longing', mood: 'Longing', line: 'Reaches, and has to let go', about: 'Built on a progression so loved in Japanese pop it’s called the royal road',
    sky: 'aurora', beat: 0.88, glide: 0.4, vib: [5.6, 29], lead: 3, wet: 0.34, gain: 1.05,
    colors: ['#39c9a0', '#8fe07a', '#f2e66b', '#ffffff'],
    score: `4 Gmaj7 G2 D4 B4 F#5
4 A7 A2 E4 C#5 G5
4 F#m7 F#2 E4 C#5 F#5
4 Bm7 B2 D4 A4 F#5
4 Em7 E3 D4 G4 E5
4 A7 A2 C#4 G4 E5
5 D D2 D4 F#4 D5`
  },
  {
    id: 'memory', mood: 'Memory', line: 'Walking home the long way', about: 'Built on the chords of Pachelbel’s Canon',
    sky: 'solar', beat: 0.8, glide: 0.38, vib: [5.2, 24], lead: 3, wet: 0.34, gain: 1.02,
    colors: ['#ff8f5a', '#ffc05c', '#ffe680', '#ffffff'],
    score: `4 A A2 E4 A4 C#5
4 E7/G# G#2 E4 B4 D5
4 F#m F#2 C#4 A4 C#5
4 C#m7 C#3 C#4 G#4 B4
4 D6 D3 A3 F#4 B4
4 A/C# C#3 A3 E4 A4
4 Bm7 B2 A3 D4 A4
4 E7 E3 G#3 D4 B4
5 A A2 A3 C#4 A4`
  },
  {
    id: 'prayer', mood: 'Prayer', line: 'Each clash slowly gives way', about: 'Built on chains of clashing notes that give way, as in Corelli’s church sonatas',
    sky: 'nebula', beat: 0.92, glide: 0.4, vib: [5.2, 27], lead: 3, wet: 0.34, gain: 0.97,
    colors: ['#6f9bff', '#8fd8ff', '#d7b8ff', '#ffffff'],
    score: `4 Am A3 E4 C5 E5
2 G7 G3 D4 B4 F5
2 Em7/G G3 D4 B4 E5
2 Fmaj7 F3 C4 A4 E5
2 Dm7/F F3 C4 A4 D5
2 Em7 E3 B3 G4 D5
2 Cmaj7/E E3 B3 G4 C5
2 Dm7 D3 A3 F4 C5
2 Bø7/D D3 A3 F4 B4
2 Esus4 E3 A3 E4 B4
2 E E3 G#3 E4 B4
5 Am A2 A3 E4 A4`
  },
  {
    id: 'vigil', mood: 'Vigil', line: 'A slow procession', about: 'Built on La Folia, a pattern composers have borrowed for over 400 years',
    sky: 'sea', beat: 0.98, glide: 0.36, vib: [5.0, 26], lead: 3, wet: 0.34, gain: 1.01,
    colors: ['#ff8a70', '#ffb45e', '#ffe08a', '#fff7e6'],
    score: `3 Bm B2 F#4 B4 D5
3 F# F#3 F#4 A#4 C#5
3 Bm B2 F#4 B4 D5
3 A A2 E4 C#5 E5
3 D D3 D4 A4 F#5
3 A A2 E4 A4 E5
3 Bm B2 F#4 B4 D5
3 F#7 F#3 E4 A#4 C#5
4 Bm B2 D4 F#4 B4`
  },
  {
    id: 'defiance', mood: 'Defiance', line: 'Falls, comes back higher', about: 'Built on the four chords behind countless modern anthems',
    sky: 'solar', beat: 0.72, glide: 0.32, vib: [5.8, 30], lead: 3, wet: 0.34, gain: 0.91,
    colors: ['#ff6b5e', '#ff9d45', '#ffd84f', '#ffffff'],
    score: `4 Cm C3 G3 Eb4 C5
4 Ab Ab2 Ab3 Eb4 C5
4 Eb Eb3 Bb3 G4 Eb5
4 Bb Bb2 Bb3 F4 D5
4 Cm C3 C4 G4 Eb5
4 Abmaj7 Ab2 C4 G4 Eb5
4 Eb Eb3 Bb3 G4 G5
4 Bb Bb2 Bb3 F4 F5
4 Fm F3 C4 Ab4 F5
4 G7 G3 B3 G4 F5
5 Cm C3 C4 G4 Eb5`
  },
  {
    id: 'devotion', mood: 'Devotion', line: 'A long walk down, unafraid', about: 'Built on the walking bass of Bach’s Air on the G String',
    sky: 'aurora', beat: 0.86, glide: 0.4, vib: [5.3, 25], lead: 2, wet: 0.34, gain: 1.07,
    colors: ['#5f8dff', '#6fd0c0', '#ffc46b', '#fdf6ff'],
    score: `4 G G3 D4 B4 D5
4 Gmaj7/F# F#3 D4 B4 D5
4 Em7 E3 D4 B4 E5
4 G6/D D3 B3 G4 E5
4 C C3 C4 G4 E5
4 G/B B2 D4 G4 D5
4 Am7 A2 C4 G4 C5
4 D7 D3 A3 F#4 C5
5 G G2 G3 D4 B4`
  },
  {
    id: 'acceptance', mood: 'Acceptance', line: 'The same tune, finally at peace', about: 'Tragedy’s melody, note for note. Only the chords beneath it have changed',
    sky: 'water', beat: 0.94, glide: 0.45, vib: [5.2, 24], lead: 2, wet: 0.34, gain: 1.02,
    colors: ['#3fb6d9', '#5fdcc0', '#f6d55f', '#fff4dc'],
    score: `4 D D3 A3 F#4 D5
4 G G2 B3 G4 D5
4 A/C# C#3 A3 A4 E5
4 F#m7 F#2 C#4 A4 E5
4 Bm7 B2 D4 A4 D5
4 Em7 E3 B3 G4 D5
4 A7 A2 A3 G4 C#5
5 D D2 A3 F#4 D5`
  },
  {
    id: 'dune', mood: 'Dune', line: 'The sand shifts by a half step', about: 'Built on the chords of Hans Zimmer’s Paul’s Dream, in a new arrangement',
    sky: 'desert', ownSky: true, beat: 0.92, glide: 0.45, vib: [5.0, 30], lead: 2, wet: 0.42, gain: 0.96,
    colors: ['#e2703a', '#f0a04b', '#ffd27a', '#fff3dc'],
    score: `4 Dm D3 A3 F4 D5
4 Bb Bb2 Bb3 F4 D5
4 Dm D3 A3 F4 D5
4 Eb Eb3 Bb3 G4 Eb5
4 D D3 A3 F#4 D5
4 Cm C3 C4 G4 Eb5
4 Eb Eb2 Bb3 G4 Eb5
4 D D2 A3 F#4 D5
5 Dm D2 A3 F4 D5`
  }
];
const N = 4; // voices
const prettyChord = n => n.replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭').replace(/b(\d)/g, '♭$1');

// Turn each score into chords and four voices. A voice knows three things:
// when it slides (always arriving on the beat), when it is sounding, and when it trembles.
// The rule for trembling: only a voice that is about to move does it. A voice that
// has just arrived waits until halfway. A voice left over from the last chord has
// become the tense note, so it starts at once. A voice that will stay put is still.
const TAIL = 1.6, BREATH = 0.45;
function prepare(p) {
  let t = 0, shown = '';
  const add = (beats, name, same, notes, names, again) => { p.chords.push({ t, d: beats * p.beat, name, same, notes, names, again }); t += beats * p.beat; };
  p.chords = [];
  const table = p.steps && trackNames(p.steps);
  if (p.steps) p.steps.forEach(s => { const c = nameChord(s.n, table); add(s.d, c.name, c.name === shown, s.n, c.names, s.again); shown = c.name; });
  else p.score.split('\n').forEach(line => {
    const [beats, name, ...notes] = line.trim().split(/\s+/);
    if (name !== '.') shown = prettyChord(name);
    add(+beats, shown, name === '.', notes.map(n => n === '-' ? null : toMidi(n)), notes.map(n => n.replace(/\d/, '').replace('#', '♯').replace('b', '♭')));
  });
  p.total = t;
  const all = p.chords.flatMap(c => c.notes).filter(n => n !== null);
  p.low = Math.min(...all, 74); p.high = Math.max(...all, p.low + 5);
  return arrange(p);
}
// Works out what each voice does. Played once, the last chord fades away. Looped (`round`), the last
// chord leads straight back into the first, on the beat, the way any other chord change does.
let looping = false;
function arrange(p, round = looping) {
  const cs = p.chords, last = cs.length - 1, t = p.total;
  p.round = round;
  p.length = round ? t : t + TAIL * 0.4 + BREATH;
  p.end = round ? Infinity : Math.max(t * 0.5, t - TAIL * 0.6); // where the final chord starts to fade
  const gap = c => Math.min(0.1, c.d * 0.25); // the breath before a note is sung again
  p.voices = Array.from({ length: N }, (_, v) => {
    const moves = [], shakes = [], spans = []; let sung = null; // spans: when this voice is sounding at all
    cs.forEach((c, i) => {
      const n = c.notes[v], next = i < last ? cs[i + 1] : round ? cs[0] : null, before = i > 0 ? cs[i - 1].notes[v] : null;
      if (n === null) { if (before !== null) spans.at(-1)[1] = c.t; return; }
      if (before === null) { spans.push([c.t, Infinity]); if (sung !== null && sung !== n) moves.push({ t: c.t, g: 0.01, from: sung, n }); }
      else if (before !== n) moves.push({ t: c.t, g: Math.min(p.glide, cs[i - 1].d * 0.4), from: before, n });
      else if (c.again?.[v] || p.replay) { spans.at(-1)[1] = c.t - gap(cs[i - 1]); spans.push([c.t, Infinity]); } // same note, sung again
      sung = n;
      if (next && next.notes[v] !== null && next.notes[v] !== n) {
        const off = c.t + c.d - Math.min(p.glide, c.d * 0.4), on = before === n ? c.t + 0.15 : c.t + c.d * 0.48;
        if (off - on > 0.2) shakes.push([on, off]);
      } else if (!next) shakes.push([c.t + c.d * (v === p.lead ? 0.3 : 0.52), p.length]);
      if (round && i === last) { // round the corner
        const m = cs[0].notes[v];
        if (m === null) spans.at(-1)[1] = t; else if (m !== n) moves.push({ t, g: Math.min(p.glide, c.d * 0.4), from: n, n: m }); else if (cs[0].again?.[v] || p.replay) spans.at(-1)[1] = t - gap(c);
      }
    });
    const joined = shakes.reduce((out, [on, off]) => { const prev = out.at(-1); if (prev && on - prev[1] < 0.2) prev[1] = off; else out.push([on, off]); return out; }, []);
    return { start: cs.find(c => c.notes[v] !== null)?.notes[v] ?? 60, on: spans[0]?.[0] ?? 0, spans, moves, shakes: joined };
  });
  return p;
}
PIECES.forEach(p => prepare(p));

// Where a voice is at time t: pitch, vibrato in semitones, loudness, seconds since it landed.
// The audio below is automated with these same curves, so the picture is the sound.
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const VIB_IN = 0.2, VIB_OUT = 0.045;
const pitchState = { n: 0, vib: 0, gate: 0, age: 0 };
function voiceAt(piece, v, t) {
  const voice = piece.voices[v], L = piece.length, o = pitchState, tt = t - Math.floor(t / L) * L, m = voice.moves;
  o.n = voice.start; o.age = tt - voice.on;
  for (let i = m.length - 1; i >= 0; i--) {
    if (tt >= m[i].t - m[i].g) { o.n = m[i].from + (m[i].n - m[i].from) * ease((tt - m[i].t + m[i].g) / m[i].g); o.age = tt >= m[i].t ? tt - m[i].t : 9; break; }
  }
  let depth = 0;
  for (const [on, off] of voice.shakes) if (tt > on) depth = tt < off ? 1 - Math.exp(-(tt - on) / VIB_IN) : Math.exp(-(tt - off) / VIB_OUT);
  o.vib = depth * Math.sin(2 * Math.PI * piece.vib[0] * t) * piece.vib[1] / 100;
  let gate = 0;
  if (t >= 0 && (piece.round || t < L)) for (const [on, off] of voice.spans) { if (tt < on) break; gate = tt < off ? 1 : Math.max(0, 1 - (tt - off) / 0.08); if (tt - on < o.age) o.age = tt - on; }
  o.gate = tt > piece.end ? gate * Math.max(0, 1 - (tt - piece.end) / TAIL) : gate;
  return o;
}
function chordAt(piece, t) {
  if (!piece.round && t >= piece.length) return piece.chords.length - 1;
  const tt = ((t % piece.length) + piece.length) % piece.length;
  let i = piece.chords.length - 1;
  while (i > 0 && piece.chords[i].t > tt) i--;
  return i;
}

// ---------- The organ ----------
// Drawbars: a quiet octave below, then harmonics 1, 2, 3, 4 and 8 of the note.
// (Numbered from the octave below, so 2 is the note itself.)
const DRAWBARS = { 1: 0.34, 2: 1, 4: 0.6, 6: 0.24, 8: 0.36, 10: 0.05, 16: 0.15 };
class Engine {
  constructor(ctx, seconds = 5.5) {
    this.ctx = ctx;
    const mix = this.mix = ctx.createGain(); mix.gain.value = 0.2;
    this.dry = ctx.createGain(); this.wet = ctx.createGain();
    const hall = ctx.createConvolver();
    hall.buffer = this.makeHall(seconds);
    const low = ctx.createBiquadFilter(); low.type = 'highpass'; low.frequency.value = 190;
    this.wet.connect(low).connect(hall).connect(mix);
    this.dry.connect(mix);
    const rumble = ctx.createBiquadFilter(); rumble.type = 'highpass'; rumble.frequency.value = 38;
    const air = ctx.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 6500; air.gain.value = 3.5;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10; comp.ratio.value = 4; comp.knee.value = 14; comp.attack.value = 0.02; comp.release.value = 0.35;
    this.volume = ctx.createGain();
    mix.connect(rumble).connect(air).connect(comp).connect(this.volume).connect(this.gate = ctx.createGain()).connect(ctx.destination); // gate: closed while the app is in the background
    this.pipe = this.makePipe();
  }
  // A large stone room: noise whose highs die away faster than its lows.
  makeHall(seconds) {
    const sr = this.ctx.sampleRate, n = Math.floor(sr * seconds), buf = this.ctx.createBuffer(2, n, sr);
    const pre = Math.floor(sr * 0.028);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let a = 0, b = 0;
      const ka = 1 - Math.exp(-2 * Math.PI * 500 / sr), kb = 1 - Math.exp(-2 * Math.PI * 3200 / sr);
      const dl = Math.exp(-6.9 / (4.0 * sr)), dm = Math.exp(-6.9 / (3.8 * sr)), dh = Math.exp(-6.9 / (1.9 * sr));
      let el = 1, em = 1, eh = 1;
      for (let i = pre; i < n; i++) {
        const w = Math.random() * 2 - 1;
        a += ka * (w - a); b += kb * (w - b);
        const build = Math.min(1, (i - pre) / (sr * 0.07));
        const tail = Math.min(1, (n - i) / (sr * 0.5));
        d[i] = (a * 1.5 * el + (b - a) * em + (w - b) * 0.45 * eh) * build * tail;
        el *= dl; em *= dm; eh *= dh;
      }
    }
    return buf;
  }
  // One organ pipe's tone, scaled to equal energy.
  makePipe() {
    const top = 16, re = new Float32Array(top + 1), im = new Float32Array(top + 1);
    const total = Math.sqrt(Object.values(DRAWBARS).reduce((sum, a) => sum + a * a, 0));
    for (const n in DRAWBARS) { const ph = n * 2.4; re[n] = DRAWBARS[n] / total * Math.cos(ph); im[n] = DRAWBARS[n] / total * Math.sin(ph); }
    return this.ctx.createPeriodicWave(re, im, { disableNormalization: true });
  }
  play(piece, t0 = this.ctx.currentTime + 0.08) { if (piece.round !== looping) arrange(piece); return new Session(this, piece, t0); }
}

const hz = m => 440 * 2 ** ((m - 69) / 12);

class Session {
  constructor(engine, piece, t0) {
    const ctx = engine.ctx;
    Object.assign(this, { engine, ctx, piece, t0, sources: [], loops: 0 });
    const gain = value => { const g = ctx.createGain(); g.gain.value = value; return g; };
    const filter = (type, f, q, db = 0) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = db; return b; };
    this.out = gain(piece.gain); this.toDry = gain(1 - piece.wet * 0.55); this.toWet = gain(piece.wet * 0.85);
    this.out.connect(this.toDry).connect(engine.dry);
    this.out.connect(this.toWet).connect(engine.wet);
    // a little warmth off the top, as if the pipes were at the far end of the room
    const room = filter('lowpass', 3600, 0.3);
    room.connect(filter('peaking', 240, 0.8, 1.5)).connect(gain(0.37)).connect(this.out);

    const lfo = ctx.createOscillator(); lfo.frequency.value = piece.vib[0]; lfo.start(t0); this.sources.push(lfo);
    // Each voice has one pitch line, in cents from its first note, and a vibrato that
    // is opened only when the voice is about to move.
    this.lines = piece.voices.map((voice, v) => {
      const pitch = ctx.createConstantSource(), pipe = ctx.createOscillator(), shake = gain(0), depth = gain(piece.vib[1]), env = gain(0), pan = ctx.createStereoPanner();
      pitch.offset.value = 0; pipe.setPeriodicWave(engine.pipe); pipe.frequency.value = hz(voice.start - 12);
      pitch.connect(pipe.detune); lfo.connect(shake).connect(depth).connect(pipe.detune);
      pan.pan.value = [0, -0.11, 0.11, 0.02][v];
      pipe.connect(env).connect(gain([1, 0.92, 0.92, 1][v])).connect(pan).connect(room);
      [pitch, pipe].forEach(n => { n.start(t0); this.sources.push(n); });
      return { pitch: pitch.offset, shake: shake.gain, env: env.gain };
    });
  }
  // Queue whole passes through the piece until absolute time T is covered. Without looping there is just one.
  scheduleTo(T) { while ((!this.loops || this.piece.round) && this.t0 + this.loops * this.piece.length < T) this.pass(this.loops++); }
  get over() { return !this.piece.round && this.ctx.currentTime > this.t0 + this.piece.length; }
  // Looping was switched while this was sounding. Everything up to now stays as it was sung; the rest is queued afresh.
  rearrange() {
    clearTimeout(this.later);
    const p = this.piece, now = this.ctx.currentTime, old = p.length, base = this.t0 + Math.max(0, Math.floor((now - this.t0) / old)) * old, tt = now - base;
    if (p.round === looping || this.over) return;
    if (p.round && tt > old - 0.5) { this.later = setTimeout(() => this.rearrange(), (old - tt) * 1000 + 40); return; } // already heading back to the top, so go round once more
    const cuts = p.voices.map(voice => voice.moves.reduce((cut, m) => base + m.t - m.g < cut && base + m.t >= cut ? base + m.t + 0.002 : cut, now + 0.03)); // never break off a slide halfway
    arrange(p);
    this.t0 = p.round && tt > p.length - 0.1 ? now + 0.1 - p.length : base; this.loops = 0;
    this.lines.forEach((line, v) => Object.values(line).forEach(param => param.cancelScheduledValues(cuts[v])));
    this.cuts = cuts; this.scheduleTo(now + 3);
  }
  pass(k) {
    const { piece } = this, b = this.t0 + k * piece.length, STEPS = 14;
    piece.voices.forEach((voice, v) => {
      const { pitch, shake, env } = this.lines[v], cents = n => (n - voice.start) * 100, cut = this.cuts?.[v] ?? -Infinity;
      const aim = (param, to, time, ease) => { if (time >= cut) param.setTargetAtTime(to, time, ease); };
      if (b >= cut) pitch.setValueAtTime(0, b);
      voice.moves.forEach(m => {
        if (b + m.t - m.g < cut) return;
        pitch.setValueAtTime(cents(m.from), b + m.t - m.g);
        for (let i = 1; i <= STEPS; i++) pitch.linearRampToValueAtTime(cents(m.from + (m.n - m.from) * ease(i / STEPS)), b + m.t - m.g + m.g * i / STEPS);
      });
      voice.shakes.forEach(([on, off]) => { aim(shake, 1, b + on, VIB_IN); aim(shake, 0, b + off, VIB_OUT); });
      voice.spans.forEach(([on, off]) => { aim(env, 1, b + on, 0.03); if (off < piece.end) aim(env, 0, b + off, 0.022); });
      if (!piece.round) env.setTargetAtTime(0, Math.max(b + piece.end, cut), TAIL * 0.3);
    });
  }
  stop(fade = 1.1) {
    clearTimeout(this.later); const now = this.ctx.currentTime, g = this.out.gain;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.setTargetAtTime(0, now, fade / 4);
    this.sources.forEach(s => s.stop(now + fade * 1.6));
    setTimeout(() => { this.toDry.disconnect(); this.toWet.disconnect(); }, fade * 2000 + 500);
  }
}
