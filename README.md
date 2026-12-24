# Glass chords

Twelve slow organ progressions on liquid glass tiles, telling one story from Tragedy to Acceptance, plus one in the desert.

- `src/` is the source: `engine.js` (scores and organ), `skies.js` (backgrounds), `view.js` (drawing), `chords.js` (naming chords), `editor.js` (the track editor; tracks stay in the browser's storage), `update.js` and `sw.js` (updates and offline use).
- `docs/` is the built app that GitHub Pages serves. Don't edit it by hand.

After changing anything in `src/`:

    python3 build.py
    python3 tools/test.py
    python3 tools/editor.py

Then commit and push. Each build gets its own ID in `docs/version.json`. The app compares that ID with its own every time it opens, and switches to the new build when they differ.
