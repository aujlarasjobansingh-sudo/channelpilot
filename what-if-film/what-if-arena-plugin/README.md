# What-If Arena: Claude Code plugin

Makes a 97-second 3D cartoon fight film in code, and new films in the same style.

**Install:** unzip, then in Claude Code:

    /plugin marketplace add /path/to/what-if-arena-plugin
    /plugin install what-if-arena@what-if-arena-pack

**Use:** ask "make the what-if arena video", or run `/what-if-arena:what-if-arena`.

**Without Claude:** `cd skills/what-if-arena/kit && sh setup.sh && sh make-video.sh my-audio.wav out/film.mp4`

Needs Node 20+, ffmpeg, python3 (Mac, Linux or WSL). No GPU, no paid service. No audio is included: use sound you have the right to use.
