#!/usr/bin/env python3
"""Compile every full FunnelScript snippet in the guide with `funnelscript check`.

A block opened with ```funnelscript is a complete program and must compile. A block
opened with ```funnelscript fragment is an excerpt (a trait, an entity, an import
that needs a sibling file) and is skipped. Set FUNNELSCRIPT to choose the binary.
"""

from __future__ import annotations

import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FENCE = re.compile(r"^```funnelscript([^\n]*)\n(.*?)^```", re.MULTILINE | re.DOTALL)


def snippets(base: Path) -> list[tuple[Path, int, str]]:
    found = []
    for path in sorted(base.glob("0[1-5]-*/*.md")):
        text = path.read_text(encoding="utf-8")
        for match in FENCE.finditer(text):
            if "fragment" in match.group(1).split():
                continue
            found.append((path, text.count("\n", 0, match.start()) + 1, match.group(2)))
    return found


def main() -> int:
    binary = os.environ.get("FUNNELSCRIPT", "funnelscript")
    failures = 0
    blocks = snippets(ROOT)
    with tempfile.TemporaryDirectory() as tmp:
        for index, (path, line, source) in enumerate(blocks):
            target = Path(tmp) / f"snippet_{index}.fnls"
            target.write_text(source, encoding="utf-8")
            result = subprocess.run([binary, "check", str(target)], capture_output=True, text=True)
            if result.returncode != 0:
                failures += 1
                print(f"{path.relative_to(ROOT)}:{line}: snippet does not compile", file=sys.stderr)
                print(result.stdout + result.stderr, file=sys.stderr)
    print(f"Checked {len(blocks)} FunnelScript snippets: {failures} failed.")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
