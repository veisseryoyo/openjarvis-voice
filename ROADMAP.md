# Jarvis roadmap

## Shipped: 0.5.17

- Add the selected Joe voice with a checksum-verified download and the
  unchanged natural pace. Keep the other presets and login defaults.

## Shipped: 0.5.16

- Let the server owner slow Piper without changing mic capture, Whisper or the
  local model. Keep the default pace and show the configured value in status.
- Let the owner choose an offline English voice; show the selected voice.
- Offer optional household guest access on trusted LAN HTTPS only. Preserve
  the default login and keep account-linked integrations out of guest mode.

## Shipped: 0.5.15

- Generate the Family Hub/Yoyo catalog entry or a separate private store.
  Next: confirm the owner’s audience choice and verify a full Umbrel build.
  Keep the v0.5.10 standalone install available.

## Shipped: 0.5.14

- Measure English transcription in clean and generated noise. The larger
  model recovered more words at high noise but took about twice as long.
  Keep the existing setup until broader and target-hardware tests.

## Shipped: 0.5.13

- Verify cancel recovery with the real model as well as the simulated
  upstream socket. Keep actual hardware latency and load evidence separate.

## Shipped: 0.5.12

- Make the exact release archive check repeatable. Keep ZIP comparison
  separate from build, browser and target-hardware checks.

## Shipped: 0.5.11

- Reuse the real startup checks in a no-server command for troubleshooting.
  Keep target runtime, phone trust and actual voice verification separate.

## Shipped: 0.5.10

- Offer a time-limited retry of a busy recording. Keep it in the tab only,
  discard it on hide or expiry and do not infer safety from a lost reply.

## Shipped: 0.5.9

- Check two simultaneous browser clients of one local engine. Preserve
  typed requests the server did not start and require a manual retry.
- Next: see whether a recording rejected before the engine starts can be
  kept for a short, explicit retry without promising that no request was sent.

## Shipped: 0.5.8

- Recover a deliberate text retry after transcription finished and the local
  model timed out. Leave the separate typed draft untouched.

## Shipped: 0.5.7

- Match browser wait limits to the stages each request runs. Never retry
  a failed chat request without the user choosing to send again.

## Shipped: 0.5.6

- Make the existing current-message limit explicit and editable. Keep the
  separate local context-window warning for turns that use too many tokens.

## Shipped: 0.5.5

- Add an exact-reply benchmark using the official model. Do not trade the
  right fact for strict formatting. Keep the candidate in the lab.

## Shipped: 0.5.4

- Distinguish installed Whisper files from browser recording support before
  any permission prompt. A text turn can still use local speech playback.

## Shipped: 0.5.3

- Make speech setup recover safely from an incomplete download or an
  unexpected file type. Report the affected file before asking for a retry.

## Shipped: 0.5.2

- Distinguish a local Docker reply from a supported host-network install.
  Keep actual Docker and Umbrel tests open.

## Shipped: 0.5.1

- Avoid using stale setup after a failed explicit recheck. Require a
  successful recheck without erasing the current draft or transcript.

## Shipped: 0.5.0

- Let a user recheck the model, fingerprint and speech files without waiting
  for an error. The check preserves drafts and visible messages.

## Shipped: 0.4.99

- Verify restoring the missing speech component without reloading. Keep
  visible chat separate from the new capability check.

## Shipped: 0.4.98

- Treat Whisper and Piper as separate local capabilities so one missing
  model does not take the other one offline.

## Shipped: 0.4.97

- Record warm-model latency and available RAM on the test host. Do not
  assume the same trade-off is safe on Umbrel.

## Shipped: 0.4.96

- Use a direct chat-only response if asked to invent a completed action.
  Keep instructions and honest limitations readable.

## Shipped: 0.4.95

- Report the exact tagged model fingerprint in local status without
  printing invalid values. Refresh it on a setup recheck.

## Shipped: 0.4.94

