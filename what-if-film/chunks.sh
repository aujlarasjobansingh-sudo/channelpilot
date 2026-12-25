#!/bin/sh
# chunks.sh OUT "a-b a-b …" [size] : 60 fps film frames in short runs (each run gets fresh browsers, so memory cannot pile up)
for r in $2;do a=${r%-*};b=${r#*-};while [ $a -le $b ];do e=$((a+${3:-240}-1));[ $e -gt $b ] && e=$b;JPG=1 RESUME=1 FPS=60 FILM=arena node render.mjs $1 1920 1 $a-$e 4 2>&1 | grep -E "ERR|rror|rendered";a=$((e+1));done;done
