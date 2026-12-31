# Copyright (c) 2026 The kirimasim-uvm-builder Authors
# SPDX-License-Identifier: Apache-2.0 WITH LLVM-exception
"""Check offline ZIP output and optionally run the actual template and simulator."""

import argparse
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import sys
import tempfile
import tomllib
import zipfile

ROOT = Path(__file__).resolve().parents[1]
NOTICE = ("Copyright (c) 2026 The kirimasim-uvm-builder Authors", "SPDX-License-Identifier: Apache-2.0 WITH LLVM-exception")


def run(args, cwd, *, stdin="", success=True):
    result = subprocess.run(args, cwd=cwd, input=stdin, text=True, capture_output=True, timeout=240)
    if (result.returncode == 0) != success:
        raise AssertionError(f"{args} returned {result.returncode}\n{result.stdout}\n{result.stderr}")
    return result.stdout


def extract(tmp, case, dest):
    c = case["c"]
    with zipfile.ZipFile(tmp / case["archive"]) as archive:
        assert len(archive.namelist()) == 14 + int(c["random"])
        assert archive.testzip() is None
        for path in archive.namelist():
            assert path.startswith(case["kit"] + "/") and ".." not in Path(path).parts
        archive.extractall(dest)
    return dest / case["kit"]


def check_kit(tmp, case):
    c = case["c"]
    dest = tmp / ("space in path " + case["archive"])
    kit = extract(tmp, case, dest)
    assert (kit / "LICENSE").read_bytes() == (ROOT / "LICENSE").read_bytes()
    for rel in [*case["overlay"], "generate.py"]:
        mark = "//" if rel.endswith((".sv", ".svh")) else "#"
        assert (kit / rel).read_text(encoding="utf-8").startswith("".join(f"{mark} {line}\n" for line in NOTICE)), rel
    tasks = json.loads((kit / ".vscode/tasks.json").read_text())["tasks"]
    assert [t["label"] for t in tasks] == ["UVM: Generate", "UVM: Prepare", "UVM: Run"]
    assert tasks[-1]["args"][-1].endswith(case["exec"])
    for task in tasks[1:]:
        assert task["options"]["cwd"] == "${workspaceFolder}/../" + case["project"]
        run(["bash", "-n", "-c", task["args"][-1]], kit)
    target = dest / case["project"]
    (target / "scripts").mkdir(parents=True)
    (target / "scripts/dv.py").touch()
    info = target / "project.toml"
    header = 'schema = "kirimasim-uvm-template.project/1"\nrole = "project"\n'
    info.write_text(header + 'name = "unrelated"\n')
    cmd = [sys.executable, "generate.py"]
    run(cmd, kit, stdin="APPLY\n", success=False)
    assert not (target / "tb").exists()
    info.write_text(header + f'name = "{target.name}"\n')
    run(cmd, kit, stdin="NO\n")
    assert not (target / "tb").exists()
    if os.name == "posix":
        (target / "tb").symlink_to(dest, target_is_directory=True)
        run(cmd, kit, stdin="APPLY\n", success=False)
        (target / "tb").unlink()
        assert not (target / "rtl").exists()
    run(cmd, kit, stdin="APPLY\n")
    for rel in case["overlay"]:
        assert (target / rel).read_bytes() == (kit / rel).read_bytes()
    config = target / "tb/builder.toml"
    data = tomllib.loads(config.read_text())
    assert data["schema"] == "kirimasim-uvm-template.sim/1"
    build, = data["build"]
    test, = data["test"]
    assert test == {"name": c["test"], "build": c["dut"], "kind": "uvm"}
    assert build["top"] == c["top"] and build["scope"] == c["top"] + ".u_dut"
    for path in build["files"]:
        assert (target / path).is_file()
    config.write_text("# User edit\n")
    run(cmd, kit, stdin="APPLY\n", success=False)
    assert config.read_text() == "# User edit\n"


