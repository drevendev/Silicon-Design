import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

from tools import activation


ROOT = Path(__file__).resolve().parents[1]


def launch_error(**changes):
    # Synthetic event with the fields seen on Codex CLI 0.169.0 for #44.
    item = {
        'type': 'command_execution',
        'command': 'Get-Content .agents/skills/silicon-design-fix/SKILL.md',
        'status': 'failed',
        'exit_code': -1,
        'aggregated_output': 'Failed to create unified exec process: registered Core launch requires an installed app',
    }
    return {'type': 'item.completed', 'item': {**item, **changes}}


class NativeActivationTests(unittest.TestCase):
    def test_command_launch_failure_is_unobserved_even_after_turn_completion(self):
        events = [launch_error(), {'type': 'turn.completed'}]
        observed, completed = activation.observed_skills('codex', events, {})
        for expected in (['silicon-design-fix'], []):
            with self.subTest(expected=expected):
                case = {'required_any': expected, 'allowed': expected}
                self.assertEqual(activation.score(case, observed, completed, 0), 'unobserved')

    def test_regular_command_errors_and_prose_do_not_match_host_failure(self):
        for event in (launch_error(type='agent_message'), launch_error(exit_code=1),
                      launch_error(status='completed', exit_code=0),
                      launch_error(aggregated_output='File not found'),
                      launch_error(aggregated_output=None)):
            with self.subTest(event=event):
                self.assertFalse(activation.codex_launch_failed(event))

    def test_command_launch_failure_stops_clean_exit_and_preserves_receipt(self):
        trace = ''.join(json.dumps(e) + '\n' for e in [launch_error(), {'type': 'turn.completed'}])
        with tempfile.TemporaryDirectory() as d:
            output = Path(d) / 'attempt'
            with mock.patch.object(activation.shutil, 'which', return_value=sys.executable), \
                    mock.patch.object(activation, 'execute', return_value=(trace, '', 0)) as execute:
                activation.run(ROOT, output, 'codex', {'explicit-fix-ru', 'review-ru'}, 90)
            execute.assert_called_once()
            report = json.loads((output / 'results.json').read_text(encoding='utf-8'))
            rows = {row['id']: row for row in report['cases']}
            self.assertEqual(report['unrun_cases'], ['review-ru'])
            self.assertEqual(rows['review-ru']['status'], 'untested')
            first = rows['explicit-fix-ru']
            self.assertEqual(first['status'], 'unobserved')
            self.assertEqual(first['exit_code'], 0)
            self.assertIn('launch', first['error'])
            self.assertEqual((output / first['id'] / 'trace.jsonl').read_text(encoding='utf-8'), trace)

    def test_native_prompt_cannot_inherit_caller_input(self):
        with mock.patch.object(activation.subprocess, 'Popen') as launch:
            launch.return_value.communicate.return_value = ('', '')
            activation.execute(['codex', 'exec', 'prompt'], ROOT, 90)
            self.assertEqual(launch.call_args.kwargs['stdin'], subprocess.DEVNULL)
