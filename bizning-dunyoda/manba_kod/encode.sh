#!/bin/bash
# kadrlar + subtitr + ovoz -> mp4
ffmpeg -y -loglevel error -framerate 30 -i frames/%05d.jpg -framerate 30 -i caps/%05d.png -i out/mix.wav -filter_complex "[0]hqdn3d=1.5:1.5:2:2[a];[a][1]overlay=format=auto,scale=out_range=tv,format=yuv420p[v]" -map "[v]" -map 2:a -af "volume=-0.8dB,alimiter=limit=0.89:level=false" -c:v libx264 -preset medium -crf 22 -maxrate 6500k -bufsize 13M -c:a aac -b:a 192k -shortest -movflags +faststart "$1"
