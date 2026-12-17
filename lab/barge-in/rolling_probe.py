#!/usr/bin/env python3
"""Compare causal rolling and fixed echo estimates on synthetic WAV mixtures only."""
import argparse
import json
from pathlib import Path

import numpy as np

from probe import RATE, normalized, read_samples, reference_fit, residual_hit, shift

CALIBRATION = 3 * RATE // 2
START = 2 * RATE
DURATION = 5 * RATE
MAX_DELAY = 15 * RATE // 100


def rolling_residual(reference, mixture, *, window=RATE // 3, hop=RATE // 10,
                     max_delay=MAX_DELAY, taps=2):
    """Estimate taps only on the past window, assess the next block."""
    if reference.shape != mixture.shape or window <= 0 or hop <= 0 or taps < 1:
        raise ValueError('invalid window, hop, or input shape')
    if CALIBRATION < window + max_delay:
        raise ValueError('calibration must include a full lookback')
    residual = mixture.copy()
    for start in range(CALIBRATION, mixture.size, hop):
        stop = min(mixture.size, start + hop)
        lagged = reference[start - window - max_delay:start]
        energies = np.r_[0, np.cumsum(lagged ** 2)]
        power = np.maximum(0, energies[window:] - energies[:-window])
        target = mixture[start - window:start].copy()
        for _ in range(taps):
            # A silent tap cannot explain any of the mixture.
            scores = np.correlate(lagged, target, mode='valid') / np.sqrt(np.maximum(power, 1e-10))
            best = int(np.argmax(np.abs(scores)))
            if power[best] < 1e-8:
                break
            gain = np.dot(lagged[best:best + window], target) / power[best]
            gain = float(np.clip(gain, -1, 1))
            target -= gain * lagged[best:best + window]
            delay = max_delay - best
            residual[start:stop] -= gain * reference[start - delay:stop - delay]
    return residual


def suppress_coherent_blocks(reference, residual, *, start=CALIBRATION,
                             max_delay=MAX_DELAY, window=320, cutoff=.82, subtract=False):
    """Gate or subtract residual playback in a completed scoring block."""
    if reference.shape != residual.shape or start < max_delay or max_delay < 0 or window <= 0 or not 0 < cutoff <= 1:
        raise ValueError('invalid coherence gate settings')
    filtered = residual.copy()
    for i in range(start, residual.size - window + 1, window):
        sample = residual[i:i + window]
        norm = np.linalg.norm(sample)
        if norm < 1e-8:
            continue
        search = reference[i - max_delay:i + window]
        energy = np.r_[0, np.cumsum(search ** 2)]
        norms = np.sqrt(np.maximum(energy[window:] - energy[:-window], 1e-12))
        products = np.correlate(search, sample, mode='valid')
        scores = np.abs(products) / (norms * norm)
        best = int(np.argmax(scores))
        if scores[best] >= cutoff:
            if subtract:
                filtered[i:i + window] -= (products[best] / norms[best] ** 2) * search[best:best + window]
            else:
                filtered[i:i + window] = 0
    return filtered


def padded(x):
    return np.pad(x[:DURATION], (0, max(0, DURATION - x.size)))


