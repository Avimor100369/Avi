/* בודק שכל העותקים של הקוד המשותף זהים למקור shared/rules.js.
   אם נכשל: python3 tools/sync-shared.py */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = fs.readFileSync(path.join(root, 'shared/rules.js'), 'utf8');
const B = '/* ==SHARED:rules== */\n', E = '/* ==/SHARED:rules== */\n';
let bad = 0;
['index.html', 'index-new.html'].forEach(f => {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  if (!s.includes(B)) return console.log(`– ${f}: עדיין בלי קוד משותף`);
  const a = s.indexOf(B) + B.length, got = s.slice(a, s.indexOf(E, a));
  if (got !== src) { bad++; console.log(`FAIL: ${f} – הקוד המשותף לא מעודכן`); } else console.log(`OK: ${f}`);
});
const dash = process.env.DASH_REPO || path.join(root, '..', 'dash');
const dp = path.join(dash, 'shared/rules.js');
if (fs.existsSync(dp)) { if (fs.readFileSync(dp, 'utf8') !== src) { bad++; console.log('FAIL: אתר – shared/rules.js לא מעודכן'); } else console.log('OK: אתר shared/rules.js'); }
process.exit(bad ? 1 : 0);
