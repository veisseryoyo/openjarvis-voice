import tempfile
import unittest
from pathlib import Path
import wave
from benchmark import classify, FRAME, pcm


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