def evaluate(reference, speaker):
    reference = padded(normalized(reference))
    speaker = normalized(speaker)
    speaker = shift(padded(speaker[np.flatnonzero(np.abs(speaker) >= .04)[0]:]), START)
    first = .58 * shift(reference, int(.065 * RATE))
    second = .38 * shift(reference, int(.125 * RATE))
    changed = first.copy()
    changed[CALIBRATION:] += second[CALIBRATION:]
    coincident = first.copy()
    coincident[START:] += second[START:]
    noise = np.random.default_rng(802).normal(0, .006, DURATION)
    cases = [
        ('stable playback with noise', False, first),
        ('new echo before candidate voice', False, changed),
        ('new echo at nominal voice time, no speaker', False, coincident),
        ('ordinary voice with stable playback', True, first + .55 * speaker),
        ('quiet voice with stable playback', True, first + .095 * speaker),
        ('ordinary voice at echo change', True, coincident + .55 * speaker),
        ('quiet voice at echo change', True, coincident + .095 * speaker),
    ]
    rows = []
    for name, expected, signal in cases:
        mixture = np.clip(signal + noise, -1, 1)
        delay, gain = reference_fit(reference, mixture, CALIBRATION, MAX_DELAY)
        fixed = mixture - gain * shift(reference, delay)
        rolling = rolling_residual(reference, mixture)
        filtered = suppress_coherent_blocks(reference, rolling)
        projected = suppress_coherent_blocks(reference, rolling, subtract=True)
        for method, candidate, threshold, streak in [
            ('fixed', fixed, .041, 4), ('rolling', rolling, .041, 4),
            ('rolling+coherence', filtered, .041, 4),
            ('rolling+projection', projected, .041, 4),
            ('projection+quiet', projected, .018, 5),
        ]:
            hit = residual_hit(candidate, CALIBRATION, threshold=threshold, streak=streak)
            passes = (hit is None) if not expected else (hit is not None and 2000 <= hit <= 2400)
            rows.append(dict(case=name, method=method, expectsVoice=expected, hitMs=hit, passGate=passes))
    return rows


def stress_cases(reference, speaker):
    reference = padded(normalized(reference))
    speaker = normalized(speaker)
    speaker = shift(padded(speaker[np.flatnonzero(np.abs(speaker) >= .04)[0]:]), START)
    first = .58 * shift(reference, int(.065 * RATE))
    rng = np.random.default_rng(806)
    constant_noise = rng.normal(0, .006, DURATION)
    stronger_noise = rng.normal(0, .023, DURATION)
    positions = np.arange(DURATION)
    changing_delay = np.rint(np.linspace(.035 * RATE, .135 * RATE, DURATION)).astype(int)
    drift = .58 * reference[(positions - changing_delay).clip(min=0)]
    drift[:changing_delay[0]] = 0
    long_echo = first + .40 * shift(reference, int(.180 * RATE))
    distorted_echo = np.clip(first * 3, -.63, .63)
    burst_noise = constant_noise.copy()
    burst_noise[START:START + RATE // 6] += rng.normal(0, .04, RATE // 6)
    fixtures = [
        ('drifting echo, no speaker', False, drift + constant_noise),
        ('long echo, no speaker', False, long_echo + constant_noise),
        ('distorted echo, no speaker', False, distorted_echo + constant_noise),
        ('stronger room noise, no speaker', False, first + stronger_noise),
        ('brief noise burst, no speaker', False, first + burst_noise),
        ('quiet speaker on drifting echo', True, drift + constant_noise + .095 * speaker),
        ('quiet speaker on stronger noise', True, first + stronger_noise + .095 * speaker),
    ]
    rows = []
    for name, speech, signal in fixtures:
        residual = rolling_residual(reference, np.clip(signal, -1, 1))
        projected = suppress_coherent_blocks(reference, residual, subtract=True)
        hit = residual_hit(projected, CALIBRATION, threshold=.018, streak=5)
        rows.append(dict(case=name, expectsVoice=speech, hitMs=hit,
                         passGate=(hit is not None and 2000 <= hit <= 2400) if speech else hit is None))
    return rows


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--playback', type=Path, required=True)
    cli.add_argument('--speaker', type=Path, required=True)
    cli.add_argument('--stress', action='store_true', help='also check non-stationary synthetic noise and echo')
    args = cli.parse_args()
    if args.playback.samefile(args.speaker):
        cli.error('use different local fixtures for playback and speaker')
    reference, speaker = read_samples(args.playback), read_samples(args.speaker)
    output = dict(speakerStartsMs=2000, gateEndsMs=2400, rows=evaluate(reference, speaker))
    if args.stress:
        output['stress'] = stress_cases(reference, speaker)
    print(json.dumps(output, indent=2))


if __name__ == '__main__':
    main()
