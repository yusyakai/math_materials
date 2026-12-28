import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mB-hypothesis');
const near = (a, b, e, msg = '') => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
/** 別の方法：P(Z≧z) を中点公式の数値積分で（z から 12 まで） */
const tail = (z, N = 6000) => { let s = 0; const h = (12 - z) / N; for (let i = 0; i < N; i++) s += Math.exp(-((z + h * (i + .5)) ** 2) / 2); return s * h / Math.sqrt(2 * Math.PI); };
/** 別の方法：二項分布を整数の数え上げ（パスカルの三角形、BigInt）で正確に */
const rows = {}; { let r = [1n]; for (let n = 1; n <= 400; n++) { const q = [1n]; for (let i = 1; i < n; i++) q.push(r[i - 1] + r[i]); q.push(1n); r = q; if (m.NS.includes(n)) rows[n] = r; } }
const count = (n, f) => { let c = 0n; rows[n].forEach((v, k) => { if (f(k)) c += v; }); return Number(c * 10n ** 18n / 2n ** BigInt(n)) / 1e18; };
const SET = [['two', 5, 1.96], ['two', 1, 2.58], ['right', 5, 1.64], ['right', 1, 2.33]];
/** 平方根を使わず、整数の不等式 (2X-n)^2 > c^2 n で判定する */
const rej = (n, x, side, c) => { const d = 2 * x - n; return d * d * 1e4 > Math.round(c * 100) ** 2 * n && (side === 'two' || d > 0); };
test('棄却域の境 1.96・2.58・1.64・2.33 が 5%・1% に対応（数値積分）', () => { for (const [s, lv, c] of SET) { assert.equal(m.CRIT[s][lv], c); near((s === 'two' ? 2 : 1) * tail(c), lv / 100, 6e-4, `${s}${lv}`); } });
test('全スライダー値：z・棄却の判定・境の回数・確率が別計算と一致', () => {
  for (const n of m.NS) { const T = new Map(); for (let x = .3 * n; x <= .7 * n + 1e-9; x++) T.set(Math.round(x), tail((2 * x - n) / Math.sqrt(n)));
    for (const [side, lv, c] of SET) {
      const all = MA.range(0, n, 1), hi = all.find(k => k > n / 2 && rej(n, k, side, c)), lo = side === 'two' ? all.filter(k => k < n / 2 && rej(n, k, side, c)).pop() : null, size = count(n, k => rej(n, k, side, c));
      for (const x of T.keys()) { const r = m.solve({ n, x, side, lv }), id = `n=${n} x=${x} ${side}${lv}`;
        near(r.z * Math.sqrt(n), 2 * x - n, 1e-9, id); assert.equal(r.reject, rej(n, x, side, c), id); assert.equal(r.hi, hi, id); assert.equal(r.lo, lo, id); near(r.size, size, 1e-10, id);
        near(r.near, side === 'two' ? 2 * Math.min(T.get(x), 1 - T.get(x)) : T.get(x), 1e-5, id);
        near(r.exact, count(n, k => (side === 'two' ? Math.abs(2 * k - n) >= Math.abs(2 * x - n) : k >= x)), 1e-10, id);
      } } } });
test('表のボタン：z の式と値、判定の文（全スライダー値）', () => { for (const n of m.NS) for (const [side, lv, c] of SET) for (let x = .3 * n; x <= .7 * n + 1e-9; x++) { const k = Math.round(x), s = MA.fix(t, { ...MA.initState(t), st: 4, n, side, lv, ['x' + n]: k }), q = t.table(s, () => true), [, u, d] = q.rows[1][1].label.match(/dfrac\{(.*?)\}\{(.*)\}\$$/), [p, o] = u.split('-').map(Number), e = /sqrt/.test(d) ? Math.sqrt(+d.match(/[\d.]+/)[0]) : +d;
  assert.equal(p, k); near((p - o) / e * Math.sqrt(n), 2 * k - n, 1e-9); near(+q.rows[1][1].value.match(/-?[\d.]+/)[0], (2 * k - n) / Math.sqrt(n), .005001); assert.equal(/^棄却域に入る。/.test(q.note), rej(n, k, side, c)); assert.equal(t.table(s, () => false).note, ''); assert.ok(q.rows[0][1].includes('>' + c)); } });
