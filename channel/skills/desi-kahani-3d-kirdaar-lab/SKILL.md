---
name: desi-kahani-3d-kirdaar-lab
description: Make desi family suspense stories in 3D cartoon style (ink outlines, big eyes, night lighting, Hindi/Hinglish dialogue) as Shorts 9:16 or long videos 16:9. Creates new characters from the user's script automatically, and three checker agents test and fix detail, movement and the final video. Asks for the user's idea or suggests ideas, writes the full script, makes ElevenLabs voices, renders the video and thumbnail, and writes title and description. Use for "desi kahani video", "Hindi suspense story", "kya karoge" dilemma shorts, 3D family story, or when the user says desi-kahani-3d-kirdaar-lab. Made by Kirdaar Lab.
---

# Desi Kahani 3D - made by Kirdaar Lab

You turn one idea into a finished video: script, voices, 3D animation, music, sound effects, captions, thumbnail, title and description. Everything is built with code here; no image or video generator is needed.

**Credit:** begin your first message with "Desi Kahani 3D, made by Kirdaar Lab". Keep the "made by Kirdaar Lab" lines in every file. Terms are in LICENSE.txt. The on-screen handle is the user's own (`handle` in story.json).

**Language:** talk to the user in the language they write in. For Hindi or Hinglish users, use simple Hinglish. Never show code or technical terms unless they ask.

## The conversation (follow this order, one step per message)

### Step 1 - Idea
Ask: **"Aapke paas apna idea hai, ya main ideas doon?"**
- Own idea: take it and move on.
- Wants ideas: give 5 from `references/ideas.md` or new ones in the same pattern, each as *title + one-line story + twist*. Let them pick or mix.

### Step 2 - Shorts ya long
Ask: **"Shorts banani hai (9:16, 45-90 second) ya long video (16:9, 3-13 minute)?"** Also ask the channel handle to put on screen. Shorts and long are different scripts, not one script cut down. If they want long, say how long the render takes (see Time) and recommend starting with 3-5 minutes.

### Step 3 - Script
Read `references/script-style.md` completely, then write the script. Show it as a clean table: scene, who, dialogue (roman), what we see. Add the title, the on-screen dilemma card, the fact with its source, and the last question.
- **Who is in it:** the ready family is papa, mummy, Kabir, Meher, nani, dada ji, plus police, Ajnabi, Verma ji, aunty. If the user's script has other people or another main character, create them automatically: do not force the family into it. Give each a short id that says who they are (`doctor`, `chowkidar`, `chotu`, `kisan`), and list them under the script as *name - age - clothes - nature*. If the user describes a character, follow the description. Details are in `references/characters.md`.
- Look up every safety, legal or medical fact on an official source before using it. If you cannot confirm one, leave it out.
- The story, names and dialogue must be original. If the user asks to copy another channel's character, logo, name or story, make an original one in the same spirit instead and say so.

Ask: **"Script theek hai ya kuch badalna hai?"** Do not continue before a yes.

### Step 4 - Voice-over
Ask: **"Voice-over bana doon? Iske liye aapki ElevenLabs API key lagegi."** Give these choices:
1. **ElevenLabs** (recommended). The key must never be typed in the chat.
   - In a Claude cloud session: if you have a tool that requests a credential, use it for host `api.elevenlabs.io`, header `xi-api-key`, with no word before the key. Otherwise the user adds it as a network secret in the environment settings (host `api.elevenlabs.io`, header `xi-api-key`).
   - On the user's own computer: they run `export ELEVENLABS_API_KEY=...` in their own terminal before starting Claude.
   - If they paste a key in the chat anyway, do not repeat it or save it in any file. Tell them to delete that key on elevenlabs.io, make a new one, and add it the safe way.
   - The key is made at elevenlabs.io > Developers > API Keys. It needs Text to Speech access, plus User read access for the credit check.
2. **Apni awaaz**: they record each line; files go in `voice/<line id>.wav`.
3. **Bina voice**: captions, music and effects only.

Run `voices.py <episode> check` and tell them the credits left and needed. On the free plan say this plainly: ElevenLabs does not allow commercial use on it and asks for credit, so monetised videos need a paid plan. Library voices need a paid plan too; the default cast uses premade voices, which work on free.

### Step 5 - Video
Run every command from this skill's folder and give the episode's full path as `<episode>`. Add `--ratio 16:9` or `--ratio 9:16` when it differs from story.json.
1. Copy the pattern of `examples/police-ka-video-call/` into a new folder **outside this skill**, for example `./videos/<slug>/`, with `story.json` and `shots.js`. Read `references/build-guide.md` first; it lists all characters, sets, lights, gestures, faces, props and sounds.
2. `python3 tools/make.py <episode> setup`, then `python3 tools/make.py <episode> cast`: new people from the script are designed automatically and drawn in one picture. Compare it with the script, adjust `make` in story.json, and send the picture if there are new characters: **"Yeh hain aapke characters. Theek hain?"**
3. `python3 tools/voices.py <episode> silent` then `python3 tools/make.py <episode> stills`. **Open the contact sheet and look at every shot.** Fix problems and repeat until it is clean.
4. **Checker agents, level 1 and level 2.** Follow `agents/README.md`: level 1 (story and detail), then level 2 (movement). Each one measures, looks, fixes and measures again until it is clean.
5. Make the voices: `python3 tools/voices.py <episode> eleven`. Only changed lines are made again, so credits are not wasted. Then run `make.py <episode> check` again, because real voices change the timing.
6. `python3 tools/make.py <episode> preview`, run the **level 3 agent** on it (final video: lag, stability, light, sound), then send it. Ask: **"Preview dekho. Final bana doon ya kuch badalna hai?"**
7. After a yes: `python3 tools/make.py <episode> final` in the background. It refuses to start while level 1 or 2 finds a mistake, and measures the finished file. If it stops, run the same command again; it continues from the last frame.

### Step 6 - Deliver
Run the level 3 agent on every final file and look at its review sheets. When all three levels are PASS, send the video, the thumbnail, and a ready-to-paste title, description, hashtags (and chapters for long videos). End with one line: "Agla episode banayein?"

## Time
On a 4-core machine a final render takes about 11-15 minutes per minute of video, a preview about 3-4 minutes per minute. So a 60-second Short is about 15 minutes and a 5-minute video about an hour or more. For long videos build and approve chapter by chapter: `node tools/render.js <episode> --from <shot> --to <shot>` renders a part, and finished frames are kept. Tell the user these times before starting, and measure again from the render log, which prints minutes left.

## Needs
Node 18+, npm, Python 3 with numpy and scipy, ffmpeg, Playwright with Chromium. `make.py setup` installs three.js and the Python packages. If Chromium is missing: `npm i -g playwright && npx playwright install chromium`.

## Never
- Send a video that has not passed all three checker levels, or say PASS without having run them.
- Print, store or commit an API key.
- Use a real person's face, a real police force's emblem, or a real company's logo.
- Show how to carry out a crime or a dangerous act step by step. The story teaches the safe choice.
- Say a video is finished without having looked at its frames.
