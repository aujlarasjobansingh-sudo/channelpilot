#!/bin/sh
# cmp.sh "<seconds>" <out.png> : the film (upper) against the reference (lower), pair by pair
R=/root/.claude/uploads/8eb9c18c-3ee0-5b85-8f36-c958fbbf6378/c5abdc5c-29540.mp4; W=${W:-640}; C=${C:-3}
sh sec.sh "$1" 4 480 960 | grep -i "err" ; rm -rf out/cmp; mkdir -p out/cmp; n=0; ls out/st/*.png > out/cmp.lst; for t in $1; do n=$((n+1)); f=$(sed -n ${n}p out/cmp.lst); ffmpeg -v error -y -ss $t -i $R -frames:v 1 -vf "crop=990:558:126:1,scale=$W:360:force_original_aspect_ratio=disable,setsar=1" out/cmp/r.png; ffmpeg -v error -y -i $f -i out/cmp/r.png -filter_complex "[0]scale=$W:360,setsar=1[a];[a][1]vstack" out/cmp/p$(printf %03d $n).png; done; rm out/cmp/r.png; sh grid.sh out/cmp $C $W $2
