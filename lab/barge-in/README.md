# Offline speech-over-playback probe

This is a small file-only test of whether the app could tell a new voice from
its own playback. It does not listen to a microphone, interrupt a real reply,
or turn on full duplex. It is excluded from the app and Docker build.

Use two different local mono 16 kHz signed 16-bit PCM WAVs. A known playback
reference and a separate speech fixture from the [wake lab](../wake-word/README.md)
are enough. Do not use other people's recordings without permission. The
command uses NumPy from the wake lab's virtual environment:

```sh
.wake-lab-venv/bin/python ../barge-in/probe.py \
  --playback "$work/clips/negative-playback-quote.wav" \
  --speaker "$work/clips/positive-quiet.wav"
```

Run this from `lab/wake-word` after generating the regular and playback
fixtures. The probe uses the first 1.5 seconds of a simulated mixture to
estimate one playback delay and gain. It subtracts that fixed reference and
then looks for sustained residual energy. A synthetic new voice starts at
2.0 seconds in the three overlap cases. An earlier flag cannot be a reaction
to that voice. The conditions use generated noise and echo only, not real room
recordings. Both inputs were locally synthesized in testing.

In the primary run, it stayed quiet for stable playback, with and without
synthetic background noise. It detected the louder voice on stable playback
at 2.100 seconds, missed the quiet voice, and falsely triggered at 1.580
seconds when a new echo path appeared. With a new voice plus that echo change,
it still triggered before the simulated voice began. Repeating with another
pair of local synthetic clips kept the same pass/fail pattern.

**Do not replace the current tap interruption.** A fixed playback subtraction
and energy threshold did not reliably separate a changing echo path from a
speaker and did not hear the quiet fixture. The reported offsets are relative
to these files, not a measurement of a browser or Umbrel response. Next: test
more offline echo changes and quiet overlap fixtures, and compare supported
device echo cancellation before considering any explicitly enabled live test.

## Rolling echo estimate (0.4.33)

```sh
.wake-lab-venv/bin/python ../barge-in/rolling_probe.py \
  --playback "$work/clips/negative-playback-quote.wav" \
  --speaker "$work/clips/positive-quiet.wav"
```

The comparison fits up to two delayed copies of known playback using the
preceding third of a second. It subtracts the estimate from the next block,
never using future microphone samples to score an earlier block. The same
residual threshold is used for the fixed and rolling methods. The gate was
set before running the tests: no flag on playback-only mixtures, and a flag
between voice onset at 2.0 seconds and 2.4 seconds when speech is present.

Across three locally synthesized fixture pairs, the rolling estimate flagged
quiet speech in two pairs under both stable and changed echo. Fixed missed
all quiet speech under stable playback; its one in-window quiet result at an
echo change matched a playback-only flag. Rolling still flagged a
playback-only echo change at 1.580 seconds in all three pairs. It also
produced a false flag on a stable sample and missed quiet speech in one
pair. Three fixture pairs with synthetic mixtures cannot establish everyday
accuracy. No live microphone, interruption mode or wake-word behavior changed.


## Playback similarity check (0.4.90)

The same `rolling_probe.py` now compares two extra scoring variants. Each
uses one completed 20 ms block, plus earlier reference samples, to see if
the remaining signal closely matches known playback. The first ignores
matching blocks; the second subtracts the best matching reference instead.
Both use a fixed 0.82 similarity cutoff for this comparison. Neither uses a
later microphone block to change an earlier decision.

Across the same three synthetic pairs, the original rolling method flagged
5 of 9 playback-only cases. Both extra variants flagged 0 of 9. All three
methods detected all 6 ordinary-voice cases. The original method detected 4
of 6 quiet-voice cases, but both new variants detected 0 of 6. These small
synthetic results do not show that the apparent quiet detections were real
speech, or that the new checks are safe with quiet users. **No live change:**
keep tap interruption and the current microphone behavior. Next test more
quiet speech and range of echo changes off device before revisiting.


## Quiet overlap and the stress gate (0.4.91)

The quiet projection trial scores five consecutive 20 ms residual blocks
at 0.018 RMS instead of four at 0.041. Run the same offline command with
`--stress` to add drifting delay, a long echo, clipping, strong noise and
noise bursts. All of these are synthetic file mixtures.

- Across four fixture pairs, all 12 basic playback-only cases stayed quiet,
  all eight ordinary voices and all eight quiet overlaps were detected in
  the basic cases. Quiet hits came at 2.14 to 2.16 seconds in those files.
- Under the separate stress conditions, all 20 playback/noise-only cases
  falsely triggered. All eight stress voice cases triggered too early to
  represent the simulated speaker. The basic pass is not enough to ship.

Do not use this method in a live mic or replace tap interruption. More
varied synthetic noise and real-room data with permission would be needed
before a production decision. No user audio was involved here.
