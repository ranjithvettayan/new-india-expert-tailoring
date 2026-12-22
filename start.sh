#!/usr/bin/env bash
# ---------------------------------------------------------------
# New India Expert Tailoring — start the site on this computer
#   ./start.sh          -> http://localhost:8000
#   ./start.sh 8080     -> http://localhost:8080
# ---------------------------------------------------------------
set -e
cd "$(dirname "$0")"

PORT="${1:-8000}"

PY=""
for c in python3 python py; do
  if command -v "$c" >/dev/null 2>&1; then PY="$c"; break; fi
done

if [ -z "$PY" ]; then
  echo "Python 3 was not found."
  echo "Install it from https://www.python.org/downloads/ and run this again."
  exit 1
fi

echo ""
echo "  New India Expert Tailoring"
echo "  ------------------------------------------"
echo "  Open:  http://localhost:$PORT"
echo "  Stop:  press Ctrl+C"
echo ""

# HOST=0.0.0.0 lets a phone on the same Wi-Fi open it too.
exec "$PY" serve.py "$PORT"
