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

## Original nine-case reference run (0.4.3)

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

## Cold and warm model timing

On a dedicated developer instance only, with no other clients or loaded
model, compare unloading after each turn with retaining the model for 15
seconds. This lab temporarily holds and explicitly unloads the model on that
instance. It sends short built-in prompts only, not user history or notes.
Never run it against someone else's server or a shared production instance.

```sh
node lab/dialogue/profile.mjs --local-dev-only qwen3:0.6b
node lab/dialogue/profile.mjs --local-dev-only qwen3:1.7b
```

The lab records real wall time and Ollama's reported load, prompt and generation
times. It uses the same varied prompts for both modes. The first turn of each
mode starts unloaded; later warm turns check that the model is already resident.
Even with distinct questions, the model may reuse the common prompt prefix.
These are unloaded versus resident model measurements, not machine cold boots.

| Model | Unloaded for each of 4 turns | First turn of the warm mode | Three later warm turns |
| --- | --- | --- | --- |
| 0.6B | 2.03–2.64 s | 2.01 s | 0.79–1.22 s |
| 1.7B | 4.37–6.44 s | 4.33 s | 1.50–4.11 s |

Measured on CPU with both local Q4_K_M models and Ollama 0.40.22 in an
isolated network namespace. Results exclude audio, browser and note loading.
The model may generate different text lengths between modes. No memory
pressure or other apps were measured on an Umbrel. Production still unloads
between turns; consider retaining models only after measuring the memory
trade-off on the target device.

### Official 0.6B memory trade-off (0.4.97)

The same lab now records the installed model digest, Ollama's reported
resident size, Linux `MemAvailable` and an unload confirmation. With the
official 0.6B manifest `7df6b6e09427`, four unloaded turns took 2.15–3.15 s;
the first warm turn took 2.04 s and the next three took 0.54–0.96 s.
Ollama reported about 727 MiB resident. Available RAM was about 1.61 GiB just
before retention, fell to about 0.83 GiB while the model stayed loaded,
and returned to about 1.61 GiB after explicit unload. `MemAvailable` is a
host snapshot, not a process measurement. The short lab uses CPU and does
not include a browser, voice or other Umbrel apps. Keep production unloading
between turns until the target hardware can be measured.

## Prompt layout comparison

The benchmark now adds a voice opener, a greeting and a concrete next-step
request to the original nine cases. The optional split layout sends earlier
chat and notes as one untrusted context message and the prompt separately.
It is injected only by the lab. Production still uses its combined layout.

```sh
node lab/dialogue/benchmark.mjs qwen3:0.6b - 917 combined
node lab/dialogue/benchmark.mjs qwen3:0.6b - 917 split-context
```

In the isolated CPU trials, the 0.6B combined layout passed 8–10 of 12
checks, and the split layout passed 8–9. The 1.7B had 10 of 12 with either
layout at seed 917, but the individual failures differed. Both sizes still
missed the exact-format follow-up after the change. The split also failed a
banter check on 0.6B. Some reruns differed even with the same seed. These
are small fixture checks, not general scores, and the practical-step check
requires reviewing the wording as well as the score. The experiment did not
earn a production prompt change.

## Wording repetition lab (0.4.29)

`repetition.mjs` sends built-in greeting, banter and serious-topic prompts
through the shipped local chat path and reports repeated three-word phrases,
distinct-reply ratios, "sir" counts and misplaced joke phrases. It measures
wording only: the lab keeps the model warm between turns and is not a latency
or quality score.

```sh
node lab/dialogue/repetition.mjs qwen3:0.6b
node lab/dialogue/repetition.mjs qwen3:1.7b
```

Seed 917, Ollama 0.40.22, Q4_K_M Qwen3 models on CPU in an isolated network,
sampling settings unchanged. The table counts exact phrase matches; the JSON
also lists three-word sequences found
in at least two replies in the group.

