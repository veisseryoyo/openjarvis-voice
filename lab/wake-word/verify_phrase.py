#!/usr/bin/env python3
"""Test a second-pass exact phrase on detector hits. File-only; never activates the app."""
import argparse
import json
from pathlib import Path
import re
import subprocess
from time import perf_counter

from benchmark import pcm, regular_file


def phrase_at_start(transcript):
    # A word boundary alone would also accept possessives or hyphenated names.
    return bool(re.match(r'^\s*hey(?:\s|[,.!?])+jarvis(?=$|\s|[,.!?:;])', transcript, re.I))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--detection', type=Path, required=True)
    parser.add_argument('--clips', type=Path, required=True)
    parser.add_argument('--speech-python', type=Path, required=True)
    parser.add_argument('--speech-models', type=Path, required=True)
    args = parser.parse_args()
    speech = Path(__file__).resolve().parents[2] / 'speech' / 'local.py'
    payload = json.loads(regular_file(args.detection))
    src = payload['rows']
    if not isinstance(src, list) or not 1 <= len(src) <= 100:
        parser.error('expected 1 to 100 detector rows')
    import numpy as np
    results = []
    for row in src:
        name, expected, detected = (row[key] for key in ('clip', 'expected', 'detected'))
        if not isinstance(name, str) or not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_.-]*\.wav', name) or type(expected) is not bool or type(detected) is not bool:
            parser.error('a detector row does not name a valid local WAV or label')
        accepted, elapsed = False, None
        if detected:
            raw = np.frombuffer(pcm(args.clips / name), dtype='<i2')
            if raw.size > 16000 * 20:
                parser.error('pass clips at most 20 seconds for speech verification')
            cursor = perf_counter()
            upsampled = np.interp(np.arange(raw.size * 3 // 2) * 2 / 3, np.arange(raw.size), raw).astype('<i2')
            reply = subprocess.run([str(args.speech_python.absolute()), str(speech), 'transcribe'],
                                   env={'LOCAL_SPEECH_MODELS': str(args.speech_models.resolve()),
                                        'OMP_NUM_THREADS': '2', 'OPENBLAS_NUM_THREADS': '1', 'PYTHONDONTWRITEBYTECODE': '1'},
                                   input=upsampled.tobytes(), capture_output=True, check=True, timeout=45)
            transcript = json.loads(reply.stdout)['transcript']
            accepted = phrase_at_start(transcript)
            elapsed = round((perf_counter() - cursor) * 1000)
        results.append(dict(clip=name, expected=expected, detector_hit=detected,
                            phrase_accepted=accepted, verification_ms=elapsed))
    print(json.dumps(dict(rows=results,
                          misses=sum(r['expected'] and not r['phrase_accepted'] for r in results),
                          false_triggers=sum(not r['expected'] and r['phrase_accepted'] for r in results)), indent=2))


if __name__ == '__main__':
    main()
