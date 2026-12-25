# Shot API

Files in `src/arena/`: `shots.js` (shot list), `act2.js` (first half), `act3.js` (slab, clap), `gym.js`, `flash.js` + `kids.js` + `wax.js` (crayon pages), `gauge.js` (2D close-up), `stage.js` (actors), `cast.js` (looks and faces), `place.js` (arena), `gauntlet.js`, `draw2d.js` (streaks, steam, bursts).

`add(id, start, end, t => shot)` in `act3.js`; `t` is film seconds. A shot poses everything from `t` alone (no stored state) and returns:

    { cam: { pos, at, fov, roll, shake, hand, near }, sun, ap, focus, smear: { prev, k },
      tint: { k, d, l }, back(x, pr), overlay(x, pr) }      // or { flat: x => ... } for a drawn page

`back` draws 2D behind the characters, `overlay` in front; `pr([x,y,z])` gives the point on the 1920x1080 page. `ap` is lens blur, `focus` its distance in metres.

- `S.begin(3)` resets the scene; call it first.
- `hero(t, { x, z, yaw, lean, side, look, roll, R, Lh, gR, gL }, face)`; `arm([out, up, forward])` gives an arm direction.
- `S.docker(dock({ pel, yaw, lean, wr, dr, wl, dl, fr, fo, look }), face, { load, glow, spin, ext })` for the giant.
- `S.pose(name, over(stand(SPEC, { x, z, y, yaw }), { ... }), face)` for anyone else.
- `track(t, [[time, value], ...])` smooth keys for numbers, vectors or objects; `ss(a, b, t)` ease 0 to 1; `lin(a, b, t)` straight.
- `S.f.dust([...], t)`, `S.debris(seconds, {...})`, `S.set3({ d, cr, star })` sliding slab and cracks.

World in metres: hero ring centre `[0,0,0]`, radius 5; belt wall at x = 7.5; stage floor y = -1. Hero is about 1.6 tall, facing -x at yaw -90. Looking towards +x, screen right is +z.
