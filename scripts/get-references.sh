#!/usr/bin/env bash
# Clones the older repos for reading. Safe to run again.
set -u
cd "$(dirname "$0")/.." || exit 1
mkdir -p reference
for r in chayolei vanguard beis vanguard-academy vanguard-accelerator playwright-python-academy sefer-forge defi-derivatives-law meridian-markets sal-capital; do
  if [ -d "reference/$r/.git" ]; then echo "have   $r"; continue; fi
  if git clone -q --depth 1 "https://github.com/${REFERENCE_OWNER:-Esoterics611}/$r" "reference/$r"; then echo "cloned $r"; else echo "FAILED $r (private repos need: gh auth login && gh auth setup-git)"; fi
done
