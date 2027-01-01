// ---------- Legacy ----------
// Every track from the two versions before this one, with the sounds they were first played on.
// era 1: the very first version. Five voices, each trembling all the time, going round forever.
// era 2: the second. Four voices, and only notes about to move tremble. Its violin is a real one.
// loud: its volume on its original sound. near: today's closest instrument, for a copy opened in the editor.
// endless: written to go round forever, so when it isn't looping it comes home to its first chord.
const LEGACY = [
  { id: 'v2-yearning', era: 2, mood: 'Yearning', line: 'Solo violin over strings', about: 'The violin reaches higher each time, hangs there, and sinks', wide: true, near: 'violin', beat: 0.9, glide: 0.24, vib: [5.8, 27], lead: 3, eager: 3, wet: 0.42, loud: 3.18, colors: ['#8a7bff', '#c47be0', '#ff9a8a', '#ffe9ef'], 
    layers: [{ inst: 'strings', g: 0.22, soft: 1, voices: [0, 1, 2] }, { inst: 'violin', g: 1.12, voices: [3] }],
    score: `2 Amadd9 A2 C4 E4 B4
2 . A2 C4 E4 A4
2 Fmaj7 F2 C4 F4 E5
1 . F2 C4 F4 D5
1 . F2 C4 F4 C5
2 Gsus4 G2 D4 G4 C5
2 G G2 D4 G4 B4
2 C/E E3 C4 G4 F5
1 . E3 C4 G4 E5
1 . E3 C4 G4 D5
2 Dm D3 A3 F4 E5
1 . D3 A3 F4 D5
1 . D3 A3 F4 C5
2 E7sus4 E3 B3 D4 A4
2 E7 E3 B3 D4 G#4
2 Amadd9 A2 C4 E4 B4
1 . A2 C4 E4 C5
1 . A2 C4 E4 E5
2 Dm7 D3 C4 F4 G5
1 . D3 C4 F4 F5
1 . D3 C4 F4 E5
2 G/B B2 D4 G4 A5
1 . B2 D4 G4 G5
1 . B2 D4 G4 F5
2 C C3 E4 G4 E5
2 Fmaj7 F2 C4 A4 B5
2 . F2 C4 A4 A5
1 Bø7/D D3 B3 F4 A5
1 . D3 B3 F4 F5
1 E7 E3 B3 D4 E5
1 . E3 B3 D4 D5
1 . E3 B3 D4 C5
1 . E3 B3 D4 B4
2 Amadd9 A2 C4 E4 B4
3 Am A2 C4 E4 A4` },
  { id: 'v2-manor', era: 2, mood: 'Grand manor', line: 'Pipe organ in a stone hall', about: 'Every held note turns tense, then falls a step', wide: true, near: 'organ', beat: 0.909, glide: 0.4, vib: [5.5, 28], lead: 2, wet: 0.34, loud: 1.05, colors: ['#f0808c', '#f5a04c', '#f6d55f', '#fff4dc'], 
    layers: [{ inst: 'organ', g: 0.6 }],
    score: `4 Dm D3 A3 F4 D5
4 Gm7 G2 Bb3 G4 F5
4 C7 C3 C4 Bb4 E5
4 Fmaj7 F3 C4 A4 E5
4 Bbmaj7 Bb2 Bb3 A4 D5
4 Eø7 E3 Bb3 G4 D5
4 A7 A2 A3 G4 C#5
5 Dm D3 A3 F4 D5` },
  { id: 'v2-majestic', era: 2, mood: 'Majestic', line: 'Choir and organ, growing', about: 'The top note waits while everything climbs to it, then they rise together', near: 'oldchoir', beat: 0.84, glide: 0.5, vib: [5.2, 26], lead: 3, wet: 0.5, loud: 1.56, grow: [0.5, 1.15], colors: ['#ff8f5a', '#ffc05c', '#ffe680', '#ffffff'], 
    layers: [{ inst: 'ah', g: 0.6 }, { inst: 'organ', g: 0.26 }, { inst: 'sub', g: 0.2, voices: [0] }],
    score: `4 D D3 A3 F#4 D5
4 Em7 E3 B3 G4 D5
4 D/F# F#3 D4 A4 D5
4 G G3 D4 B4 D5
2 Asus4 A3 D4 A4 E5
2 A A3 C#4 A4 E5
4 Bb Bb2 D4 Bb4 F5
4 C C3 E4 C5 G5
5 D D3 F#4 D5 A5` },
  { id: 'v2-somber', era: 2, mood: 'Somber', line: 'Four cellos', about: 'One line sinks by half steps. The top note never moves', near: 'oldcello', beat: 1.0, glide: 0.7, vib: [4.6, 24], lead: 3, wet: 0.36, loud: 1.12, colors: ['#6fa0ff', '#58c4c9', '#a9b8d8', '#eef3ff'], 
    layers: [{ inst: 'cello', g: 0.7 }],
    score: `4 Em E3 B3 G4 B4
4 Em/D# D#3 B3 G4 B4
4 Em7/D D3 B3 G4 B4
4 C#ø7 C#3 B3 G4 B4
4 Cmaj7 C3 B3 G4 B4
3 B7sus4 B2 A3 E4 B4
3 B7 B2 A3 D#4 B4
4.5 Em E2 G3 E4 B4` },
  { id: 'v2-nostalgic', era: 2, mood: 'Nostalgic', line: 'Felt piano and old strings', about: 'One inner voice wanders off by half steps and comes home', near: 'feltpiano', beat: 0.82, glide: 0.45, vib: [5.0, 22], lead: 1, wet: 0.36, loud: 1.77, wow: 7, colors: ['#c98bff', '#ff8e7a', '#ffc08a', '#fff0d2'], 
    layers: [{ inst: 'strings', g: 0.44, soft: 1 }], touch: { inst: 'piano', g: 0.62, oct: 0, mode: 'roll' },
    score: `4 F F3 C4 F4 A4
4 Faug F3 C#4 F4 A4
4 F6 F3 D4 F4 A4
4 F7 F3 Eb4 F4 A4
4 Bb Bb2 D4 F4 A4
4 Bbm6 Bb2 Db4 F4 G4
2 Fsus2 F2 C4 F4 G4
4.5 F F2 C4 F4 A4` },
  { id: 'v2-charming', era: 2, mood: 'Charming', line: 'Music box waltz', about: 'Quick little steps. Nobody stays anywhere long', near: 'musicbox', beat: 0.5, glide: 0.13, vib: [6.2, 10], lead: 3, wet: 0.3, loud: 2.57, colors: ['#6fc3ff', '#8fe3a8', '#ffd45e', '#ff9ec4'], 
    layers: [{ inst: 'flute', g: 0.34 }], touch: { inst: 'box', g: 0.6, oct: 12, mode: 'waltz' },
    score: `3 G G3 D4 G4 B4
3 G#dim7 G#3 D4 F4 B4
3 Am7 A3 E4 G4 C5
3 D7/F# F#3 D4 A4 C5
3 G G3 D4 B4 D5
3 B7/F# F#3 D#4 A4 D#5
3 Em E3 E4 B4 E5
3 C C3 E4 G4 E5
3 Cm C3 Eb4 G4 Eb5
3 G/D D3 D4 G4 D5
3 D7 D3 C4 F#4 C5
4 G G2 B3 G4 B4` },
  { id: 'v2-hopeful', era: 2, mood: 'Hopeful', line: 'Harp and bright strings', about: 'Starts close together and opens outward both ways', near: 'harp', beat: 0.76, glide: 0.35, vib: [5.4, 22], lead: 3, wet: 0.34, loud: 2.22, grow: [0.75, 1.1], colors: ['#39c9a0', '#8fe07a', '#f2e66b', '#ffffff'], 
    layers: [{ inst: 'strings', g: 0.46 }], touch: { inst: 'harp', g: 0.5, oct: 0, mode: 'arp' },
    score: `4 C C4 E4 G4 C5
4 G/B B3 D4 G4 D5
4 Am7 A3 C4 G4 E5
4 C/G G3 C4 G4 E5
4 F F3 C4 A4 F5
4 C/E E3 C4 G4 G5
4 F F2 C4 A4 A5
2 Gsus4 G2 C4 G4 G5
2 G G2 B3 G4 G5
4.5 C C3 C4 E4 G5` },
  { id: 'v2-bittersweet', era: 2, mood: 'Bittersweet', line: 'Felt piano and one cello', about: 'Each bright chord clouds over by a single half step', near: 'feltpiano', beat: 0.86, glide: 0.55, vib: [5.0, 24], lead: 2, wet: 0.36, loud: 1.62, colors: ['#5f8dff', '#e58bd0', '#ffc46b', '#fdf3ff'], 
    layers: [{ inst: 'cello', g: 0.46 }], touch: { inst: 'piano', g: 0.66, oct: 0, mode: 'roll' },
    score: `4 A A2 C#4 E4 A4
4 Am A2 C4 E4 A4
4 E/G# G#2 B3 E4 B4
4 C#m7 C#3 B3 E4 G#4
4 F#m7 F#2 A3 E4 A4
4 F#ø7 F#2 A3 E4 C5
2 B7sus4 B2 A3 E4 B4
2 B7 B2 A3 D#4 B4
4.5 Emaj7 E2 G#3 D#4 B4` },
  { id: 'v2-serene', era: 2, mood: 'Serene', line: 'Humming voices', about: 'One voice moves at a time, round and round. It has no ending', near: 'humming', beat: 0.8, glide: 1.1, vib: [4.2, 12], lead: 3, endless: true, wet: 0.5, loud: 0.83, colors: ['#3fb6d9', '#5fdcc0', '#b9ecc0', '#f4fffb'], 
    layers: [{ inst: 'oo', g: 0.62 }, { inst: 'flute', g: 0.16 }],
    score: `4 Ebadd9 Eb3 Bb3 F4 Bb4
4 C7sus4 C3 Bb3 F4 Bb4
4 C7sus4 C3 G3 F4 Bb4
4 Cm7 C3 G3 Eb4 Bb4
4 Cm C3 G3 Eb4 C5
4 Abmaj7 Ab2 G3 Eb4 C5
4 Abadd9 Ab2 Bb3 Eb4 C5
4 Ab6/9 Ab2 Bb3 F4 C5
4 Ab6/9 Ab2 Bb3 F4 Bb4
4 Bb5 Bb2 Bb3 F4 Bb4` },
  { id: 'v2-mysterious', era: 2, mood: 'Mysterious', line: 'Glass and celesta', about: 'Everything creeps by half steps, in opposite directions', near: 'oldcelesta', beat: 0.9, glide: 0.9, vib: [3.6, 20], lead: 3, wet: 0.5, loud: 1.76, colors: ['#3fa7b8', '#7f8cff', '#c08cff', '#dffcff'], 
    layers: [{ inst: 'glass', g: 0.6 }, { inst: 'halo', g: 0.07, voices: [3], oct: 12 }], touch: { inst: 'celesta', g: 0.34, oct: 12, mode: 'moved' },
    score: `4 Em E3 B3 G4 E5
4 Cm/Eb Eb3 C4 G4 Eb5
4 Abm/Eb Eb3 B3 Ab4 Eb5
4 E E3 B3 G#4 E5
4 C#m/E E3 C#4 G#4 E5
4 Am/E E3 C4 A4 E5
4 F F3 C4 A4 F5
4 Db/F F3 Db4 Ab4 F5
4 D#dim7/F# F#3 D#4 A4 F#5
4.5 Em E3 E4 B4 G5` },
  { id: 'v2-tender', era: 2, mood: 'Tender', line: 'Lullaby piano and soft voices', about: 'Two voices walk side by side, always a third apart', near: 'feltpiano', beat: 0.78, glide: 0.4, vib: [4.8, 18], lead: 3, wet: 0.4, loud: 1.19, colors: ['#9a9cf0', '#f7a6b8', '#ffcf8a', '#fff3e4'], 
    layers: [{ inst: 'oo', g: 0.36 }, { inst: 'pad', g: 0.16 }], touch: { inst: 'piano', g: 0.62, oct: 0, mode: 'rock' },
    score: `3 G G2 D4 G4 B4
3 D7sus4/G G2 D4 A4 C5
3 G G2 D4 B4 D5
3 C/E E3 E4 C5 E5
3 G/D D3 D4 B4 D5
3 Am7/C C3 E4 A4 C5
3 G/B B2 D4 G4 B4
3 C C3 E4 G4 C5
3 Am7 A2 E4 G4 C5
3 D7 D3 D4 F#4 C5
4 G G2 D4 G4 B4` },
  { id: 'v2-celestial', era: 2, mood: 'Celestial', line: 'High choir, far away', about: 'Voices arrive one by one from above. The floor comes last', near: 'oldchoir', beat: 0.9, glide: 0.55, vib: [5.0, 22], lead: 1, wet: 0.72, loud: 2.37, colors: ['#6f9bff', '#8fd8ff', '#d7b8ff', '#ffffff'], 
    layers: [{ inst: 'ah', g: 0.5 }, { inst: 'glass', g: 0.2 }, { inst: 'halo', g: 0.14, voices: [1, 2, 3], oct: 12 }],
    score: `3 E - - - E5
3 E5 - - B4 E5
4 A - A4 C#5 E5
4 F#m7 F#2 A4 C#5 E5
4 Dmaj9 D3 A4 C#5 E5
4 Dm6 D3 A4 B4 F5
4 A/E E3 A4 C#5 E5
2 Esus4 E3 A4 B4 E5
2 E E3 G#4 B4 E5
5 A A2 A4 C#5 E5` },
  { id: 'v1-charming', era: 1, mood: 'Charming', line: 'Music box over a warm pad', near: 'musicbox', beat: 0.68, endless: true, wet: 0.55, loud: 1.58, colors: ['#ffb36b', '#ffa192', '#ff8fb8', '#ffbcb0', '#ffe9a8'], 
    layers: [{ inst: 'pad', g: 0.55 }, { inst: 'glass', g: 0.3, voices: [2, 3, 4] }, { inst: 'halo', g: 0.1, voices: [3, 4], oct: 12 }], touch: { inst: 'box', g: 0.5, oct: 12, mode: 'arp' },
    score: `4 Fmaj9 F2 A3 E4 G4 C5
2 Em7b5 E2 G3 D4 G4 Bb4
2 A7 A2 G3 C#4 E4 A4
4 Dm9 D3 F3 C4 E4 A4
2 Cm9 C3 Eb3 Bb3 D4 G4
2 F13 F2 Eb3 A3 D4 G4
4 Bbmaj9 Bb2 D3 A3 C4 F4
4 Bbm6 Bb2 Db3 G3 C4 F4
2 Am7 A2 E3 G3 C4 G4
2 Abdim7 Ab2 D3 F3 B3 F4
4 Gm9 G2 D3 F3 Bb3 A4
4 C13 C3 E3 Bb3 D4 A4` },
  { id: 'v1-nostalgic', era: 1, mood: 'Nostalgic', line: 'Felt piano and worn strings', near: 'feltpiano', beat: 0.8, endless: true, wet: 0.5, loud: 1.27, wow: 9, colors: ['#ff9d7a', '#ffb38e', '#ffc9a3', '#ffd8b5', '#ffe7c7'], 
    layers: [{ inst: 'strings', g: 0.42, soft: 1 }, { inst: 'pad', g: 0.26 }], touch: { inst: 'piano', g: 0.7, oct: 0, mode: 'roll' },
    score: `4 Gmaj9 G2 D3 B3 F#4 A4
4 A A2 E3 C#4 E4 A4
4 F#m7 F#2 E3 C#4 E4 A4
4 Bm9 B2 F#3 C#4 D4 A4
4 Em9 E2 G3 B3 D4 F#4
4 Gm6 G2 G3 Bb3 D4 E4
4 D/F# F#2 F#3 A3 D4 E4
2 A13sus A2 E3 G3 D4 F#4
2 A13 A2 E3 G3 C#4 F#4` },
  { id: 'v1-somber', era: 1, mood: 'Somber', line: 'Low strings, close and slow', near: 'oldcello', beat: 0.95, endless: true, wet: 0.55, loud: 0.91, colors: ['#6f8fd8', '#7fa2e0', '#8fb4e8', '#afcaf4', '#cfe0ff'], 
    layers: [{ inst: 'cello', g: 0.62 }, { inst: 'oo', g: 0.2, voices: [2, 3, 4] }],
    score: `4 Cm9 C3 G3 D4 Eb4 G4
4 G7/B B2 G3 D4 F4 G4
4 Cm7/Bb Bb2 G3 C4 Eb4 G4
4 Am7b5 A2 G3 C4 Eb4 G4
4 Abmaj7 Ab2 G3 C4 Eb4 G4
4 Fm9 F2 Ab3 C4 Eb4 G4
2 Dm7b5 D3 Ab3 C4 D4 F4
2 Gsus4 G2 G3 C4 D4 G4
4 G7 G2 G3 B3 D4 F4` },
  { id: 'v1-majestic', era: 1, mood: 'Majestic', line: 'Full choir with strings beneath', near: 'oldchoir', beat: 0.8, endless: true, wet: 0.62, loud: 1.48, colors: ['#ffb84d', '#ffcc6c', '#ffdf8a', '#ffefc4', '#ffffff'], 
    layers: [{ inst: 'ah', g: 0.62 }, { inst: 'strings', g: 0.34 }, { inst: 'sub', g: 0.26, voices: [0] }, { inst: 'halo', g: 0.1, voices: [3, 4], oct: 12 }],
    score: `4 Dadd9 D3 A3 E4 F#4 A4
4 Bm B2 F#3 D4 F#4 B4
4 Gadd9 G2 B3 D4 A4 D5
2 Asus4 A2 A3 E4 A4 D5
2 A A2 A3 E4 A4 C#5
4 Bb Bb2 Bb3 F4 Bb4 D5
4 C C3 G3 E4 C5 E5
4 D D3 A3 F#4 D5 F#5
4 Em9 E3 B3 G4 D5 F#5
2 Asus4 A2 A3 E4 D5 E5
2 A A2 A3 E4 C#5 E5` },
  { id: 'v1-yearning', era: 1, mood: 'Yearning', line: 'Synth violin above held strings', near: 'violin', beat: 0.82, endless: true, wet: 0.55, loud: 1.68, colors: ['#ff7f8e', '#ff8fa7', '#ff9fc0', '#ffbcd3', '#ffd9e6'], 
    layers: [{ inst: 'strings', g: 0.4, soft: 1, voices: [0, 1, 2, 3] }, { inst: 'solo', g: 0.5, voices: [4] }, { inst: 'pad', g: 0.22 }],
    score: `2 Fmaj7#11 F2 A3 C4 E4 B4
2 Fmaj7 F2 A3 C4 E4 A4
4 G6 G2 B3 D4 E4 G4
4 Em7 E2 B3 D4 E4 G4
4 Am9 A2 B3 C4 E4 G4
4 Dm7 D3 A3 C4 F4 C5
4 E7 E3 B3 D4 G#4 B4
4 Am A2 C4 E4 A4 C5
2 Am7/G G2 C4 E4 A4 C5
2 F#m7b5 F#2 C4 E4 A4 C5` },
  { id: 'v1-dreamy', era: 1, mood: 'Dreamy', line: 'Glass harmonica in slow drift', near: 'glassharm', beat: 0.88, endless: true, wet: 0.72, loud: 1.40, colors: ['#7f9cff', '#9a9cff', '#b59cff', '#bfc6ff', '#c9f0ff'], 
    layers: [{ inst: 'glass', g: 0.5 }, { inst: 'pad', g: 0.34 }, { inst: 'halo', g: 0.16, voices: [2, 3, 4], oct: 12 }],
    score: `4 Dbmaj9 Db3 Ab3 F4 C5 Eb5
4 Eb/Db Db3 G3 Eb4 Bb4 Eb5
4 Cm9 C3 G3 Eb4 Bb4 D5
4 Fm9 F2 Ab3 Eb4 G4 C5
4 Amaj7 A2 G#3 E4 G#4 C#5
4 Emaj7 E3 G#3 D#4 G#4 B4
4 Gbadd9 Gb2 Bb3 Db4 Ab4 Bb4
4 Ab9sus Ab2 Bb3 Db4 Gb4 Bb4` },
  { id: 'v1-hopeful', era: 1, mood: 'Hopeful', line: 'Harp and bright strings', near: 'harp', beat: 0.72, endless: true, wet: 0.5, loud: 1.60, colors: ['#7fe0a8', '#a4eaa1', '#c8f59a', '#e4f6ae', '#fff6c2'], 
    layers: [{ inst: 'strings', g: 0.48 }, { inst: 'halo', g: 0.08, voices: [3, 4], oct: 12 }], touch: { inst: 'harp', g: 0.56, oct: 0, mode: 'arp' },
    score: `2 Gadd9 G2 D3 B3 D4 A4
2 G G2 D3 B3 D4 B4
4 Em7 E2 E3 B3 D4 G4
4 Cmaj9 C3 E3 B3 D4 G4
2 Dsus4 D3 F#3 A3 D4 G4
2 D D3 F#3 A3 D4 F#4
4 G/B B2 G3 B3 D4 G4
4 C6 C3 G3 C4 E4 A4
4 A7/C# C#3 G3 C#4 E4 A4
2 D D3 A3 D4 F#4 A4
2 D7 D3 A3 C4 F#4 D5` },
  { id: 'v1-bittersweet', era: 1, mood: 'Bittersweet', line: 'Felt piano with a cello', near: 'feltpiano', beat: 0.82, endless: true, wet: 0.52, loud: 1.16, colors: ['#8fa8ff', '#b9a7ec', '#e3a6d8', '#f1bccd', '#ffd3c2'], 
    layers: [{ inst: 'cello', g: 0.44 }, { inst: 'glass', g: 0.2, voices: [3, 4] }], touch: { inst: 'piano', g: 0.72, oct: 0, mode: 'roll' },
    score: `4 Dmaj7 D3 A3 C#4 F#4 A4
4 Dm6 D3 A3 B3 F4 A4
4 C#m7 C#3 G#3 B3 E4 G#4
2 F#9sus F#2 F#3 B3 E4 G#4
2 F#9 F#2 F#3 A#3 E4 G#4
4 Bm9 B2 F#3 A3 D4 C#5
2 E13sus E3 F#3 A3 D4 C#5
2 E7 E3 G#3 B3 D4 B4
4 Amaj9 A2 G#3 C#4 E4 B4
4 A9 A2 G3 C#4 E4 B4` },
  { id: 'v1-serene', era: 1, mood: 'Serene', line: 'Humming choir, barely moving', near: 'humming', beat: 1.02, endless: true, wet: 0.68, loud: 0.72, colors: ['#5fd6d0', '#7fdfe0', '#9fe8f0', '#c2f4f4', '#e6fff8'], 
    layers: [{ inst: 'oo', g: 0.6 }, { inst: 'pad', g: 0.2 }, { inst: 'flute', g: 0.2, voices: [4] }],
    score: `2 Eb Eb3 Bb3 Eb4 G4 Bb4
2 Ebadd9 Eb3 Bb3 F4 G4 Bb4
4 Cm7 C3 Bb3 Eb4 G4 Bb4
4 Abmaj9 Ab2 C4 Eb4 G4 Bb4
4 Ebadd9/G G2 Bb3 Eb4 F4 Bb4
4 Fm9 F2 Ab3 Eb4 G4 C5
2 Bb11 Bb2 Ab3 Eb4 F4 C5
2 Bb7 Bb2 Ab3 D4 F4 Bb4` },
  { id: 'v1-mysterious', era: 1, mood: 'Mysterious', line: 'Celesta and dark glass', near: 'oldcelesta', beat: 0.86, endless: true, wet: 0.68, loud: 0.94, colors: ['#4fc4c9', '#67a8e4', '#7f8cff', '#b0a2ff', '#e0b8ff'], 
    layers: [{ inst: 'glass', g: 0.4 }, { inst: 'oo', g: 0.4 }, { inst: 'halo', g: 0.1, voices: [4], oct: 12 }], touch: { inst: 'celesta', g: 0.38, oct: 12, mode: 'roll' },
    score: `4 Em E3 B3 E4 G4 B4
4 Cm/Eb Eb3 C4 Eb4 G4 C5
4 Abm/Eb Eb3 B3 Eb4 Ab4 B4
4 C/E E3 C4 E4 G4 C5
4 Am/E E3 C4 E4 A4 C5
4 Fm F3 C4 F4 Ab4 C5
4 Dbmaj7/F F3 C4 F4 Ab4 Db5
2 F#m7b5 F#3 C4 E4 A4 C5
2 B7/F# F#3 B3 D#4 A4 B4` },
  { id: 'v1-tender', era: 1, mood: 'Tender', line: 'Lullaby piano and soft voices', near: 'feltpiano', beat: 0.8, endless: true, wet: 0.55, loud: 1.02, colors: ['#ffb0a0', '#ffbcbe', '#ffc8dc', '#ffdcde', '#fff0e0'], 
    layers: [{ inst: 'oo', g: 0.4 }, { inst: 'pad', g: 0.26 }], touch: { inst: 'piano', g: 0.56, oct: 0, mode: 'arp' },
    score: `4 Cmaj9 C3 G3 D4 E4 B4
4 Gadd9/B B2 G3 D4 G4 A4
4 Am9 A2 G3 C4 E4 B4
4 Em/G G2 G3 B3 E4 B4
4 Fmaj9 F2 A3 C4 E4 G4
4 C/E E2 G3 C4 E4 G4
4 Dm7 D3 A3 C4 F4 A4
2 G9sus G2 A3 C4 F4 A4
2 G9 G2 G3 B3 F4 A4` },
  { id: 'v1-celestial', era: 1, mood: 'Celestial', line: 'High choir in an endless room', near: 'oldchoir', beat: 0.9, endless: true, wet: 0.8, loud: 1.66, colors: ['#8fb8ff', '#b2c2ff', '#d4ccff', '#eae6ff', '#ffffff'], 
    layers: [{ inst: 'ah', g: 0.5 }, { inst: 'glass', g: 0.26 }, { inst: 'sub', g: 0.18, voices: [0] }, { inst: 'halo', g: 0.2, voices: [2, 3, 4], oct: 12 }],
    score: `4 Aadd9 A2 E4 B4 C#5 E5
4 F#m7 F#2 E4 A4 C#5 E5
4 Dmaj9 D3 F#4 A4 C#5 E5
4 Dm6/9 D3 F4 A4 B4 E5
4 Aadd9/C# C#3 E4 A4 B4 E5
4 Cmaj7 C3 E4 G4 B4 E5
4 Fmaj7 F2 E4 A4 C5 E5
4 Gadd9 G2 D4 A4 B4 D5
2 Esus4 E2 E4 A4 B4 E5
2 E E2 E4 G#4 B4 E5` }
];
LEGACY.forEach(p => { if (p.era === 1) Object.assign(p, { glide: 0.3, vib: [5.2, 20], lead: 4, about: 'From the first version, with five voices' }); Object.assign(p, { sound: 'original', gain: 1 }); PIECES.push(prepare(p)); });

