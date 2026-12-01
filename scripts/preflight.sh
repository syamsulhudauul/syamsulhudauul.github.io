#!/usr/bin/env bash
# Preflight for the public portfolio. Run before every push.
# Catches the mechanical leaks; the NDA read-through is still a human job.
set -uo pipefail
cd "$(dirname "$0")/.."

fails=0
fail() { printf '  \033[31mFAIL\033[0m %s\n' "$*"; fails=$((fails + 1)); }
pass() { printf '  \033[32mok\033[0m   %s\n' "$*"; }
warn() { printf '  \033[33mwarn\033[0m %s\n' "$*"; }

echo "== build"
if go vet ./... && CGO_ENABLED=0 go run ./cmd/build >/dev/null 2>&1; then
  pass "site builds"
else
  fail "build or vet failed — run 'make check' for detail"
  exit 1
fi

echo "== secrets"
if grep -rIEq '(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|ghp_[A-Za-z0-9]{30,}|xox[baprs]-|-----BEGIN [A-Z ]*PRIVATE KEY-----)' dist; then
  fail "secret-shaped string in dist/"
  grep -rIEno '(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|ghp_[A-Za-z0-9]{30,}|xox[baprs]-)' dist | head -5
else
  pass "no secret-shaped strings"
fi

echo "== placeholders"
if grep -rIEq '(TODO|FIXME|XXX|lorem ipsum|Lorem Ipsum|PLACEHOLDER|<your )' dist; then
  fail "placeholder text reached the rendered site"
  grep -rIEno '(TODO|FIXME|XXX|lorem ipsum|PLACEHOLDER|<your )' dist | head -5
else
  pass "no placeholders"
fi

echo "== unconfirmed copy"
# [INSERT ...] and [OWNER TO CONFIRM ...] mark facts the owner has not supplied. They may live in
# content/bisnis/copy.yaml while drafting, but must never reach the rendered site.
if grep -rIEq '\[(INSERT|OWNER TO CONFIRM)' dist; then
  fail "unconfirmed-copy marker reached dist/ (supply the fact or remove the line)"
  grep -rIEno '\[(INSERT|OWNER TO CONFIRM)[^]]*' dist | head -5
else
  pass "no [INSERT ...] / [OWNER TO CONFIRM ...] markers"
fi

echo "== local leakage"
if grep -rIEq '(localhost:[0-9]+|127\.0\.0\.1|/Users/[a-z._-]+/|/home/[a-z._-]+/)' dist; then
  fail "localhost or local filesystem path in output"
  grep -rIEno '(localhost:[0-9]+|127\.0\.0\.1|/Users/[a-z._-]+/|/home/[a-z._-]+/)' dist | head -5
else
  pass "no local paths"
fi

echo "== enterprise isolation"
# /bisnis/enterprise/ is its own site: no link to the UMKM page or the CV, no shared CSS, JS or art, no price,
# no free-consultation wording. Checked over the generated page and the Enterprise css/js/scene files.
ent=dist/bisnis/enterprise
if [ ! -f "$ent/index.html" ]; then
  fail "no $ent/index.html"
else
  ent_files=$(find "$ent" -type f \( -name '*.html' -o -name '*.css' -o -name '*.js' -o -name '*.json' -o -name '*.svg' \))
  links='(href="/"|href="/bisnis/"|href="\.\./?"|href="/work/|/work/|linkedin|github\.com)'
  shared='(/static/art/umkm/|/static/bisnis/(js|css)/|/bisnis/(js|css|fonts|scene)/|/bisnis/umkm-design|/static/style\.css|/static/art/(uul-|hero/|zaff-|wann-))'
  money='(250\.000|250,000|Rp ?[0-9]|IDR ?[0-9]|\$ ?[0-9]|promo|diskon|gratis|free consult|no obligation|complimentary|first call on us)'
  # shellcheck disable=SC2086
  if grep -IEniq "$links" $ent_files; then fail "link to another site or profile in $ent"; grep -IEnio "$links" $ent_files | head -5; else pass "no links to /, /bisnis/, /work/ or profiles"; fi
  # shellcheck disable=SC2086
  if grep -IEnq "$shared" $ent_files; then fail "Enterprise references shared or UMKM or CV assets"; grep -IEno "$shared" $ent_files | head -5; else pass "no shared css, js or art paths"; fi
  # shellcheck disable=SC2086
  if grep -IEniq "$money" $ent_files; then fail "price or free-consultation wording in $ent"; grep -IEnio "$money" $ent_files | head -5; else pass "no price and no free-consultation wording"; fi
