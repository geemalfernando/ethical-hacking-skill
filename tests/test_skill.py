"""Checks the scoring code inside SKILL.md, the example report and the plugin files."""
import itertools
import json
import re
import shutil
import subprocess
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import pytest

ROOT = Path(__file__).parents[1]
SKILL = (ROOT / "plugin/skills/ethical-hacking/SKILL.md").read_text(encoding="utf-8")
space: dict = {}
CODE = re.findall(r"```python\n(.*?)```", SKILL, re.S)
exec(CODE[0], space)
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


@pytest.mark.parametrize(("vector", "says"), [
    ("CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N", "only for CVSS 3.1"), ("AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", "must start with"),
    ("CVSS:3.1/AV:N/AC:L/PR:N/UI:N/C:H/I:H/A:H", "wrong: S$"), ("CVSS:3.1/AV:X/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:HH", "wrong: AV, A$"), ("CVSS:3.1/", "AV, AC"),
])
def test_wrong_vectors_get_a_clear_message(vector, says):
    with pytest.raises(ValueError, match=says):
        cvss31(vector)


def test_same_scores_as_the_red_hat_library():
    from cvss import CVSS3
    parts = {"AV": "NALP", "AC": "LH", "PR": "NLH", "UI": "NR", "S": "UC", "C": "HLN", "I": "HLN", "A": "HLN"}
    for x in itertools.product(*parts.values()):
        v = "CVSS:3.1/" + "/".join(f"{k}:{y}" for k, y in zip(parts, x, strict=True))
        c = CVSS3(v)
        assert cvss31(v) == (float(c.base_score), c.severities()[0]), v


def test_cvss_4_example_is_right(capsys):
    exec(CODE[1], {})
    assert capsys.readouterr().out.strip() == re.search(r"# (9\.3 Critical)", CODE[1])[1]


def test_example_report_has_the_right_scores():
    found = re.findall(r"\*\*Severity:\*\* ([\d.]+) (\w+), `(CVSS[^`]+)`", (ROOT / "examples/report.md").read_text(encoding="utf-8"))
    assert len(found) == 2
    for score, level, vector in found:
        assert cvss31(vector) == (float(score), level)


def test_skill_header():
    head = re.match(r"---\nname: (.+)\ndescription: \"(.+)\"\nlicense: (.+)\n---\n", SKILL)
    assert head and head[1] == "ethical-hacking"
    assert len(head[2]) <= 1024
    assert head[3] == json.loads((ROOT / "plugin/.claude-plugin/plugin.json").read_text(encoding="utf-8"))["license"]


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
    assert [tuple(x) for x in json.loads(run.stdout)] == [cvss31("CVSS:3.1/" + v) for v in vectors]


@pytest.mark.parametrize(("status", "exit_code"), [(200, 0), (500, 1)])
def test_load_test_stops_by_itself(tmp_path, status, exit_code):
    """The script from the skill, only faster, against a small server on this computer."""
    seen = []

    class Page(BaseHTTPRequestHandler):
        def do_GET(self):
            seen.append(self.headers["User-Agent"])
            self.send_response(status)
            self.send_header("Content-Length", "0")
            self.end_headers()

        def log_message(self, *args):
            pass

    script = CODE[2]
    for old, new in (("between(1, 4)", "between(0.1, 0.2)"), ("(60, 2), (180,", "(2, 2), (4,"), ("(480,", "(8,")):
        assert old in script
        script = script.replace(old, new)
    (tmp_path / "loadtest.py").write_text(script, encoding="utf-8")
    server = ThreadingHTTPServer(("127.0.0.1", 0), Page)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    run = subprocess.run([sys.executable, "-m", "locust", "-f", "loadtest.py", "--headless", "--host", f"http://127.0.0.1:{server.server_port}"],
                         cwd=tmp_path, capture_output=True, text=True, timeout=60)
    server.shutdown()
    assert run.returncode == exit_code, run.stdout + run.stderr
    assert ("STOPPED" in run.stdout) == (status == 500)
    assert set(seen) == {"load-test (contact: you@example.com)"}


def test_load_test_has_a_limit():
    assert "PEAK = min(int(os.getenv(\"PEAK\", \"10\")), 50)" in CODE[2]