- Start fresh setups with the official lower-RAM model already tested.
  Keep 1.7B as an explicit option for a suitable host.

## Shipped: 0.4.93

- Verify official Ollama tag contents and test the smaller model on real
  local voice. The official 1.7B runner did not load on the test host.

## Shipped: 0.4.92

- Add a user-triggered chat copy under expanded status. Do not copy
  drafts, saved notes, or Workspace results.

## Shipped: 0.4.91

- A lower threshold found quiet voices in simple fixtures but failed on
  drifting echo or noise. Keep live microphone behavior unchanged.

## Shipped: 0.4.90

- Add playback similarity tests for changing echo. Keep live full duplex
  disabled because both candidates missed quiet speech.

## Shipped: 0.4.89

- Keep an unsent direct recording through a failed saved-note read without
  skipping memory or auto-sending it. Discard when leaving the tab.

## Shipped: 0.4.88

- Recover the recognized words from an overlong voice turn, with a
  deliberate text-only resend. Keep direct voice as the default.

## Shipped: 0.4.87

- Guide the user when a long turn exceeds the local model context window.
  Keep the draft and report the verified cause without raw model logs.

## Shipped: 0.4.86

- Keep 2,048 tokens in production. The lab found a request inside the
  app character bounds that both models rejected at 1,024 tokens.

## Shipped: 0.4.85

- Keep text readable and do not run old Workspace controls after a server
  update. Test signed-in recovery on the synthetic account.

## Shipped: 0.4.84

- Cover the gap between an audio play request and its confirmation.
  Test a late browser completion and explicit replay.

## Shipped: 0.4.83

- Avoid echoing the standard voice opener without changing the general
  dialogue prompt or bypassing the local model.

## Shipped: 0.4.82

- Test a second browser engine on staged LAN HTTPS with actual login and
  certificate checks. Native phones and real LANs remain separate.

## Shipped: 0.4.81

- Verify the Firefox speech path with a synthetic audio device; native
  microphones and Firefox LAN HTTPS remain unverified.

## Shipped: 0.4.80

- Check Firefox in addition to Chromium for local capture/discard and
  typed replies with Piper playback. Native devices remain open.

## Shipped: 0.4.79

- Close a capture on a microphone-stream interruption without uploading.
  Keep on-device call and device-switch checks separate.

## Shipped: 0.4.78

- Check CPU architecture before other install checks. Verify image
  manifests and keep ARM64 boot separate from dependency availability.

## Shipped: 0.4.77

- Provide a quiet mode under expanded status. Test real microphone input
  with no synthesis and the unchanged default voice path.

## Shipped: 0.4.76

- Compare current corrections against old notes. Keep the stock prompt
  after the candidate produced no consistent improvement.

## Shipped: 0.4.75

- Do not begin recording or upload a draft while local setup already knows
  the selected model is missing or offline. Verify real voice after recheck.

## Shipped: 0.4.74

- Keep local-only browser requests on the app origin unless Google is
  configured. Verify real browser enforcement and mock Google recovery.

## Shipped: 0.4.73

- Improve model failure recovery: guide the user to the chosen model or
  local logs, and do not diagnose a memory failure without evidence.

## Shipped: 0.4.72

- Check the pinned speech packages and their binary dependencies for
  x86-64 and ARM64 before treating a Docker build as ready for either.

## Shipped: 0.4.71

- Check real emulator ordering, limits and deletion using fixture accounts.
  Live Firebase sign-in and production rules are still separate.

## Shipped: 0.4.70

- Show the smaller model option before first boot. Verify the selected tag
  and shared Ollama volume in both rendered profiles.

## Shipped: 0.4.69

- Do not turn a failed saved-memory list refresh into a misleading save
  error. Test reopening the list before retrying an unconfirmed save.

## Shipped: 0.4.68

- Do not carry reply success through a local setup recheck. Check the same
  model and a changed model, and keep installation distinct from reply proof.

