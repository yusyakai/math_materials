(() => {
const { C, num, prog } = MA, M = MA.math['m1-cosine-rule'], T = s => M.tri(s.t), COL = { A: C.max, B: C.main, C: C.min }, GR = '#94a3b8', FOP = .34;
/** 頂点 V の両どなりの長方形が等しいと分かる段階。B は 2（長さ）と 3（移す） */
const DONE = { B: 3, C: 4, A: 5 };
const mid = (p, q, k = .5) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], ctr = q => mid(q[0], q[2]), far = (g, p, q) => Math.hypot((p[0] - q[0]) * g.kx, (p[1] - q[1]) * g.ky);
const cosOf = (s, V, k) => `${T(s).kind === 'obtuse' && V === 'A' ? '-' : ''}${k} cos ${V}`;
/** 長方形の横（垂線の足までの長さ）に使う斜辺：辺 k の上の長方形なら、もう1つの辺 */
const hyp = (V, k) => M.PAIR[V].find(x => x !== k), AREA = { B: 'ca cos B', C: 'ab cos C', A: 'bc cos A' };

/* 図：三角形と3つの正方形。切り離さない */
function draw(g, s) {
  const r = T(s), st = s.st, n = Math.ceil(st - 1e-6), f = g.fs, cut = prog(st, 1), still = st === n, rt = r.kind === 'right', obt = r.kind === 'obtuse';
  for (const k of 'abc') g.poly(M.square(r, k), { fill: '#64748b', fop: .06, color: 'none' });
  // 長方形。もとの場所は段階2（B）・4・5 で色をつけ、同じ色のまま、となりの正方形へ移す
  const mess = obt && n === 5, pale = (1 - .55 * prog(st, 6)) * (obt ? 1 - .75 * prog(st, 5, 0, .2) * (1 - prog(st, 6)) : 1); // 取り出したあとは、もとの図をうすくする
  for (const V of 'BCA') {
    if (V === 'A' && rt) continue; const d = DONE[V], [i, j] = M.PAIR[V], on = V === 'B' ? prog(st, 2) : prog(st, d, 0, .2), u = prog(st, d, .28, 1), dash = V === 'A' && obt, o = { fill: COL[V], color: COL[V], w: 2.4, dash }, pl = mess && V === 'A' ? 1 : pale;
    if (on) g.poly(M.part(r, V, i), { ...o, fop: FOP * on * pl, op: on * pl });
    if (u > 0 && u < 1) g.poly(M.part(r, V, j), { color: COL[V], w: 2.4, dash: true }).poly(M.move(r, V, u), { ...o, fop: .5, dash: false, w: 3 }); else if (u === 1) g.poly(M.part(r, V, j), { ...o, fop: FOP * pl, op: pl });
  }
  for (const k of 'abc') g.poly(M.square(r, k), { color: C.ink, w: 3 });
  // いま使う直角三角形
  const use = { 2: [['B', 'c']], 3: [['B', 'a']], 4: [['C', 'b'], ['C', 'a']], 5: rt ? [] : [['A', 'c'], ['A', 'b']] }[n] || [], P = k => r[M.FOOT[k]], opp = k => r[k.toUpperCase()];
  if (use.length && !mess) for (const [V, k] of use) g.poly([r[V], P(k), opp(k)], { fill: '#fde047', fop: .3, color: 'none' });
  g.poly([r.A, r.B, r.C], { color: C.ink, w: 5 });
  // 垂線：頂点から向かいの辺へ、そのまま正方形の外側の辺まで
  if (cut) for (const k of 'abc') { const v = opp(k), p = P(k), m = M.out(r, k), e = [p[0] + m[0], p[1] + m[1]], hot = use.some(q => q[1] === k); if (rt && k !== 'a') continue;
    g.seg(v, mid(v, e, cut), { color: hot || n === 1 ? '#92400e' : GR, w: hot || n === 1 ? 2.8 : 1.6, dash: true });
    if (cut === 1) { g.angle(p, v, r[M.ENDS[k][0]], { right: true, color: hot || n === 1 ? '#92400e' : GR, r: 17, w: 1.8 }); if (obt && k !== 'a') g.seg(r.A, p, { color: GR, w: 1.8, dash: true }); } }
  const G = [(r.A[0] + r.B[0] + r.C[0]) / 3, (r.A[1] + r.B[1] + r.C[1]) / 3], name = (V, col) => { const p = r[V], q = [p[0] - G[0], p[1] - G[1]], L = Math.hypot(...q), d = f * (V === 'A' ? 1.15 : 1.05); g.text(...p, V, { fixed: true, anchor: 'm', dx: q[0] / L * d, dy: -q[1] / L * d, bold: true, color: col, size: 1.1 }); };
  // 正方形の名前は外側
  if (still || n !== 6) for (const k of 'abc') { const q = M.square(r, k); g.side(q[2], q[3], `${k}^{2}`, { from: ctr(q), bold: true, size: 1.25, gap: 4 }); }
  for (const V of 'ABC') name(V, st >= (V === 'B' ? 2 : DONE[V]) || V === 'A' ? COL[V] : C.ink);
  if (n < 2 || mess) g.angle(r.A, r.B, r.C, { color: C.max, r: 24, w: 3, right: rt });
  g.pt(...r.B, { r: 4.5 }).pt(...r.C, { r: 4.5 }).pt(...r.A, { r: 8, color: C.max });
  if (!still) return;
  // 長さ：辺の上の太線（正方形の側に文字）と、長方形のもう1辺
  for (const [V, k] of use) {
    const p = P(k), q = M.part(r, V, k), col = COL[V], h = hyp(V, k); g.seg(r[V], p, { color: col, w: 7 }); if (mess) continue;
    g.side(r[V], p, cosOf(s, V, h), { from: opp(k), color: col, bold: true, gap: 6 }); if (V !== 'A') g.side(q[0], q[3], k, { from: ctr(q), color: C.ink, bold: true, gap: 10, at: .6 });
  }
  if (use.length) { const V = use[0][0], [x, y] = [...'ABC'].filter(v => v !== V); g.angle(r[V], r[x], r[y], { color: COL[V], r: 28, w: 3.4 }); }
  for (const [V, k] of use) { const p = P(k), m = M.out(r, k), L = Math.hypot(...m), e = [p[0] - r[V][0], p[1] - r[V][1]], l = Math.hypot(...e) || 1; g.text(...p, M.FOOT[k], { fixed: true, anchor: 'm', dx: (e[0] / l * .75 - m[0] / L * .85) * f, dy: -(e[1] / l * .75 - m[1] / L * .85) * f, color: '#92400e', bold: true, size: .95 }); }
  // 面積
  if (n > 1 && n < 6) for (const V of 'BCA') for (const [i, k] of M.PAIR[V].entries()) { if (V === 'A' && rt || n < (V === 'B' && !i ? 2 : DONE[V])) continue; const q = M.part(r, V, k), w = Math.max(Math.abs(q[2][0] - q[0][0]), Math.abs(q[3][0] - q[1][0])) * g.kx, z = 4.9 * f; if (mess && V !== 'A') continue; g.text(...mid(ctr(q), mid(q[2], q[3]), k === 'a' ? .25 : mess ? .7 : n === DONE[V] || n === 2 ? .45 : 0), (V === 'A' && obt ? '-' : '') + AREA[V], { fixed: true, anchor: 'm', color: C.ink, bold: true, dx: mess ? (k === 'c' ? -1.6 : 1.6) * f : 0, size: MA.clamp(w / z, .72, 1) }); }
}

/* 図から取り出した図形で、式を組み立てる。大きさは上の図と同じ */
const land = g => g.w > g.h * .95, lab = (g, q, t, need, out) => { const ys = q.map(p => g.Y(p[1])), h = Math.max(...ys) - Math.min(...ys), thin = h < g.fs * 1.05, W = Math.max(Math.abs(q[2][0] - q[0][0]) * g.kx, 1), z = t.replace(/ /g, '').length * g.fs * .62; if (thin ? out : W > z * .8 || need) g.text(...mid(q[0], q[2]), t, { fixed: true, anchor: 'm', dy: thin ? out * (h / 2 + g.fs * .7) : 0, bold: true, size: W > z ? 1 : .86 }); };
function build(g, s) {
  const r = T(s), st = s.st, n = Math.ceil(st - 1e-6); if (st <= 5) return;
  const O = M.stage(r, land(g), 1).O, W = M.work(r), at = p => [O[0] + p[0], O[1] + p[1]], obt = r.kind === 'obtuse', rt = r.kind === 'right', f = g.fs, u = prog(st, 6, .4, 1), blue = prog(st, 7, 0, .5), green = prog(st, 7, .5, 1), v = prog(st, 8), still = st === n;
  const sign = (p, t) => g.text(...at(p), t, { fixed: true, anchor: 'm', bold: true, size: 1.7 }), name = (p, t) => g.text(...at(p), t, { fixed: true, anchor: 'm', bold: true, size: 1.25, dy: f * .85 });
  // 上の段：c² ＋ b²（中身が出ていったあとは破線の枠だけ残る）
  const red = k => { const V = k === 'c' ? 'B' : 'C', q = M.fly(r, V, M.part(r, 'A', k), u, O); if (!v || obt) return q; const x = Math.min(...q.map(p => p[0])), y = Math.min(...q.map(p => p[1])), z = at(W.red[k]); return q.map(p => [p[0] + (z[0] - x) * v, p[1] + (z[1] - y) * v]); };
  if (u > 0) for (const [k, V, go] of [['c', 'B', blue], ['b', 'C', green]]) {
    const gone = go > 0, o = { w: 3, color: gone ? GR : C.ink, dash: gone }; g.poly(M.fly(r, V, M.square(r, k), u, O), { fill: '#fff', fop: 1, color: 'none' });
    if (obt && gone) g.poly(red(k), { fill: COL.A, fop: .1, color: COL.A, w: 2.6, dash: true }); // 出ていったあとも、赤を足した形の枠を残す（c²＋赤＋b²＋赤＝a² と読める）
    if (!rt && !(obt && gone)) { const q = red(k); g.poly(q, { fill: '#fff', fop: 1, color: 'none' }).poly(q, { fill: COL.A, fop: FOP + .08, color: COL.A, w: 2.6 }); }
    if (!gone) g.poly(M.fly(r, V, obt ? M.square(r, k) : M.part(r, V, k), u, O), { fill: COL[V], fop: FOP + .08, color: COL[V], w: 2.6 });
    g.poly(M.fly(r, V, M.square(r, k), u, O), o);
  }
  if (n >= 7) g.rect(...at([W.B2[0], W.B2[1] - r.a]), r.a, r.a, { fill: '#fff', fop: 1, color: C.ink, w: 3 });
  // 青と緑を a² の枠へ
  for (const [V, go] of [['B', blue], ['C', green]]) if (go > 0) { const q = M.fit(r, V, go, O); g.poly(q.all, { fill: '#fff', fop: go < 1 ? .7 : 1, color: 'none' }).poly(q.all, { fill: COL[V], fop: FOP + .08, color: COL[V], w: 2.8 }); if (q.red) g.poly(q.red, { fill: '#fff', fop: 1, color: 'none' }).poly(q.red, { fill: COL.A, fop: FOP + .08, color: COL.A, w: 2.4 }); }
  if (n >= 7) g.rect(...at([W.B2[0], W.B2[1] - r.a]), r.a, r.a, { color: C.ink, w: 3.4 });
  if (u === 1) { sign(W.plus, '+'); name([W.B[0] - r.c / 2, W.B[1]], 'c^{2}'); name([W.C[0] + r.b / 2, W.C[1]], 'b^{2}'); }
  if (n >= 7) name([W.B2[0] + r.a / 2, W.B2[1] - r.a], 'a^{2}'); if (green === 1 && (n > 7 || rt || obt)) sign(W.eq, '='); if (v === 1 && !rt && !obt) sign(W.plus2, '+');
  if (!still) return; const nm = (obt ? '-' : '') + AREA.A;
  if (!rt) for (const [k, V] of [['c', 'B'], ['b', 'C']]) { lab(g, red(k), nm, n === 8, n === 8 && !obt && k === 'b' ? 1 : -1); if (obt && n > 6) lab(g, M.fit(r, V, 1, O).red, nm); }
  if (!obt) for (const V of 'BC') lab(g, n > 6 ? M.fit(r, V, 1, O).all : M.fly(r, V, M.part(r, V, M.PAIR[V][0]), 1, O), AREA[V]);
}
const STEPS = s => { const k = T(s).kind, o = k === 'obtuse', m = v => `\\mathrm{${v}}`;
  return ['$b^2+c^2$ と $a^2$ は、どれだけちがうか。3辺の上の正方形の面積で比べる。',
    k === 'right' ? '$\\mathrm{A}$ から $\\mathrm{BC}$ に垂線を引き、正方形の中まで延ばす。$\\mathrm{B},\\ \\mathrm{C}$ からの垂線は、辺 $\\mathrm{BA},\\ \\mathrm{CA}$ と重なる。' : `各頂点から向かいの辺${o ? '（の延長）' : ''}に垂線を引き、正方形${o ? 'の外側' : 'の中'}まで延ばす。${o ? '長方形ができる。' : 'どの正方形も2つの長方形に分かれる。'}`,
    `直角三角形 $${m('BC')}${m('F')}$ で $${m('BF')}=a\\cos B$。青い長方形の面積は $c\\times a\\cos B$`.replace("\\mathrm{BC}\\mathrm{F}", '\\mathrm{BCF}'),
    '直角三角形 $\\mathrm{ABD}$ で $\\mathrm{BD}=c\\cos B$。下の長方形は $a\\times c\\cos B$ で、同じ面積。ずらして回すと、ぴったり重なる。',
    '$\\mathrm{C}$ の両どなりも同じ。$\\mathrm{CE}=a\\cos C$、$\\mathrm{CD}=b\\cos C$ で、緑はどちらも $ab\\cos C$',
    k === 'right' ? '$\\mathrm{A}$ の両どなりは $bc\\cos A=0$。長方形はできない。' : o ? '$\\mathrm{A}$ の両どなり。$\\mathrm{AF}=-b\\cos A$、$\\mathrm{AE}=-c\\cos A$ で、赤はどちらも $-bc\\cos A$' : '$\\mathrm{A}$ の両どなりも同じ。$\\mathrm{AF}=b\\cos A$、$\\mathrm{AE}=c\\cos A$ で、赤はどちらも $bc\\cos A$',
    k === 'right' ? '$c^2$ と $b^2$ を、図から取り出す。' : o ? '$c^2$ と $b^2$ を、赤い長方形をつけたまま図から取り出す。' : '$c^2$ と $b^2$ を、分けた長方形ごと図から取り出す。',
    k === 'right' ? '青と緑を、面積を変えずに $a^2$ の枠へ移す。ぴったりはまる。' : o ? '青と赤、緑と赤を、面積を変えずに $a^2$ の枠へ移す。ぴったりはまる。' : '青と緑を、面積を変えずに $a^2$ の枠へ移す。ぴったりはまる。',
    k === 'right' ? '何も残らない。だから $b^2+c^2=a^2$（三平方の定理）' : o ? '$a^2$ は $b^2+c^2$ と赤2つ分。<br>$a^2=b^2+c^2+2(-bc\\cos A)=b^2+c^2-2bc\\cos A$' : '赤が2つ残った。$b^2+c^2=a^2+2bc\\cos A$ <br>よって $a^2=b^2+c^2-2bc\\cos A$'];
};
const val = v => Number.isInteger(MA.round(v, 9)) ? `$${num(v)}$` : `約 $${num(v)}$`;
MA.define({
  id: 'm1-cosine-rule', subject: '1', unit: '図形と計量',
  title: '余弦定理と三平方の定理',
  lead: '3辺の上の正方形を垂線で分けると、同じ頂点の両どなりの長方形は面積が等しい。$a^2$ と $b^2+c^2$ の差は、面積 $bc\\cos A$ の長方形ちょうど2つ分。',
  problem: '$\\mathrm{BC}=a,\\ \\mathrm{CA}=b,\\ \\mathrm{AB}=c$ の $\\triangle\\mathrm{ABC}$ で、$a^2$ を $b,\\ c,\\ A$ で表せ。',
  vary: '角 $A$ を $55^\\circ$ から $125^\\circ$ まで（$b=5,\\ c=6$ のまま）',
  params: [
    { key: 'st', type: 'step', init: 0, ms: n => n === 7 ? 6000 : n > 2 && n < 6 ? 3400 : 2400, steps: STEPS },
    { key: 't', label: '$A$', name: '角A', min: 55, max: 125, step: 5, init: 60, marks: [[60, '60°'], [90, '90°'], [120, '120°']], show: v => `${v}^\\circ` }
  ],
  plots: [
    { ratio: 1.3, view: (s, w, h) => { const v = M.stage(T(s), w > h * .95, prog(s.st, 6, 0, .4)); return { x: v.x, y: v.y, equal: true, pad: [28, 30, 30, 30] }; }, draw: (g, s) => { draw(g, s); build(g, s); }, handles: s => { const p = T(s).A; return [{ x: p[0], y: p[1], name: 'A', move: (x, y) => ({ t: M.angleOf(y) }) }]; } }
  ],
  table: (s, on) => { const r = T(s); if (s.st < 8) return null; return {
    rows: [['$b^2+c^2$', `$${r.b ** 2}+${r.c ** 2}=${r.S}$`], ['$a^2$', val(r.a2)],
      ['', { calc: 'diff', label: '$(b^2+c^2)-a^2$', value: val(r.S - r.a2) }], ['', { calc: 'rect', label: '$2bc\\cos A$', value: val(r.d) }]],
    note: on('diff') && on('rect') ? '$b^2+c^2-a^2=2bc\\cos A$' : '' }; },
  cases: s => { const k = T(s).kind; return s.st < 8 ? { groups: [] } : [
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
  thumb: { t: 60, st: 5 }
});
})();
