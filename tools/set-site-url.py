#!/usr/bin/env python3
"""
Point the whole site at a new domain in one command.

    python3 tools/set-site-url.py https://newindiatailoring.netlify.app

Rewrites: canonical, og:url, og:image, twitter:image, JSON-LD url/image/logo,
sitemap.xml, robots.txt. Run it once after you know the final address.
"""
import re, sys, pathlib

OLD = "https://ranjithvettayan.github.io/new-india-expert-tailoring"

def main():
    if len(sys.argv) != 2:
        print(__doc__); return 1
    new = sys.argv[1].rstrip("/")
    if not new.startswith(("http://", "https://")):
        print("Give a full URL, e.g. https://shop.netlify.app"); return 1
    root = pathlib.Path(__file__).resolve().parent.parent
    files = list(root.glob("*.html")) + [root / "sitemap.xml", root / "robots.txt"]
    changed = 0
    for f in files:
        if not f.exists():
            continue
        t = f.read_text()
        n = t.replace(OLD, new)
        if n != t:
            f.write_text(n); changed += 1
    print(f"{changed} files now point at {new}")
    print("Next: commit, push, and let the host rebuild.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
