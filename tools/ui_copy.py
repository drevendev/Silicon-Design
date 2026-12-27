"""Check authored copy and locales. Pair with rendered checks for dynamic text."""

import re
import sys
from html import unescape
from pathlib import Path

UI_FILES = {'.html', '.htm', '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.vue',
            '.svelte', '.css', '.scss', '.svg', '.json', '.yaml', '.yml', '.po',
            '.ftl', '.strings', '.md', '.mdx', '.txt', '.template', '.py'}
FORBIDDEN = chr(0xB7)
DOT = re.compile('[•‧∙⋅●◦・⦁]')
ESCAPE = re.compile(r'\\(?:u\{([0-9a-f]{1,6})\}|u([0-9a-f]{4})|x([0-9a-f]{2})|([0-9a-f]{1,6})[ \t]?)', re.I)
# Join literal fragments before decoding split entities. Never evaluate code.
JOIN = re.compile(r"""['"`]\s*\+\s*['"`]|\$\{\s*['"`]|['"`]\s*}""")
MATH = re.compile(r'<math\b[^>]*>.*?</math\s*>|\\\(.*?\\\)', re.I | re.S)
PRODUCT = re.compile(
    r'''(?:^|[>"'=])\s*(?:\d+(?:[.,]\d+)?|[a-zA-Z])(?:\s*[⋅∙]\s*(?:\d+(?:[.,]\d+)?|[a-zA-Z]))+\s*(?=$|[<"'=])'''
    r'|\b(?:N⋅m|k?W⋅h|Pa⋅s|kg⋅m)\b'
)


def decode(match):
    code = int(next(value for value in match.groups() if value), 16)
    return chr(code) if code <= 0x10ffff else match[0]


def decoded(text):
    return unescape(ESCAPE.sub(decode, text))


def check_file(path):
    source = path.read_text(encoding='utf-8')
    blocked = {n for n, line in enumerate(source.splitlines(), 1)
               if FORBIDDEN in decoded(line)}
    # Match the concatenated form too. Keep all original newlines except
    # those inside joins and report the first line of a split expression.
    if '&' in source or '\\' in source:
        skipped = set()
        for match in JOIN.finditer(source):
            if '\n' in match[0]:
                skipped.update(i for i in range(match.start(), match.end()) if source[i] == '\n')
        starts = [1] + [n+1 for n, end in enumerate(re.finditer('\n', source), 1)
                        if end.start() not in skipped]
        for n, line in zip(starts, JOIN.sub('', source).split('\n')):
            if FORBIDDEN in decoded(line):
                blocked.add(n)
    for n in sorted(blocked):
        yield f'{path}:{n}: U+00B7 blocks delivery in authored text'

    # Only the softer lookalike check allows math and decorative punch marks.
    if not DOT.search(decoded(source)):
        return
    source = MATH.sub(lambda m: '\n' * m[0].count('\n'), source)
    for n, line in enumerate(source.splitlines(), 1):
        line = re.sub(r'(?<=>)\s*(?:●\s*){2,}(?=<)', '', decoded(line))
        match = DOT.search(PRODUCT.sub('', line))
        if match and n not in blocked:
            yield f'{path}:{n}: check UI separator U+{ord(match[0]):04X}, group labels with layout'


def check_paths(paths):
    for path in paths:
        if path.is_file():
            yield from check_file(path)
        elif path.is_dir():
            for child in sorted(path.rglob('*')):
                if child.is_file() and child.suffix.lower() in UI_FILES:
                    yield from check_file(child)
        else:
            raise FileNotFoundError(path)


def check_ui_copy(root):
    paths = ['index.html', 'examples', 'templates', 'evals/activation/fixture',
             'skills', 'docs', 'checklists', 'tests/prepare_whole_site_fixture.py',
             'tests/prepare_runner_review_fixture.py', 'tests/prepare_blind_runner_fixture.py']
    return list(check_paths([*(root / name for name in paths), *sorted(root.glob('*.md'))]))


if __name__ == '__main__':
    findings = (list(check_paths(map(Path, sys.argv[1:]))) if sys.argv[1:]
                else check_ui_copy(Path(__file__).resolve().parents[1]))
    for finding in findings:
        print(finding)
    sys.exit(bool(findings))
