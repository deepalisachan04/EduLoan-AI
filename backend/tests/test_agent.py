import tempfile, unittest
from pathlib import Path
from unittest.mock import patch
from loan_counselor_agent import LoanCounselorAgent
class AgentTests(unittest.TestCase):
    def test_history_and_reset(self):
        with tempfile.TemporaryDirectory() as d:
            agent=LoanCounselorAgent(db_path=Path(d)/'test.db')
            with patch.object(agent,'generate',return_value='Example answer'):
                result=agent.get_loan_recommendation({'name':'Test'},'Question','a')
                self.assertEqual(result['response'],'Example answer')
                self.assertEqual(len(agent.history('a')),2)
                self.assertEqual(agent.history('b'),[])
                agent.reset_conversation('a')
                self.assertEqual(agent.history('a'),[])
    def test_missing_key(self):
        with tempfile.TemporaryDirectory() as d:
            agent=LoanCounselorAgent(db_path=Path(d)/'test.db'); agent.api_key=None
            with self.assertRaises(RuntimeError): agent.generate('test')