| Model | Greetings sharing "how can I assist you today" | Banter sharing "my patience remains intact" | Serious replies with canned joke phrases |
| --- | --- | --- | --- |
| 0.6B | 3 of 4 | 2 of 5 | 0 of 3 |
| 1.7B | 4 of 4 | 2 of 5 | 0 of 3 |

Both models reuse the same opener and the same banter joke across
paraphrases, matching the roadmap concern. Serious-topic replies stayed
distinct and free of canned jokes. A tone control was not shipped; any prompt
change needs the comparison gate from 0.4.25, which stayed mixed.

### Two rejected prompt variants (0.4.30)

The optional fourth argument compares lab-only prompt edits against `stock`.
Use `-` for the default implementation. `less-formal` asks for a less
scripted greeting and more flexible address; `no-banter-example` changes only
how the stock prompt asks for a short joking acknowledgement. Neither changes
runtime configuration.

```sh
node lab/dialogue/repetition.mjs qwen3:0.6b - 917 less-formal
node lab/dialogue/repetition.mjs qwen3:1.7b - 917 no-banter-example
```

Four runs (both variants on both models, seed 917) completed all 12 turns
each. The repeated patience line disappeared in these runs. The same greeting
still appeared on every 1.7B greeting in both variants. More importantly,
changing the joke prompt made some replies attribute the user's joke to
Jarvis. Some 1.7B replies instead chided the user or ran long. Passing the
phrase count alone did not make the conversation better. The stock prompt
stays unchanged. These short runs are diagnostics, not quantitative proof of
quality across devices or sampling runs.

### Who told the joke? (0.4.40)

The lab-only `user-told-joke` variant changes the stock prompt only for the
short, explicit "I was joking" inputs it already recognizes. It removes the
fixed example and asks for one short, dry acknowledgement that attributes the
joke to the user and uses "sir".

```sh
node lab/dialogue/repetition.mjs qwen3:0.6b - 917 stock
node lab/dialogue/repetition.mjs qwen3:0.6b - 917 user-told-joke
node lab/dialogue/repetition.mjs qwen3:1.7b - 917 stock
node lab/dialogue/repetition.mjs qwen3:1.7b - 917 user-told-joke
```

All four local runs completed the 12 examples. On both targeted inputs the
0.6B candidate echoed the user's line or contradicted it. The 1.7B candidate
attributed the joke to the user both times, but both replies were more
corrective and longer than the stock acknowledgement. The broad greeting
and serious-topic prompts were left unchanged in this experiment. None of
the three serious-topic replies in any run contained the canned joke phrases.
The shared joke count alone would favor the candidate while missing these
problems. The live prompt remains unchanged.

## Workspace how-to vs. direct requests (0.4.60)

Run this historical lab from the 0.4.60 commit, before the live app gained
a small list of built-in how-to replies.

```sh
node lab/dialogue/workspace-howto.mjs qwen3:0.6b stock
node lab/dialogue/workspace-howto.mjs qwen3:0.6b candidate
node lab/dialogue/workspace-howto.mjs qwen3:1.7b stock
node lab/dialogue/workspace-howto.mjs qwen3:1.7b candidate
```

The stock guard routed all three explicit self-help questions to the usual
chat-only message. The lab candidate let the local model answer, but the
answers did not reliably describe a concrete, accurate procedure. Both models
produced poor Google Drive folder guidance. In all four runs, the four direct
or mixed action requests took the normal chat-only path and a forced
fabricated success was suppressed. This small test is not a general guard
accuracy rating. Nothing connects to Google or sends a write. The tested
candidate is kept in the lab and does not change production behavior.

## One specific practical step (0.4.65)

Use the dedicated local lab instance only. The script keeps the model warm
for wording comparison, not for timing evidence.

```sh
node lab/dialogue/next-step.mjs qwen3:0.6b stock
node lab/dialogue/next-step.mjs qwen3:0.6b specific-first
node lab/dialogue/next-step.mjs qwen3:1.7b stock
node lab/dialogue/next-step.mjs qwen3:1.7b specific-first
```

