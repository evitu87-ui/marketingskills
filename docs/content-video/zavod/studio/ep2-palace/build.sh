#!/bin/bash
# Assemble the Palace Residences episode from prepared parts.
# Usage: build.sh WORK_DIR OUT.mp4
# WORK_DIR must contain:
#   sync/y1.mp4 y4.mp4 y8.mp4   lip-synced presenter takes (park, terrace, closing)
#   sync/s2_comp.mp4            screen scene with the map already composited
#   work/map_final.mp4          full-screen walking map
#   c5/ c6/ c7/                 PNG frames of the graphic scenes (render_cards.js)
#   voice/l3.mp3 l5.mp3 l6.mp3 l7.mp3   voice lines for the scenes without a presenter
set -e
W="$1"; OUT="$2"
HERE="$(cd "$(dirname "$0")" && pwd)"
FONT="$HERE/../../fonts/IBMPlexSans-Medium.ttf"
T="$W/build"; mkdir -p "$T"
V="-r 30 -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p"
A="-c:a aac -ar 48000 -ac 2 -b:a 192k"
UP="scale=1080:1920:flags=lanczos,unsharp=5:5:0.4,fps=30,setsar=1"
chip() { # text, from, to  -> one caption chip in the lower third
  echo "drawtext=fontfile=$FONT:text='$1':fontsize=58:fontcolor=white:box=1:boxcolor=0x0b1220@0.86:boxborderw=26:x=(w-text_w)/2:y=1385:enable='between(t,$2,$3)'"
}

# 1 park
ffmpeg -nostdin -v error -y -i "$W/sync/y1.mp4" -vf "$UP,$(chip 'Только переуступка' 3.3 4.9)" -af "apad" -shortest $V $A "$T/p1.mp4"
# 2 screen with the map
ffmpeg -nostdin -v error -y -i "$W/sync/s2_comp.mp4" -vf "$UP" -af "apad" -shortest $V $A "$T/p2.mp4"
# 3 full-screen map
ffmpeg -nostdin -v error -y -i "$W/work/map_final.mp4" -i "$W/voice/l3.mp3" -t 5.6 -vf "fps=30,setsar=1" -af "apad" $V $A "$T/p3.mp4"
# 4 terrace
ffmpeg -nostdin -v error -y -i "$W/sync/y4.mp4" -vf "$UP,$(chip 'Угловые' 0.9 1.65),$(chip 'Корпус 2' 1.7 2.65),$(chip 'Средние этажи' 2.7 3.8),$(chip 'Вид на 180°' 3.85 5.85),$(chip 'Парк · лагуна · Splash Park · ресторан' 5.9 8.65),$(chip 'Без дома напротив' 8.7 10.1)" -af "apad" -shortest $V $A "$T/p4.mp4"
# 5-7 graphic scenes
for n in 5:13.5 6:8.1 7:7.4; do s=${n%%:*}; d=${n#*:}
  ffmpeg -nostdin -v error -y -framerate 30 -i "$W/c$s/f_%04d.png" -i "$W/voice/l$s.mp3" -t $d -vf "setsar=1" -af "apad" $V $A "$T/p$s.mp4"
done
# 8 closing, last frame held for 0.7 s
ffmpeg -nostdin -v error -y -i "$W/sync/y8.mp4" -vf "$UP,tpad=stop_mode=clone:stop_duration=0.7,drawtext=fontfile=$FONT:text='t.me/flatmarketdubai':fontsize=60:fontcolor=0xf3d48a:box=1:boxcolor=0x0b1220@0.88:boxborderw=28:x=(w-text_w)/2:y=1385:enable='gte(t,1.4)'" -af "apad=pad_dur=0.7" -shortest $V $A "$T/p8.mp4"

: > "$T/list.txt"; for i in 1 2 3 4 5 6 7 8; do echo "file '$T/p$i.mp4'" >> "$T/list.txt"; done
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$T/list.txt" -c:v copy -af "loudnorm=I=-16:TP=-1.5:LRA=11" $A -movflags +faststart "$OUT"
for i in 1 2 3 4 5 6 7 8; do printf "p$i %s\n" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$T/p$i.mp4")"; done
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$OUT"
