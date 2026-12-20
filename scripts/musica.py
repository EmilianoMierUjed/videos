#!/usr/bin/env python3
"""Genera una cama musical ambiental original (sin derechos de terceros).

  python3 scripts/musica.py --seg 200 --out remotion/public/musica/cama-consulto.mp3

Pad cálido + bajo + arpegio suave sobre una progresión tranquila, con reverb.
Pensada para ir MUY bajita debajo de la voz (volumen ~0.07 en Remotion).
"""
from __future__ import annotations

import argparse
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
BPM = 80
BEAT = 60 / BPM
BAR = 4 * BEAT

# Progresión (MIDI): Dmaj9 – Bm9 – Gmaj7(#11) – Asus2, dos compases cada uno
PROG = [
    (38, [62, 66, 69, 73, 76]),
    (35, [62, 66, 69, 73, 74]),
    (31, [62, 66, 67, 71, 73]),
    (33, [61, 64, 69, 71, 76]),
]
BARS_PER_CHORD = 2


def hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def lowpass(x: np.ndarray, fc: float, order: int = 4) -> np.ndarray:
    return sosfilt(butter(order, fc, fs=SR, output="sos"), x)


def env(n: int, att: float, rel: float) -> np.ndarray:
    e = np.ones(n)
    a, r = int(att * SR), int(rel * SR)
    e[:a] = np.linspace(0, 1, a) ** 2
    e[-r:] *= np.linspace(1, 0, r) ** 2
    return e


def pad_note(f: float, dur: float, rng: np.random.Generator) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for det in (-0.12, 0.0, 0.11):  # tres osciladores desafinados = coro
        ff = f * 2 ** (det / 12)
        ph = rng.uniform(0, 2 * np.pi)
        for h in range(1, 9):  # diente de sierra suave
            out += np.sin(2 * np.pi * ff * h * t + ph * h) / (h ** 1.3)
    vib = 1 + 0.15 * np.sin(2 * np.pi * 0.17 * t + rng.uniform(0, 6))
    return out * vib


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--seg", type=float, default=200)
    ap.add_argument("--out", default="remotion/public/musica/cama-consulto.mp3")
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()
    rng = np.random.default_rng(a.seed)

    total = int(a.seg * SR)
    mix = np.zeros(total + SR * 8)
    chord_len = BARS_PER_CHORD * BAR
    t0, i = 0.0, 0
    while t0 < a.seg:
        root, notes = PROG[i % len(PROG)]
        s = int(t0 * SR)
        # pad (se encima 1.5 s con el siguiente acorde para que no haya cortes)
        dur = chord_len + 1.5
        n = int(dur * SR)
        pad = sum(pad_note(hz(m), dur, rng) for m in notes)
        pad = lowpass(pad, 1400) * env(n, 1.2, 1.6) * 0.022
        mix[s:s + n] += pad
        # bajo
        tb = np.arange(n) / SR
        bass = (np.sin(2 * np.pi * hz(root) * tb) + 0.25 * np.sin(4 * np.pi * hz(root) * tb))
        mix[s:s + n] += bass * env(n, 0.4, 1.4) * 0.10
        # arpegio de corcheas (entra después de la intro)
        if t0 >= 2 * chord_len:
            arp = [notes[0] + 12, notes[2] + 12, notes[1] + 12, notes[3] + 12,
                   notes[2] + 12, notes[4] + 12, notes[3] + 12, notes[1] + 12]
            for k in range(int(chord_len / (BEAT / 2))):
                if rng.random() < 0.18:  # silencios para que respire
                    continue
                m = arp[k % len(arp)]
                ln = int(1.2 * SR)
                tt = np.arange(ln) / SR
                pl = (np.sin(2 * np.pi * hz(m) * tt) + 0.3 * np.sin(4 * np.pi * hz(m) * tt)) * np.exp(-tt * 4.5)
                ps = s + int(k * BEAT / 2 * SR)
                vel = 0.030 + 0.012 * rng.random()
                mix[ps:ps + ln] += pl * vel
        t0 += chord_len
        i += 1

    mix = mix[:total]
    # reverb: respuesta al impulso de ruido con caída exponencial (estéreo)
    ir_len = int(3.2 * SR)
    ti = np.arange(ir_len) / SR
    out = []
    for _ in range(2):
        ir = rng.standard_normal(ir_len) * np.exp(-ti * 2.2)
        ir = lowpass(ir, 5000)
        ir /= np.abs(ir).sum() / 6
        wet = fftconvolve(mix, ir)[:total]
        out.append(0.62 * mix + 0.38 * wet)
    st = np.stack(out, axis=1)
    st = lowpass(st.T, 9000).T
    # fade in/out y normalización
    f_in, f_out = int(2.5 * SR), int(5 * SR)
    st[:f_in] *= np.linspace(0, 1, f_in)[:, None]
    st[-f_out:] *= np.linspace(1, 0, f_out)[:, None]
    st /= np.abs(st).max() / 0.85

    dest = Path(a.out)
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        with wave.open(tmp.name, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes((st * 32767).astype(np.int16).tobytes())
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name,
                        "-af", "loudnorm=I=-20:TP=-2", "-b:a", "160k", str(dest)], check=True)
    print(f"✔ {dest} ({a.seg:.0f} s)")


if __name__ == "__main__":
    main()
