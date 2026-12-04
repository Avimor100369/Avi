#!/bin/sh
# מריץ את כל הבדיקות לפני העלאה. הרצה: sh tests/run-all.sh
cd "$(dirname "$0")/.." || exit 1
ok=0
for f in index.html index-new.html; do
  [ -f "$f" ] || continue
  echo "== $f"
  node tests/flows-check.js "$f" || ok=1
done
node tests/rules-check.js || ok=1
node tests/shared-check.js || ok=1
[ $ok -eq 0 ] && echo "✅ כל הבדיקות עברו" || echo "❌ יש בדיקה שנכשלה – לא להעלות"
exit $ok
