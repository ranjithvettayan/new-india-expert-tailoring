#!/usr/bin/env python3
"""
Local preview / development server — New India Expert Tailoring
================================================================
Zero dependencies (Python 3.8+ standard library only). Replaces the fragile
`python3 -m http.server` for the Arena live preview on port 8000.

Why this exists
---------------
`http.server` is HTTP/1.0, single-protocol, has no caching, serves a generic
404, and spams BrokenPipe/ConnectionReset tracebacks when a browser (or the
preview proxy) cancels a request for a large image. This does:

  * HTTP/1.1 + keep-alive (threaded) -> far fewer dropped connections
  * gzip compression for HTML/CSS/JS/SVG/JSON/XML
  * correct MIME types (avif, webp, svg, woff2, toml, md)
  * Range requests (206) so images/video can stream and resume
  * clean 404 -> serves 404.html with a real 404 status
  * Cache-Control: no-store for HTML (instant edits), long cache for assets
  * quiet, one-line request logging; no tracebacks on client disconnects

Usage
-----
    python3 serve.py            # http://localhost:8000
    python3 serve.py 8080       # custom port
    HOST=127.0.0.1 python3 serve.py   # bind loopback only
"""

from __future__ import annotations

import gzip
import io
import os
import re
import sys
import time
from email.utils import formatdate
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("PORT", 8000))
HOST = os.environ.get("HOST", "0.0.0.0")

# Text-ish types worth compressing on the fly.
COMPRESSIBLE = re.compile(
    r"^(text/|application/(javascript|json|xml|manifest\+json)|image/svg\+xml)", re.I
)

EXTRA_TYPES = {
    ".avif": "image/avif",
    ".webp": "image/webp",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".svg": "image/svg+xml",
    ".toml": "text/plain; charset=utf-8",
    ".md": "text/markdown; charset=utf-8",
    ".xml": "application/xml",
    ".webmanifest": "application/manifest+json",
    ".psd": "image/vnd.adobe.photoshop",
}

