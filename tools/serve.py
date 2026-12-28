"""Local test server: python tools/serve.py [port]"""
import sys, pathlib
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
ROOT = str(pathlib.Path(__file__).resolve().parent.parent)
class H(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8'}
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
ThreadingHTTPServer.request_queue_size = 256  # Several test browsers at once fill the usual line of 5, and Windows refuses the rest.
ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8706), H).serve_forever()
