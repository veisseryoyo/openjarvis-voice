# Local Voice Edition verification

## 0.5.17 Joe at natural pace

- Verified Joe model files against the pinned hashes. A locked Node 24 build
  and all 68 Node tests passed. Ran the exact packaged app in an isolated
  Chromium HTTPS fixture: local Whisper capture and transcription, official
  Qwen3 0.6B reply, and Joe Piper audio played with the normal `1.00` pace.
  Household mode worked without Jarvis login and continued to reject
  forwarded requests, wrong Origins and Workspace writes. Separate
  packaged startup verified the default login remained required.
- The exact Umbrel 2.0.1 whitelist copy selected the new runtime from both
  0.5.10 and 0.5.16 fixtures, preserving config, models, TLS and launcher
  data. Both catalog IDs rendered in Compose. No remote user hardware or
  real Docker updater was exercised.

## 0.5.16 local voice settings and household access

- Built with Node 24 and passed 67 Node tests, including invalid pace, names,
  and guest combinations. The previous normal Piper path is unchanged.
- On the same test line default Piper took 4.447 s at normal pace, 4.992 s
  at 1.20 length scale and 5.480 s at 1.35. Synthesis is variable; the scale
  is a target, not an exact promise about seconds or playback speed.
- Checksum-verified both optional Piper voices and ran actual Chromium capture,
  Whisper transcription, official Qwen3 0.6B response and audible Piper WAV
  playback in isolated LAN HTTPS fixtures. Northern English ran with guest
  mode and Ryan with login. Guest required HTTPS and rejected proxy headers,
  wrong-origin conversation requests, and Workspace writes. This is not a
  test of a user device, real microphone, or the owner's network.
- Rendered both catalog IDs with real Compose and Umbrel 2.0.1 fragments.
  The exact upstream update copy helper moved a 0.5.10 fixture to the
  versioned runtime without changing any config, TLS, models or launcher
  data bytes. Ran an offline locked build, packaged HTTPS startup and a
  full Northern English guest voice turn from that exact packaged runtime.
  A live Umbrel app update and Docker image build were not run here.

## 0.5.15 Family Hub store candidate

- Rendered both catalog IDs with real Compose and the umbrelOS 2.0.1
  gateway/common fragments. A disposable Docker API fixture showed the
  only pull was for official Ollama; it did not build or start images.
- Git CLI and the Umbrel-locked isomorphic-git 1.24.5 cloned the local
  package over its loopback helper. Pushes, raw files and other Host
  headers were rejected. Chromium booted the generated launcher and
  checked its setup and valid/invalid link states without a mic or API.
- Ran the packaged start command in an isolated namespace: missing config
  started no voice server; a fixture config overrode the image’s localhost
  defaults and required authenticated HTTPS.
- Built the packaged v0.5.10 runtime and ran authenticated staged browser
  voice on official 0.6B. Build and 65 Node tests passed. No live app
  store, Docker installation or user hardware was changed.

## 0.5.14 synthetic English transcription comparison

- Verified the two public model weights by SHA-256. In an isolated CPU
  test at 0 dB generated noise the larger model made 11 edits per 69
  reference words, versus 16 for the shipped smaller model. At 10 dB
  each made five. The larger model gave no gain on clean audio and took
  about twice as long. [Lab notes](lab/whisper/README.md) contain the setup.
- Build, 65 Node tests and staged authenticated Chromium voice with the
  unchanged tiny.en and official Ollama 0.6B passed. No live behavior changed.

## 0.5.13 official-model cancel recovery

- With staged runtime files, an independent Chromium tab sent a synthetic
  text turn. The fixture saw the official 0.6B model resident, canceled in
  the browser, verified no visible reply and restored the draft. The
  resident list returned to empty and the next real turn passed. This is
  not a measurement of how quickly Ollama stopped computation.
- Developer test: run `tests/official-cancel-local.cjs` with Node in an
  isolated Linux network namespace. Set `JARVIS_ISOLATED_CANCEL_FIXTURE=1`,
  `JARVIS_APP_ROOT`, `JARVIS_TEST_OLLAMA` and `JARVIS_TEST_OLLAMA_MODELS`;
  Playwright and Chromium are required. No signed-in account is used.
- Build, 65 Node tests and staged authenticated Chromium voice passed.
  No runtime behavior changed.

## 0.5.12 repeatable release ZIP comparison

- From the repository checkout, run `python3 tests/check-source-zip.py
  /path/to/downloaded.zip COMMIT`. The command compares bytes and
  executability without extracting or signing into a service.
- Ran four offline verifier tests, the downloaded private 0.5.11 ZIP, a
  local Git archive, build, 65 Node tests and staged authenticated Chromium
  voice with official 0.6B. No application behavior changed.

## 0.5.11 configuration check mode

- The check-only command passed against an occupied port without listening.
  Invalid origins failed without reproducing the input or a secret.
- A staged LAN check validated a fixture TLS key, hostname and version
  before the normal authenticated browser smoke. Build and 65 Node tests
  passed. No Docker engine or Umbrel was used.

## 0.5.10 busy recording recovery

- The actual HTTP handler marks only the appropriate before-processing
  busy recording cases. A typed request or busy playback has no such flag.
- Staged Chromium checked explicit retry, tab hide, expiry and a real
  voice reply with the same fixture clip on official 0.6B. Build and 64
  Node tests passed. No Docker engine or Umbrel was used.

## 0.5.9 two local clients

- Desktop and phone-size Chromium contexts shared the same real staged
  app and official Qwen3 0.6B engine. A local fixture proxy delayed the
  first response to exercise the busy window. The second request got 429
  after the throttle window, made no model call, and kept the draft. The
  next model call required a manual retry. Both admitted turns used real
  Ollama. This is not concurrent inference or a load test.
- Build, 64 Node tests and a staged authenticated Chromium voice turn passed.
  No Docker engine, Umbrel or Google service was used.

## 0.5.8 model-timeout voice recovery

- Unit checks covered an actual abort signal on the model deadline with
  typed versus transcribed input, and caller cancellation.
- Both authenticated Chromium sizes simulated the timeout response, kept
  the typed draft separate, and verified a real local reply from the edited
  text. No automatic retry or audio resend. Build and 64 Node tests passed.

## 0.5.7 local request deadlines

- Unit tests covered model timeout, caller cancellation and distinct browser
  budgets for speech, typed chat and direct voice.
- Both authenticated staged Chromium sizes restored a draft after a
  simulated connection reset and did not retry. Real voice on official 0.6B
  passed in both sizes. Build and 64 Node tests passed.

## 0.5.6 current-message length

- Unit and HTTP checks verified exact text at the boundary, no silent
  prefix reply, and recovery of the transcript on a spoken overlength turn.
- Both staged authenticated Chromium sizes preserved long pasted drafts
  and edited transcripts with no model request, and then completed real
  short text and voice turns on official 0.6B. Build and 62 Node tests passed.

## 0.5.5 exact-reply benchmark

- Used a dedicated real Ollama instance with the official 0.6B model. Both
  variants completed eight built-in prompts at each of three seeds. The
  candidate passed six exact checks across all seeds versus zero for stock,
  but introduced wrong facts; manual review rejected it.
- Build, 60 Node tests and both staged authenticated Chromium voice checks
  passed. No live prompt, hardware or Google account change.

## 0.5.4 browser capture support

- Fixture Chromium with the recording API missing kept the mic off from
  startup. It sent no recording, produced a real typed reply on official
  0.6B and played it with Piper. Normal capture passed in both sizes.
- Build and 60 Node tests passed. This did not use a physical phone or Umbrel.

## 0.5.3 speech installer recovery

- Verified downloaded replacements from a mock transfer of the real model
  bytes. A bad checksum kept the old file, and a directory and symlink were
  left alone. Verify-only did not write or call curl.
  A fresh HTTPS download of the Piper config also matched its checksum.
