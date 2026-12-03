/* בדיקה אוטומטית: משווה את הטופס בין שני קבצים (ברירת מחדל: index.html מול index-new.html)
   על אלפי מצבים – חברה, סוג עבודה, בחירות – ומוודא שהשלבים, השדות, האפשרויות והחובה זהים.
   הרצה: node tests/rules-check.js [old.html] [new.html] */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const [A = 'index.html', B = 'index-new.html'] = process.argv.slice(2);

function load(file) {
  const src = fs.readFileSync(path.join(root, file), 'utf8');
  const a = src.indexOf('const f = (k, t, l, x = {})'), e = src.indexOf('\n', src.indexOf('const steps = () =>'));
  if (a < 0 || e < 0) throw new Error('form block not found in ' + file);
  const ctx = { S: {}, getSess: () => ctx.__sess };
  vm.createContext(ctx);
  vm.runInContext(src.slice(a, e) + '\n;this.__api = { steps, normalizeS, dashOk, bellOk, locPil, hotClNum, CL_PH };', ctx);
  return ctx;
}

const val = (v, o) => typeof v === 'function' ? v(o || {}) : v;
function ser(x, S) {
  const r = { k: x.k, t: x.t, l: val(x.l, S), o: x.o, opt: !!x.opt, n: x.n, grp: x.grp, alpha: !!x.alpha, dash: !!x.dash, pLet: !!x.pLet, digits: !!x.digits, ph: x.ph, ro: !!x.ro };
  try { r.show = x.show ? !!x.show(S) : true; } catch (e) { r.show = 'ERR'; }
  if (x.cols) r.cols = x.cols.map(c => ser(c, { i: 'גוב' }));
  return r;
}
function snap(ctx, state) {
  ctx.S = JSON.parse(JSON.stringify(state));
  let out;
  try {
    const st = ctx.__api.steps();
    out = st.map(s => ({ title: s.title, fields: s.fields.map(x => ({ ...ser(x, ctx.S), dashOk: ctx.__api.dashOk(x) })) }));
  } catch (e) { out = 'ERR ' + e.message; }
  return JSON.stringify({ S: ctx.S, out, bell: ctx.__api.bellOk(), pil: ctx.__api.locPil(), hot: ctx.__api.hotClNum() });
}

const D = {
  co: [undefined, 'IBC', 'HOT', 'UNIGAEA', 'RIMON', 'אחר'],
  wk: [undefined, 'הקמות', 'לקוח עסקי', 'תחזוקה', 'ציר הזנה', 'הפעלה בלבד', 'הפעלות', 'התקנת פנל'],
  ks: [undefined, 'קלוז׳ר', 'ארונית', 'התקנת פנל'],
  sub: [undefined, 'תקלות', 'הרחבות', 'העתקות'],
  loc: [undefined, 'גוב', 'עמוד', 'פילר', 'פעמון', 'אחר'],
  ct: [undefined, 'התקנת קלוז׳ר קטן', 'התקנת קלוז׳ר גדול', 'פתיחה סגירה', 'קטן'],
  cl: [undefined, 'חיצוני', 'פנימי'], ext: [undefined, 'פילר', 'עמוד', 'פעמון', 'אחר'], it: [undefined, 'PPC', 'LSB'],
  act: [undefined, 'כולל הפעלה', 'לא כולל הפעלה'], aCab: [undefined, 'כולל הפעלה', 'לא כולל הפעלה'],
  aSpl: [undefined, 'כולל הפעלה', 'לא כולל הפעלה'], aPig: [undefined, 'כולל הפעלה', 'לא כולל הפעלה'],
  fcl: [undefined, 'חיצוני', 'פנימי'], fext: [undefined, 'עמוד', 'אחר'], ic: [undefined, 'כולל'], ik: [undefined, 'כולל'],
  ft: [undefined, 'Optical issue'],
};
const ACTS = ['תיקון בארונית', 'החלפת מפצל', 'החלפת Pigtail', 'החלפת פיקטל', 'פתיחת קלוז׳רים'];

let seed = 12345; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
const ca = load(A), cb = load(B);
let n = 0, bad = 0;
function check(state, sess) {
  ca.__sess = cb.__sess = sess;
  const x = snap(ca, state), y = snap(cb, state); n++;
  if (x !== y && bad++ < 5) console.log('DIFF', JSON.stringify(state), '\n A:', x.slice(0, 600), '\n B:', y.slice(0, 600));
}
// מעבר מלא על הצירים העיקריים
for (const co of D.co) for (const wk of D.wk) for (const ks of D.ks) for (const sub of D.sub) for (const loc of D.loc) for (const cl of D.cl) for (const ext of D.ext)
  check({ co, wk, ks, sub, loc, cl, ext, ct: 'התקנת קלוז׳ר קטן', acts: ACTS, nc: 2, cables: [{}, {}] });
// דגימה אקראית של כל השאר
for (let t = 0; t < 150000; t++) {
  const s = {}; for (const k in D) { const v = D[k][rnd(D[k].length)]; if (v !== undefined) s[k] = v; }
  s.acts = ACTS.filter(() => rnd(2)); s.date = '2026-12-04';
  check(s, rnd(4) ? null : { contractor: 'קבלן' });
}
console.log(bad ? `FAIL: ${bad} הבדלים מתוך ${n} מצבים` : `OK: ${n} מצבים נבדקו – הטופס זהה`);
process.exit(bad ? 1 : 0);
