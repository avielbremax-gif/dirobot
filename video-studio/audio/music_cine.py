"""
Cinematic-corporate score (piano + strings + soft pulse) for persuasive / explainer motion graphics.
Different palette from music.py (trailer braams/taiko): emotional, minor → major turn.

Arc (driven by the timeline JSON "sections"):
  intro      : solo piano motif, airy pad
  problem    : low drone + ticking pulse + dissonant piano, tension rises
  cost       : strings swell, heavier pulse, riser into the turn
  turn       : near-silence, single piano note, then a warm impact
  benefits   : uplifting major progression, 8th-note piano, soft kick on 1 & 3, claps on 2 & 4
  brand      : full strings + impact
  cta        : resolve on a long major chord

Usage: python3 -I audio/music_cine.py <timeline.json> <out.wav> [seed]
"""
import json
import sys

import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, sawtooth

SR = 48000
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 11
rng = np.random.default_rng(seed)


def t_arr(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, min(b, SR / 2 - 100)], 'band', fs=SR, output='sos'), x)
def hz(n): return 440.0 * 2 ** ((n - 69) / 12)
def soft(x, d=1.0): return np.tanh(x * d) / np.tanh(d)


class Bus:
    def __init__(self, dur): self.L = np.zeros(int(dur * SR) + SR * 4); self.R = np.zeros_like(self.L)
    def add(self, x, at, g=1.0, pan=0.0):
        i = int(at * SR); n = min(len(x), len(self.L) - i)
        if n <= 0 or i < 0: return
        self.L[i:i + n] += x[:n] * g * np.cos((pan + 1) * np.pi / 4)
        self.R[i:i + n] += x[:n] * g * np.sin((pan + 1) * np.pi / 4)
    def st(self): return np.stack([self.L, self.R])


def piano(n, dur=2.5, vel=1.0):
    t = t_arr(dur); f = hz(n); x = np.zeros_like(t)
    for k, a in enumerate([1, 0.55, 0.32, 0.18, 0.1, 0.06, 0.035], start=1):
        inh = 1 + 0.0004 * k * k
        x += a * np.sin(2 * np.pi * f * k * inh * t + rng.uniform(0, 6.28)) * np.exp(-t * (1.4 + 0.9 * k) / (1 + 0.3 * vel))
    hammer = bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t / 0.006) * 0.15
    env = np.clip(t / 0.004, 0, 1)
    return soft((x * env + hammer) * 0.35 * vel, 1.2)


def strings(notes, dur, bright=1800, attack=1.2):
    t = t_arr(dur); x = np.zeros_like(t)
    for n in notes:
        for d in (-0.07, 0.0, 0.07):
            vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * t + rng.uniform(0, 6))
            x += sawtooth(2 * np.pi * np.cumsum(hz(n + d) * vib) / SR + rng.uniform(0, 6))
    env = np.clip(t / attack, 0, 1) * np.clip((dur - t) / 0.8, 0, 1)
    return lp(x, bright, 2) * env * 0.05


def drone(n, dur):
    t = t_arr(dur)
    x = np.sin(2 * np.pi * hz(n) * t) + 0.4 * np.sin(2 * np.pi * hz(n) * 2.003 * t) + 0.2 * sawtooth(2 * np.pi * hz(n) * 0.999 * t)
    return lp(x, 400) * np.clip(t / 1.5, 0, 1) * np.clip((dur - t) / 1.0, 0, 1) * 0.25


def kick(dur=0.6):
    t = t_arr(dur); f = 45 + 80 * np.exp(-t / 0.03)
    return soft(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18), 1.5)


def clap(dur=0.35):
    t = t_arr(dur)
    return sum(bp(rng.standard_normal(len(t)), 900, 5000) * np.exp(-np.maximum(t - d, 0) / 0.05) * (t >= d) for d in (0, 0.012, 0.024)) * 0.35


def tick(dur=0.06): return hp(rng.standard_normal(int(dur * SR)), 5000) * np.exp(-t_arr(dur) / 0.01)


def pulse(n, dur=0.25):
    t = t_arr(dur)
    return lp(sawtooth(2 * np.pi * hz(n) * t), 900) * np.exp(-t / 0.08) * 0.25


def riser(dur):
    t = t_arr(dur); p = t / dur
    x = bp(rng.standard_normal(len(t)), 300, 9000) * p ** 2.5 * 0.35
    x += sawtooth(2 * np.pi * np.cumsum(220 * 2 ** (p * 2.5)) / SR) * p ** 3 * 0.04
    return x


def impact(dur=3.0):
    t = t_arr(dur); f = 30 + 90 * np.exp(-t / 0.08)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.9)
    air = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t / 0.5) * 0.12
    return soft(sub * 1.2 + air, 1.3)


def ir(sec=3.2, s=1):
    r = np.random.default_rng(s); t = t_arr(sec)
    x = lp(r.standard_normal(len(t)) * np.exp(-t / (sec / 6.0)), 7000); x[0] = 0
    return x / np.sqrt(np.sum(x ** 2))


