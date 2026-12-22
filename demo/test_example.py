import unittest


def total(prices):
    return sum(prices)


class TotalTests(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(total([]), 0)

    def test_prices(self):
        self.assertEqual(total([10, 20]), 30)
