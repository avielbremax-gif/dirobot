#!/usr/bin/env bash
# Cinematic finish + audio master + encode.
#   ./finish.sh [voiceover.wav]
# Video: sub-frame merge (true motion blur, 180° shutter) -> bloom -> grade -> chromatic aberration -> vignette -> film grain.
# Audio: score (+ optional voiceover with sidechain ducking) -> loudness -14 LUFS / -1.5 dBTP (Instagram/WhatsApp).
set -euo pipefail
cd "$(dirname "$0")"
VO="${1:-}"
OUT=build/ABH_promo_status.mp4
FPS=$(python3 -c "import json;print(json.load(open('timeline.json'))['fps'])")
SUB=$(ls build/frames | sed -E 's/.*_([0-9]+)\.jpg/\1/' | sort -u | wc -l)

VF="tmix=frames=${SUB}"
[ "$SUB" -gt 1 ] && VF="$VF,select='eq(mod(n\,${SUB})\,${SUB}-1)'"
VF="$VF,setpts=N/(${FPS}*TB),fps=${FPS},format=gbrp,
split[base][hi];
[hi]lutrgb=r='if(gt(val,165),val,0)':g='if(gt(val,150),val,0)':b='if(gt(val,140),val,0)',gblur=sigma=28,lutrgb=r='val*1.0':g='val*0.85':b='val*0.6'[glow];
[base][glow]blend=all_mode=screen:all_opacity=0.42,
eq=contrast=1.06:saturation=1.06:gamma=0.98,
colorbalance=rs=0.015:bs=-0.03:rm=0.02:bm=-0.02:rh=0.02:bh=-0.04,
rgbashift=rh=-2:bh=2,
vignette=angle=PI/4.3,
noise=c0s=8:c0f=t+u:c1s=3:c1f=t+u:c2s=3:c2f=t+u,
format=yuv420p"

if [ -n "$VO" ]; then
  AF="[1:a]aresample=48000,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,equalizer=f=3000:t=q:w=1:g=2,asplit[vo][sc];
      [2:a][sc]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=300[bed];
      [bed][vo]amix=inputs=2:weights='1 1.4':normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9[a]"
  AIN=(-i "$VO" -i build/music.wav)
else
  AF="[1:a]loudnorm=I=-14:TP=-1.5:LRA=9[a]"
  AIN=(-i build/music.wav)
fi

ffmpeg -y -hide_banner -loglevel warning -stats \
  -framerate $((FPS * SUB)) -pattern_type glob -i 'build/frames/f_*.jpg' \
  "${AIN[@]}" \
  -filter_complex "[0:v]${VF}[v];${AF}" -map '[v]' -map '[a]' \
  -r "$FPS" -c:v libx264 -preset slow -crf 18 -maxrate 20M -bufsize 40M -profile:v high -level 4.2 -pix_fmt yuv420p \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$OUT"
echo "wrote $OUT"
# light version for WhatsApp status (keeps it well under the upload limit)
ffmpeg -y -hide_banner -loglevel error -i "$OUT" -c:v libx264 -preset slow -b:v 2600k -maxrate 3200k -bufsize 6400k \
  -pass 1 -an -f mp4 /dev/null && \
ffmpeg -y -hide_banner -loglevel error -i "$OUT" -c:v libx264 -preset slow -b:v 2600k -maxrate 3200k -bufsize 6400k \
  -pass 2 -c:a aac -b:a 160k -movflags +faststart build/ABH_promo_whatsapp.mp4 && rm -f ffmpeg2pass-0.log*
echo "wrote build/ABH_promo_whatsapp.mp4"
