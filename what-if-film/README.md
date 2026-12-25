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

## The 70-second film

Same engine, more shots: `src/long.js` (shots, foreman, falling containers), `timing-long.mjs` (cuts from the voice), `cues_long.py` (sounds and the synthesized score). Set `FILM=long` for each step:

`FILM=long python3 voice.py`, `node build.mjs`, `FILM=long node checks.mjs`, `FILM=long node render.mjs out/final-long 1920 2 all 4`, `FILM=long python3 mix.py`, `FR=out/final-long MIX=out/mix-long.wav sh finish.sh out/what-if-stored-hits-70s.mp4`

`pick.mjs` lists frame numbers per shot for contact sheets; `probe.mjs` prints reach and wrist angles per shot.

## 60 fps version
Shots are written in 24 fps frame numbers; the picture is drawn at any time between them.
`FILM=long node checks.mjs` (contacts) and `FILM=long node smooth.mjs` (no jumps at 60 fps), then
`FPS=60 FILM=long node render.mjs out/final-60 1920 1 all 4` (add `RESUME=1` to carry on after a stop),
`FILM=long python3 mix.py`, `FPS=60 FR=out/final-60 MIX=out/mix-long.wav sh finish.sh out/what-if-stored-hits-masterpiece.mp4`.
