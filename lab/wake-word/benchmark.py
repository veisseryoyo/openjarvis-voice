#!/usr/bin/env python3
"""Score prerecorded PCM fixtures. Never opens a mic, network or app route."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import stat
from time import perf_counter
import wave

FRAME = 1280
RATE = 16000
MAX_BYTES = 64 * 1024 * 1024
MODEL_HASHES = {
    'embedding_model.onnx': '70d164290c1d095d1d4ee149bc5e00543250a7316b59f31d056cff7bd3075c1f',
    'hey_jarvis_v0.1.onnx': '94a13cfe60075b132f6a472e7e462e8123ee70861bc3fb58434a73712ee0d2cb',
    'melspectrogram.onnx': 'ba2b0e0f8b7b875369a2c89cb13360ff53bac436f2895cced9f479fa65eb176f',
}


def regular_file(path):
    info = path.stat()
    if not stat.S_ISREG(info.st_mode) or info.st_size > MAX_BYTES:
        raise ValueError(f'{path.name}: expected a local regular file below 64 MiB')
    return path.read_bytes()


def pcm(path):
    with wave.open(io.BytesIO(regular_file(path)), 'rb') as reader:
        if (reader.getnchannels(), reader.getsampwidth(), reader.getframerate()) != (1, 2, RATE):
            raise ValueError(f'{path.name}: expected mono signed 16-bit PCM at 16 kHz')
        size = reader.getnframes()
        data = reader.readframes(size)
        if size < FRAME or len(data) != size * 2:
            raise ValueError(f'{path.name}: incomplete or too-short PCM')
        return data


def classify(scores, threshold, consecutive):
    streak = 0
    for index, score in enumerate(scores):
        streak = streak + 1 if score >= threshold else 0
        if streak >= consecutive:
            return round((index + 1) * FRAME * 1000 / RATE)
    return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--models', type=Path, required=True)
    parser.add_argument('--positive', type=Path, action='append', required=True)
    parser.add_argument('--negative', type=Path, action='append', required=True)
    parser.add_argument('--threshold', type=float, default=.5)
    parser.add_argument('--frames', type=int, default=2)
    args = parser.parse_args()
    if not (0 < args.threshold <= 1 and 1 <= args.frames <= 12):
        parser.error('threshold must be (0, 1]; frames must be 1 to 12')
    if len(args.positive) + len(args.negative) > 100:
        parser.error('pass at most 100 clips')
    try:
        for name, expected in MODEL_HASHES.items():
            if hashlib.sha256(regular_file(args.models / name)).hexdigest() != expected:
                raise ValueError(f'{name}: checksum mismatch')
        import numpy as np
        from openwakeword import Model
        np.random.seed(127)
        model = Model(wakeword_models=[str(args.models / 'hey_jarvis_v0.1.onnx')],
                      inference_framework='onnx', ncpu=1,
                      embedding_model_path=str(args.models / 'embedding_model.onnx'),
                      melspec_model_path=str(args.models / 'melspectrogram.onnx'))
        rows = []
        for expected, paths in ((True, args.positive), (False, args.negative)):
            for path in paths:
                np.random.seed(127)
                model.reset()
                samples = np.frombuffer(pcm(path), dtype='<i2')
                scores = []
                started = perf_counter()
                for frame_start in range(0, samples.size, FRAME):
                    chunk = samples[frame_start:frame_start + FRAME]
                    if chunk.size < FRAME:
                        chunk = np.pad(chunk, (0, FRAME - chunk.size))
                    scores.append(float(model.predict(chunk)['hey_jarvis_v0.1']))
                hit = classify(scores, args.threshold, args.frames)
                rows.append(dict(clip=path.name, expected=expected, detected=hit is not None,
                                 trigger_offset_ms=hit, peak=round(max(scores), 4),
                                 elapsed_ms=round((perf_counter() - started) * 1000)))
        print(json.dumps(dict(threshold=args.threshold, consecutive_frames=args.frames, rows=rows,
                              misses=sum(row['expected'] and not row['detected'] for row in rows),
                              false_triggers=sum(not row['expected'] and row['detected'] for row in rows)), indent=2))
    except (OSError, ValueError, wave.Error) as error:
        parser.exit(2, f'{error}\n')


if __name__ == '__main__':
    main()
