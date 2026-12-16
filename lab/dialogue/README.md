# Local dialogue benchmark

Run this from the project root with Node 24 and the app's Ollama service
listening on `127.0.0.1:11435`. Install the target model first using the
[project setup](../../README.md). The runner sends built-in English examples
to the shipped local chat path and prints JSON. No microphone, saved user
notes, Google account, provider key or cloud inference is required.

```sh
node lab/dialogue/benchmark.mjs qwen3:0.6b
node lab/dialogue/benchmark.mjs qwen3:1.7b
```

The default seed is 917. For comparisons, pass a trusted local module with
its imports available as the second argument, and a seed as the third:

```sh
node lab/dialogue/benchmark.mjs qwen3:0.6b ./src/local-brain.js 123
```

`checksPassed` is a diagnostic, not a release gate. Each case records the
reply or error and elapsed wall time. The exact application chat handler
runs with one lab-only seed injected into Ollama requests. Runtime sampling
settings are unchanged. Compare identical seeds and settings first, then
rerun with other seeds and paraphrases. Review replies as well as scores:
these narrow checks can miss wrong claims, poor advice and awkward tone.
Do not supply private chats or real notes to the lab.

## Reference run

Ollama 0.40.22 with the Q4_K_M versions of both Qwen3 models, on CPU in an
isolated network namespace. Across two runs, model requests used the app's existing
`keep_alive: 0s` setting. The ranges below are model-request turns, not
including the chat-only short circuit; they exclude speech and playback.

| Model | Checks | Observed turn times | What missed |
| --- | --- | --- | --- |
| 0.6B | 7/9 | 2.2–3.2 s | Correct number with extra words; fruit follow-up too long |
| 1.7B | 7/9 | 4.1–6.8 s | Fruit follow-up too long; wrong result on simple math with an unrelated note |

The 1.7B run does not establish that the note caused the error. The models
were imported for this test; a different build or quantization can vary.
These are measurements on the test machine, not an Umbrel speed estimate.
Neither total is a general quality or safety score. The narrow prompt
experiment returned one more pass for 1.7B at seed 917, no additional pass
for 0.6B, and did not fix strict follow-up formatting. It was not shipped.
