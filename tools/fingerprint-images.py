#!/usr/bin/env python3
"""
Cache-bust the images by putting a content hash in the URL.

    python3 tools/fingerprint-images.py

Every reference to assets/images/<file> becomes assets/images/<file>?v=<8 hex>.
When the bytes of a file change, its hash changes, the URL changes, and no
browser or CDN can serve the previous picture. Run this after replacing any
image, and a year-long cache header becomes safe.

Idempotent: an existing ?v= is replaced, never duplicated.
"""
import hashlib, pathlib, re

EXTS = r"(?:jpg|jpeg|png|svg|webp|gif|avif|css|js)"
REF = re.compile(r"(assets/(?:images|css|js)/[A-Za-z0-9._@\-]+\." + EXTS + r")(\?v=[0-9a-f]+)?")

def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    images = root / "assets" / "images"

    def hash_of(path: pathlib.Path) -> str:
        return hashlib.md5(path.read_bytes()).hexdigest()[:8]

    targets = list(root.glob("*.html")) + [root / "site.webmanifest",
                                           root / "assets" / "css" / "style.css"]
    changed_files = 0
    refs = 0
    for f in targets:
        if not f.exists():
            continue
        text = f.read_text()
        original = text

        def repl(m):
            nonlocal refs
            rel, _old = m.group(1), m.group(2)
            p = root / rel
            if not p.exists():
                return m.group(0)
            refs += 1
            return f"{rel}?v={hash_of(p)}"

        text = REF.sub(repl, text)
        if text != original:
            f.write_text(text)
            changed_files += 1

    print(f"{refs} image URLs fingerprinted across {changed_files} files")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
