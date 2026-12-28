import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mC-conics');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const d = (x, y, p, q) => Math.sqrt((x - p) ** 2 + (y - q) ** 2), T = MA.range(0, 100, 1), CE = MA.range(0, 5, .5), CH = MA.range(3, 6, .5), PS = MA.range(-3, 3, .5);
/** 二分法。f は [lo,hi] で符号が変わる */
const bis = (f, lo, hi) => { const s = f(lo) > 0; for (let i = 0; i < 80; i++) { const c = (lo + hi) / 2; if ((f(c) > 0) === s) lo = c; else hi = c; } return (lo + hi) / 2; };
test('全目盛り：定義の距離（和10・差6・等距離）が成り立つ', () => {
  for (const u of T) {
    for (const c of CE) { const [x, y] = m.point('e', c, u); near(d(x, y, c, 0) + d(x, y, -c, 0), 10, 1e-9, `和 c=${c} t=${u}`); }
    for (const c of CH) { const [x, y] = m.point('h', c, u); near(Math.abs(d(x, y, c, 0) - d(x, y, -c, 0)), 6, 1e-9, `差 c=${c} t=${u}`); }
    for (const p of PS) { const [x, y] = m.point('p', p, u); near(d(x, y, p, 0), Math.abs(x + p), 1e-9, `等距離 p=${p} t=${u}`); }
  } });
test('全目盛り：方程式に代入して成り立つ（b²は三平方で作る）', () => {
  for (const u of T) {
    for (const c of CE.filter(c => c < 5)) { const [x, y] = m.point('e', c, u), b = bis(b => Math.sqrt(b * b + c * c) - 5, 0, 5); near(x * x / 25 + y * y / (b * b), 1, 1e-9, `楕円 c=${c}`); near(m.b2('e', c), b * b, 1e-9, 'b²'); }
    for (const c of CH.filter(c => c > 3)) { const [x, y] = m.point('h', c, u), b2 = c * c - 9; near(x * x / 9 - y * y / b2, 1, 1e-9, `双曲線 c=${c}`); near(m.b2('h', c), b2, 1e-9, 'b²'); }
    for (const p of PS.filter(p => p)) { const [x, y] = m.point('p', p, u); near(y * y, 4 * p * x, 1e-9, `放物線 p=${p}`); }
  } });
test('距離の条件だけから二分法で求めた点と一致する', () => {
  for (const u of T.filter(u => u % 7 === 3)) {
    for (const c of CE.filter(c => c < 5)) { const [x, y] = m.point('e', c, u); near(bis(z => d(x, z, c, 0) + d(x, z, -c, 0) - 10, 0, 6), Math.abs(y), 1e-7, `楕円 c=${c} t=${u}`); }
    for (const c of CH.filter(c => c > 3)) { const [x, y] = m.point('h', c, u); near(bis(z => Math.abs(d(z, y, c, 0) - d(z, y, -c, 0)) - 6, 0, 20), Math.abs(x), 1e-7, `双曲線 c=${c} t=${u}`); }
    for (const p of PS.filter(p => p)) { const [x, y] = m.point('p', p, u), g = Math.sign(p); near(bis(z => d(g * z, y, p, 0) - Math.abs(g * z + p), 0, 30), Math.abs(x), 1e-7, `放物線 p=${p} t=${u}`); }
  } });
test('境目：円・線分・半直線・直線', () => {
  for (const u of T) { near(Math.hypot(...m.point('e', 0, u)), 5, 1e-9, '円'); assert.equal(m.point('e', 5, u)[1] + 0, 0); assert.ok(Math.abs(m.point('h', 3, u)[0]) >= 3 - 1e-9 && m.point('h', 3, u)[1] + 0 === 0); assert.equal(m.point('p', 0, u)[1], 0); }
  // 条件に合う点が、範囲外ではないこと：和 < FF' では点がない
  for (let x = -8; x <= 8; x += .5) for (let y = -8; y <= 8; y += .5) assert.ok(d(x, y, 5.5, 0) + d(x, y, -5.5, 0) > 10); });
test('楕円は1周、双曲線は両方の枝、枠に収まる', () => {
  for (const c of CE) assert.ok(d(...m.point('e', c, 0), ...m.point('e', c, 100)) < 1e-9);
  for (const c of CH) for (const u of T) { const [x, y] = m.point('h', c, u); assert.equal(x > 0, u <= 50); assert.ok(Math.abs(x) <= 7.61 && Math.abs(y) <= 6.21); }
  for (const p of PS) for (const u of T) { const [x, y] = m.point('p', p, u); assert.ok(Math.abs(x) <= 7.61 && Math.abs(y) <= 6.21); } });
