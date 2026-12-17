"""Offline checks for the ZIP verifier, independent of Git and package dependencies."""
import importlib.util
import io
from pathlib import Path
import unittest
from zipfile import ZipFile, ZipInfo

spec = importlib.util.spec_from_file_location('zip_check', Path(__file__).with_name('check-source-zip.py'))
checker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(checker)


def archive(*items):
    data = io.BytesIO()
    with ZipFile(data, 'w') as z:
        for name, contents, mode in items:
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = mode << 16
            z.writestr(info, contents)
    return data


class Comparison(unittest.TestCase):
    entries = {'plain.txt': (False, b'plain'), 'script.sh': (True, b'script')}
    plain = ('archive/plain.txt', b'plain', 0o100644)
    script = ('archive/script.sh', b'script', 0o100755)

    def test_exact(self):
        self.assertEqual(checker.compare(archive(self.plain, self.script), self.entries, lambda x: x), 2)

    def test_needs_all_files(self):
        with self.assertRaisesRegex(ValueError, 'missing'):
            checker.compare(archive(self.plain), self.entries, lambda x: x)

    def test_changed_bytes_flags_and_extra_file(self):
        trials = [('archive/script.sh', b'other!', 0o100755), ('archive/script.sh', b'script', 0o100644), ('archive/untracked', b'new', 0o100755)]
        for trial, error in zip(trials, ['content', 'executable', 'untracked']):
            with self.subTest(error=error), self.assertRaisesRegex(ValueError, error):
                checker.compare(archive(self.plain, trial), self.entries, lambda x: x)

    def test_regular_file_required(self):
        with self.assertRaisesRegex(ValueError, 'regular file'):
            checker.compare(archive(self.plain, ('archive/script.sh', b'script', 0o120777)), self.entries, lambda x: x)


if __name__ == '__main__':
    unittest.main()
