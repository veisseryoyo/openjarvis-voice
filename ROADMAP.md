# Jarvis roadmap

This roadmap tracks the work, not release dates. “Verified” means the named
check actually ran. A passed test here is not proof that the same thing is
running on a specific Umbrel or connected to a real Google account.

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
