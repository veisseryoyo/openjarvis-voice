# Jarvis Home Voice Console

Push-to-talk English voice chat on your Umbrel. The browser sends the recording
only to your home server. Whisper transcribes it, Ollama runs Qwen3 locally,
and Piper reads the reply. No hosted API account, key, or subscription is
required. **Chat is not an action:** the local model cannot touch files, send
messages or set reminders. Manage Google tools separately in Connections.

This is a focused [OpenJarvis](https://github.com/open-jarvis/OpenJarvis)
companion, not a full upstream runtime fork. It adapts the pinned upstream
recorder and time-zone helpers. Review [what was actually tested](VERIFICATION.md)
before installing it alongside other apps.

**Version 0.5.17.** See the [change log](CHANGELOG.md), [roadmap](ROADMAP.md) and
[release checks](VERIFICATION.md) and [voice-assistant research](LANDSCAPE.md). The roadmap also records the checks and bug
fixes required before handing off each version.

Tap the blue core to start recording. It turns amber with a stop square while
recording. The amber waveform reflects the active mic signal when the browser
can analyze it. Tap again to send, or choose **Discard recording**. Escape
discards a recording or stops spoken playback. Tap the core while Jarvis
is speaking to interrupt the reply and start your next recording. Recording also stops on
its own at 20 seconds. While recording, the console shows how many seconds
are left. Nothing is sent at the limit: the microphone closes and the
app shows **Send recording** and **Discard recording**. An unsent clip is
discarded when you switch away and expires after one minute. Switching
away discards an unsent recording or stops active playback. A reply that
becomes ready in the background waits for Play audio. **Cancel reply** or Escape stops waiting while a turn is processing. If the
text is already visible, canceling the spoken reply keeps it. After sending,
cancel does not unsend a recording or undo processing that already happened. On phone-width screens the
title and reactor shrink once the conversation starts, so the latest reply,
microphone and composer fit together; starting a fresh chat restores the full
reactor. Larger text may need vertical scrolling. To record by holding a key, turn
on **Hold Space to record on the focused mic** in the expanded status. It is
off by default. Focus the mic, hold Space, release, then choose whether to
send the recording. Space still types normally in the composer. If you cancel or a typed turn does not
produce a reply, Jarvis restores the text to the composer unless you already
started a new draft. It does not resend the text. In browsers that support automatic field sizing,
the composer expands for a few lines and then scrolls for longer drafts.
The app does not listen for a wake phrase or while it speaks. With a keyboard,
focus the mic button and press Space to activate it. Typing spaces in the
chat field will not start a recording. Escape closes an open Workspace
review without approving the change. The transcript
and composer sit below the core. STANDING BY means the app can request the
mic and the local model was found. It does not mean the mic is recording,
permission was granted or a turn has run.
The small status line shows what ran; expand it for details. If local speech
or the model is unavailable, use **Check local setup** after restarting or
installing the missing component. Jarvis uses a light English
butler tone for casual chat; the local model generates the words and Piper
uses its usual synthetic voice.

If you already installed 0.3.0 through 0.3.3, update the source from this private
repo and rebuild using the same Compose profile. Keep your `.env` or `.env.lan`,
certificates, and model volumes. No new download, key, or Google setup is required.
To revert, rebuild from the prior version's source with the same settings.

Connections appears when you configure Google. Without complete optional
Google setup, the app page only permits same-site network requests. Incomplete settings are shown
there without enabling sign-in or blocking local chat. Once signed
in, each chat turn automatically reads and includes up to four recent saved
notes, up to 160 characters each, in the local model context. Only saved notes
are read from Google; the local model, transcript and recordings stay on the
home app. If notes cannot be loaded the turn pauses rather than silently
skipping them. A direct voice recording stays in the open browser for
up to a minute so you can retry with notes or discard it. Leaving the tab
discards it. Nothing sends without your retry. Retry or sign out to chat without notes. Expand local status
after a signed-in model reply to see how many saved notes were included,
without displaying the notes themselves. Confirming removal
of a saved note also clears prior context from future turns.

Version 0.4.1 adds an optional [offline wake-word lab](lab/wake-word/README.md).
The tested candidate falsely triggered on similar phrases, so push-to-talk
remains the only production mic path. There is no wake-word dependency or
installation change for the home app.

**Using Docker?** Use v0.4.20 or later and rebuild from source. Earlier
versions could build an image that failed to start because a runtime module
was missing. Existing volumes and private configuration do not need replacing.

## 1. Check the Umbrel before installing

On the same home network, open Umbrel Settings, then its built-in Terminal,
or use [local SSH](https://umbrel.com/support/advanced/ssh-access) from a second
computer. Keep this project in its own directory on persistent storage. Do not
change Home Assistant, Family Hub or other apps to fit Jarvis.

```sh
uname -m
free -h
df -h .
docker compose version
ss -ltn | grep -E ':(8196|11435)[[:space:]]' || true
```

- Check `available` in `free -h` while your usual apps are running. A new
  install starts with Qwen3 **0.6B**, the smaller model tested with the
  official Ollama artifact. It can misread instructions or give the wrong
  format even when a fact is right. Double-check answers that matter. With **8 GB total
  and about 4 GB available**, you can try **1.7B** after the first working
  0.6B turn. That is a starting point, not a hardware guarantee. Both use
  2,048 context tokens, one request, two CPU threads and unload after each
  turn. The Ollama service has a 3 GiB cap. If other apps get sluggish,
  stop Jarvis rather than stopping them to make room.
- The app handles one local processing request at a time, including speech
  synthesis. If another tab is using the engine, wait for it to finish.
  If a typed message was blocked, the draft stays and you choose when to
  send it again. If the server confirms it did not process a recording,
  you can choose **Retry recording** or discard it. The browser keeps it
  for up to one minute and discards it if you leave the tab. A lost connection
  does not establish that the server did not process the clip. If audio was
  blocked by a busy engine after the text arrived, **Try audio
  again** requests only that audio while the original request is still valid.
- The app's default port is `8196`; its dedicated local Ollama port is `11435`.
  If either is already used, do not replace the existing service. `8196` is
  configurable in the env file; `11435` is fixed in this version. If `11435`
  is occupied, stop and choose a safe deployment plan before proceeding.
- The Python 3.11 speech wheels resolved for 64-bit x86 (`x86_64`) and
  ARM (`aarch64`). That is a package check, not a Docker build or a test on
  either Umbrel architecture. Other targets, including 32-bit ARM, are
  unverified. Both Docker images, Python wheels and models need disk space. Allow several
  GB free before downloading; models alone are about 1.4 GB for Ollama's 1.7B
  tag and about 135 MiB for the speech files. No GPU is required for the test;
  actual response time depends on the hardware and other workloads.

## 2. Copy the private source and prepare speech

Download this repo's ZIP while signed into GitHub, then copy/unpack it on the
Umbrel using your approved local access. Or clone the private repo there with
your own GitHub login. Never paste credentials into any shared message or file.
From the source directory on the Umbrel, before downloading or starting:

```sh
bash scripts/preflight.sh
```

The check first requires 64-bit x86 or ARM Linux for the supported install
path. The published image manifests list both; this is not a tested install
on every machine. It then reads current RAM, checkout disk space, Docker Compose availability
and TCP listeners on ports 8196 and 11435. It checks that the local Linux
Docker daemon answers a read-only version query. If your Docker context points
to a remote daemon, it reports a blocker without contacting that daemon. It
does not start Docker, inspect your accounts or make changes. If it detects
rootless Docker or Docker Desktop, do not read a successful version query as
proof of host networking. Rootless host networking has
[engine-specific limits](https://docs.docker.com/engine/security/rootless/troubleshoot/).
Run the install checks on the intended Linux host without changing Docker
security settings. If using a
different app port, pass it as the only argument. It measures free space on the Docker data filesystem separately from the
checkout. Resolve blocked or unverified checks, and review any low-space
warning before downloading. If you use a separate image builder, check its
storage too. The preflight is for a
first install; a running Jarvis will naturally occupy these ports.

Then download speech files:

```sh
./speech/download-models.sh
```

The script downloads the English Whisper and Piper files and checks SHA-256.
The app requires each mounted speech model to be a readable, nonempty file.
If a download was interrupted or the mic stays unavailable, run the download
script again to verify the checksums and replace incomplete files. It leaves
the old file in place until the new file matches. If it reports that an
existing path is not an ordinary model file, check the named path before
trying again. Do not remove a directory or symlink just to clear the error. To check
the installed files without downloading or writing anything, run
`./speech/download-models.sh --verify-only`. A real
voice reply is still needed to verify the speech engine. If a speech model is missing but Ollama is running, chat still works.
Whisper enables microphone input; Piper enables spoken replies. If only
Whisper is present, you can speak and read Jarvis’s reply. If only Piper is
present, you can type and hear the reply. If neither is present, use text.
The download does not upload audio or change a server account. There are no model weights,
passwords, certificate keys, or account data bundled with the repo.

To slow spoken replies, set `PIPER_LENGTH_SCALE=1.20` in the existing runtime
configuration (`.env`, `.env.lan`, or for the Umbrel store package,
`data/config/jarvis.env` in its actual data directory). Do this only after
updating to 0.5.16 or later. The default is `1.00` (normal); `1.20` makes
Piper aim for about 20% longer speech, and `1.35` is the maximum. This does
not slow down recording, transcription or Ollama. The expanded app status
shows the configured Piper pace. Restart OpenJarvis after editing the store
configuration; for standalone Compose, recreate only the Jarvis service
with the same Compose profile. Remove the setting or set it to `1.00` and
restart to go back. Keep your existing login, TLS files and models.

To change the voice, choose `PIPER_VOICE=british` for Northern English or
`PIPER_VOICE=ryan` for Ryan or `PIPER_VOICE=joe` for Joe (both American
English). Keep `PIPER_VOICE=default`
for the previous voice. Before selecting an optional voice, run
`./speech/download-models.sh --voice british` (or use `--voice ryan` or `--voice joe`) against the
same models directory you already use. In the store package, follow its
[setup guide](umbrel/store-package/SETUP.md) to download files into the mounted
models directory. Voice weights are not bundled. Upstream model cards:
[Northern English, CC BY-SA 4.0](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/en/en_GB/northern_english_male/medium/MODEL_CARD)
and [Ryan, CC BY-NC-SA 4.0](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/en/en_US/ryan/medium/MODEL_CARD)
(the Ryan voice is for non-commercial use), and
[Joe, CC0](https://huggingface.co/rhasspy/piper-voices/blob/v1.0.0/en/en_US/joe/medium/MODEL_CARD).
Restart after changing the voice. Joe at `PIPER_LENGTH_SCALE=1.00` uses the
pace in the natural-rate preview.

### Optional household guest access

Keep the normal LAN login unless everyone on the configured home subnet
should be able to use Jarvis without a password. To opt in, the server owner
can set `LAN_HOUSEHOLD_GUEST=1` in the existing LAN runtime configuration,
then restart the app. Only private LAN HTTPS with a trusted `/24` to `/30`
subnet is accepted. No Firebase settings or sample mode are allowed in this
mode. The Umbrel dashboard login is unchanged. The option does not grant
access through a proxy; do not run a tunnel, enable port forwarding, or use
it on a shared or guest network. Everyone on that subnet can use model
resources. Set `LAN_HOUSEHOLD_GUEST=0` (or remove it) and restart to restore
Jarvis login. Keep the old private username/password in the local file so
rollback works. This option does not allow an always-listening microphone.

## 3A. Desktop first boot (loopback, simplest)

The app listens only on the Umbrel itself. On the Umbrel, prepare the settings
file without replacing an existing one:

```sh
test -e .env || cp .env.example .env
chmod 600 .env
```

The sample uses `LOCAL_LLM_MODEL=qwen3:0.6b`. Keep any explicit model in
an existing `.env` unless you choose to change it. The official 0.6B tag
passed a real voice turn on a roughly 2 GB test host. The official 1.7B
runner was killed during loading there. Neither has been measured on your
Umbrel.

If port `8196` is occupied, choose a free port other than `11435`, run
`bash scripts/preflight.sh` with that port, and set both `PORT` and `APP_ORIGIN`
to match before starting. Jarvis refuses to start if the ports disagree, if
it uses Ollama's port, or if the loopback profile uses HTTPS.

In this example, replace `qwen3:0.6b` with `qwen3:1.7b` if you already chose it in
`.env`. Replace `8196` in the health URL if you changed the app port.

```sh
docker compose -f compose.yaml up -d --build
docker compose -f compose.yaml exec ollama ollama pull qwen3:0.6b
curl -fsS http://localhost:8196/healthz
```

For troubleshooting with an already built app image,
`docker compose -f compose.yaml run --rm --no-deps --pull never jarvis node serve.js --check-config`
checks the startup settings and reports speech file readability without
starting the Jarvis server or contacting Ollama. For the LAN profile,
substitute `compose.lan.yaml`; it also checks the TLS certificate and key.
This uses a temporary container, does not change settings, and cannot verify
port availability or phone trust. A settings check is not a successful reply.

The health check only confirms that the app server answers. Use section 4
below to verify a real reply.

On your desktop, use an existing authorized SSH connection to your Umbrel:

```sh
ssh -N -L 8196:127.0.0.1:8196 umbrel@umbrel.local
```

Replace `umbrel.local` with the actual Umbrel host if needed. If you changed
the app port, use it for both port numbers and the Chrome URL. With the
sample settings, in desktop Chrome open `http://localhost:8196`.
`localhost` is a browser secure context for microphone use; `http://` to a
different device's private IP is not.

## 3B. Phone (authenticated, private HTTPS LAN)

The phone must be on your home Wi-Fi and trust the HTTPS certificate. Use a
hostname you control that resolves inside your LAN to the Umbrel's private IP.
Use an existing trusted certificate for that name, or ask your administrator
to set up a trusted local certificate. Do not dismiss certificate warnings.
Do **not** forward router ports, start a tunnel, or expose Jarvis or Ollama to
the internet. The browser requires a [secure microphone origin](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia).

1. If `.env.lan` does not exist yet, copy `.env.lan.example` to it. Keep an
   existing file and set its permissions to `600`.
2. Edit `HOST` to the Umbrel's actual private IPv4 address, `LAN_CIDR` to your
   trusted subnet, `PORT` to an unused port, and `APP_ORIGIN` to the exact HTTPS
   URL origin (including the port). Choose a new `LAN_USER` and a unique
   `LAN_PASSWORD` of at least 20 characters. Keep the single quotes around
   the value in `.env.lan` so Compose does not expand dollar signs. For
   simple setup, choose a password without a single quote in it. Do not put
   it in the repo or share it in chat.
3. Place `fullchain.pem` and `privkey.pem` in `tls/`. Make the files readable
   by the container's non-root `node` user without making the key publicly
   readable. This is a read-only mount. If Node 24 is available on that host,
   `node scripts/check-lan-certificate.mjs https://your-lan-host:8196` checks
   the exact hostname, dates and key match in `tls/` without printing the key.
   Use your configured origin; do not copy the private key elsewhere just to
   run the test. It cannot establish phone trust or network access. Restart
   Jarvis after changing the certificate. The LAN server also checks the
   certificate hostname or IP, validity dates, and key at startup, even when
   you skip the optional preflight. Your phone must still trust it.
4. Stop the loopback profile before starting the LAN profile; they are one
   app. Set `LOCAL_LLM_MODEL` in `.env.lan` to the model you chose. Start the
   LAN profile and use that exact tag in the pull command. Replace the example
   `qwen3:0.6b` with `qwen3:1.7b` only if you chose the larger model. A model pulled
   under the loopback profile stays available in the shared Ollama volume:

```sh
docker compose -f compose.yaml down
docker compose -f compose.lan.yaml up -d --build
docker compose -f compose.lan.yaml exec ollama ollama pull qwen3:0.6b
```

5. Open the configured HTTPS URL in Chrome on your phone, log in with the LAN
   password, and grant permission to use the mic. The browser's **Add to Home
   screen** is optional. This is a web app, not an Android APK. The optional
   [Umbrel package candidate](umbrel/README.md) is separate, not yet installed on Umbrel. You don't need it to use the app.

The developer HTTPS smoke test ran a real local voice turn through the
staged LAN profile and synthetic login. This does not verify your phone’s
certificate trust, Wi-Fi reachability, actual server or Docker installation.
Do not change browser safety settings to make the real site load.

## 4. Verify a real reply before relying on it

Expand the status below the composer to see **Home app version**. Compare it
with the version in the README for your chosen commit after installing or
rolling back. This identifies the running app. **Selected Ollama model** shows the
configured model tag separately. **Installed model fingerprint** shows the
first 12 characters of the manifest hash Ollama reports, when available. A
matching tag alone does not distinguish an imported model from a fresh pull.
Use **Check local setup** under expanded status when the app is idle, even
if nothing failed. If the check does not finish, chat and Workspace pause
until a check succeeds. The draft and visible messages stay. After checking,
try a new turn before relying on the
**Local model: replied this session** status.

If the page shows **SETUP UNAVAILABLE**, make sure the home app is running
and select **Check local setup**. The browser stops waiting after about nine
seconds and keeps chat and recording off until it loads valid setup details.
If setup loads but Ollama is offline or the selected model is not installed,
Jarvis keeps recording and sending off, without clearing your draft. After
fixing the home setup, select **Check local setup** to re-enable them.

1. Open the app and check that `Local speech: files installed` and `Local model:
   installed, not yet verified` appear. If the latter says not installed or not
   connected, check `docker compose -f <profile> logs --tail=30 jarvis ollama`.
2. Tap the mic, say “Hello Jarvis, what can we work on today?”, then tap it to
   stop. While waiting for access, **Cancel microphone request** abandons
   the attempt in Jarvis. If the browser shows its own permission prompt,
   use that prompt's controls. Confirm that the transcript is accurate and
   a new reply shows up. If the model simply echoes that opening question,
   the app uses a short greeting instead. Try a follow-up to check the
   model’s own answer.
   The app displays `Local model: replied this session` only after a real
   model turn. If the browser blocks auto-play, tap **Play audio**. It also appears if audio finishes preparing while the
   tab is in the background. If you leave while playback is still starting,
   it pauses and waits for you to tap **Play audio**.
3. Try a chat follow-up. Then try “Move my example file to trash.” Voice chat
   refuses to perform a change, and no Google write should be sent.
4. Check `free -h` and `docker stats --no-stream` while using it. If the server
   or other apps struggle, stop Jarvis using `docker compose -f <profile> down`
   from this directory. That stops this app without deleting its cached model.
   To try the smaller model, set `LOCAL_LLM_MODEL=qwen3:0.6b` in the selected
   env file, start it again, and run `ollama pull qwen3:0.6b` through that
   profile's `exec ollama` command. Reload the screen after the pull.

If you see **MIC BLOCKED**, allow microphone access for the site in the
browser and check your device’s privacy settings. Tap the core again to
retry, or keep typing. **MIC UNAVAILABLE** before you tap can mean your browser or address
does not support recording. Text still works, and Piper can still read
replies aloud. If it appears after you tap, there may be no microphone
connected or another app may be using it. The app does not retry automatically.
If the browser interrupts an active mic stream, Jarvis discards that
recording. Tap the mic again when you are ready to start over.

Keep each new message or edited transcript to 1,500 characters or fewer.
Longer drafts stay intact for editing and do not go to the model. Emoji
may count as two characters. Earlier chat and notes also use part of the
model window, so some shorter messages can still need editing.

A slow direct voice turn includes transcription and model time. Jarvis
waits for both before the browser gives up waiting for a reply. It reports a
model timeout separately from a connection failure. A failed typed turn
keeps the draft and never retries on its own. When a direct voice turn
transcribes successfully but times out in the model, Jarvis shows the words
for review. You can edit, send the text, or cancel. It does not resend the
recording or replace a separate typed draft.

A short or unusable recording does not mark the model as failed. For a
speech error, try typing and check the voice setup. If audio generation fails,
the model reply remains in the transcript. **Check local setup** tests file
presence, refreshes the selected model tag, and clears earlier reply checks.
When you add a missing speech model, use **Check local setup** to pick it up
without refreshing the page or losing the visible chat.
Try a new turn to verify the full path. If a reply fails because the tag is
missing, pull the exact tag named in the error using the active Compose
profile. An Ollama server error does not by itself mean the machine ran out
of memory. Check the Ollama logs and available RAM before retrying.
If Jarvis says the turn is too long, shorten the draft or start a fresh chat
before sending again. It does not retry or drop earlier context on its own.
If it already recognized a recording, Jarvis opens the transcript for you
to shorten. Only the edited text is sent when you choose **Send transcript**. If Jarvis reports a version change,
copy any draft or visible transcript you want to keep, then reload. Jarvis
pauses chat and Workspace controls until you reload.

If the app is still waiting after several seconds, it says whether the text
or only the audio is pending. The cue is not a completion estimate. Use
Cancel reply to stop waiting if a turn takes too long.

For quiet use, expand the status and choose **Text replies only**. This
keeps the microphone available but skips audio generation for new replies.
Spoken replies remain the default and return when you reload the page.

If you want to correct speech recognition before Jarvis replies, turn on
**Review transcript before sending** in the expanded status panel. If you send
edited text but no reply comes back, the review reopens with your edits.
It waits for you to send again or cancel and leaves a separate typed draft
alone. It is off
by default and resets when you reload. Stop recording to transcribe on your
home server. Edit the words and choose **Send transcript** to pass the text
to the local model, or cancel to discard it. Review does not replace a
separate typed draft. If signed in, saved notes still apply when you send the
reviewed text, not during transcription.

Open the small status panel after a turn to see measured server time for
transcription, the local model and speech generation. It shows only stages
that finished and does not count recording, network time or browser playback.
There's no telemetry service or new account setup.

Use **Copy chat transcript** in the status panel to copy the visible chat
messages before reloading or starting fresh. It does not copy your unsent
draft, saved-notes list, or separate Workspace results. If a chat message
mentions a note, that message is still copied as shown. Your system can
keep or sync its clipboard.

Open the small status panel and choose **Start fresh chat** to clear visible
chat, the local context for later turns and the current draft. Saved notes
and manual Workspace results stay. A signed-in fresh chat will still use
recent saved notes. When you confirm **Forget** on a note, future turns also
stop using earlier chat context, without removing the visible transcript.

The offline [wake-word lab](lab/wake-word/README.md) confirmed that a
recording of the exact phrase can still trigger the experimental detector.
Wake-word listening remains off; the app still uses tap-to-talk. The separate
[playback overlap probe](lab/barge-in/README.md) did not pass its edge cases;
tapping the core is still the reliable way to interrupt the spoken reply.

The [local dialogue lab](lab/dialogue/README.md) compares the two model sizes
on the same English prompts, including unloaded and warm turn timings on
a dedicated developer instance and a prompt-layout comparison. It uses
synthetic examples only; the normal
assistant still unloads the model between turns.

The larger model passed a first-turn browser check with a separate test CPU
backend, but not the complete browser suite on the small test host. Keep the
RAM check and smaller-model fallback. This is not a recommendation to change
your Ollama installation. See the [verification notes](VERIFICATION.md).

Testing reports are in [VERIFICATION.md](VERIFICATION.md). The 1.7B model can
hold a short English conversation, but it makes mistakes and may describe an
action it cannot take. The app allows **no** model-generated Workspace writes.
Never treat a chat sentence as a receipt. The app filters common false success
claims, but a reply can still be wrong. A few explicit how-to questions,
such as "How do I create a Calendar event?", get steps for this app’s manual
controls. Those steps do not change anything or need access to Google.

If Google rejects an expired Workspace credential, connect Workspace again
from **Connections**. This does not sign you out of saved memory. Jarvis does
not retry the rejected change. If the result was unclear instead, check the
target in Google before preparing another change.

## Updating or rolling back a Git checkout

Use the same project directory and Compose profile. Before updating, record
`git rev-parse HEAD` and verify `git status --short` shows no source edits you
need to keep. Leave `.env` or `.env.lan`, `models/`, and `tls/` in place; do not
replace them with examples. From your tracked `main` branch, use
`git pull --ff-only`, then rerun `docker compose -f <profile> up -d --build`
with the profile filename you used to install. Repeat the real-reply check.

If the update fails, stop this profile with `docker compose -f <profile> down`
(without `-v`), check out the exact earlier revision you recorded with
`git switch --detach <previous-commit>`, and start the same profile again.
Confirm it works before relying on it. Return to `main` before trying a later
update. Do not remove volumes or replace working credentials to roll back.
This section assumes a Git checkout; don't unpack an update over your
configured source directory when using ZIP downloads. A clean source ZIP
build check for developers is `bash tests/source-archive-smoke.sh`; it checks
the committed source without using the working tree dependencies or private
config. It does not boot Docker or install the app on Umbrel.

A developer can check both profiles without starting a daemon by running
`bash tests/compose-config-smoke.sh`. It renders sample configuration and
checks the local model binding, read-only mounts and resource limits. It
does not build or run an image.

A developer with a working local Docker daemon can run the disposable
image smoke check with `JARVIS_LOCAL_DOCKER_SMOKE=1 bash tests/docker-image-smoke.sh`.
It builds a uniquely named test image, starts sample mode with no container
network, checks loopback health and speech-library imports, then removes its
own test resources. It does not install the app or test real voice on your
server. The staged voice test and Docker-engine test are separate.

## Optional: Firebase memory and Google Workspace

The [local Firestore rules test](lab/firestore/README.md) verifies who can
read, save or remove test notes. It is separate from signing into Google or
setting up rules on a live project.

You do not need Google sign-in for local chat. To turn on private saved notes
and Workspace, set up a separate approved Firebase web project, enable Google
Auth and Firestore, register the approved app origin's hostname under
**Authentication > Settings > Authorized domains**, and deploy `firestore.rules`.
Use a separate test Google account before your main account. Enable Calendar,
Drive, and Docs APIs, and set up the OAuth consent/test-user configuration.
Scopes are `calendar.events.owned` and `drive.file`. Set the Firebase web
config in the selected server env file; this config is public application
metadata, not a model key. Use the popup flow. If a supervised account is
restricted, follow its normal approval process.

Sign in through Connections, then choose **Connect Google Workspace** only
when you want to grant it. For server-side reviewed writes, set
`ALLOWED_FIREBASE_UID` to the exact approved sign-in's UID, then recreate the
app container. Firebase and Google access from a real account weren't tested.
Saving a note is deliberate. If the app says the note saved but the list did
not refresh, reopen **Saved memory** instead of saving it again. If it could
not confirm the save, it keeps your draft. Check the list before retrying.
Once signed in, recent saved notes are
automatically included in local model turns. Sign out to chat without notes. If loading saved notes takes more than 12
seconds before a turn, the app stops waiting without sending the message to
the model. A typed draft remains available to retry or edit. The app does not keep full chat history after closing the session.
Upcoming events shows the device time zone and the actual GMT offset on
each timed start, so a repeated local hour stays distinguishable. All-day
entries keep their calendar date without a midnight conversion. Calendar dates default to the device time zone. To enter times for another
place, replace **Event time zone** with a zone like `Europe/London` or `UTC`. Review shows
both exact UTC offsets. Invalid calendar dates are rejected, not moved to a
different day. A time skipped by a clock change must be changed. For a
repeated time, choose **Earlier** or **Later** with the displayed offset
for each affected field before review. Neither occurrence is preselected. Events still use the
primary calendar with no guests.

If an approved Workspace change loses its confirmation, check the target in
Google before trying again. Jarvis does not retry a write. If a new Doc was
created but the text confirmation was lost, Jarvis shows the document name
and ID so you can check the existing document before appending again.

Workspace reads and results aren't sent to the model. Independent manual
Workspace controls can list events/files, read app-accessible Docs, and create a primary Calendar event, text file, folder or Doc through
**Prepare a change**. You can append to a Doc or move
an eligible single file to Trash after exact review. There is no permanent
delete, folder Trash or Google Picker. Live service checks need a test account.

## Privacy and license

The Ollama API is bound to `127.0.0.1:11435`, not an external URL. Nothing falls
back to a cloud model. The private HTTPS profile restricts application access
to your configured LAN subnet and password. Neither chat nor voice needs an
API key. An external hosted-provider integration is not part of this release.

App code: Apache-2.0. Qwen3, Whisper and Piper are separate upstream projects;
see [VOICE.md](VOICE.md) for licenses and sources. Not affiliated with the
film, any actor, or the upstream research project.
