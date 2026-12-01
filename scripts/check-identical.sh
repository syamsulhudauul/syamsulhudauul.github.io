#!/usr/bin/env bash
# Byte-compare dist/ against a baseline build and list every difference.
#   scripts/check-identical.sh <baseline-dist>                 # a /bisnis/ (UMKM) change: CV and Enterprise untouched
#   ENTERPRISE=1 scripts/check-identical.sh <baseline-dist>    # an Enterprise change: CV and UMKM untouched
# Any path outside the allowed prefixes is a failure.
set -uo pipefail
base="${1:?usage: [ENTERPRISE=1] check-identical.sh <baseline-dist>}"
if [ "${ENTERPRISE:-0}" = "1" ]; then
  # Enterprise owns its page, its static folder and its art folder; the retired hero image leaves static/art.
  allow='^(bisnis|static/bisnis)/enterprise(/|$)|^static/art/(enterprise(/|$)|enterprise-hero\.webp$)'
  scope='/bisnis/enterprise/'
else
  allow='^(bisnis|static/bisnis)/(index\.html|css(/|$)|js(/|$)|umkm-design\.css|mascot-poses\.json|scene(/|$)|fonts(/|$))|^static/art/(uul-mark-96\.webp|hero/wann\.webp|wann-blink-(loop|still)\.webp|umkm(/|$))'
  scope='/bisnis/'
fi
cd "$(dirname "$0")/.."
diffs=$(diff -rq "$base" dist | sed -E "s#^Only in ([^:]+): (.*)#\1/\2#; s#^Files .* and (dist/[^ ]+) differ#\1#" | sed -E "s#^dist/##; s#^$base/##" | sort -u)
bad=$(printf '%s\n' "$diffs" | grep -v '^$' | grep -Ev "$allow" || true)
echo "changed/added/removed paths:"; printf '%s\n' "$diffs" | sed 's/^/  /'
if [ -n "$bad" ]; then printf '\nUNEXPECTED (outside %s scope):\n%s\n' "$scope" "$bad"; exit 1; fi
echo "ok: everything outside $scope is byte-identical to $base"
