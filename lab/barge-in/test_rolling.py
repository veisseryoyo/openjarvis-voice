"""Small numeric checks for the offline rolling echo estimate."""
import unittest

import numpy as np

from rolling_probe import CALIBRATION, RATE, rolling_residual, shift, suppress_coherent_blocks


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


class CoherenceTest(unittest.TestCase):
    def test_coherent_echo_block_is_suppressed(self):
        ref = np.random.default_rng(817).normal(0, .3, 2 * RATE)
        residual = .58 * shift(ref, 821)
        filtered = suppress_coherent_blocks(ref, residual)
        self.assertLess(float(np.max(np.abs(filtered[CALIBRATION:]))), 1e-8)
        projected = suppress_coherent_blocks(ref, residual, subtract=True)
        self.assertLess(float(np.max(np.abs(projected[CALIBRATION:]))), 1e-8)

    def test_independent_block_is_kept_without_future_samples(self):
        rng = np.random.default_rng(91)
        ref, independent = rng.normal(0, .4, (2, 2 * RATE))
        filtered = suppress_coherent_blocks(ref, independent)
        np.testing.assert_array_equal(independent, filtered)
        boundary = CALIBRATION + 3 * 320
        late = independent.copy()
        late[boundary:] = shift(ref, 821)[boundary:]
        np.testing.assert_array_equal(filtered[:boundary], suppress_coherent_blocks(ref, late)[:boundary])
