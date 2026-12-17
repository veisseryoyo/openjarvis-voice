import tempfile
import unittest
from pathlib import Path
import wave
from benchmark import classify, FRAME, pcm
from verify_phrase import phrase_at_start


class WakeBenchmarkTest(unittest.TestCase):
    def test_two_consecutive_frames_are_required(self):
        self.assertIsNone(classify([.6, .3, .6, .2], .5, 2))
        self.assertEqual(classify([.6, .3, .7, .7], .5, 2), 320)
        self.assertEqual(classify([.5, .9], .5, 2), 160)

    def test_audio_schema_and_minimum_clip(self):
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder) / 'fixture.wav'
            with wave.open(str(target), 'wb') as writer:
                writer.setparams((1, 2, 16000, 0, 'NONE', 'not compressed'))
                writer.writeframes(bytes(FRAME * 2))
            self.assertEqual(len(pcm(target)), FRAME * 2)
            with wave.open(str(target), 'wb') as writer:
                writer.setparams((2, 2, 48000, 0, 'NONE', 'not compressed'))
                writer.writeframes(bytes(FRAME * 4))
            with self.assertRaisesRegex(ValueError, 'mono'):
                pcm(target)

    def test_verifier_accepts_only_a_wake_phrase_at_the_start(self):
        for text in ['Hey Jarvis', ' Hey, JARVIS. Read the time.', 'Hey Jarvis, are you there?']:
            self.assertTrue(phrase_at_start(text))
        for text in ['Hello Jarvis', 'Hey Harvester', 'Say hey Jarvis', 'Jarvis', 'Hey Jarvisian']:
            self.assertFalse(phrase_at_start(text))


    def test_verifier_rejects_suffixes_but_accepts_a_punctuated_address(self):
        for text in ["Hey Jarvis's update", "Hey Jarvis’s update", "Hey Jarvis-like helper",
                     "Hey Jarvis‑like helper", "Hey Jarvis_2", "Hey Jarvis2", "Hey Jarvis/Assistant"]:
            with self.subTest(text=text):
                self.assertFalse(phrase_at_start(text))
        for text in ["Hey Jarvis?", "Hey, Jarvis: what's up?", "Hey! Jarvis, can you help?"]:
            with self.subTest(text=text):
                self.assertTrue(phrase_at_start(text))
