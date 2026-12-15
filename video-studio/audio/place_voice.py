"""
Place Aviel's recorded lines on the video's beat anchors.
Inputs: build/myvoice/voice_<variant>.wav (studio-processed take), build/myvoice/aviel_alignment.json (DTW word times)
Outputs: build/myvoice/voiceover_placed.wav (45s), render/vo_times.json (word times in video time)
Usage: python3 -I audio/place_voice.py [bass|natural]
"""
import json, subprocess, sys
import numpy as np
from scipy.io import wavfile

VAR = sys.argv[1] if len(sys.argv) > 1 else 'bass'
D = 'build/myvoice/'
IDS = ['hook1', 'hook2', 'intro', 'cities', 'pub', 'free', 'sec', 'ad', 'appr', 'escort', 'buy', 'all', 'd1', 'd2', 'd3', 'cta', 'brand']
ANCHOR = [0.6, 3.0, 4.8, 7.2, 10.2, 12.0, 14.4, 16.8, 19.2, 24.6, 28.8, 30.0, 33.6, 34.8, 36.0, 38.4, 40.9]
AL = json.load(open(D + 'aviel_alignment.json'))

sr, x = wavfile.read(D + f'voice_{VAR}.wav')
x = x.astype(np.float32) / 32768.0
if x.ndim > 1: x = x.mean(1)
# speech pieces from the RAW take (clean pauses): runs of voice separated by >=70ms of silence (-34 dB)
rs, raw = wavfile.read(D + 'raw.wav')
raw = raw.astype(np.float32) / 32768.0
if raw.ndim > 1: raw = raw.mean(1)
h = int(0.01 * rs)
db = 20 * np.log10(np.array([np.sqrt(np.mean(raw[i:i + h] ** 2)) for i in range(0, len(raw) - h, h)]) + 1e-9)
v = db > -34
pieces, k = [], 0
while k < len(v):
    if v[k]:
        j = k
        while j < len(v) and (v[j] or v[j:j + 7].any()): j += 1
        if (j - k) > 15: pieces.append([k / 100, j / 100])   # ignore clicks < 150ms
        k = j
    else: k += 1
# each speech piece belongs to the line whose DTW span contains (or is nearest to) its centre
owner = []
for q in pieces:
    c = (q[0] + q[1]) / 2
    owner.append(min(range(len(AL)), key=lambda i: 0 if AL[i]['start'] <= c <= AL[i]['end'] else min(abs(c - AL[i]['start']), abs(c - AL[i]['end']))))
B = []
for i in range(len(AL)):
    mine = [q for q, o in zip(pieces, owner) if o == i]
    B.append([min(q[0] for q in mine), max(q[1] for q in mine)] if mine else None)
def valley(t):              # quietest 10ms frame within +-0.25s of t
    a, c = int((t - 0.25) * 100), int((t + 0.25) * 100)
    return (a + int(np.argmin(db[a:c]))) / 100
for i in range(len(AL)):    # a line said in the same breath as a neighbour: carve it out at the energy valley
    if B[i] is None:
        if i > 0 and B[i - 1] and B[i - 1][1] > AL[i]['start']:
            cut = valley(AL[i]['start']); B[i] = [cut, B[i - 1][1]]; B[i - 1][1] = cut
        elif i + 1 < len(AL) and B[i + 1] and B[i + 1][0] < AL[i]['end']:
            cut = valley(AL[i]['end']); B[i] = [B[i + 1][0], cut]; B[i + 1][0] = cut
        else: B[i] = [AL[i]['start'], AL[i]['end']]
def line_bounds(i): return B[i]

out = np.zeros(int(45.0 * sr), np.float32)
times = {}
for i, L in enumerate(AL):
    s, e = line_bounds(i)
    # words: DTW times, clamped to the real onset and kept increasing
    # word times: DTW positions mapped proportionally from the DTW span onto the real span [s, e]
    d0, d1 = L['start'], max(L['end'], L['start'] + 0.1)
    ws, last = [], s
    for k, (w, t) in enumerate(L['words']):
        t = s if k == 0 else s + (t - d0) / (d1 - d0) * (e - s)
        t = max(t, last + (0.12 if k else 0)); ws.append(t); last = t
    shift = ANCHOR[i] - s                      # first sound lands exactly on the beat anchor
    a0, a1 = int(max(0, s - 0.04) * sr), int(min(len(x) / sr, e + 0.12) * sr)
    seg = x[a0:a1].copy()
    f = int(0.01 * sr); seg[:f] *= np.linspace(0, 1, f); seg[-f * 3:] *= np.linspace(1, 0, f * 3)
    p = int((s - 0.04 + shift) * sr)
    out[p:p + len(seg)] += seg[:max(0, min(len(seg), len(out) - p))]
    times[IDS[i]] = [round(t + shift, 3) for t in ws]
    print(f'{IDS[i]:7s} take {s:6.2f}-{e:6.2f} -> video {s + shift:6.2f}-{e + shift:6.2f}  words', times[IDS[i]])
wavfile.write(D + 'voiceover_placed.wav', sr, (np.clip(out, -1, 1) * 32767).astype(np.int16))
json.dump(times, open('render/vo_times.json', 'w'), ensure_ascii=False, indent=1)
