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
        for text in ['Wave 1 / 8 \u00b7 3 turns left', 'Farm \u00b7 Always active',
                     'Волна 1 / 8 \u00b7 Осталось 3 хода', 'Ферма \u00b7 Всегда активна']:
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

    def test_hard_rejection_even_in_math(self):
        for text in ['\u00b7', '2 \u00b7 3 = 6', '5 N\u00b7m', r'\(1 &middot; 2\)',
                     '<math>\n<mo>&middot;</mo></math>', '3&#183;5', 'x&#xB7;y']:
            with self.subTest(text=text):
                self.assertIn('U+00B7 blocks', self.findings(text, '.html')[0])

    def test_authored_and_assembled_copy(self):
        for suffix, text in [('.md', 'Note &#183;'), ('.txt', '\u00b7'),
                             ('.mjs', "const value = '&mid' + 'dot;'"),
                             ('.js', "const value = '&#x' +\n 'B7;'"),
                             ('.js', "const value = '&' +\n 'mid' +\n 'dot;'"),
                             ('.tsx', r'`&mid${"dot;"}`'),
                             ('.css', r'b::after {content:"\b7 "}'),
                             ('.json', r'{"label":"\u00b7"}'),
                             ('.html', '<output aria-live="polite" title="&middot;"></output>')]:
            with self.subTest(text=text):
                self.assertIn('U+00B7 blocks', self.findings(text, suffix)[0])

    def test_math_and_layout(self):
        good = '<b>Wave 1 / 8</b><strong>3 turns left</strong><p>2 × 3 = 6</p> 5 N⋅m'
        self.assertFalse(self.findings(good + '<math>\n<mo>⋅</mo></math>', '.html'))
        self.assertFalse(self.findings(r'{"formula":"x ⋅ y"}', '.json'))
        self.assertFalse(self.findings('Use the notation U+00B7.', '.md'))
        self.assertIn(':2:', self.findings(good + '\nFarm \u00b7 Always active', '.html')[0])