def check_errors(tmp, case):
    """Unsupported Python versions and a failing template end with a message and not with a traceback."""
    dest = tmp / "errors"
    kit = extract(tmp, case, dest)
    old = "import runpy, sys; sys.version_info = (3, 9, 6); runpy.run_path('generate.py', run_name='__main__')"
    scripts = dest / "kirimasim-uvm-template/scripts"
    scripts.mkdir(parents=True)
    (scripts / "dv.py").write_text("raise SystemExit(2)\n")
    for args, message in ((["-c", old], "Python 3.12 or later"),
                          (["-c", old.replace("(3, 9, 6)", "(3, 11, 0)")], "Python 3.12 or later"),
                          (["generate.py"], "failed with exit code 2")):
        result = subprocess.run([sys.executable, *args], cwd=kit, input="y\n", text=True, capture_output=True, timeout=60)
        assert result.returncode == 1 and message in result.stderr, result.stderr
        assert "Traceback" not in result.stderr
    assert not (dest / case["project"]).exists()


def samples(output, c):
    meta = json.loads((output / "run.json").read_text())
    assert meta["passed"] is True and meta["seed"] == int(c["seed"]) and meta["test"] == c["test"]
    log = (output / "run.log").read_text()
    rows = re.findall(r"\[SAMPLE\] i=(\d+) data=(\d+) result=(\d+)", log)
    assert len(rows) == (96 if c["random"] else 32)
    expected = 0
    for index, (i, value, result) in enumerate(rows):
        assert int(i) == index
        value = int(value)
        if index >= 32:
            assert 0 <= value <= {"counter": 15, "register": 239, "adder": 223}[c["template"]]
        if c["template"] == "counter":
            expected = (expected + value) % 256
        elif c["template"] == "register":
            if value >= 128:
                expected = value - 128
        else:
            expected = sum(divmod(value, 16))
        assert int(result) == expected, (index, result, expected)
    return rows


def integration(tmp, cases, template):
    if not os.getenv("KIRIMASIM") or not os.getenv("UVM_HOME"):
        raise SystemExit("Set KIRIMASIM and UVM_HOME before running integration checks.")
    for case in cases:
        c = case["c"]
        if c["sim"] != "kirimasim" or not c["waves"]:
            continue
        dest = tmp / ("real-" + case["archive"])
        kit = extract(tmp, case, dest)
        (dest / "kirimasim-uvm-template").symlink_to(template, target_is_directory=True)
        run([sys.executable, "generate.py"], kit, stdin="y\nAPPLY\n")
        target = dest / case["project"]
        run(shlex.split(case["exec"]), target)
        output = target / "work" / (c["test"] + "_" + c["seed"])
        rows = samples(output, c)
        assert (output / "waves.fst").stat().st_size > 0
        make = [arg for arg in shlex.split(case["make"]) if not arg.startswith(("OUT=", "WAVES="))]
        run([*make, "OUT=work/replay"], target)
        replay = target / "work/replay"
        assert samples(replay, c) == rows
        assert not (replay / "waves.fst").exists()
        print(f"{c['template']}, random={c['random']}: {len(rows)} samples, FST and Make replay OK", flush=True)


def main():
    if sys.version_info < (3, 12):
        raise SystemExit("Python 3.12 or later is required")
    node = subprocess.check_output(["node", "-p", "process.versions.node"], text=True).strip()
    version = tuple(map(int, node.split(".")))
    if not (version >= (26, 15, 0) or
            version[0] == 24 and version >= (24, 24, 0) or
            version[0] == 22 and version >= (22, 24, 0)):
        raise SystemExit("Required: Node.js 22.24.0+ (22.x), 24.24.0+ (24.x), or 26.15.0+")
    if not __debug__:
        raise SystemExit("Run checks with Python assertions enabled.")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--template", type=Path, help="Trusted Git clone for the UVM integration tests")
    args = parser.parse_args()
    subprocess.run([sys.executable, "scripts/build.py", "--check"], cwd=ROOT, check=True)
    with tempfile.TemporaryDirectory() as name:
        tmp = Path(name)
        subprocess.run(["node", "tests/generate.mjs", name], cwd=ROOT, check=True)
        cases = json.loads((tmp / "cases.json").read_text())
        for case in cases:
            check_kit(tmp, case)
        check_errors(tmp, cases[0])
        print("All 24 archives, VS Code tasks and project guards passed.", flush=True)
        if args.template:
            integration(tmp, cases, args.template.resolve(strict=True))


if __name__ == "__main__":
    main()
