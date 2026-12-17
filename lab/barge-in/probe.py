#!/usr/bin/env python3
"""Offline residual-energy test. Takes prerecorded WAV files; no audio devices or app connections."""
import argparse
import json
from pathlib import Path
import sys

import numpy as np

# Reuse the bounded mono PCM reader from the file-only wake lab.
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'wake-word'))
from benchmark import RATE, pcm


def shift(x, delay):
    if delay < 0:
        raise ValueError('delay must be non-negative')
    return np.pad(x, (delay, 0))[:x.size]


def reference_fit(reference, mixed, training, max_delay):
    length = training - max_delay
    if length < RATE // 5 or mixed.size != reference.size or training > reference.size:
        raise ValueError('not enough reference and calibration audio')
    anchor = reference[:length]
    scale = np.linalg.norm(anchor)
    if scale < 1e-6:
        raise ValueError('calibration does not contain audible playback')
    scores = np.correlate(mixed[:training], anchor, mode='valid')
    squares = np.r_[0, np.cumsum(mixed[:training] ** 2)]
    observed_norm = np.sqrt(np.maximum(1e-12, squares[length:] - squares[:max_delay + 1]))
    delay = int(np.argmax(scores / (scale * observed_norm)))
    gain = float(scores[delay] / (scale ** 2))
    return delay, gain


def residual_hit(residual, start, threshold=.041, window=320, streak=4):
    count = 0
    for offset in range(start, residual.size - window + 1, window):
        rms = float(np.sqrt(np.mean(residual[offset:offset + window] ** 2)))
        count = count + 1 if rms >= threshold else 0
        if count >= streak:
            return round((offset + window) * 1000 / RATE)
    return None


def read_samples(path):
    return np.frombuffer(pcm(path), dtype='<i2').astype(np.float64) / 32768


def normalized(data):
    peak = float(np.max(np.abs(data)))
    if peak < 1e-6:
        raise ValueError('fixture should contain audible speech')
    return data / peak


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--playback', required=True, type=Path)
    ap.add_argument('--speaker', required=True, type=Path)
    args = ap.parse_args()
    if args.playback.samefile(args.speaker):
        ap.error('use different speech clips for playback and the simulated speaker')
    duration, calibration, speaker_start = 5 * RATE, 3 * RATE // 2, 2 * RATE
    reference, speaker = (normalized(read_samples(p)) for p in (args.playback,args.speaker))
    reference = np.pad(reference[:duration], (0, max(0, duration-reference.size)))
    speaker = speaker[np.flatnonzero(np.abs(speaker) >= .04)[0]:]
    speaker = np.pad(speaker[:duration], (0, max(0, duration-speaker.size)))
    speaker = shift(speaker, speaker_start)
    clean_echo = .58 * shift(reference, int(.065 * RATE))
    changed_echo = clean_echo.copy()
    changed_echo[calibration:] += .38 * shift(reference, int(.125 * RATE))[calibration:]
    noise = np.random.default_rng(802).normal(0, .006, duration)
    cases = [
        ('stable playback only', False, clean_echo),
        ('stable playback with room noise', False, clean_echo + noise),
        ('changed playback path', False, changed_echo + noise),
        ('speaker overlaps stable playback', True, clean_echo + .55 * speaker + noise),
        ('quiet speaker overlaps stable playback', True, clean_echo + .095 * speaker + noise),
        ('speaker overlaps a changed path', True, changed_echo + .55 * speaker + noise),
    ]
    rows = []
    for name, expected, mix in cases:
        mix = np.clip(mix, -1, 1)
        delay, gain = reference_fit(reference, mix, calibration, int(.15 * RATE))
        residual = mix - gain * shift(reference, delay)
        hit = residual_hit(residual, calibration)
        rows.append(dict(case=name, expected=expected, hitMs=hit,
                         early=hit is not None and hit < 2000,
                         referenceDelayMs=round(delay * 1000 / RATE),
                         referenceGain=round(gain, 3)))
    print(json.dumps({'clipMs':5000,'speakerStartsMs':2000,'rows':rows},indent=2))


if __name__=='__main__':
    main()