// What those versions were built from. h: strength of harmonic n. uni: players per voice. air: bow or breath noise.
const OLD_INST = {
  // Drawbars on a pipe organ: a quiet octave below, then harmonics 1, 2, 3, 4 and 8 of the note.
  organ:   { h: n => ({ 1: 0.34, 2: 1, 4: 0.6, 6: 0.24, 8: 0.36, 10: 0.05, 16: 0.15 })[n] || 0, top: 16, oct: -12, uni: 1, spread: 0, jitter: 0, level: 0.62, attack: 0.03, flat: true },
  strings: { h: n => n ** -1.05, top: 48, uni: 4, spread: 8, jitter: 3, level: 0.34, air: 0.012, attack: 0.28, first: { spread: 9, jitter: 5, vib: 15 } },
  cello:   { h: n => n ** -1.15 * (n === 2 ? 1.25 : 1), top: 40, uni: 3, spread: 6, jitter: 3, level: 0.42, air: 0.012, attack: 0.32, first: { spread: 7, jitter: 5, vib: 16 } },
  solo:    { h: n => 1 / n * (n === 3 ? 1.2 : 1), top: 44, uni: 1, spread: 0, jitter: 3, level: 0.42, air: 0.02, attack: 0.18, first: { spread: 0, jitter: 5, vib: 24 } },
  ah:      { h: n => n ** -1.25, top: 44, uni: 5, spread: 10, jitter: 6, level: 1, air: 0.03, attack: 0.3, first: { spread: 12, jitter: 11, vib: 24 } },
  oo:      { h: n => n ** -1.5, top: 30, uni: 4, spread: 8, jitter: 5, level: 1, air: 0.02, attack: 0.35, first: { spread: 10, jitter: 9, vib: 20 } },
  pad:     { h: n => n ** -1.4, top: 28, uni: 3, spread: 9, jitter: 3, level: 0.4, attack: 0.5, first: { spread: 9, jitter: 3, vib: 5 } },
  glass:   { h: n => [0, 1, 0.1, 0.16, 0.02, 0.035][n] || 0, top: 5, uni: 2, spread: 2, jitter: 1, level: 0.42, attack: 0.4, first: { spread: 3, jitter: 2, vib: 8 } },
  flute:   { h: n => [0, 1, 0.34, 0.14, 0.05, 0.02][n] || 0, top: 5, uni: 1, spread: 0, jitter: 2, level: 0.4, air: 0.03, attack: 0.2, first: { spread: 0, jitter: 5, vib: 16 } },
  halo:    { h: n => [0, 1, 0.06][n] || 0, top: 2, uni: 2, spread: 7, jitter: 4, level: 0.5, attack: 1.4, wetOnly: true, first: { spread: 7, jitter: 4, vib: 8 } },
  sub:     { h: n => [0, 1, 0.3, 0.1][n] || 0, top: 3, uni: 1, spread: 0, jitter: 2, level: 0.6, attack: 0.5, first: { spread: 0, jitter: 2, vib: 0 } }
};
const VOWELS = {
  ahLow:  [[640, 1, 130], [1080, 0.55, 150], [2600, 0.3, 260], [3100, 0.2, 300]],
  ahHigh: [[800, 1, 170], [1200, 0.5, 190], [2900, 0.2, 300], [3900, 0.1, 360]],
  ooLow:  [[340, 0.85, 160], [800, 0.36, 180], [2500, 0.04, 300]],
  ooHigh: [[440, 0.8, 300], [950, 0.4, 260], [2700, 0.035, 320]]
};
// Struck sounds, built from decaying partials: [ratio, strength, seconds]
const STRUCK = {
  box:     { len: 3.2, parts: [[1, 1, 1.5], [2.003, 0.16, 0.8], [3.01, 0.1, 0.45], [5.42, 0.12, 0.16], [8.9, 0.05, 0.07]], click: 0.015 },
  celesta: { len: 3.0, parts: [[1, 1, 1.3], [2.0, 0.1, 0.7], [4.0, 0.16, 0.35], [6.3, 0.05, 0.12]], click: 0.02 },
  harp:    { len: 3.0, parts: [[1, 1, 1.2], [2, 0.55, 0.8], [3.001, 0.3, 0.55], [4.003, 0.18, 0.4], [5.006, 0.1, 0.28], [6.01, 0.07, 0.2], [7.02, 0.04, 0.15]], click: 0.03 },
  piano:   { len: 4.5, parts: [[1, 1, 1.9], [1.0012, 0.5, 2.6], [2.001, 0.42, 1.2], [3.004, 0.2, 0.75], [4.01, 0.1, 0.5], [5.02, 0.06, 0.32], [6.04, 0.03, 0.22]], click: 0.06 }
};
const hasViolin = p => p.sound === 'original' && p.layers?.some(l => l.inst === 'violin');

