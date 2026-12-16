# Jarvis voice-assistant landscape

Research date: 17 December 2026. This is a scan of representative open-source
projects, research, community examples and mainstream voice assistants, not a
census. The aim is to make Jarvis feel more responsive on an existing Umbrel
without adding cloud inference, leaving a mic open, or disrupting other apps.
We compared interaction, hardware fit, mic privacy, and whether we could test
an improvement end to end in the launch build. External examples were read,
not installed or benchmarked here.

| Source | What it demonstrates | Decision for this release |
| --- | --- | --- |
| [Stanford OpenJarvis](https://scalingintelligence.stanford.edu/blogs/openjarvis/) ([repo](https://github.com/open-jarvis/OpenJarvis/tree/main)) | Composable intelligence, engine, agents, tools/memory and learning layers; efficiency and latency are first-class evaluation criteria. | Keep the independent speech/model layers and measure real local turns. Do not adopt an entire new agent stack before target hardware tests. |
| [Home Assistant Assist](https://www.home-assistant.io/voice_control/about_wake_word/) and its [Linux Voice Assistant](https://github.com/OHF-Voice/linux-voice-assistant/) | Separates wake detection from later stages. Some configurations stream audio to the server for detection; the Linux satellite can detect locally. | Do not copy an always-listening workflow into the browser. Consider an explicit, opt-in local satellite only after checking false wakes, mic indication, resource use and physical mute. |
| [OpenVoiceOS wake-word documentation](https://openvoiceos.github.io/beta-technical-manual/wake-word-plugins/) | Interchangeable hotword engines, sensitivity and verification trade-offs. | Compare these in a future opt-in prototype. A branded wake phrase alone would not make the app safer or quicker. |
| [Seeed LocalJARVIS](https://github.com/seeed-projects/localjarvis/) | Embedded voice architecture pairing ReSpeaker with NVIDIA Riva/Jetson. Its README describes both local and hosted paths; the demonstration is not equivalent to an existing CPU-only Umbrel install. | Borrow stage separation. Do not require Jetson, new hardware or hosted inference for launch. |
| [Siri controls](https://support.apple.com/en-us/105020) | Provides physical/button/keyboard activation and typing on supported devices, alongside spoken activation. | Keep both tap and typed input. Ship Escape to discard capture or stop playback; keep focused keyboard activation without a global wake shortcut. |
| [Gemini Live controls](https://support.google.com/gemini/answer/15274899?hl=en-gb) + [ChatGPT Voice](https://help.openai.com/en/articles/20001274-chatgpt-voice) | Describe conversational interruption, mic controls and captions; these are product capabilities, not local benchmarks. | Ship immediate manual playback interruption and keep the transcript. True full duplex, background capture and audio echo handling are not ready for this deployment. |
| [MDN Web Audio visualization](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Visualizations_with_Web_Audio_API) and [MediaStreamTrack reference](https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrack) | Browser analysis can visualize captured samples, with explicit microphone track lifecycle. | Ship a trace from the existing foreground recording stream. Do not route the microphone to speakers, store additional audio or add a visual claim unsupported by samples. |
| [Independent Home Assistant voice pipeline walkthrough](https://www.bigiron.cc/guides/home-assistant-local-voice-wyoming-whisper-piper-openwakeword-walkthrough) | Illustrates staging, CPU fit and echo-cancellation issues for a local voice setup. Hardware-specific numbers in the guide are anecdotes, not measurements of this install. | Measure on the real Umbrel before predicting latency or leaving a model warm. |
| [Awesome Jarvis community index](https://github.com/csells/awesome-jarvis/blob/main/README.md) | Leads for HUDs, voice, memory and optional tools. A list entry is not an audit or a verified claim. | Keep it for discovery only. No system access, autonomous skills, code execution or new service permissions from third-party projects were added. |

The HUD and butler personality still follow the user's reference, not a copied
third-party screen or voice. Recent saved notes support continuity when signed
in. The local model can still vary in style (especially the small fallback).
The next evidence that matters is first-run speed and interference with other
apps on the actual Umbrel. Wake words, continuous turns, household sensor access
and separately approved actions remain backlog items.
