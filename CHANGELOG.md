# Changes

## 0.5.17

- Add Joe (American English), an optional local Piper voice. The default
  voice, natural pace and household access setting are unchanged.

## 0.5.16

- Add an optional local Piper pace setting for slower spoken replies.
  Normal pace remains the default; show the configured pace in expanded status.
- Add two optional checksum-checked English Piper voices. Retain the original
  default voice and no weights in the release.
- Provide direct HTTPS household guest access as an opt-in for a trusted
  small LAN, without Firebase or Workspace. Jarvis login remains on by
  default. Keep the microphone manual and Ollama local-only.

## 0.5.15

- Stage a Family Hub/Yoyo community catalog package using verified
  v0.5.10 source and a separate private launcher. Add a loopback-only
  alternative. No live catalog was changed.

## 0.5.14

- Compare two official English Whisper sizes using the shipped offline
  transcription path. Keep the existing smaller default.

## 0.5.13

- Add a real-model cancellation check: wait for official 0.6B to load,
  cancel from the browser, and verify the next turn still works.

## 0.5.12

- Add an offline release ZIP verifier that checks file contents and
  executable flags against a commit before extraction.

## 0.5.11

- Add a check-only startup command. It reports safe configuration and
  speech-file status without listening for connections or contacting Ollama.

## 0.5.10

- Keep a recording briefly when the home app confirms it was not processed
  because it was busy. Retry only when the user asks.

## 0.5.9

- Add a two-browser contention check against one real local model. No
  model settings or busy behavior changed.

## 0.5.8

- Recover the recognized words after a direct voice turn times out in the
  model. Let the user edit and send the text without re-recording.

## 0.5.7

- Give direct voice time for both local stages. Distinguish a model timeout
  from a connection failure and keep the typed draft available.

## 0.5.6

- Reject an overlong current message instead of silently passing only its
  beginning. Keep typed drafts and edited transcripts intact.

## 0.5.5

- Measured short exact replies on the official 0.6B model. A trial hint
  improved formatting on two cases but introduced wrong facts. No live
  prompt or model setting changed.

## 0.5.4

- Check browser recording support before showing the microphone as ready.
  Keep typed chat and Piper playback available when recording is unsupported.

## 0.5.3

- The speech installer protects directories and symlinks at model paths.
  It leaves incomplete files in place unless a replacement passes checksum.

## 0.5.2

- Preflight flags rootless Docker, Docker Desktop and unreadable daemon
  networking metadata instead of counting a Unix socket as sufficient.

## 0.5.1

- Hold chat and Workspace when a requested setup recheck cannot verify the
  local app. Keep drafts and messages and offer a safe retry.

## 0.5.0

- Make a local setup recheck available on a healthy idle app. Refresh the
  file and model status without clearing the chat or draft.

## 0.4.99

- Verify live setup recheck recovers missing Whisper or Piper files without
  reloading the tab and clears old reply proof until the next real turn.

## 0.4.98

- Keep microphone input working if Whisper is installed but Piper is
  missing, and keep audio replies for typing when only Piper is installed.

## 0.4.97

- Measure the cost of keeping official 0.6B loaded on the test host. Keep
  the production unload-after-turn setting unchanged.

## 0.4.96

- Reject requests for invented Workspace receipts and suppress a narrow
  kind of misleading conditional action claim in model output.

## 0.4.95

- Show the installed model fingerprint when the local Ollama service
  supplies a valid digest. Keep that separate from proof of a reply.

## 0.4.94

- Make official Qwen3 0.6B the new-install default. Keep explicit 1.7B
  settings and instructions for choosing the larger model deliberately.

## 0.4.93

- Verify the actual official 0.6B model artifact, not only an imported lab
  quantization. Improve model-load diagnostics in the browser smoke test.

## 0.4.92

- Add an explicit local clipboard copy for the visible chat, useful before
  a reload. Saved notes, drafts and Workspace results are left out.

## 0.4.91

- Add quiet-overlap and changing-room stress cases to the offline voice
  probe. The stress gate still blocks live use.

## 0.4.90

- Compare two offline playback-similarity checks. They suppressed measured
  echo-only false flags but missed quiet overlap. Live interruption unchanged.

## 0.4.89