_gzip_cache: dict[tuple[str, float], bytes] = {}


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "NewIndiaPreview/1.0"
    sys_version = ""

    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, **EXTRA_TYPES}

    # ---------- helpers -------------------------------------------------
    def end_headers(self) -> None:
        # HTML must never be cached in preview, otherwise edits look "broken".
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        super().end_headers()

    def guess_type(self, path):  # noqa: D102 - override for charset on text
        ctype = super().guess_type(path)
        if ctype.startswith("text/") and "charset" not in ctype:
            ctype += "; charset=utf-8"
        return ctype

    def log_error(self, fmt, *args):  # silence noisy disconnect tracebacks
        pass

    def log_request(self, code="-", size="-"):
        try:
            code = int(code)
        except (TypeError, ValueError):
            code = 0
        # Only log real misses; keep the preview log readable.
        if code >= 400:
            sys.stderr.write(f"  {code}  {self.requestline}\n")

    def send_head(self):
        """Serve files with gzip + Range support and a nice 404 page."""
        fs_path = self.translate_path(self.path)
        target = Path(fs_path)

        if target.is_dir():
            index = target / "index.html"
            if index.exists():
                target = index
            else:
                return self._send_listing(target)

        if not target.exists():
            return self._send_404()

        try:
            f = target.open("rb")
        except OSError:
            return self._send_404()

        stat = os.fstat(f.fileno())
        ctype = self.guess_type(str(target))
        size = stat.st_size

        is_html = target.suffix.lower() in (".html", ".htm")
        # ---- conditional GET (ETag / Last-Modified) ----
        etag = f'"{stat.st_mtime_ns:x}-{size:x}"'
        if self.headers.get("If-None-Match") == etag:
            f.close()
            self.send_response(HTTPStatus.NOT_MODIFIED)
            self.send_header("ETag", etag)
            self.send_header("Cache-Control", "no-store" if is_html else "public, max-age=3600")
            self.end_headers()
            return None

        body = None
        if COMPRESSIBLE.search(ctype) and "gzip" in (self.headers.get("Accept-Encoding") or ""):
            key = (str(target), stat.st_mtime)
            body = _gzip_cache.get(key)
            if body is None:
                raw = f.read()
                f.seek(0)
                body = gzip.compress(raw, 6)
                _gzip_cache[key] = body

        # ---- range requests (images, video, resumes) ----
        rng = self.headers.get("Range")
        start, end = 0, size - 1
        partial_resp = False
        if rng and body is None:
            m = re.match(r"bytes=(\d*)-(\d*)$", rng.strip())
            if m:
                if m.group(1):
                    start = int(m.group(1))
                    end = int(m.group(2)) if m.group(2) else size - 1
                elif m.group(2):
                    start = max(0, size - int(m.group(2)))
                end = min(end, size - 1)
                if start > end:
                    f.close()
                    self.send_response(HTTPStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
                    self.send_header("Content-Range", f"bytes */{size}")
                    self.end_headers()
                    return None
                partial_resp = True

        self.send_response(HTTPStatus.PARTIAL_CONTENT if partial_resp else HTTPStatus.OK)
        self.send_header("Content-Type", ctype)
        self.send_header("ETag", etag)
        self.send_header("Last-Modified", formatdate(stat.st_mtime, usegmt=True))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header(
            "Cache-Control", "no-store" if is_html else "public, max-age=3600"
        )

        if body is not None:  # gzip path: full body only
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Vary", "Accept-Encoding")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            f.close()
            return io.BytesIO(body)

        if partial_resp:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
            self.send_header("Content-Length", str(end - start + 1))
            self.end_headers()
            f.seek(start)
            return _RangeReader(f, end - start + 1)

        self.send_header("Content-Length", str(size))
        self.end_headers()
        return f

    # ---------- error / listing ----------------------------------------
    def _send_404(self):
        page = ROOT / "404.html"
        if page.exists():
            data = page.read_bytes()
            self.send_response(HTTPStatus.NOT_FOUND)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return io.BytesIO(data)
        body = b"<h1>404 - Not Found</h1>"
        self.send_response(HTTPStatus.NOT_FOUND)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        return io.BytesIO(body)

    def _send_listing(self, target: Path):
        items = sorted(
            p.name + "/" if p.is_dir() else p.name for p in target.iterdir() if not p.name.startswith(".")
        )
        rows = "".join(f'<li><a href="{i}">{i}</a></li>' for i in items)
        body = (
            f"<!doctype html><meta charset=utf-8><title>Index of {self.path}</title>"
            f"<h1>Index of {self.path}</h1><ul>{rows}</ul>"
        ).encode()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        return io.BytesIO(body)


class _RangeReader(io.RawIOBase):
    """Read at most `remaining` bytes from an open file (for 206 responses)."""

    def __init__(self, fp, remaining: int):
        self.fp = fp
        self.remaining = remaining

    def readable(self):
        return True

    def read(self, n=-1):
        if self.remaining <= 0:
            self.close()
            return b""
        want = self.remaining if n is None or n < 0 else min(n, self.remaining)
        data = self.fp.read(want)
        self.remaining -= len(data)
        if not data or self.remaining <= 0:
            self.close()
        return data

    def close(self):
        try:
            if not self.fp.closed:
                self.fp.close()
        finally:
            super().close()


def main() -> None:
    handler = partial(Handler, directory=str(ROOT))
    ThreadingHTTPServer.allow_reuse_address = True
    ThreadingHTTPServer.daemon_threads = True
    httpd = ThreadingHTTPServer((HOST, PORT), handler)
    print(f"New India Expert Tailoring — preview at http://localhost:{PORT}  (root: {ROOT})")
    print("Pages: /  /fabrics.html  /designs.html  /about.html  /contact.html  /404.html")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
