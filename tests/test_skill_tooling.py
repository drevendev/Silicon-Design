import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]


def module(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / 'tools' / (name + '.py'))
    value = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(value)
    return value


release = module('skill_release')
activation = module('activation')


class ReleaseTests(unittest.TestCase):
    def test_old_package_stays_pinned_when_handbook_advances(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'skills/sample').mkdir(parents=True)
            (root / 'docs').mkdir()
            entry = root / 'skills/sample/SKILL.md'
            entry.write_text('[depth](https://github.com/drevendev/Silicon-Design/blob/master/docs/guide.md)\n', encoding='utf-8')
            guide = root / 'docs/guide.md'
            guide.write_text('Version one.\n', encoding='utf-8')
            def git(*args):
                return subprocess.check_output(['git', *args], cwd=root, stderr=subprocess.PIPE).decode().strip()
            git('init', '--quiet')
            git('add', '.')
            git('-c', 'user.name=Synthetic Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'fixture')
            revision = git('rev-parse', 'HEAD')
            release.pin(root, revision, 'test.1')
            original = entry.read_bytes()
            self.assertIn(revision, original.decode())
            self.assertNotIn('/master/', original.decode())
            self.assertEqual(release.check_release(root), [])
            identity = root / 'skills-release.json'
            manifest_bytes = identity.read_bytes()
            tree = git('rev-parse', 'HEAD^{tree}').encode()
            entry.write_bytes(original.replace(revision.encode(), tree))
            identity.write_bytes(manifest_bytes.replace(revision.encode(), tree))
            self.assertIn('must identify a Git commit', release.check_release(root)[0])
            entry.write_bytes(original)
            identity.write_bytes(manifest_bytes)
            guide.write_text('Version two.\n', encoding='utf-8')
            self.assertEqual(entry.read_bytes(), original)
            self.assertTrue(release.check_release(root))
            # Forging the working-file digest must not certify the old URL.
            manifest_path = root / 'skills-release.json'
            manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
            manifest['optional_depth'][0]['sha256_lf_utf8'] = release.text_hash(guide.read_text(encoding='utf-8'))
            manifest_path.write_text(json.dumps(manifest), encoding='utf-8')
            self.assertTrue(any('differs from the pinned Git source' in issue for issue in release.check_release(root)))
            with self.assertRaises(ValueError):
                release.pin(root, revision, 'test.2')
            self.assertEqual(entry.read_bytes(), original)
            git('add', 'docs/guide.md')
            git('-c', 'user.name=Synthetic Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'advance guide')
            newer = git('rev-parse', 'HEAD')
            release.pin(root, newer, 'test.2')
            self.assertEqual(release.check_release(root), [])
            self.assertIn(newer, entry.read_text(encoding='utf-8'))
            self.assertIn(revision, original.decode())

    def test_checked_in_release_matches_optional_depth(self):
        self.assertEqual(release.check_release(ROOT), [])


class ActivationTests(unittest.TestCase):
    def setUp(self):
        self.paths = {'silicon-design-review': ['skills/silicon-design-review/SKILL.md']}
        self.case = {'allowed': ['silicon-design-review'], 'required_any': ['silicon-design-review']}

    def test_codex_requires_successful_read_not_self_report_or_listing(self):
        events = [
            {'type': 'item.completed', 'item': {'type': 'agent_message', 'text': 'I used silicon-design-review'}},
            {'type': 'item.completed', 'item': {'type': 'command_execution', 'command': 'Get-ChildItem skills/silicon-design-review/SKILL.md', 'exit_code': 0}},
            {'type': 'item.completed', 'item': {'type': 'command_execution', 'command': 'Get-Content skills/silicon-design-review/SKILL.md', 'exit_code': 1}},
            {'type': 'turn.completed'}]
        observed, completed = activation.observed_skills('codex', events, self.paths)
        self.assertEqual(observed, set())
        self.assertEqual(activation.score(self.case, observed, completed, 0), 'failed')
        events.append({'type': 'item.completed', 'item': {'type': 'command_execution', 'command': 'Get-Content skills\\silicon-design-review\\SKILL.md', 'exit_code': 0}})
        observed, completed = activation.observed_skills('codex', events, self.paths)
        self.assertEqual(activation.score(self.case, observed, completed, 0), 'passed')

    def test_codex_echo_grep_and_comment_mentions_are_not_reads(self):
        path = self.paths['silicon-design-review'][0]
        for command in (f'echo cat {path}', f'printf "Get-Content {path}"',
                        f'cat README.md | grep -F {path}', f'cat README.md # cat {path}'):
            with self.subTest(command=command):
                events = [{'type': 'item.completed', 'item': {'type': 'command_execution', 'command': command, 'exit_code': 0}}, {'type': 'turn.completed'}]
                observed, completed = activation.observed_skills('codex', events, self.paths)
                self.assertEqual(observed, set())
                self.assertNotEqual(activation.score(self.case, observed, completed, 0), 'passed')

    def test_codex_ambiguous_and_partial_reads_stay_unobserved(self):
        path = self.paths['silicon-design-review'][0]
        for command in (f'cat {path} | head -n 2', f'echo ready; cat {path}',
                        f'Get-Content -TotalCount 2 {path}', f'head {path}', f'python read_script.py {path}'):
            with self.subTest(command=command):
                events = [{'type': 'item.completed', 'item': {'type': 'command_execution', 'command': command, 'exit_code': 0}}, {'type': 'turn.completed'}]
                observed, completed = activation.observed_skills('codex', events, self.paths)
                self.assertEqual(activation.score(self.case, observed, completed, 0), 'unobserved')
                self.assertEqual(activation.score({'allowed': [], 'required_any': []}, observed, completed, 0), 'unobserved')

    def test_codex_simple_shell_wrappers_preserve_actual_read_operands(self):
        path = self.paths['silicon-design-review'][0]
        for command in (f'cat -- "{path}"', f'bash -lc \'cat "{path}"\'',
                        f'pwsh -NoProfile -Command \'Get-Content -Raw -LiteralPath "{path}" -Encoding utf8\''):
            with self.subTest(command=command):
                events = [{'type': 'item.completed', 'item': {'type': 'command_execution', 'command': command, 'exit_code': 0}}, {'type': 'turn.completed'}]
                observed, completed = activation.observed_skills('codex', events, self.paths)
                self.assertEqual(activation.score(self.case, observed, completed, 0), 'passed')

    def test_posix_skill_paths_are_case_sensitive_for_both_hosts(self):
        path = '/fixture/skills/silicon-design-review/SKILL.md'
        paths = {'silicon-design-review': [path]}
        codex = [{'type': 'item.completed', 'item': {'type': 'command_execution', 'command': 'cat ' + path.lower(), 'exit_code': 0}}, {'type': 'turn.completed'}]
        claude = [{'type': 'assistant', 'message': {'content': [{'type': 'tool_use', 'id': 'read-1', 'name': 'Read', 'input': {'file_path': path.lower()}}]}},
                  {'type': 'user', 'message': {'content': [{'type': 'tool_result', 'tool_use_id': 'read-1', 'content': 'different file'}]}}, {'type': 'result', 'is_error': False}]
        self.assertEqual(activation.observed_skills('codex', codex, paths)[0], set())
        self.assertEqual(activation.observed_skills('claude', claude, paths)[0], set())

    def test_claude_requires_confirmed_tool_result(self):
        self.paths = {'silicon-design-review': ['C:/fixture/.claude/skills/silicon-design-review/SKILL.md']}
        events = [{'type': 'assistant', 'message': {'content': [{'type': 'tool_use', 'id': 'skill-1', 'name': 'Skill', 'input': {'skill': 'silicon-design-review'}}]}}, {'type': 'result', 'is_error': False}]
        observed, completed = activation.observed_skills('claude', events, self.paths)
        self.assertEqual(activation.score(self.case, observed, completed, 0), 'unobserved')
        events.insert(1, {'type': 'user', 'message': {'content': [{'type': 'tool_result', 'tool_use_id': 'skill-1', 'content': 'Base directory for this skill: C:/fixture/.claude/skills/silicon-design-review'}]}})
        observed, completed = activation.observed_skills('claude', events, self.paths)
        self.assertEqual(activation.score(self.case, observed, completed, 0), 'passed')
        events[1]['message']['content'][0]['is_error'] = True
        self.assertEqual(activation.observed_skills('claude', events, self.paths)[0], set())

    def test_claude_skill_result_requires_exact_project_directory(self):
        directory = 'C:/fixture/.claude/skills/silicon-design-review'
        paths = {'silicon-design-review': [directory + '/SKILL.md']}
        events = [{'type': 'assistant', 'message': {'content': [{'type': 'tool_use', 'id': 'skill-1', 'name': 'Skill', 'input': {'skill': 'silicon-design-review'}}]}},
                  {'type': 'user', 'message': {'content': [{'type': 'tool_result', 'tool_use_id': 'skill-1', 'content': ''}]}}, {'type': 'result', 'is_error': False}]
        result = events[1]['message']['content'][0]
        for reported in (directory + '-old', 'C:/personal/.claude/skills/silicon-design-review'):
            result['content'] = 'Base directory for this skill: ' + reported
            self.assertEqual(activation.observed_skills('claude', events, paths)[0], set())
        result['content'] = [{'type': 'text', 'text': 'Base directory for this skill: ' + directory}]
        self.assertEqual(activation.observed_skills('claude', events, paths)[0], {'silicon-design-review'})

    def test_same_name_global_package_does_not_prove_project_package_read(self):
        paths = {'silicon-design-review': ['C:/fixture/.agents/skills/silicon-design-review/SKILL.md', '.agents/skills/silicon-design-review/SKILL.md']}
        events = [{'type': 'item.completed', 'item': {'type': 'command_execution', 'command': 'Get-Content C:/personal/.agents/skills/silicon-design-review/SKILL.md', 'exit_code': 0}}, {'type': 'turn.completed'}]
        self.assertEqual(activation.observed_skills('codex', events, paths)[0], set())
        events[0]['item']['command'] = 'Get-Content ".agents/skills/silicon-design-review/SKILL.md"'
        self.assertEqual(activation.observed_skills('codex', events, paths)[0], {'silicon-design-review'})

    def test_native_process_timeout_is_retained_without_success(self):
        with tempfile.TemporaryDirectory() as directory:
            stdout, stderr, code = activation.execute([sys.executable, '-c', 'import time; print("started",flush=True); time.sleep(20)'], directory, 0.2)
            self.assertIsNone(code)
            self.assertIn('timed out', stderr)

    def test_failed_or_incomplete_run_is_not_successful_negative_control(self):
        case = {'allowed': [], 'required_any': []}
        self.assertEqual(activation.score(case, set(), True, 0), 'passed')
        self.assertEqual(activation.score(case, set(), False, 0), 'unobserved')
        self.assertEqual(activation.score(case, set(), True, 1), 'unobserved')
        self.assertEqual(activation.score(case, {'silicon-design-review'}, True, 0), 'failed')

    def test_unknown_tool_trace_is_unobserved_not_a_passing_negative(self):
        events = [{'type': 'item.completed', 'item': {'type': 'mcp_tool_call'}}, {'type': 'turn.completed'}]
        observed, completed = activation.observed_skills('codex', events, self.paths)
        self.assertEqual(activation.score({'allowed': [], 'required_any': []}, observed, completed, 0), 'unobserved')

    def test_partial_empty_and_unsupported_claude_reads_cannot_pass_either_control(self):
        path = self.paths['silicon-design-review'][0]
        for tool, data, content in (
                ('Read', {'file_path': path, 'limit': 1}, '---'),
                ('Read', {'file_path': path, 'offset': 42}, 'last line'),
                ('Read', {'file_path': path}, ''),
                ('Bash', {'command': 'cat ' + path}, 'contents'),
                ('Skill', {'skill': 'silicon-design-review'}, 'unidentified package')):
            with self.subTest(tool=tool, data=data):
                events = [
                    {'type': 'assistant', 'message': {'content': [{'type': 'tool_use', 'id': 'r', 'name': tool, 'input': data}]}},
                    {'type': 'user', 'message': {'content': [{'type': 'tool_result', 'tool_use_id': 'r', 'content': content}]}},
                    {'type': 'result', 'is_error': False}]
                self.assertEqual(activation.observed_skills('claude', events, self.paths), (set(), False))
        events[0]['message']['content'][0].update(name='Read', input={'file_path': path})
        events[1]['message']['content'][0]['content'] = 'skill instructions'
        self.assertEqual(activation.observed_skills('claude', events, self.paths), ({'silicon-design-review'}, True))

    def test_malformed_trace_is_unobserved(self):
        for host, broken, finish in (
                ('claude', {'type': 'assistant', 'message': None}, {'type': 'result', 'is_error': False}),
                ('codex', {'type': 'item.completed', 'item': None}, {'type': 'turn.completed'}),
                ('codex', {'type': 'item.completed', 'item': {'type': 'command_execution', 'command': None, 'exit_code': 0}}, {'type': 'turn.completed'}),
                ('codex', [], {'type': 'turn.completed'})):
            with self.subTest(host=host, broken=broken):
                self.assertEqual(activation.observed_skills(host, [broken, finish], self.paths), (set(), False))

    def test_all_shipped_packages_have_explicit_and_implicit_cases(self):
        cases = activation.load_corpus(ROOT)['cases']
        packages = {p.parent.name for p in (ROOT / 'skills').glob('*/SKILL.md')}
        for mode in ('explicit', 'implicit'):
            self.assertEqual({name for case in cases if case['mode'] == mode for name in case['required_any']}, packages)

    def test_subset_freezes_actual_prompts_and_distinguishes_unrun_from_unselected(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / 'attempt'
            with mock.patch.object(activation.shutil, 'which', return_value=sys.executable), \
                    mock.patch.object(activation, 'execute', return_value=('[]\n', 'fixture failure', 1)) as execute:
                activation.run(ROOT, output, 'codex', {'explicit-fix-ru', 'review-ru'}, 21)
            frozen = json.loads((output / 'inputs.json').read_text(encoding='utf-8'))
            prompts = frozen['selected_prompts']
            self.assertEqual(set(prompts), {'explicit-fix-ru', 'review-ru'})
            self.assertTrue(prompts['explicit-fix-ru'].startswith('$silicon-design-fix '))
            self.assertTrue(prompts['review-ru'].startswith('Сделай'))
            self.assertEqual(frozen['timeout_seconds'], 21)
            execute.assert_called_once()
            self.assertEqual(execute.call_args.args[0][-1], prompts['explicit-fix-ru'])
            report = json.loads((output / 'results.json').read_text(encoding='utf-8'))
            self.assertEqual(report['unrun_cases'], ['review-ru'])
            rows = {case['id']: case for case in report['cases']}
            self.assertEqual(len(rows), len(frozen['corpus']['cases']))
            self.assertEqual(rows['explicit-fix-ru']['status'], 'unobserved')
            self.assertEqual(rows['review-ru']['status'], 'untested')
            self.assertEqual(rows['blind-review-en']['status'], 'untested')
            self.assertFalse((output / 'blind-review-en').exists())

    def test_changed_package_cannot_pass_negative_control(self):
        def fake_turn(command, workspace, timeout):
            entry = workspace / '.claude/skills/silicon-design-review/SKILL.md'
            entry.write_text('fixture change', encoding='utf-8')
            return '{"type":"result","is_error":false}\n', '', 0

        with tempfile.TemporaryDirectory() as directory:
            with mock.patch.object(activation.shutil, 'which', return_value=sys.executable), \
                    mock.patch.object(activation, 'execute', side_effect=fake_turn):
                rows = activation.run(ROOT, Path(directory) / 'attempt', 'claude', {'docs-ru'}, 21)
            row = next(case for case in rows if case['id'] == 'docs-ru')
            self.assertEqual(row['status'], 'unobserved')
            self.assertIn('frozen inputs', row['error'])

    def test_corpus_and_frozen_project_preparation(self):
        corpus = activation.load_corpus(ROOT)
        self.assertEqual({c['mode'] for c in corpus['cases']}, {'explicit', 'implicit', 'negative'})
        self.assertEqual({c['language'] for c in corpus['cases']}, {'en', 'ru'})
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / 'attempt'
            frozen = activation.prepare(ROOT, output, 'claude')
            self.assertEqual(frozen['corpus'], corpus)
            self.assertTrue(frozen['selected_prompts']['explicit-game-ru'].startswith('/silicon-game-ui '))
            project = output / corpus['cases'][0]['id'] / 'project'
            self.assertTrue((project / '.claude/skills/silicon-design-review/references/interactive-checks.md').is_file())
            self.assertTrue((project / 'interface.html').is_file())
            self.assertTrue(frozen['input_sha256'])
            self.assertFalse(any('__pycache__' in p or p.endswith('.pyc') for p in frozen['input_sha256']))
            with self.assertRaises(ValueError):
                activation.prepare(ROOT, output, 'claude')

    def test_corpus_rejects_vacuous_positives_and_ill_typed_cases(self):
        valid = activation.load_corpus(ROOT)
        base = next(case for case in valid['cases'] if case['id'] == 'review-en')
        valid = dict(valid, cases=[base])
        variants = [[], dict(valid, version=''), dict(valid, cases=['not an object'])]
        for patch in ({'required_any': []}, {'allowed': 'silicon-design-review'}, {'prompt': 7},
                      {'allowed': ['silicon-design-review', 'silicon-design-review']},
                      {'required_any': [7]}, {'mode': 'explicit', 'required_any': ['silicon-design-review', 'silicon-interface-build'],
                                               'allowed': ['silicon-design-review', 'silicon-interface-build']}):
            case = dict(base, **patch)
            variants.append(dict(valid, cases=[case]))
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'skills/silicon-design-review').mkdir(parents=True)
            (root / 'skills/silicon-interface-build').mkdir()
            (root / 'skills/silicon-design-review/SKILL.md').touch()
            (root / 'skills/silicon-interface-build/SKILL.md').touch()
            (root / 'evals/activation').mkdir(parents=True)
            (root / 'evals/activation/cases.json').write_text(json.dumps(valid), encoding='utf-8')
            self.assertEqual(activation.load_corpus(root), valid)
            for corpus in variants:
                with self.subTest(corpus=corpus):
                    (root / 'evals/activation/cases.json').write_text(json.dumps(corpus), encoding='utf-8')
                    with self.assertRaises(ValueError):
                        activation.load_corpus(root)

    def test_attempt_cannot_be_prepared_inside_source_checkout(self):
        with self.assertRaises(ValueError):
            activation.prepare(ROOT, ROOT / 'must-not-be-created', 'codex')
        self.assertFalse((ROOT / 'must-not-be-created').exists())


if __name__ == '__main__':
    unittest.main()
