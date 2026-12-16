# Changes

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
