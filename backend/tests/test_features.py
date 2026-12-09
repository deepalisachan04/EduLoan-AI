import unittest
from features import emi,screen
class Features(unittest.TestCase):
 def test_zero(self): self.assertEqual(emi(dict(amount=12000,rate=0,years=1))['emi'],1000)
 def test_normal(self): self.assertAlmostEqual(emi(dict(amount=2000000,rate=10,years=10))['emi'],26430.15,places=2)
 def test_invalid(self):
  with self.assertRaises(ValueError): emi(dict(amount=-1,rate=10,years=10))
 def test_destination(self):
  rows=screen(dict(destination_country='Italy',collateral='no',currency='INR'))
  self.assertEqual(next(r for r in rows if r['name']=='SBI')['status'],'Historical mismatch')
