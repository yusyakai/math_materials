import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('m1-root-location');
/** 別の方法：解の公式も判別式も使わず、細かい刻みで符号が変わる所を探し、二分法でつめる */
const scan = (f, lo = -30.00317, hi = 30, n = 12000) => {
  const out = [], h = (hi - lo) / n; let y = f(lo);
  for (let i = 1; i <= n; i++) { const b = lo + h * i, v = f(b); if (y * v < 0) { let l = b - h, r = b; for (let j = 0; j < 50; j++) { const c = (l + r) / 2; if (f(l) * f(c) <= 0) r = c; else l = c; } out.push((l + r) / 2); } y = v; }
  return out;
};
const T = 1e-7, ms = MA.range(-3, 4, .1);
const wish = { pos: r => r.every(x => x > T), neg: r => r.every(x => x < -T), gt1: r => r.every(x => x > 1 + T), split: r => r[0] < -T && r[1] > T, split1: r => r[0] < 1 - T && r[1] > 1 + T };
const inside = (I, v) => I.some(([l, h]) => v > l + 1e-9 && v < h - 1e-9);
test('解の公式が、符号変化の探索で見つけた解と一致する（全目盛り）', () => {
  for (const a of ms) { const s = scan(x => x * x - 2 * a * x + a + 2), r = m.solve('pos', a).x; if (r.length === 2) { assert.equal(s.length, 2, `m=${a}`); r.forEach((x, i) => assert.ok(Math.abs(x - s[i]) < 1e-6, `m=${a}`)); } else assert.equal(s.length, 0, `m=${a}`); }
});
for (const g of Object.keys(wish)) test(`条件の○×と数直線の範囲が、探索した解の実際の配置と一致 ${g}`, () => {
  let yes = 0;
  for (const a of ms) {
    const s = scan(x => x * x - 2 * a * x + a + 2), real = s.length === 2 && wish[g](s), r = m.solve(g, a), R = m.ranges(g); yes += real;
    assert.equal(r.ok, real, `○× m=${a}`); assert.equal(inside(R.all, a), real, `共通部分 m=${a}`);
    if (R.D) { assert.equal(inside(R.D, a), s.length === 2, `D m=${a}`); assert.equal(inside(R.A, a), r.okA, `軸 m=${a}`); }
    assert.equal(inside(R.F, a), r.okF, `f(k) m=${a}`);
    const k = r.k, kind = s.length < 2 ? 2 : s.some(x => Math.abs(x - k) < T) ? 1 : s[0] < k && s[1] > k ? 0 : s[0] > k ? 3 : 4;
    assert.equal(r.kind, kind, `場合 m=${a}`);
  }
  assert.ok(yes > 0);
});
test('境目では×になる', () => { for (const [g, a] of [['pos', 2], ['neg', -1], ['neg', -2], ['split', -2], ['gt1', 2], ['gt1', 3], ['split1', 3]]) assert.equal(m.solve(g, a).ok, false, `${g} ${a}`); });
test('発問：1つだけ×になる m（0との比較では f(0) だけ×はない、1との比較では3つともある）', () => {
  const only = g => ['okD', 'okA', 'okF'].map(k => MA.range(-20, 20, .1).filter(a => { const r = m.solve(g, a); return !r[k] && ['okD', 'okA', 'okF'].every(j => j === k || r[j]); }).length);
  const p = only('pos'), q = only('gt1'); assert.ok(p[0] && p[1]); assert.equal(p[2], 0); assert.ok(q.every(Boolean));
  const s = scan(x => x * x - 14 * x - 1); assert.ok(s[0] < 0 && s[1] > 0);                       // 答えの中の別の式 m=7
});
/** 練習：a を細かく動かし、探索した解が条件を満たすことと、答えの範囲に入ることを比べる */
const drill = (f, cond, ans) => { let n = 0; for (let i = -400; i <= 400; i++) { const a = i / 40 + .0017, s = scan(x => f(x, a), -30.00317, 30, 6000), real = s.length === 2 && cond(s); n += real; assert.equal(real, inside(ans, a), `m=${a} 解 ${s}`); } assert.ok(n); };
test('練習1 異なる2つの正の解 m>4', () => drill((x, a) => x * x - 2 * a * x + 3 * a + 4, r => r[0] > 0, [[4, Infinity]]));
test('練習2 正と負 -3<m<3', () => drill((x, a) => x * x + (a - 1) * x + a * a - 9, r => r[0] < 0 && r[1] > 0, [[-3, 3]]));
test('練習3 ともに2より大 3<m<10/3', () => drill((x, a) => x * x - 2 * a * x + a + 6, r => r[0] > 2, [[3, 10 / 3]]));
test('練習4 0と1の間、1と4の間 3<m<9/2', () => drill((x, a) => x * x - a * x + 2, r => r[0] > 0 && r[0] < 1 && r[1] > 1 && r[1] < 4, [[3, 4.5]]));
test('練習5 ともに0と3の間 1<m<11/7', () => drill((x, a) => x * x - 2 * a * x + 2 - a, r => r[0] > 0 && r[1] < 3, [[1, 11 / 7]]));
test('表：〇✕と、ボタンに出る m の範囲・共通部分の文字が、探索した解の配置と一致する', () => {
  /** 画面の不等式を読みとって、m が入るかを調べる */
  const read = (h, v) => h.replace(/.*<b>|<\/b>|\$/g, '').split(',\\ ').some(p => p.includes('<') && p.split('<').map(w => w === 'm' ? v : +w).every((x, i, a) => !i || a[i - 1] < x - 1e-9) || (p.includes('>') && v > +p.split('>')[1] + 1e-9));
  for (const g of Object.keys(wish)) for (const a of ms) {
    const s = scan(x => x * x - 2 * a * x + a + 2), T1 = t.table({ goal: g, m: a }, () => true), k = m.solve(g, a).k, f = k * k - 2 * a * k + a + 2, side = m.solve(g, a).side;
    const real = side ? [s.length === 2, side * (a - k) > 1e-9, f > 1e-9] : [f < -1e-9];
    T1.rows.forEach((r, i) => { assert.equal(r[1].includes('〇'), real[i], `〇✕ ${g} m=${a}`); assert.equal(read(r[2].value, a), real[i], `範囲 ${g} m=${a} ${r[2].value}`); });
    assert.equal(read(T1.note, a), s.length === 2 && wish[g](s), `共通部分 ${g} m=${a} ${T1.note}`); assert.equal(t.table({ goal: g, m: a }, () => false).note, '');
  }
});
