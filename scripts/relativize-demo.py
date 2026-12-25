#!/usr/bin/env python3
"""Make the demo bundle mount-agnostic.

The Jigsmith build writes the manifest's basePath into every link, so a bundle
built with "/demo/" only works when the site sits at the domain root: on a
project page (/<repo>/demo/) every stylesheet, script, and artifact link points
at the root and 404s — the gallery renders as a raw list.

This rewrites those links relative to each page, which works at any mount path:
the domain root, a custom domain under /<repo>/, anywhere. Run it after
refreshing the gallery shell (see README.md):

    scripts/relativize-demo.py

It is idempotent: pages with no absolute /demo/ links are left alone.
"""
from __future__ import annotations

import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEMO = ROOT / "demo"


def main() -> None:
    changed = 0
    for page in sorted(DEMO.rglob("*.html")):
        depth = len(page.relative_to(DEMO).parts) - 1
        up = "../" * depth
        text = page.read_text(encoding="utf-8")
        # The bundle's own root link ("/demo/") becomes the page's directory.
        new = text.replace('"/demo/"', f'"{up or "./"}"')
        # Everything else is relative to the bundle root, so climb back up.
        new = new.replace('"/demo/', f'"{up}')
        if new != text:
            page.write_text(new, encoding="utf-8")
            changed += 1
            print(f"rewrote {page.relative_to(ROOT)} ({depth} deep)")
    print(f"{changed} page(s) rewritten")


if __name__ == "__main__":
    main()
