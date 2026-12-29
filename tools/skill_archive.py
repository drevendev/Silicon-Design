#!/usr/bin/env python3
"""Build or verify portable Silicon Design release assets against committed Git blobs."""
import argparse
import hashlib
import json
import re
import subprocess
import tempfile
import zipfile
import zlib
from datetime import date
from pathlib import Path

if __package__:
    from .skill_release import check_release
else:
    from skill_release import check_release

IDENTITY = 'skills-release.json'
INVENTORY = 'package-manifest.json'
SUMS = 'SHA256SUMS'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def parse_identity(data):
    identity = json.loads(data)
    if not isinstance(identity, dict) or identity.get('format') != 'silicon-skill-release-1':
        raise ValueError('unsupported release identity')
    version = identity.get('version')
    if (not isinstance(version, str) or len(version) > 64
            or not re.fullmatch(r'[0-9]{4}\.[0-9]{2}\.[0-9]{2}\.[0-9]+', version)):
        raise ValueError('expected a YYYY.MM.DD.N release version')
    day = date.fromisoformat(version[:10].replace('.', '-'))
    if not 1980 <= day.year <= 2107:
        raise ValueError('release date outside ZIP range')
    return version, (day.year, day.month, day.day, 0, 0, 0)


def source(root, *, rehearsal=False, tag=None):
    def git(*args):
        return subprocess.check_output(['git', '--no-replace-objects', *args], cwd=root)

    if git('status', '--porcelain', '--untracked-files=normal'):
        raise ValueError('use a clean checkout and keep release assets outside it')
    revision, *parents = git('rev-list', '--parents', '-1', 'HEAD').decode().split()
    tree = git('ls-tree', '-rz', revision, '--', 'LICENSE', IDENTITY, 'skills')
    files = {}
    folders = set()
    for row in tree.rstrip(b'\0').split(b'\0'):
        if not row:
            continue
        meta, name = row.decode().split('\t', 1)
        mode, kind, oid = meta.split()
        if kind != 'blob' or mode not in ('100644', '100755') or '\\' in name or ':' in name:
            raise ValueError(f'unsupported payload entry: {name}')
        if name.startswith('skills/'):
            parts = name.split('/')
            if len(parts) < 3:
                raise ValueError(f'expected a skill folder: {name}')
            folders.add(parts[1])
        files[name] = git('cat-file', 'blob', oid)
    if not folders or 'LICENSE' not in files or IDENTITY not in files:
        raise ValueError('missing skills, license or release identity')
    if len(set(name.casefold() for name in files)) != len(files):
        raise ValueError('payload names collide on case-insensitive filesystems')
    for folder in folders:
        if f'skills/{folder}/SKILL.md' not in files:
            raise ValueError(f'{folder}: missing SKILL.md')

    version, timestamp = parse_identity(files[IDENTITY])
    issues = check_release(root)
    if issues:
        raise ValueError('\n'.join(issues))
    if not rehearsal:
        if tag is not None and tag != version:
            raise ValueError(f'requested tag differs from {IDENTITY}')
        if len(parents) < 2:
            raise ValueError('expected the release merge commit with full history')
        tagged = git('rev-parse', '--verify', f'refs/tags/{version}^{{commit}}').decode().strip()
        if tagged != revision:
            raise ValueError(f'tag {version} does not point to HEAD')
    inventory = {
        'release': version,
        'source_revision': revision,
        'files': {name: digest(files[name]) for name in sorted(files)},
        'scope': 'Complete portable skill folders, versioned optional depth and MIT notice.',
    }
    files[INVENTORY] = (json.dumps(inventory, indent=2) + '\n').encode()
    return f'silicon-design-skills-{version}.zip', timestamp, files


def checksums(directory, archive):
    rows = []
    for name in (archive, IDENTITY):
        with (directory / name).open('rb') as asset:
            rows.append(f'{hashlib.file_digest(asset, "sha256").hexdigest()}  {name}\n')
    return ''.join(rows).encode()


def build(directory, archive, timestamp, files):
    directory.mkdir(parents=True, exist_ok=True)
    if any(directory.iterdir()):
        raise ValueError('build into an empty directory')
    with zipfile.ZipFile(directory / archive, 'x') as package:
        for name in sorted(files):
            entry = zipfile.ZipInfo(name, timestamp)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            package.writestr(entry, files[name], compress_type=zipfile.ZIP_DEFLATED)
    (directory / IDENTITY).write_bytes(files[IDENTITY])
    (directory / SUMS).write_bytes(checksums(directory, archive))


def verify(directory, archive, timestamp, files):
    if {path.name for path in directory.iterdir()} != {archive, IDENTITY, SUMS}:
        raise ValueError('expected exactly the ZIP, release identity and SHA256SUMS')
    if (directory / SUMS).read_bytes() != checksums(directory, archive):
        raise ValueError('SHA256SUMS mismatch')
    if (directory / IDENTITY).read_bytes() != files[IDENTITY]:
        raise ValueError(f'standalone {IDENTITY} differs from Git')
    with zipfile.ZipFile(directory / archive) as package:
        if package.comment or package.namelist() != sorted(files):
            raise ValueError('duplicate, missing, extra or unordered ZIP entries or archive comment')
        for entry in package.infolist():
            name = entry.filename
            if (entry.orig_filename != name or entry.date_time != timestamp or entry.create_system != 3
                    or entry.external_attr != 0o100644 << 16 or entry.extra or entry.comment
                    or entry.compress_type != zipfile.ZIP_DEFLATED or entry.flag_bits & 1):
                raise ValueError(f'{name}: unexpected ZIP metadata')
            if entry.file_size != len(files[name]) or package.read(entry) != files[name]:
                raise ValueError(f'{name}: payload differs from Git')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    commands.add_parser('check', help='rehearse on a clean commit without a tag or persistent assets')
    for command in ('build', 'verify'):
        sub = commands.add_parser(command)
        sub.add_argument('directory', type=Path)
        sub.add_argument('--tag', help='also require this exact release tag')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    try:
        if args.command == 'check':
            payload = source(root, rehearsal=True)
            with tempfile.TemporaryDirectory() as output:
                build(Path(output), *payload)
                verify(Path(output), *payload)
        else:
            payload = source(root, tag=args.tag)
            if args.command == 'build':
                build(args.directory, *payload)
            verify(args.directory, *payload)
    except (OSError, ValueError, subprocess.CalledProcessError, zipfile.BadZipFile, zlib.error) as error:
        parser.exit(1, f'Cannot {args.command} release: {error}\n')
    print(f'{args.command} OK: {payload[0]}, {len(payload[2])} entries')


if __name__ == '__main__':
    main()
