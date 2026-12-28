// 図の文字の位置の検査。使い方: node scripts/labels.mjs テーマID [...]（なければ全テーマ）
// スライダーを1目盛りずつ動かし、①文字が反対側へ飛ぶ ②線の上に乗る ③ほかの文字と重なる 所を数える。直す所を探すための一覧で、合否は画像を見て決める
import { load, published } from './lib.mjs';
const ids = process.argv.slice(2), SZ = [[366, 300, 15], [560, 480, 19]];
for (const id of ids.length ? ids : published()) {
  const { MA, t } = load(id), init = MA.initState(t), hit = {}, seen = {};
  const disc = t.params.filter(p => p.type === 'choice' || p.type === 'toggle'); let cs = [{}];
  for (const p of disc) cs = cs.flatMap(c => (p.type === 'toggle' ? [false, true] : p.options.map(o => o[0])).map(v => ({ ...c, [p.key]: v }))); if (cs.length > 24) cs = cs.filter((_, i) => i % Math.ceil(cs.length / 24) === 0);
  const add = (k, st, v = 1) => { const h = hit[k] ||= { n: 0, v: 0, at: '' }; h.n++; if (v > h.v) { h.v = v; h.at = st; } };
  for (const c of cs) for (const p of t.params) { if (p.type && p.type !== 'range' && p.type !== 'step') continue; if (p.type === 'step') { p.min = 0; p.max = MA.stepsOf(p, init).length - 1; p.step = 1; } const b = MA.fix(t, { ...init, ...c }); if (p.when && !p.when(b)) continue; const step = p.step || .1, n = Math.round((p.max - p.min) / step), k = Math.max(1, Math.ceil(n / 80));
    for (const [w, h, fs] of SZ) t.plots.forEach((d, i) => { let prev = null; for (let j = 0; j <= n; j += k) { const s = MA.fix(t, { ...b, [p.key]: p.min + j * step }); if (d.when && !d.when(s)) { prev = null; continue; } const g = MA.render(t, i, s, w, h, fs); g.svg(); const at = JSON.stringify(Object.fromEntries(Object.entries(s).filter(([q, v]) => v !== init[q]))), cur = {};
      g.labs.forEach((l, q) => { const nm = `図${i}「${l.t}」`; seen[nm] = (seen[nm] || 0) + 1; const key = l.t + '#' + g.labs.slice(0, q).filter(x => x.t === l.t).length; cur[key] = [l.x + l.w / 2 - l.px, l.y + l.h / 2 - l.py];
        if (prev && prev[key]) { const m = Math.hypot(cur[key][0] - prev[key][0], cur[key][1] - prev[key][1]) / fs; if (m > 1.1) add(`${nm} 飛ぶ`, at, m); }
        const on = g.obst.filter(([x, y]) => x > l.x + 1 && x < l.x + l.w - 1 && y > l.y + l.h * .2 && y < l.y + l.h * .8).length; if (on > 1) add(`${nm} 線の上`, at, on);
        for (const o of g.labs.slice(q + 1)) { const ox = Math.min(l.x + l.w, o.x + o.w) - Math.max(l.x, o.x), oy = Math.min(l.y + l.h, o.y + o.h) - Math.max(l.y, o.y); if (ox > 3 && oy > 4) add(`${nm} と「${o.t}」が重なる`, at, ox * oy / fs / fs); } });
      prev = cur; } }); }
  const L = Object.entries(hit).sort((a, b) => b[1].n - a[1].n); console.log(`\n${id}: ${L.length ? '' : '気になる所なし'}`); for (const [k, h] of L.slice(0, 14)) console.log(`  ${k} ${h.n}回/${seen[k.match(/図\d+「.*?」/)?.[0]] || '?'} 例 ${h.at}`); if (L.length > 14) console.log(`  ほか ${L.length - 14}種類`);
}
