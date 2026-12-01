# Retired Enterprise page, 2026-12

Moved here when `/bisnis/enterprise/` became a generated page (`cmd/build/enterprise.go`,
`content/bisnis/enterprise/copy.yaml`, `templates/enterprise/`). Nothing in this folder is served or linked.

- `legacy/index.html`, `legacy/enterprise.css`: the hand-written page (Indonesian default, inline `copy{}`), loading the CV stylesheet.
- `art/enterprise-hero.webp`: the glass-cube hero render (1408x768), retired by owner decision.

`scripts/check-enterprise-parity.mjs` compares the first generated page with `legacy/index.html`.
