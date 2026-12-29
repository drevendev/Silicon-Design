#!/usr/bin/env python3
"""Pin optional online depth without copying the handbook into each skill."""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path

REFERENCE = re.compile(r'https://github\.com/drevendev/Silicon-Design/blob/([^/\s]+)/([^\s)]+)')
VERSION = re.compile(r'[0-9A-Za-z][0-9A-Za-z._-]{0,63}')


def depth_file(root, document):
    """Only canonical repository-relative names can identify an immutable Git blob."""
    if ('\\' in document or ':' in document or '\0' in document or
            any(part in ('', '.', '..') for part in document.split('/'))):
        raise ValueError(f'noncanonical optional depth: {document!r}')
    target = (root / document).resolve()
    if not target.is_relative_to(root.resolve()) or not target.is_file():
        raise ValueError(f'missing or escaping optional depth: {document}')
    return target


def text_hash(source):
    return hashlib.sha256(source.replace('\r\n', '\n').encode('utf-8')).hexdigest()


def pin(root, revision, version):
    """Validate every target before writing any package or release identity."""
    def git(*args):
        return subprocess.check_output(['git', '--no-replace-objects', *args], cwd=root, stderr=subprocess.PIPE).decode('utf-8')
    revision = git('rev-parse', '--verify', '--end-of-options', revision + '^{commit}').strip()
    if not re.fullmatch(r'[0-9a-f]{40}', revision) or not VERSION.fullmatch(version):
        raise ValueError('invalid revision or version')
    references, writes = [], []
    for entry in sorted((root / 'skills').glob('*/SKILL.md')):
        source = entry.read_text(encoding='utf-8')
        def replace(match):
            document = match[2]
            target = depth_file(root, document)
            original = git('cat-file', 'blob', revision + ':' + document)
            if text_hash(original) != text_hash(target.read_text(encoding='utf-8')):
                raise ValueError(f'{document}: selected revision does not match working handbook; commit the document first')
            url = f'https://github.com/drevendev/Silicon-Design/blob/{revision}/{document}'
            references.append({'skill': entry.parent.name, 'document': document, 'revision': revision, 'sha256_lf_utf8': text_hash(original), 'url': url})
            return url
        writes.append((entry, REFERENCE.sub(replace, source)))
    if not references:
        raise ValueError('no optional handbook references found')
    if len({(row['skill'], row['document']) for row in references}) != len(references):
        raise ValueError('duplicate optional reference in skill')
    manifest = {'format': 'silicon-skill-release-1', 'version': version, 'depth_revision': revision, 'optional_depth': references}
    for path, source in writes:
        path.write_text(source, encoding='utf-8', newline='\n')
    (root / 'skills-release.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8', newline='\n')
    return manifest


def check_release(root):
    try:
        manifest = json.loads((root / 'skills-release.json').read_text(encoding='utf-8'))
    except (OSError, ValueError) as error:
        return [f'skills-release.json: {error}']
    issues = []
    if (not isinstance(manifest, dict) or manifest.get('format') != 'silicon-skill-release-1'
            or not isinstance(manifest.get('version'), str) or not VERSION.fullmatch(manifest['version'])):
        return ['skills-release.json: unsupported release identity']
    revision = manifest.get('depth_revision', '')
    if not isinstance(revision, str) or not re.fullmatch(r'[0-9a-f]{40}', revision):
        return ['skills-release.json: depth revision must be an immutable commit']
    if not isinstance(manifest.get('optional_depth'), list):
        return ['skills-release.json: expected optional_depth list']
    try:
        kind = subprocess.check_output(['git', '--no-replace-objects', 'cat-file', '-t', revision],
                                       cwd=root, stderr=subprocess.PIPE).strip()
    except subprocess.CalledProcessError:
        return ['skills-release.json: pinned Git source unavailable; fetch the release history before checking']
    if kind != b'commit':
        return ['skills-release.json: depth revision must identify a Git commit']
    links = [(p.parent.name, m[2], m[0]) for p in (root / 'skills').glob('*/SKILL.md') for m in REFERENCE.finditer(p.read_text(encoding='utf-8'))]
    found = set(links)
    if len(links) != len(found):
        issues.append('skills-release.json: duplicate optional reference in skill')
    declared = set()
    pinned_hashes = {}
    for index, row in enumerate(manifest['optional_depth']):
        if not isinstance(row, dict) or not all(isinstance(row.get(k), str) and row[k] for k in
                                                ('skill', 'document', 'revision', 'sha256_lf_utf8', 'url')):
            issues.append(f'skills-release.json: invalid optional_depth row {index}')
            continue
        key = (row['skill'], row['document'], row['url'])
        if key in declared:
            issues.append('skills-release.json: duplicate reference')
        declared.add(key)
        expected = f'https://github.com/drevendev/Silicon-Design/blob/{revision}/{row["document"]}'
        if row['revision'] != revision or row['url'] != expected:
            issues.append(f'{row["skill"]}: optional depth must use the release revision')
        try:
            target = depth_file(root, row['document'])
        except ValueError as error:
            issues.append(f'{row["skill"]}: {error}')
            continue
        if text_hash(target.read_text(encoding='utf-8')) != row['sha256_lf_utf8']:
            issues.append(f'{row["document"]}: handbook changed; deliberately repin optional depth for a new release')
        # A changed working file and a changed manifest digest cannot rewrite
        # the content actually served by an old immutable URL.
        document = row['document']
        if document not in pinned_hashes:
            try:
                source = subprocess.check_output(['git', '--no-replace-objects', 'cat-file', 'blob', revision + ':' + document], cwd=root, stderr=subprocess.PIPE).decode('utf-8')
                pinned_hashes[document] = text_hash(source)
            except subprocess.CalledProcessError:
                issues.append(f'{document}: pinned Git source unavailable; fetch the release history before checking')
                pinned_hashes[document] = None
        if pinned_hashes[document] is not None and pinned_hashes[document] != row['sha256_lf_utf8']:
            issues.append(f'{document}: digest differs from the pinned Git source; deliberately repin the release')
    if not declared or found != declared:
        issues.append('skills-release.json: optional skill links and manifest differ')
    return issues


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--revision', required=True)
    parser.add_argument('--version', required=True)
    args = parser.parse_args()
    try:
        result = pin(Path(__file__).resolve().parents[1], args.revision, args.version)
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        parser.exit(1, f'Cannot pin release: {error}\n')
    print(f'Pinned {len(result["optional_depth"])} optional references for {result["version"]}')


if __name__ == '__main__':
    main()