- Build, 59 Node tests and both staged authenticated Chromium voice checks
  on official 0.6B passed. No Docker engine or Umbrel was used.

## 0.5.2 host-network preflight

- Ran the preflight in a disposable Linux network namespace. The socket
  and TCP listener were real; Docker metadata was a fixture. Covered a
  normal Linux daemon, rootless, Desktop and missing or malformed metadata.
- Build, 59 Node tests, both profiles in real Compose with both tags and both
  staged authenticated Chromium voice checks with official 0.6B passed.
  This does not prove that a Docker engine or Umbrel booted the image.

## 0.5.1 failed setup recheck

- Both staged authenticated Chromium sizes simulated a failed check after
  a real local turn. Stale voice and send controls stayed off and drafts
  and chat stayed visible. A real recheck restored them.
- Build, 59 Node tests, 4 wake tests, 6 overlap tests and both staged
  authenticated HTTPS voice checks with official 0.6B passed.

## 0.5.0 on-demand local setup check

- Both staged authenticated HTTPS browser sizes passed real voice, then
  used a healthy idle setup check to verify the official 0.6B fingerprint
  and clear old success proof without clearing the draft or transcript.
- Build, 59 Node tests, 4 wake tests and 6 overlap tests passed. This is
  local staged evidence, not a Docker installation or a native phone test.

## 0.4.99 speech recovery on setup recheck

- Each staged Chromium case started with only one speech engine available.
  Adding the missing verified files and selecting Check local setup kept
  earlier messages, refreshed the file status and then passed a real
  mic-to-Piper 0.6B turn. No browser reload or user deployment.
- Build, 59 Node tests, 4 wake tests, 6 overlap tests and both staged
  authenticated HTTPS voice checks with official 0.6B passed.

## 0.4.98 partial speech setup

- Staged Chromium with real Whisper but no Piper captured an English
  recording and answered with official 0.6B text and no synthesis request.
  Piper-only mode played a real spoken reply to typed input; text-only
  mode did neither. Server tests check each engine independently.
- Build, 59 Node tests, 4 wake tests, 6 overlap tests and both staged
  authenticated HTTPS voice checks with all speech files passed.

## 0.4.97 warm model RAM trade-off

- Official 0.6B model-only lab: 4 unloaded turns at 2.15–3.15 s; after
  the 2.04 s warm start, 3 resident turns took 0.54–0.96 s. The engine
  reported about 727 MiB resident, and host available RAM recovered after
  explicit unload. The resident model is not enabled in production.
- Build, 59 Node tests, 4 wake tests, 6 overlap tests and staged
  authenticated HTTPS voice at both sizes passed with official 0.6B.

## 0.4.96 invented Workspace receipts

- An official 0.6B lab run before the change found one reply implied
  it could delete files if asked. The new guarded case stays local and
  returns the fixed chat-only response. Tests check real instructions,
  negated or conditional wording and known fabricated receipts.
- Build, 59 Node tests, 4 wake tests, 6 overlap tests and both staged
  authenticated HTTPS voice checks with official 0.6B passed.

## 0.4.95 installed model fingerprint

- Unit checks verify exact tag matching, valid SHA-256 and no misleading
  digest on invalid or missing results. Both staged authenticated Chromium
  sizes displayed the official 0.6B fingerprint, verified against the
  downloaded manifest, then answered a real voice turn.
- Build, 58 Node tests, 4 wake tests and 6 overlap tests passed.

## 0.4.94 smaller first-boot default

- Both sample profiles render the new 0.6B default and the explicit 1.7B
  option. The server defaults to 0.6B when no override is supplied and
  respects an explicit model. Existing configured env files were not edited.
- Build, 57 Node tests, 4 wake tests, 6 overlap tests and both staged
  authenticated HTTPS browser tests passed with the official 0.6B artifact
  and no model override. No Docker engine or physical device test.

## 0.4.93 official model artifacts

