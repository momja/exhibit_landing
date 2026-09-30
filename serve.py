#!/usr/bin/env python3
"""Serve the site, and let the wall's shares panel save its file back.

python3 -m http.server would do for reading. The shares panel needs one more
thing: somewhere to PUT what it wrote. That is the whole reason this file
exists, so it stays a static-file server with one writable path: the wall's
shares in shares.json.

It reads one thing on the page's behalf too. /peek fetches a share from the
instance named in shares.json and returns its title and the origins its
policy allows, because a browser cannot: a share answers with no
Access-Control-Allow-Origin, and a sandboxed cross-origin frame's document is
closed to the page holding it.
"""
import html
import json
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import URLError
from urllib.parse import parse_qs, urlparse
from urllib.request import Request, urlopen

ROOT = Path(__file__).parent.resolve()
WRITABLE = ("/shares.json",)   # the only path that accepts a write

PEEK = "/peek"              # what a share calls itself, read from here
PEEK_CAP = 400_000          # a share runs to ~100 KB and the title sits at the top
PEEK_WAIT = 10              # seconds


def instance_host():
    """The host shares.json names. Empty when nothing is configured yet."""
    try:
        with open(ROOT / "shares.json", encoding="utf-8") as f:
            return urlparse(str(json.load(f).get("origin") or "")).netloc
    except (OSError, ValueError):
        return ""


def same_instance(url, host):
    """True when url belongs to that instance, its own host or a sibling.

    A share URL and the origin in shares.json often disagree: the API host
    redirects /s/ to the render host, and what gets pasted is wherever it
    landed. Both are the one library, so the last two labels are compared
    rather than the whole host.
    """
    if not host:
        return False
    there = urlparse(url)
    if there.scheme not in ("https", "http") or not there.netloc:
        return False

    def site(name):
        return ".".join(name.split(":")[0].rsplit(".", 2)[-2:]).lower()

    return there.netloc.lower() == host.lower() or site(there.netloc) == site(host)


TITLE = re.compile(rb"<title[^>]*>(.*?)</title>", re.S | re.I)
IN_CSP = re.compile(r"https?://[^\s;'\"]+")


def title_of(raw):
    found = TITLE.search(raw)
    if not found:
        return ""
    text = found.group(1).decode("utf-8", "replace")
    return html.unescape(re.sub(r"\s+", " ", text)).strip()[:120]


def origins_of(csp):
    """The allowlist the instance built its policy from, in first-seen order."""
    seen = []
    for hit in IN_CSP.findall(csp or ""):
        bit = urlparse(hit)
        one = "%s://%s" % (bit.scheme, bit.netloc)
        if one not in seen:
            seen.append(one)
    return seen


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def do_GET(self):
        if self.path.split("?", 1)[0] == PEEK:
            self.peek()
            return
        super().do_GET()

    def peek(self):
        """Hand back what a share calls itself, and the origins it may reach.

        The page cannot read either for itself. A share answers with no
        Access-Control-Allow-Origin, so fetch is refused, and a sandboxed
        cross-origin frame's document is closed to the parent. Nothing stops
        this process from looking, so it looks, and returns two small values.
        """
        want = parse_qs(urlparse(self.path).query).get("url", [""])[0].strip()
        host = instance_host()
        if not host:
            self.send_error(409, "name the instance in shares.json first")
            return
        if not same_instance(want, host):
            # Reading any address it is handed would make this a proxy, and a
            # proxy is a much larger thing to leave running on a laptop. It
            # reads from the library the config already names, nowhere else.
            self.send_error(403, "only the instance at %s is readable" % host)
            return

        try:
            with urlopen(Request(want, headers={"User-Agent": "exhibit-wall"}),
                         timeout=PEEK_WAIT) as answer:
                raw = answer.read(PEEK_CAP)
                csp = answer.headers.get("Content-Security-Policy") or ""
        except (URLError, OSError, ValueError) as err:
            self.send_error(502, "could not read that share: %s" % err)
            return

        body = json.dumps({"name": title_of(raw), "origins": origins_of(csp)}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_PUT(self):
        path = self.path.split("?", 1)[0]
        if path not in WRITABLE:
            self.send_error(405, "only %s are writable" % ", ".join(WRITABLE))
            return

        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0 or length > 1_000_000:
            self.send_error(400, "empty or oversized body")
            return

        raw = self.rfile.read(length)
        try:
            # Parse before writing. A malformed body would leave the page
            # reading a file it cannot use, and the panel seeds itself from
            # that file, so a bad write loses the contents twice over.
            values = json.loads(raw.decode("utf-8"))
            if not isinstance(values, dict):
                raise ValueError("expected an object")
        except (UnicodeDecodeError, json.JSONDecodeError, ValueError) as err:
            self.send_error(400, "not a JSON object: %s" % err)
            return

        target = ROOT / path.lstrip("/")
        tmp = target.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(values, indent=2, ensure_ascii=False) + "\n",
                       encoding="utf-8")
        tmp.replace(target)      # atomic, so a crash cannot truncate the file

        body = json.dumps({"saved": len(values)}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        # The pages are edited constantly; a cached shares.json would show
        # yesterday's and look like a bug in the save.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        if self.command != "GET" or not self.path.endswith((".css", ".js", ".html", ".json")):
            return
        sys.stderr.write("%s %s\n" % (self.command, self.path))


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print("site    http://localhost:%d/" % port)
    print("wall    http://localhost:%d/wall.html" % port)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
