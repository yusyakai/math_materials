(() => {
const { C, num, prog } = MA, M = MA.math['m1-cosine-rule'], T = s => M.tri(s.t), COL = { b: C.main, c: C.min, a: C.ink }, RED = C.max, EMPTY = '#94a3b8', TRI = '#fde68a';
const uni = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
/** 頂点の名前を、三角形の外（2辺の二等分線の反対）に置く */
const vname = (g, V, P, Q, t, col, px) => { const u = uni(V, P), v = uni(V, Q), l = uni([0, 0], [-(u[0] + v[0]), -(u[1] + v[1])]); g.text(V[0] + l[0] * px / g.kx, V[1] + l[1] * px / g.kx, t, { fixed: true, anchor: 'm', color: col, bold: true, size: 1.1 }); };
/* 上の図：三角形と3つの正方形だけ。いま調べている正方形を濃くする */
const FOCUS = ['abc', 'c', 'c', 'b', 'c', 'ca', 'ba', 'abc'];
function drawTri(g, s) {
  const r = T(s), { A, B, C: K } = M.pos(r), f = g.fs, on = FOCUS[Math.ceil(s.st - 1e-6)];
  for (const k of 'abc') { const q = M.square(r, k), o = on.includes(k); g.poly(q, { fill: k === 'a' ? '#64748b' : COL[k], fop: o ? .3 : .08, color: o ? COL[k] : EMPTY, w: o ? 3 : 1.6 }); g.text((q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, `${k}^{2}`, { fixed: true, anchor: 'm', color: o ? COL[k] : EMPTY, bold: true, size: 1.3 }); }
  g.poly([A, B, K], { fill: '#fff', fop: 1, color: 'none' }).angle(A, B, K, { color: C.accent, r: 24, w: 3, right: r.kind === 'right' });
  g.seg(A, B, { color: COL.c, w: 5 }).seg(A, K, { color: COL.b, w: 5 }).seg(B, K, { color: C.ink, w: 5 });
  vname(g, A, B, K, 'A', C.accent, f * 1.55); vname(g, B, A, K, 'B', C.ink, f * 1.1); vname(g, K, A, B, 'C', C.ink, f * 1.1);
  g.pt(...B, { r: 5 }).pt(...K, { r: 5 }).pt(...A, { r: 9, color: C.accent });
}
/* 下の図 */
const fix = (g, x, y, t, o) => g.text(x, y, t, { fixed: true, anchor: 'm', bold: true, ...o });
const cosA = r => r.kind === 'obtuse' ? '-' : '';
/** 直角三角形を取り出して見せる。V：角の頂点、F：直角の頂点、P：もう1つ。斜辺 hyp、角 ang、底辺 base の文字 */
function right(g, V, F, P, hyp, base, col, op, side) {
  if (op < .02) return; const u = Math.sign(F[0] - V[0]) || 1;
  g.poly([V, F, P], { fill: TRI, fop: .75 * op, color: 'none' }).seg(F, P, { color: '#92400e', w: 2.4, dash: true, op }); if (op < .6) return;
  g.angle(F, V, P, { right: true, color: '#92400e', r: 20, w: 2 }).angle(V, F, P, { color: col, r: 30, w: 3 });
  g.seg(V, P, { color: '#92400e', w: 3.5 }).side(V, P, hyp, { from: F, color: '#92400e', bold: true, size: 1.05 }); g.seg(V, F, { color: col, w: 7 });
}
/** 長方形の縦と横の長さ。横は上の辺のすぐ下（入らなければ外） */
function dims(g, q, wide, tall, area, col, out) {
  const f = g.fs, W = q.w * g.kx, need = t => t.replace(/ /g, '').length * f * .56 + f * .4, ox = out < 0 ? q.x : q.x + q.w, an = out < 0 ? 'r' : 'l', dx = out * f * .45;
  W > need(wide) ? fix(g, q.x + q.w / 2, 0, wide, { color: col, dy: f * .85 }) : fix(g, ox, 0, wide, { color: col, anchor: an, dx, dy: f * .85 });
  if (area && (W > need(area) || col === RED)) W > need(area) ? fix(g, q.x + q.w / 2, -q.h * .58, area, { color: C.ink, size: 1.05 }) : fix(g, ox, 0, area, { color: C.ink, anchor: an, dx, dy: q.h * g.ky * .8 });
  if (tall) fix(g, ox, -q.h * .45, tall, { color: col, anchor: an, dx });
}
function drawOut(g, s) {
  const r = T(s), X = M.slot(r), st = s.st, P = i => prog(st, i), obt = r.kind === 'obtuse', rt = r.kind === 'right', n = Math.ceil(st - 1e-6), f = g.fs;
  const cut = { c: P(2), b: P(3) }, mv = { c: prog(st, 5, .35, 1), b: prog(st, 6, .35, 1) }, near = i => 1 - Math.min(1, Math.abs(st - i) * 1.6);
  // a² の正方形と、その中の切れ目
  const seen = { a: st < 1 || st > 4, c: st < 2.6 || st > 3.4 && st < 5.6 || st > 6.4, b: st < 1 || st > 2 && st < 3.6 || st > 5.4 }; // 画面の外の正方形はかかない
  if (seen.a) g.rect(X.a, -r.a, r.a, r.a, { fill: '#fff', fop: 1, color: C.ink, w: 3 });
  const goal = { c: { x: X.a, w: r.BD, h: r.a }, b: { x: X.a + r.BD, w: r.DC, h: r.a } };
  for (const k of 'cb') { if (!seen[k] && !(st > 4 && mv[k] === 1)) continue;
    const L = r[k], x = X[k], q = M.red(r, k), p = M.piece(r, k, mv[k]), o = cut[k], inner = obt ? { x, w: L } : k === 'c' ? { x: x + q.w * o, w: L - q.w * o } : { x, w: L - q.w * o };
    // 移す前の場所（うすい枠）と、もとの正方形
    if (seen[k] && mv[k] > 0) g.rect(M.piece(r, k, 0).x, -L, M.piece(r, k, 0).w, L, { color: COL[k], w: 2, dash: true, fill: COL[k], fop: .05 });
    if (seen[k] && !rt && !obt && o > 0) g.rect(k === 'c' ? x : x + L - q.w * o, -L, q.w * o, L, { fill: RED, fop: .6, color: RED, w: 2.4 });
    if (mv[k] === 0) { g.rect(inner.x, -L, inner.w, L, { fill: COL[k], fop: .35, color: 'none' }); if (obt && o > 0) g.rect(k === 'c' ? -q.w * o : x + L, -L, q.w * o, L, { fill: RED, fop: .6, color: RED, w: 2.4, dash: true }); }
    if (seen[k]) g.rect(x, -L, L, L, { color: COL[k], w: 3 });
    // 移る長方形
    if (mv[k] > 0) { const rw = p.w * p.part, rx = k === 'c' ? p.x : p.x + p.w - rw; g.rect(p.x, -p.h, p.w, p.h, { fill: '#fff', fop: 1, color: 'none' }).rect(p.x, -p.h, p.w, p.h, { fill: COL[k], fop: .5, color: COL[k], w: 3 }); if (rw) g.rect(rx, -p.h, rw, p.h, { fill: '#fff', fop: 1, color: 'none' }).rect(rx, -p.h, rw, p.h, { fill: RED, fop: .6, color: RED, w: 2.4 }); }
    // 移る先を先に示す
    const go = k === 'c' ? 5 : 6; if (n === go && mv[k] < 1) g.rect(goal[k].x, -r.a, goal[k].w, r.a, { color: COL[k], w: 3.4, dash: true, fill: COL[k], fop: .1 });
  }
  // 直角三角形（既習の三角比）で横の長さを決める
  const A = [0, 0], B = [r.c, 0], H = [r.AH, 0], Ct = [r.AH, r.hc], A2 = [X.b + r.b, 0], C2 = [X.b, 0], K = [X.b + r.b - r.AK, 0], Bt = [X.b + r.b - r.AK, r.hb], B3 = [X.a, 0], C3 = [X.a + r.a, 0], D = [X.a + r.BD, 0], At = [X.a + r.BD, r.h];
  const base = (pts, op) => { if (op > .3) g.poly(pts, { color: C.ink, w: 2.6 }); };
  const cs = near(1) + near(2), c4 = near(4), b3 = near(3), s5 = near(5), s6 = near(6), sc = Math.max(cs, c4, s5), sb = Math.max(b3, s6), sa = Math.max(s5, s6);
  if (!rt) right(g, A, H, Ct, 'b', '', C.accent, Math.min(1, cs));
  right(g, B, H, Ct, 'a', '', COL.c, Math.max(c4, s5)); if (!rt) right(g, A2, K, Bt, 'c', '', C.accent, b3); right(g, C2, K, Bt, 'a', '', COL.b, s6); right(g, B3, D, At, 'c', '', COL.c, s5); right(g, C3, D, At, 'b', '', COL.b, s6);
  base([A, B, Ct], sc); base([A2, C2, Bt], sb); base([B3, C3, At], sa);
  const nm = (V, t, dir, col = C.ink) => g.text(...V, t, { dir, keep: true, color: col, bold: true, gap: 5 });
  if (sc > .6) { nm(A, 'A', 'nw', C.accent); nm(B, 'B', 'ne'); nm(Ct, 'C', 'n'); if (!rt) g.text(...H, 'H', { dir: obt ? 'nw' : 'ne', keep: true, color: '#92400e', bold: true }); }
  if (sb > .6) { nm(A2, 'A', 'ne', C.accent); nm(C2, 'C', 'nw'); nm(Bt, 'B', 'n'); if (!rt) g.text(...K, 'K', { dir: obt ? 'ne' : 'nw', keep: true, color: '#92400e', bold: true }); }
  if (sa > .6) { nm(B3, 'B', 'nw'); nm(C3, 'C', 'ne'); nm(At, 'A', 'n', C.accent); g.text(...D, 'D', { dir: 'ne', keep: true, color: '#92400e', bold: true }); }
  if (st !== n) return;
  // 長さと面積の文字（止まっているときだけ）
  const m = obt ? '-' : '', rc = M.red(r, 'c'), rb = M.red(r, 'b'), g0 = M.piece(r, 'c', 0), b0 = M.piece(r, 'b', 0), full = n === 0 || n === 7;
  if (!rt) { if (n === 1 || n === 2 || n === 4) dims(g, { ...rc }, `${m}b cos A`, n === 1 ? '' : 'c', n > 1 ? `${m}bc cos A` : '', RED, -1); if (n === 3) dims(g, { ...rb }, `${m}c cos A`, 'b', `${m}bc cos A`, RED, 1); }
  if (n === 4) dims(g, g0, 'a cos B', '', 'ca cos B', COL.c, 1), fix(g, r.c, -r.c * .4, 'c', { anchor: 'l', dx: f * .45, color: COL.c });
  if (n === 5) { dims(g, goal.c, 'c cos B', '', 'ca cos B', COL.c, 1); fix(g, X.a, -r.a / 2, 'a', { anchor: 'r', dx: -f * .4, color: C.ink }); dims(g, g0, 'a cos B', '', '', COL.c, 1); fix(g, r.c, -r.c * .75, 'c', { anchor: 'l', dx: f * .3, color: COL.c }); }
  if (n === 6) { dims(g, goal.b, 'b cos C', '', 'ab cos C', COL.b, 1); fix(g, X.a + r.a, -r.a / 2, 'a', { anchor: 'l', dx: f * .4, color: C.ink }); dims(g, b0, 'a cos C', '', '', COL.b, 1); fix(g, X.b, -r.b * .8, 'b', { anchor: 'r', dx: -f * .3, color: COL.b }); }
  if (n === 7 && !rt) { const w = f * 4.6; if (!obt) for (const q of [rc, rb]) fix(g, q.x + q.w / 2, -q.h / 2, 'bc cos A', { color: C.ink, size: q.w * g.kx > w ? 1 : .8 }); }
  if (full || n === 5 || n === 6) for (const k of 'cab') if (full || n === 5 && k !== 'b' || n === 6 && k !== 'c') fix(g, X[k] + r[k] / 2, -r[k], `${k}^{2}`, { color: COL[k], size: 1.25, dy: f * .95 });
}
const STEPS = s => { const k = T(s).kind, H = '\\mathrm{H}', q = '$a^2$ と $b^2+c^2$ は、どれだけちがうか。正方形を取り出して調べる。', gr = '直角三角形 $\\mathrm{BCH}$ で $\\mathrm{BH}=a\\cos B$。', g5 = '$a^2$ の左側は 縦 $a$、横 $c\\cos B$。緑の $c\\times a\\cos B$ と同じ積なので、ぴったり入る。', b6 = '$b^2$ の側も同じ。青は $b\\times a\\cos C$ で、$a^2$ の右側 $a\\times b\\cos C$ にぴったり入る。';
  if (k === 'acute') return [q, `$\\mathrm{C}$ から垂線 $\\mathrm{CH}$ を下ろす。直角三角形 $\\mathrm{ACH}$ で $\\cos A=\\dfrac{\\mathrm{AH}}{b}$ だから、$\\mathrm{AH}=b\\cos A$`, `$c^2$ を $${H}$ で切る。赤は 縦 $c$、横 $b\\cos A$ の長方形だから、面積は $bc\\cos A$`, '$b^2$ も同じように切る。$\\mathrm{AK}=c\\cos A$ なので、赤は $b\\times c\\cos A$。これも $bc\\cos A$', `${gr}緑の面積は $c\\times a\\cos B$`, g5, b6, '$a^2$ は緑と青でうまり、赤が2つ残った。よって $a^2=b^2+c^2-2bc\\cos A$'];
  if (k === 'right') return [q, '$A=90^\\circ$ なので、$\\mathrm{C}$ から下ろした垂線の足は $\\mathrm{A}$。$b\\cos A=0$', '$c^2$ から切り取る赤い長方形は、横 $b\\cos A=0$ なのでできない。', '$b^2$ も同じ。赤い長方形はできない。', '直角三角形 $\\mathrm{ABC}$ で $c=a\\cos B$。緑の面積 $c^2$ は $c\\times a\\cos B$', g5, b6, '$a^2$ は $c^2$ と $b^2$ でちょうどうまった。$a^2=b^2+c^2$（三平方の定理）'];
  return [q, '垂線の足 $\\mathrm{H}$ は辺の延長上。$\\mathrm{AH}=b\\cos(180^\\circ-A)=-b\\cos A$（正の長さ）', '縦 $c$、横 $-b\\cos A$ の赤い長方形をつけ足す。面積は $-bc\\cos A$', '$b^2$ にも同じように、縦 $b$、横 $-c\\cos A$ の赤い長方形をつけ足す。面積は $-bc\\cos A$', `${gr}赤と緑を合わせた面積は $c\\times a\\cos B$`, g5.replace('緑の', '赤と緑の'), b6.replace('青は', '赤と青は'), '$a^2$ は、$b^2+c^2$ と赤2つ分。$a^2=b^2+c^2+2(-bc\\cos A)=b^2+c^2-2bc\\cos A$'];
};
const val = v => Number.isInteger(MA.round(v, 9)) ? `$${num(v)}$` : `約 $${num(v)}$`;
const mix = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
MA.define({
  id: 'm1-cosine-rule', subject: '1', unit: '図形と計量',
  title: '余弦定理と三平方の定理',
  lead: '正方形を垂線で切ると、直角三角形の三角比から面積 $bc\\cos A$ の長方形が見つかる。$a^2$ と $b^2+c^2$ の差は、この長方形ちょうど2つ分。',
  problem: '$\\mathrm{BC}=a,\\ \\mathrm{CA}=b,\\ \\mathrm{AB}=c$ の $\\triangle\\mathrm{ABC}$ で、$a^2$ を $b,\\ c,\\ A$ で表せ。',
  vary: '角 $A$ を $55^\\circ$ から $125^\\circ$ まで（$b=5,\\ c=6$ のまま）',
  params: [
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS },
    { key: 't', label: '$A$', name: '角A', min: 55, max: 125, step: 5, init: 60, marks: [[60, '60°'], [90, '90°'], [120, '120°']], show: v => `${v}^\\circ` }
  ],
  layout: 'row', cols: '2fr 3fr',
  plots: [
    { ratio: .5, title: '3辺の上の正方形', view: () => { const f = M.frame(); return { x: [f.x[0] - .2, f.x[1] + .2], y: [f.y[0] - .2, f.y[1] + .2], equal: true, pad: [6, 6, 6, 6] }; }, draw: drawTri, handles: s => { const p = M.pos(T(s)).A; return [{ x: p[0], y: p[1], name: 'A', move: (x, y) => ({ t: M.angleOf(y) }) }]; } },
    { ratio: .8, title: '正方形を取り出して調べる', view: s => { const r = T(s), n = Math.max(1, Math.ceil(s.st - 1e-6)), u = prog(s.st, n, 0, .55), p = M.view(r, n - 1), q = M.view(r, n); return { x: mix(p.x, q.x, u), y: mix(p.y, q.y, u), equal: true, pad: [6, 6, 6, 6] }; }, draw: drawOut }
  ],
  table: (s, on) => { const r = T(s); return {
    rows: [['$b^2+c^2$', `$${r.b ** 2}+${r.c ** 2}=${r.S}$`], ['$a^2$', val(r.a2)],
      ['', { calc: 'diff', label: '$(b^2+c^2)-a^2$', value: val(r.S - r.a2) }], ['', { calc: 'rect', label: '$2bc\\cos A$', value: val(r.d) }]],
    note: on('diff') && on('rect') ? '$b^2+c^2-a^2=2bc\\cos A$' : '' }; },
  cases: s => { const k = T(s).kind; return [
    { when: '$A$ が鋭角', then: '$\\cos A>0$ で $a^2<b^2+c^2$', on: k === 'acute' },
    { when: '$A$ が直角', then: '$\\cos A=0$ で $a^2=b^2+c^2$', on: k === 'right' },
    { when: '$A$ が鈍角', then: '$\\cos A<0$ で $a^2>b^2+c^2$', on: k === 'obtuse' }]; },
  points: [
    '余弦定理：$a^2=b^2+c^2-2bc\\cos A$（$A$ は2辺 $b,\\ c$ の<b>間の角</b>）',
    '$A=90^\\circ$ のとき $\\cos A=0$ で、<b>三平方の定理</b>になる。',
    '$A$ が鋭角なら $a^2<b^2+c^2$、鈍角なら $a^2>b^2+c^2$。逆も成り立つ。'
  ],
  exercises: [
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ で ${b=3},\\ {c=2\\sqrt2},\\ {A=45^\\circ}$ のとき、$a$ を求めよ。', hint: '間の角が分かっているので、$a^2$ の式にそのまま代入する。',
      a: '<p>$a^2=3^2+(2\\sqrt2)^2-2\\cdot3\\cdot2\\sqrt2\\cdot\\dfrac{\\sqrt2}{2}=9+8-12=5$</p><p>$a>0$ だから $a=\\sqrt5$。</p>' },
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ で ${a=\\sqrt{19}},\\ {b=2},\\ {c=3}$ のとき、$A$ を求めよ。', hint: '$19$ と $2^2+3^2$ を比べると、鋭角か鈍角かが先に分かる。',
      a: '<p>$\\cos A=\\dfrac{b^2+c^2-a^2}{2bc}=\\dfrac{4+9-19}{2\\cdot2\\cdot3}=-\\dfrac12$</p><p>よって $A=120^\\circ$。$19>13$ なので鈍角になることとも合う。</p>' },
    { level: '標準', q: '3辺の長さが $4,\\ 6,\\ x$ の三角形が<b>鈍角三角形</b>になるような、$x$ の値の範囲を求めよ。', hint: 'まず三角形ができる条件。次に、最大の辺が $6$ のときと $x$ のときに分ける。',
      a: '<p>三角形ができる条件は $6-4<x<6+4$、つまり $2<x<10$。</p><p>最大の辺が $6$（$x\\leqq 6$）のとき：$6^2>4^2+x^2$ から $x^2<20$。よって $2<x<2\\sqrt5$。</p><p>最大の辺が $x$（$x>6$）のとき：$x^2>4^2+6^2=52$。よって $2\\sqrt{13}<x<10$。</p><p>答え：$2<x<2\\sqrt5,\\ 2\\sqrt{13}<x<10$</p>' },
    { level: '標準', q: '$\\mathrm{AB}=7,\\ \\mathrm{BC}=8,\\ \\mathrm{CA}=5$ の $\\triangle\\mathrm{ABC}$ で、辺 $\\mathrm{BC}$ の中点を $\\mathrm{M}$ とする。$\\cos B$ と線分 $\\mathrm{AM}$ の長さを求めよ。', hint: '$\\angle\\mathrm{B}$ は $\\triangle\\mathrm{ABC}$ と $\\triangle\\mathrm{ABM}$ に共通。',
      a: '<p>$\\triangle\\mathrm{ABC}$ で $\\cos B=\\dfrac{7^2+8^2-5^2}{2\\cdot7\\cdot8}=\\dfrac{88}{112}=\\dfrac{11}{14}$</p><p>$\\triangle\\mathrm{ABM}$ で $\\mathrm{BM}=4$ だから</p><p>$\\mathrm{AM}^2=7^2+4^2-2\\cdot7\\cdot4\\cdot\\dfrac{11}{14}=65-44=21$</p><p>よって $\\mathrm{AM}=\\sqrt{21}$。</p>' },
    { level: '発展', q: '円に内接する四角形 $\\mathrm{ABCD}$ で $\\mathrm{AB}=5,\\ \\mathrm{BC}=6,\\ \\mathrm{CD}=5,\\ \\mathrm{DA}=1$ のとき、$\\angle\\mathrm{B}$ の大きさと対角線 $\\mathrm{AC}$ の長さを求めよ。', hint: '$\\angle\\mathrm{D}=180^\\circ-\\angle\\mathrm{B}$。$\\mathrm{AC}^2$ を2通りに表す。',
      a: '<p>$\\triangle\\mathrm{ABC}$ で $\\mathrm{AC}^2=25+36-60\\cos B=61-60\\cos B$</p><p>$\\triangle\\mathrm{ACD}$ で $\\cos D=\\cos(180^\\circ-B)=-\\cos B$ だから $\\mathrm{AC}^2=25+1+10\\cos B=26+10\\cos B$</p><p>等しいとおくと $70\\cos B=35$、$\\cos B=\\dfrac12$。よって $\\angle\\mathrm{B}=60^\\circ$。</p><p>$\\mathrm{AC}^2=61-30=31$ から $\\mathrm{AC}=\\sqrt{31}$。</p>' }
  ],
  thumb: { t: 60, st: 7 }, thumbPlot: 1
});
})();