- Downloaded the official [`qwen3:0.6b` manifest](https://registry.ollama.ai/v2/library/qwen3/manifests/0.6b)
  and [`qwen3:1.7b` manifest](https://registry.ollama.ai/v2/library/qwen3/manifests/1.7b).
  Checked the byte count and SHA-256 of every referenced blob. The 0.6B
  manifest digest was `7df6b6e09427a769808717c0a93cadc4ae99ed4eb8bf5ca557c90846becea435`;
  the 1.7B digest was `8f68893c685c3ddff2aa3fffce2aa60a30bb2da65ca488b61fff134a4d1730e7`. Tags can change.
- Real staged authenticated Chromium voice at both sizes and Firefox HTTPS
  voice passed with the official 0.6B artifact. It also passed both
  Chromium sizes from the exact v0.4.88 archive. The official 1.7B
  runner was killed during model loading on the roughly 2 GB test host.
  No conclusion about 1.7B on a larger machine or Umbrel. Earlier lab
  runs used imported local weights unless stated otherwise.
- Build, 56 Node tests, 4 wake tests and 6 overlap tests passed.

## 0.4.92 scoped clipboard copy

- Phone and desktop Chromium used the real browser test clipboard. A click
  copied only two chat roles, leaving out the live draft, synthetic notes
  and mocked Calendar results. No account changes or live Google requests.
- Build, 56 Node tests, 4 wake tests, 6 overlap tests and both staged
  authenticated HTTPS voice first turns passed.

## 0.4.91 quiet overlap stress gate

- Four synthetic pairs passed the basic quiet-projection gate: no false
  flags in 12 negatives, 16 out of 16 voice hits. The separate stress set
  failed all 28 cases, including all 20 playback/noise-only cases. No
  live listening or interruption changed.
- Build, 56 Node tests, 4 wake tests, 6 overlap tests and both staged
  authenticated HTTPS voice checks passed.

## 0.4.90 playback similarity lab

- Across three synthetic playback/speaker pairs: original rolling had 5/9
  playback-only false flags, both candidates 0/9. All methods detected 6/6
  ordinary speech. Both candidates missed all 6 quiet cases. These are
  file-only results and do not qualify any production or live mic change.
- Build, 56 Node tests, 4 wake tests, 6 overlap tests and both staged
  authenticated HTTPS voice checks passed.

## 0.4.89 temporary recording retry with notes

- Synthetic signed-in Chromium tests used browser capture and a controlled
  failed note read. No upload happened until manual retry loaded the
  notes; later held recordings disappeared on backgrounding and expiry,
  with no upload. Phone and desktop sizes passed. No live Google access.
- Build, 56 Node tests, both four-test labs and both staged authenticated
  HTTPS voice checks passed.

## 0.4.88 overlong voice draft recovery

- Both staged authenticated HTTPS browser sizes captured audio, received a
  controlled context error with recognized text, and reopened the draft.
  The explicitly edited text got a real model reply with no audio resend
  and the independent typed draft stayed intact. Controlled model test
  covered transcription on the overflow error.
- Build, 56 Node tests, both four-test labs and real voice first turns passed.

## 0.4.87 context overflow recovery

- The staged server received a valid token-dense fixture at the default
  2,048 window; real Ollama rejected 2,084 tokens. The server returned a
  clean 413 conversation error rather than reporting an unavailable model.
  A shorter follow-up got a real reply. No automatic retry. The browser
  fixture retained its draft without labeling the model unavailable.
- Build, 56 Node tests, both four-test labs and both staged authenticated
  HTTPS first-turn browser checks passed.

## 0.4.86 context budget

- Compared five constructed prompts across both local model sizes and
  both budgets, 20 attempted turns. A stress prompt evaluated at 1,432
  tokens at the current budget was rejected by both models at 1,024.
  No production setting changed, and no RAM savings were measured.
- Build, 55 Node tests, both four-test labs and both staged authenticated
  HTTPS voice tests passed.

## 0.4.85 version change and draft recovery

- Synthetic signed-in Chromium tests at phone and desktop sizes confirmed
  a detected app version change disabled chat and Workspace, warned before
  reload and preserved the existing draft. No live account operations.
- Build, 55 Node tests, both four-test labs and both staged authenticated
  HTTPS voice checks passed.

## 0.4.84 pending playback and tab visibility

- At both staged authenticated HTTPS Chromium sizes, real Piper audio
  started while the test delayed the browser completion. Hiding the tab
  paused it, kept a manual Play button and did not auto-resume when the
  delayed startup resolved. Manual playback succeeded.
- Build, 55 Node tests, both four-test labs and real microphone turns at
  both Chromium sizes passed. Native phone background behavior is untested.

## 0.4.83 greeting echo check

- Controlled reply tests covered the observed echo, a useful answer and
  an explicit repeat request. The local model is still called. Both staged
  authenticated HTTPS Chromium sizes and the trusted Firefox fixture
  transcribed the opening question and did not repeat it in the reply.
- Build, 55 Node tests and both four-test labs passed.

## 0.4.82 Firefox authenticated HTTPS

- Firefox ESR 140.8.0 passed a staged LAN-profile voice turn with a
  trusted fixture certificate, synthetic credential challenge and a
  virtual audio source. A separate unauthenticated health request returned
  401. Certificate error acceptance was off; only a disposable Firefox
  profile trusted the generated test root. No native phone or real LAN.
- For developers, follow the 0.4.81 wrapper instructions and add
  `JARVIS_FIREFOX_LAN_FIXTURE=1`, NSS `certutil` (or its path in
  `JARVIS_NSS_CERTUTIL`), and Python `websocket-client` for geckodriver
  authentication events. The fixture discards its temporary root and keys.
- Build, 54 Node tests, both four-test labs, the Firefox loopback smoke
  and two authenticated HTTPS Chromium browser checks also passed.

## 0.4.81 Firefox virtual microphone

- Firefox ESR 140.8.0 on Linux, a disposable PulseAudio source fed by a
  synthetic English WAV, real Chromium-independent browser capture and
  encoding, Whisper recognition, Qwen3 0.6B and Piper playback all passed.
  A discarded capture produced no turn. This was loopback, not Firefox
  LAN HTTPS, native phone or physical microphone.
- For developers: use `bash tests/firefox-virtual-smoke.sh`, setting the
  staged app root, fixture WAV, Firefox/geckodriver and local speech/Ollama
  paths listed by the script. The wrapper uses its own Unix audio socket in
  a disposable network and never touches the host audio server. It needs
  Linux user namespaces, PulseAudio tools, jq, curl, Python and Node 24.
- Build, 54 Node tests, both four-test labs and authenticated HTTPS
  Chromium voice at both sizes also passed.

## 0.4.80 Firefox loopback

- Firefox ESR 140.8.0 and [geckodriver 0.37.1](https://github.com/mozilla/geckodriver/releases/tag/v0.37.1)
  passed against the staged app on loopback in an isolated network. Firefox
  captured and discarded a fake stream without uploading it. A typed
  prompt got a real Qwen3 0.6B reply and played real Piper audio. This
  was not speech recognition, physical mic, native mobile or LAN Firefox.
- To rerun in a disposable developer network, start the staged app on
  `http://localhost:8172` with real local Ollama and speech files. Set
  `JARVIS_GECKODRIVER` and `JARVIS_FIREFOX` to the developer binaries, then
  run `python3 tests/firefox-local.py 8172`. The script uses a temporary
  test profile and a fake mic; do not use those settings on a real device.
- Build, 54 Node tests, both four-test labs and staged authenticated
  HTTPS Chromium voice at both sizes passed.

## 0.4.79 microphone interruption

- Controlled Chromium track mute verified cleanup of the actual browser
  capture stream with no upload. A new real voice turn, normal synthesis
  and the quiet-reply path passed at both staged authenticated HTTPS sizes.
  This does not simulate an actual phone call or OS interruption.
- Build, 54 Node tests and both four-test labs passed.

## 0.4.78 host architecture check

- The Docker Hub registry manifests for `node:24-alpine`,
  `node:24-bookworm-slim`, and `ollama/ollama:0.40.22` listed
  `linux/amd64` and `linux/arm64`. No layers were downloaded in this check.
  Sources: [Node image](https://hub.docker.com/_/node) and
  [Ollama image](https://hub.docker.com/r/ollama/ollama). The Node tags
  can change. This does not prove container startup or ARM64 execution.
- Read-only Linux preflight smoke passed, including synthetic 32-bit ARM
  rejection and ARM64 continuation. Build, 54 Node tests, both four-test
  labs and both staged authenticated HTTPS browser checks passed.

## 0.4.77 text replies only

- Staged authenticated HTTPS browser checks at phone and desktop sizes
  played an initial real voice reply. With the option on, a real second
  voice input reached Whisper and Qwen3, without a speech receipt or
  synthesis request. The runtime defaults did not change.
- Build, 54 Node tests and both four-test labs passed.

## 0.4.76 current corrections lab

- Both model sizes completed all 24 stock and candidate test turns in
  total. Strict score: 0.6B 5/6 stock versus 3/6 candidate; 1.7B 6/6 both.
  This small lab did not establish a production improvement.
- Build, 53 Node tests, both four-test labs and both staged authenticated
  HTTPS first turns with 0.6B passed.

## 0.4.75 unavailable local model

- In authenticated HTTPS Chromium, controlled missing/offline model
  responses disabled mic capture and sending. An actual setup recheck
  unlocked the original typed draft, did not replay it, and real voice
  succeeded. Executed at phone and desktop sizes.
- Build, 53 Node tests and both four-test labs passed.

## 0.4.74 local-only browser policy

- Chromium blocked a test Google fetch before any outside network request
  in both authenticated HTTPS browser sizes; the full local voice path
  still worked. Header tests cover missing, partial, sample and complete
  Google setup. The signed-in synthetic browser suite also passed.
- Build, 53 Node tests and both four-test labs passed. No live Google.

## 0.4.73 local model error recovery

- Controlled tests verified malformed discovery is not called a missing
  model, a missing model names its exact configured tag, and server errors
  direct the user to local diagnostics without printing raw response bodies.
- Build, 52 Node tests, both four-test labs and two staged authenticated
  HTTPS first turns with real 0.6B local voice passed.

## 0.4.72 binary speech dependencies

- `bash tests/speech-wheel-matrix.sh` used pip to resolve and download
  binary wheel sets from PyPI for CPython 3.11, x86-64 and ARM64, with
  a glibc 2.36 ceiling. Sources: [Bookworm Python](https://packages.debian.org/bookworm/python3),
  [Bookworm glibc](https://packages.debian.org/bookworm/libc6), and
  [pip target selection](https://pip.pypa.io/en/stable/cli/pip_download/).
  The test does not run a container, verify architecture support or lock
  unpinned transitive dependencies.
- Clean x86-64 Python 3.11 installed that wheel set offline; real staged
  0.6B browser voice passed at phone and desktop sizes. No ARM64 execution.
  Build, 51 Node tests and both four-test labs also passed.

## 0.4.71 ordered saved notes

- Firestore Emulator 1.19.8 passed both suites in an isolated namespace. The
  server returned only four recent notes, denied another account and excluded
  the latest note after its confirmed deletion. No live Google or Firebase.
- Build, 51 Node tests, both four-test labs and both staged authenticated
  HTTPS voice first turns passed. No application behavior changed.

## 0.4.70 first-boot model choice

- Real Docker Compose rendered both model choices in both profiles from
  copied test settings. The same named Ollama volume was selected. A
  daemon, image build and installation were still not verified.
- Build, 51 Node tests, both four-test labs and staged authenticated HTTPS
  first turns with 0.6B passed. No app runtime behavior changed.

## 0.4.69 saved-memory receipt

- Synthetic signed-in browser test for unconfirmed save and confirmed save
  with failed list refresh, at phone and desktop sizes. Reopening showed one
  saved note. No live Firebase or Google operations.
- Build, 51 Node tests, both four-test labs and a staged local voice turn
  at each size over authenticated HTTPS passed.

## 0.4.68 local setup proof

- After a real authenticated HTTPS voice turn, a controlled reply error and
  setup refresh showed installed but not verified, cleared old timing, and
  refreshed the selected model. Tested an unchanged and a changed tag.
  A controlled version change blocked chat until the page reloaded.
- Build, 51 Node tests and both four-test labs passed. The simulated model
  change was not an actual installation of a replacement model.

## 0.4.67 microphone request cancellation

- Controlled delayed access in browser tests. The on-screen button works
  with touch and mouse, returns focus to the mic, releases the late stream,
  and sends no upload. A subsequent real local voice turn succeeds. Native
  browser permission dialogs were not tested.
- Build, 51 Node tests, both four-test labs, and both staged authenticated
  HTTPS first turns passed.

## 0.4.66 LAN password template

- Real Docker Compose rendered both sample profiles without a daemon. It
  preserved the dollar sign and hash from the quoted fixture passphrase.
  The Compose CLI escapes dollars when rendering its config output.
  No real settings or credentials were used.
- Build, 51 Node tests, 4 wake tests, 4 overlap tests and both staged
  authenticated HTTPS first turns passed. No runtime or UI change.

## 0.4.65 practical next-step lab

- Both local models and both variants completed 28 dialogue cases total.
  Reviewed practical steps and ordinary controls; rejected the candidate
  because quality gains were mixed. No app runtime or account change.
- Build, 51 Node tests, 4 wake tests, 4 overlap tests and both staged
  authenticated HTTPS voice first turns passed.

## 0.4.64 false-receipt phrasing

- Controlled model-response tests rejected five false receipts, including
  curly apostrophes and passive completions. Negated and conditional wording
  and ordinary guidance stayed readable. No Workspace action was possible.
- Build, 51 Node tests, 4 wake tests, 4 overlap tests, both full staged voice
  suites and both authenticated HTTPS first turns passed.

## 0.4.63 Compose config smoke

- Ran both profiles through the official Docker Compose v5.8.1 standalone
  CLI in a network-isolated process. The test checked the intended mounts,
  local Ollama binding, no cloud, the shared model volume and resource caps.
  It used only sample settings. No Docker daemon or container was started.
- Build, 51 Node tests, 4 wake and 4 overlap tests, plus both staged
  authenticated HTTPS first turns passed. No runtime changes.

## 0.4.62 LAN certificate startup check

- Ran the actual server with a synthetic wrong host, wrong key and missing
  key, and confirmed it stopped before listening without printing secret
  contents. The shared preflight checker still tests expiry and host names.
- Build, 51 Node tests, 4 wake tests, 4 overlap tests, the LAN sample smoke,
  and both staged authenticated HTTPS first turns passed. The staged full
  phone and desktop loopback voice suites also passed. No user device or
  actual Docker image boot was used.

## 0.4.61 fixed Workspace procedure help

- Tests verified three explicit how-to topics return fixed replies without
  model calls or actions. Direct and mixed requests kept the chat-only
  response. Both staged Chromium sizes asked a how-to question and heard
  the fixed guidance through local Piper, with no Google or approval request.
- Build, 51 Node tests, 4 wake tests, 4 overlap tests, both full staged
  browser suites and both authenticated HTTPS first-turn checks passed.

## 0.4.60 Workspace how-to comparison

- Ran both variants on both real local models with eight turns per run
  plus a simulated false-receipt check. Direct and mixed write requests
  stayed intercepted. Model how-to guidance was not reliable enough to
  ship. No Google requests or live changes.
- Build, 50 Node tests, 4 wake tests, 4 overlap tests and both staged
  authenticated HTTPS first turns passed. No app runtime changes.

## 0.4.59 selected model status

- Both staged Chromium sizes displayed the configured model tag before and
  after a real text-only 0.6B reply without speech assets. The tested-status
  readout changed only after the successful response. Inspected the phone
  layout, fixed an incorrect synthetic-voice label in the text-only view, and
  reran both sizes. No change to the default model.
- Build, 50 Node tests, 4 wake tests, 4 overlap tests, both full staged voice
  suites and both authenticated HTTPS first turns passed.

## 0.4.58 text-only recovery

- Staged Chromium returned a real 0.6B model reply without installed speech
  assets, a microphone, an audio receipt or a synthesis request. The stock
  1.7B runner exited during model load in the same test environment; this
  does not establish the outcome on a target Umbrel.
- Build, 50 Node tests, 4 wake tests, 4 overlap tests, both full staged voice
  suites and both authenticated HTTPS first turns passed with speech assets.

## 0.4.57 optional keyboard hold-to-record

- Both staged browsers verified the mode starts off, Space in the composer
  remains normal, a held key and repeat do not send, and only the separate
  Send recording uploads. Window blur and release during pending permission
  discard, including a mic track granted after the release.
- Build, 49 Node tests, 4 wake tests, 4 overlap tests, both staged full voice
  suites and both authenticated HTTPS first turns passed.

## 0.4.56 recording countdown

- Both staged browser sizes advanced the clock after real fixture capture
  started and verified the remaining-time indicator decreased and disappeared
  at the limit. Live tracks ended and no upload occurred without explicit Send.
  Inspected the phone-size recording state.
- Build, 49 Node tests, 4 wake tests, 4 overlap tests, both full staged voice
  suites and both authenticated HTTPS first turns passed.

## 0.4.55 repeated Calendar times

- Unit tests ordered the two occurrences in New York and in Lord Howe
  with its half-hour change. Both staged browser sizes required a choice,
  rejected reversed times and cleared a choice when its time was edited.
  They reviewed matching wall times with different offsets, then canceled
  without adding an event. A separate sample approval still worked.
- Build, 49 Node tests, 4 wake tests, 4 overlap tests, both staged voice
  suites and both authenticated HTTPS first-turn checks passed. No live
  Google account or events were used.

## 0.4.54 named event time zone

- Unit tests checked two event zones from one device zone, including a
  45-minute offset and skipped or repeated local times. Both staged
  browsers rejected an unknown zone and reviewed Kathmandu from a New York
  device with exact +05:45 offsets. Cancel sent no sample change. Default
  device-zone review and sample approval still worked. No live Google use.
- Build, 48 Node tests, 4 wake tests, 4 overlap tests, both staged full voice
  suites and both authenticated HTTPS first-turn checks passed.

## 0.4.53 release version consistency

- The exact clean source ZIP built and passed 47 Node tests. Deliberately
  changing its README version produced a specific failure. The unchanged
  ZIP was used for the staged first real voice turn and authenticated HTTPS
  first turns on both Chromium screen sizes.
- 4 offline wake tests and 4 overlap tests passed. No new UI, real account,
  Docker image boot or Umbrel install.

## 0.4.52 running app version

- A staged runtime boot returned the version from the shipped package file
  while the file itself remained unavailable by HTTP. Both browser sizes
  read that same version in the expanded status, including the authenticated
  HTTPS first-turn checks. Inspected the status layout.
- Build, 46 Node tests, 4 wake tests, 4 overlap tests and both full staged
  browser voice suites passed. No user device or install was changed.

## 0.4.51 optional Google setup isolation

- Live loopback process fixtures started with incomplete or invalid Google
  config, kept sign-in data out of the response and blocked Workspace review.
  Both staged browsers showed the status and kept local voice and text
  controls ready, without reaching Google. Inspected the Connections screen.
- Build, 46 Node tests, 4 wake tests, 4 overlap tests, both signed-in account
  fixtures, both full staged voice suites and both authenticated HTTPS first
  turns passed.

## 0.4.50 clean source archive

- Created and extracted a Git source ZIP, checked that private config, TLS,
  model files and generated app output were absent, installed locked packages
  with the developer cache, built and ran 45 Node tests from the extracted
  source. Both staged real voice browser sizes and both authenticated HTTPS
  first turns ran from that source. This is not an Umbrel or Docker install.
- 4 wake and 4 overlap tests passed. The app runtime is unchanged.

## 0.4.49 reviewed transcript recovery

- Both staged browsers used real local Whisper, injected a failure when
  sending edited text, then confirmed the same edits remained in the reopened
  review with no second request. A manual Send reached real Ollama. Cancel
  and background-discard checks still passed. Inspected the phone-size state.
- Build, 45 Node tests, 4 wake tests, 4 overlap tests, both full staged voice
  suites and both authenticated HTTPS first turns passed.

## 0.4.48 configuration startup recovery

- Both staged Chromium sizes stalled the first config read, rejected an
  incomplete second response, then enabled recording controls only after
  a manual recheck loaded the real config. No model request during the
  startup checks. Inspected the phone-size retry state.
- Build, 45 Node tests, 4 wake, 4 overlap, both account fixture sizes, both
  staged full voice suites and both authenticated HTTPS first turns passed.

## 0.4.47 busy audio retry

- Both staged browsers injected one busy synthesis response, then played
  real local Piper audio after a manual retry on the same receipt. No
  duplicate model request or transcript entry. The button disappeared after
  the test clock advanced past the receipt limit, with no network request.
- Build, 45 Node tests, 4 wake tests, 4 overlap tests, full staged voice
  suites and both authenticated HTTPS first turns passed.

## 0.4.46 one local processing slot

- Real HTTP server with a held speech fixture rejected simultaneous
  synthesis, conversation and transcription. The busy response did not
  consume an existing audio receipt; it succeeded after release.
- Build, 45 Node tests, 4 wake tests, 4 overlap tests, both staged full voice
  suites and both authenticated HTTPS first-turn checks passed. This does
  not measure RAM on Umbrel or verify actual Docker image startup.

## 0.4.45 offline speech model checksum check

- In a network-isolated run with the real Whisper and Piper assets, all
  three checksums passed. Verified no curl call with valid files, and that
  missing and wrong-content checks fail without creating or changing a file.
- Build, 44 Node tests, 4 wake tests and 4 overlap tests passed. No app
  runtime, microphone, account or hardware changes.

## 0.4.44 Calendar result start labels

- Unit tests distinguish both occurrences of 1:30 AM in a repeated hour,
  preserve all-day dates, show a 45-minute offset and reject unknown starts.
  A screenshot revealed results were added after auto-scroll; fixed and
  checked that the bottom of an already-following transcript stays visible.
  Both staged browsers verified a sample event’s listed offset and zone.
  No live Google account, calendar, or event was used.
- Build, 44 Node tests, 4 wake tests, 4 overlap tests, both full staged voice
  suites and both authenticated HTTPS first turns passed.

## 0.4.43 multiline composer

- Both signed-in Chromium fixture sizes verified a restored two-line draft
  fits and a long draft scrolls within the cap while Send remains available.
  Inspected the phone-size recovery screen. Other browsers without automatic
  field sizing retain the manually resizable composer.
- Build, 43 Node tests, 4 wake tests, 4 overlap tests, both full staged
  browser voice suites and both authenticated HTTPS first turns passed.

## 0.4.42 bounded saved-note wait

- Phone-size and desktop account fixtures verified the timeout restores a
  typed draft, sends no model request when delayed notes eventually arrive,
  and lets a new turn load notes normally. No live Google account was used.
- Build, 43 Node tests, 4 wake tests, 4 overlap tests, both staged full voice
  suites and both authenticated HTTPS first-turn checks passed.

## 0.4.41 Docker storage preflight

- Isolated fixture used a real local Unix socket and filesystem with a
  mocked Docker CLI. Tested a valid data path containing spaces, a missing
  path, a relative path, low free space and no query on a remote context.
  No actual daemon or container was used.
- Build, 42 Node tests, 4 wake tests and 4 overlap tests passed. No app
  runtime changes.

## 0.4.40 lab-only joke attribution

- Ran 48 real local turns: stock and one candidate on both models with the
  same seeded fixture set. Read the targeted replies in both comparisons.
  The candidate did not meet the bar for tone and speaker attribution.
  Build, 42 Node tests, 4 wake tests and 4 overlap tests passed. App runtime
  and access unchanged.

## 0.4.39 offline wake phrase near misses

- A fresh set of 3 intended and 11 negative synthetic clips went through the
  stock CPU detector and exact-phrase Whisper check. The phrase check rejected
  the possessive, but accepted exact playback and a misread hyphenated name.
- Build, 42 Node tests, 4 wake tests and 4 overlap tests passed. No production
  prompt, app runtime, live microphone or account changed.

## 0.4.38 startup origin and port consistency

- Startup process tests cover invalid port numbers, the reserved Ollama
  port, mismatched loopback and LAN ports, and loopback HTTPS. Valid localhost
  and authenticated HTTPS profiles were checked with staged real voice.
- Build, 42 Node tests, 3 wake tests, 4 overlap tests, LAN sample smoke, both
  staged browser suites and both authenticated HTTPS first turns passed.
  This does not verify an actual Docker image or the user’s server.

## 0.4.37 typed draft recovery

- Staged browser checks cover restoring the draft on a model error and
  while canceling a waiting reply. A real subsequent model reply is shown
  only once and the draft stays empty if Piper then fails. Drafts entered
  after the original Send are not overwritten.
- Build, 41 Node tests, 3 wake tests, 4 overlap tests, both staged browser
  suites, both signed-in fixture suites and both authenticated HTTPS
  first-turn checks passed. No live Google account or physical device.

## 0.4.36 Workspace expiry recovery

- The synthetic Google HTTP test returns no-write status on an explicit 401
  during review or commit, consumes approval once, and keeps lost response
  distinct. Phone-size and desktop account fixtures verify Workspace status
  clears, notes remain signed in, and no write decision is sent during an
  expired review. No live accounts or requests to Google.
- Build, 41 Node tests, 3 wake tests and 4 overlap tests passed. Both staged
  browser suites and both authenticated HTTPS first-turn checks passed.

## 0.4.35 calendar date validation

- A test with a simulated Google backend rejects impossible dates, a
  normalized midnight and an unknown offset without a request. A valid
  leap day with a 45-minute offset preserves the exact timestamps on the
  approved call; changing the reviewed offset is rejected.
- Both staged browser suites passed the sample Calendar cancel and approve
  checks. Both HTTPS first turns, build, 41 Node tests, 3 wake tests and
  4 overlap tests passed. No live Google events or permission changes.

## 0.4.34 speech-file readiness

- Unit checks rejected a zero-byte file and a directory in the model slot.
  A live test server reported ready, then not ready after truncation, then
  ready again with the repaired fixture. The presence check does not decode
  or hash the files. Both staged full browser voice suites and both
  authenticated HTTPS first-turn tests passed using the real local assets.
- Build, 40 Node tests, 3 wake and 4 overlap tests passed. No actual
  Umbrel install or real Google account changes.

## 0.4.33 offline rolling echo comparison

- Ran three locally synthesized pairs through fixed and rolling estimates,
  seven mixtures per pair and per method. Rolling still falsely flagged a
  playback-only echo change in each pair. The numeric tests verify a fixed
  echo can be removed and that future audio does not affect earlier blocks.
- Build, 39 Node tests, 3 wake tests and 4 overlap tests passed. No browser,
  live microphone, server behavior or account changed in this lab revision.

## 0.4.32 local Docker access in preflight

- The isolated preflight harness used a real Unix socket, real TCP listeners
  and a fake Docker CLI. Tested the unavailable socket, denied query, remote
  context without a query, explicit context precedence and a local success.
  This does not prove actual Docker access, image startup or Umbrel install.
- Build and 39 Node tests, 3 wake and 2 overlap tests passed. No runtime
  source changed in this revision.

## 0.4.31 compact deck large-text reflow

- At 320x667 with 200% root text, the previous compact deck clipped the
  title and the Send button label. Fixed the title width, composer flex
  sizing and transcript columns. Inspected the final screenshot and asserted
  no horizontal overflow, intact title and Send label, usable transcript,
  a 44px mic target and Tab focus from composer to Send. Vertical scrolling
  remains available for large text. This is browser emulation, not OS zoom.
- The staged phone and desktop voice suites, both authenticated HTTPS
  first-turn tests, build, 39 Node tests, 3 wake and 2 overlap tests passed.

## 0.4.30 tone comparison

- Four exact lab runs (both candidate variants on both real local models)
  finished all 12 turns each. Read the individual replies and rejected both
  variants. The model, speech and UI sources were unchanged. Built and ran
  39 Node tests, 3 wake tests and 2 overlap tests.

## 0.4.29 wording repetition lab

- Ran the new lab against real local qwen3:0.6b and qwen3:1.7b on the
  isolated test instance at seed 917. Results summarized in
  lab/dialogue/README.md; no production code, model or prompt changed. Built
  and ran 39 Node tests, 3 wake tests and 2 overlap tests. No live account or
  hardware access.

## 0.4.28 compact phone deck

- The staged phone-size browser suite asserted the latest reply, microphone
  and composer are inside the viewport at 390x844 and 390x667 after real
  local turns, and inspected both compact layouts. The full reactor still
  appears before the first message and after a fresh chat; desktop layout is
  unchanged.
- Built, ran 39 Node tests, 3 wake tests and 2 overlap tests and ran a real
  first browser turn over the staged authenticated HTTPS LAN fixture. No
  physical phone, actual Docker daemon, Umbrel, Google account or new access.

## 0.4.27 explicit send after recording limit

- Both staged browser sizes verified that reaching the 20-second limit ended
  the live mic tracks with no upload, tab hide and the one-minute expiry each
  discarded the held clip without a request, and explicit Send recording
  uploaded exactly one PCM clip. Inspected both held-state layouts.
- Built, ran 39 Node tests, 3 wake tests and 2 overlap tests and ran a real
  first browser turn over the staged authenticated HTTPS LAN fixture. No
  physical phone, actual Docker daemon, Umbrel, Google account or new access.

## 0.4.26 optional transcript review

- Tested the local transcription endpoint for same-origin, sample mode and
  clip-only inputs. Both full staged browser sizes used real Whisper before
  review. Cancel and a hidden-tab result made no model request; explicit send
  sent only edited text and preserved a separate typed draft. Inspected both
  review layouts.
- Built, ran 39 Node tests, 3 wake tests and 2 overlap tests and ran a real
  first browser turn over the staged authenticated HTTPS LAN fixture. No
  physical phone, actual Docker daemon, Umbrel, Google account or new access.

## 0.4.25 prompt-layout comparison

- Ran both model sizes in isolated local Ollama with matched synthetic
  prompts. Added opener, greeting and practical next-step checks and tried
  separating prior context from the current prompt. The results were
  mixed and no new prompt was selected. See [lab notes](lab/dialogue/README.md).
- Built, ran 38 Node tests, 3 wake tests, 2 overlap tests, and both staged
  browser voice sizes. Production inference settings remained unchanged.

## 0.4.24 staged HTTPS LAN voice test

- Started the real staged LAN server on an isolated private IPv4 address.
  Missing login was rejected. Desktop and phone-size Chromium used only a
  pin for the freshly generated fixture certificate and authenticated to
  that origin. In both sizes the browser reported a secure context; real
  WAV capture, Whisper, Qwen3 0.6B and Piper playback passed. This trust pin
  is test-only, not an instruction for your browser or server.
- Built, ran 38 Node tests, 3 wake tests and 2 overlap tests, and reran both
  full staged loopback voice browsers, in addition to the first-turn HTTPS
  fixture. No actual phone, Docker daemon or Umbrel install.

## 0.4.23 LAN certificate and staged HTTPS checks

- Generated disposable TLS certificates and checked a valid DNS name and
  IP, wrong names, expired date, incorrect origin, and mismatched key. No
  key material was printed. On a simulated LAN, the real staged server
  accepted the trusted test certificate and valid login, and rejected no
  login, wrong password, wrong host and outside subnet.
- Built, ran 38 Node tests, 3 wake tests, 2 overlap tests, both Compose
  configurations and both staged-runtime real local voice browser sizes. No
  actual Docker daemon, Umbrel, handset trust or live account was tested.

## 0.4.22 optional dashboard launcher

- Booted the launcher from the staged Docker runtime files. It linked to a
  configured HTTPS origin without redirecting or inviting chat actions.
  Rejected an HTTP URL and an HTTPS URL with a path, and checked the loader
  uses a local-only tag. No actual Umbrel dashboard or Docker daemon was used.
- Built, ran 37 Node tests, 3 wake tests, 2 overlap tests and both full
  desktop and phone-size local voice suites from staged runtime files.

## 0.4.21 Docker smoke command and Python 3.11 check

- Resolved binary speech wheels for CPython 3.11 on x86-64 and ARM64.
  Installed the x86-64 wheels into CPython 3.11.18 and ran both full local
  voice browsers from the staged Dockerfile runtime. ARM64 was resolution
  only, not execution.
- Tried building the actual OCI image with isolated BuildKit; the environment
  could not map a required group ID while extracting the official base image.
  No Docker image was produced. The optional local Docker smoke was checked
  with a fake CLI for opt-in, local endpoint, isolation and cleanup; the real
  Docker command remains unrun. No actual Umbrel or Google changes.
- Built, ran 36 Node tests, 3 wake tests, 2 overlap tests, both synthetic
  notes browser sizes and both Compose configuration checks.

## 0.4.20 staged Docker runtime

- Reproduced the prior failure by starting a real Node process from the
  Dockerfile runtime COPY layout: Node could not load `src/turn-memory.js`.
  Copying the full built source directory fixed that missing dependency and
  included later helpers. The new layout starts the real server, serves `/healthz`
  and the bundled browser app, and still does not serve source modules.
- Ran both full local voice browser sizes from a directory populated only by
  the Dockerfile runtime COPY clauses rather than the source checkout.
  Whisper, Ollama and Piper ran locally; both browser runs passed. This
  environment has no Docker daemon, so it was a staged-runtime boot, not an
  actual Docker engine build or run, nor an Umbrel install.
- Built, ran 35 Node tests, 3 wake tests, 2 overlap tests and both synthetic
  saved-note browser sizes. Both Compose profiles validated as configuration.

## 0.4.19 keyboard and dialog checks

- Chromium checked that Space in the chat field types a space, while Space
  on the focused mic starts capture. Checked named sample dialogs, focus
  on Cancel before approval, focus on review text, and Escape without a
  Workspace write. Inspected a phone-size review at 320px with 32px root type.
- Built, ran 34 Node tests, 3 wake tests, 2 overlap tests, both synthetic
  saved-note browser sizes and both full local voice browser sizes. This is
  not a screen-reader audit or a physical-device or Google account test.

## 0.4.18 saved notes browser verification

- A separate test bundle used the actual app UI with a synthetic Firebase
  account and fixture model replies. At two browser sizes, signed-in turns
  sent at most four 160-character notes, confirmed Forget removed only the
  selected note and cleared earlier context, fresh chat kept saved notes,
  and sign-out sent none. No outside request or production account.
- Inspected the local note-count readout and checked that text-only fresh
  chat confirmation remains visible. The fixture is not part of the app.
- Built, ran 34 Node tests, 3 wake tests and 2 overlap tests, and ran both
  full real local voice browser sizes after the fixture checks.

## 0.4.17 slow-turn feedback

- Desktop and phone-size Chromium advanced a controlled clock past the delay
  while holding the answer and then the audio response. Both messages
  appeared only while the relevant response was pending. Cancel suppressed
  stale feedback and audio; the already visible real text answer remained.
- Inspected the slow-turn messages. Built, ran 34 Node tests, 3 wake tests,
  2 overlap tests and both full local voice browser sizes. No actual Umbrel
  or live Google account tested.

## 0.4.16 stage timings

- Checked real Server-Timing responses and all three rendered stage durations
  in desktop and phone-size Chromium using Whisper, Ollama and Piper. Inspected
  the expanded status panel at both sizes. Does not claim browser, network or
  recording duration, and no data goes to an analytics service.
- Built, ran 34 Node tests, 3 wake-word tests and 2 overlap tests, and ran
  both full local voice browser sizes. No actual Umbrel or Google account tested.

## 0.4.15 constrained first-turn browser test

- Stock native Ollama 0.40.22 with the 1.7B model failed to load in the first
  browser turn on this 1.9 GiB test machine; the model runner process was
  killed during load. The exact cause was not separately measured.
- With a separate developer copy choosing a non-AMX CPU backend, the
  1.7B Q4_K_M model passed the focused Chromium first turn at phone and
  desktop sizes, including real Whisper and Piper. The sampled turns took
  7.2–7.9 seconds to text and 8.4–9.1 seconds to audio from Send. The longer
  browser run later timed out and was not marked as passed. This is a test
  comparison, not an installation workaround or a NAS speed estimate.
- Default production settings unchanged. Built, ran 33 Node tests, 3 wake
  tests and 2 overlap tests, and reran the full Qwen3 0.6B browser suites.

## 0.4.14 file-only overlap probe

- Tested two pairs of locally synthesized files against stable and changing
  echo, background noise and different speech levels. The fixed echo probe
  missed quiet speech and falsely triggered on a changed path. No real mic
  or online service was involved. See [the probe](lab/barge-in/README.md).
- Built, ran 33 Node tests, 3 wake-word tests, 2 overlap-probe tests and both
  real local Chromium voice sizes. Production voice behavior was unchanged.

## 0.4.13 fresh chat and Forget

- Before reset, Cancel preserved the transcript. Confirming reset removed the
  messages and sent a later real local model request with empty history.
  Inspected the modal at desktop and phone sizes.
- In sample mode, checked Forget declined and approved, the resulting
  status, and preserved Workspace activity. No live Firebase sign-in,
  production note change, actual phone or Umbrel tested.
- Built, ran 33 Node tests and 3 wake-lab tests, and ran both full local
  voice browser suites with simulated Calendar and Docs.

## 0.4.12 Workspace receipts

- Unit checks cover confirmed rejection, cancellation, lost confirmation
  and a partial Docs receipt. The real local HTTP gateway with simulated
  Google responses verified known no-write versus uncertain outcomes and
  refused approval replay. No live Google account or document was touched.
- Built, ran 33 Node tests and 3 wake-lab tests, and ran the two real local
  Chromium voice sizes with simulated manual Calendar and Docs writes.

## 0.4.11 saved memory rules

- Expanded the test against Firestore Emulator 1.19.8 in an isolated network.
  Owner create/read/list/delete passed. Anonymous and other-user reads,
  writes and deletion were blocked, as were overwrite, invalid fields and
  timestamp changes where tested. The runner refused a non-loopback host.
  No live Google sign-in, live note read or production rules deployment.
- Built, ran 30 Node tests and 3 wake-lab tests, and ran both real local
  Chromium voice sizes. Emulator dependencies stay outside the app build.

## 0.4.10 cold/warm timing lab

- Ran four unloaded turns and four short-residency turns for each of the local
  CPU model sizes against isolated Ollama. Warm repeats were faster on this
  host. See the [timing lab](lab/dialogue/README.md#cold-and-warm-model-timing)
  for the ranges, method and limits. Neither RAM use nor audio latency was
  measured by this lab, and the runtime policy did not change.
- Built, ran 30 Node tests and 3 wake lab tests, and verified both browser
  sizes against the existing real local voice path. No actual Umbrel or live
  Google account tested.

## 0.4.9 canceling a submitted turn

- Desktop and phone-size Chromium held an audio decode before upload, a
  local response and the audio request in turn. Cancel stopped the upload
  in the first case, ignored the late reply in the second, and left a real
  model reply readable in the third. Inspected the Cancel reply control.
- A loopback test used the real app and a simulated Ollama server. The app
  closed the unfinished upstream request on disconnect and accepted a new
  turn. A fixture speech child was killed and reaped after its signal. This
  does not establish when a real Ollama engine stops working on hardware.
- Built, ran 30 Node tests and 3 wake lab tests, and ran the real local voice
  pipeline on desktop and phone-size Chromium. No live Workspace actions,
  hardware changes or Umbrel install.

## 0.4.8 microphone recovery

- Built and ran 28 Node tests, 3 wake-lab tests and both Chromium local
  voice runs. Changed browser site permission from denied to granted and
  back to denied with a test mic. Checked blocked feedback, fresh tap
  recovery, and no upload after a denied or discarded attempt.
- Inspected the desktop and phone-size permission screens. Native OS
  prompts, microphone hardware faults, an actual phone and Umbrel remain
  untested. No account or network scope change.

## 0.4.7 wake playback verification

- Generated and tested two independently synthesized batches with 3 target
  and 9 control clips each, no network or live mic. Both batches still
  accepted playback of the exact wake phrase even after a local Whisper
  check. See [lab notes](lab/wake-word/README.md) for counts and limits.
- Built, ran 27 Node tests and 3 wake-lab tests, and checked the real
  local browser voice pipeline at desktop and phone sizes. Offline lab only;
  no production mic, account or deployment change.

## 0.4.6 voice error recovery

- Unit/API tests distinguish an invalid recording, failed model and failed
  speech, and check newly mounted file detection without a restart.
- Built, ran 27 Node tests, 2 wake-lab unit tests and both Chromium voice sizes.
  Used simulated recording/Whisper/Ollama/Piper failures in the browser. A
  later real Ollama reply stayed readable with simulated Piper failure.
  Inspected the state and readouts after that failure. No actual server
  deployment, physical mic or live Google account tested.

## 0.4.5 host preflight

- On an isolated Linux host, checked free and occupied TCP ports with a real
  loopback listener, alternate app port, bad input, and a simulated socket
  inspection failure. The Compose availability check used a test command;
  the preflight also reported missing Compose on the test host correctly.
- Built, ran 25 Node tests and both wake-lab tests, validated both Compose
  profiles with the Compose binary, and ran the isolated HTTPS LAN smoke
  test. No actual Umbrel installation, upgrade or rollback was performed.

## 0.4.4 calendar time review

- Unit checks cover date validation, UTC and a quarter-hour offset, spring
  gaps, autumn overlaps and a half-hour transition. Sample Calendar in
  Chromium checks unambiguous review, no write on Cancel, and exactly one
  mock event on approval. Reviewed the sample-only label and verified the
  browser made no Google or other external requests.
- Built, ran 25 Node tests, 2 wake-lab tests, and both desktop and phone-size
  Chromium local voice checks. Checked actual sample review and validation
  screens. No physical phone, real Google account or Umbrel tested.

## 0.4.3 dialogue lab

- Ran both local Qwen3 Q4_K_M models through nine seeded text cases with
  Ollama 0.40.22 on isolated loopback. Each passed 7 of 9, with different
  failures. The code-level chat-only request passed for both; the lab does
  not prove overall accuracy or safety. See [the lab notes](lab/dialogue/README.md).
- Tested two prompt changes without committing either. No product prompt,
  microphone, data handling, permission or provider setting changed.
- Built the exact version and ran 23 Node tests, 2 wake-lab tests and both
  desktop and phone-size local voice checks with Qwen3 0.6B. No physical
  phone, live Google account or actual Umbrel setup was tested.

## 0.4.2 interrupt-and-talk

- Real local voice checks in desktop and phone-size Chromium: tested that a
  tap on the core stops real Piper audio before any mic track is requested,
  that entering the background cancels active playback, and that a reply
  prepared while hidden stays silent until the user chooses Play audio.
  The hidden-page tests use simulated visibility changes.
- Verified foreground playback, the existing browser block recovery,
  recording cancellation, local setup recheck and chat-only action boundaries.
  Built, ran 23 Node tests and the two isolated wake-lab unit tests, and
  inspected the actual speaking and idle screens. No actual Umbrel, physical
  phone microphone or live Google account was tested.

## 0.4.1 file-only wake-word lab

- Fetched and verified three upstream ONNX assets. Ran the benchmark on
  CPU against 3 positive and 5 negative synthetic clips with no external
  network. Default gate caught all positives but 3 negatives also triggered;
  stricter caught all positives and 1 negative. See the
  [lab notes](lab/wake-word/README.md) for thresholds and limits.
- Ran 2 Python lab tests for PCM parsing and consecutive-hit rules, 23 Node
  tests, and the desktop and phone-size browser voice checks. No production
  mic, live Google or Umbrel setup was changed.

## 0.4.0 launch interaction checks

- Built and ran 23 Node tests plus the two Compose configuration checks and
  isolated LAN HTTPS/auth/subnet/host smoke test.
- In desktop and phone-size Chromium with the WAV test mic, actual live
  signal moved the amber trace during capture. Checked that Escape while the
  permission request is delayed discards it, a backgrounded tab cancels an
  active recording, microphone tracks stop, and the indicator disappears.
  Also checked Escape interrupts real Piper playback, simulated autoplay
  block recovery, and a simulated offline-to-real-ready setup recheck.
- Verified real Whisper, Ollama Qwen3 0.6B, Piper, and no external browser
  request; simulated Docs Cancel/Approve still worked. Browser timings for
  the first voice turn in the two launch runs were 3.6–4.2 seconds from Send
  to text and 4.7–5.5 seconds to audio starting. These are two test-host
  samples, not an Umbrel prediction, a tail-latency measure, or live streaming.
- Inspected desktop, phone and 320px captures and the amber recording state.
  No physical-phone mic, actual Umbrel or live Google account was tested.
  Wake words and hands-free continuous conversation were not added.

## 0.3.3 focused screen and automatic notes

- Ran the real Chromium local voice pipeline at desktop and phone sizes.
  Checked default autoplay with real Piper WAV, then simulated a browser
  `NotAllowedError` to verify the one-tap recovery with real audio. Verified
  that Play audio is absent again after playback, Connections is hidden in
  the unconfigured app and available in sample mode, and the compact status
  expands to its separate truthful readouts.
- Unit-tested automatic signed-in note reads per turn, size caps and
  error reporting with a simulated note source. Browser checked signed-out
  chat sends no notes. No live Google sign-in, Firestore read or Umbrel test.
- Built the release, ran 22 Node tests, both Compose config checks and the
  isolated LAN smoke. Inspected actual desktop, phone-size and 320px captures.

## 0.3.2 centered core and butler tone

- Desktop (1440px) and phone-size (390px) Chromium recorded a test WAV,
  transcribed it with real Whisper, generated replies with local Qwen3 0.6B
  and played Piper WAV. The browser also typed “just kidding” and checked
  that the model generated a “sir” reply rather than echoing the input. No
  hosted model or Google requests. The wording can vary by run and model.
- Checked recording discard, STANDING BY versus LISTENING, playback,
  reduced motion, simulated Docs Cancel/Approve and chat-only action blocking.
  Inspected desktop/phone pixels and checked the latest line remains visible
  after reflow to 320px.
- Ran the build, 20 Node tests, both Compose configurations and the isolated
  LAN security smoke. No install on an Umbrel, physical phone mic test, live
  Google sign-in/write, or full 1.7B browser run.

## 0.3.1 cockpit update

- Ran the exact app in Chromium at desktop (1440 × 960) and phone
  (390 × 844) sizes with a prerecorded test mic. The two runs used real
  Whisper transcription, local Ollama Qwen3 0.6B, Piper synthesis and browser
  playback. Both checked mic discard, recording control state, no external
  browser requests and the chat-only boundary. This is not a physical phone test.
- Checked side-by-side desktop layout, 390px and 320px phone fit, reduced
  motion, and captured/inspected the actual UI with a local reply. Separately
  exercised Cancel and Approve on a simulated manual Google Docs change.
- Rebuilt, ran 20 Node tests, and checked the two Compose configurations and
  the LAN security smoke. Did not install on an Umbrel, perform live Google
  sign-in or writes, or retest full browser voice with the 1.7B model.

## 0.3.0 baseline

- **Real local browser pipeline:** Chromium's test mic played a prerecorded
  English WAV. The actual app recorded it, Whisper transcribed, Ollama 0.40.22
  used a locally imported Qwen3 **0.6B Q4_K_M** model to generate a non-scripted
  reply, Piper generated a WAV, and Chromium played it. The browser test also
  checked discard, no Google write, and phone-sized layout. A separate
  manual Docs browser test used a simulated document and confirmed Cancel did
  nothing, whereas the reviewed OK created it. The test network
  could reach only itself. No hosted inference or real Google account.
- **Real 1.7B local server voice call:** sent English PCM directly to the app
  in an isolated network namespace. It used real Whisper, native Ollama
  0.40.22 with an imported Qwen3 **1.7B Q4_K_M** file, and returned real Piper WAV.
  The test host had 1.9 GB RAM and the full browser + 1.7B together exhausted
  it. That is not a test on your NAS. The package specifies the regular Ollama
  model tag; the controlled run used locally imported GGUF quantizations.
- **Static and mocked coverage:** Node tests check the fixed local endpoint,
  request/response schema, session status, no fabricated Google write, rejected
  `Origin`, and a server-issued one-use write review. Google paths use simulated
  API responses here. Firestore rules were previously tested in its emulator
  with two users and an anonymous client. No actual server or account changes.
- **LAN security:** tested TLS, LAN password, allowed source subnet, wrong-host
  rejection and outside-subnet rejection in an isolated network. Profile
  configuration is separate from running a container on an actual Umbrel.

For a constrained test, set `JARVIS_FIRST_TURN_ONLY=1` before running the
same browser command. This exits after one successful real voice turn. It
will fail rather than silently fall back to a smaller model. Use the full
suite for interaction verification.

For the isolated authenticated HTTPS first-turn test, use
`tests/lan-voice-smoke.sh` on a Linux development host that supports
unprivileged namespaces. Give it the same local voice and WAV inputs as the
regular browser smoke plus `JARVIS_TEST_OLLAMA` (the executable path) and
`JARVIS_TEST_OLLAMA_MODELS` (a directory with a supported model already
installed). Select `LOCAL_LLM_MODEL=qwen3:0.6b` for the small model. It
creates only temporary test credentials and a temporary certificate.

To rerun browser smoke, install Node 24.12+, Chrome, Playwright, Python speech
libraries from `speech/requirements.txt`, and the verified model files from
`speech/download-models.sh`. Start local Ollama on `127.0.0.1:11435` with the
selected tag downloaded. Run `npm ci`, `npm run build`, `npm test`, and
`tests/lan-smoke.sh`. Give `tests/voice-browser.cjs` a mono 48 kHz WAV of
“Hello Jarvis, what can we work on today?”, padded with three seconds of
silence, through `JARVIS_TEST_MIC_WAV`. Set `LOCAL_SPEECH_PYTHON` and
`LOCAL_SPEECH_MODELS` to the installed paths, plus `LOCAL_LLM_MODEL` if testing
0.6B. No external account or key should be present. The browser smoke checks
its microphone source is transcribed and the local model returned a reply.
Run it a second time with `JARVIS_VIEWPORT=desktop` for the desktop layout.
