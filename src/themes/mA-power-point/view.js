(() => {
const { C, num } = MA, M = MA.math['mA-power-point'], R = M.R;
const L = s => M.line(s.d, s.th), n3 = v => num(v, 3);
/* 縦長の枠では図を90°回し、Pを上に置く（枠を大きく使うため）。turn で座標を入れかえる */
const tall = (w, h) => h > w * 1.05, turn = g => tall(g.w, g.h) ? ([x, y]) => [-y, x] : p => p, back = g => tall(g.w, g.h) ? (x, y) => [y, -x] : (x, y) => [x, y];
function drawCircle(g, s) {
  const Q = turn(g), l = L(s), P = [s.d, 0], ps = M.pos(s.d), px = 1 / g.kx, tri = s.two ? M.pair(s.d, s.th) : null;
  g.line(Q([-1, 0]), Q([1, 0]), { color: C.gray, w: 1.4, dash: true, op: .7 });
  g.circle([0, 0], R, { color: C.ink, w: 3 });
  if (tri && tri.ok) {
    g.poly([P, l.A, tri.C].map(Q), { fill: C.gold, fop: .3, color: 'none' }).poly([P, tri.D, l.B].map(Q), { fill: C.sub, fop: .17, color: 'none' });
    g.seg(Q(l.A), Q(tri.C), { color: C.gold, w: 3.5 }).seg(Q(tri.D), Q(l.B), { color: C.sub, w: 3.5 });
  }
  if (tri) g.line(Q(P), Q(tri.D), { color: C.sub, w: 2.2 });
  g.line(Q(P), Q(l.at(1)), { color: C.main, w: 2.4 });
  if (tri && tri.ok) for (const [v, a, b] of [[l.A, P, tri.C], [tri.D, P, l.B]].map(z => z.map(Q))) { // 等しい角。点の名前が印に重ならないよう、印の場所を文字よけにする
    g.angle(v, a, b, { color: C.accent, w: 4, r: 24 }); const e = q => { const x = q[0] - v[0], y = q[1] - v[1], n = Math.hypot(x, y) || 1; return [x / n, y / n]; }, m = [e(a), e(b)], w = Math.hypot(m[0][0] + m[1][0], m[0][1] + m[1][1]) || 1;
    const x = g.X(v[0]) + 22 * g.u * (m[0][0] + m[1][0]) / w, y = g.Y(v[1]) - 22 * g.u * (m[0][1] + m[1][1]) / w, k = 9 * g.u; g.boxes.push([x - k, y - k, x + k, y + k, 1]);
  }
  if (!s.two && s.d > .5 && Math.abs(l.deg) >= 24 && !(l.kind === 2 && ps === 2 && l.PA * g.kx < 46 * g.u)) g.angle(Q(P), Q([-9, 0]), Q(l.at(1)), { r: 38, label: 'θ', color: C.gray, size: .95 });
  if (l.kind < 2 && ps === 2) g.seg([0, 0], Q(l.foot), { color: C.gray, w: 2.2 }).angle(Q(l.foot), [0, 0], Q(P), { right: true, color: C.gray, r: 20 });
  if (!l.kind) g.text(...Q([l.foot[0] / 2, l.foot[1] / 2]), '半径より長い', { color: C.gray, size: .9 });
  if (l.kind) { // PA, PB の長さは、直線の両わきにずらした帯で示す
    const n = [l.u[1], -l.u[0]], k = 7 * g.u * px, bar = (t, sg, col, name) => { if (Math.abs(t) * g.kx < 3) return; const o = p => Q([p[0] + sg * k * n[0], p[1] + sg * k * n[1]]);
      g.seg(o(P), o(l.at(t)), { color: col, w: 6.5 }); if (Math.abs(t) * g.kx > (l.kind === 1 ? 90 * g.u : 30)) { const m = l.at(t * (name === 'PB' && l.kind === 2 && ps === 2 ? .72 : .5)), j = 3.3 * k; g.text(...Q([m[0] + sg * j * n[0], m[1] + sg * j * n[1]]), name, { fixed: true, anchor: 'm', color: col, bold: true }); } };
    bar(l.tB, -1, C.min, 'PB'); bar(l.tA, 1, C.max, 'PA');
  }
  /* Pが円周のすぐ外にあるとき：Pの名前は円の外側、近いほうの点（A, C）の名前は円周に沿って離して置き、混み合わないようにする */
  const near = v => ps === 2 && Math.hypot(v[0] - s.d, v[1]) * g.kx < 46 * g.u, away = (v, name, color, sg) => { const e = Q([-.45, .9 * sg]), n = Math.hypot(...e), k = g.fs * .95 + 9 * g.u; g.text(...Q(v), name, { fixed: true, anchor: 'm', dx: e[0] / n * k, dy: -e[1] / n * k, color, bold: true }); };
  const nA = l.kind === 2 && near(l.A), nC = tri && near(tri.C), sA = l.A && l.A[1] < 0 ? -1 : 1, sC = nA && nC ? -sA : tri && tri.C[1] < 0 ? -1 : 1;
  g.pt(...Q([0, 0]), { r: 4, color: C.ink, label: s.d < .05 ? '' : 'O', dir: 'sw' });
  if (tri) { if (ps !== 1) g.pt(...Q(tri.C), { color: C.sub, r: 6.5, label: nC ? '' : 'C', bold: true }); if (nC) away(tri.C, 'C', C.sub, sC); g.pt(...Q(tri.D), { color: C.sub, r: 6.5, label: 'D', bold: true }); }
  const same = ps === 1 && l.kind === 1;
  if (l.kind === 1 && !same) { // 接点の名前は、接線に垂直な向き（円の外側）へ離して置く
    const q = Q(l.A), e = [q[0] / R, q[1] / R], k = (Math.abs(e[0]) * 1.75 + Math.abs(e[1]) * .55) * g.fs + 12 * g.u;
    g.pt(...q, { color: C.max, r: 8 }).text(...q, 'A=B=T', { fixed: true, anchor: 'm', dx: e[0] * k, dy: -e[1] * k, color: C.max, bold: true });
  }
  if (l.kind === 2) { if (ps !== 1) g.pt(...Q(l.A), { color: C.max, r: 7.5, label: nA ? '' : 'A', bold: true }); if (nA) away(l.A, 'A', C.max, sA); g.pt(...Q(l.B), { color: C.min, r: 7.5, label: 'B', bold: true }); }
  g.pt(...Q(P), { color: C.accent, r: 9, bold: true, label: s.d < .05 ? 'P=O' : ps === 1 ? (same ? 'P=A=B' : s.two ? 'P=A=C' : 'P=A') : 'P', dir: nA || nC ? (tall(g.w, g.h) ? 'n' : 'e') : 'e' });
}
function drawRect(g, s) { // 長方形：PB × PA。縦長の枠ではPBを縦に
  const T = ([x, y]) => tall(g.w, g.h) ? [y, x] : [x, y], l = L(s), k = M.power(s.d);
  g.seg(T([0, 0]), T([8.4, 0]), { color: C.light, w: 2 }).seg(T([0, 0]), T([0, 4.4]), { color: C.light, w: 2 });
  if (k > 1e-9) { const a = Math.sqrt(k), b = s.d + R; g.param(t => T([t, k / t]), { from: a, to: Math.max(b, a + 1e-6), color: C.gray, w: 2, dash: true }); }
  if (!l.kind) { g.text(...T(tall(g.w, g.h) ? [2.4, 2.3] : [4.2, 1.2]), '長方形はできない', { fixed: true, anchor: 'm', color: C.gray }); return; }
  const eqv = l.kind === 1 && k > 1e-9;
  g.poly([[0, 0], [l.PB, 0], [l.PB, l.PA], [0, l.PA]].map(T), { fill: C.main, fop: .2, color: C.main, w: 2 });
  g.seg(T([0, 0]), T([l.PB, 0]), { color: C.min, w: 7 }).seg(T([0, 0]), T([0, l.PA]), { color: C.max, w: 7 });
  if (k > 1e-9) g.pt(...T([l.PB, l.PA]), { color: C.main, r: 6 });
  const tl = tall(g.w, g.h), f = g.fs;
  if (l.PB * g.kx > 24) g.text(...T([l.PB / 2, 0]), 'PB', { fixed: true, anchor: 'm', color: C.min, bold: true, ...(tl ? { dx: -f * 1.2 } : { dy: f }) });
  if (l.PA * g.kx > 24) g.text(...T([0, l.PA / 2]), 'PA', { fixed: true, anchor: 'm', color: C.max, bold: true, ...(tl ? { dy: f } : { dx: -f * 1.2 }) });
  g.text(...(tl ? [3.1, 8.25] : [6.6, 4.1]), '面積 PA・PB', { fixed: true, anchor: 'm', color: C.main, bold: true, size: 1.15 });
  if (eqv) g.text(...(tl ? [3.1, 7.6] : [6.6, 3.45]), '正方形（1辺 PT）', { fixed: true, anchor: 'm', color: C.max, size: .95 });
}
const PAPB = '\\mathrm{PA}\\cdot\\mathrm{PB}';
MA.define({
  id: 'mA-power-point', subject: 'A', unit: '図形の性質',
  title: '方べきの定理',
  lead: '点 $\\mathrm{P}$ を通る直線を回して、$\\mathrm{PA}$ と $\\mathrm{PB}$ が変わる中で<b>変わらないもの</b>を見つけよう。',
  problem: '半径 $3$ の円 $\\mathrm{O}$ と、$\\mathrm{OP}=d$ である点 $\\mathrm{P}$ がある。$\\mathrm{P}$ を通る直線が円と2点 $\\mathrm{A},\\ \\mathrm{B}$ で交わるとき、$\\mathrm{PA}\\cdot\\mathrm{PB}$ を $d$ で表せ。',
  vary: '直線の向き $\\theta$ と、$\\mathrm{OP}$ の長さ $d$（$0$〜$5$）',
  params: [
    { key: 'th', label: '$\\theta$', name: '直線の向き', min: -90, max: 90, step: 1, init: 40, marks: [[0, '0°']], show: v => `${num(v)}^{\\circ}` },
    { key: 'd', label: '$d$', name: 'OPの長さ', min: 0, max: 5, step: .1, init: 2, marks: [[0, '中心'], [3, '円周上']] },
    { key: 'two', type: 'toggle', label: '2本目の直線 $\\mathrm{CD}$ をひく', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .7, view: (s, w, h) => ({ equal: true, pad: [6, 6, 6, 6], ...(tall(w, h) ? { x: [-3.3, 3.3], y: [-3.25, 5.6] } : { x: [-3.25, 5.6], y: [-3.3, 3.3] }) }), draw: drawCircle,
      handles: (s, g) => { const Q = turn(g), B = back(g), l = L(s), p = Q([s.d, 0]), q = Q(l.kind ? l.B : l.foot), near = Math.hypot(p[0] - q[0], p[1] - q[1]) < .5, e = near ? Q(l.at(1.2)) : q; return [
        { x: e[0], y: e[1], name: '直線を回す', move: (x, y, t) => { const [a, b] = B(x, y); let k = Math.atan2(b, t.d - a) * 180 / Math.PI; if (k > 90) k -= 180; if (k < -90) k += 180; return { th: k }; } },
        { x: p[0], y: p[1], name: '点Pを動かす', move: (x, y) => ({ d: B(x, y)[0] }) }]; } },
    { ratio: .44, title: '$\\mathrm{PA}$ と $\\mathrm{PB}$ を2辺とする長方形', view: (s, w, h) => ({ equal: true, pad: [6, 6, 6, 6], ...(tall(w, h) ? { x: [-.75, 4.7], y: [-.7, 8.6] } : { x: [-.85, 8.5], y: [-.6, 4.6] }) }), draw: drawRect }
  ],
  readout: s => { const l = L(s), r = [['$\\mathrm{PA},\\ \\mathrm{PB}$', l.kind ? '$' + n3(l.PA) + ',\\ \\ ' + n3(l.PB) + '$' : '交点がない', C.max], ['$' + PAPB + '$', l.kind ? '$' + num(l.prod) + '$' : 'なし', C.main]];
    if (s.two) r.push(['$\\mathrm{PC}\\cdot\\mathrm{PD}$', '$' + num(M.pair(s.d, s.th).b.prod) + '$', C.sub]); return r; },
  cases: s => { const p = M.pos(s.d), k = L(s).kind; return { groups: [
    { title: '$\\mathrm{P}$ の位置', items: [
      { when: '円の内部', then: '$' + PAPB + '=9-d^2$', on: p === 0 }, { when: '円周上', then: '$' + PAPB + '=0$', on: p === 1 }, { when: '円の外部', then: '$' + PAPB + '=d^2-9$', on: p === 2 }] },
    { title: '直線と円', items: [
      { when: '2点で交わる', then: '', on: k === 2 }, { when: '接する', then: p === 1 ? '$\\mathrm{P}$ が接点' : '接点を $\\mathrm{T}$ として $\\mathrm{PT}^2=d^2-9$', on: k === 1 }, { when: '共有点なし', then: '', on: k === 0 }] }] }; },
  points: [
    '<b>方べきの定理</b>：$\\mathrm{PA}\\cdot\\mathrm{PB}=\\mathrm{PC}\\cdot\\mathrm{PD}$（$\\mathrm{P}$ が円の内部でも外部でも）',
    '一定の値は $|\\mathrm{OP}^2-r^2|$。長さはどれも<b>$\\mathrm{P}$ から</b>測る。',
    '$\\mathrm{P}$ が外部にあり、$\\mathrm{PT}$ が接線のとき $\\mathrm{PA}\\cdot\\mathrm{PB}=\\mathrm{PT}^2$'
  ],
  exercises: [
    { level: '基本', q: '円の2つの弦 $\\mathrm{AB},\\ \\mathrm{CD}$ が円の内部の点 $\\mathrm{P}$ で交わっている。$\\mathrm{PA}=4,\\ \\mathrm{PB}=6,\\ \\mathrm{PC}=3$ のとき、$\\mathrm{PD}$ の長さを求めよ。', hint: '4つの長さはすべて $\\mathrm{P}$ から測られている。',
      a: '$\\mathrm{PA}\\cdot\\mathrm{PB}=\\mathrm{PC}\\cdot\\mathrm{PD}$ より $4\\times6=3\\,\\mathrm{PD}$。よって $\\mathrm{PD}=8$。' },
    { level: '基本', q: '円の外部の点 $\\mathrm{P}$ を通る2直線が、円とそれぞれ $\\mathrm{P}$ に近い方から $\\mathrm{A},\\ \\mathrm{B}$ と $\\mathrm{C},\\ \\mathrm{D}$ で交わっている。$\\mathrm{PA}=3,\\ \\mathrm{AB}=9,\\ \\mathrm{PC}=4$ のとき、$\\mathrm{CD}$ の長さを求めよ。', hint: '$\\mathrm{AB}$ は $\\mathrm{P}$ から測った長さではない。先に $\\mathrm{PB}$ を求める。',
      a: '$\\mathrm{PB}=3+9=12$。$3\\times12=4\\,\\mathrm{PD}$ より $\\mathrm{PD}=9$。よって $\\mathrm{CD}=9-4=5$。' },
    { level: '標準', q: '半径 $7$ の円 $\\mathrm{O}$ の外部に、$\\mathrm{OP}=11$ となる点 $\\mathrm{P}$ がある。$\\mathrm{P}$ を通る直線が円と $\\mathrm{P}$ に近い方から $\\mathrm{A},\\ \\mathrm{B}$ で交わり、$\\mathrm{PA}=\\mathrm{AB}$ となった。$\\mathrm{PA}$ の長さと、$\\mathrm{P}$ から引いた接線の長さ $\\mathrm{PT}$ を求めよ。', hint: '$\\mathrm{PA}=x$ とおくと $\\mathrm{PB}=2x$。',
      a: '積の値は $\\mathrm{OP}^2-r^2=121-49=72$。$\\mathrm{PA}=x$ とおくと $x\\cdot2x=72$ より $x^2=36$、$x>0$ だから $\\mathrm{PA}=6$。<br>$\\mathrm{PT}^2=72$ より $\\mathrm{PT}=6\\sqrt2$。' },
    { level: '標準', q: '半径 $8$ の円 $\\mathrm{O}$ の内部に、$\\mathrm{OP}=4$ となる点 $\\mathrm{P}$ がある。$\\mathrm{P}$ を通る長さ $14$ の弦 $\\mathrm{AB}$ を引くとき、$\\mathrm{PA}$ の長さを求めよ。ただし $\\mathrm{PA}<\\mathrm{PB}$ とする。', hint: '$\\mathrm{PA}$ と $\\mathrm{PB}$ の和と積が分かる。',
      a: '$\\mathrm{PA}+\\mathrm{PB}=14$、$\\mathrm{PA}\\cdot\\mathrm{PB}=8^2-4^2=48$。$\\mathrm{PA}=x$ とおくと $x(14-x)=48$、$(x-6)(x-8)=0$。$\\mathrm{PA}<\\mathrm{PB}$ より $\\mathrm{PA}=6$。' },
    { level: '発展', q: '2点 $\\mathrm{A},\\ \\mathrm{B}$ で交わる2つの円に、共通接線を1本引き、接点を $\\mathrm{S},\\ \\mathrm{T}$ とする。直線 $\\mathrm{AB}$ と $\\mathrm{ST}$ の交点 $\\mathrm{M}$ が線分 $\\mathrm{AB}$ の $\\mathrm{A}$ の側の延長上にあり、$\\mathrm{MA}=4,\\ \\mathrm{AB}=5$ であるとき、$\\mathrm{ST}$ の長さを求めよ。', hint: '点 $\\mathrm{M}$ について、それぞれの円で方べきの定理を使う。',
      a: '一方の円で $\\mathrm{MS}^2=\\mathrm{MA}\\cdot\\mathrm{MB}$、もう一方の円で $\\mathrm{MT}^2=\\mathrm{MA}\\cdot\\mathrm{MB}$。右辺が同じだから $\\mathrm{MS}=\\mathrm{MT}$ で、$\\mathrm{M}$ は $\\mathrm{ST}$ の中点である。$\\mathrm{MA}\\cdot\\mathrm{MB}=4\\times9=36$ より $\\mathrm{MS}=\\mathrm{MT}=6$、$\\mathrm{ST}=12$。' }
  ],
  thumb: { d: 5, th: 24 }, thumbPlot: 0
});
})();