def build(tl):
    B = tl['beat']; BAR = 4 * B; dur = tl['duration']; S = tl['sections']
    piano_b, str_b, drm_b, fx_b = Bus(dur), Bus(dur), Bus(dur), Bus(dur)
    # A minor → (turn) → C major family
    minor_prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]   # Am F C G
    major_prog = [(48, [60, 64, 67]), (55, [59, 62, 67]), (57, [57, 60, 64]), (53, [57, 60, 65])]   # C G Am F

    # intro: piano motif on the beats
    motif = [69, 72, 76, 74, 72, 71, 72, 69]
    t = S['intro'][0]; k = 0
    while t < S['intro'][1] - 0.01:
        piano_b.add(piano(motif[k % len(motif)], 3.0, 0.8), t, 0.9, pan=0.15); t += B; k += 1
    str_b.add(strings([57, 64], S['intro'][1] - S['intro'][0] + 0.8, 1200, 2.0), S['intro'][0], 0.8)

    # problem: drone + ticks + low piano clusters each bar, building
    a, b = S['problem']
    str_b.add(drone(33, b - a + 1.0), a, 1.0)
    t = a; k = 0
    while t < b - 0.01:
        fx_b.add(tick(), t, 0.25 + 0.25 * (t - a) / (b - a), pan=0.3 if k % 2 else -0.3)
        if k % 4 == 0:
            root, ch = minor_prog[(k // 4) % 4]
            for j, n in enumerate(ch): piano_b.add(piano(n - 12, 3.0, 0.6), t + j * 0.02, 0.7)
            piano_b.add(piano(root - 24, 3.5, 0.9), t, 0.8)
        if k % 2 == 0: drm_b.add(pulse(45), t, 0.5)
        t += B / 2 if t > a + (b - a) * 0.5 else B; k += 1

    # cost: strings swell + heavier pulse + riser into the turn
    a, b = S['cost']
    for i, bt in enumerate(np.arange(a, b - 0.01, BAR)):
        root, ch = minor_prog[i % 4]
        str_b.add(strings([n - 12 for n in ch] + [root - 24], BAR + 0.6, 900 + 300 * i, 0.4), bt, 1.5 + 0.3 * i)
        for j in range(8):
            drm_b.add(pulse(root - 12, 0.2), bt + j * B / 2, 0.6 + 0.1 * i)
        drm_b.add(kick(), bt, 0.55); drm_b.add(kick(), bt + 2 * B, 0.45)
    fx_b.add(riser(b - a - 0.2), a, 0.9)

    # turn: break, single note, warm impact on "בלעדיות"
    a, b = S['turn']
    piano_b.add(piano(76, 4.0, 1.0), a, 0.9)
    drm_b.add(impact(4.0), tl['turn_hit'], 1.0)
    str_b.add(strings([60, 64, 67, 72], 3.5, 2600, 0.15), tl['turn_hit'], 1.1)

    # benefits: uplifting groove, 8th-note piano, kick/clap, check-mark hits
    a, b = S['benefits']
    for i, bt in enumerate(np.arange(a, b - 0.01, BAR)):
        root, ch = major_prog[i % 4]
        str_b.add(strings(ch + [root - 12], BAR + 0.5, 2200, 0.25), bt, 0.9)
        for j in range(8):
            piano_b.add(piano(ch[j % 3] + 12 * (j % 2), 1.2, 0.7), bt + j * B / 2, 0.5, pan=0.25 * (-1) ** j)
        piano_b.add(piano(root - 12, 2.5, 0.9), bt, 0.7)
        for j in (0, 2): drm_b.add(kick(), bt + j * B, 0.65)
        for j in (1, 3): drm_b.add(clap(), bt + j * B, 0.45, pan=0.1)
    for h in tl['check_hits']: fx_b.add(tick(0.1), h, 0.6); piano_b.add(piano(84, 1.5, 0.6), h, 0.35)

    # brand: full strings + impact
    a, b = S['brand']
    drm_b.add(impact(3.5), a, 0.9)
    str_b.add(strings([48, 55, 60, 64, 67, 72], b - a + 0.8, 3000, 0.3), a, 1.1)
    for j, n in enumerate([72, 76, 79, 84]): piano_b.add(piano(n, 3.0, 0.9), a + j * B, 0.6)

    # cta: long resolve
    a, b = S['cta']
    str_b.add(strings([53, 57, 60, 65, 69], b - a, 2000, 0.8), a, 1.0)
    piano_b.add(piano(65, 5.0, 0.8), a, 0.7); piano_b.add(piano(41, 6.0, 0.9), a, 0.7)
    drm_b.add(impact(4.0), tl['outro_hit'], 0.7)
    str_b.add(strings([48, 55, 60, 64, 67], dur - tl['outro_hit'] + 1, 1800, 0.5), tl['outro_hit'], 1.0)
    piano_b.add(piano(72, 6.0, 0.8), tl['outro_hit'], 0.6); piano_b.add(piano(48, 6.0, 0.9), tl['outro_hit'], 0.6)

    def rev(st, wet, s):
        o = st.copy()
        for c in (0, 1): o[c] += fftconvolve(st[c], ir(3.2, s + c))[:st.shape[1]] * wet
        return o
    mix = rev(piano_b.st(), 0.45, 3) * 1.0 + rev(str_b.st(), 0.5, 7) * 0.9 + rev(drm_b.st(), 0.2, 11) * 0.9 + rev(fx_b.st(), 0.35, 13) * 0.8
    mix = hp(mix, 28)
    mix = soft(mix / (np.max(np.abs(mix)) + 1e-9) * 1.4, 1.2)
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89          # true headroom
    n = int(dur * SR); mix = mix[:, :n]
    f = int(1.5 * SR); mix[:, -f:] *= np.linspace(1, 0, f) ** 2
    return mix


if __name__ == '__main__':
    from scipy.io import wavfile
    tl = json.load(open(sys.argv[1]))
    wavfile.write(sys.argv[2], SR, (np.clip(build(tl).T, -1, 1) * 32767).astype(np.int16))
    print('wrote', sys.argv[2])
