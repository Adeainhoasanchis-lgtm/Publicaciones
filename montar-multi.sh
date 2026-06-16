#!/bin/bash
set -e
FF=/Users/ainhoasanchisgomez/claude/publicaciones/node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg
DIR=/Users/ainhoasanchisgomez/claude/publicaciones/videos
LOGO=/Users/ainhoasanchisgomez/claude/publicaciones/assets/favicon.png
F=/System/Library/Fonts/Supplemental/Arial\ Bold.ttf
OUT=/Users/ainhoasanchisgomez/claude/publicaciones/videos/almacen-largo.mp4

C1=$DIR/escena-01-control.mp4
C2=$DIR/escena-02-rutas.mp4
C3=$DIR/escena-03-stock.mp4
TXT1="Todo empieza con el control"
TXT2="Rutas optimizadas en tiempo real"
TXT3="Stock siempre actualizado"

# subfunción: añadir texto + logo brand a un clip
overlay() {
  local IN=$1 TEXT=$2 OUTF=$3
  "$FF" -y -i "$IN" -i "$LOGO" -filter_complex "
[1:v]scale=72:72[lg];
[0:v]drawtext=fontfile='$F':text='$TEXT':fontcolor=white:fontsize=40:x=(w-tw)/2:y=150:shadowcolor=black@0.9:shadowx=2:shadowy=3:alpha='if(lt(t,0.4),t/0.4,if(lt(t,7.4),1,max(0,1-(t-7.4)/0.4)))'[v0];
[v0][lg]overlay=28:H-98[v1];
[v1]drawtext=fontfile='$F':text='LogísticaPYMES':fontcolor=white:fontsize=28:x=110:y=H-72:shadowcolor=black@0.8:shadowx=2:shadowy=2[vout]
" -map "[vout]" -map 0:a -c:v libx264 -preset medium -crf 19 -c:a aac -b:a 160k "$OUTF"
}

overlay "$C1" "$TXT1" /tmp/cl1.mp4
overlay "$C2" "$TXT2" /tmp/cl2.mp4
overlay "$C3" "$TXT3" /tmp/cl3.mp4

# end card 3.5s con texto adicional
"$FF" -y -f lavfi -i color=c=0x06101e:s=720x1280:d=3.5:r=24 -f lavfi -i anullsrc=r=48000:cl=stereo:d=3.5 -i "$LOGO" -filter_complex "
[2:v]scale=150:150[lg];
[0:v]
drawtext=fontfile='$F':text='Procesos automatizados':fontcolor=0x00FFA3:fontsize=44:x=(w-tw)/2:y=420,
drawtext=fontfile='$F':text='LogísticaPYMES':fontcolor=white:fontsize=72:x=(w-tw)/2:y=560,
drawtext=fontfile='$F':text='Digitaliza tu logística':fontcolor=0x00E5FF:fontsize=42:x=(w-tw)/2:y=660
[bg];
[bg][lg]overlay=(W-w)/2:730[vout]
" -map "[vout]" -map 1:a -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -c:a aac -b:a 160k -shortest /tmp/cl4.mp4

# concat con xfade entre clips (transición 0.4s)
"$FF" -y -i /tmp/cl1.mp4 -i /tmp/cl2.mp4 -i /tmp/cl3.mp4 -i /tmp/cl4.mp4 -filter_complex "
[0:v][1:v]xfade=transition=fade:duration=0.4:offset=7.6[v01];
[v01][2:v]xfade=transition=fade:duration=0.4:offset=15.2[v02];
[v02][3:v]xfade=transition=fade:duration=0.4:offset=22.8[vout];
[0:a][1:a]acrossfade=d=0.4[a01];
[a01][2:a]acrossfade=d=0.4[a02];
[a02][3:a]acrossfade=d=0.4[aout]
" -map "[vout]" -map "[aout]" -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k "$OUT"

echo "OK -> $OUT"
ls -lh "$OUT"
