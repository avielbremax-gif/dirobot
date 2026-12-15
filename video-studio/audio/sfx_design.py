"""
Sound design instead of music (no melody, no notes): architectural / drafting soundscape synced to the picture.
- room tone: soft air + very low warm drone that breathes (no pitch movement)
- pencil: graphite scratch on paper while lines are drawn (timeline "sfx.draws": [[t0, t1, level], ...])
- clicks: ruler / pen clicks ("sfx.clicks": [t, ...])
- whooshes: transitions ("sfx.whooshes": [t, ...])  — the whoosh peaks at t
- hits: deep soft impacts ("sfx.hits": [[t, strength], ...])
- pulse: optional low heartbeat every N beats for energy ("sfx.pulse": [t0, t1, beats_between])
Usage: python3 -I audio/sfx_design.py <timeline.json> <out.wav> [seed]
"""
import json
import sys

import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
rng = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 5)


def ta(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, min(b, SR / 2 - 100)], 'band', fs=SR, output='sos'), x)


def pencil(d, level=1.0):
    t = ta(d); n = rng.standard_normal(len(t))
    grain = np.abs(lp(rng.standard_normal(len(t)), 35)) * 6 + 0.3            # irregular pressure / paper tooth
    strokes = 0.6 + 0.4 * np.sin(2 * np.pi * (2.2 + rng.uniform(-0.5, 0.5)) * t) ** 2
    x = (bp(n, 2500, 9000) * 0.7 + bp(n, 900, 2500) * 0.3) * grain * strokes
    env = np.clip(t / 0.03, 0, 1) * np.clip((d - t) / 0.05, 0, 1)
    return x * env * 0.05 * level


def click(strength=1.0):
    t = ta(0.08)
    x = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.004) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.012) * 0.4
    return x * 0.35 * strength


def whoosh(d=0.9):
    t = ta(d); p = t / d
    x = bp(rng.standard_normal(len(t)), 250, 5000) * np.sin(np.pi * p) ** 3
    # moving band = Doppler-ish sweep
    x = 0.6 * x + 0.4 * bp(rng.standard_normal(len(t)), 600 + 3000 * p.mean(), 7000) * np.sin(np.pi * p) ** 4
    return x * 0.35


def hit(strength=1.0, d=2.6):
    t = ta(d); f = 30 + 70 * np.exp(-t / 0.06)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.7)
    body = lp(rng.standard_normal(len(t)), 400) * np.exp(-t / 0.12) * 0.5
    air = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.35) * 0.08
    return np.tanh((sub + body + air) * 1.2) * 0.8 * strength


def heartbeat():
    t = ta(0.5); f = 38 + 30 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12) * 0.45


def room(d):
    t = ta(d)
    air = lp(hp(rng.standard_normal(len(t)), 150), 2500) * 0.012
    breathe = 0.75 + 0.25 * np.sin(2 * np.pi * t / 7.0)
    drone = (np.sin(2 * np.pi * 55 * t) * 0.6 + np.sin(2 * np.pi * 110 * t + 0.4) * 0.25) * 0.03 * breathe
    return air + lp(drone, 300)


def ir(sec=1.8):
    t = ta(sec); x = lp(rng.standard_normal(len(t)) * np.exp(-t / (sec / 6)), 6000); x[0] = 0
    return x / np.sqrt(np.sum(x ** 2))


def build(tl):
    dur = tl['duration']; fx = tl['sfx']; B = tl['beat']
    n = int(dur * SR) + SR * 3
    L = np.zeros(n); R = np.zeros(n)
    def add(x, at, g=1.0, pan=0.0):
        i = int(at * SR); m = min(len(x), n - i)
        if m <= 0 or i < 0: return
        L[i:i + m] += x[:m] * g * np.cos((pan + 1) * np.pi / 4); R[i:i + m] += x[:m] * g * np.sin((pan + 1) * np.pi / 4)
    add(room(dur + 1), 0, 1.0)
    for a, b, *lv in fx.get('draws', []): add(pencil(b - a, lv[0] if lv else 1.0), a, 1.0, pan=rng.uniform(-0.3, 0.3))
    for c in fx.get('clicks', []): add(click(), c, 1.0, pan=rng.uniform(-0.4, 0.4))
    for w in fx.get('whooshes', []): add(whoosh(0.9), w - 0.45, 1.0, pan=0.0)
    for h, s in fx.get('hits', []): add(hit(s), h, 1.0)
    if 'pulse' in fx:
        a, b, k = fx['pulse']; t = a
        while t < b: add(heartbeat(), t, 1.0); t += B * k
    st = np.stack([L, R])
    for c in (0, 1): st[c] += fftconvolve(st[c], ir())[:n] * 0.18
    st = hp(st, 25)
    st = st / (np.max(np.abs(st)) + 1e-9) * 0.89
    m = int(dur * SR); st = st[:, :m]
    f = int(1.2 * SR); st[:, -f:] *= np.linspace(1, 0, f) ** 2
    return st


if __name__ == '__main__':
    from scipy.io import wavfile
    tl = json.load(open(sys.argv[1]))
    wavfile.write(sys.argv[2], SR, (np.clip(build(tl).T, -1, 1) * 32767).astype(np.int16))
    print('wrote', sys.argv[2])
