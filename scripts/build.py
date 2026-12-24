# Copyright (c) 2026 The kirimasim-uvm-builder Authors
# SPDX-License-Identifier: Apache-2.0 WITH LLVM-exception
"""Bundle the offline app deterministically using only the standard library."""

import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
TARGET = ROOT / "dist" / "standalone.html"


def render() -> bytes:
    html = (SRC / "index.html").read_text(encoding="utf-8")
    css = (SRC / "app.css").read_text(encoding="utf-8")
    stylesheet = '<link rel="stylesheet" href="app.css" />'
    if html.count(stylesheet) != 1 or "</style" in css.lower():
        raise ValueError("Check the CSS entry point")
    html = html.replace(stylesheet, f"<style>\n{css}</style>")
    license_text = (ROOT / "LICENSE").read_text(encoding="utf-8")
    if f"`{license_text}`" not in (SRC / "license.js").read_text(encoding="utf-8"):
        raise ValueError("src/license.js differs from LICENSE")
    scripts = []
    for name in ("license.js", "builder.js", "app.js"):
        tag = f'<script defer src="{name}"></script>'
        code = (SRC / name).read_text(encoding="utf-8")
        if html.count(tag) != 1 or "</script" in code.lower():
            raise ValueError(f"Check the script entry point for {name}")
        html = html.replace(tag, "")
        scripts.append(f"<script>\n{code}</script>")
    # Inline script tags do not honor defer. Run them after the markup instead.
    if html.count("</body>") != 1:
        raise ValueError("Missing body end tag")
    html = html.replace("</body>", "\n".join(scripts) + "\n  </body>")
    html = "\n".join(line.rstrip() for line in html.splitlines()) + "\n"
    return html.encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    output = render()
    if args.check:
        if not TARGET.exists() or output != TARGET.read_bytes():
            raise SystemExit("Stale standalone app. Run python3 scripts/build.py")
        print("Standalone app matches src/")
    else:
        TARGET.parent.mkdir(exist_ok=True)
        TARGET.write_bytes(output)
        print(f"Wrote dist/standalone.html ({len(output)} bytes)")


if __name__ == "__main__":
    main()
