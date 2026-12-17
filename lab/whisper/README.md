# English Whisper size comparison

This isolated, file-only lab compares Whisper `tiny.en` and `base.en` with
Jarvis's existing transcription code, two CPU threads, a fresh process for
each clip and no network. It does not open a mic or run a Jarvis turn. The
models are not bundled; verify public source and local checksums before use.
The upstream [tiny.en pointer](https://huggingface.co/ggerganov/whisper.cpp/raw/main/ggml-tiny.en.bin)
and [base.en pointer](https://huggingface.co/ggerganov/whisper.cpp/raw/main/ggml-base.en.bin)
publish the exact file sizes and SHA-256 hashes checked here.

Use the same Python environment as the speech engine on a development Linux
machine. `base.en` is a separate lab download; do not overwrite the app's
`tiny.en` file. Run from the repo root with the development audio dependencies
already installed and no other speech or model process running:

```sh
OMP_NUM_THREADS=2 OPENBLAS_NUM_THREADS=2 "$SPEECH_PYTHON" lab/whisper/compare.py \
  --tiny "$DEV_MODELS/ggml-tiny.en.bin" \
  --base "$DEV_MODELS/ggml-base.en.bin" \
  --piper "$DEV_MODELS/en_US-ljspeech-medium.onnx"
```

There are eight fictional English phrases, one synthetic Piper voice, and
three conditions: clean, 10 dB and 0 dB of generated white noise relative to
active speech. Two models receive the same bytes for each condition. The
word-edit counts discard punctuation but do not account for equivalent
wording. Timing includes fresh process and model startup, not browser,
network, Ollama or playback. RSS is the highest per-process peak observed in
each condition, not combined RAM for the app or an Umbrel estimate.

## Initial result (0.5.14)

| Model | Clean, edits / 69 words | 10 dB, edits / 69 words | 0 dB, edits / 69 words | Median by condition | Highest process RSS |
| --- | ---: | ---: | ---: | ---: | ---: |
| tiny.en | 2 | 5 | 16 | 0.90–0.91 s | 260 MiB |
| base.en | 3 | 5 | 11 | 1.87–1.89 s | 320 MiB |

A preliminary run that rendered a new synthetic clip for each condition
showed the same direction: `base.en` recovered more words under the strongest
noise, `tiny.en` was better on clean or moderate-noise clips. In the final
run, the larger model was about twice as slow and did not improve either
clean or moderate-noise counts. Neither model reliably preserved every
word. **Keep tiny.en as the default.** These samples are not a measure of
native microphone accuracy or a result on the user's hardware. Do not add a
larger model to the installer based on this small comparison.