test('漸近線：遠くで近づく（傾き b/3）', () => { for (const c of CH.filter(c => c > 3)) { const [x, y] = m.at('h', c, 1, 1, 3e4, 1e9); near(y / x, Math.sqrt(c * c - 9) / 3, 1e-6, c); assert.ok(Math.abs(y - Math.sqrt(c * c - 9) / 3 * x) < 1e-3); } });
test('点のドラッグ：いちばん近い目盛りに戻る', () => { for (const [k, c] of [['e', 4], ['h', 5], ['p', 2]]) for (const u of T.filter(u => u < 100)) assert.equal(m.nearest(k, c, ...m.point(k, c, u)), u); });
test('表示：漸近線の傾きと式の b² が数値と合う', () => {
  const val = x => { let r = x.replace(/\\sqrt\{(\d+)\}/g, (_, n) => `*${Math.sqrt(n)}`); for (let i = 0; i < 3; i++) r = r.replace(/\\frac\{([^{}]*)\}\{(\d+)\}/g, '(1*$1)/$2'); return Function(`return 1*${r}`.replace(/\*\s*\*/g, '*').replace(/\(\s*\*/g, '('))(); };
  for (const ch of CH.filter(c => c > 3)) { const row = t.readout({ ...MA.initState(t), k: 'h', w: 'w', ch }).find(r => r[0] === '漸近線')[1], v = row.match(/pm(.*)x\$/)[1]; near(v ? val(v) : 1, Math.sqrt(ch * ch - 9) / 3, 1e-9, `c=${ch} ${v}`); } });
const ellipse = (a2, b2) => MA.range(.1, 6.2, .3).map(u => [Math.sqrt(a2) * Math.cos(u), Math.sqrt(b2) * Math.sin(u)]);
test('練習1', () => { for (const [x, y] of ellipse(36, 20)) near(d(x, y, 4, 0) + d(x, y, -4, 0), 12, 1e-9, '和'); });
test('練習2', () => { for (const y of MA.range(-9, 9, .5)) near(d(-y * y / 12, y, -3, 0), 3 + y * y / 12, 1e-9, '等距離'); near(d(-4, Math.sqrt(48), -3, 0), 7, 1e-9, '距離'); });
test('練習3', () => { for (const y of MA.range(-9, 9, .5)) { const x = bis(z => d(z, y, -6, 0) - d(z, y, 6, 0) - 8, 0, 60); near(x * x / 16 - y * y / 20, 1, 1e-7, y); } const y = 1e4, x = bis(z => d(z, y, -6, 0) - d(z, y, 6, 0) - 8, 0, 1e5); near(y / x, Math.sqrt(5) / 2, 1e-4, '漸近線'); });
test('練習4', () => { for (const [x, y] of ellipse(12, 16)) near(d(x, y, 0, 2) + d(x, y, 0, -2), 8, 1e-9, '和'); });
test('練習5', () => { for (const y of MA.range(-9, 9, .5)) { // 半径を PA として、外接（中心間の距離＝半径の和）になる点を探す
  const x = bis(z => d(z, y, -3, 0) - (4 + d(z, y, 3, 0)), 0, 60); near(x * x / 4 - y * y / 5, 1, 1e-7, y); assert.ok(x > 0); }
  for (const x of MA.range(-9, -2, .5)) assert.ok(d(x, Math.sqrt(5 * (x * x / 4 - 1)), -3, 0) < 4 + d(x, Math.sqrt(5 * (x * x / 4 - 1)), 3, 0)); });
test('表の計算ボタン：座標から測った距離と同じ値で、和は10・差は6・PH は PF と同じ', () => { const v = x => +x.replace(/\$/g, ''), row = o => t.table({ ...MA.initState(t), ...o }).rows[0];
  for (const u of T) { for (const c of CE) { const [x, y] = m.point('e', c, u), r = row({ k: 'e', ce: c, t: u }); near(v(r[0]), d(x, y, c, 0), .00501, 'PF'); near(v(r[1]), d(x, y, -c, 0), .0101, "PF'"); assert.equal(v(r[2].value), 10); near(v(r[0]) + v(r[1]), 10, 1e-9, '表の値の和'); }
    for (const c of CH) { const [x, y] = m.point('h', c, u), r = row({ k: 'h', ch: c, t: u }); near(v(r[0]), d(x, y, c, 0), .00501, 'PF'); near(v(r[1]), d(x, y, -c, 0), .00501, "PF'"); assert.equal(v(r[2].value), 6); near(Math.abs(v(r[0]) - v(r[1])), 6, 1e-9, '表の値の差'); }
    for (const p of PS) { const [x, y] = m.point('p', p, u), r = row({ k: 'p', p, t: u }); near(v(r[0]), d(x, y, p, 0), .00501, 'PF'); near(v(r[1].value), Math.abs(x + p), .00501, 'PH'); assert.equal(r[0], r[1].value); } } });
