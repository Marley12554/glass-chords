// ---------- Naming chords ----------
// Shapes are semitones above the root, commonest first. [symbol, shape, plain words]
const SHAPES = [
  ['', [0, 4, 7], 'major'], ['m', [0, 3, 7], 'minor'], ['7', [0, 4, 7, 10], 'seventh'], ['m7', [0, 3, 7, 10], 'minor seventh'], ['maj7', [0, 4, 7, 11], 'major seventh'],
  ['ø7', [0, 3, 6, 10], 'half-diminished'], ['dim7', [0, 3, 6, 9], 'diminished seventh'], ['dim', [0, 3, 6], 'diminished'], ['aug', [0, 4, 8], 'augmented'],
  ['sus4', [0, 5, 7], 'suspended fourth'], ['sus2', [0, 2, 7], 'suspended second'], ['7sus4', [0, 5, 7, 10], 'seventh, suspended'], ['6', [0, 4, 7, 9], 'sixth'], ['m6', [0, 3, 7, 9], 'minor sixth'],
  ['add9', [0, 2, 4, 7], 'major with a ninth'], ['m(add9)', [0, 2, 3, 7], 'minor with a ninth'], ['m(maj7)', [0, 3, 7, 11], 'minor, major seventh'], ['7♭5', [0, 4, 6, 10], 'seventh, flat five'], ['7♯5', [0, 4, 8, 10], 'seventh, sharp five'],
  ['7♭9', [0, 1, 4, 10], 'seventh, flat nine'], ['9', [0, 2, 4, 10], 'ninth'], ['maj9', [0, 2, 4, 11], 'major ninth'], ['m9', [0, 2, 3, 10], 'minor ninth'], ['maj7♯5', [0, 4, 8, 11], 'major seventh, sharp five'],
  ['5', [0, 7], 'open fifth'],
  ['7(no 3)', [0, 7, 10], 'seventh, no third'], ['7(add4)', [0, 4, 5, 10], 'seventh with a fourth']
];
const SHARPS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'], FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const pc = n => ((n % 12) + 12) % 12;
// Spell a note by its letter's distance from the root, so D major says F♯ and B♭ minor says D♭.
function spell(note, rootName, shape) {
  const gap = pc(note - NOTE[rootName[0]] - (rootName[1] === '♯' ? 1 : rootName[1] === '♭' ? -1 : 0));
  const step = [0, 1, 1, 2, 2, 3, shape.includes(6) ? 4 : 3, 4, shape.includes(8) ? 4 : 5, shape.includes(6) && shape.includes(9) ? 6 : 5, 6, 6][gap];
  const letters = 'CDEFGAB', letter = letters[(letters.indexOf(rootName[0]) + step) % 7], off = pc(note - NOTE[letter] + 6) - 6;
  return Math.abs(off) > 1 ? FLATS[pc(note)] : letter + (off > 0 ? '♯' : off < 0 ? '♭' : '');
}
// One name for each pitch across a whole track. Each chord votes for the spelling it would like, by
// how long it lasts, and the winner is used everywhere. White keys are always just their own letter.
function trackNames(steps) {
  const votes = Array(12).fill(0);
  steps.forEach(s => nameChord(s.n).names.forEach((name, v) => { if (s.n[v] !== null) votes[pc(s.n[v])] += name.endsWith('♯') ? s.d : name.endsWith('♭') ? -s.d : 0; }));
  return SHARPS.map((usual, k) => usual.length === 1 ? usual : votes[k] > 0 ? ONLY_SHARPS[k] : votes[k] < 0 ? FLATS[k] : usual);
}
const ONLY_SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
// `table` is what trackNames returns. Without it, the chord is spelled on its own.
function nameChord(notes, table) {
  const plain = table || FLATS;
  const on = notes.filter(n => n !== null);
  if (!on.length) return { name: 'Silence', words: 'Nobody is singing', names: notes.map(() => '-') };
  const bass = pc(Math.min(...on)), set = [...new Set(on.map(pc))];
  if (set.length === 1) return { name: plain[bass], words: 'One note', names: notes.map(n => n === null ? '-' : plain[pc(n)]) };
  let best = null;
  for (const root of set) SHAPES.forEach(([symbol, shape, words], i) => {
    const have = set.map(x => pc(x - root)), fits = have.every(x => shape.includes(x)), missing = shape.filter(x => !have.includes(x));
    if (!fits || (missing.length && !(missing.length === 1 && missing[0] === 7 && shape.length > 2))) return;
    const cost = i + (missing.length ? 9 : 0) + (root === bass ? 0 : 14);
    if (!best || cost < best.cost) best = { cost, root, symbol, shape, words: words + (missing.length ? ', no fifth' : '') };
  });
  if (!best) return { name: plain[bass] + ' ?', words: 'No common name', names: notes.map(n => n === null ? '-' : plain[pc(n)]) };
  const rootName = (table || (best.shape.includes(3) && !best.shape.includes(4) ? SHARPS : FLATS))[best.root], say = n => table ? table[pc(n)] : spell(n, rootName, best.shape);
  return { name: rootName + best.symbol + (best.root === bass ? '' : '/' + say(bass)), words: `${rootName} ${best.words}` + (best.root === bass ? '' : `, ${say(bass)} in the bass`), names: notes.map(n => n === null ? '-' : say(n)) };
}
