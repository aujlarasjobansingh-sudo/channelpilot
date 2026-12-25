---
name: what-if-arena
description: Make a "What If" style 3D cartoon video entirely in code (three.js in headless Chromium, no Blender, no GPU) - white ball-head hero, giant with an iron gauntlet, ink outlines, arena crowd, crayon-drawing flashbacks, 1080p 60 fps. Use when the user wants this arena film, the same film with other characters, names or colours, a new story in this style, or their own version matched shot by shot to a reference clip.
---

# What-If arena films

`kit/` is a complete, working 97-second film. Copy it into the user's project and work on the copy. Reply in the user's language.

## Start
1. `cp -r <this skill>/kit my-film && cd my-film && sh setup.sh` (needs Node 20+, ffmpeg, python3; about 8 GB free disk for a full render).
2. Look at stills first: `sh sec.sh "3 31 45 62 68 72 83 92 96" 3 640` writes `out/st.png`.
3. Full film: `sh make-video.sh their-audio.wav out/film.mp4` (`silent` for no sound). Expect roughly an hour on 4 CPU cores; it resumes if stopped. Use a long timeout or the background.

## Pick the job
- **Same film**: run step 3.
- **Other look or names**: `src/arena/cast.js` (clothes, colours, faces), `src/face.js` (hero face), `src/arena/posters.js` (posters), `src/arena/place.js` (arena, boards).
- **New story**: write a shot table first (start, end, what happens, camera, line spoken), then replace shots. Read `references/api.md`.
- **Match a reference clip**: extract stills with ffmpeg at every cut and several times inside each shot; list cut times; build each shot with those times; put the reference above your still and fix framing, pose, then timing. Repeat until each pair reads the same.

## Order that saves time
1. Timing from the finished audio. Word times (e.g. faster-whisper) drive lips and hits.
2. Stills of 3-5 moments per shot at 960 px. Fix them before any full render.
3. `node arena-checks.mjs`: jumps, stretched limbs, twisted necks. Judge each line; fast punches and seated crowds are listed too.
4. Full render, contact sheets of all shots, re-render only bad frames (delete them, run `make-video.sh` again).
5. Look at the final file, not only the frames.

## Traps
- Memory grows in long browser runs: always render through `chunks.sh`.
- Change film length in two places: `LEN` in `src/arena/shots.js` and `frames` (seconds x 24) in `timing-arena.mjs`; also `NF` (seconds x 60) in `arena-checks.mjs`.
- Shots before 30.6 s use an older clock: written time = film time + 0.9167.
- An elbow flips when its `pole` is nearly parallel to the arm.

## Rights
No audio is included. Someone else's voice, music or effects need permission, and platforms may claim the video. For a published film use the user's own voice and licensed sound, and original characters and lines rather than another creator's.
