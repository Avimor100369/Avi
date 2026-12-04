/* בודק שכל העותקים של הקוד המשותף זהים למקור shared/rules.js.
   אם נכשל: python3 tools/sync-shared.py */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = fs.readFileSync(path.join(root, 'shared/rules.js'), 'utf8');
const BLOCKS = { rules: 'shared/rules.js', ru: 'i18n/ru.js' };
let bad = 0;
['index.html', 'index-new.html'].forEach(f => {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  Object.entries(BLOCKS).forEach(([name, file]) => {
    const B = `/* ==SHARED:${name}== */\n`, E = `/* ==/SHARED:${name}== */\n`;
    if (!s.includes(B)) return console.log(`– ${f}: בלי בלוק ${name}`);
    const a = s.indexOf(B) + B.length, got = s.slice(a, s.indexOf(E, a));
    if (got !== fs.readFileSync(path.join(root, file), 'utf8')) { bad++; console.log(`FAIL: ${f} – ${name} לא מעודכן`); } else console.log(`OK: ${f} (${name})`);
  });
});
const dash = process.env.DASH_REPO || path.join(root, '..', 'dash');
const dp = path.join(dash, 'shared/rules.js');
if (fs.existsSync(dp)) { if (fs.readFileSync(dp, 'utf8') !== src) { bad++; console.log('FAIL: אתר – shared/rules.js לא מעודכן'); } else console.log('OK: אתר shared/rules.js'); }
process.exit(bad ? 1 : 0);
