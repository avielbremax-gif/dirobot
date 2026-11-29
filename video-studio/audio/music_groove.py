"""
Modern luxury groove (no piano): punchy drums with 16th hats, 808 sub bass with glides, synth plucks/arps,
warm pads, bell motif, risers/impacts. Lively but premium — for explainers/ads where the piano score felt annoying.

Sections come from the timeline JSON (intro, problem, cost, turn, benefits, brand, cta) + turn_hit, check_hits, outro_hit.
Tempo: beat from the timeline; the groove plays in half-time with 16th hats so a slow beat still feels alive.
Usage: python3 -I audio/music_groove.py <timeline.json> <out.wav> [seed]
"""
import json
import sys

import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, sawtooth, square

SR = 48000
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 23
rng = np.random.default_rng(seed)


def ta(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, min(b, SR / 2 - 100)], 'band', fs=SR, output='sos'), x)
def hz(n): return 440.0 * 2 ** ((n - 69) / 12)
def sat(x, d=1.0): return np.tanh(x * d) / np.tanh(d)


class Bus:
    def __init__(s, dur): s.L = np.zeros(int(dur * SR) + SR * 4); s.R = np.zeros_like(s.L)
    def add(s, x, at, g=1.0, pan=0.0):
        i = int(at * SR); n = min(len(x), len(s.L) - i)
        if n <= 0 or i < 0: return
        s.L[i:i + n] += x[:n] * g * np.cos((pan + 1) * np.pi / 4); s.R[i:i + n] += x[:n] * g * np.sin((pan + 1) * np.pi / 4)
    def st(s): return np.stack([s.L, s.R])


def kick(d=0.55):
    t = ta(d); f = 42 + 110 * np.exp(-t / 0.025)
    return sat(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22) + bp(rng.standard_normal(len(t)), 2000, 6000) * np.exp(-t / 0.004) * 0.2, 1.6)
def snare(d=0.4):
    t = ta(d)
    body = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.06)
    noise = bp(rng.standard_normal(len(t)), 1200, 9000) * np.exp(-t / 0.13)
    clap = sum(bp(rng.standard_normal(len(t)), 900, 5000) * np.exp(-np.maximum(t - k, 0) / 0.03) * (t >= k) for k in (0, .01, .021))
    return sat(body * 0.6 + noise * 0.8 + clap * 0.5, 1.4)
def hat(d=0.07, open_=False):
    t = ta(0.35 if open_ else d)
    x = sum(square(2 * np.pi * f * t) for f in (3150, 4320, 5480, 6970, 8020))
    return hp(x + rng.standard_normal(len(t)), 7000) * np.exp(-t / (0.12 if open_ else 0.018)) * 0.12
def shaker(d=0.09):
    t = ta(d); return bp(rng.standard_normal(len(t)), 4000, 11000) * np.sin(np.pi * t / d) ** 2 * 0.15
def sub808(n, d, glide_from=None):
    t = ta(d); f0 = hz(n)
    f = f0 if glide_from is None else hz(glide_from) + (f0 - hz(glide_from)) * (1 - np.exp(-t / 0.06))
    x = np.sin(2 * np.pi * np.cumsum(np.full_like(t, f) if np.isscalar(f) else f) / SR)
    return sat(x * np.clip(t / 0.005, 0, 1) * np.exp(-t / (d * 0.9)) * 1.4, 1.8)
def pluck(n, d=0.35, bright=2600):
    t = ta(d)
    x = sawtooth(2 * np.pi * hz(n) * t) * 0.6 + square(2 * np.pi * hz(n) * 1.003 * t) * 0.4
    env = np.exp(-t / 0.11)
    cut = lp(x, bright) * env
    return cut * 0.22
def bell(n, d=2.0):
    t = ta(d); f = hz(n)
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.3) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.15)
    return x * np.exp(-t / 0.9) * np.clip(t / 0.002, 0, 1) * 0.16
