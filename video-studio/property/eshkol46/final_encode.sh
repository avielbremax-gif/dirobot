#!/usr/bin/env bash
# Final encode for scene frames (f_00000.jpg ... at 30 fps): bloom + gentle grade + film grain, -14 LUFS audio,
# a high-quality master and a light WhatsApp-status copy (~15MB).
# Usage: final_encode.sh <frames_dir> <audio.wav> <out_master.mp4> <out_whatsapp.mp4>
set -euo pipefail
FR="$1"; AU="$2"; OUT="$3"; OUTW="$4"
VF="format=gbrp,split[base][hi];
[hi]lutrgb=r='if(gt(val,180),val,0)':g='if(gt(val,175),val,0)':b='if(gt(val,170),val,0)',gblur=sigma=30,lutrgb=g='val*0.92':b='val*0.8'[glow];
[base][glow]blend=all_mode=screen:all_opacity=0.22,
eq=contrast=1.05:saturation=1.04:gamma=1.01,
vignette=angle=PI/5,
noise=c0s=6:c0f=t+u,
format=yuv420p"
ffmpeg -y -hide_banner -loglevel error -framerate 30 -i "$FR/f_%05d.jpg" -i "$AU" \
  -filter_complex "[0:v]${VF}[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=9[a]" -map '[v]' -map '[a]' \
  -c:v libx264 -preset slow -crf 18 -profile:v high -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart "$OUT"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
VB=$(python3 -c "print(max(1200, min(3500, int(15*8*1024/float('$DUR') - 170))))")
ffmpeg -y -hide_banner -loglevel error -i "$OUT" -c:v libx264 -preset slow -b:v ${VB}k -maxrate $((VB*12/10))k -bufsize $((VB*2))k \
  -c:a aac -b:a 160k -movflags +faststart "$OUTW"
ls -la "$OUT" "$OUTW"
