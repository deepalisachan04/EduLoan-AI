from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from features import retrieve


class ResearchTests(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.folder = Path(temp.name)
        (self.folder / "sample.txt").write_text(
            "Source: https://example.org/fictional\nVerified: 2026-01-01\n"
            "Fictional checklist for tuition records.", encoding="utf-8")

    def test_source(self):
        hits = retrieve("TUITION", self.folder)
        self.assertEqual([h["source"] for h in hits], ["https://example.org/fictional"])

    def test_no_match(self):
        self.assertEqual(retrieve("unrelated", self.folder), [])

    def test_missing_metadata(self):
        (self.folder / "unverified.txt").write_text("one\ntwo\nunsupported")
        self.assertEqual(retrieve("unsupported", self.folder), [])