fi

echo "== contact"
grep -q 'mailto:' dist/index.html && pass "email CTA present" || fail "no email CTA"
grep -q 'wa.me' dist/index.html && pass "whatsapp CTA present" \
  || warn "whatsapp CTA missing — set contact.whatsapp in content/site.yaml"
grep -q 'chat_demo\|Ask my AI agent' dist/index.html && pass "chat demo linked" \
  || warn "chat demo not linked — set contact.chat_demo in content/site.yaml"

echo "== internal links"
broken=0
while read -r link; do
  [ -f "dist${link}index.html" ] || { fail "broken link: $link"; broken=1; }
done < <(grep -rhoE 'href="/work/[^"]*"' dist | sed 's/href="//; s/"//' | sort -u)
[ "$broken" -eq 0 ] && pass "all /work/ links resolve"

echo "== metrics coverage"
missing=$(grep -lE '^metrics: \[\]' content/work/*.md 2>/dev/null | wc -l | tr -d ' ')
if [ "$missing" -gt 0 ]; then
  warn "$missing case study(ies) have no metrics — fine to ship, stronger with numbers"
  grep -lE '^metrics: \[\]' content/work/*.md | sed 's/^/       /'
else
  pass "all case studies carry metrics"
fi

echo "== CV approval gate (plans/cv/SITE_PLAN.md 13.5, 14.4)"
# Fails until the owner approves the CV. The PDF is binary and grep -I skips it, so the marker check
# also scans the source (content/cv/cv.html), not only dist/.
grep -Eq '^cv_approved:[[:space:]]*true' content/cv/copy.yaml \
  && pass "cv_approved is true" || fail "cv_approved is not true in content/cv/copy.yaml (owner has not approved the CV)"
if grep -Eq '\[(INSERT|OWNER TO CONFIRM)' content/cv/cv.html; then
  fail "content/cv/cv.html still has [INSERT ...] / [OWNER TO CONFIRM ...] markers"
else
  pass "cv.html has no unconfirmed markers"
fi
[ -f static/cv/files/Syamsul-Huda-CV.pdf ] \
  && pass "approved CV file exists" || fail "static/cv/files/Syamsul-Huda-CV.pdf is missing"
if find dist -iname '*.draft.pdf' | grep -q .; then
  fail "a draft CV PDF is in dist/"; find dist -iname '*.draft.pdf'
else
  pass "no draft CV in dist/"
fi
cvlink=$(grep -oE 'href="[^"]*\.pdf"' dist/index.html | head -1 | sed 's/href="//; s/"//')
if [ -n "$cvlink" ]; then
  [ -f "dist${cvlink}" ] && pass "Download CV target exists in dist/" || fail "Download CV link points to a missing file: $cvlink"
else
  warn "no Download CV link on dist/index.html (hidden until the CV is approved)"
fi
refbad=0
while read -r ref; do
  path=${ref%%[?#]*}
  case "$path" in */) target="dist${path}index.html" ;; *) target="dist${path}" ;; esac
  [ -e "$target" ] || { fail "dist/index.html references a missing file: $ref"; refbad=1; }
done < <(grep -oE '(href|src)="/[^"]*"' dist/index.html | sed -E 's/^(href|src)="//; s/"$//' | sort -u)
[ "$refbad" -eq 0 ] && pass "every local reference on dist/index.html resolves"
# No link to the other two sites from the CV pages (sitemap.xml is generated and not a page).
if grep -lE '/bisnis' dist/index.html dist/404.html dist/work/*/index.html 2>/dev/null | grep -q .; then
  fail "a CV page mentions /bisnis"; grep -lE '/bisnis' dist/index.html dist/404.html dist/work/*/index.html
else
  pass "no /bisnis reference on the CV pages"
fi
# NDA hold: cleared by the owner on 2026-12-01; the guard only bites if an item is set hidden: true again.
if grep -qE '^[[:space:]]*hidden:[[:space:]]*true' content/site.yaml && grep -rqE '10M(\+|&#43;)|millions of users' dist/index.html dist/work; then
  fail "10M+ / millions-of-users text reached the CV pages while hidden: true is set"
else
  pass "NDA-held user-count claims are not on the CV pages"
fi

echo
if [ "$fails" -gt 0 ]; then
  printf '\033[31m%d check(s) failed — do not push.\033[0m\n' "$fails"
  exit 1
fi
printf '\033[32mPreflight clean.\033[0m Still do the NDA read-through before pushing.\n'
