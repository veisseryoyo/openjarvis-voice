# Wake-word lab: prerecorded files only

This lab evaluates a candidate but is not part of the Jarvis app or Docker
image. It cannot open a microphone, start a voice turn, perform an action,
or send audio over the network. No model weights or audio are in this repo.

## Reproduce

Tested on x86-64 Linux and Python 3.10. This optional lab installs dependencies
and downloads weights, so do it on a development computer, not on a busy
Umbrel. Check the [upstream release](https://github.com/dscripka/openWakeWord)
and [model terms](https://huggingface.co/davidscripka/openwakeword/blob/main/README.md)
first. The library is Apache-2.0; official pretrained models are
CC BY-NC-SA 4.0. They are not relicensed by this repo and are not bundled.

```bash
cd lab/wake-word
python3 -m venv .wake-lab-venv
.wake-lab-venv/bin/pip install -r requirements.txt
work=$(mktemp -d)
./fetch-models.sh "$work/models"
# Set PIPER_COMMAND to your local piper executable and PIPER_MODEL to
# the verified en_US-ljspeech-medium.onnx voice from the main setup.
./make-fixtures.sh "$work/clips" "$PIPER_COMMAND" "$PIPER_MODEL"
clips=()
for f in "$work"/clips/positive*.wav; do clips+=(--positive "$f"); done
for f in "$work"/clips/negative*.wav; do clips+=(--negative "$f"); done
.wake-lab-venv/bin/python benchmark.py --models "$work/models" "${clips[@]}"
.wake-lab-venv/bin/python benchmark.py --models "$work/models" "${clips[@]}" --threshold .99 --frames 3
```

Use local mono 16 kHz, 16-bit PCM WAV files. Use recordings from other people
only with permission. The result logs each basename, detection status, peak
score, and the first hit's offset in the clip. That offset includes the
fixture's silence; it's not latency after the words. Neither peak score nor
this small test is a probability of real-world accuracy.

## Observed 17 Dec 2026

Ran the downloaded and checksum-verified `hey_jarvis_v0.1` via CPU ONNX, in an
isolated network namespace. Three intended phrases and five deliberate
negative clips used one local Piper voice (including different speed/volume)
and generated noise. Default `0.50` with two consecutive frames found 3/3
positives and falsely detected 3/5 negatives: "Hello Jarvis", "Jarvis" alone
and "Hey harvest...". Stricter `0.99` with three frames again found 3/3 and
falsely detected "Hello Jarvis" (1/5). A stricter rule also increased the
clip offset of all three positives. These are lab samples, not a field error
rate, and cannot establish suitability for a home deployment.

Decision: do not enable this detector in the app. Next compare another model
or phrase against synthetic negatives, assistant playback and a consented
speaker/noise corpus. Require no false triggers on required near-miss fixtures
before even considering an explicitly enabled pilot with a visible listening
indicator, reliable mute, target-device load and false-trigger monitoring.