- Keep a direct voice recording briefly when required saved notes cannot
  load. Retry needs a tap and still checks notes, or discard the clip.

## 0.4.88

- Offer an editable transcript when a recorded turn is recognized but
  too long to answer. Never replay the audio or replace a typed draft.

## 0.4.87

- Explain a confirmed local context limit separately from an Ollama outage.
  No silent history trim or automatic retry.

## 0.4.86

- Measure a smaller context option against long local turns. Keep
  production at 2,048 after both models rejected a valid stress case.

## 0.4.85

- A detected server version change now holds Workspace controls as well
  as chat and warns what to copy before a page reload.

## 0.4.84

- Pause audio immediately if the tab is hidden while playback is starting.
  Keep a manual Play button instead of restarting automatically.

## 0.4.83

- Use a short greeting when the local model echoes the standard opening
  question. Keep useful replies and other prompts unchanged.

## 0.4.82

- Verify the Firefox voice path on authenticated, trusted fixture HTTPS
  without turning off certificate checks. No production change.

## 0.4.81

- Extend the Firefox smoke to record synthetic English speech from an
  isolated virtual microphone, transcribe it and play a real local reply.

## 0.4.80

- Add a Firefox loopback developer smoke test for mic discard, typed local
  replies and spoken playback. No browser, app or install default changed.

## 0.4.79

- Discard a recording when the browser interrupts its microphone track
  instead of letting that recording continue after mic audio resumes.

## 0.4.78

- Stop the install preflight on a machine outside the 64-bit x86 or ARM
  path before checking Docker or starting downloads.

## 0.4.77

- Add an opt-in text-reply setting. It keeps microphone input available
  and skips audio generation. The voice-first default is unchanged.

## 0.4.76

- Add an offline comparison of whether the local models distinguish a
  current correction from earlier chat and saved preferences. No prompt change.

## 0.4.75

- Keep recording and message sending off when local setup reports Ollama
  offline or the model missing. Recheck without losing a typed draft.

## 0.4.74

- Ordinary local and sample pages no longer allow browser requests to
  optional Google services. Complete Google setup retains its restrictions.

## 0.4.73

- Separate malformed Ollama discovery from a missing model and show
  recovery steps with the exact tag or local logs and RAM checks.

## 0.4.72

- Add a developer check for binary speech dependencies on Debian Bookworm
  and document what it does and does not prove for AMD64 and ARM64.

## 0.4.71

- Extend the disposable Firestore test to check the recent-notes query,
  account isolation and the result after deleting the newest note.

## 0.4.70

- Clarify how to choose and pull the same model before first boot, match a
  changed port throughout loopback setup and distinguish health from a reply.

## 0.4.69

- Separate the saved-memory write receipt from the list refresh result.
  Keep the draft when the write was not confirmed.

## 0.4.68

- Checking local setup refreshes the selected model and clears earlier
  model, speech and timing proof. A changed app version asks for a reload.

## 0.4.67

- Added an on-screen cancel button while Jarvis waits for microphone access.
  Cancel does not send anything, and releases a stream that arrives late.

## 0.4.66

- Quote the example LAN password field so Compose reads special characters
  literally. Existing working settings do not need to change.

## 0.4.65

- Compared a lab-only prompt for giving one practical first step. Results
  were mixed, so the live prompt did not change.

## 0.4.64

- Catch more falsely completed Workspace actions in generated replies,
  including curly apostrophes and simple passive receipts.

## 0.4.63

- Added a real Docker Compose render check for both install profiles without
  starting a daemon or reading the user’s private settings.

## 0.4.62

- LAN startup checks that the certificate covers the configured address,
  is current and matches its private key.

## 0.4.61

- Answer a few explicit Workspace how-to questions with verified in-app
  steps instead of model-generated directions or an action refusal.

## 0.4.60

- Tested a lab-only distinction between Workspace how-to questions and
  requests to perform a change. The candidate was not promoted.

## 0.4.59

- Show the selected local Ollama model separately from the app version and
  whether a real reply has verified the model. Text-only mode no longer
  shows a synthetic-voice disclosure.

## 0.4.58

- Keep local text chat available without speech files, without preparing
  an unusable audio receipt.

## 0.4.57

- Added a default-off keyboard mode: hold Space on the focused mic to
  record, release to stop, and send or discard separately.