// The workshop: tones and noises that every old track shares, made when one is first played.
class Workshop {
  constructor(ctx) {
    this.ctx = ctx; this.waves = {}; this.struck = {};
    // slow, seamless random drift, so no two players stay perfectly in tune
    const sr = 8000, secs = 16, wander = this.wander = ctx.createBuffer(1, sr * secs, sr), d = wander.getChannelData(0);
    for (let k = 0; k < 26; k++) {
      const f = Math.round((0.15 + 5.5 * Math.random() ** 1.6) * secs) / secs, w = 2 * Math.PI * f / sr, ph = Math.random() * 6.283, g = 0.42 / Math.sqrt(1 + f), c = 2 * Math.cos(w);
      let y1 = Math.sin(ph - w), y2 = Math.sin(ph - 2 * w); for (let i = 0; i < d.length; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; d[i] += g * y; }
    }
    const noise = this.noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), n = noise.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
  }
  wave(name, k) {
    return this.waves[name + k] ||= (() => {
      const s = OLD_INST[name], re = new Float32Array(s.top + 1), im = new Float32Array(s.top + 1); let e = 0;
      for (let n = 1; n <= s.top; n++) { const ph = Math.random() * 6.283, a = s.h(n); re[n] = a * Math.cos(ph); im[n] = a * Math.sin(ph); e += a * a; }
      for (let n = 1; n <= s.top; n++) { re[n] /= Math.sqrt(e); im[n] /= Math.sqrt(e); } // equal energy rather than equal peak, so players balance
      return this.ctx.createPeriodicWave(re, im, { disableNormalization: true });
    })();
  }
  struckNote(name, midi) {
    const base = Math.round(midi / 4) * 4, key = name + base;
    if (!this.struck[key]) {
      const s = STRUCK[name], sr = this.ctx.sampleRate, n = Math.floor(s.len * sr), buf = this.ctx.createBuffer(1, n, sr), d = buf.getChannelData(0), f0 = 440 * 2 ** ((base - 69) / 12), reg = 2 ** ((60 - base) / 30);
      for (const [ratio, amp, dec] of s.parts) {
        const f = f0 * ratio; if (f > sr * 0.42) continue;
        const w = 2 * Math.PI * f / sr, c = 2 * Math.cos(w), r = Math.exp(-1 / (dec * reg * sr)); let y1 = Math.sin(-w), y2 = Math.sin(-2 * w), env = amp * 0.5;
        for (let i = 0; i < n; i++) { const y = c * y1 - y2; y2 = y1; y1 = y; d[i] += y * env; env *= r; }
      }
      let lp = 0; for (let i = 0; i < sr * 0.03; i++) { lp += 0.25 * (Math.random() * 2 - 1 - lp); d[i] += lp * s.click * Math.exp(-i / (sr * 0.006)); }
      const fadeIn = sr * (name === 'piano' ? 0.005 : 0.0015), out = sr * 0.15;
      for (let i = 0; i < fadeIn; i++) d[i] *= i / fadeIn;
      for (let i = 0; i < out; i++) d[n - 1 - i] *= i / out;
      this.struck[key] = buf;
    }
    return { buffer: this.struck[key], rate: 2 ** ((midi - base) / 12) };
  }
  warm(piece) { if (piece.touch) new Set(piece.chords.flatMap(c => c.notes)).forEach(n => { if (n !== null) { this.struckNote(piece.touch.inst, n); this.struckNote(piece.touch.inst, n + piece.touch.oct); } }); piece.warm = true; }
}

