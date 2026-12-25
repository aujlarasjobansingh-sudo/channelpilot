# sounds of the 10-second test; run by mix.py
hit, rel, click = T['hitF'], f0['slide'], T['clickF']
# air and water: a long soft breath, slowed down, overlapped
for i in range(-1, 9): cue('whoosh-slow-soft', i * 30 + 20, -25 if i % 2 else -23, .30, 1500, (-.4, .4)[i % 2])
# wind-up
cue('impact-light-firm', 5, -20, .55, 900, .3); cue('foley-fabric-slide', 12, -13, .72, pan=.3); cue('foley-fabric-touch', 27, -16, .8, pan=.3); cue('foley-fabric-slide', f0['over'] + 12, -13, .8)
cue('riser-2s-strong', hit - 2, -17, 1.0, 5200, bus=music, end=hit - 3, fade=.03)           # the only "music"; it is gone before the blow
cue('whoosh-slow-hard', f0['ride'] + n_['ride'] * .62, -8, .82, pan=.2, end=f0['arrive'], fade=.12); cue('whoosh-medium-hard', hit - 2, -5, 1.1, pan=.45, end=hit, fade=.02)
# the blow: boom + iron + crack on one frame. Then time slows: the top goes, the low stays
for nm, db, r in (('boom-hit-strong', 1, .92), ('impact-deep-hard', 2, 1.0)): cue(nm, hit, db, r)
cue('cinematic-metal-big', hit, 1, 1.12, end=hit + 6, fade=.16); cue('cinematic-metal-big', hit, -5, .80, 620, end=rel + 4, fade=.3); cue('bass-rumble-short', hit + 4, -4, .7, 300, end=rel + 2, fade=.25)
# time returns: boots, then the small landings one by one
cue('whoosh-medium-hard', rel, -15, 1.0); cue('foley-wood-slide', rel, -5, .62, pan=.25); cue('foley-plastic-slide', rel + 1, -13, .5, 3000, .3); cue('impact-heavy-soft', rel + 1, -7, .9, pan=.2)
R = np.random.default_rng(4)
for k in range(9): cue('impact-light-hard', rel + 2 + k * 1.9 + R.random() * 1.6, -14 - k * 1.1 - R.random() * 3, 1.0 + R.random() * .9, pan=R.random() * 1.2 - .6)
cue('cinematic-metal-big', f0['bored'] + 3, -23, 1.5, 2600, end=f0['bored'] + 22, fade=.4)  # the collar still hums
cue('foley-fabric-slide', f0['count'] + 3, -17, 1.0); cue('click-button-firm', click, -1, .9); cue('mechanical-switch-heavy', click, -5, 1.0); cue('impact-light-firm', click + 5, -19, 1.5); cue('foley-fabric-slide', f0['last'] + 6, -18, .85)
HITS = [hit]
