import json
import tempfile
import unittest
from pathlib import Path

from tools import skill_release


class ReleaseIdentityTests(unittest.TestCase):
    def test_bad_manifest_is_reported_without_a_traceback(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            identity = root / 'skills-release.json'
            valid = {'format': 'silicon-skill-release-1', 'version': 'test.1',
                     'depth_revision': 'a' * 40, 'optional_depth': []}
            for value in (None, [], {**valid, 'version': '../bad'}, {**valid, 'depth_revision': 1},
                          {**valid, 'optional_depth': None}, {**valid, 'optional_depth': [None, {}]}):
                with self.subTest(value=value):
                    identity.write_text(json.dumps(value), encoding='utf-8')
                    self.assertTrue(skill_release.check_release(root))

    def test_depth_path_must_name_one_git_blob_unambiguously(self):
        root = Path(__file__).resolve().parents[1]
        for value in ('docs/../README.md', './README.md', 'docs//workflow.md', 'docs\\workflow.md',
                      '/README.md', 'README.md\0', 'C:/README.md'):
            with self.subTest(value=value), self.assertRaises(ValueError):
                skill_release.depth_file(root, value)

    def test_duplicate_depth_fails_before_writing(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'skills/sample').mkdir(parents=True)
            entry = root / 'skills/sample/SKILL.md'
            link = '[Read](https://github.com/drevendev/Silicon-Design/blob/master/README.md)\n'
            entry.write_text(link * 2, encoding='utf-8')
            (root / 'README.md').write_bytes(b'Guide')
            from unittest.mock import patch
            with patch('subprocess.check_output', side_effect=[b'a' * 40, b'Guide', b'Guide']):
                with self.assertRaisesRegex(ValueError, 'duplicate'):
                    skill_release.pin(root, 'HEAD', 'test.1')
            self.assertEqual(entry.read_text(encoding='utf-8'), link * 2)
            self.assertFalse((root / 'skills-release.json').exists())
