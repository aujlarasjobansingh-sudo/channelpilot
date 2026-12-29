# Characters from the script
Made by Kirdaar Lab.

Write any id in `"who"` in story.json. If it is not one of the ready people, `make.py` and `voices.py` design the person from the id and name, choose a voice, and write the recipe into `story.json > cast`. Then read the recipe, compare it with the script and change what does not fit.

Words it understands: doctor, nurse, chowkidar/guard, chor, baba/pandit, sardar/singh, kisan, delivery, driver, teacher/madam, boss/vakeel, chai/dukan/mechanic, dadi, budha, bhabhi/chachi, chacha/uncle, bachcha/chotu, bachchi/munni, saheli, dost/bhai. Anything else becomes a grown-up man in a shirt, so **always check the gender and age**.

## Recipe
```
"cast": {
 "chowkidar": {"name":"Ramu kaka","color":"cy","voice":"<ElevenLabs voice id>",
   "make": {"age":"buzurg","gender":"m","outfit":"uniform","colors":{"top":"#4a6a9a","bottom":"#26304a","accent":"#23335a"},
            "skin":"saanwla","hair":"thin","hairColor":"safed","moustache":1,"cap":"#23335a","glasses":0}},
 "judwa": {"name":"Karan","like":"beta","look":{"top":"#2f6f8a"}}
}
```
| Part | Choices |
|---|---|
| age | bachcha, kishor, jawan, bada, buzurg |
| gender | m, f |
| outfit | shirt, tshirt, hoodie, jacket, uniform, coat (doctor), banian, kurta, frock, saree |
| colors | top, bottom, accent (hex) |
| skin | gora, gehua, saanwla, gehra, or a hex colour |
| hair | side, spiky, curly, thin, ganja, pagdi, pony, braid, bun, long |
| hairColor | kaala, bhoora, khichdi, safed, laal, or a hex colour |
| extras | moustache, beard, stubble, glasses, squareGlasses, cap, bindi, earring, nosepin, pagdi (colour), bangle, scale |
| like | start from a ready person and change only `look`, `skirt`, `legs` or `scale` |

## A main character of the user's own
1. Take age, job, nature and one memorable sign from the script (red scarf colour, big glasses, white beard). One strong colour for each person, and no two people in the same colour.
2. Write the recipe, run `python3 tools/make.py <episode> cast`, and open `build/cast.jpg`.
3. Show the picture to the user before animating. Keep the recipe: paste it into the next episode and the character stays exactly the same.
4. Movement, lip-sync, blinking and gestures work for every new person by themselves. Children are shorter, so aim the camera lower (`at` y about 1.0 for a child's head standing).
Voices: `tools/voice_cast.json` lists the default voices. Children get a young-sounding adult voice.
A character may not be a copy of a real person, a film or cartoon character, or another channel's character. Make an original one with the same nature.
