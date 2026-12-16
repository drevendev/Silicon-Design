import tempfile
import unittest
from pathlib import Path

from tools.ui_copy import check_paths


class CopyTests(unittest.TestCase):
    def findings(self, text, suffix):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / ('copy' + suffix)
            path.write_text(text, encoding='utf-8')
            return list(check_paths([path.parent]))

    def test_decisions_in_both_languages(self):
        for text in ['Wave 1 / 8 · 3 turns left', 'Farm · Always active',
                     'Волна 1 / 8 · Осталось 3 хода', 'Ферма · Всегда активна']:
            with self.subTest(text=text):
                self.assertEqual(len(self.findings(text, '.html')), 1)

    def test_encoded_labels(self):
        for text in ['&middot;', '&bull;', '&#183;', '&#x00b7;', '•', '∙', '⋅', '‧', '●']:
            with self.subTest(text=text):
                self.assertTrue(self.findings(f'<button>Farm{text}Ready</button>', '.html'))
        self.assertTrue(self.findings(r'{"farm":"Name \u00B7 Ready"}', '.json'))
        self.assertTrue(self.findings(r"const label = 'Name \xB7 Ready'", '.js'))
        self.assertTrue(self.findings(r"@media(max-width:30em){b::before{content:'\2022 '}}", '.css'))
        self.assertTrue(self.findings(r"a:after { content: '\0000b7' }", '.css'))

    def test_math_and_layout(self):
        good = '<b>Wave 1 / 8</b><strong>3 turns left</strong><p>2 · 3 = 6</p> 5 N·m'
        self.assertFalse(self.findings(good + '<math>\n<mo>&middot;</mo></math>', '.html'))
        self.assertFalse(self.findings(r'{"formula":"x ⋅ y"}', '.json'))
        self.assertTrue(self.findings(good + '\nFarm · Always active', '.html'))
