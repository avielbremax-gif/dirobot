"""
Cinematic orchestral score WITH a melody (no piano): string ensemble, horn/brass theme, choir "ah", low-string ostinato,
taiko/timpani, cymbal swells, riser -> silence -> drop. Made to sit under a voiceover (mid-range kept clear).

Uses the same timeline keys as audio/music.py (hook_hits, sections.tension_*/groove_start/build_*, match_cuts, drop, drop_hits,
outro_hit) plus optional "transpose" and "seed" so every video gets its own key and texture.
Usage: python3 -I audio/music_orch.py <timeline.json> <out.wav>
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve, sawtooth

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import music as M  # helpers: Bus, lp/hp/bp, t_arr, env_exp, soft, taiko, sub_boom, impact, riser, whoosh, snare, reverb_ir  # noqa: E402

SR = M.SR


def hz(n): return M.note(n)


def strings(notes, dur, cutoff=2600, att=0.35, rel=0.6, rng=None):
    """Ensemble: 5 detuned saws per note, slow bow attack, gentle vibrato."""
    t = M.t_arr(dur)
    x = np.zeros_like(t)
    for n in notes:
        for d in (-0.09, -0.04, 0.0, 0.05, 0.1):
            vib = 1 + 0.0035 * np.sin(2 * np.pi * (5.2 + d * 8) * t + rng.uniform(0, 6.28)) * np.clip(t / 0.6, 0, 1)
            ph = 2 * np.pi * np.cumsum(hz(n + d) * vib) / SR + rng.uniform(0, 6.28)
            x += sawtooth(ph)
    x /= (5 * max(1, len(notes)) ** 0.7)
    e = np.clip(t / att, 0, 1) ** 1.5 * np.clip((dur - t) / rel, 0, 1)
    return M.lp(M.hp(x, 120), cutoff, 3) * e


def brass(n, dur, rng=None, bright=2400):
    """French-horn-like theme voice: filter opens on the attack, slight breath."""
    t = M.t_arr(dur)
    x = sum(sawtooth(2 * np.pi * np.cumsum(np.full_like(t, hz(n + d))) / SR + rng.uniform(0, 6.28)) for d in (-0.06, 0.0, 0.07)) / 3
    x += 0.5 * sawtooth(2 * np.pi * np.cumsum(np.full_like(t, hz(n - 12))) / SR) * 0.4
    cut = 350 + bright * (1 - np.exp(-t / 0.12)) * (0.75 + 0.25 * np.exp(-t / 0.8))
    # time-varying filter approximated by crossfading a dark and a bright copy
    dark, light = M.lp(x, 450, 2), M.lp(x, bright, 2)
    w = np.clip((cut - 350) / bright, 0, 1)
    y = dark * (1 - w) + light * w
    y += M.bp(rng.standard_normal(len(t)), 900, 3000) * 0.03 * np.exp(-t / 0.08)
    e = np.clip(t / 0.06, 0, 1) * np.clip((dur - t) / 0.18, 0, 1)
    return M.soft(y * e * 1.4, 1.5)


def choir(notes, dur, rng=None):
    """'Ah' pad: saws through vowel formants."""
    t = M.t_arr(dur)
    x = np.zeros_like(t)
    for n in notes:
        for d in (-0.08, 0.0, 0.08):
            vib = 1 + 0.004 * np.sin(2 * np.pi * 4.8 * t + rng.uniform(0, 6.28))
            x += sawtooth(2 * np.pi * np.cumsum(hz(n + d) * vib) / SR + rng.uniform(0, 6.28))
    y = M.bp(x, 600, 850) * 1.0 + M.bp(x, 1050, 1350) * 0.55 + M.bp(x, 2400, 2800) * 0.25
    e = np.clip(t / 0.9, 0, 1) * np.clip((dur - t) / 1.0, 0, 1)
    return y * e / (3 * len(notes)) * 2.2


def spiccato(n, dur=0.16, rng=None):
    t = M.t_arr(dur)
    x = sum(sawtooth(2 * np.pi * hz(n + d) * t + rng.uniform(0, 6.28)) for d in (-0.06, 0.06)) / 2
    return M.lp(x, 1700, 2) * np.clip(t / 0.006, 0, 1) * np.exp(-t / 0.07)


def timpani(n, dur=1.6, rng=None):
    t = M.t_arr(dur)
    f = hz(n) * (1 + 0.04 * np.exp(-t / 0.05))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    x = x * np.exp(-t / 0.55) + M.bp(rng.standard_normal(len(t)), 80, 600) * np.exp(-t / 0.04) * 0.5
    return M.soft(x * 0.9, 1.4)


def cymbal_swell(dur, rng=None):
    t = M.t_arr(dur)
    return M.hp(rng.standard_normal(len(t)), 5000) * (t / dur) ** 2.5 * 0.35


def build(tl, rng):
    B = tl['beat']; BAR = 4 * B; dur = tl['duration']; S = tl['sections']
    st, br, ch, perc, fx, low = (M.Bus(dur) for _ in range(6))
    # E minor (before transpose): i - VI - III - VII  |  i - VI - iv - V
    prog = [(40, 'm'), (36, 'M'), (43, 'M'), (38, 'M'), (40, 'm'), (36, 'M'), (45, 'm'), (47, 'M')]
    tri = lambda r, q: [r, r + (3 if q == 'm' else 4), r + 7]
    nbar = int(np.ceil(dur / BAR))
    chords = [prog[i % len(prog)] for i in range(nbar)]

    # ---- hook: low choir + timpani + boom on the two hits
    ch.add(choir([52, 59, 64], S['tension_start'] + 0.8, rng), 0.0, 0.9)
    low.add(strings([28, 40], S['tension_start'] + 0.6, 600, 0.8, 0.8, rng), 0.0, 1.0)
    for h in tl['hook_hits']:
        perc.add(timpani(40, 2.0, rng), h, 1.0); perc.add(M.sub_boom(2.0, 90, 32), h, 0.8)
        br.add(brass(52, 1.4, rng, 1500), h, 0.5); br.add(brass(59, 1.4, rng, 1500), h, 0.35, 0.3)
    fx.add(M.whoosh(0.8), S['tension_start'] - 0.6, 0.6)

    # ---- tension: string pad + quiet 8th ostinato
    for b in range(nbar):
        bt = b * BAR
        if bt < S['tension_start'] - 0.01 or bt >= S['build_start'] - 0.01: continue
        r, q = chords[b]
        lvl = 0.55 if bt < S['groove_start'] else 0.8
        st.add(strings([n + 24 for n in tri(r, q)], BAR + 0.5, 2200 if bt < S['groove_start'] else 3000, 0.3, 0.5, rng), bt, 0.55 * lvl + 0.15)
        low.add(strings([r, r + 12], BAR + 0.3, 700, 0.15, 0.3, rng), bt, 0.8)
        for k in range(8):
            n = r + 12 + (0, 7, 12, 7)[k % 4]
            st.add(spiccato(n, 0.16, rng), bt + k * B / 2, 0.35 * lvl, -0.3 if k % 2 else 0.3)
        if bt >= S['groove_start']:
            for k, g in ((0, 1.0), (1.5, 0.55), (2, 0.8), (3, 0.6), (3.5, 0.45)):
                perc.add(M.taiko(62, 0.9, 0.9), bt + k * B, 0.42 * g)
    # ---- the theme (horns + violins an octave up), under the voice so kept in a tight register
    theme = [(0, 64, 1), (1, 67, 1), (2, 71, 1.5), (3.5, 69, 0.5), (4, 67, 2), (6, 66, 1), (7, 64, 1),
             (8, 64, 1), (9, 67, 1), (10, 71, 1), (11, 74, 1), (12, 72, 2), (14, 71, 1), (15, 69, 1)]
    for rep, t0 in enumerate((S['groove_start'], S['groove_start'] + 16 * B)):
        for beat, n, ln in theme:
            at = t0 + beat * B
            if at >= S['build_start'] - 0.05: break
            br.add(brass(n - 12, ln * B + 0.15, rng), at, 0.32 + 0.1 * rep, 0.15)
            st.add(strings([n + 12], ln * B + 0.2, 3800, 0.08, 0.2, rng), at, 0.16 + 0.06 * rep, -0.2)
    for m in tl['match_cuts']:
        perc.add(timpani(40, 1.4, rng), m, 0.6); fx.add(M.whoosh(0.6), m - 0.45, 0.45)

    # ---- build: riser, timpani roll, choir rising, then one beat of silence
    bs, drop = S['build_start'], tl['drop']
    fx.add(M.riser(drop - bs - B * 0.5), bs, 0.6); fx.add(cymbal_swell(drop - bs - B, rng), bs, 0.9)
    ch.add(choir([64, 71, 76], drop - bs - B * 0.6, rng), bs, 1.0)
    st.add(strings([52, 59, 64, 71], drop - bs - B * 0.6, 4200, 0.6, 0.2, rng), bs, 0.6)
    tr = bs
    while tr < drop - B:
        p = (tr - bs) / (drop - B - bs)
        perc.add(timpani(40, 0.5, rng), tr, 0.25 + 0.5 * p)
        tr += B / 2 if p < 0.5 else B / 4

    # ---- drop: full orchestra, the theme in its major lift (VI - VII - i), huge hits
    for i, h in enumerate(tl['drop_hits']):
        perc.add(M.impact(3.0), h, 1.0 if i == 0 else 0.7); perc.add(timpani(40, 2.0, rng), h, 1.0)
    lift = [(36, 'M'), (38, 'M'), (40, 'm'), (40, 'm')]
    for i, (r, q) in enumerate(lift):
        at = drop + i * BAR / 2 * 2 if i < 2 else drop + 2 * BAR
        L = BAR if i < 3 else tl['outro_hit'] - drop - 2 * BAR + 0.4
        if i == 3: continue
        st.add(strings([n + 24 for n in tri(r, q)] + [r + 36], (BAR if i < 2 else tl['outro_hit'] - at) + 0.5, 5000, 0.05, 0.4, rng), at, 0.75)
        ch.add(choir([n + 24 for n in tri(r, q)], (BAR if i < 2 else tl['outro_hit'] - at) + 0.5, rng), at, 0.9)
        low.add(strings([r, r + 12], (BAR if i < 2 else tl['outro_hit'] - at) + 0.4, 900, 0.03, 0.3, rng), at, 1.0)
    for beat, n, ln in [(0, 71, 1), (1, 72, 1), (2, 74, 2), (4, 74, 1), (5, 76, 1), (6, 79, 2)]:
        br.add(brass(n - 12, ln * B + 0.2, rng, 3200), drop + beat * B, 0.6, 0.1)
        st.add(strings([n + 12], ln * B + 0.3, 5200, 0.04, 0.2, rng), drop + beat * B, 0.3, -0.1)
    t = drop
    while t < tl['outro_hit'] - 0.01:
        for k, g in ((0, 1.0), (1, 0.55), (1.5, 0.5), (2, 0.85), (3, 0.6), (3.5, 0.55)):
            if t + k * B < tl['outro_hit']: perc.add(M.taiko(58, 1.0, 1.1), t + k * B, 0.55 * g)
        t += BAR

    # ---- outro: resolve to E major, choir + horns, long tail
    oh = tl['outro_hit']; tail = dur - oh
    perc.add(M.impact(4.5), oh, 0.9); fx.add(M.whoosh(1.0), oh - 0.7, 0.7)
    st.add(strings([52, 56, 59, 64, 68], tail + 0.2, 3200, 0.05, 1.6, rng), oh, 0.8)
    ch.add(choir([64, 68, 71], tail, rng), oh, 1.0)
    br.add(brass(52, tail * 0.8, rng, 1800), oh, 0.55); br.add(brass(56, tail * 0.8, rng, 1800), oh + B, 0.4, 0.3)
    low.add(strings([28, 40], tail + 0.2, 500, 0.05, 1.4, rng), oh, 1.0)

    def rev(stereo, wet, seed, secs=3.2):
        out = stereo.copy()
        for c in (0, 1):
            out[c] += fftconvolve(stereo[c], M.reverb_ir(secs, seed + c))[:stereo.shape[1]] * wet
        return out
    mix = rev(st.stereo(), 0.45, 40) * 0.9 + rev(br.stereo(), 0.4, 50) * 0.85 + rev(ch.stereo(), 0.55, 60) * 0.7 + \
        rev(perc.stereo(), 0.25, 70, 2.4) * 1.0 + rev(fx.stereo(), 0.35, 80) * 0.7 + low.stereo() * 0.75
    mix = M.hp(mix, 28)
    mix = M.soft(mix / np.max(np.abs(mix)) * 1.5, 1.2) * 0.93
    n = int(dur * SR); mix = mix[:, :n]
    fade = int(1.5 * SR); mix[:, -fade:] *= np.linspace(1, 0, fade) ** 2
    return mix


if __name__ == '__main__':
    tl = json.load(open(sys.argv[1]))
    M.TR = int(tl.get('transpose', 0))
    seed = int(tl.get('seed', 11))
    M.rng = np.random.default_rng(seed)
    M.write_wav(sys.argv[2], build(tl, np.random.default_rng(seed + 1)))
    print('wrote', sys.argv[2])