def pad(notes, d, bright=1600, att=0.6):
    t = ta(d); x = np.zeros_like(t)
    for n in notes:
        for dt in (-0.1, 0.1):
            x += sawtooth(2 * np.pi * hz(n + dt) * t + rng.uniform(0, 6))
    return lp(x, bright) * np.clip(t / att, 0, 1) * np.clip((d - t) / 0.6, 0, 1) * 0.045
def riser(d):
    t = ta(d); p = t / d
    return bp(rng.standard_normal(len(t)), 400, 10000) * p ** 2.4 * 0.3 + sawtooth(2 * np.pi * np.cumsum(180 * 2 ** (p * 3)) / SR) * p ** 3 * 0.035
def downlift(d=1.5):
    t = ta(d); p = t / d
    return bp(rng.standard_normal(len(t)), 300, 6000) * (1 - p) ** 2 * 0.25
def impact(d=3.0):
    t = ta(d); f = 32 + 95 * np.exp(-t / 0.07)
    return sat(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.8) * 1.3 + hp(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.45) * 0.15, 1.3)
def ir(sec=2.6, s=1):
    r = np.random.default_rng(s); t = ta(sec)
    x = lp(r.standard_normal(len(t)) * np.exp(-t / (sec / 6)), 7500); x[0] = 0
    return x / np.sqrt(np.sum(x ** 2))


