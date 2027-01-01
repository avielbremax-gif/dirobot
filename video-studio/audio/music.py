"""
ABH promo — dramatic trailer score, synthesized from scratch (no samples, no licensing issues).
100 BPM, D minor. Every hit is placed on the same beat grid the video uses (timeline.json).

Usage: python3 -I audio/music.py <timeline.json> <out.wav>
"""
import json
import sys

import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, sawtooth

SR = 48000
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- helpers
def t_arr(dur):
    return np.arange(int(dur * SR)) / SR


def env_exp(dur, decay, attack=0.002):
    t = t_arr(dur)
    a = np.clip(t / attack, 0, 1) if attack > 0 else np.ones_like(t)
    return a * np.exp(-t / decay)


def lp(x, f, order=2):
    return sosfilt(butter(order, min(f, SR / 2 - 100), 'low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, min(hi, SR / 2 - 100)], 'band', fs=SR, output='sos'), x)


TR = 0  # per-video key shift in semitones (timeline 'transpose'); music must differ every video


def note(n):  # midi -> Hz
    return 440.0 * 2 ** ((n + TR - 69) / 12)


def soft(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


class Bus:
    def __init__(self, dur):
        self.L = np.zeros(int(dur * SR) + SR)
        self.R = np.zeros_like(self.L)

    def add(self, x, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i < 0:
            x = x[-i:]
            i = 0
        n = min(len(x), len(self.L) - i)
        if n <= 0:
            return
        gl = gain * np.cos((pan + 1) * np.pi / 4)
        gr = gain * np.sin((pan + 1) * np.pi / 4)
        self.L[i:i + n] += x[:n] * gl
        self.R[i:i + n] += x[:n] * gr

    def stereo(self):
        return np.stack([self.L, self.R])


# ---------------------------------------------------------------- instruments
def sub_boom(dur=2.2, f0=90, f1=32):
    t = t_arr(dur)
    f = f1 + (f0 - f1) * np.exp(-t / 0.12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * env_exp(dur, 0.9, 0.001)
    return soft(x * 1.6, 1.4)


def taiko(f0=62, dur=1.2, bright=1.0):
    t = t_arr(dur)
    f = f0 * (1 + 0.9 * np.exp(-t / 0.025))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(dur, 0.32)
    skin = bp(rng.standard_normal(len(t)), 200, 2500) * env_exp(dur, 0.03) * 0.5 * bright
    thump = np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR) * env_exp(dur, 0.18) * 0.6
    return soft(body + skin + thump, 1.8)


def tom(f0=110, dur=0.6):
    t = t_arr(dur)
    f = f0 * (1 + 0.5 * np.exp(-t / 0.02))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(dur, 0.16) + \
        bp(rng.standard_normal(len(t)), 300, 3000) * env_exp(dur, 0.02) * 0.3


def snare(dur=0.5):
    t = t_arr(dur)
    n = bp(rng.standard_normal(len(t)), 900, 7000) * env_exp(dur, 0.11)
    tone = np.sin(2 * np.pi * 190 * t) * env_exp(dur, 0.06)
    clap = sum(bp(rng.standard_normal(len(t)), 1000, 4000) * env_exp(dur, 0.012) *
               (t >= d) for d in (0.0, 0.011, 0.022))
    return soft(n * 0.9 + tone * 0.6 + clap * 0.5, 1.5)


def tick(dur=0.08):
    return hp(rng.standard_normal(int(dur * SR)), 6000) * env_exp(dur, 0.012)


def metal(dur=0.25):
    t = t_arr(dur)
    x = sum(np.sin(2 * np.pi * f * t) for f in (3200, 4570, 5930, 7400))
    return hp(x + rng.standard_normal(len(t)) * 0.8, 5000) * env_exp(dur, 0.05) * 0.25


def braam(root=38, dur=3.0, bright=1600):
    """Huge low brass-like 'BRAAM'."""
    t = t_arr(dur)
    x = np.zeros_like(t)
    for n, g in ((root - 12, 1.0), (root, 0.9), (root + 7, 0.6), (root + 12, 0.45), (root + 15, 0.25)):
        for d in (-0.12, 0.0, 0.13):
            x += g * sawtooth(2 * np.pi * note(n + d) * t + rng.uniform(0, 6.28))
    e = np.clip(t / 0.04, 0, 1) * (0.35 + 0.65 * np.exp(-t / 0.9)) * np.clip((dur - t) / 0.6, 0, 1)
    bright_part = lp(x, bright, 4)
    dark_part = lp(x, 380, 4)
    mix = np.exp(-t / 0.5)
    y = (bright_part * mix + dark_part * (1 - mix)) * e
    return soft(y * 0.35, 2.2)


def pluck(n, dur=0.24, cutoff=1400):
    t = t_arr(dur)
    x = sawtooth(2 * np.pi * note(n) * t) + 0.5 * sawtooth(2 * np.pi * note(n) * 1.004 * t)
    return lp(x, cutoff, 2) * env_exp(dur, 0.09, 0.003)


def pad(notes, dur, cutoff=900):
    t = t_arr(dur)
    x = np.zeros_like(t)
    for n in notes:
        for d in (-0.08, 0.08):
            x += sawtooth(2 * np.pi * note(n + d) * t + rng.uniform(0, 6.28))
    e = np.clip(t / 0.8, 0, 1) * np.clip((dur - t) / 0.5, 0, 1)
    return lp(x, cutoff, 2) * e * 0.12


def sub_bass(n, dur):
    t = t_arr(dur)
    x = np.sin(2 * np.pi * note(n) * t) + 0.25 * np.sin(4 * np.pi * note(n) * t)
    return soft(x * np.clip(t / 0.01, 0, 1) * np.clip((dur - t) / 0.05, 0, 1), 1.3)


def riser(dur):
    t = t_arr(dur)
    p = t / dur
    noise = rng.standard_normal(len(t))
    # sweep band by crossfading slices
    out = np.zeros_like(t)
    bands = [(200, 800), (600, 2000), (1500, 5000), (3500, 12000)]
    for k, (lo, hi) in enumerate(bands):
        w = np.clip(1 - abs(p * (len(bands) - 1) - k), 0, 1)
        out += bp(noise, lo, hi) * w
    f = 110 * 2 ** (p * 4.0)
    tone = sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.15
    return (out * 0.5 + lp(tone, 4000)) * p ** 2.2


def reverse_swell(dur):
    t = t_arr(dur)
    x = hp(rng.standard_normal(len(t)), 2500) * (t / dur) ** 3
    return x * 0.6


def whoosh(dur=0.7):
    t = t_arr(dur)
    p = t / dur
    x = bp(rng.standard_normal(len(t)), 400, 6000) * np.sin(np.pi * p) ** 2
    return x * 0.5


def impact(dur=4.0):
    out = sub_boom(dur, 120, 28) * 1.1 + \
        hp(rng.standard_normal(int(dur * SR)), 3000) * env_exp(dur, 0.6) * 0.18
    tk = taiko(48, min(dur, 1.6)) * 0.9
    out[:len(tk)] += tk
    return out


def reverb_ir(seconds=2.8, seed=1):
    r = np.random.default_rng(seed)
    t = t_arr(seconds)
    ir = r.standard_normal(len(t)) * np.exp(-t / (seconds / 6.5))
    ir = lp(ir, 6000)
    ir[0] = 0
    return ir / np.sqrt(np.sum(ir ** 2))


# ---------------------------------------------------------------- score
def build(tl):
    B = tl['beat']          # seconds per beat
    BAR = 4 * B
    dur = tl['duration']
    drums, music, fx, bass = Bus(dur), Bus(dur), Bus(dur), Bus(dur)
    duck = np.ones(int(dur * SR) + SR)

    def kick_duck(at, depth=0.6, rel=0.25):
        i = int(at * SR)
        n = int(rel * SR)
        e = 1 - depth * np.exp(-np.arange(n) / (n / 4))
        j = min(n, len(duck) - i)
        duck[i:i + j] = np.minimum(duck[i:i + j], e[:j])

    # chord roots per bar (D minor epic progression)
    prog = [38, 38, 38, 38, 38, 34, 31, 33, 38, 34, 31, 33, 38, 33, 38, 34, 31, 38, 38]
    S = tl['sections']

    # --- HOOK: two BRAAMs on the questions
    for h in tl['hook_hits']:
        drums.add(sub_boom(), h, 0.9)
        drums.add(taiko(55, 1.4), h, 0.8)
        music.add(braam(38, 2.3), h, 0.75)
        kick_duck(h)
    # clock ticks across intro + tension
    for k in range(int(S['tension_end'] / (B / 2))):
        at = k * B / 2
        if at not in tl['hook_hits']:
            fx.add(tick(), at, 0.18 if k % 2 else 0.28, pan=0.3 if k % 2 else -0.3)
    # tension ostinato (low, filtered) bars 2-3
    t0 = S['tension_start']
    for k in range(int((S['tension_end'] - t0) / (B / 4))):
        n = 38 + (12 if k % 8 == 6 else 0)
        music.add(pluck(n, 0.2, 700 + 60 * k), t0 + k * B / 4, 0.22)
    music.add(pad([50, 53, 57], S['tension_end'] - t0 + 0.6, 700), t0, 0.9)
    fx.add(reverse_swell(1.2), S['tension_end'] - 1.2, 0.7)

    # --- MAIN GROOVE (bars from groove_start to build_end)
    gs, ge = S['groove_start'], S['build_end']
    nbars = int(round((ge - gs) / BAR))
    for b in range(nbars):
        bt = gs + b * BAR
        root = prog[(b + 4) % len(prog)]
        big = b >= nbars // 2  # second half heavier
        # taiko pattern: 1, (1-and), 3, 4-and
        for off, f, g in ((0, 58, 1.0), (1.5 * B, 70, 0.55), (2 * B, 58, 0.9), (3.5 * B, 80, 0.5)):
            if bt + off >= tl['drop'] - B:  # one beat of near-silence before the drop
                continue
            drums.add(taiko(f, 1.0), bt + off, g * 0.75, pan=0.0)
            if g > 0.8:
                kick_duck(bt + off, 0.5)
        if big:
            for off in (B, 3 * B):
                if bt + off < tl['drop'] - B:
                    drums.add(snare(), bt + off, 0.42, pan=0.05)
            for k in range(8):
                if bt + k * B / 2 >= tl['drop'] - B:
                    continue
                drums.add(metal(), bt + k * B / 2, 0.5, pan=-0.4 if k % 2 else 0.4)
        # toms fill at end of each 2 bars
        if b % 2 == 1 and bt + 3 * B < tl['drop'] - B:
            for k, f in enumerate((180, 150, 120, 95)):
                drums.add(tom(f), bt + 3 * B + k * B / 4, 0.4, pan=-0.5 + k * 0.33)
        # ostinato 16ths
        pat = [0, 0, 12, 0, 7, 0, 12, 10] * 2
        for k in range(16):
            if bt + k * B / 4 >= tl['drop'] - B:
                continue
            music.add(pluck(root + 12 + pat[k], 0.22, 1700 if big else 1200),
                      bt + k * B / 4, 0.2, pan=-0.25 if k % 2 else 0.25)
        bass.add(sub_bass(root - 12, min(BAR, max(0.0, tl['drop'] - B - bt))), bt, 0.5)
        music.add(pad([root + 12, root + 15, root + 19], BAR + 0.4, 1100 if big else 800), bt, 0.8)
        if big and b % 2 == 0:
            music.add(braam(root, 1.6, 1200), bt, 0.38)

    # match-cut whooshes + hits
    for m in tl['match_cuts']:
        fx.add(whoosh(0.8), m - 0.55, 0.9)
        drums.add(sub_boom(1.4, 110, 40), m, 0.6)
        drums.add(taiko(50, 1.2), m, 0.6)
    # build: riser + accelerating snare roll, then a beat of silence before the drop
    drop = tl['drop']
    music.add(riser(S['build_end'] - S['build_start'] - B * 0.5), S['build_start'], 0.55)
    roll_t = S['build_start']
    step = B / 2
    while roll_t < drop - B:
        drums.add(snare(0.3), roll_t, 0.12 + 0.35 * (roll_t - S['build_start']) / (drop - S['build_start']))
        roll_t += step
        step = max(B / 8, step * 0.9)
    fx.add(reverse_swell(1.0), drop - 1.0, 0.9)

    # --- DROP: three slogans, each a massive hit
    for i, h in enumerate(tl['drop_hits']):
        drums.add(impact(3.0), h, 1.0 if i == 0 else 0.8)
        music.add(braam(38 if i != 1 else 34, 2.2, 2200), h, 0.85)
        kick_duck(h, 0.8, 0.5)
    # post-drop driving groove until outro
    pd0 = tl['drop_hits'][-1] + B * 2
    t = pd0
    while t < tl['outro_hit'] - 0.01:
        k = int(round((t - pd0) / (B / 2)))
        drums.add(taiko(58 if k % 2 == 0 else 74, 0.9), t, 0.6 if k % 2 == 0 else 0.35)
        if k % 4 == 2:
            drums.add(snare(), t, 0.45)
        drums.add(metal(), t, 0.4, pan=0.4 if k % 2 else -0.4)
        root = 38 if (k // 8) % 2 == 0 else 34
        for j in range(2):
            music.add(pluck(root + 24 + (0 if j == 0 else 12), 0.2, 2400), t + j * B / 4, 0.17, pan=0.3 * (-1) ** j)
        bass.add(sub_bass(root - 12, B / 2), t, 0.45)
        t += B / 2
    music.add(pad([50, 53, 57, 62], tl['outro_hit'] - pd0 + 0.3, 1600), pd0, 1.0)
    # logo hit + final
    drums.add(impact(5.0), tl['outro_hit'], 1.0)
    music.add(braam(38, 4.5, 1800), tl['outro_hit'], 0.9)
    music.add(pad([50, 57, 62, 65], dur - tl['outro_hit'], 1200), tl['outro_hit'], 1.2)
    fx.add(whoosh(1.0), tl['outro_hit'] - 0.7, 0.8)

    # ---------------------------------------------------- mix
    def rev(stereo, wet, seed):
        out = stereo.copy()
        for ch in (0, 1):
            ir = reverb_ir(2.8, seed + ch)
            out[ch] += fftconvolve(stereo[ch], ir)[:stereo.shape[1]] * wet
        return out

    d = rev(drums.stereo(), 0.22, 10)
    m = rev(music.stereo(), 0.35, 20) * duck
    f = rev(fx.stereo(), 0.3, 30)
    bs = bass.stereo() * duck
    mix = d * 1.0 + m * 0.9 + f * 0.8 + bs * 0.9
    mix = hp(mix, 24)
    # glue + limiter
    peak = np.max(np.abs(mix))
    mix = soft(mix / peak * 1.6, 1.25) * 0.93
    n = int(dur * SR)
    mix = mix[:, :n]
    fade = int(1.2 * SR)
    mix[:, -fade:] *= np.linspace(1, 0, fade) ** 2
    return mix


def write_wav(path, stereo):
    from scipy.io import wavfile
    data = (np.clip(stereo.T, -1, 1) * 32767).astype(np.int16)
    wavfile.write(path, SR, data)


if __name__ == '__main__':
    tl = json.load(open(sys.argv[1]))
    TR = int(tl.get('transpose', 0))
    rng = np.random.default_rng(int(tl.get('seed', 7)))
    write_wav(sys.argv[2], build(tl))
    print('wrote', sys.argv[2])
