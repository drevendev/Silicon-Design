import hashlib
import json
import subprocess
import tempfile
import unittest
import warnings
import zipfile
from copy import copy
from pathlib import Path

from tools import skill_archive as archive
from tools.skill_release import pin


VERSION = '2026.12.29.1'
GUIDE = 'skills/new/references/sub/guide.md'


class ArchiveTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(temp.cleanup)
        cls.root = Path(temp.name) / 'source'
        cls.root.mkdir()

        def git(*args):
            return subprocess.check_output(
                ['git', '-c', 'user.name=Archive fixture', '-c', 'user.email=test@example.invalid',
                 '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', *args],
                cwd=cls.root, stderr=subprocess.PIPE).decode().strip()

        cls.git = staticmethod(git)
        git('init', '-q', '-b', 'main')
        (cls.root / 'LICENSE').write_bytes(b'Example')
        (cls.root / 'docs').mkdir()
        (cls.root / 'docs/example.md').write_bytes(b'Optional reading')
        git('add', '.')
        git('commit', '-qm', 'base')
        git('checkout', '-qb', 'candidate')
        for path, data in {
            'skills/first/SKILL.md': b'[More](https://github.com/drevendev/Silicon-Design/blob/master/docs/example.md)',
            'skills/new/SKILL.md': b'[Guide](references/sub/guide.md)',
            GUIDE: b'Nested guide',
        }.items():
            (cls.root / path).parent.mkdir(parents=True, exist_ok=True)
            (cls.root / path).write_bytes(data)
        pin(cls.root, 'HEAD', VERSION)
        git('add', '.')
        git('commit', '-qm', 'portable files')
        git('checkout', '-q', 'main')
        git('merge', '--no-ff', '-qm', 'release', 'candidate')
        git('tag', VERSION)
        cls.payload = archive.source(cls.root, tag=VERSION)

    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.output = Path(temp.name)
        self.zip = self.output / f'silicon-design-skills-{VERSION}.zip'
        archive.build(self.output, *self.payload)

    def test_inventory_and_rehearsal(self):
        archive.verify(self.output, *self.payload)
        with zipfile.ZipFile(self.zip) as package:
            inventory = json.loads(package.read(archive.INVENTORY))
            self.assertEqual(inventory['source_revision'], self.git('rev-parse', 'HEAD'))
            self.assertEqual(inventory['release'], VERSION)
            self.assertEqual(set(inventory['files']), set(self.git('ls-files').splitlines()) - {'docs/example.md'})
            self.assertEqual(inventory['files'][GUIDE], hashlib.sha256(b'Nested guide').hexdigest())
        with self.assertRaisesRegex(ValueError, 'empty directory'):
            archive.build(self.output, *self.payload)
        self.git('checkout', '-q', 'candidate')
        try:
            with self.assertRaisesRegex(ValueError, 'merge commit'):
                archive.source(self.root)
            archive.source(self.root, rehearsal=True)
        finally:
            self.git('checkout', '-q', 'main')

    def test_reject_dirty_checkout_and_wrong_tag(self):
        with self.assertRaisesRegex(ValueError, 'requested tag'):
            archive.source(self.root, tag='other')
        changed = self.root / 'untracked.txt'
        changed.write_bytes(b'local')
        try:
            with self.assertRaisesRegex(ValueError, 'clean checkout'):
                archive.source(self.root)
        finally:
            changed.unlink()
        self.git('checkout', '-qb', 'second')
        try:
            self.git('commit', '--allow-empty', '-qm', 'unrelated')
            self.git('checkout', '-qb', 'other-merge', 'main')
            self.git('merge', '--no-ff', '-qm', 'wrong revision', 'second')
            with self.assertRaisesRegex(ValueError, 'does not point to HEAD'):
                archive.source(self.root)
        finally:
            self.git('checkout', '-q', 'main')

    def test_reject_malformed_identity_or_unsafe_release_name(self):
        for value in (None, {}, [], '../../other', '2026.02.29.2', '1979.01.01.1', VERSION + '/part'):
            with self.subTest(value=value), self.assertRaises(ValueError):
                archive.parse_identity(json.dumps({'format': 'silicon-skill-release-1', 'version': value}))
        with self.assertRaises(ValueError):
            archive.parse_identity(b'[]')

    def test_reject_missing_nested_guide_duplicate_extra_stale_and_wrong_source(self):
        with zipfile.ZipFile(self.zip) as package:
            entries = [(info, package.read(info)) for info in package.infolist()]
        for fault in ('missing', 'duplicate', 'extra', 'stale', 'revision', 'metadata'):
            with self.subTest(fault=fault):
                with zipfile.ZipFile(self.zip, 'w') as package:
                    for original, data in entries:
                        info = copy(original)
                        if info.filename == GUIDE:
                            if fault == 'missing':
                                continue
                            if fault == 'stale':
                                data = b'Altered text'
                            if fault == 'metadata':
                                info.external_attr = 0o120777 << 16
                        if info.filename == archive.INVENTORY and fault == 'revision':
                            data = data.replace(self.git('rev-parse', 'HEAD').encode(), b'0' * 40)
                        package.writestr(info, data)
                    if fault == 'extra':
                        package.writestr('obsolete.md', b'old')
                    if fault == 'duplicate':
                        with warnings.catch_warnings():
                            warnings.simplefilter('ignore', UserWarning)
                            package.writestr(GUIDE, b'copy')
                # Even a new matching checksum must not hide a different tree.
                self.refresh_checksums()
                with self.assertRaisesRegex(ValueError, 'ZIP entries|differs from Git|ZIP metadata'):
                    archive.verify(self.output, *self.payload)

    def refresh_checksums(self):
        (self.output / archive.SUMS).write_bytes(archive.checksums(self.output, self.zip.name))

    def test_reject_incomplete_download_bad_checksum_and_standalone_identity(self):
        (self.output / archive.SUMS).unlink()
        with self.assertRaisesRegex(ValueError, 'expected exactly'):
            archive.verify(self.output, *self.payload)
        self.refresh_checksums()
        (self.output / archive.IDENTITY).write_bytes(b'{}')
        with self.assertRaisesRegex(ValueError, 'SHA256SUMS mismatch'):
            archive.verify(self.output, *self.payload)
        self.refresh_checksums()
        with self.assertRaisesRegex(ValueError, 'standalone'):
            archive.verify(self.output, *self.payload)


if __name__ == '__main__':
    unittest.main()
