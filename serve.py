#!/usr/bin/env python3
"""Serve the site, and let edit.html save copy.json back.

python3 -m http.server would do for reading. The editor needs one more thing:
somewhere to PUT the words. That is the whole reason this file exists, so it
stays a static-file server with a single writable path.
"""
import json
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).parent.resolve()
WRITABLE = "/copy.json"          # the only path that accepts a write


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def do_PUT(self):
        if self.path != WRITABLE:
            self.send_error(405, "only %s is writable" % WRITABLE)
            return

        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0 or length > 1_000_000:
            self.send_error(400, "empty or oversized body")
            return

        raw = self.rfile.read(length)
        try:
            # Parse before writing. A malformed body would leave the page
            # reading a file it cannot use, and the editor seeds itself from
            # that file, so a bad write loses the words twice over.
            values = json.loads(raw.decode("utf-8"))
            if not isinstance(values, dict):
                raise ValueError("expected an object")
        except (UnicodeDecodeError, json.JSONDecodeError, ValueError) as err:
            self.send_error(400, "not a JSON object: %s" % err)
            return

        target = ROOT / "copy.json"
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
        # The page and the editor are edited constantly; a cached copy.json
        # would show yesterday's words and look like a bug in the save.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        if self.command != "GET" or not self.path.endswith((".css", ".js", ".html", ".json")):
            return
        sys.stderr.write("%s %s\n" % (self.command, self.path))


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print("site    http://localhost:%d/" % port)
    print("editor  http://localhost:%d/edit.html" % port)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