## 0.4.56

- Show the time left in the 20-second capture window without changing
  how recordings stop or when they are sent.

## 0.4.55

- Manual Calendar can review a repeated local hour after the user chooses
  the earlier or later occurrence explicitly. Skipped hours stay invalid.

## 0.4.54

- Manual Calendar review can use a named event time zone different from the
  device. The review still shows exact UTC offsets before approval.

## 0.4.53

- Added a release check that catches version drift between the package,
  lockfile and current release docs. No change to runtime behavior.

## 0.4.52

- Show the running home app version in the expanded status, so an install
  or rollback can be checked without comparing layouts.

## 0.4.51

- Incomplete or invalid optional Google settings no longer keep the local
  voice app from starting. Connections explains what is disabled.

## 0.4.50

- Added a clean ZIP build check using the committed source and package lock,
  without relying on working-tree files or installed dependencies.

## 0.4.49

- Keep edits to a reviewed voice transcript if no reply comes back. The
  review reopens and waits for a manual retry or cancellation.

## 0.4.48

- Stop waiting for missing or invalid startup configuration and offer a
  manual retry without a full page reload. No capture or chat starts first.

## 0.4.47

- Offer a manual audio-only retry when local synthesis reports busy. It
  does not send the question back to the model or duplicate the transcript.

## 0.4.46

- Prevent overlapping local transcription, model replies and synthesis from
  separate tabs from running several engines at once. A busy response leaves
  the text reply available.

## 0.4.45

- Added an offline, read-only checksum check for existing Whisper and Piper
  files. The ordinary download command still repairs missing or damaged files.

## 0.4.44

- Calendar results show the device zone and each timed event’s actual
  starting offset. All-day dates are shown without a time conversion.
  New Workspace rows stay visible if the transcript was following results.

## 0.4.43

- The composer expands to show a short multiline draft in supporting
  browsers, including when the app restores text after a failed turn.

## 0.4.42

- Stop waiting for saved notes after 12 seconds. No message is sent to the
  model when that lookup stalls, and a typed draft is kept.

## 0.4.41

- First-install preflight checks free space on the local Docker data
  filesystem as well as on the source checkout.

## 0.4.40

- Tested a short offline wording change that explains who told the joke.
  Neither model met the adoption checks consistently. No live prompt change.

## 0.4.39

- The file-only wake lab rejects possessive and hyphenated phrase prefixes
  when preserved in the transcript. Wake remains off.

## 0.4.38

- Stop at startup with a specific setup error if the listening port and
  browser URL disagree or the loopback URL is incorrectly set to HTTPS.

## 0.4.37

- Preserve typed text after a failed or canceled turn, without appending a
  duplicate to the transcript or automatically resending it.

## 0.4.36

- Clear an expired Workspace connection after Google explicitly rejects it.
  Saved memory stays signed in. A rejected or unconfirmed write is not retried.

## 0.4.35

- Reject impossible calendar dates and unknown offsets during manual
  review instead of accepting dates that JavaScript may normalize.

## 0.4.34

- Speech readiness no longer reports empty, unreadable or directory
  placeholders as installed model files.

## 0.4.33

- Added a file-only comparison of a rolling and fixed playback reference.
  The rolling estimate still false-triggered on echo changes. Tap
  interruption remains unchanged.

## 0.4.32

- First-install preflight now distinguishes an installed Compose command
  from a reachable local Docker daemon and does not query remote contexts.

## 0.4.31

- Fixed clipped title and Send label on the compact phone deck when text is
  enlarged. The transcript still scrolls and the microphone remains tappable.

## 0.4.30

- Added two reproducible lab-only tone comparisons; both dropped the canned
  joke but conversational regressions kept both out of production.

## 0.4.29

- Added a wording-repetition lab for greetings, banter and serious topics on
  both local models. It confirmed repeated opener and banter phrasing; no
  production prompt change.

## 0.4.28

- On phone-width screens the voice deck now compacts after the first chat
  message: smaller reactor, no tagline, viewport-sized transcript. A fresh
  chat or sign-out restores the full deck.

## 0.4.27

- Recording that reaches the 20-second limit now closes the microphone and
  waits for an explicit Send recording instead of uploading by itself. Tab
  hide discards the held clip and it expires after one minute.

