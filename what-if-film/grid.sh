#!/bin/sh
# grid.sh <dir> <cols> <width> <out> : contact sheet of every png in dir
N=$(ls $1/*.png | wc -l); R=$(( (N + $2 - 1) / $2 ))
ffmpeg -v error -y -pattern_type glob -i "$1/*.png" -vf "scale=$3:-1,tile=$2x$R:padding=4" -frames:v 1 $4
