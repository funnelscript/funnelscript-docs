#!/usr/bin/env python3
"""Verify internal Markdown links and optionally build a clean release zip."""

from __future__ import annotations

import argparse
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LINK_RE = re.compile(r"\[[^\]]+\]\(([^)]+)\)")
SKIP_PREFIXES = ("http://", "https://", "mailto:", "#")
EXCLUDED_NAMES = {".DS_Store", "__MACOSX", "__pycache__", ".git", "dist", "node_modules"}


def iter_markdown_files(base: Path) -> list[Path]:
    files: list[Path] = []
    for path in sorted(base.rglob("*.md")):
        if any(part in EXCLUDED_NAMES for part in path.parts):
            continue
        files.append(path)
    return files


def check_links(base: Path) -> list[str]:
    errors: list[str] = []
    for md_file in iter_markdown_files(base):
        text = md_file.read_text(encoding="utf-8")
        for match in LINK_RE.finditer(text):
            target = match.group(1).strip()
            if not target or target.startswith(SKIP_PREFIXES):
                continue
            rel_path = target.split("#", 1)[0]
            if not rel_path:
                continue
            resolved = (md_file.parent / rel_path).resolve()
            if not resolved.exists():
                errors.append(
                    f"{md_file.relative_to(base)}: broken link -> {target}"
                )
    return errors


def build_zip(base: Path, output_path: Path) -> Path:
    doc_roots = [base / "README.md", *sorted(base.glob("[0-9][0-9]-*"))]
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for item in doc_roots:
            if item.is_file():
                zf.write(item, f"funnelscript-docs/{item.name}")
            elif item.is_dir():
                for file_path in sorted(item.rglob("*")):
                    if file_path.is_dir() or any(part in EXCLUDED_NAMES for part in file_path.parts):
                        continue
                    arcname = Path("funnelscript-docs") / file_path.relative_to(base)
                    zf.write(file_path, arcname.as_posix())
    return output_path


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify docs links and build zip")
    parser.add_argument(
        "--zip",
        type=Path,
        default=None,
        help="Optional output path for clean docs zip (e.g. dist/funnelscript-docs-v1.0.0.zip)",
    )
    args = parser.parse_args()

    errors = check_links(ROOT)
    if errors:
        print("Broken relative links detected:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    md_count = len(iter_markdown_files(ROOT))
    print(f"Verified {md_count} Markdown files: 0 broken relative links.")

    if args.zip is not None:
        out = build_zip(ROOT, (ROOT / args.zip).resolve() if not args.zip.is_absolute() else args.zip)
        print(f"Built clean archive: {out}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
