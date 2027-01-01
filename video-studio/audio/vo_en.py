"""
English trailer voiceover (Microsoft neural TTS via edge-tts), one phrase per slot on the video grid.
Each phrase is generated, measured and re-generated faster if it overruns its slot, then placed at its anchor.

Usage (from video-studio/):
  python3 -I audio/vo_en.py <phrases.json> <out.wav> [voice=en-US-ChristopherNeural]
phrases.json: [{"id": "l1", "t": 0.3, "end": 2.9, "text": "Jerusalem."}, ...]
Writes <out.wav> (48 kHz mono, cleaned/compressed) and <out>.times.json (start/end of each phrase).
"""
import asyncio
import json
import os
import subprocess
import sys
import tempfile

import edge_tts

PROXY = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
phr = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
VOICE = sys.argv[3] if len(sys.argv) > 3 else 'en-US-ChristopherNeural'
PITCH = '-6Hz'
tmp = tempfile.mkdtemp()


def dur(path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]))


async def say(text, rate, path):
    for k in range(10):
        try:
            return await edge_tts.Communicate(text, VOICE, rate=rate, pitch=PITCH, proxy=PROXY).save(path)
        except Exception as e:
            print('  retry', k + 1, type(e).__name__); await asyncio.sleep(3 + 3 * k)
    raise RuntimeError('TTS failed: ' + text)


async def main():
    placed = []
    for p in phr:
        slot = p['end'] - p['t']
        for r in (-10, -5, 0, 5, 10, 14):
            mp3 = os.path.join(tmp, f"{p['id']}.mp3")
            await say(p['text'], f'{r:+d}%', mp3)
            wav = os.path.join(tmp, f"{p['id']}.wav")
            # trim leading/trailing silence so the phrase lands exactly on its anchor
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-af',
                            'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
                            '-ar', '48000', '-ac', '1', wav], check=True)
            d = dur(wav)
            if d <= slot:
                break
        placed.append((p, wav, d, r))
        print(f"{p['id']:4} {p['t']:5.2f}s  {d:4.2f}/{slot:4.2f}s  rate {r:+d}%  {p['text']}")
    # assemble on the timeline
    total = max(p['end'] for p in phr) + 1.0
    inputs, filt = [], []
    for i, (p, wav, d, r) in enumerate(placed):
        inputs += ['-i', wav]
        filt.append(f'[{i}:a]adelay={int(p["t"] * 1000)}:all=1[a{i}]')
    filt.append(''.join(f'[a{i}]' for i in range(len(placed))) + f'amix=inputs={len(placed)}:normalize=0,apad=whole_dur={total}[m]')
    # trailer voice chain: low cut, warmth, presence, de-ess-ish shelf, firm compression
    filt.append('[m]highpass=f=70,equalizer=f=140:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=2,'
                'equalizer=f=7500:t=q:w=2:g=-2.5,acompressor=threshold=0.08:ratio=4:attack=5:release=120:makeup=2,'
                'alimiter=limit=0.9[o]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt), '-map', '[o]', '-ar', '48000', OUT], check=True)
    json.dump([{'id': p['id'], 't': p['t'], 'end': round(p['t'] + d, 3), 'text': p['text']} for p, w, d, r in placed],
              open(OUT.rsplit('.', 1)[0] + '.times.json', 'w'), indent=1)
    print('wrote', OUT)


asyncio.run(main())
