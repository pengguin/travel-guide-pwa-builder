#!/usr/bin/env python3
"""Stamp or check the explicit public shell of a generated standalone guide."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path


MARKER = "// travel-guide-pwa-builder: public starter v2"
RELEASE = re.compile(r"^const RELEASE_ID = '(?:__STARTER_RELEASE__|[a-f0-9]{20})';$", re.M)
DIGESTS = re.compile(r"^const SHELL_DIGESTS = \{[^\n]*\};$", re.M)
REQUIRED = {"./", "./index.html", "./styles.css", "./app.js", "./trip-state.js",
            "./data/trip-data.js", "./manifest.webmanifest"}


def public_file(root: Path, url: str) -> Path:
    """Resolve one unambiguous local URL. Never discover files by walking a project."""
    parts = (url[2:] or "index.html").split("/")
    if not url.startswith("./") or any(not re.fullmatch(r"[\w-][\w.-]*", part) for part in parts):
        raise ValueError(f"Unsafe starter asset path: {url}")
    if parts[0].lower() in {"api", "auth", "members", "private", "private-data"}:
        raise ValueError(f"Non-public starter path: {url}")
    path = root.joinpath(*parts)
    if path.name == "service-worker.js" or path.resolve() != path or not path.is_file():
        raise ValueError(f"Missing or invalid starter asset: {url}")
    return path


def refresh(root: Path, *, check: bool = False) -> str:
    root = root.resolve()
    worker = root / "service-worker.js"
    if worker.is_symlink() or not worker.is_file():
        raise ValueError("Expected a local standalone service-worker.js")
    # Normalize checkout line endings in the worker template only. Offline
    # resources still use their exact deploy bytes, including line endings.
    source = worker.read_text(encoding="utf-8")
    if not source.startswith(MARKER + "\n") or "__TRIP_ID__" in source:
        raise ValueError("Expected a generated v2 starter. Refusing to modify another worker.")
    lists = re.findall(r"^const APP_SHELL = (\[.*?\]);$", source, re.M | re.S)
    if len(lists) != 1 or len(RELEASE.findall(source)) != 1 or len(DIGESTS.findall(source)) != 1:
        raise ValueError("Expected one APP_SHELL, RELEASE_ID and SHELL_DIGESTS")
    urls = json.loads(lists[0])
    if not isinstance(urls, list) or not all(isinstance(url, str) for url in urls):
        raise ValueError("APP_SHELL must contain only public relative URLs")
    if len(set(urls)) != len(urls) or not REQUIRED.issubset(urls):
        raise ValueError("APP_SHELL contains duplicates or lacks core files")
    digests = {url: hashlib.sha256(public_file(root, url).read_bytes()).hexdigest() for url in urls}
    manifest = json.dumps(digests, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    normalized = DIGESTS.sub(lambda _: f"const SHELL_DIGESTS = {manifest};", source)
    normalized = RELEASE.sub("const RELEASE_ID = '__STARTER_RELEASE__';", normalized)
    release = hashlib.sha256(normalized.encode("utf-8")).hexdigest()[:20]
    stamped = RELEASE.sub(f"const RELEASE_ID = '{release}';", normalized)
    if stamped != source:
        if check:
            raise ValueError("Stale starter release. Run scripts/refresh_starter.py on the guide.")
        worker.write_bytes(stamped.encode("utf-8"))
    return release


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path)
    parser.add_argument("--check", action="store_true", help="report stale public assets without writing")
    args = parser.parse_args()
    try:
        release = refresh(args.project.expanduser(), check=args.check)
    except (OSError, ValueError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1
    print(f"Standalone public release {release}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