// One old track, playing. It lives inside a Session, which looks after the hall, Drama, looping and stopping.
class Old {
  constructor(session) {
    const { engine, ctx, piece, t0 } = session; Object.assign(this, { session, ctx, piece, t0, first: piece.era === 1, shop: engine.workshop, players: [], bright: [] });
    this.swell = this.gain(this.first ? 0.9 : 1); this.swell.connect(session.out);
    this.halo = this.gain(1); this.halo.connect(session.haloOut = this.gain(piece.loud)).connect(engine.wet);
    const start = n => { n.start(Math.max(0, t0)); session.sources.push(n); return n; }, osc = f => { const o = ctx.createOscillator(); o.frequency.value = f; return start(o); };
    const lfo = this.first ? null : osc(piece.vib[0]);
    // Each voice has one pitch line, in cents from its first note, and one vibrato, that every player follows.
    this.lines = piece.voices.map(voice => {
      const pitch = ctx.createConstantSource(), line = this.gain(1), shake = this.gain(this.first ? 0.1 : 0); pitch.offset.value = 0; start(pitch).connect(line);
      if (this.first) { const lean = this.gain(0.7); osc(voice.breath).connect(this.gain(0.3)).connect(lean.gain); osc(voice.rate).connect(lean).connect(shake); } // it comes and goes, the way a singer leans in and relaxes
      else lfo.connect(shake).connect(this.gain(piece.vib[1])).connect(line);
      return { pitch: pitch.offset, shake, line };
    });
    if (piece.wow) this.loop(this.shop.wander, 0.5).connect(this.wow = this.gain(piece.wow));
    piece.layers.forEach(layer => this.addLayer(layer));
  }
  gain(value) { const g = this.ctx.createGain(); g.gain.value = value; return g; }
  loop(buffer, rate = 1) { const s = this.ctx.createBufferSource(); s.buffer = buffer; s.loop = true; s.playbackRate.value = rate; s.start(Math.max(0, this.t0), Math.random() * buffer.duration); this.session.sources.push(s); return s; }
  filter(type, f, q, g) { const b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; if (g !== undefined) b.gain.value = g; return b; }
  // The body each instrument sounds through: a throat, a wooden box, or a soft filter.
  body(layer, high) {
    const input = this.gain(1), name = layer.inst, out = this.gain(1);
    if (name === 'organ') input.connect(this.filter('lowpass', 3600, 0.3)).connect(this.filter('peaking', 240, 0.8, 1.5)).connect(out);
    else if (name === 'ah' || name === 'oo') {
      VOWELS[name + (high ? 'High' : 'Low')].forEach(([f, g, bw]) => input.connect(this.filter('bandpass', f, f / bw)).connect(this.gain(g)).connect(out));
      input.connect(this.filter('lowpass', high ? 900 : 420, 0.4)).connect(this.gain(name === 'oo' ? 0.4 : 0.2)).connect(out);
    } else if (name === 'strings' || name === 'cello' || name === 'solo') {
      const cut = layer.soft ? 1900 : name === 'cello' ? 1900 : name === 'solo' ? 3400 : 3000, lp = this.filter('lowpass', cut, 0.3);
      input.connect(this.filter('highpass', 70, 0.5)).connect(this.filter('peaking', 290, 1.2, 3)).connect(this.filter('peaking', 520, 1.6, 2)).connect(this.filter('peaking', 1350, 1.2, -2.5)).connect(lp).connect(this.filter('lowpass', cut * 2.2, 0.3)).connect(out);
      if (this.first) this.bright.push([lp.frequency, cut]);
    } else if (name === 'pad') {
      const lp = this.filter('lowpass', 1150, 0.5); this.loop(this.shop.wander, 0.25).connect(this.gain(240)).connect(lp.frequency);
      input.connect(this.filter('highpass', 60, 0.5)).connect(lp).connect(out);
    } else input.connect(out);
    return { input, out };
  }
  addLayer(layer) {
    if (layer.inst === 'violin') { if (this.session.engine.ready('oldviolin')) return this.addViolin(layer); layer = { ...layer, inst: 'solo', g: layer.g * 1.3 }; }
    const { ctx, piece, t0, shop, first } = this, s = { ...OLD_INST[layer.inst], ...(first ? OLD_INST[layer.inst].first : {}) }, oct = (layer.oct || 0) + (s.oct || 0), solo = layer.inst === 'solo';
    const bodies = [this.body(layer, false), this.body(layer, true)];
    bodies.forEach(b => { b.out.gain.value = layer.g * s.level; b.out.connect(s.wetOnly ? this.halo : this.swell); });
    (layer.voices || piece.voices.map((_, v) => v)).forEach(v => {
      const env = this.gain(0), pan = ctx.createStereoPanner(), ref = piece.voices[v].start;
      pan.pan.value = first ? [0, -0.35, 0.35, -0.2, 0.15][v] * (solo ? 0.4 : 1) : [0, -0.28, 0.28, 0.06][v] * (s.flat || solo ? 0.4 : 1);
      const balance = (first ? [0.95, 0.72, 0.72, 0.78, 0.92] : s.flat ? [1, 0.92, 0.92, 1] : [0.95, 0.78, 0.8, 0.98])[v] / Math.sqrt(s.uni);
      env.connect(this.gain(balance)).connect(pan).connect(bodies[v >= 2 || (!first && piece.low > 53) ? 1 : 0].input);
      for (let u = 0; u < s.uni; u++) {
        const o = ctx.createOscillator(); o.setPeriodicWave(shop.wave(layer.inst, (u + v) % 6)); o.frequency.value = hz(ref + oct);
        o.detune.value = s.uni > 1 ? s.spread * (2 * u / (s.uni - 1) - 1) + (Math.random() - 0.5) * (first ? 3 : 2) : 0;
        this.lines[v].line.connect(o.detune);
        if (first && s.vib) this.lines[v].shake.connect(this.gain(s.vib * (u === 0 ? 1 : 0.5 + 0.5 * Math.random()))).connect(o.detune); // players lean on the shared vibrato by different amounts
        if (s.jitter) this.loop(shop.wander, 0.7 + 0.6 * Math.random()).connect(this.gain(s.jitter)).connect(o.detune);
        if (this.wow) this.wow.connect(o.detune);
        o.connect(env); o.start(Math.max(0, t0)); this.session.sources.push(o);
      }
      if (s.air) this.loop(shop.noise).connect(this.filter('bandpass', solo ? 3200 : 2400, 0.6)).connect(this.gain(s.air)).connect(env);
      this.players.push({ v, env: env.gain, attack: s.attack, halo: s.wetOnly });
    });
  }
  // The violin: several recorded notes running side by side on one pitch line. Whichever was
  // recorded nearest the current note is the one you hear, so no recording is stretched far.
  addViolin(layer) {
    let chain = this.bow = this.gain(1); this.bowed = layer.voices[0]; this.bank = this.session.engine.banks.get('oldviolin');
    // fixed resonances of the wooden body: as the pitch trembles, the tone shimmers against them
    [[470, 9, 2.5], [560, 10, -2], [1050, 8, 2], [1650, 7, -2.5], [2500, 1.2, -3.5], [3900, 5, -2]].forEach(([f, q, g]) => chain = chain.connect(this.filter('peaking', f, q, g)));
    chain.connect(this.filter('highpass', 180, 0.6)).connect(this.filter('highshelf', 3200, undefined, -5)).connect(this.gain(layer.g)).connect(this.swell);
  }
  violinPass(b) {
    const { ctx, piece, bow, bowed: v, bank } = this, voice = piece.voices[v], zones = bank.zones, at = time => Math.max(0, time), from = at(b + voice.on), to = b + Math.min(piece.end, piece.length), round = piece.round;
    const nearest = n => zones.reduce((best, z, i) => Math.abs(z[0] - n - 0.4) < Math.abs(zones[best][0] - n - 0.4) ? i : best, 0), gains = {}, fade = round ? 0.08 : TAIL + 0.4;
    new Set([nearest(voice.start), ...voice.moves.map(m => nearest(m.n))]).forEach(i => {
      const z = zones[i], src = ctx.createBufferSource(), g = gains[i] = this.gain(0), tune = ctx.createConstantSource(), begin = z[1] + bank.shift;
      src.buffer = bank.buffer; src.loop = true; src.loopStart = begin + z[2]; src.loopEnd = begin + z[3];
      tune.offset.value = (voice.start - z[0]) * 100; tune.connect(src.detune); this.lines[v].line.connect(src.detune);
      g.gain.setValueAtTime(0, 0); if (i === nearest(voice.start)) { if (round && b > this.t0) g.gain.setTargetAtTime(1, from, 0.02); else g.gain.setValueAtTime(1, from); } src.connect(g).connect(bow);
      if (round) g.gain.setTargetAtTime(0, at(to), 0.02);
      src.start(from, round && b > this.t0 ? begin + z[2] : begin); tune.start(from); [src, tune].forEach(x => { x.stop(to + fade); this.session.sources.push(x); });
    });
    // The bow: leans into a note that reaches up, eases off as it sinks, and turns round before a big leap.
    bow.gain.setValueAtTime(0.9, from);
    voice.moves.forEach(m => {
      const start = at(b + m.t - m.g), land = at(b + m.t), up = m.n - m.from, a = nearest(m.from), c = nearest(m.n);
      if (a !== c && !(round && m.t >= piece.length)) { gains[a].gain.setValueAtTime(1, start); gains[a].gain.linearRampToValueAtTime(0, land); gains[c].gain.setValueAtTime(0, start); gains[c].gain.linearRampToValueAtTime(1, land); }
      if (up >= 3) bow.gain.setTargetAtTime(0.32, at(start - 0.06), 0.035);
      bow.gain.setTargetAtTime(up > 0 ? Math.min(1.25, 0.95 + up * 0.045) : 0.76, up >= 3 ? start + m.g * 0.55 : start, up >= 3 ? 0.07 : 0.3);
    });
    if (!round) bow.gain.setTargetAtTime(0, at(to), TAIL * 0.28);
  }
  pass(b, k) {
    const { piece, ctx, first } = this, at = time => Math.max(0, b + time), stop = Math.min(piece.end, piece.length), STEPS = 14;
    piece.voices.forEach((voice, v) => {
      const { pitch, shake } = this.lines[v], cents = n => (n - voice.start) * 100, mine = this.players.filter(p => p.v === v);
      pitch.setValueAtTime(0, at(0));
      voice.moves.forEach(m => {
        pitch.setValueAtTime(cents(m.from), at(m.t - m.g));
        for (let i = 1; i <= STEPS; i++) pitch.linearRampToValueAtTime(cents(m.from + (m.n - m.from) * ease(i / STEPS)), at(m.t - m.g + m.g * i / STEPS));
        if (!first) return;
        // in the first version, every voice dipped and caught its breath as it moved
        const go = m.t - m.g * 0.5, leap = Math.abs(m.n - m.from) > 4;
        shake.gain.setTargetAtTime(0.1, at(go), 0.05); shake.gain.setTargetAtTime(1, at(go + 0.45), 0.5);
        mine.forEach(p => { p.env.setTargetAtTime(p.halo ? 0.2 : leap ? 0.3 : 0.66, at(go - 0.02), p.halo ? 0.12 : 0.045); p.env.setTargetAtTime(1, at(go + 0.11), p.halo ? 0.9 : p.attack); });
      });
      if (first) { if (!k) shake.gain.setTargetAtTime(1, at(0.45), 0.5); } else voice.shakes.forEach(([on, off]) => { shake.gain.setTargetAtTime(1, at(on), VIB_IN); shake.gain.setTargetAtTime(0, at(off), VIB_OUT); });
      mine.forEach(p => { voice.spans.forEach(([on, off]) => { p.env.setTargetAtTime(1, at(on), p.attack); if (off < stop) p.env.setTargetAtTime(0, at(off), 0.05); }); if (!piece.round) p.env.setTargetAtTime(0, at(piece.end), TAIL * 0.3); });
    });
    if (this.bow) this.violinPass(b);
    if (piece.grow) { const [from, to] = piece.grow; this.swell.gain.setValueAtTime(from, at(0)); this.swell.gain.linearRampToValueAtTime(to, at(piece.chords.at(-1).t + 0.2)); } // one long crescendo across the whole piece
    piece.chords.forEach((c, i) => {
      if (first) {
        this.swell.gain.setTargetAtTime(1.06, at(c.t + 0.05), c.d * 0.28); this.swell.gain.setTargetAtTime(0.84, at(c.t + c.d * 0.62), c.d * 0.2);
        this.bright.forEach(([f, cut]) => { f.setTargetAtTime(cut * 1.35, at(c.t), c.d * 0.3); f.setTargetAtTime(cut * 0.8, at(c.t + c.d * 0.6), c.d * 0.25); });
      }
      if (piece.touch) this.strike(c, b + c.t, i);
    });
  }
  strike(c, at, i) {
    const { piece, ctx, first } = this, { inst, g, oct, mode } = piece.touch, up = c.notes.slice(1), beat = piece.beat, before = i ? piece.chords[i - 1].notes : [], now = ctx.currentTime;
    const isLast = !piece.round && i === piece.chords.length - 1, level = piece.grow ? piece.grow[0] + (piece.grow[1] - piece.grow[0]) * i / piece.chords.length : 1;
    const hit = (n, t, vel) => {
      if (t < now - 0.05) return; // joining part way through: what has gone by stays gone by
      const { buffer, rate } = this.shop.struckNote(inst, n), s = ctx.createBufferSource(), a = this.gain(g * vel * level), p = ctx.createStereoPanner(), { session } = this;
      s.buffer = buffer; s.playbackRate.value = rate; p.pan.value = Math.max(-0.6, Math.min(0.6, (n - 69) / 30)); s.connect(a).connect(p).connect(session.out); s.start(Math.max(t, now));
      session.sources.push(s); s.addEventListener('ended', () => { p.disconnect(); session.sources = session.sources.filter(q => q !== s); });
    };
    if (first) {
      const rand = seed => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
      if (inst === 'piano' || inst === 'harp') hit(c.notes[0], at, inst === 'piano' ? 0.62 : 0.5);
      if (mode === 'roll') return up.forEach((n, k) => hit(n + oct, at + 0.012 + k * 0.055, 0.5 + 0.1 * k));
      const step = beat / 2, order = [0, 2, 1, 3, 2, 3, 1, 2], count = isLast ? 5 : Math.round(c.d / step);
      for (let k = 0; k < count; k++) if (k % 8 !== 7 && !(k % 8 === 5 && rand(i * 3 + k) > 0.6)) hit(up[order[k % 8]] + oct, at + k * step + 0.012 * rand(i * 11 + k), (k === 0 ? 0.62 : 0.34) + 0.12 * rand(i * 5 + k * 3));
      return hit(up[3] + oct, at + 0.01, 0.62);
    }
    if (mode === 'roll') { // moving notes are pressed, held ones only brushed
      hit(c.notes[0], at, 0.62); up.forEach((n, k) => hit(n + oct, at + 0.012 + k * 0.05, before[k + 1] === n ? 0.3 : 0.66));
    } else if (mode === 'moved') up.forEach((n, k) => { if (before[k + 1] !== n) hit(n + oct, at + k * 0.09, 0.6); });
    else if (mode === 'waltz') { // oom-pah-pah, with the tune on top
      hit(c.notes[0], at, 0.55); hit(up[2] + oct, at, 0.72);
      if (isLast) { hit(up[0] + oct, at + beat, 0.4); hit(up[1] + oct, at + beat * 2, 0.4); hit(up[2] + oct + 12, at + beat * 3, 0.42); }
      else [1, 2].forEach(q => { hit(up[0] + oct, at + q * beat, 0.3); hit(up[1] + oct, at + q * beat + 0.008, 0.3); if (i % 2 && q === 2) hit(up[2] + oct, at + 2.5 * beat, 0.34); });
    } else if (mode === 'rock') { // bass, then the pair answering, like a cradle
      hit(c.notes[0], at, 0.6); hit(up[1], at + 0.01, 0.6); hit(up[2], at + 0.02, 0.66); hit(up[0], at + beat, 0.34); hit(up[2], at + beat * 2, 0.36); hit(up[1], at + beat * 2 + 0.01, 0.3);
    } else { // harp: straight up and gently back
      const run = [c.notes[0], up[0], up[1], up[2], up[1], up[0]], count = isLast ? 4 : Math.round(c.d / (beat / 2));
      for (let k = 0; k < count; k++) hit((k >= 6 ? up[(k - 5) % 3] : run[k]) + oct, at + k * beat / 2, k === 0 ? 0.62 : k === 3 ? 0.56 : 0.36);
    }
  }
}
