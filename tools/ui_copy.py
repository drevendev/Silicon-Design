"""Check literal interface copy and locale files, including encoded separators."""

import re
import sys
from html import unescape
from pathlib import Path

UI_FILES = {'.html', '.htm', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte',
            '.css', '.scss', '.svg', '.json', '.yaml', '.yml', '.po', '.ftl', '.strings'}
DOT = re.compile('[·•‧∙⋅●◦・⦁]')
ESCAPE = re.compile(r'\\(?:u\{([0-9a-f]{1,6})\}|u([0-9a-f]{4})|x([0-9a-f]{2})|([0-9a-f]{1,6})[ \t]?)', re.I)
# A number on each side alone is ambiguous ("Wave 1 / 8 [dot] 3 turns left").
# Only exempt standalone products, explicitly marked math and unit products.
MATH = re.compile(r'<math\b[^>]*>.*?</math\s*>|\\\(.*?\\\)', re.I | re.S)
PRODUCT = re.compile(
    r'''(?:^|[>"'=])\s*(?:\d+(?:[.,]\d+)?|[a-zA-Z])(?:\s*[·⋅∙]\s*(?:\d+(?:[.,]\d+)?|[a-zA-Z]))+\s*(?=$|[<"'=])'''
    r'|\b(?:N[·⋅]m|k?W[·⋅]h|Pa[·⋅]s|kg[·⋅]m)\b'
)


def decode(match):
    code = int(next(value for value in match.groups() if value), 16)
    return chr(code) if code <= 0x10ffff else match[0]


def check_file(path):
    source = path.read_text(encoding='utf-8')
    source = MATH.sub(lambda m: '\n' * m[0].count('\n'), source)
    for n, line in enumerate(source.splitlines(), 1):
        decoded = unescape(ESCAPE.sub(decode, line))
        # Repeated punch marks within one decorative element have no labels.
        decoded = re.sub(r'(?<=>)\s*(?:●\s*){2,}(?=<)', '', decoded)
        match = DOT.search(PRODUCT.sub('', decoded))
        if match:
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
             'skills/blind-test/assets', 'tests/prepare_whole_site_fixture.py',
             'tests/prepare_runner_review_fixture.py']
    return list(check_paths(root / name for name in paths))


if __name__ == '__main__':
    findings = (list(check_paths(map(Path, sys.argv[1:]))) if sys.argv[1:]
                else check_ui_copy(Path(__file__).resolve().parents[1]))
    for finding in findings:
        print(finding)
    sys.exit(bool(findings))