## Shipped: 0.4.67

- Make pending microphone access cancellable on screen. Check touch and
  mouse cancellation, late stream cleanup, and a subsequent live reply.

## Shipped: 0.4.66

- The LAN setup template and Compose test cover literal password characters
  without reading or printing real credentials.

## Shipped: 0.4.65

- Recorded a bounded first-step wording comparison for both local models.
  Do not deploy it on the basis of shorter wording alone.

## Shipped: 0.4.64

- Broaden the false-receipt check for common wording while retaining normal
  how-to guidance and the no-write boundary.

## Shipped: 0.4.63

- Both install profiles render with Docker Compose and sample settings.
  Actual image build, startup and target-device tests remain separate.

## Shipped: 0.4.62

- Stop on unusable LAN TLS configuration before listening. Target phone
  trust and reachability remain separate checks.

## Shipped: 0.4.61

- Added small, fixed procedure help for Calendar events, Drive folders and
  app-accessible file Trash. Chat still cannot make Workspace changes.

## Shipped: 0.4.60

- Confirmed the chat-only guard overmatches some simple how-to questions.
  Model-only answers were unreliable. Prefer grounded in-app guidance in a
  future comparison without giving chat any write access.

## Shipped: 0.4.59

- A model change can be checked in the expanded status without signing into
  Google. A selected tag is not proof of a working reply.

## Shipped: 0.4.58

- Verified real text-only chat with 0.6B when the speech files are missing.
  Retain the on-device model and memory check for 1.7B.

## Shipped: 0.4.57

- Opt-in hold-to-record works on the focused microphone button only.
  Capture still needs a separate send. Native device checks remain pending.

## Shipped: 0.4.56

- Recording time remaining is visible while the microphone is active.
  The limit still needs a separate send or discard.

## Shipped: 0.4.55

- Repeated Calendar times require a deliberate offset choice with no default.
  Native device and live account checks are still separate.

## Shipped: 0.4.54

- Manual Calendar defaults to the device zone and lets the user enter a
  different named event zone. Skipped and repeated times remain blocked.

## Shipped: 0.4.53

- Check the running package version against the lockfile and newest docs
  on every release test run.

## Shipped: 0.4.52

- The runtime version is visible in the app. The first install still needs
  a real reply and target-device checks.

## Shipped: 0.4.51

- Local chat remains independent of optional Google setup errors. Review
  and approval remain unavailable until Google is configured and connected.

## Shipped: 0.4.50

- Verify the source archive builds independently. The actual Docker engine
  and the user’s installation remain separate checkpoints.

## Shipped: 0.4.49

- A failed reviewed transcript no longer loses user edits or replaces the
  separate typed draft. No automatic resending.

## Shipped: 0.4.48

- A stalled startup no longer leaves the console initializing indefinitely.
  Setup can be checked again without reloading.

## Shipped: 0.4.47

- Recover a busy spoken reply without starting a new chat turn. An expired
  audio receipt is not retried.

## Shipped: 0.4.46

- Serialize local reply and speech processing while leaving microphone
  recording and browser playback unchanged.

## Shipped: 0.4.45

- Installed speech model checksums can be verified without starting an
  engine, opening a microphone or using the network.

## Shipped: 0.4.44

- Make repeated local hours distinguishable in the Calendar list. Calendar
  writes still require their existing exact review and approval.

## Shipped: 0.4.43

- Short restored drafts stay readable in the composer. Long drafts scroll
  within a capped height; native device keyboard checks remain pending.

## Shipped: 0.4.42

- A slow saved-note lookup cannot hang chat indefinitely or silently bypass
  the signed-in note behavior. Retry remains a user choice.

## Shipped: 0.4.41

- Preflight checks both checkout and Docker storage. It does not check
  a separate image builder, predict final usage, or install anything.

## Shipped: 0.4.40

- Compared a banter-only instruction that attributes the joke to the user.
  The smaller model still confused the speaker and the larger model grew
  less concise. Keep the current prompt.

