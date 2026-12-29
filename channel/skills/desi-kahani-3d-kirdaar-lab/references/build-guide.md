# Build guide
Made by Kirdaar Lab. Look at `examples/police-ka-video-call/` (a full Short that also renders in 16:9) and `examples/cast-aur-sets/` (every person, set and light). `references/cast-aur-sets.jpg` shows them.

An episode is a folder with two files:

## story.json
```
{"title","slug","ratio":"9:16"|"16:9","handle":"@name","room":"ghar","phone_voices":["id"],
 "cast": {"<id>": {"name","color":"or|pk|cy|li|gr|rd","voice":"<ElevenLabs voice id>"}},   // only for changes and new people
 "shots":[{"id","min":2.5,"pad":0.2,"mood","room","chapter":"0:00 name (long only)","nocut":true,
   "lines":[{"id","who","at":0.15,"ro":"Roman text","dv":"देवनागरी","tag":"[whispers]"}]}],
 "hud":{"title":{},"cards":[],"end":{}}, "sfx":[], "thumb":{"at":"shot+1","lines":[["TEXT","white"],["TEXT","yellow"]]}}
```
- `ro` is the caption, `dv` is what the voice reads. **Both need the same number of words.** Join numbers with hyphens: `112` = `एक-एक-दो`, `1930` = `उन्नीस-सौ-तीस`.
- `at`: seconds from the start of the shot, or `"+.2"` = 0.2 s after the previous line. `min` = shortest length, `pad` = time after the last word. Shots stretch to fit the voice.
- `mood`: calm, tense, peak, relief, dukh, end. `room` (background sound): ghar, raat, sadak, gaadi, baarish.
- Time reference anywhere: `"shot"`, `"shot+0.5"`, `"shot.end-0.3"`, `"line:b1"`, `"line:b1.end+0.2"`.
- Title: `{"from":0,"to":"shot2","lines":[["TEXT","white",46],["TEXT","yellow",60]],"wx":345,"wy":330}` (wx, wy move it in 16:9). In long videos usually leave the title out.
- Card: `{"from","to","style":"dilemma|time|fact|ok|danger","lines":[..],"strike":0,"strikeFrom":ref,"hl":1,"hlFrom":ref}`. Cards on screen together stack by themselves.
- Sound: `{"at":ref,"s":name,"g":1,"p":-0.5,"d":2}` (g loudness, p left/right, d seconds). Names: ring vibrate message tap pop dialtone cut beep doorbell knock bang door latch keys steps run whoosh boom sting riser heartbeat tick glass cloth thud bark horn truckhorn engine brake siren spark gas fire thunder chime.

## shots.js
```
import {put,actor,ghar,light,frame,use,start} from 'kit';
const G=ghar({time:'1:20'});
start({ shotId(u,D){ use(G); light('lamp'); put('papa',{x:0,z:1.8,sit:.47,look:'mummy',R:'phone',face:'dar'}); frame({at:[0,1.36,1.6],w:.9,h:.85,az:12}); }, ... });
```
`u` = seconds in this shot, `D` = its length. **Every shot must place everything itself** (people, light, props, set position), because shots are rendered in parallel.

**Space:** metres. +x is screen left, +z is away from the camera, y up. `ry:0` faces the camera; `ry:1.57` faces -x (screen right); `ry:-1.57` faces +x (screen left).

**put(id, {...})**
- Place: `x,z,ry,y`; `sit:.47` (seat height), `floor:.02` (cross-legged), or `walk:{pts:[[x,z],...],t0,t1,h1}` (h1 = final facing). A person already walking at the cut: t0 below 0. Normal speed is about 1.2 m/s.
- `look`: person id, `'cam'` or `[x,y,z]`. `face`: normal khush hansi dar chinta shock gussa shak soch dukh rahat himmat neend band.
- `L`, `R` (hands): hang lap phone tap ear mouth head chest hips stop point up explain wave namaste fold wheel torch carry, or `{to:[x,y,z],pose:'open|grip|point|hold'}` to reach something.
- Any of look, face, L, R can be a list: `[[0,'lap'],[.8,'point'],[2,'lap']]`. Changes are eased. Lips, blinking, breathing and head movement are automatic.
- `lean`, `twist`, `yaw`, `pitch`, `roll`, `sway` in radians.

**Things in hands:** `actor('papa').give('L','phone')`; names: phone torch glass belan chaabi danda cricket bag. `give('L',null)` empties the hand. Set the hands of everyone in every shot.
**Phone screen:** `drawScreen('incoming'|'call'|'pay'|'chat'|'dial'|'lock',{name,sub,num,amt,msgs,batt})`. Live video call: `videoCall('id',{face,R,L,lean,drop})` with `drawScreen('video',{name,sub})`. `phoneCam('papa','L',{z:1,dy:0,dx:0})` films the screen.

**People:** papa mummy beta(Kabir) didi(Meher) nani dada police thug(Ajnabi) padosi(Verma ji) aunty. **New people are made automatically**: write any other id in `who`, see `references/characters.md`. Never dress a character as a real person or another channel's character.

**Sets:** `ghar({wall,sofa,curtain,time})` (sofa at z 1.9, table z .6, main door on -x wall, kitchen door on +x wall, TV on the near wall), `rasoi()`, `sadak()`, `highway()`, `gaadi()`, `petrolPump()`. `use(a,b)` shows only these. Parts to use: `G.door.rotation.y` (0 to 1.4 opens), `G.table.visible`, `G.tv`, `rasoi().flames[i].visible`, `gaadi().seat.driver|front|backL|backR` with `sit:gaadi().sitH`. Walls between camera and people hide themselves. Build new props with `mesh`, `rbox`, `cyl` and add them to the set's `.g`. Split any surface larger than 2 m into pieces (`new THREE.PlaneGeometry(6,6,12,12)`), or it can flash dark for one frame.

**Light:** `light('lamp'|'tube'|'bijli'|'din'|'raat'|'andhera',{dim,points:[[pos,rgb,range]],beams:[[pos,to,rgb,outer,inner,range]]})`. lamp = warm night room, bijli = power cut, raat = street lamps, andhera = open dark road. For a torch or phone glow add a beam or point near the hand. Faces must always be readable.

**frame({at,w,h,az,el,push,orbit,fov,dx,dy,dof,shake,tall:{},wide:{}})** fits a box w x h metres around `at` in either ratio, so one shot works in both. `az` 0 front, 90 from +x (screen left), 180 behind. `push:.88` slow move in, `orbit:6` swing. Close-up w .8, h .8; two people w 1.6, h 1.05; full body w 2.5, h 2. In 9:16 put `at` about 0.15 m higher so heads stay below the cards. `look([cam],[target],fov)` is a free camera.

**Thumbnail:** add an extra function `thumb(u)` to shots.js: one big face, hands near the head, space for the words (in 16:9 use `wide:{dx:.26}`).

**Clean start:** each frame starts with empty hands and with the set as it was built. So say in every shot who holds what (`give`) and which door is open, always after `use(...)`.

## Look at the stills. Every time.
The full checks are in `agents/`. The most common mistakes:
- Are faces visible, not under a card, title or caption? Is anyone cut in half at the edge?
- Do eyes look at the person or thing they talk about? Does the face fit the line?
- Is any hand or body inside a sofa, table, wall or another person?
- Is the hook clear in one second at phone size?
- Are neighbouring shots different in size or angle? Is there a slow camera move in each?
- Check extra moments: `node tools/render.js <episode> --still "hook+0.3,line:b1.end,shot.end-0.2" --ow 540`.
- Watch the preview once for jumps: people must not change place between two shots without a reason.
