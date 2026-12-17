#!/usr/bin/env python3
"""Run the shipped English transcriber with two public models on synthetic clips."""
import argparse
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import re
import resource
import statistics
import subprocess
import sys
import time
import wave

ROOT = Path(__file__).resolve().parents[2]
TINY_SHA = '921e4cf8686fdd993dcd081a5da5b6c365bfde1162e72b08d75ac75289920b1f'
BASE_SHA = 'a03779c86df3323075f5e796cb2ce5029f00ec8869eee3fdfb897afe36c6d002'
PHRASES = (
    'Hello Jarvis what can we work on today',
    'Give me one concrete step to tidy my desk',
    'What is the difference between the moon and a star',
    'Repeat the words cobalt blue and paper notebook',
    'Start with the second paragraph on the left',
    'How much time should I spend studying before dinner',
    'Save the name Jasper for our fictional robot',
    'Could you help me sort these cards by color',
)


def transcribe(model):
    spec = importlib.util.spec_from_file_location('shipped_speech', ROOT / 'speech' / 'local.py')
    speech = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(speech)
    words = speech.transcribe(model, sys.stdin.buffer.read())
    print(json.dumps({'words': words, 'peakKiB': resource.getrusage(resource.RUSAGE_SELF).ru_maxrss}))


def speech_fixture(voice, text):
    import numpy as np
    out = io.BytesIO()
    with wave.open(out, 'wb') as wav:
        voice.synthesize_wav(text, wav)
    with wave.open(io.BytesIO(out.getvalue()), 'rb') as wav:
        rate = wav.getframerate()
        orig = np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2').astype(np.float64) / 32768
    return np.interp(np.arange(int(len(orig) * 24000 / rate)) * rate / 24000, np.arange(len(orig)), orig)


def pcm_fixture(converted, seed, noise_db):
    import numpy as np
    clip = np.pad(converted, (3600, 3600))
    if noise_db is not None:
        noise = np.random.default_rng(seed).normal(0, 1, len(clip))
        noise *= np.sqrt(np.mean(converted ** 2)) * 10 ** (-noise_db / 20) / np.sqrt(np.mean(noise ** 2))
        clip += noise
    peak = np.max(np.abs(clip))
    if peak > .95:
        clip *= .95 / peak
    return (clip * 32768).astype('<i2').tobytes()


def tokens(text):
    return re.findall(r"[a-z0-9]+(?:'[a-z]+)?", text.lower())


def distance(expected, observed):
    row = list(range(len(observed) + 1))
    for i, word in enumerate(expected, start=1):
        next_row = [i]
        for j, other in enumerate(observed, start=1):
            next_row.append(min(row[j] + 1, next_row[-1] + 1, row[j - 1] + (word != other)))
        row = next_row
    return row[-1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--tiny', type=Path, required=True)
    parser.add_argument('--base', type=Path, required=True)
    parser.add_argument('--piper', type=Path, required=True)
    args = parser.parse_args()
    models = [('tiny.en', args.tiny, TINY_SHA), ('base.en', args.base, BASE_SHA)]
    for name, path, digest in models:
        with path.open('rb') as file:
            if hashlib.file_digest(file, 'sha256').hexdigest() != digest:
                parser.exit(1, f'{name} checksum failed.\n')
    from piper_tts import PiperVoice
    voice = PiperVoice.load(args.piper, use_cuda=False)
    recordings = [speech_fixture(voice, phrase) for phrase in PHRASES]
    outcomes = []
    for snr in (None, 10, 0):
        for i, phrase in enumerate(PHRASES):
            expected = tokens(phrase)
            pcm = pcm_fixture(recordings[i], 713 + i, snr)
            for name, model, _ in models:
                started = time.monotonic()
                reply = subprocess.run([sys.executable, str(Path(__file__).resolve()), '--internal-worker', str(model.resolve())],
                                       input=pcm, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True, timeout=20)
                parsed = json.loads(reply.stdout)
                outcomes.append({'model': name, 'snrDb': snr, 'phrase': phrase, **parsed,
                                 'wordEdits': distance(expected, tokens(parsed['words'])), 'referenceWords': len(expected),
                                 'elapsedMs': round((time.monotonic() - started) * 1000)})
    summary = []
    for name, _, _ in models:
        for snr in (None, 10, 0):
            rows = [r for r in outcomes if r['model'] == name and r['snrDb'] == snr]
            summary.append({'model': name, 'snrDb': snr, 'wordEdits': sum(r['wordEdits'] for r in rows),
                            'referenceWords': sum(r['referenceWords'] for r in rows),
                            'medianMs': statistics.median(r['elapsedMs'] for r in rows),
                            'peakKiB': max(r['peakKiB'] for r in rows)})
    print(json.dumps({'summary': summary, 'results': outcomes}, indent=2))


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--internal-worker':
        transcribe(Path(sys.argv[2]))
    else:
        main()
