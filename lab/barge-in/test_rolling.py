"""Small numeric checks for the offline rolling echo estimate."""
import unittest

import numpy as np

from rolling_probe import CALIBRATION, RATE, rolling_residual, shift


class RollingFitTest(unittest.TestCase):
    def setUp(self):
        self.reference = np.random.default_rng(801).normal(0, .2, 2 * RATE)

    def test_removes_a_stable_delayed_copy(self):
        mixture = .57 * shift(self.reference, 100)
        residual = rolling_residual(self.reference, mixture)
        self.assertLess(float(np.max(np.abs(residual[CALIBRATION:]))), 1e-10)

    def test_later_mixture_does_not_change_earlier_residual(self):
        mixture = .57 * shift(self.reference, 100)
        boundary = CALIBRATION + 2 * (RATE // 10)
        changed = mixture.copy()
        changed[boundary:] += .2
        np.testing.assert_array_equal(
            rolling_residual(self.reference, mixture)[:boundary],
            rolling_residual(self.reference, changed)[:boundary],
        )
