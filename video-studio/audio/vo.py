"""
Voiceover: Microsoft neural TTS (he-IL-AvriNeural, male), one phrase at a time.
Each phrase starts exactly on its anchor beat; per-word timings (WordBoundary) are written to
render/vo_times.json so the kinetic type lands on the spoken word.

Usage (from video-studio/):  python3 -I audio/vo.py
Needs network access to speech.platform.bing.com (through the HTTPS proxy).
Outputs: build/vo/voiceover.wav (48 kHz, processed), render/vo_times.json
"""
import asyncio
import json
import os
import subprocess

import edge_tts

VOICE = 'he-IL-AvriNeural'
RATE, PITCH = '-10%', '-9Hz'          # slower + deeper = authoritative
PROXY = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
OUT = 'build/vo'

# id, anchor time (s, on the 100 BPM grid), text spoken, optional rate override
PHRASES = [
    ('hook1', 0.6, 'מוכרים נכס?'),
    ('hook2', 3.0, 'מחפשים בית?'),
    ('intro', 4.8, 'הכירו את איי בי אייץ\' נדל"ן.'),
    ('cities', 7.2, 'ביתר עילית, ירושלים והסביבה.', '+6%'),
    ('pub', 10.2, 'פרסום נכס...'),
    ('free', 12.0, 'בחינם.'),
    ('sec', 14.4, 'תוך שלושים שניות.'),
    ('ad', 16.8, 'ומקבלים מודעה מקצועית.'),
    ('appr', 19.2, 'כל נכס עובר אישור אישי.'),
    ('escort', 24.6, 'ליווי מקצועי, עד החתימה.'),
    ('buy', 28.8, 'מחפשים בית?'),
    ('all', 30.0, 'כל הנכסים, במקום אחד.'),
    ('d1', 33.6, 'הבית שלך.'),
    ('d2', 34.8, 'ההשקעה שלנו.'),
    ('d3', 36.0, 'העתיד שלך.'),
    ('cta', 38.4, 'פרסמו עכשיו.'),
    ('brand', 40.9, 'איי בי אייץ\' נדל"ן.'),
]


async def synth(pid, text, rate=RATE):
    comm = edge_tts.Communicate(text, VOICE, rate=rate, pitch=PITCH, proxy=PROXY, boundary='WordBoundary')
    audio, words = bytearray(), []
    async for ch in comm.stream():
        if ch['type'] == 'audio':
            audio += ch['data']
        elif ch['type'] == 'WordBoundary':
            words.append({'w': ch['text'], 't': ch['offset'] / 1e7, 'd': ch['duration'] / 1e7})
    mp3 = f'{OUT}/{pid}.mp3'
    open(mp3, 'wb').write(audio)
    return mp3, words


def first_sound(path):
    """Seconds of leading silence (so the first spoken sound sits exactly on the anchor)."""
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', path, '-af', 'silencedetect=n=-45dB:d=0.02', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    for line in r.splitlines():
        if 'silence_end' in line:
            return float(line.split('silence_end:')[1].split('|')[0])
    return 0.0


async def main():
    os.makedirs(OUT, exist_ok=True)
    times, inputs, filters = {}, [], []
    for i, (pid, anchor, text, *opt) in enumerate(PHRASES):
        mp3, words = await synth(pid, text, *(opt or [RATE]))
        lead = words[0]['t'] if words else first_sound(mp3)
        start = anchor - lead                      # first word begins exactly on the anchor beat
        times[pid] = [round(start + w['t'], 3) for w in words]
        print(f'{pid:7s} start {start:6.2f}  words', [(w["w"], round(start + w["t"], 2)) for w in words])
        inputs += ['-i', mp3]
        filters.append(f'[{i}:a]aresample=48000,adelay={int(max(0, start) * 1000)}:all=1[p{i}]')
    mix = ''.join(f'[p{i}]' for i in range(len(PHRASES)))
    chain = (f'{mix}amix=inputs={len(PHRASES)}:normalize=0,'
             'highpass=f=70,lowshelf=f=140:g=3,equalizer=f=320:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1:g=2.5,'
             'acompressor=threshold=-22dB:ratio=3:attack=4:release=90:makeup=3,'
             'aecho=0.85:0.5:38|74:0.16|0.09,apad=whole_dur=45[a]')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(filters) + ';' + chain,
                    '-map', '[a]', '-ar', '48000', '-ac', '2', f'{OUT}/voiceover.wav'], check=True)
    json.dump(times, open('render/vo_times.json', 'w'), ensure_ascii=False, indent=1)
    print('wrote', f'{OUT}/voiceover.wav', 'render/vo_times.json')


asyncio.run(main())