def build(tl):
    B = tl['beat']; BAR = 4 * B; S16 = B / 4; dur = tl['duration']; S = tl['sections']
    drums, bass, syn, padb, fx = (Bus(dur) for _ in range(5))
    minor = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]   # Am F C G
    major = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]   # C G Am F
    tr = int(tl.get('transpose', 0))                       # per-video key change (music must differ every video)
    minor = [(r + tr, [n + tr for n in c]) for r, c in minor]; major = [(r + tr, [n + tr for n in c]) for r, c in major]
    duck = np.ones(len(drums.L))
    def sc(at, depth=0.55, rel=0.22):
        i = int(at * SR); n = int(rel * SR); e = 1 - depth * np.exp(-np.arange(n) / (n / 4)); j = min(n, len(duck) - i)
        if j > 0: duck[i:i + j] = np.minimum(duck[i:i + j], e[:j])

    def groove(a, b, prog, level=1.0, hats=True, arps=True, full=True, filt=None):
        bars = int(round((b - a) / BAR))
        for k in range(bars):
            bt = a + k * BAR; root, ch = prog[k % len(prog)]
            # half-time: kick on 1 (+ "and of 2" sometimes), snare on 3
            for off in (0, 1.5 * B if k % 2 else 2.75 * B):
                if bt + off < b: drums.add(kick(), bt + off, 0.85 * level); sc(bt + off)
            if full: drums.add(snare(), bt + 2 * B, 0.55 * level, pan=0.05)
            if hats:
                for s in range(16):
                    v = (0.55 if s % 4 == 0 else 0.3 if s % 2 == 0 else 0.18) * level
                    sw = S16 * 0.18 if s % 2 else 0
                    drums.add(hat(open_=(s == 14 and k % 2 == 1)), bt + s * S16 + sw, v, pan=0.25)
                    if s % 2 == 1: drums.add(shaker(), bt + s * S16 + sw, 0.5 * level, pan=-0.3)
            # 808 with glide into each bar
            bass.add(sub808(root - 12, BAR * 0.95, glide_from=(prog[(k - 1) % len(prog)][0] - 12) if k else None), bt, 0.7 * level)
            padb.add(pad(ch + [ch[0] + 12], BAR + 0.4, filt or 1700), bt, 0.9 * level)
            if arps:
                seq = [0, 1, 2, 1, 0, 2, 1, 2] * 2
                for s in range(16):
                    n = ch[seq[s]] + (12 if s >= 8 else 0)
                    syn.add(pluck(n, 0.3, filt or 2800), bt + s * S16, 0.55 * level, pan=0.35 * (-1) ** s)

    # intro: pad + hats + soft kick, bell motif
    a, b = S['intro']
    groove(a, b, minor[:2] * 2, level=0.6, arps=False, full=False, filt=1200)
    for i, n in enumerate([76, 79, 74, 72]): syn.add(bell(n), a + 0.2 + i * BAR, 0.8)
    # problem: filtered, tense, ticking hats, arps darker
    a, b = S['problem']
    groove(a, b, minor, level=0.85, filt=1400)
    fx.add(riser(1.6), b - 1.6, 0.4)
    # cost: drums thin out, sub + pad + riser into the turn
    a, b = S['cost']
    bars = int(round((b - a) / BAR))
    for k in range(bars):
        bt = a + k * BAR; root, ch = minor[k % 4]
        drums.add(kick(), bt, 0.7); sc(bt)
        bass.add(sub808(root - 12, BAR * 0.95), bt, 0.6)
        padb.add(pad(ch, BAR + 0.4, 900 + 300 * k, 0.3), bt, 1.2)
        for s in range(8): drums.add(hat(), bt + s * B / 2, 0.22 + 0.06 * k, pan=0.2)
    fx.add(riser(b - a - 0.3), a, 0.75)
    # turn: silence → impact on the word
    fx.add(downlift(1.2), S['turn'][0], 0.6)
    fx.add(impact(3.5), tl['turn_hit'], 1.0); sc(tl['turn_hit'], 0.8, 0.6)
    padb.add(pad([60, 64, 67, 72], 3.0, 2600, 0.05), tl['turn_hit'], 1.4)
    syn.add(bell(84, 2.5), tl['turn_hit'], 0.9)
    # benefits: full major groove + arps; bell on each check
    a, b = S['benefits']
    groove(a, b, major, level=1.0, filt=3200)
    for h in tl.get('check_hits', []): syn.add(bell(88, 1.2), h, 0.6); drums.add(snare(0.25), h, 0.25)
    # brand: impact + big pad + groove continues
    a, b = S['brand']
    fx.add(impact(3.0), a, 0.9); sc(a, 0.7, 0.5)
    groove(a, b, major, level=1.0, filt=3600)
    # cta: groove fades to pad, logo hit
    a, b = S['cta']
    groove(a, tl['outro_hit'], major[:2], level=0.8, arps=False, filt=2200)
    fx.add(impact(4.0), tl['outro_hit'], 0.8)
    padb.add(pad([48, 55, 60, 64, 67], dur - tl['outro_hit'] + 1, 1800, 0.4), tl['outro_hit'], 1.4)
    syn.add(bell(79, 3.0), tl['outro_hit'], 0.9); syn.add(bell(84, 3.0), tl['outro_hit'] + B, 0.7)
    bass.add(sub808(36, 3.5), tl['outro_hit'], 0.7)

    def rev(st, wet, s):
        o = st.copy()
        for c in (0, 1): o[c] += fftconvolve(st[c], ir(2.6, s + c))[:st.shape[1]] * wet
        return o
    mix = (rev(drums.st(), 0.12, 2) * 1.0 + bass.st() * duck * 0.85 + rev(syn.st(), 0.3, 5) * duck * 0.8
           + rev(padb.st(), 0.35, 9) * duck * 0.9 + rev(fx.st(), 0.25, 13) * 0.8)
    mix = hp(mix, 26)
    mix = sat(mix / (np.max(np.abs(mix)) + 1e-9) * 1.5, 1.25)
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
    n = int(dur * SR); mix = mix[:, :n]
    f = int(1.6 * SR); mix[:, -f:] *= np.linspace(1, 0, f) ** 2
    return mix


if __name__ == '__main__':
    from scipy.io import wavfile
    tl = json.load(open(sys.argv[1]))
    wavfile.write(sys.argv[2], SR, (np.clip(build(tl).T, -1, 1) * 32767).astype(np.int16))
    print('wrote', sys.argv[2])
