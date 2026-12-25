#!/bin/sh
# frames + sound -> one file, then test the file itself
set -e
O=${1:-out/what-if-stored-hits-10s.mp4}
ffmpeg -v error -y -framerate ${FPS:-24} -i ${FR:-out/final}/%04d.${EXT:-png} -i ${MIX:-out/mix.wav} -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart "$O"
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,nb_read_frames,duration -of csv=p=0 "$O"
ffmpeg -v error -i "$O" -f null - && echo "decodes clean"
ffmpeg -hide_banner -i "$O" -vf blackdetect=d=0.04:pix_th=0.05 -af ebur128=peak=true -f null - 2>&1 | grep -E "black_start|I:|Peak:" | tail -3
