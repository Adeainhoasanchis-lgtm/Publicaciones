#!/bin/bash
set -e
FF=/Users/ainhoasanchisgomez/claude/publicaciones/node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg
SRC=/Users/ainhoasanchisgomez/claude/publicaciones/videos/almacen-veo3.mp4
LOGO=/Users/ainhoasanchisgomez/claude/publicaciones/assets/favicon.png
F=/System/Library/Fonts/Supplemental/Arial\ Bold.ttf
OUT=/Users/ainhoasanchisgomez/claude/publicaciones/videos/almacen-final.mp4
TMP=/tmp/veo-main.mp4
ENDC=/tmp/veo-end.mp4

# 1) main 8s: 4 textos minimalistas + logo brand abajo
"$FF" -y -i "$SRC" -i "$LOGO" -filter_complex "
[1:v]scale=80:80[lg];
[0:v]
drawtext=fontfile='$F':text='Todo organizado.':fontcolor=white:fontsize=64:x=(w-tw)/2:y=130:shadowcolor=black@0.75:shadowx=2:shadowy=3:alpha='if(lt(t,0.3),t/0.3,if(lt(t,1.8),1,max(0,1-(t-1.8)/0.3)))':enable='between(t,0,2.1)',
drawtext=fontfile='$F':text='Sin errores.':fontcolor=0x00E5FF:fontsize=64:x=(w-tw)/2:y=130:shadowcolor=black@0.75:shadowx=2:shadowy=3:alpha='if(lt(t-2.1,0.3),(t-2.1)/0.3,if(lt(t-2.1,1.5),1,max(0,1-(t-2.1-1.5)/0.3)))':enable='between(t,2.1,4.0)',
drawtext=fontfile='$F':text='Control en tiempo real.':fontcolor=white:fontsize=54:x=(w-tw)/2:y=130:shadowcolor=black@0.75:shadowx=2:shadowy=3:alpha='if(lt(t-4.0,0.3),(t-4.0)/0.3,if(lt(t-4.0,1.7),1,max(0,1-(t-4.0-1.7)/0.3)))':enable='between(t,4.0,6.0)',
drawtext=fontfile='$F':text='Logística inteligente.':fontcolor=0x00E5FF:fontsize=58:x=(w-tw)/2:y=130:shadowcolor=black@0.75:shadowx=2:shadowy=3:alpha='if(lt(t-6.0,0.3),(t-6.0)/0.3,if(lt(t-6.0,1.7),1,max(0,1-(t-6.0-1.7)/0.3)))':enable='between(t,6.0,8.0)'
[v0];
[v0][lg]overlay=30:H-110[v1];
[v1]drawtext=fontfile='$F':text='LogísticaPYMES':fontcolor=white:fontsize=30:x=125:y=H-80:shadowcolor=black@0.8:shadowx=2:shadowy=2[vout]
" -map "[vout]" -map 0:a -c:v libx264 -preset medium -crf 19 -c:a aac -b:a 192k "$TMP"

# 2) end card 3s con logo + CTA
"$FF" -y -f lavfi -i color=c=0x06101e:s=720x1280:d=3:r=24 -f lavfi -i anullsrc=r=48000:cl=stereo:d=3 -i "$LOGO" -filter_complex "
[2:v]scale=150:150[lg];
[0:v]
drawtext=fontfile='$F':text='LogísticaPYMES':fontcolor=white:fontsize=74:x=(w-tw)/2:y=540,
drawtext=fontfile='$F':text='Digitaliza tu operación':fontcolor=0x00E5FF:fontsize=46:x=(w-tw)/2:y=640
[bg];
[bg][lg]overlay=(W-w)/2:340[vout]
" -map "[vout]" -map 1:a -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "$ENDC"

# 3) concat
echo "file '$TMP'
file '$ENDC'" > /tmp/veo-concat.txt
"$FF" -y -f concat -safe 0 -i /tmp/veo-concat.txt -c copy "$OUT"
echo "OK -> $OUT"
ls -lh "$OUT"
