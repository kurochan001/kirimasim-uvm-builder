# Copyright (c) 2026 The kirimasim-uvm-builder Authors
# SPDX-License-Identifier: Apache-2.0 WITH LLVM-exception
"""Operate the standalone app in headless Chrome without network access. Set CHROME to choose the browser."""

import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
NAMES = ("google-chrome", "chromium", "chromium-browser", "chrome")


def main():
    chrome = os.getenv("CHROME") or next(filter(None, map(shutil.which, NAMES)), None)
    if not chrome:
        raise SystemExit("Chrome or Chromium is not found. Set CHROME to its executable.")
    html = (ROOT / "dist/standalone.html").read_text(encoding="utf-8")
    script = (ROOT / "tests/ui.js").read_text(encoding="utf-8")
    assert html.count("</body>") == 1
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as name:
        page = Path(name) / "ui.html"
        page.write_text(html.replace("</body>", f"<script>\n{script}</script></body>"), encoding="utf-8")
        result = subprocess.run(
            [chrome, "--headless", "--disable-background-networking", "--host-resolver-rules=MAP * ~NOTFOUND",
             f"--user-data-dir={name}/profile", "--virtual-time-budget=20000", "--dump-dom", page.as_uri()],
            text=True, encoding="utf-8", capture_output=True, timeout=120)
    title = re.search(r"<title>(.*?)</title>", result.stdout)
    if not title or title[1] != "UI PASS":
        raise SystemExit(f"{title[1] if title else 'No page'}\n{result.stderr[-2000:]}")
    print("Standalone app passed the browser checks.")


if __name__ == "__main__":
    main()
