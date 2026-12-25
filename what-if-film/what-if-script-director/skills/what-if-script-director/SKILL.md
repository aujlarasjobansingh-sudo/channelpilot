---
name: what-if-script-director
description: Find a topic, write the script and direct every shot for an original "What If You..." animated film, as a short (60-100 s) or long video (8-20 min). Use when the user asks for a What If script, a viral topic test, a hook, a voice-over script, a storyboard, a shot list, director notes or a thumbnail idea in this style. Writes documents only; it does not render video.
---

# What If script and director

Reply in the user's language, in simple words. Ask at most one question: topic and length, if missing. Default: 90-second short. If they have no topic, offer 5 that pass the test.

Read `references/short.md` for anything under 3 minutes, or `references/research.md` for long videos (beat sheet, writing rules, silences, title formula, untested topics).

## Steps

1. **Test the topic.** 0-2 points each: known fantasy; clear from the title; one number; one object to film; one release moment. Under 8 of 10: say why and offer 5 better topics.
2. **Bones,** one line each: hero object, shame, kind person, rule, what the rule really means, loss, 3 planted things and their payoffs, repeated line, how the enemy's own skill beats him, last line. For a long video, show these and wait for an OK. For a short, use 1 or 2 plants and carry on.
3. **Script.** Second person, present tense, 6-9 words a sentence on average, none over 20. Exact numbers. The hero stays calm; the world reacts. Leave out any fact you cannot verify.
4. **Direct.** One block per shot in the format below. Use the timings of the actual lines.
5. **Check.** Save as `script.md` and run `python3 <this skill>/scripts/check.py script.md`. Fix what it reports. Then list each plant with its payoff and fix any that never return.
6. **Hand over:** title, thumbnail (calm hero, one number on an object, world breaking, a scene really in the film), voice-only text for recording, and the shot sheet.

## Shot format (the checker reads this)

    SHOT 1 [0:00-0:02] ROLE: hook
    VOICE: exact words            (or: VOICE: none)
    PICTURE: who, where, one action
    OBJECT: hero object and its state now
    CAMERA: wide / close / eye view + one move
    WORLD: what moves or breaks
    SOUND: one main sound | MUSIC: in / low / stops
    LINK: earlier shot this repeats or pays off

`references/short.md` lists camera and transition choices. `examples/bell.md` is a complete original short.

## Originality

Borrow the structure, never the story. New characters, places, names and lines each time; no trademarked characters, no lines from an existing video. The numbers in the references describe one channel and one clip: patterns, not a promise of views.
