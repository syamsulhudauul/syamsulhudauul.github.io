#!/usr/bin/env bash
# Byte-compare dist/ against a baseline build and list every difference.
#   scripts/check-identical.sh <baseline-dist>
# Used to prove that a /bisnis/ change leaves the CV and Enterprise output untouched:
# any path outside the allowed prefixes below is a failure.
set -uo pipefail
base="${1:?usage: check-identical.sh <baseline-dist>}"
allow='^(bisnis|static/bisnis)/(index\.html|css(/|$)|js(/|$)|umkm-design\.css|mascot-poses\.json|scene(/|$)|fonts(/|$))|^static/art/(uul-mark-96\.webp|hero/wann\.webp|wann-blink-(loop|still)\.webp|umkm(/|$))'
cd "$(dirname "$0")/.."
diffs=$(diff -rq "$base" dist | sed -E "s#^Only in ([^:]+): (.*)#\1/\2#; s#^Files .* and (dist/[^ ]+) differ#\1#" | sed -E "s#^dist/##; s#^$base/##" | sort -u)
bad=$(printf '%s\n' "$diffs" | grep -v '^$' | grep -Ev "$allow" || true)
echo "changed/added/removed paths:"; printf '%s\n' "$diffs" | sed 's/^/  /'
if [ -n "$bad" ]; then printf '\nUNEXPECTED (outside /bisnis/ scope):\n%s\n' "$bad"; exit 1; fi
echo "ok: everything outside /bisnis/ is byte-identical to $base"
