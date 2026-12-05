#!/usr/bin/env bash
# Design check of the prototype with the mobile-app-design-fundamental checker (scripts/check.mjs).
# Every screen is reached through its deep link (?screen=...), each with fresh storage; the sheets
# that open on a press are audited through --click. Usage: scripts/check-design.sh [--full] [extra check.mjs args]
set -euo pipefail
cd "$(dirname "$0")/.."

ROUTES="?screen=onboarding,?screen=beranda,?screen=lemari,?screen=lemari&empty,?screen=tambah,?screen=detail&item=item-kaos-putih,?screen=padu,?screen=planner,?screen=lepas&step=1,?screen=lacak,?screen=dampak"
CLICKS="[data-action=lemari-open-sort];[data-action=dampak-open-settings]"
TYPE_SIZES="40,32,28,24,20,16,14,12" # the project's own scale (design/DESIGN.md)

node scripts/check.mjs prototype/index.html \
  --routes "$ROUTES" \
  --click "$CLICKS" \
  --type-sizes "$TYPE_SIZES" \
  --out "${CHECK_OUT:-.mobile-design-check}" \
  --report "${CHECK_OUT:-.mobile-design-check}/report.md" \
  "$@"
