#!/bin/sh
# Shows Hangar Five on this computer only. Close the window when you are done.
cd "$(dirname "$0")/site" || exit 1
PORT=8765
open_it() { sleep 1; if command -v open >/dev/null 2>&1; then open "http://localhost:$PORT/"; else xdg-open "http://localhost:$PORT/" >/dev/null 2>&1; fi; }
echo; echo "  Hangar Five opens at http://localhost:$PORT/"; echo "  Keep this window open. Close it when you are done."; echo
open_it &
if command -v python3 >/dev/null 2>&1 && python3 -c 1 >/dev/null 2>&1; then exec python3 -m http.server "$PORT" --bind 127.0.0.1
elif command -v ruby >/dev/null 2>&1; then exec ruby -run -e httpd . -p "$PORT" -b 127.0.0.1
else echo "  This computer needs Python 3 first: https://www.python.org/downloads/"; read -r _; fi
