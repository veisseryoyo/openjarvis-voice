# Local voice architecture

Chromium MediaRecorder (adapted from upstream OpenJarvis) sends mono PCM to
this app's private server. `whisper.cpp` via `pywhispercpp` transcribes on CPU,
Qwen3 via Ollama gets only text over the fixed local loopback API, and Piper
renders the reply to WAV. No always-on mic, no voice cloning, no cloud fallback.
Ollama responds to one turn at a time; the app limits its context and unloads
it after a turn to leave headroom for other uses of the Umbrel.

The voice UI reports speech status separately from the local model status.
Number of model files or configuration alone does not count as a working
response. Firebase sign-in and Workspace are optional, independently connected.

- [Whisper.cpp](https://github.com/ggml-org/whisper.cpp) and
  [pywhispercpp](https://github.com/Absadiki/pywhispercpp): MIT. Upstream lists
  roughly 273 MB for its tiny model, not full server memory.
- [Piper](https://github.com/OHF-Voice/piper1-gpl): GPL-3.0-or-later, invoked as
  a separate program; the app doesn't redistribute its weights. The chosen
  [LJ Speech stock voice card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD)
  records a public-domain corpus and training from scratch; keep its licensing
  information with any separately redistributed artifacts.
- [Qwen3 1.7B on Ollama](https://ollama.com/library/qwen3:1.7b): Apache-2.0 model.
  [Ollama documented API](https://docs.ollama.com/api/chat). A CPU profile is
  configured; read the hardware checks in the README before use.
- [OpenVoice](https://github.com/myshell-ai/OpenVoice) is a voice-synthesis and
  cloning option, not a chat model or speech recognizer. It isn't required here.
