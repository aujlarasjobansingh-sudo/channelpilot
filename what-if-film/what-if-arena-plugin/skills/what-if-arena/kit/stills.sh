#!/bin/sh
# stills.sh <frames> <cols> <tile width> [render width] : a few frames of the arena film on one sheet
rm -rf out/st; node build.mjs arena && FILM=arena node render.mjs out/st ${4:-1280} 1 $1 4 2>&1 | sort | uniq -c | grep -v " boot" | tail -${LINES_:-6}; sh grid.sh out/st $2 $3 out/st.png
