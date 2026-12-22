#!/usr/bin/env python3
"""
Keyword coverage audit — pure Python, no browser needed.

    python3 tools/keyword-audit.py

Playwright would need a downloadable Chromium build, which this environment
cannot fetch, and a headless browser would not tell you anything this does not:
what matters for ranking is the text Google actually reads — title, meta
description, headings, body copy and image alt text. This script reads exactly
those, from the files on disk, so it always matches what is deployed.

It reports, for every target phrase:
  count      how many times it appears in the visible copy of a page
  density    count / words, as a percentage (Google's tolerance ends near 3%)
  T D H      does it appear in the <title> / meta <description> / <h1-h2>?
  alt        does it appear in an image alt attribute?
"""
import re, sys, pathlib, html

PAGES = ["index.html", "fabrics.html", "designs.html", "about.html",
         "contact.html", "shop-info.html"]

# phrase -> the variants that all count as a hit for it
KEYWORDS = {
    "tailoring":     ["tailoring", "tailor"],
    "kallakurichi":  ["kallakurichi", "kalakurichi"],
    "tailor in kallakurichi": ["tailoring in kallakurichi", "tailor in kallakurichi",
                               "tailors in kallakurichi", "tailoring, kallakurichi"],
    "gents":         ["gents", "men's", "menswear"],
    "stitching":     ["stitching", "stitched", "stitch"],
    "shirt":         ["shirt"],
    "pant":          ["pant", "trouser"],
    "suit":          ["suit"],
    "linen":         ["linen"],
    "cotton":        ["cotton"],
    "printed fabric": ["printed fabric", "cotton printed", "print fabric"],
    "alteration":    ["alteration", "alterations", "alter"],
    "measurement":   ["measurement", "measurements", "measure"],
    "fabric":        ["fabric", "fabrics"],
    "dress":         ["dress"],
}

def visible_text(doc: str) -> str:
    doc = re.sub(r"<(script|style)\b.*?</\1>", " ", doc, flags=re.S | re.I)
    doc = re.sub(r"<!--.*?-->", " ", doc, flags=re.S)
    doc = re.sub(r"<[^>]+>", " ", doc)
    return re.sub(r"\s+", " ", html.unescape(doc)).strip()

def head_bits(doc: str):
    title = re.search(r"<title>(.*?)</title>", doc, re.S | re.I)
    desc = re.search(r'<meta name="description" content="(.*?)"', doc, re.S | re.I)
    heads = " ".join(re.findall(r"<h[123][^>]*>(.*?)</h[123]>", doc, re.S | re.I))
    alt = " ".join(re.findall(r'alt="([^"]*)"', doc, re.I))
    clean = lambda s: html.unescape(re.sub(r"<[^>]+>", " ", s)).lower() if s else ""
    return clean(title.group(1) if title else ""), clean(desc.group(1) if desc else ""), clean(heads), clean(alt)

def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    grand = {k: 0 for k in KEYWORDS}
    words_total = 0
    per_page = {}
    for page in PAGES:
        f = root / page
        if not f.exists():
            continue
        doc = f.read_text()
        body = visible_text(doc)
        words = len(body.split())
        words_total += words
        title, desc, heads, alt = head_bits(doc)
        row = {}
        for key, variants in KEYWORDS.items():
            n = sum(body.lower().count(v) for v in variants)
            grand[key] += n
            row[key] = dict(
                n=n,
                density=round(100 * n / words, 2) if words else 0,
                title=any(v in title for v in variants),
                desc=any(v in desc for v in variants),
                head=any(v in heads for v in variants),
                alt=any(v in alt for v in variants),
            )
        per_page[page] = row

    print(f"site visible words: {words_total}\n")
    print(f"{'keyword':<26}{'total':>6}{'dens%':>7}   pages(where it appears in T/D/H/alt)")
    weak = []
    for key in KEYWORDS:
        hits = per_page_hits = [p for p, row in per_page.items() if row[key]["n"]]
        places = []
        for p, row in per_page.items():
            r = row[key]
            marks = "".join(c for c, on in (("T", r["title"]), ("D", r["desc"]),
                                            ("H", r["head"]), ("A", r["alt"])) if on)
            if r["n"]:
                places.append(f"{p.replace('.html','')}{'('+marks+')' if marks else ''}")
        density = round(100 * grand[key] / words_total, 2) if words_total else 0
        worst = max((per_page[p][key]["density"] for p in per_page), default=0)
        flag = ""
        if grand[key] == 0:
            flag = "  <-- MISSING"
            weak.append(key)
        elif worst > 6:
            flag = f"  <-- {worst}% on one page, check for repetition"
            weak.append(key)
        elif not any(per_page[p][key]["title"] or per_page[p][key]["head"] for p in per_page):
            flag = "  <-- never in a title or heading"
            weak.append(key)
        print(f"{key:<26}{grand[key]:>6}{density:>7}   {', '.join(places)}{flag}")

    print("\nPer-page title / description length (target: title <=60 chars, description 120-158)")
    for p in per_page:
        doc = (root / p).read_text()
        t = re.search(r"<title>(.*?)</title>", doc, re.S).group(1)
        d = re.search(r'<meta name="description" content="(.*?)"', doc, re.S)
        dl = len(html.unescape(d.group(1))) if d else 0
        print(f"  {p:<16}title {len(html.unescape(t)):>3}   description {dl:>3}")

    if weak:
        print("\nNeeds attention: " + ", ".join(weak))
    else:
        print("\nAll target phrases are present, at sane density, in a title or heading.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
