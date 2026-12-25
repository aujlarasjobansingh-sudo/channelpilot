#!/bin/sh
# frames + sound -> the finished trailer
ffmpeg -v error -y -framerate 24 -i out/teaser/fr/%04d.jpg -i out/teaser/mix.wav -vf "eq=contrast=1.08:saturation=1.08,noise=alls=5:allf=t,drawbox=0:0:iw:104:black:t=fill,drawbox=0:ih-104:iw:104:black:t=fill,format=yuv420p" -c:v libx264 -preset fast -crf 19 -maxrate 14M -bufsize 21M -c:a aac -b:a 256k -shortest -movflags +faststart out/one-punch-trailer.mp4
