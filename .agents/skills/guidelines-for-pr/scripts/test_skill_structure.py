"""Check references, portability and required contrastive examples."""

import json
import re
import unittest
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
REFERENCES = ROOT / "references"
SKILL = ROOT / "SKILL.md"
DOCS = [SKILL, *(REFERENCES.glob("*.md")), ROOT / "assets" / "pr-template.md"]


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def sections(markdown: str, level: int) -> list[str]:
    return re.split(rf"(?m)^{'#' * level} ", markdown)[1:]


def anchors(markdown: str) -> set[str]:
    """GitHub-style IDs for the plain headings used by this skill."""
    seen = {}
    result = set()
    for heading in re.findall(r"(?m)^#{1,6} +(.+)$", markdown):
        anchor = re.sub(r"[^\w\s-]", "", heading.lower()).replace(" ", "-")
        count = seen.get(anchor, 0)
        seen[anchor] = count + 1
        result.add(f"{anchor}-{count}" if count else anchor)
    return result


class SkillStructureTests(unittest.TestCase):
    def test_cases_cover_every_rule_id(self):
        catalog = read(REFERENCES / "problem-catalog.md")
        registry = json.loads(read(REFERENCES / "rules.json"))
        ids = set(re.findall(r"(?m)^\| (PRC-\d{3}) \|", catalog))
        self.assertEqual(ids, set(registry["rule_ids"]))
        self.assertEqual(len(ids), 14)
        self.assertFalse(ids - set(re.findall(r"PRC-\d{3}", read(REFERENCES / "cases.md"))))

    def test_rule_references_are_registered(self):
        ids = set(json.loads(read(REFERENCES / "rules.json"))["rule_ids"])
        for path in DOCS:
            with self.subTest(path=path.name):
                self.assertFalse(set(re.findall(r"PRC-\d{3}", read(path))) - ids)

    def test_instructions_do_not_embed_single_repository_case(self):
        for path in DOCS:
            with self.subTest(path=path.name):
                self.assertNotRegex(
                    read(path),
                    r"LyghtKit|github\.com/Jeong-Rae|PR\s*#\d+|\b(?:BC|Slice|SQLite|UnitOfWork)\b",
                )

    def test_cases_are_optional_and_single_case_removed(self):
        skill = read(SKILL)
        self.assertIn("[cases.md](references/cases.md)", skill)
        self.assertIn("필요한 경우에만 참고", skill)
        self.assertFalse((REFERENCES / "case-pr38.md").exists())
        self.assertFalse((REFERENCES / "sources.md").exists())

    def test_core_principles_have_good_bad_and_discrimination(self):
        principles = [
            block
            for block in sections(read(SKILL), 3)
            if re.match(r"\d+\. ", block)
        ]
        self.assertGreaterEqual(len(principles), 6)
        for block in principles:
            with self.subTest(heading=block.splitlines()[0]):
                for label in ("Bad", "Good", "판단 기준"):
                    self.assertEqual(block.count(f"**{label}:**"), 1)

    def test_examples_contain_counterexamples(self):
        cases = read(REFERENCES / "cases.md")
        blocks = [
            block for block in sections(cases, 2) if "**상황과 증거:**" in block
        ]
        self.assertGreaterEqual(len(blocks), 13)
        self.assertIn("가상", cases)
        self.assertEqual(len(blocks), cases.count("**판단/반례:**"))
        for block in blocks:
            with self.subTest(heading=block.splitlines()[0]):
                for label in ("**상황과 증거:**", "- 부적절한 설명:", "**판단/반례:**"):
                    if label == "- 부적절한 설명:" and "- 부적절한 수정:" in block:
                        continue
                    self.assertIn(label, block)
                self.assertTrue(
                    "- 적절한 설명:" in block or "- 적절한 수정:" in block
                )

    def test_repository_template_matches_asset_when_present(self):
        template = ROOT.parents[2] / ".github" / "pull_request_template.md"
        if not template.is_file():
            self.skipTest("skill has no repository template")
        self.assertEqual(read(template), read(ROOT / "assets" / "pr-template.md"))

    def test_all_local_links_resolve(self):
        count = 0
        for path in DOCS:
            for target in re.findall(r"\[[^\]]+\]\(([^)\s]+)\)", read(path)):
                if "://" in target or target.startswith("mailto:"):
                    continue
                target_path, _, anchor = unquote(target).partition("#")
                destination = (path.parent / target_path).resolve() if target_path else path
                with self.subTest(source=path.name, target=target):
                    self.assertTrue(destination.is_file(), str(destination))
                    if anchor:
                        self.assertIn(anchor, anchors(read(destination)))
                count += 1
        self.assertGreaterEqual(count, len(DOCS))


if __name__ == "__main__":
    unittest.main()