## Shipped: 0.4.39

- The wake lab tested two more audio near misses. One passed the transcript
  check because the recognizer lost the hyphen. No production wake rollout.

## Shipped: 0.4.38

- Reject invalid ports, mismatched browser URLs and a loopback HTTPS setting
  up front instead of starting an app the browser cannot reach normally.

## Shipped: 0.4.37

- Keep typed text available to edit or retry after a failed or canceled turn.
  Successful text replies still stay in the transcript when playback fails.

## Shipped: 0.4.36

- Distinguish an expired Workspace credential from a lost write receipt.
  Reconnection remains manual; no live Google account was used in testing.

## Shipped: 0.4.35

- Calendar review rejects impossible wall-clock dates on the server and
  continues to bind approval to the exact reviewed times and offsets.

## Shipped: 0.4.34

- Failed speech-file mounts and empty downloads no longer look ready.
  A real voice turn still verifies the engine, beyond file checks.

## Shipped: 0.4.33

- Tested two-tap rolling echo estimation on three synthetic fixture pairs.
  It heard some quiet speech but kept falsely detecting echo changes.
  Full duplex remains off.

## Shipped: 0.4.32

- First-install preflight checks local Docker access before downloading. A
  successful check does not establish that the image will build on Umbrel.

## Shipped: 0.4.31

- Fixed compact phone reflow at 320 CSS px with 200% root text in Chromium.
  Native Android and iOS text scaling and keyboard behavior remain pending.

## Shipped: 0.4.30

- Tested two candidate prompt variants on both local models. Did not adopt
  either. A future comparison should preserve who said what, brevity and
  a dry, friendly acknowledgement, not just reduce repeated phrases.

## Shipped: 0.4.29

- Repetition lab recorded that both local models reuse "how can I assist you
  today" for most greetings and the same banter joke twice in five tries.
  Serious replies stayed distinct. No tone control shipped.

## Shipped: 0.4.28

- Compact phone deck after the conversation starts. Verified the reply, mic
  and composer fit without scrolling at 390x844 and 390x667; the full reactor
  still opens every new chat. Native handset layouts remain pending.

## Shipped: 0.4.27

- The recording limit can no longer send audio without an explicit tap.
  Verified live mic tracks close at the limit and only the explicit send
  uploads, on staged desktop and phone-size browsers.

## Shipped: 0.4.26

- Optional transcript editing can recover recognition mistakes without
  changing the normal tap-to-send flow. Tested with the staged local voice
  pipeline; native handset editing and speech still need on-device checks.

## Shipped: 0.4.25

- Prompt-layout checks now include common voice openers and everyday
  requests. Splitting context did not consistently improve results across
  the two model sizes; production stays unchanged.

## Shipped: 0.4.24

- A first browser voice turn passed through staged authenticated HTTPS on
  a simulated LAN. Actual Docker-engine runtime, native handset trust and
  Umbrel hardware checks remain separate.

## Shipped: 0.4.23

- Added a local TLS preflight and ran the authenticated LAN endpoint from
  staged Docker runtime files. Confirm the actual phone trusts the
  certificate and can reach your Umbrel before using the mic.

## Shipped: 0.4.22

- The optional Umbrel launcher no longer advertises a hosted model or an
  outdated versioned image. Its staged HTTP endpoint was tested; adding the
  actual dashboard card on Umbrel remains separate.

## Shipped: 0.4.21

- Added a local developer image smoke command and confirmed the staged
  x86-64 voice path on CPython 3.11. Real Docker-engine boot and actual
  Umbrel hardware still require verification.

## Shipped: 0.4.20

- Fixed a container startup blocker and added a regression check that boots
  the actual shipped file layout. Verify the actual rebuilt container and
  voice pipeline on the Umbrel before relying on it.

## Shipped: 0.4.19