## 0.4.26

- Added a default-off transcript review for voice turns. The local server
  transcribes first; only explicitly approved text reaches the model. Cancel
  or leave the tab to discard the review. Existing typed drafts stay.

## 0.4.25

- Expanded the local dialogue lab with opener, greeting and practical
  reply checks and a split-context comparison. Both prompt layouts still
  missed exact-format cases, so the running assistant did not change.

## 0.4.24

- Added an isolated HTTPS LAN voice smoke test. It starts a real staged
  server and verifies authentication, secure browser capture, local
  transcription, model reply and speech playback. No runtime setting changed.

## 0.4.23

- Added an optional read-only LAN certificate check for the origin, hostname
  or IP, validity and key match. The check makes no network requests and
  does not establish phone trust or Docker permissions.

## 0.4.22

- Updated the optional Umbrel dashboard template to describe local inference
  and use a stable local image tag without pulling. The normal Compose setup
  does not need the dashboard launcher.

## 0.4.21

- Added an opt-in local Docker image smoke command for a disposable sample
  container and checked the staged voice runtime on CPython 3.11. The
  optional Docker command was not run against a working daemon here.

## 0.4.20

- Fixed Docker packaging: the runtime now includes the full built source
  folder rather than a stale list of modules. Added a staged-runtime server
  boot test and ran the real local voice browser suites from those files.

## 0.4.19

- Gave Connections, manual changes, saved memory and approval dialogs
  accessible names. Workspace review details can take keyboard focus, and
  large-text review controls wrap instead of crowding out the buttons.

## 0.4.18

- Signed-in users can see the number of saved notes included in the last
  model turn in local status. It reveals no note contents. Text-only mode
  keeps explicit feedback instead of overwriting it with a mic setup hint.

## 0.4.17

- Long waits now distinguish a pending local reply from audio that is still
  pending after text arrives. No estimated completion time, automatic retry,
  or extra progress request.

## 0.4.16

- The expanded status panel shows actual server durations for completed
  speech-to-text, local model and text-to-speech stages. No estimates or
  cloud telemetry, and no change to model or memory settings.

## 0.4.15

- Added a first-turn-only browser smoke path for constrained test hosts.
  It checks capture, transcription, a real reply and browser playback without
  claiming the rest of the browser suite passed. No production setting changed.

## 0.4.14

- Added a file-only overlap probe for speech during playback. Stable echo
  subtraction detected the louder fixture, but a changing echo caused a
  false trigger and a quiet speaker was missed. No full duplex or mic change.

## 0.4.13

- Added an explicit fresh-chat reset under local status. Confirming clears
  the chat and draft but not saved notes or Workspace results. Confirming
  a saved note removal now drops earlier turn context without clearing the
  visible transcript. Automatic recent saved notes still apply when signed in.

## 0.4.12

- Manual Workspace writes distinguish a known rejection from an unknown
  result. If confirmation is lost, the app points to the Google target
  instead of advising a retry. A partially confirmed Doc keeps its ID.

## 0.4.11

- Expanded the saved-memory emulator test to cover account isolation, list,
  deletion and invalid writes. The runner rejects non-loopback endpoints. No
  production Firebase rules, OAuth scopes or runtime behavior changed.

## 0.4.10

- Added an offline developer lab that compares unloaded and warm model
  turns and reports load, prompt and generation timings. No runtime change.

## 0.4.9

- Added Cancel reply and Escape while a local turn is preparing or processing.
  Late results do not display, and canceling spoken audio keeps text that
  already arrived. This is separate from discarding an unsent recording.

## 0.4.8

- Show a microphone permission or hardware problem as its own state, with
  recovery instructions and text chat still available. The app only retries
  microphone capture when the user taps the core again.

## 0.4.7

- Expanded the offline wake lab with simulated speaker playback and a
  local exact-phrase verifier. The verifier rejected near misses but accepted
  playback of the exact phrase. No wake word or background mic was enabled.

## 0.4.6

- Distinguish recording, local speech and local model errors. A short
  recording no longer reports a model failure, and speech generation failure
  leaves the text reply available. Rechecking reads current mounted files.
- Removed the unused chat-side action rendering path. Workspace actions
  still begin in their dedicated manual controls.

## 0.4.5

