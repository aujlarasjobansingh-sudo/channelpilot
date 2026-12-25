# What If You Stored Every Hit for 10 Years? (10-second test)

Everything on screen is drawn from code (three.js in headless Chrome). No video generator, no model files.

| Step | Command |
|---|---|
| Install | `npm install`, `pip install edge-tts numpy` |
| Voice (free, needs `speech.platform.bing.com`) | `python3 voice.py` |
| See the cuts, all computed from word times | `node timing.mjs` |
| Build | `node build.mjs` |
| Character sheet | `node sheet.mjs ./sheets.mjs` |
| Checks: contacts, reach, feet, wrists, faces, shots | `node checks.mjs` |
| Rough pass / final | `node render.mjs out/rough 960 1 all 4` / `node render.mjs out/final 1920 2 all 4` |
| Sound | `python3 mix.py` |
| One file | `sh finish.sh` |

- `src/human.js` bodies, skeleton, arm and leg solver. `src/face.js` drawn faces. `src/toon.js` two tones and ink.
- `src/place.js` the dockyard (brief in `PLACE.md`). `src/props.js` bar, counter, closing a hand on a thing.
- `src/film.js` actors, key poses, effects. `src/shots.js` the ten shots. `LIKED.md` numbers worth keeping.

## Sources

- Fact: a world-ranked professional heavyweight's punch peaked at 4,096 N. One boxer, 1985: https://pubmed.ncbi.nlm.nih.gov/3936571/
- Sounds: SFX Kit by Wyzowl, CC0 1.0, https://github.com/wyzowl/sfx-kit, taken from the npm package `@fastmotion/sfx` 0.7.0.
  They are not committed: copy the files named in `mix.py` into `assets/sfx/`, plus a `sync.json` of `{id: sync.at}` from that package's `sounds.json`.
- Voice: `edge-tts`, en-US-ChristopherNeural. Letters on the counter: Anton (OFL).
