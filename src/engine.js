// ---------- The music ----------
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const toMidi = s => {
  const m = /^([A-G])([#b]?)(\d)$/.exec(s);
  return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1);
};

// Each line of a score: beats, chord name, then the voices.
// Four voices, low to high. A dash means that voice is silent. A dot means the same chord, new note.
// sound: which instrument plays it (see INSTRUMENTS). The tunes are relatives: most take one step up, then fall.
// about: where the pattern comes from. glide: seconds of slide before each chord, landing on the beat.
// vib: [rate, depth in cents]. lead: the voice that trembles first on the last chord.
const PIECES = [
  {
    id: 'tragedy', sound: 'organ', mood: 'Tragedy', line: 'One step up, then a long fall', about: 'Chords falling by fifths, as in Baroque arias and Autumn Leaves',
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
    id: 'grief', sound: 'strings', mood: 'Grief', line: 'The ground sinks by half steps', about: 'Built on the sinking bass line of Purcell’s Dido’s Lament',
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
    id: 'elegy', sound: 'piano', mood: 'Elegy', line: 'One sigh, while the chords melt', about: 'Built on the slowly melting chords of Chopin’s E minor Prelude',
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
    id: 'farewell', sound: 'winds', mood: 'Farewell', line: 'Four steps down, twice', about: 'Built on the four falling bass notes of Monteverdi’s Lament of the Nymph',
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
    id: 'regret', sound: 'epiano', mood: 'Regret', line: 'A bright chord goes dark', about: 'Built on the major chord that turns minor, from a hundred old ballads',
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
    id: 'longing', sound: 'harp', mood: 'Longing', line: 'Reaches, and has to let go', about: 'Built on a progression so loved in Japanese pop it’s called the royal road',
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
    id: 'memory', sound: 'musicbox', mood: 'Memory', line: 'Walking home the long way', about: 'Built on the chords of Pachelbel’s Canon',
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
    id: 'prayer', sound: 'choir', mood: 'Prayer', line: 'Each clash slowly gives way', about: 'Built on chains of clashing notes that give way, as in Corelli’s church sonatas',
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
    id: 'vigil', sound: 'reed', mood: 'Vigil', line: 'A slow procession', about: 'Built on La Folia, a pattern composers have borrowed for over 400 years',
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
    id: 'defiance', sound: 'brass', mood: 'Defiance', line: 'Falls, comes back higher', about: 'Built on the four chords behind countless modern anthems',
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
    id: 'devotion', sound: 'glass', mood: 'Devotion', line: 'A long walk down, unafraid', about: 'Built on the walking bass of Bach’s Air on the G String',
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
    id: 'acceptance', sound: 'synth', mood: 'Acceptance', line: 'The same tune, finally at peace', about: 'Tragedy’s melody, note for note. Only the chords beneath it have changed',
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
    id: 'dune', sound: 'voices', mood: 'Dune', line: 'The sand shifts by a half step', about: 'Built on the chords of Hans Zimmer’s Paul’s Dream, in a new arrangement',
    backdrop: 'desert', drama: 0.75, beat: 0.92, glide: 0.45, vib: [5.0, 30], lead: 2, wet: 0.42, gain: 0.96,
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
const N = 4; // voices in everything but the first version's tracks, which have five
const prettyChord = n => n.replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭').replace(/b(\d)/g, '♭$1');

// Turn each score into chords and four voices. A voice knows three things:
// when it slides (always arriving on the beat), when it is sounding, and when it trembles.
// The rule for trembling: only a voice that is about to move does it. A voice that
// has just arrived waits until halfway. A voice left over from the last chord has
// become the tense note, so it starts at once. A voice that will stay put is still.
const TAIL = 1.6, BREATH = 0.45;
let looping = false, seamless = false; // seamless: the last chord leads straight into the first, on the beat, like any other chord change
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
  p.total = t; if (p.endless) p.once = [...p.chords, { ...p.chords[0], t, d: 5 * p.beat, same: false }], p.cycle = p.chords;
  const all = p.chords.flatMap(c => c.notes).filter(n => n !== null);
  p.low = Math.min(...all, 74); p.high = Math.max(...all, p.low + 5);
  return arrange(p);
}
// ---------- The instruments ----------
// The organ is built from pure tones as you listen. The rest are recordings, packed one file each:
// zones are [pitch, where it starts, loop start, loop end, length, gain], in seconds (loop 0 = struck, dies away).
// real: a recorded player. Bending a recording far makes it sound sped up, so only steps of a semitone or two slide;
// bigger leaps pass from one recording to the next. slide: how much of a piece's glide it uses. shake: how much it trembles before moving. early: how soon a note
// starts so it has bloomed by the beat. attack and release: seconds. level: matched by measuring the same piece on each.
const ZONES = /*ZONES*/{}/**/;
const LEVELS = {church: 1.95, reed: 2.17, accordion: 2.01, grand: 4.14, piano: 4.98, epiano: 2.93, harpsi: 4.56, celesta: 6.02, violin: 2.17, violas: 2.02, cellos: 2.4, strings: 2.26, harp: 4.34, guitar: 4.9, eguitar: 2.82, rock: 1.94, sitar: 4.37, dantranh: 4.58, sopsax: 1.99, altosax: 2.08, tenorsax: 1.81, barisax: 2.18, flute: 2.18, oboe: 1.91, clarinet: 2.17, enghorn: 2.05, bassoon: 2.28, recorder: 2.14, panflute: 2.86, shaku: 2.38, harmonica: 1.97, winds: 2.06, trumpet: 1.7, muted: 2.04, horn: 2.05, trombone: 2.15, tuba: 2.58, brass: 2.11, choir: 2.0, voices: 2.45, vibes: 2.95, marimba: 4.95, kalimba: 3.76, musicbox: 4.53, bells: 2.13, glass: 2.6, synth: 2.47, warmpad: 2.52, oldchoir: 2.22, humming: 2.42, oldcello: 2.35, glassharm: 2.66, feltpiano: 3.62, oldcelesta: 3.38}; // matched by tools/level.py
const INSTRUMENTS = {}, FAMILIES = {
  'Keys': {
    organ: { name: 'Organ', slide: 1, shake: 1 },
    church: { name: 'Church organ', real: true, slide: 0.2, shake: 0.15, early: 0.04, attack: 0.06, release: 0.08 },
    reed: { name: 'Harmonium', real: true, slide: 0.35, shake: 0.4, early: 0.03, attack: 0.06, release: 0.07 },
    accordion: { name: 'Accordion', real: true, slide: 0.35, shake: 0.35, early: 0.03, attack: 0.06, release: 0.07 },
    grand: { name: 'Grand piano', struck: true, ring: 0.16 },
    piano: { name: 'Upright piano', struck: true, ring: 0.14 },
    epiano: { name: 'Electric piano', struck: true, ring: 0.18 },
    harpsi: { name: 'Harpsichord', struck: true, ring: 0.1 },
    celesta: { name: 'Celesta', struck: true, ring: 0.5 }
  },
  'Strings': {
    violin: { name: 'Violin', real: true, slide: 0.8, shake: 0.35, early: 0.07, attack: 0.14, release: 0.13 },
    violas: { name: 'Violas', real: true, slide: 0.8, shake: 0.35, early: 0.07, attack: 0.14, release: 0.13 },
    cellos: { name: 'Cellos', real: true, slide: 0.8, shake: 0.35, early: 0.07, attack: 0.14, release: 0.13 },
    strings: { name: 'String section', real: true, slide: 0.8, shake: 0.35, early: 0.07, attack: 0.14, release: 0.13 },
    harp: { name: 'Harp', struck: true, ring: 0.55 },
    guitar: { name: 'Guitar', struck: true, ring: 0.2 },
    eguitar: { name: 'Electric guitar', struck: true, ring: 0.2 },
    rock: { name: 'Rock guitar', real: true, slide: 0.6, shake: 0.5, early: 0.02, attack: 0.04, release: 0.08 },
    sitar: { name: 'Sitar', struck: true, ring: 0.4 },
    dantranh: { name: 'Dan tranh', struck: true, ring: 0.4 }
  },
  'Saxophones': {
    sopsax: { name: 'Soprano sax', real: true, slide: 0.55, shake: 0.35, early: 0.05, attack: 0.06, release: 0.1 },
    altosax: { name: 'Alto sax', real: true, slide: 0.55, shake: 0.35, early: 0.05, attack: 0.06, release: 0.1 },
    tenorsax: { name: 'Tenor sax', real: true, slide: 0.55, shake: 0.35, early: 0.05, attack: 0.06, release: 0.1 },
    barisax: { name: 'Baritone sax', real: true, slide: 0.55, shake: 0.35, early: 0.05, attack: 0.06, release: 0.1 }
  },
  'Winds': {
    flute: { name: 'Flute', real: true, slide: 0.3, shake: 0.35, early: 0.05, attack: 0.06, release: 0.09 },
    oboe: { name: 'Oboe', real: true, slide: 0.3, shake: 0.35, early: 0.05, attack: 0.06, release: 0.09 },
    clarinet: { name: 'Clarinet', real: true, slide: 0.3, shake: 0.35, early: 0.05, attack: 0.06, release: 0.09 },
    enghorn: { name: 'English horn', real: true, slide: 0.3, shake: 0.35, early: 0.05, attack: 0.06, release: 0.09 },
    bassoon: { name: 'Bassoon', real: true, slide: 0.3, shake: 0.35, early: 0.05, attack: 0.06, release: 0.09 },
    recorder: { name: 'Recorder', real: true, slide: 0.3, shake: 0.35, early: 0.05, attack: 0.06, release: 0.09 },
    panflute: { name: 'Pan flute', real: true, slide: 0.3, shake: 0.35, early: 0.05, attack: 0.06, release: 0.09 },
    shaku: { name: 'Shakuhachi', real: true, slide: 0.55, shake: 0.35, early: 0.05, attack: 0.06, release: 0.1 },
    harmonica: { name: 'Harmonica', real: true, slide: 0.55, shake: 0.35, early: 0.05, attack: 0.06, release: 0.1 },
    winds: { name: 'Wind quartet', real: true, slide: 0.3, shake: 0.35, early: 0.05, attack: 0.06, release: 0.09 }
  },
  'Brass': {
    trumpet: { name: 'Trumpet', real: true, slide: 0.35, shake: 0.3, early: 0.05, attack: 0.07, release: 0.1 },
    muted: { name: 'Muted trumpet', real: true, slide: 0.35, shake: 0.3, early: 0.05, attack: 0.07, release: 0.1 },
    horn: { name: 'French horn', real: true, slide: 0.35, shake: 0.3, early: 0.05, attack: 0.07, release: 0.1 },
    trombone: { name: 'Trombone', real: true, slide: 0.7, shake: 0.3, early: 0.05, attack: 0.07, release: 0.1 },
    tuba: { name: 'Tuba', real: true, slide: 0.35, shake: 0.3, early: 0.05, attack: 0.07, release: 0.1 },
    brass: { name: 'Brass section', real: true, slide: 0.35, shake: 0.3, early: 0.05, attack: 0.07, release: 0.1 }
  },
  'Voices': {
    choir: { name: 'Choir', real: true, slide: 0.6, shake: 0.3, early: 0.07, attack: 0.14, release: 0.15 },
    voices: { name: 'Soft voices', real: true, slide: 0.6, shake: 0.3, early: 0.07, attack: 0.14, release: 0.15 }
  },
  'Bells and mallets': {
    vibes: { name: 'Vibraphone', struck: true, ring: 0.6 },
    marimba: { name: 'Marimba', struck: true, ring: 0.4 },
    kalimba: { name: 'Kalimba', struck: true, ring: 0.6 },
    musicbox: { name: 'Music box', struck: true, ring: 0.7 },
    bells: { name: 'Tubular bells', struck: true, ring: 0.9 }
  },
  'Synths': {
    glass: { name: 'Glass', slide: 1, shake: 0.6, early: 0.05, attack: 0.12, release: 0.3 },
    synth: { name: 'Night synth', slide: 1.1, shake: 0.7, early: 0.03, attack: 0.05, release: 0.16 }
  },
  'From the first version': {
    warmpad: { name: 'Warm pad', slide: 1, shake: 0.6, early: 0.05, attack: 0.15, release: 0.3 },
    oldchoir: { name: 'Aah choir', real: true, slide: 0.6, shake: 0.3, early: 0.07, attack: 0.14, release: 0.15 },
    humming: { name: 'Humming', real: true, slide: 0.6, shake: 0.3, early: 0.07, attack: 0.14, release: 0.15 },
    oldcello: { name: 'Four cellos', slide: 0.9, shake: 0.5, early: 0.06, attack: 0.14, release: 0.16 },
    glassharm: { name: 'Old glass', slide: 1, shake: 0.6, early: 0.05, attack: 0.15, release: 0.35 },
    feltpiano: { name: 'Felt piano', struck: true, ring: 0.2 },
    oldcelesta: { name: 'Old celesta', struck: true, ring: 0.5 }
  }
};
for (const [family, set] of Object.entries(FAMILIES)) for (const [id, inst] of Object.entries(set)) INSTRUMENTS[id] = { ...inst, family, level: LEVELS[id] || 1 };
Object.defineProperty(INSTRUMENTS, 'original', { value: { name: 'Original', slide: 1, shake: 1, level: 1 } }); // legacy tracks only, so it never turns up in a list
const instrumentOf = p => INSTRUMENTS[p.sound] || INSTRUMENTS.organ;

// Works out what each voice does.
function arrange(p) {
  if (p.endless) { p.chords = seamless ? p.cycle : p.once; const end = p.chords.at(-1); p.total = end.t + end.d; }
  p.mini = null; // its small score on the tile, to be worked out again
  const first = p.era === 1 && p.sound === 'original';
  const cs = p.chords, last = cs.length - 1, t = p.total, inst = instrumentOf(p), slide = inst.struck ? 0 : inst.slide;
  // How long the move into chord c takes. `fresh`: sung as a new note, not slid into.
  const bend = (c, prev, v) => { if (first) return { fresh: false, bent: true, g: 0.2 }; const size = Math.abs(c.notes[v] - prev.notes[v]), fresh = !!c.again?.[v], leap = inst.real && size > 2; return { fresh, bent: !fresh && !leap && !inst.struck, g: fresh || inst.struck ? 0.03 : Math.min(leap ? 0.14 : p.glide * slide * (inst.real ? 0.6 : 1), prev.d * 0.4) }; };
  const round = p.round = seamless; p.length = round ? t : t + TAIL * 0.4 + BREATH; p.passes ??= 1; // passes: how many times round it will go
  p.end = round ? Infinity : Math.max(t * 0.5, t - TAIL * 0.6); // where the final chord starts to fade
  p.voices = Array.from({ length: cs[0].notes.length }, (_, v) => {
    // spans: when this voice is sounding at all. hits: a held note played again, over the top of itself. notes: each note on its own
    const moves = [], shakes = [], spans = [], hits = [], notes = []; let sung = null;
    const sing = (c, n) => notes.push({ t: c.t, e: Infinity, n }), close = (time, more) => Object.assign(notes.at(-1), { e: time, ...more });
    cs.forEach((c, i) => {
      const n = c.notes[v], next = i < last ? cs[i + 1] : round ? cs[0] : null, before = i > 0 ? cs[i - 1].notes[v] : null;
      if (n === null) { if (before !== null) { spans.at(-1)[1] = c.t; close(c.t); } return; }
      if (before === null) { spans.push([c.t, Infinity]); if (sung !== null && sung !== n) moves.push({ t: c.t, g: 0.01, from: sung, n }); sing(c, n); }
      else if (before !== n) { const { g, bent, fresh } = bend(c, cs[i - 1], v); moves.push({ t: first ? c.t + 0.12 : c.t, g, from: before, n }); close(c.t, bent ? { to: n, g } : { leap: true, over: fresh }); sing(c, n); if (fresh) { hits.push(c.t); notes.at(-1).hit = true; } else notes.at(-1).joined = true; }
      else if (c.again?.[v] || p.replay) { hits.push(c.t); close(c.t, { over: true }); sing(c, n); notes.at(-1).hit = true; }
      sung = n;
      if (round && i === last) { // round the corner, into the first chord
        const m = cs[0].notes[v], first = notes.find(q => q.t === 0);
        if (m === null) { spans.at(-1)[1] = t; close(t); }
        else if (m !== n) { const { g, bent } = bend(cs[0], c, v); moves.push({ t, g, from: n, n: m }); first.corner = 'join'; close(t, bent ? { to: m, g } : { leap: true }); }
        else { if (p.replay) hits.push(t); first.corner = p.replay ? 'hit' : 'join'; close(t, { over: !!p.replay }); }
      }
      if (inst.struck) return;
      if (next && next.notes[v] !== null && next.notes[v] !== n) {
        const off = c.t + c.d - bend(next, c, v).g, on = before === n ? c.t + 0.15 : c.t + c.d * (v === p.eager ? 0.2 : 0.48);
        if (off - on > 0.2) shakes.push([on, off]);
      } else if (next && v === p.eager && next.notes[v] === n) shakes.push([before === n ? c.t : c.t + c.d * 0.2, c.t + c.d]); // a soloist sings through a long note
      else if (!next) shakes.push([c.t + c.d * (v === p.lead ? 0.3 : 0.52), p.length]);
    });
    // Where one note hands over to the next, both fade across the beat by matching amounts, so the sound neither sags nor surges.
    const span = (x, y) => Math.min(0.17, 0.45 * Math.min(x.e - x.t, (y.e === Infinity ? t : y.e) - y.t));
    notes.forEach((q, i) => { const next = notes[i + 1]; if (next && next.t === q.e) q.out = next.in = span(q, next) * (q.over ? 2.4 : 1); }); // a note played again overlaps itself for longer
    if (round && notes[0]?.corner) notes.at(-1).out = notes[0].turn = span(notes.at(-1), notes[0]) * (notes.at(-1).over ? 2.4 : 1);
    const joined = shakes.reduce((out, [on, off]) => { const prev = out.at(-1); if (prev && on - prev[1] < 0.2) prev[1] = off; else out.push([on, off]); return out; }, []);
    return { rate: 4.7 + 1.0 * ((v * 0.37 + p.total * 0.13) % 1), breath: 0.17 + 0.16 * ((v * 0.61 + p.total * 0.29) % 1), start: cs.find(c => c.notes[v] !== null)?.notes[v] ?? 60, on: spans[0]?.[0] ?? 0, spans, moves, hits, notes, shakes: joined };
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
  if (piece.era === 1 && piece.sound === 'original') o.vib = (o.age < 0.45 ? 0.1 : 1 - 0.9 * Math.exp(-(o.age - 0.45) / 0.5)) * (0.7 + 0.3 * Math.sin(2 * Math.PI * voice.breath * t)) * Math.sin(2 * Math.PI * voice.rate * t) * 0.24;
  let gate = 0;
  if (t >= 0 && t < L * piece.passes) for (const [on, off] of voice.spans) { if (tt < on) break; gate = tt < off ? 1 : Math.max(0, 1 - (tt - off) / 0.08); if (tt - on < o.age) o.age = tt - on; }
  for (const h of voice.hits) if (tt >= h && tt - h < o.age) o.age = tt - h;
  o.gate = tt > piece.end ? gate * Math.max(0, 1 - (tt - piece.end) / TAIL) : gate;
  return o;
}
function chordAt(piece, t) {
  if (t >= piece.length * piece.passes) return piece.chords.length - 1;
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
    // The very loudest moments are rounded off instead of crackling. Anything below 0.8 passes through untouched.
    const half = ctx.createGain(), top = ctx.createWaveShaper(), curve = new Float32Array(4097); half.gain.value = 0.5;
    for (let i = 0; i <= 4096; i++) { const x = (i / 2048 - 1) * 2, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.8 ? a : 0.8 + 0.19 * Math.tanh((a - 0.8) / 0.19)); }
    top.curve = curve;
    mix.connect(rumble).connect(air).connect(comp).connect(this.volume).connect(half).connect(top).connect(this.gate = ctx.createGain()).connect(ctx.destination); // gate: closed while the app is in the background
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
  play(piece, t0 = this.ctx.currentTime + 0.08, round = 0) { return new Session(this, piece, t0, round); }
  // The kind of loop changed while `was` was sounding: carry on from the same spot in the newly arranged piece.
  carryOn(was) {
    const { piece } = was, now = this.ctx.currentTime, spot = Math.max(0, now - was.t0) % piece.length; arrange(piece);
    const fresh = this.play(piece, now - (spot > piece.length - 0.05 ? 0 : spot)), g = fresh.out.gain;
    g.setValueAtTime(0, now); g.linearRampToValueAtTime(fresh.level, now + 0.1); fresh.scheduleTo(now + 3); was.stop(0.2); return fresh;
  }
  // Recordings are fetched and unpacked when first needed. The last few stay in memory.
  banks = new Map();
  ready(sound) { return !ZONES[sound] || !!this.banks.get(sound)?.buffer; }
  load(sound) {
    if (!ZONES[sound]) return Promise.resolve();
    let bank = this.banks.get(sound);
    if (bank) { this.banks.delete(sound); this.banks.set(sound, bank); return bank.coming; }
    bank = {}; this.banks.set(sound, bank);
    bank.coming = fetch(ZONES[sound].file).then(res => { if (!res.ok) throw new Error(res.status); return res.arrayBuffer(); }).then(data => new Promise((yes, no) => this.ctx.decodeAudioData(data, yes, no))).then(buffer => {
      // Browsers disagree by a few hundredths on where an mp3 begins, so each file opens with a click at 0.1 s to measure from.
      const d = buffer.getChannelData(0), n = Math.floor(buffer.sampleRate * 0.19); let top = 0; for (let i = 0; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[top])) top = i;
      bank.shift = top / buffer.sampleRate - 0.1; bank.zones = ZONES[sound].zones; bank.buffer = buffer;
      // How each recording begins: how long before it speaks, and how loud that is next to its held tone. Replayed notes use this to come in alike.
      bank.onsets = bank.zones.map(z => {
        if (!z[3]) return { skip: 0, top: 1 };
        const sr = buffer.sampleRate, hop = Math.round(sr * 0.02), a = Math.round((z[1] + bank.shift) * sr), rms = (from, len) => { let q = 0; for (let i = from; i < from + len; i++) q += (d[i] || 0) ** 2; return Math.sqrt(q / len); };
        const held = rms(a + Math.round(z[2] * sr), Math.round((z[3] - z[2]) * sr)) || 1, start = Array.from({ length: Math.min(50, Math.floor(z[2] / 0.02)) }, (_, k) => rms(a + k * hop, hop) / held), soft = Math.max(...start.slice(0, 25)) < 1.25, speaks = Math.max(0, start.findIndex(x => x > (soft ? 0.8 : 0.55))), skip = Math.max(0, speaks * 0.02 - (soft ? 0.01 : 0.05)), k = Math.floor(skip / 0.02);
        return { skip, soft, top: Math.max(0.5, ...start.slice(k, k + 14)) };
      });
      for (const [k, b] of this.banks) { if (this.banks.size <= 5) break; if (k !== sound && b.buffer) this.banks.delete(k); }
    }).catch(e => { this.banks.delete(sound); throw e; });
    return bank.coming;
  }
  prepare(piece) { return piece.sound === 'original' ? Promise.all([hasViolin(piece) && this.load('oldviolin'), new Promise(go => setTimeout(go, 30)).then(() => (this.workshop ||= new Workshop(this.ctx)).warm(piece))]) : this.load(piece.sound); }
  prepared(piece) { return piece.sound === 'original' ? !!this.workshop && !!piece.warm && (!hasViolin(piece) || this.ready('oldviolin')) : this.ready(piece.sound); }
  // One recorded note, ready to start: the nearest recording, sped up or slowed to pitch.
  sample(sound, n) {
    const bank = this.banks.get(sound), z = bank.zones.reduce((best, q) => Math.abs(q[0] - n) < Math.abs(best[0] - n) ? q : best), src = this.ctx.createBufferSource(), rate = 2 ** ((n - z[0]) / 12), at = z[1] + bank.shift;
    src.buffer = bank.buffer; src.playbackRate.value = rate;
    if (z[3]) { src.loop = true; src.loopStart = at + z[2]; src.loopEnd = at + z[3]; }
    // `steady`: come in past the breath or the hammer, somewhere inside the loop, already at full tone
    return { src, rate, gain: z[5], onset: bank.onsets[bank.zones.indexOf(z)], begin: (time, skip, steady) => steady !== undefined && z[3] ? src.start(time, at + z[2] + steady * (z[3] - z[2])) : z[3] ? src.start(time, at + Math.min(skip * rate, z[2])) : src.start(time, at + Math.min(skip * rate, z[4]), Math.max(0, z[4] - skip * rate)) };
  }
}

const hz = m => 440 * 2 ** ((m - 69) / 12);

class Session {
  constructor(engine, piece, t0, round) {
    const ctx = engine.ctx; const old = piece.sound === 'original' && piece.era; this.sound = old ? 'original' : engine.ready(piece.sound) && ZONES[piece.sound] ? piece.sound : 'organ'; this.inst = INSTRUMENTS[this.sound];
    Object.assign(this, { engine, ctx, piece, t0, sources: [], loops: round }); piece.passes = looping ? Infinity : round + 1;
    const gain = value => { const g = ctx.createGain(); g.gain.value = value; return g; };
    const filter = (type, f, q, db = 0) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = db; return b; };
    this.level = old ? piece.loud : piece.gain; this.out = gain(this.level); this.toDry = gain(1 - piece.wet * (old === 1 ? 0.62 : 0.55)); this.toWet = gain(piece.wet * 0.85);
    const D = this.drama = piece.drama || 0, swell = this.swell = gain(1 + 0.36 * D); this.gain = gain;
    this.toDry.gain.value *= 1 - 0.25 * D; this.toWet.gain.value *= 1 + 1.6 * D;
    this.out.connect(swell).connect(this.toDry).connect(engine.dry); swell.connect(this.toWet).connect(engine.wet);
    if (D) this.addDrama(D, gain, filter);
    if (old) { engine.workshop ||= new Workshop(ctx); this.old = new Old(this); return; }
    if (this.sound !== 'organ') {
      const lfo = this.lfo = ctx.createOscillator(); lfo.frequency.value = piece.vib[0]; lfo.start(Math.max(t0, 0)); this.sources.push(lfo);
      this.seats = [0, -0.22, 0.22, 0.05, -0.05].map(x => { const pan = ctx.createStereoPanner(); pan.pan.value = x; pan.connect(gain(this.inst.level)).connect(this.out); return pan; });
      return;
    }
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
      pan.pan.value = [0, -0.11, 0.11, 0.02, -0.02][v];
      pipe.connect(env).connect(gain([1, 0.92, 0.92, 1, 1][v])).connect(pan).connect(room);
      [pitch, pipe].forEach(n => { n.start(t0); this.sources.push(n); });
      return { pitch: pitch.offset, shake: shake.gain, env: env.gain };
    });
  }
  // Drama, from 0 to 1: a far bigger hall, chords that swell, grit, and a bass an octave below.
  addDrama(D, gain, filter) {
    const { ctx, engine, t0 } = this, grit = ctx.createWaveShaper(), curve = new Float32Array(1025); for (let i = 0; i < 1025; i++) curve[i] = Math.tanh((i / 512 - 1) * 5);
    grit.curve = curve; grit.oversample = '2x';
    this.swell.connect(filter('lowpass', 1100, 0.5)).connect(gain(1.2)).connect(grit).connect(filter('lowpass', 2600, 0.5)).connect(gain(0.12 * D)).connect(this.toDry); grit.connect(gain(0.05 * D)).connect(this.toWet);
    const deep = this.deep = gain(1), growl = this.growl = gain(1), level = gain(D);
    deep.connect(gain(0.34)).connect(level); growl.connect(filter('lowpass', 210, 0.9)).connect(gain(0.3)).connect(level); level.connect(this.out);
  }
  passDrama(b) {
    const { piece, drama: D, ctx } = this, soft = this.inst.struck ? 0.5 : 1, at = time => Math.max(0, b + time), stop = Math.min(piece.end, piece.length), groups = piece.chords.filter((c, i) => !i || !c.same);
    // Each chord breathes: it rises through its middle and is back where it began by the next change, so the change itself is level.
    groups.forEach((c, i) => {
      const long = (groups[i + 1]?.t ?? stop) - c.t, rest = 1 + 0.36 * D, full = rest * (1 + 0.16 * D * soft);
      if (!i) this.swell.gain.setTargetAtTime(rest, at(c.t), 0.1);
      this.swell.gain.setTargetAtTime(full, at(c.t + long * 0.12), long * 0.22); this.swell.gain.setTargetAtTime(rest, at(c.t + long * 0.6), long * 0.13);
    });
    // The bass an octave below the lowest singer. Each note is its own pair of tones, faded across the change like everything else.
    const runs = []; piece.chords.forEach(c => { const sung = c.notes.filter(n => n !== null); if (!sung.length) return; const low = Math.min(...sung), n = low >= 35 ? low - 12 : low, last = runs.at(-1); if (last && last.n === n && last.e === c.t) last.e = c.t + c.d; else runs.push({ n, t: c.t, e: c.t + c.d }); });
    runs.forEach((run, i) => {
      const X = Math.min(0.22, (run.e - run.t) * 0.45), final = i === runs.length - 1 && !piece.round, end = final ? piece.end : run.e; if (b + end <= ctx.currentTime) return;
      const from = Math.max(ctx.currentTime, at(run.t - (i || b > this.t0 ? X / 2 : 0))), x = Math.max(at(end) - (final ? 0 : X / 2), from + X);
      [['sine', this.deep], ['sawtooth', this.growl]].forEach(([type, into]) => {
        const o = ctx.createOscillator(), env = this.gain(0); o.type = type; o.frequency.value = hz(run.n); o.connect(env).connect(into);
        env.gain.setValueAtTime(0, from); for (let q = 1; q <= 8; q++) env.gain.linearRampToValueAtTime(Math.sin(Math.PI / 16 * q), from + X * q / 8);
        env.gain.setValueAtTime(1, x); if (final) env.gain.setTargetAtTime(0, x, TAIL * 0.35); else for (let q = 1; q <= 8; q++) env.gain.linearRampToValueAtTime(Math.cos(Math.PI / 16 * q), x + X * q / 8);
        o.start(from); o.stop(x + (final ? TAIL * 2.5 : X + 0.02)); this.sources.push(o); o.addEventListener('ended', () => { env.disconnect(); this.sources = this.sources.filter(q => q !== o); });
      });
    });
  }
  // Queue whole passes through the piece until absolute time T is covered. Repeats are queued late, so looping can still be switched off.
  scheduleTo(T) { while (this.loops < this.piece.passes && this.t0 + this.loops * this.piece.length < T - (this.loops ? 1.8 : 0)) this.pass(this.loops++); }
  setPasses() { this.piece.passes = looping ? Infinity : Math.max(1, this.loops); }
  get over() { return this.ctx.currentTime > this.t0 + this.piece.length * this.piece.passes; }
  pass(k) {
    const { piece } = this, b = this.t0 + k * piece.length, STEPS = 14;
    if (this.deep) this.passDrama(b);
    if (this.old) return this.old.pass(b, k);
    if (this.sound !== 'organ') return piece.voices.forEach((voice, v) => voice.notes.forEach(note => this.sing(voice, v, k && note.corner ? { ...note, in: note.turn, [note.corner === 'hit' ? 'hit' : 'joined']: true } : note, b)));
    piece.voices.forEach((voice, v) => {
      const { pitch, shake, env } = this.lines[v], cents = n => (n - voice.start) * 100;
      pitch.setValueAtTime(0, b);
      voice.moves.forEach(m => {
        pitch.setValueAtTime(cents(m.from), b + m.t - m.g);
        for (let i = 1; i <= STEPS; i++) pitch.linearRampToValueAtTime(cents(m.from + (m.n - m.from) * ease(i / STEPS)), b + m.t - m.g + m.g * i / STEPS);
      });
      voice.shakes.forEach(([on, off]) => { shake.setTargetAtTime(1, b + on, VIB_IN); shake.setTargetAtTime(0, b + off, VIB_OUT); });
      // a held note played again swells up through itself and settles; it never stops
      const loud = [...voice.spans.flatMap(([on, off]) => [[on, 1, 0.03], ...(off < piece.end ? [[off, 0, 0.022]] : [])]), ...voice.hits.flatMap(h => [[h - 0.02, 1.9, 0.03], [h + 0.07, 1, 0.24]]), ...(piece.round ? [] : [[piece.end, 0, TAIL * 0.3]])];
      loud.sort((x, y) => x[0] - y[0]).forEach(([time, to, tau]) => env.setTargetAtTime(to, Math.max(0, b + time), tau));
    });
  }
  // One note of a recorded instrument. The next note starts while this one is still letting go, so nothing is ever cut.
  sing(voice, v, note, b) {
    const { ctx, inst, piece } = this, now = ctx.currentTime, final = note.e === Infinity, end = b + (final ? (inst.struck ? piece.length : piece.end) : note.e), let_go = final ? (inst.struck ? 0.5 : TAIL * 0.3) : inst.struck ? inst.ring : inst.release;
    if (end <= now) return;
    const long = final ? 9 : note.e - note.t, again = note.hit && !inst.struck, cross = !inst.struck && !again && note.in ? note.in : 0, due = Math.max(0, b + note.t - (cross ? cross / 2 : again ? Math.min(0.03, long * 0.1) : Math.min(inst.early || 0, long * 0.3))), time = Math.max(now, due), late = time - due;
    const { src, rate, gain, onset, begin } = this.engine.sample(this.sound, note.n), env = ctx.createGain(), full = gain * [1, 0.92, 0.92, 1, 1][v], peak = again && late <= 0.02 ? Math.min(1.8, Math.max(0.45, 1.6 / onset.top)) : 1; // a note played again is a real new note, breath, bow and all, leaning in and then settling
    const swell = late > 0.02 ? Math.min(0.05, long * 0.3) : cross || (inst.struck ? 0 : again ? Math.min(0.02, long * 0.2) : Math.min(inst.attack, long * 0.3)), CURVE = 10, quarter = Math.PI / 2;
    env.gain.setValueAtTime(swell ? 0 : full, time);
    if (swell) for (let i = 1; i <= CURVE; i++) env.gain.linearRampToValueAtTime(full * peak * Math.sin(quarter * i / CURVE), time + swell * i / CURVE);
    if (peak !== 1) env.gain.setTargetAtTime(full, time + swell, Math.min(0.2, long * 0.15));
    if (note.to !== undefined && note.g > 0.04) for (let i = 0; i <= 14; i++) { const x = end - note.g + note.g * i / 14, y = rate * 2 ** ((note.to - note.n) * ease(i / 14) / 12); if (x > time) i ? src.playbackRate.linearRampToValueAtTime(y, x) : src.playbackRate.setValueAtTime(y, x); }
    const from = Math.max(end - (note.over ? (onset.soft ? 0.05 : 0) : (note.out || 0) / 2), time + swell + 0.005);
    if (note.over && !inst.struck) { // played again: this one steps back to let the new attack through, but holds on underneath until it has bloomed
      const X = note.out, dip = Math.min(0.05, X * 0.3), low = full * (onset.soft ? 0.45 : 0.68); env.gain.setValueAtTime(full, from); env.gain.linearRampToValueAtTime(low, from + dip); env.gain.linearRampToValueAtTime(low, from + X * 0.6); env.gain.linearRampToValueAtTime(0, from + X);
    } else if (note.out && !inst.struck) { env.gain.setValueAtTime(full, from); for (let i = 1; i <= CURVE; i++) env.gain.linearRampToValueAtTime(full * Math.cos(quarter * i / CURVE), from + note.out * i / CURVE); }
    else env.gain.setTargetAtTime(0, Math.max(end, time + swell), let_go);
    const mine = inst.struck ? [] : voice.shakes.filter(([on, off]) => on < (final ? piece.length : note.e) && off > note.t);
    if (mine.length) { const g = ctx.createGain(); g.gain.value = 0; const depth = rate * (2 ** (piece.vib[1] * inst.shake / 1200) - 1); this.lfo.connect(g).connect(src.playbackRate); mine.forEach(([on, off]) => { g.gain.setTargetAtTime(depth, Math.max(time, b + on), VIB_IN); g.gain.setTargetAtTime(0, Math.max(time, b + off), VIB_OUT); }); src.addEventListener('ended', () => { try { this.lfo.disconnect(g); } catch {} }); }
    src.connect(env).connect(this.seats[v]); begin(time, late + (again ? onset.skip : 0), cross ? (note.t * 0.37 + v * 0.23) % 0.9 : undefined); src.stop(note.out && !inst.struck ? from + note.out + 0.02 : end + let_go * 7);
    this.sources.push(src); src.addEventListener('ended', () => { env.disconnect(); this.sources = this.sources.filter(q => q !== src); });
  }
  stop(fade = 1.1) {
    const now = this.ctx.currentTime;
    [this.out, this.haloOut].forEach(o => { if (!o) return; const g = o.gain; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.setTargetAtTime(0, now, fade / 4); });
    this.sources.forEach(s => s.stop(now + fade * 1.6));
    setTimeout(() => { this.toDry.disconnect(); this.toWet.disconnect(); this.haloOut?.disconnect(); }, fade * 2000 + 500);
  }
}