- Added a read-only Linux host preflight for first installation. It checks
  current TCP listeners, Docker Compose availability, available RAM and
  checkout disk space. The README now separates first install and Git
  upgrade/rollback, and protects existing environment files.

## 0.4.4

- The manual Calendar form shows the device time zone and the exact UTC
  offset of each reviewed time. Skipped and repeated local times are
  blocked rather than silently shifted or chosen. Sample reviews are
  labeled as making no Google changes. No new account scope.

## 0.4.3

- Added a file-only dialogue benchmark for both supported local model sizes.
  It records checks and response times for format, context, notes, tone and
  the chat-only boundary. No production prompt or model setting changed.

## 0.4.2

- Interrupt playback by tapping the core; current audio stops and is released
  before the app asks for the mic. The speaking cue describes the action.
- Moving the tab into the background stops active playback. A newly prepared
  reply waits for a tap if the tab is hidden. Stale playback events cannot
  replace the current voice state. No full-duplex or background capture.

## 0.4.1

- Added a separate, reproducible wake-word benchmark with checksum-verified
  optional model downloads and generated local fixtures. The first candidate
  falsely triggered on near-miss phrases, so it remains disabled. No new
  runtime capability, mic permission, Docker dependency, or cloud service.

## 0.4.0

- Added a live microphone waveform during an authorized recording. The
  browser samples the same stream for display; nothing extra is uploaded.
- Escape cancels pending permission or recording and stops speaking. Switching
  away during capture discards the unsent recording. The waveform and audio
  stream are released when capture stops or permission is withdrawn.
- Added context-sensitive local setup recheck and clearer waiting messages.
  No wake word, cloud inference, new account, or tool execution was added.
- Compared the public [voice-assistant landscape](LANDSCAPE.md) and logged
  the decisions and backlog in [ROADMAP.md](ROADMAP.md#ideas-backlog).

## 0.3.3

- Removed the duplicate app header and always-present replay/memory controls.
  Replies autoplay; a Play audio recovery appears only if the browser blocks
  playback. Local health is in a small expandable status line.
- Connections stays out of the way unless Google setup is available (or
  sample mode is enabled). Signed-in chats automatically get the latest
  bounded saved-note context without a checkbox or repeat prompt.

## 0.3.2

- Replaced the split cockpit with a centered, glowing J.A.R.V.I.S. core, an
  honest STANDING BY state, and a compact transcript below the microphone.
- Tuned the local model for a light English butler tone and dry banter. Piper
  keeps its original synthetic voice. No new tools, account or cloud service.
- Fixed transcript clipping after a narrow resize while retaining scrollback.
  Updated setup guidance, tests and the [ideas backlog](ROADMAP.md#ideas-backlog).

## 0.3.1

- Replaced the centered voice screen with an original cockpit-style display:
  a mic dial with an amber recording state and stop control, separate speech
  and model readouts, and a desktop transcript pane that stacks on phones.
- Fixed narrow-screen spacing, corrected the old cloud/sign-in fallback copy,
  and reset the visible mic state on sign-out. The desktop transcript follows
  new replies while you're at the bottom, without pulling you out of older text.
- Kept local-only speech and inference, reduced motion support, and separate
  manual review for Google changes. No install or credential changes.
- Added a [roadmap ideas log](ROADMAP.md#ideas-backlog). See
  [Verification](VERIFICATION.md) for checks and their limits.

## 0.3.0

- Added real local Qwen3 chat through Ollama, with speech recognized by Whisper
  and played aloud by Piper. Replaced the controlled model response from 0.2.1.
- Added a low-memory fallback, one-turn-at-a-time resource limits, and distinct
  local voice/model status. Documented how to stop the app without removing the
  model cache.
- Kept chat separate from changes to Google Workspace. Manual operations use
  one-use, exact-target review; no permanent deletion.
- Verification: real 0.6B voice in a phone-sized browser, real 1.7B voice at the
  backend, LAN security smoke, Compose config, and 20 automated tests. See
  [Verification](VERIFICATION.md) for boundaries and simulated Google checks.

### Documentation follow-up

- Added a roadmap and the per-release documentation, execution, bug-fix and
  regression-testing checklist. Linked the roadmap, change log and verification
  from the README. No application code, settings, or package version changed.
