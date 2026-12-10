#!/usr/bin/env bash
# รันเทสต์ทั้งชุด (source/tests/*.js) แบบขนาน แล้วรันซ้ำ "เฉพาะไฟล์ที่ตก" ทีละไฟล์ก่อนสรุปผล
# เหตุ: บางไฟล์ขึ้นกับจังหวะเวลา (autofull, dialogs, qsnumpad, scanguard, s3import, settings2, formula2 ...) ตกได้ตอนรันพร้อมกัน
# ใช้: bash source/tools/runtests.sh [จำนวนขนาน=4] [รอบรันซ้ำ=2]
# ต้องมี: node + playwright + jsdom (ผ่าน NODE_PATH) · Google Chrome ที่ /usr/bin/google-chrome
# exit 0 = ผ่านทุกไฟล์ (หลังรันซ้ำแล้ว) · exit 1 = ยังมีไฟล์ตก · สรุปผลเขียนที่ $SUMMARY (ถ้ามี) และ test-results/summary.md
set -u
P="${1:-4}"; RETRY="${2:-2}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$ROOT/source/tests" || exit 2
OUT="$ROOT/test-results"; rm -rf "$OUT"; mkdir -p "$OUT/logs"
FILES=$(ls *.js | grep -v '^tickets' | sort)
TOTAL=$(echo "$FILES" | wc -l)
echo "รอบที่ 1: ขนาน $P · $TOTAL ไฟล์"
echo "$FILES" | xargs -P "$P" -I{} sh -c 'timeout 400 node "{}" > "'"$OUT"'/logs/{}.log" 2>&1 && echo "PASS {}" || echo "FAIL {}"' > "$OUT/round1.txt"
FAILED=$(grep '^FAIL' "$OUT/round1.txt" | awk '{print $2}' | sort)
FIRST_FAIL=$(echo -n "$FAILED" | grep -c . || true)
echo "รอบที่ 1: ตก $FIRST_FAIL ไฟล์"
for r in $(seq 1 "$RETRY"); do
  [ -z "$FAILED" ] && break
  echo "รันซ้ำทีละไฟล์ รอบ $r: $(echo $FAILED)"
  STILL=""
  for f in $FAILED; do
    if timeout 400 node "$f" > "$OUT/logs/$f.retry$r.log" 2>&1; then echo "  ผ่าน (รันซ้ำ) $f"; else echo "  ยังตก $f"; STILL="$STILL $f"; fi
  done
  FAILED=$(echo $STILL | tr ' ' '\n' | grep . | sort || true)
done
NFAIL=$(echo -n "$FAILED" | grep -c . || true)
{
  echo "## ผลเทสต์"
  echo ""
  echo "- ทั้งหมด $TOTAL ไฟล์ · รอบแรกตก $FIRST_FAIL ไฟล์ (รันขนาน $P) · รันซ้ำเฉพาะไฟล์ที่ตกทีละไฟล์ สูงสุด $RETRY รอบ"
  if [ "$NFAIL" = "0" ]; then echo "- **ผ่านทั้งหมด** ✅"; else
    echo "- **ยังตก $NFAIL ไฟล์** ❌"
    for f in $FAILED; do echo ""; echo "### $f"; echo '```'; L="$OUT/logs/$f.retry$RETRY.log"; [ -f "$L" ] || L="$OUT/logs/$f.log"; { grep -m 10 -E 'FAIL|Error|error' "$L"; echo '...'; tail -n 15 "$L"; } | cut -c1-300; echo '```'; done
  fi
} > "$OUT/summary.md"
cat "$OUT/summary.md"
[ -n "${SUMMARY:-}" ] && cat "$OUT/summary.md" >> "$SUMMARY"
[ "$NFAIL" = "0" ]
