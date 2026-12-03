/* בדיקת זרימות: PDF, נתונים לאתר, ועבודות שמורות – על אלפי דיווחים אקראיים שהטופס עצמו מייצר.
   הרצה: node tests/flows-check.js [index.html | index-new.html] */
const fs = require('fs'), vm = require('vm'), path = require('path');
const FILE = process.argv[2] || 'index-new.html';
const src = fs.readFileSync(path.join(__dirname, '..', FILE), 'utf8');
const cut = (from, toFn) => { const a = src.indexOf(from); if (a < 0) throw new Error('missing ' + from); return src.slice(a, toFn(a)); };
const lineEnd = a => src.indexOf('\n', a), fnEnd = a => src.indexOf('\n}\n', a) + 3;
const C = { S: {}, getSess: () => null }; vm.createContext(C);
vm.runInContext([
  cut('const vis = ', lineEnd),
  cut('const f = (k, t, l, x = {})', () => src.indexOf('\n', src.indexOf('const steps = () =>'))),
  cut('function lines(stateObj = S)', fnEnd),
  cut('function docsOf(out, ph)', fnEnd),
  ';this.api={steps,lines,docsOf};'].join('\n'), C);

let seed = 4242; const rnd = n => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };
const pick = a => a[rnd(a.length)];
const val = x => { const o = x.o; switch (x.t) {
  case 'choice': return o && o.length ? pick(o) : undefined;
  case 'multi': return (o || []).filter(() => rnd(2));
  case 'num': return pick(['3', '12', '20', '48']);
  case 'count': return rnd(3);
  case 'photo': return ['data:image/jpeg;base64,AAAA'];
  case 'date': return '2026-12-0' + (1 + rnd(9));
  default: return pick(['א', 'ב 2']);
} };
function gen() {
  const S = C.S; Object.keys(S).forEach(k => delete S[k]);
  for (let pass = 0; pass < 8; pass++) C.api.steps().forEach(st => st.fields.forEach(x => {
    if (x.show && !x.show(S)) return;
    if (x.t === 'rows') { const n = S[x.n] || 0; S[x.k] = Array.from({ length: n }, (_, j) => { const r = (S[x.k] || [])[j] || {}; x.cols.forEach(c => { if (r[c.k] == null) r[c.k] = val(c); }); return r; }); return; }
    if (S[x.k] == null) S[x.k] = val(x);
  }));
  return JSON.parse(JSON.stringify(S));
}

const fails = new Map(); let n = 0;
const bad = (rule, st) => { const e = fails.get(rule) || { n: 0, ex: st }; e.n++; fails.set(rule, e); };
const ACT_ONLY = ['בדיקת עוצמות בצב״ד', 'סיום הפעלה מהצב״ד', 'מד אור עם דמוקס'];   // רק ב-PDF הפעלה
for (let t = 0; t < 20000; t++) {
  const st = gen(); n++;
  const r1 = C.api.lines(st);
  // 1. עבודה שמורה / שליחה אוטומטית: התוצאה לא תלויה בטופס שפתוח כרגע
  const keep = JSON.stringify(C.S); Object.keys(C.S).forEach(k => delete C.S[k]); C.S.co = 'UNIGAEA'; C.S.wk = 'תחזוקה';
  const r2 = C.api.lines(st);
  if (JSON.stringify(r1.out) !== JSON.stringify(r2.out) || r1.ph.length !== r2.ph.length) bad('עבודה שמורה מקבלת פרטים/תמונות שונים מהטופס', st);
  if (JSON.stringify(C.S) !== JSON.stringify({ co: 'UNIGAEA', wk: 'תחזוקה' })) bad('בניית הדוח שינתה את הטופס הפתוח', st);
  Object.keys(C.S).forEach(k => delete C.S[k]); Object.assign(C.S, JSON.parse(keep));
  // 2. קובצי PDF
  const docs = C.api.docsOf(r1.out, r1.ph), names = docs.map(d => d.name);
  const wk = st.wk === 'הפעלות' ? 'הפעלה בלבד' : st.wk;
  if (wk === 'הפעלה בלבד' && (names.includes('ארון') || !names.includes('הפעלה'))) bad('הפעלה בלבד: חייב PDF הפעלה בלבד, בלי PDF ארון', st);
  if ((wk === 'הקמות' || wk === 'לקוח עסקי') && st.ks === 'ארונית' && st.act === 'כולל הפעלה' && !(names.includes('ארון') && names.includes('הפעלה'))) bad('הקמות ארונית כולל הפעלה: חייבים שני PDF נפרדים (ארון + הפעלה)', st);
  docs.forEach(d => {
    if (!d.out.some(l => l[0] === 'חברה')) bad('PDF בלי פרטים כלליים (חברה)', st);
    if (d.name === 'ארון' && d.ph.some(p => ACT_ONLY.some(a => String(p[0]) === a || String(p[0]).endsWith('– ' + a)))) bad('תמונת צב״ד / מד אור נכנסה ל-PDF ארון', st);
    if (d.name === 'הפעלה' && d.ph.some(p => /ארון פתוח$/.test(p[0]))) bad('"ארון פתוח" נכנסה ל-PDF הפעלה', st);
  });
  if (docs.length === 1 && docs[0].name === '' && (r1.out.length !== docs[0].out.length || r1.ph.length !== docs[0].ph.length)) bad('PDF יחיד חסר שורות או תמונות', st);
  // 3. נתונים לאתר (רק בגרסה ששולחת raw)
  if (r1.raw) {
    if (Object.keys(r1.raw).some(k => /^ph:/.test(k))) bad('תמונות נכנסו לנתונים שנשלחים לאתר', st);
    if (r1.raw.co !== st.co || r1.raw.wk !== st.wk) bad('נתונים לאתר בלי חברה / סוג עבודה', st);
  }
}
if (!fails.size) console.log(`OK: ${n} דיווחים – PDF, עבודות שמורות${src.includes('raw = { v: 2 }') ? ' ונתונים לאתר' : ''} תקינים`);
else { fails.forEach((e, rule) => console.log(`FAIL (${e.n}): ${rule}\n   לדוגמה: ${JSON.stringify(e.ex).slice(0, 300)}`)); }
process.exit(fails.size ? 1 : 0);
