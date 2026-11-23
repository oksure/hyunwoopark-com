#!/usr/bin/env bash
# Local mirror of .github/workflows/cv.yml (data checks, tests, generate, build, style gate, page review).
# Usage: bash cv/run_pipeline.sh [review-dir]   (default: $TMPDIR/cv-review, outside the repo)
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
out=${1:-${TMPDIR:-/tmp}/cv-review}
node scripts/validate-data.mjs
python3 cv/test_generate_cv_sections.py
python3 cv/generate_cv_sections.py
bash cv/build.sh CV_Hyunwoo_Park_gen
python3 cv/check_style.py cv/CV_Hyunwoo_Park.pdf
python3 cv/render_review.py cv/CV_Hyunwoo_Park.pdf --out-dir "$out"
echo "pages: $(pdfinfo cv/CV_Hyunwoo_Park.pdf | awk '/^Pages/{print $2}')  review: $out"