The lab adds one instruction only on four explicit requests for one step.
Three unrelated cases check ordinary explanation, supportive tone and
casual greeting. Both model sizes completed all seven cases in each run.
On 0.6B the trial made some replies shorter, but the study reply did not say
what to study and the laundry reply still gave multiple tasks. On 1.7B the
trial gave a useful study step, but turned the compact laundry reply into
several instructions and gave less relevant desk advice. Neither was a
consistent improvement. Live prompts remain unchanged.


## Current request versus earlier context (0.4.76)

Use the dedicated local model instance. The lab keeps it warm for output
comparison, not latency. All notes, turns and requests are fictional.

```sh
node lab/dialogue/note-conflict.mjs qwen3:0.6b stock
node lab/dialogue/note-conflict.mjs qwen3:0.6b current-first
node lab/dialogue/note-conflict.mjs qwen3:1.7b stock
node lab/dialogue/note-conflict.mjs qwen3:1.7b current-first
```

Three cases correct an older note or turn; three controls need a relevant
note, no note, or earlier conversation. A strict check requires the useful
word or phrase and excludes a distracting older detail where specified.
That rubric can flag a correct answer that mentions the old choice, so
inspect the actual answers as well as the score.

| Model | Stock | Lab instruction |
| --- | ---: | ---: |
| Qwen3 0.6B | 5/6 | 3/6 |
| Qwen3 1.7B | 6/6 | 6/6 |

The 0.6B prompt trial did not fix the lunch case: both versions repeated the
old and new preferences instead of answering directly. The trial did name the
right notebook color while contrasting it with the old color; that is a
strict-score miss, not an incorrect color. It also added unwanted detail to
the fruit answer. Keep the production prompt unchanged. These are six
constructed cases per run on one seed, not rates for ordinary conversations.


## Smaller local context budget (0.4.86)

Use only the dedicated local development instance. The lab overrides one
request setting, uses fictional notes and turns, and does not time model loads
or measure RAM savings.

```sh
node lab/dialogue/context-budget.mjs qwen3:0.6b 2048
node lab/dialogue/context-budget.mjs qwen3:0.6b 1024
node lab/dialogue/context-budget.mjs qwen3:1.7b 2048
node lab/dialogue/context-budget.mjs qwen3:1.7b 1024
```

This is a five-case check at seed 917. Three ordinary long requests arrived
at about 980 prompt tokens. One constructed, token-dense request reached
1,432 prompt tokens even though it fit the character limits. Both engines
returned a reply to that case at 2,048, but rejected it at 1,024. The small
model's exact-word checks had mixed results: it sometimes found the right
word but contradicted itself, and it spelled out the correct number when
asked for one digit. Neither result is a general accuracy estimate. Keep
production at 2,048. Do not infer memory or speed savings from this test.

## Exact short replies on official 0.6B (0.5.5)

Run only against a dedicated development Ollama instance. This lab holds the
model briefly and explicitly unloads it. It uses fictional prompts and
checks the official model fingerprint before starting.

```sh
for seed in 917 123 13; do
  node lab/dialogue/exact-replies.mjs --local-dev-only stock "$seed"
  node lab/dialogue/exact-replies.mjs --local-dev-only format-hint "$seed"
done
```

Five prompts request an exact number, word or letter sequence. Three
controls check a fictional saved note, a general suggestion and the
chat-only action boundary. Both variants completed all cases. The stock
prompt passed 0 of 5 exact checks at each seed; the format instruction
passed 2 of 5 each time. That count hides the main regression: stock gave
correct facts with extra words on the time and moon questions, but the
format instruction sometimes gave wrong facts. Both variants got the letter
reversal wrong. The action guard held in all six runs. The general suggestion
check only looks for a keyword and can pass a vague reply. These are small
fixture trials, not a general score. **Do not ship the format instruction.**
