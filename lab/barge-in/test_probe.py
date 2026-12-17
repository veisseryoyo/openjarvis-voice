import unittest
import numpy as np
from probe import reference_fit, residual_hit, shift


class ProbeTest(unittest.TestCase):
    def test_fit_recovers_delay_and_gain_in_a_stable_path(self):
        reference = np.random.default_rng(8).normal(0, .15, 10000)
        delay, gain = reference_fit(reference, .6 * shift(reference, 120), 7500, 500)
        self.assertEqual(delay,120)
        self.assertAlmostEqual(gain,.6)

    def test_residual_requires_sustained_energy_after_calibration(self):
        residual=np.zeros(3200)
        residual[640:960]=.2
        self.assertIsNone(residual_hit(residual,640))
        residual[640:1920]=.2
        self.assertEqual(residual_hit(residual,640),120)
        self.assertIsNone(residual_hit(residual,1920))
