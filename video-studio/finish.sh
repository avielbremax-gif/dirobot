#!/usr/bin/env bash
# Cinematic finish + audio master + encode.
#   ./finish.sh [voiceover.wav]
# Video: sub-frame merge (true motion blur, 180° shutter) -> bloom -> grade -> chromatic aberration -> vignette -> film grain.
# Audio: score (+ optional voiceover with sidechain ducking) -> loudness -14 LUFS / -1.5 dBTP (Instagram/WhatsApp).
set -euo pipefail
cd "$(dirname "$0")"
VO="${1:-}"
# overridable for property videos: FRAMES, TLJ, MUSIC, OUT, OUTW
FRAMES="${FRAMES:-build/frames}"; TLJ="${TLJ:-timeline.json}"; MUSIC="${MUSIC:-build/music.wav}"
OUT="${OUT:-build/ABH_promo_status.mp4}"; OUTW="${OUTW:-build/ABH_promo_whatsapp.mp4}"
FPS=$(python3 -c "import json;print(json.load(open('$TLJ'))['fps'])")
SUB=$(ls "$FRAMES" | sed -E 's/.*_([0-9]+)\.jpg/\1/' | sort -u | wc -l)

VF="tmix=frames=${SUB}"
[ "$SUB" -gt 1 ] && VF="$VF,select='eq(mod(n\,${SUB})\,${SUB}-1)'"
VF="$VF,setpts=N/(${FPS}*TB),fps=${FPS},format=gbrp,
split[base][hi];
[hi]lutrgb=r='if(gt(val,175),val,0)':g='if(gt(val,170),val,0)':b='if(gt(val,165),val,0)',gblur=sigma=34,lutrgb=r='val*1.0':g='val*0.92':b='val*0.8'[glow];
[base][glow]blend=all_mode=screen:all_opacity=0.28,
eq=contrast=1.08:saturation=0.92:gamma=0.97,
colorbalance=rs=-0.01:bs=0.01:rh=0.02:bh=-0.02,
rgbashift=rh=-1:bh=1,
vignette=angle=PI/4.0,
noise=c0s=9:c0f=t+u:c1s=2:c1f=t+u:c2s=2:c2f=t+u,
format=yuv420p"

if [ -n "$VO" ]; then
  AF="[1:a]aresample=48000,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,equalizer=f=3000:t=q:w=1:g=2,asplit[vo][sc];
      [2:a]volume=0.5,equalizer=f=2500:t=q:w=1.4:g=-5[mus];
      [mus][sc]sidechaincompress=threshold=0.012:ratio=14:attack=8:release=380:makeup=1[bed];
      [bed][vo]amix=inputs=2:weights='1 2.6':normalize=0,alimiter=limit=0.9,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
  AIN=(-i "$VO" -i "$MUSIC")
else
  AF="[1:a]loudnorm=I=-14:TP=-1.5:LRA=9[a]"
  AIN=(-i "$MUSIC")
fi

ffmpeg -y -hide_banner -loglevel warning -stats \
  -framerate $((FPS * SUB)) -pattern_type glob -i "$FRAMES/f_*.jpg" \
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
  -pass 2 -c:a aac -b:a 160k -movflags +faststart "$OUTW" && rm -f ffmpeg2pass-0.log*
echo "wrote $OUTW"
