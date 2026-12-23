"""Checks the scoring code inside SKILL.md, the example report and the plugin files."""
import itertools
import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).parents[1]
SKILL = (ROOT / "plugin/skills/ethical-hacking/SKILL.md").read_text(encoding="utf-8")
space: dict = {}
exec(re.search(r"```python\n(.*?)```", SKILL, re.S)[1], space)
cvss31 = space["cvss31"]


@pytest.mark.parametrize(("vector", "score", "level"), [
    ("AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H", 10.0, "Critical"),
    ("AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", 9.8, "Critical"),
    ("AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H", 7.8, "High"),
    ("AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H", 7.5, "High"),
    ("AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N", 6.1, "Medium"),
    ("AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:N/A:N", 5.9, "Medium"),
    ("AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:N", 0.0, "None"),
])
def test_known_scores(vector, score, level):
    assert cvss31("CVSS:3.1/" + vector) == (score, level)


def test_example_report_has_the_right_scores():
    found = re.findall(r"\*\*Severity:\*\* ([\d.]+) (\w+), `(CVSS[^`]+)`", (ROOT / "examples/report.md").read_text(encoding="utf-8"))
    assert len(found) == 2
    for score, level, vector in found:
        assert cvss31(vector) == (float(score), level)


def test_skill_header():
    head = re.match(r"---\nname: (.+)\ndescription: \"(.+)\"\n---\n", SKILL)
    assert head and head[1] == "ethical-hacking"
    assert len(head[2]) <= 1024


def test_plugin_files_agree():
    plugin = json.loads((ROOT / "plugin/.claude-plugin/plugin.json").read_text(encoding="utf-8"))
    market = json.loads((ROOT / ".claude-plugin/marketplace.json").read_text(encoding="utf-8"))
    assert market["plugins"][0]["name"] == plugin["name"] == "ethical-hacking"
    assert f"/plugin install {plugin['name']}@{market['name']}" in (ROOT / "README.md").read_text(encoding="utf-8")
    assert f"## {plugin['version']} " in (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")


@pytest.mark.skipif(not shutil.which("node"), reason="needs Node.js")
def test_website_gives_the_same_scores():
    parts = {"AV": "NALP", "AC": "LH", "PR": "NLH", "UI": "NR", "S": "UC", "C": "HLN", "I": "HLN", "A": "HLN"}
    vectors = ["/".join(f"{k}:{v}" for k, v in zip(parts, x, strict=True)) for x in itertools.product(*parts.values())]
    code = "import {cvss31} from './site/public/cvss.js';let t='';for await(const c of process.stdin)t+=c;console.log(JSON.stringify(JSON.parse(t).map(cvss31)))"
    run = subprocess.run(["node", "--input-type=module", "-e", code], cwd=ROOT, input=json.dumps(vectors), capture_output=True, text=True, check=True)
    assert len(vectors) == 2592
    assert [tuple(x) for x in json.loads(run.stdout)] == [cvss31(v) for v in vectors]
