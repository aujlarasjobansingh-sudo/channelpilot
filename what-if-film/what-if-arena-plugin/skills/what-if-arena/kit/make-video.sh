#!/bin/sh
# make-video.sh audio.(wav|mp3|mp4) out.mp4 : whole film, 1080p 60 fps. Run again after a stop: finished frames are kept.
# After changing src/, delete the changed frames in out/frames first. frame = seconds x 60
set -e
A=${1:?give an audio file you have the right to use, or 'silent'}; O=${2:-out/film.mp4}
N=$(node -e "import('./timing-arena.mjs').then(m=>console.log(Math.round(m.timing().frames*2.5)))"); D=$(node -p "$N/60"); mkdir -p out
if [ "$A" = silent ]; then ffmpeg -v error -y -f lavfi -i anullsrc=r=48000:cl=stereo -t $D out/mix.wav; else ffmpeg -v error -y -i "$A" -vn -af apad -t $D -ar 48000 out/mix.wav; fi
node build.mjs; sh chunks.sh out/frames "0-$((N-1))" 240
H=$(ls out/frames | wc -l); [ $H -eq $N ] || { echo "$H of $N frames: run this again"; exit 1; }
FPS=60 EXT=jpg FR=out/frames MIX=out/mix.wav sh finish.sh "$O"; echo "done: $O"