- Added keyboard checks around microphone focus and manual reviews, plus
  dialog names and a narrow large-text review check. Native screen readers
  and physical devices still need their own testing.

## Shipped: 0.4.18

- Added a signed-in-only note-count readout and a synthetic browser test for
  note caps, removal, fresh chat and sign-out. Actual Google sign-in and
  production rule checks still require a dedicated test account.

## Shipped: 0.4.17

- Slow-turn feedback describes what the browser is still waiting for and
  keeps Cancel reply available. Detailed live progress still needs its own
  transport and timing work if it becomes useful.

## Shipped: 0.4.16

- Last-turn server timings are visible in the local status panel. Use these
  alongside the device preflight and a real microphone turn to diagnose slow
  stages. Target hardware measurements are still pending.

## Shipped: 0.4.15

- A focused first-turn test now separates basic 1.7B voice playback from a
  complete browser run. The first turn passed on a separate developer CPU
  backend; the longer run did not. Check actual Umbrel resources before
  trying the larger model.

## Shipped: 0.4.14

- A [prerecorded overlap probe](lab/barge-in/README.md) checked an echo
  subtraction candidate. It did not meet the interruption gate. Use tap or
  Escape in the app; explore better offline echo handling before any pilot.

## Shipped: 0.4.13

- Start fresh chat separates the current local conversation from saved notes
  and Workspace results. Confirming Forget drops previous chat context.
  Live signed-in behavior and native mobile checks remain separate.

## Shipped: 0.4.12

- Manual Workspace reports lost confirmations separately and does not retry
  an approved write. Added a Docs recovery path that points to the already
  created document. Still needs live verification under an approved test account.

## Shipped: 0.4.11

- Reran and expanded the [local Firestore rules test](lab/firestore/README.md).
  Live Google sign-in, production rules and actual browser account behavior
  are still separate from emulator verification.

## Shipped: 0.4.10