/** 図の棒だけを記録する */
const bars = s => { const v = t.plots[0].view(s, 700, 420), g = new MA.Plot(700, 420, v), o = [], f = g.rect; g.rect = (...a) => { o.push(a); return f.apply(g, a); }; t.plots[0].draw(g, s); return o; };
test('段階の図と文：棒の高さは数え上げた確率、色のついた棒が棄却域、段階4の文は判定と合う（全設定）', () => { for (const n of m.NS) for (const [side, lv, c] of SET) { const all = 2n ** BigInt(n), h = k => Number(rows[n][k] * 10n ** 15n / all) / 1e15;
  for (const st of [2, 3, 4]) for (const q of bars(MA.fix(t, { ...MA.initState(t), n, side, lv, st }))) { const k = Math.round(q[0] + .5); near(q[3], h(k), 1e-12); assert.equal(q[4].fill === '#d9480f', rej(n, k, side, c), `n=${n} k=${k} ${side}${lv} ${st}`); } assert.equal(bars(MA.fix(t, { ...MA.initState(t), n, side, lv, st: 0 })).length, 0);
  const f = t.params.find(p => p.type === 'step').steps; for (let x = .3 * n; x <= .7 * n + 1e-9; x++) { const k = Math.round(x), L = f({ n, side, lv, ['x' + n]: k }); assert.equal(L.length, 5); assert.equal(/棄却域の中/.test(L[4]), rej(n, k, side, c)); assert.equal(/判断できない/.test(L[4]), !rej(n, k, side, c)); } } });
test('正規分布での近似と正確な確率の差：n が大きいほど小さく、0.12 以内', () => { let old = 1; for (const n of m.NS) { let g = 0; for (let x = .3 * n; x <= .7 * n + 1e-9; x++) { const r = m.solve({ n, x: Math.round(x), side: 'right', lv: 5 }); g = Math.max(g, Math.abs(r.near - r.exact)); } assert.ok(g < old && g < .12, `n=${n} 差${g}`); old = g; } });
test('棄却域の本当の確率はねらいの 5%・1% に近い', () => { for (const n of m.NS) for (const [side, lv] of SET) near(m.solve({ n, x: n / 2, side, lv }).size, lv / 100, lv === 5 ? .017 : .004, `${n}${side}${lv}`); });
test('発問と解説の数値', () => {
  const R = (n, x, side = 'two', lv = 5) => m.solve({ n, x, side, lv });
  assert.deepEqual([R(100, 60).reject, R(100, 60, 'two', 1).reject, R(100, 59).reject, R(100, 59, 'right').reject, R(50, 28).reject, R(100, 56).reject, R(400, 224).reject], [true, false, false, true, false, false, true]);
  near(R(100, 60).z, 2, 1e-12); near(R(100, 59).z, 1.8, 1e-12); near(R(50, 28).z, .85, .005); near(R(400, 224).z, 2.4, 1e-12); near(-4 / Math.sqrt(24), -.82, .005);
  assert.equal([R(100, 50), R(100, 50, 'two', 1)].map(r => [r.lo, r.hi]).join(), '40,60,37,63'); assert.equal(R(100, 50, 'right').hi, 59); assert.equal(R(100, 50, 'right', 1).hi, 62);
  near(2 * tail(2), .0455, 5e-5); near(count(100, k => k >= 60 || k <= 40), .0569, 5e-5); });
test('スライダーの目盛りに棄却域の境（両側5%）がある', () => { for (const n of m.NS) { const r = m.solve({ n, x: n / 2, side: 'two', lv: 5 }), p = t.params.find(q => q.key === 'x' + n); assert.ok(p.marks.includes(r.lo) && p.marks.includes(r.hi), String(n)); } });
/** 二項分布の平均と標準偏差を、確率を1つずつ漸化式で出して全部たして求める */
const stat = (n, p) => { let q = (1 - p) ** n, s = 0, v = 0; const P = [q]; for (let k = 0; k < n; k++) P.push(q *= (n - k) / (k + 1) * p / (1 - p)); P.forEach((w, k) => { s += w * k; }); P.forEach((w, k) => { v += w * (k - s) ** 2; }); return [s, Math.sqrt(v)]; };
test('練習1 さいころ', () => { const [a, b] = stat(180, 1 / 6); near(a, 30, 1e-6); near(b, 5, 1e-6); const z = (41 - a) / b; near(z, 2.2, 1e-6); assert.ok(2 * tail(z) < .05); });
test('練習2 発芽率', () => { const [a, b] = stat(400, .8); near(a, 320, 1e-5); near(b, 8, 1e-5); const q = tail((336 - a) / b); assert.ok(q < .05 && q > .01); });
test('練習3 900回の棄却域（1回ずつ調べる）', () => { const ks = MA.range(0, 900, 1).filter(k => (k - 450) ** 2 > 1.96 ** 2 * 225); assert.equal(ks.filter(k => k < 450).pop(), 420); assert.equal(ks.find(k => k > 450), 480); });
test('練習4 母平均の検定', () => { const se = Math.sqrt(64 / 64), z = (298.2 - 300) / se; near(z, -1.8, 1e-9); assert.ok(2 * tail(-z) > .05); near((298.2 - 299) / se, -.8, 1e-9); assert.ok(2 * tail(.8) > .05); });
test('練習5 52% で棄却される回数（整数で1つずつ調べる）', () => { const f = n => (52n * n - 50n * n) ** 2n * 4n > 196n ** 2n * n; /* (X-n/2)^2 > 1.96^2・n/4 を100倍してそろえた */ let n = 1n; while (!f(n)) n++; assert.equal(n, 2402n); });