- The [dialogue lab](lab/dialogue/README.md#cold-and-warm-model-timing) now
  measures both local model sizes with and without short residency. Keep the
  existing memory-conscious policy until we can check the actual host.

## Shipped: 0.4.9

- A local reply can be canceled while preparing, waiting for text, or preparing
  audio. The browser drops late replies. Live engine resource use after a
  disconnect and recovery on the actual Umbrel are still on the test list.

## Shipped: 0.4.8

- Microphone permission, missing hardware and unavailable capture have
  separate recovery messages. Chromium denied/granted/revoked checks passed
  with a test mic; verify the OS/browser prompts on a physical phone.

## Shipped: 0.4.7

- Added playback fixtures and a second local verification pass in the
  [wake-word lab](lab/wake-word/README.md). Exact-phrase playback still
  matched, so no live detector or hands-free pilot. Explore playback gating
  offline before collecting any real mic data.

## Shipped: 0.4.6

- Local setup and reply failures now distinguish audio from model problems,
  without claiming a file-presence check verifies speech. Real hardware and
  permission-denial checks remain on the list.

## Shipped: 0.4.5

- Added a read-only host preflight and documented how to keep local settings
  during a Git update or rollback. The real host still needs to run its own
  preflight and voice test; the test machine does not represent its resources.

## Shipped: 0.4.4

- Manual Calendar review guards against shifted or ambiguous wall-clock
  times and shows the complete start and end offsets. Tested with simulated
  Calendar only. The actual Umbrel and live account checks stay separate.

## Shipped: 0.4.3

- The [dialogue lab](lab/dialogue/README.md) now measures both local model
  sizes on the same synthetic cases. Two prompt experiments did not justify
  changing production. Next compare more phrasings and seeds, and test cold
  and warm turns on the actual Umbrel.

This roadmap tracks the work, not release dates. “Verified” means the named
check actually ran. A passed test here is not proof that the same thing is
running on a specific Umbrel or connected to a real Google account.

## Shipped: 0.4.2

- Tap the core to interrupt and speak in the next turn; microphone access
  happens after playback stops. The browser will not start playback in a
  hidden tab. No open mic during speech, no wake-word activation.

## Shipped: 0.4.1

- [Offline wake-word lab](lab/wake-word/README.md) tests the candidate against
  intended and near-miss phrases without any microphone. The first detector
  still false-triggered under stricter settings. No production activation.

## Shipped: 0.4.0

- Actual microphone input trace, capture cancellation on Escape or tab hide,
  one-keystroke interruption during speech, and local setup recheck.
- [Voice-assistant landscape](LANDSCAPE.md) compares what to adopt, test or
  defer. The release remains local-first, foreground, English and chat-only.

## Shipped: 0.3.3

- Cleaner core screen, compact local status, autoplay with block recovery,
  and automatic bounded saved-note context for signed-in local chat.

## Shipped: 0.3.2

- Centered luminous core, real voice-state captions and compact transcript;
  responsive Chromium captures at 1440px, 390px and 320px.
- English butler-style local generation, tested on a greeting and a joke.
  No imitation of the film voice, no always-on mic, and no chat actions.

## Shipped: 0.3.1

- Original voice cockpit with an animated mic dial, distinct recording state,
  persistent speech/model readouts, and a responsive transcript and composer.
- Local 0.6B voice flow checked in desktop and phone-size Chromium, with layout
  and reduced-motion checks. No new cloud connection or installs.

## Shipped: 0.3.0

- English push-to-talk from browser to local Whisper, Ollama/Qwen3 and Piper.
- Tested a real model reply and audible browser playback with Qwen3 0.6B.
  Separately ran the voice backend with 1.7B, the recommended starting point
  when the server has around 4 GB available. See [Verification](VERIFICATION.md)
  for the browser memory limit in testing and the smaller-model fallback.
- Separate microphone/model status. Local chat has no Google write access or
  reminder tools. Manual Google operations require their own review.
- Documented desktop loopback and authenticated HTTPS home-network installs.

## Next: Verify the user's Umbrel install

- Measure available RAM and free disk while the usual apps are running;
  confirm the app and local model ports are free before installing.
- Start one local model, first from desktop and then from the phone on trusted
  LAN HTTPS. Test a real conversation; check consistency, playback, idle and
  peak resource use, and whether other Umbrel apps remain responsive.
- Check the stop/rollback steps. Record the actual model, device, test result
  and any issues; use the smaller model only if the bigger one is unsuitable.

## Then: Verify optional Google integrations, with an approved test account

- Verify Firebase sign-in, saved memory reload/deletion and account isolation.
- Check Calendar, Drive and Docs on expendable records. Cancel must do nothing;
  approval must match the exact named change, and replay must fail. Use Trash
  only for deletion. Do not give the chat model direct access to these actions.
- Keep this milestone separate from local voice and stop if sign-in or scopes
  cannot be verified. The project does not need a hosted model to reach it.

## Later: Improve the everyday experience

- Prioritize bugs from real installs before new features. Improve recovery
  after lost mic permission, expired sign-in, slow model warm-up or low RAM.
- Recheck accessibility and phone/desktop layouts after visible changes.
  Improve conversational context and latency against test prompts before
  expanding capabilities. Keep the app reporting what it actually did.

## Ideas backlog

Record every improvement idea here when it comes up, even if it isn't ready
for a release. Record the problem, the idea, and how to verify it. Update the
entry with its decision or release rather than deleting it. These are ideas,
not dates or commitments.

| Problem | Idea and what to verify | Status |
| --- | --- | --- |
| First mobile turn has a lot to fit on screen | Try a compact mic mode after the first successful turn; test that a reply and the mic fit on common phone heights at large text sizes. | Compact deck shipped in 0.4.28; browser large-text check passed in 0.4.31; native handset pending |
| Mic permission denied or revoked | Explain browser/device checks after a real rejection; test denied, revoked, and granted states. | Browser transitions verified; native OS and physical phone pending |
| Slow startup feels like a hang | Add honest waiting cues; distinguish transcription, local model warm-up and synthesis with real stage events if useful. | Wait cues and measured stage totals shipped; live stage events pending |
| Small models vary in useful replies and speed | Measure latency and test English multi-turn prompts and context recovery on the user's actual server. | Seeded baseline shipped; target-hardware results pending |
| The device cannot wake hands-free without changing its privacy model | Evaluate Home Assistant's [wake-word architecture](https://www.home-assistant.io/voice_control/about_wake_word/) and the [Linux voice satellite](https://github.com/OHF-Voice/linux-voice-assistant/). Only an opt-in prototype: visible mic indicator, physical mute, false-wake testing with household consent, no hot mic on the browser. | Always-on “Jarvis” requested. Off: own playback caused false starts in echo stress tests. Require an isolated-room gate before revisiting. |
| Speaking over Jarvis would be more natural than pressing stop | Compare non-overlapping tap/Escape interruption with true audio barge-in, echo cancellation and streaming per [Gemini Live controls](https://support.google.com/gemini/answer/15274899?hl=en-gb) and [ChatGPT Voice](https://help.openai.com/en/articles/20001274-chatgpt-voice). Test feedback and delayed replies without keeping the microphone active. | Tap/Escape tested; both fixed and rolling offline echo estimates tripped early; full duplex deferred |
| Voice latency on this Umbrel is unknown | Profile transcription, model and synthesis separately on target hardware. Follow [OpenJarvis efficiency evaluation](https://scalingintelligence.stanford.edu/blogs/openjarvis/) and measure cold/warm turns before any model prewarming. | Browser baseline, unloaded/warm lab and actual stage readouts recorded; NAS pending |
| Smart-home controls could make chat more useful | Home Assistant integration requested. Start with opt-in read-only status using narrow permissions; plan explicit review for each control action and test disconnect. | Future build; no Home Assistant access or controls in this release |
| Notes that surface in long conversations can become stale | Try a private per-thread reset and an account-only note-use indicator. Verify the local chat no longer sees old context after reset. | Reset and note-count indicator checked with local browser fixtures |
| Keyboard input should match the reference without accidental recording | Consider opt-in hold-to-talk; test that typing, focus changes and lost key-up cannot leave the mic running. Existing focused mic button works with Enter/Space. | Optional focused Space hold shipped in 0.4.57; separate Send required |
| Small models may overuse the same joke or title | Test a broader joke, greeting and serious-topic set on both local models; explore a tone control without changing the synthetic voice. | Repetition lab confirmed the repeated opener and banter joke on both models in 0.4.29; both 0.4.30 tone variants rejected; tone control still pending |
| Calendar time may be ambiguous during a clock change or when traveling | Offer a separate event time zone and an explicit earlier/later choice, with exact offsets in review. Verify both sequences on real devices before enabling. | Named zone and explicit occurrence choice shipped; skipped times remain blocked and native tests pending |
| A few browser layouts do not cover native mobile behavior | Check voice, audio interruptions, keyboard reflow, scrolling and large text on the actual Android/iOS browser. | Idea |

## Before each release

1. Update the [README](README.md) for what changed, any install or upgrade
   steps, limits, and rollback. Update this roadmap and the [change log](CHANGELOG.md).
2. Build/run the exact version. Run `npm test` and the relevant integration
   checks: local voice in a browser for voice/UI changes, LAN smoke for network
   changes, Firebase emulator for rules, and sampled Workspace checks for
   Google changes. Inspect the actual screen or output when it changes.
3. Reproduce bugs, fix them, and re-run the failing case and nearby regression
   tests. If an important check cannot run or fails, don't mark that outcome
   verified or release it as working. Record the missing check in
   [Verification](VERIFICATION.md).
4. Only hand off after the release checks pass for what's being claimed.
   Record tests run, bugs fixed, and what still needs a real install or account.
