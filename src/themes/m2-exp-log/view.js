(() => {
const { C, num, prog } = MA, M = MA.math['m2-exp-log'];
const mir = s => s.view === 'mirror', ineq = s => !mir(s), K = s => M.kind(s.a), N1 = s => Math.ceil((s.st || 0) - 1e-6);
const dg = v => Math.abs(v) < .1 ? 3 : 2, n2 = v => num(v, dg(v));
const X0 = -3.4, X1 = 6.6, TOPQ = 5.2, KK = 2;    // スマホの正方形の枠でも必ず見える範囲／点Pの高さの上限／不等式の右辺の真数
/** 点 p から向き d の側に、間を同じだけあけて文字を置く。w は文字の幅（文字の大きさの何倍か） */
const lab = (g, p, d, t, w, gap, o = {}) => { const L = Math.hypot(...d) || 1, n = [d[0] / L, d[1] / L], f = g.fs * (o.size || 1), k = gap * g.u + Math.abs(n[0]) * w * f / 2 + Math.abs(n[1]) * f * .42;
  g.text(g.ux(g.X(p[0]) + n[0] * k), g.uy(g.Y(p[1]) - n[1] * k), t, { fixed: true, anchor: 'm', bold: true, ...o }); };

function drawMirror(g, s) {
  const { a, p, st } = s, c = K(s), n = N1(s), { v, P, Q } = M.pair(a, p), u2 = prog(st, 2, .1, 1), u4 = prog(st, 4, .1, 1);
  g.axes({ xticks: false, yticks: false, origin: false }).text(0, 0, 'O', { fixed: true, anchor: 'm', dx: -g.fs * 1.1, dy: g.fs * .62, color: '#334155' });
  g.line([0, 0], [1, 1], { color: C.gray, w: 2, dash: true });
  g.fn(x => M.exp(a, x), { color: C.main, w: 5 });
  // 段階4：グラフ全体を折り返す
  if (n >= 4) g.param(t => M.fold([t, M.exp(a, t)], u4), { from: g.y0, to: a > 1 ? Math.min(g.y1, M.log(a, 60) ?? g.y1) : g.y1, color: C.min, w: 5, n: 400 });
  const o1 = { size: .9, bold: false }; g.pt(0, 1, { color: C.main, r: 4 }); if (n < 1 || n > 3 || Math.min(Math.abs(v - 1), n > 1 ? Math.abs(p - 1) : 9) * g.ky > g.fs) lab(g, [0, 1], [-1, c ? .8 : -.8], '1', .5, 5, { ...o1, color: C.main });
  if (u4 === 1) { g.pt(1, 0, { color: C.min, r: 4 }); lab(g, [1, 0], [c ? .8 : -.8, -1], '1', .5, 5, { ...o1, color: C.min }); }
  // 同じ長さどうしを同じ色で：p は黄土色、q は橙。長方形ごと折り返す
  const L = { color: C.gold, w: 4 }, H = { color: C.max, w: 4 }, box = u => { const f = q => M.fold(q, u); g.poly([[0, 0], [p, 0], P, [0, v]].map(f), { fill: C.gold, fop: .13, color: 'none' }).seg(f([0, v]), f(P), L).seg(f([p, 0]), f(P), H); };
  if (n >= 1) g.poly([[0, 0], [p, 0], P, [0, v]], { fill: C.gold, fop: .13 * prog(st, 1), color: 'none' }).seg([0, v], P, { ...L, op: prog(st, 1) }).seg([p, 0], P, { ...H, op: prog(st, 1) });
  if (n >= 2) { box(u2); g.seg(P, M.fold(P, u2), { color: C.accent, w: 2.4, dash: true }); }
  // 軸の上の p, q。長方形と反対の側に置く
  const gold = { color: C.gold, bold: true, fixed: true, anchor: 'm' }, red = { ...gold, color: C.max }, f = g.fs, neg = p < 0, room = Math.abs(v - p) * g.kx > f * 1.2 && (!neg || v * g.kx > f * 1.8);
  if (n >= 1 && st === n && n < 4) { if (Math.abs(p) * g.kx > f * .9) g.text(p, 0, 'p', { ...gold, dy: f * .85 }); g.text(0, v, 'q', { ...red, dx: (neg ? 1 : -1) * f * .7 });
    if (n >= 2 && room) { g.text(v, 0, 'q', { ...red, dy: (neg ? -1 : 1) * f * .85 }); if (Math.abs(p) * g.kx > f * .9) g.text(0, p, 'p', { ...gold, dx: -f * .7 }); } }
  // 名前。a≧1 は直線 y=x から離れる向き、a<1 は2つのグラフの上側。近いときは縦と横に開く
  const up = v >= p, D = Math.abs(v - p), z = Math.max(0, 1 - D / 2.4), hi = 62 + 21 * z, lo = 16 - 9 * z, rad = t => [Math.cos(t * Math.PI / 180), Math.sin(t * Math.PI / 180)];
  const dP = c ? (up ? [-.8, .6] : [.9, -.45]) : rad(up ? hi : lo), dQ = c ? (up ? [.9, -.45] : [-.8, .6]) : rad(up ? lo : hi);
  for (const [q, d, t, w, col] of [[P, dP, n ? 'P(p, q)' : 'P', n ? 3.3 : .7, C.main], ...(u2 === 1 ? [[Q, dQ, 'Q(q, p)', 3.3, C.min]] : [])]) { g.pt(...q, { color: col, r: 9 }); lab(g, q, d, t, w, 12, { color: col }); }
  if (n === 2 && u2 < 1) g.pt(...M.fold(P, u2), { color: C.min, r: 9 });
  // グラフの名前（点の名前が来ない側・端に置く）
  const nE = (q, d) => lab(g, q, d, c === 1 ? 'y=1' : 'y=a^{x}', 2.4, 9, { color: C.main }), nL = (q, d) => { if (u4 === 1) lab(g, q, d, c === 1 ? 'x=1' : 'y=log_{a} x', c === 1 ? 2.1 : 3.9, 9, { color: C.min }); };
  if (c === 1) { nE([5.4, 1], [0, 1]); nL([1, -2.6], [1, 0]); }
  else if (c === 2 && a < 1.35) { const e = M.exp(a, 4.9); nE([4.9, e], [.5, -1]); nL([e, 4.9], a > 1.15 ? [-1, .3] : [1, 0]); }
  else if (c === 2) { nE([M.log(a, 6.1), 6.1], [1, -.15]); nL(a < 1.65 ? [5.7, M.log(a, 5.7)] : [6.1, M.log(a, 6.1)], a < 1.65 ? [.5, -1] : [0, 1]); }
  else { nE([5.5, M.exp(a, 5.5)], [0, 1]); const x = M.exp(a, -2.6); if (a > .65) nL([x, -2.6], [1, .3]); else { const e = Math.min(5, x); nL([e, M.log(a, e)], [-.35, -1]); } }
  g.text(-2.75, -2.75, 'y=x', { fixed: true, anchor: 'l', dx: 8 * g.u, dy: g.fs * .3, color: C.gray });
}

function drawIneq(g, s) {
  const { a, x, st } = s, n = N1(s), k = KK, c = K(s), h = M.log(a, k), y = M.log(a, x), S = M.solve(a, k), cmp = M.compare(a, x, k), yes = cmp === 1;
  g.vband(g.x0, 0, { fill: '#94a3b8', fop: .22 }).axes({ xticks: false, yticks: false });
  g.text(g.x0 + .1, h > 0 ? -3.9 : 3.9, 'x≦0', { fixed: true, anchor: 'l', color: '#475569', size: .85 });
  if (c === 1) {
    const at = (y, t, col) => g.text(1, y, t, { fixed: true, anchor: 'l', dx: 10 * g.u, color: col, bold: true });
    g.vline(1, { color: C.min, w: 4, dash: true }); at(3, '1 は何乗しても 1', C.min); at(-2.4, '底が 1 の対数は決められない', C.accent); return;
  }
  const seen = Math.abs(h) < g.y1 - .1;
  if (seen) g.hline(h, { color: C.min, w: 2.4, dash: true });
  // 段階1：高さが 1 上がるごとに、横の長さが a 倍になる
  if (n === 1) { const R = M.rungs(a, 6.4, c === 2 ? -2 : -3, c === 2 ? 3 : 2), N = R.length; R.forEach(([m, v], i) => { const u = MA.clamp(prog(st, 1) * (N + 1) - i, 0, 1); if (!u) return; g.seg([0, m], [v * u, m], { color: C.gold, w: 6 }); if (u === 1) { g.pt(v, m, { color: C.gold, r: 6 }); g.text(v, m, m === 0 ? '1' : m === 1 ? 'a' : `a^{${m}}`, { fixed: true, anchor: 'l', dx: 11 * g.u, dy: (c === 2 ? 1 : -1) * g.fs * .55, color: C.gold, bold: true }); } }); }
  g.param(t => [M.exp(a, t), t], { from: g.y0, to: g.y1, color: n ? '#7f96bd' : C.main, w: n ? 3 : 4.5, n: 400 });
  // 解の部分のグラフと、x軸上の範囲。y=log_a k より高い側
  if (n >= 3) { const op = prog(st, 3); if (h < g.y1) g.param(t => [M.exp(a, t), t], { from: Math.max(h, g.y0), to: g.y1, color: C.max, w: 6, n: 400, op });
    g.seg([S.lo, 0], [S.hi ?? g.x1, 0], { color: C.gold, w: 9, op: .75 * op }).pt(S.lo, 0, { color: C.gold, r: 7, open: true }); if (S.hi) g.pt(S.hi, 0, { color: C.gold, r: 7, open: true }); }
  if (seen) { g.seg([k, 0], [k, h], { color: C.min, w: 2.4, dash: true }); g.text(0, h, `log_{a} ${k}`, { fixed: true, anchor: 'r', dx: -7 * g.u, dy: (h > 0 ? -1 : 1) * g.fs * .75, color: C.min, bold: true }); }
  if (n !== 1) lab(g, [k, 0], [0, h > 0 ? -1 : 1], String(k), .5, 10, { color: C.min });
  if (n === 1) { if (seen) g.pt(k, h, { color: C.min, r: 6 }); } else if (seen) g.pt(k, h, { color: C.min, r: 8 }); else g.text(7.4, (h > 0 ? 1 : -1) * 3.7, `高さ log_{a} ${k} は枠の${h > 0 ? '上' : '下'}`, { fixed: true, anchor: 'r', color: C.min, bold: true, size: .85 });
  if (n >= 2) { const col = yes ? C.max : C.gray;
    if (y === null) { g.pt(x, 0, { color: C.accent, r: 8, open: true }); lab(g, [x, 0], [0, h > 0 ? -1 : 1], '値なし', 3, h > 0 && x > -.8 ? 32 : 12, { color: C.accent }); }
    else if (cmp) {
      g.seg([x, 0], [x, MA.clamp(y, g.y0, g.y1)], { color: col, w: 2, dash: true }).pt(x, 0, { color: col, r: 5 });
      if (Math.abs(y) < g.y1) { if (seen) g.arrow([x, h], [x, y], { color: col, w: 4 }); g.pt(x, y, { color: col, r: 9 }); if (seen) lab(g, [x, y], c === 2 ? (yes ? [0, 1] : [1, -.6]) : yes ? [1, .6] : [0, -1], yes ? '高い' : '低い', 2, 12, { color: col }); }
    } }
  // グラフの名前は、y 軸に近い側の端（調べる x が来ない所）
  const ty = c === 2 ? -3.75 : 3.35; g.text(M.exp(a, ty), ty, 'y=log_{a} x', { fixed: true, anchor: 'l', dx: 11 * g.u, dy: n === 1 ? (c === 2 ? 0 : -g.fs * .5) : 0, color: '#4b638f', bold: true });
}

const STEPS = s => { const c = K(s);
  if (mir(s)) return ['$y=a^x$ のグラフ上の点 $\\mathrm{P}$ を、直線 $y=x$ で折り返す。行き先 $\\mathrm{Q}$ は、何のグラフの上にあるか。',
    c === 1 ? '$\\mathrm{P}(p,\\ q)$ とおく。$a=1$ では $1^p=1$ なので、いつも $q=1$' : '$\\mathrm{P}(p,\\ q)$ とおく。$\\mathrm{P}$ は $y=a^x$ の上にあるので、$q=a^p$',
    '直線 $y=x$ で折り返すと、$x$ 軸と $y$ 軸が入れかわる。だから座標も入れかわって $\\mathrm{Q}(q,\\ p)$',
    c === 1 ? '$q=1$ から $p$ は1つに決まらない。だから、底が $1$ の対数は考えない。$\\mathrm{Q}$ は直線 $x=1$ の上。' : '$q=a^p$ は $p=\\log_a q$ と同じこと。$\\mathrm{Q}$ の $y$ 座標 $p$ は $\\log_a q$ だから、$\\mathrm{Q}$ は $y=\\log_a x$ の上。',
    c === 1 ? '直線 $y=1$ 全体を折り返すと、直線 $x=1$ になる。' : '$y=a^x$ のどの点も同じように移る。グラフ全体を折り返すと、$y=\\log_a x$ のグラフになる。'];
  if (c === 1) return Array(4).fill('$1$ は何乗しても $1$。底が $1$ の対数はないので、問題では $a=1$ を除いている。');
  const up = c === 2; return ['$\\log_a x$ は「$a$ を何乗すると $x$ になるか」で、グラフの高さ。$x=2$ の点より高い所は、右と左のどちら側か。',
    up ? '高さが $1$ 上がるごとに、$x$ は $a$ 倍。$a>1$ なので $x$ は大きくなる。だからグラフは右上がり。' : '高さが $1$ 上がるごとに、$x$ は $a$ 倍。$0<a<1$ なので $x$ は小さくなる。だからグラフは右下がり。',
    up ? '右上がりなので、$x$ が $2$ より右なら高く、左なら低い。大小は、真数と対数で同じ。' : '右下がりなので、$x$ が $2$ より右なら低く、左なら高い。大小は、真数と対数で逆。',
    up ? '高いのは $2$ より右。真数条件 $x>0$ も満たすので、解は $x>2$' : '高いのは $2$ より左。真数条件 $x>0$ と合わせて、解は $0<x<2$'];
};
const Lg = (a, x) => `\\log_{${num(a)}}${x}`, sg = m => m > 0 ? '>' : m < 0 ? '<' : '=';
MA.define({
  id: 'm2-exp-log', subject: '2', unit: '指数関数・対数関数',
  title: '指数関数と対数関数',
  lead: '$q=a^p$ と $p=\\log_a q$ は同じこと。座標を入れかえると対数のグラフになる。底が $1$ より小さいと、対数の大小は逆になる。',
  problem: s => mir(s) ? '$a$ は正の定数とする。$y=a^x$ のグラフ上の点 $\\mathrm{P}$ と直線 $y=x$ に関して対称な点 $\\mathrm{Q}$ は、どんなグラフの上を動くか。' : '$a$ は $1$ でない正の定数とする。不等式 $\\log_a x>\\log_a 2$ を解け。',
  vary: s => mir(s) ? '底 $a$（$0.2$ から $4$ まで）と、$p$（点 $\\mathrm{P}$ の $x$ 座標）' : N1(s) > 1 ? '底 $a$ と、$x$（不等式が成り立つか調べる値）' : '底 $a$（$0.2$ から $4$ まで）',
  params: [
    { key: 'view', type: 'choice', pick: true, label: '内容', init: 'mirror', options: [['mirror', 'グラフの対称'], ['ineq', '対数の不等式']], onset: () => ({ st: 0 }) },
    { key: 'a', label: '$a$', name: '底 a', min: .2, max: 4, step: .1, init: 2, marks: [[.5, '0.5'], 1, 2, 3] },
    { key: 'p', label: '$p$', name: 'p', min: -2, max: 3, step: .25, init: 2, marks: [-1, 0, 1, 2], when: mir },
    { key: 'x', label: '$x$', name: 'x', min: -1, max: 7, step: .25, init: 5, marks: [0, 1, 2, 5], when: s => ineq(s) && N1(s) > 1 },
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS }
  ],
  normalize: s => ({ p: M.fit(s.a, s.p, TOPQ) }), // P と Q がいつも図の中に入るように
  plots: [
    { ratio: 1, when: mir, view: { x: [X0, X1], y: [X0, X1], equal: true }, draw: drawMirror,
      handles: s => { const { P, Q } = M.pair(s.a, s.p), r = v => MA.clamp(Math.round(v * 4) / 4, -2, 3); return [{ x: P[0], y: P[1], name: '点Pを動かす', move: x => ({ p: r(x) }) }, ...(s.st < 2 ? [] : [{ x: Q[0], y: Q[1], name: '点Qを動かす', move: (x, y) => ({ p: r(y) }) }])]; } },
    { ratio: .9, when: ineq, view: { x: [-1.5, 7.6], y: [-4.3, 4.3] }, draw: drawIneq,
      handles: s => N1(s) < 2 || K(s) === 1 ? [] : [{ x: s.x, y: MA.clamp(M.log(s.a, s.x) ?? 0, -4.2, 4.2), name: '調べるxを動かす', move: x => ({ x: MA.clamp(Math.round(x * 4) / 4, -1, 7) }) }] }
  ],
  // グラフの対称：指数で出した q から、対数で p に戻る　不等式：真数の大小と対数の大小をくらべる
  table: (s, on) => {
    const a = num(s.a), c = K(s);
    if (mir(s)) { const { v } = M.pair(s.a, s.p), p = num(s.p), ok = Math.abs(MA.round(v, dg(v)) - v) < 1e-9, q = n2(v);
      return { rows: [[`$p=${p}$`, { calc: 'e', label: `$q=${a}^{${p}}$`, value: `$${q}$` }], [`$q${ok ? '=' : '\\fallingdotseq '}${q}$`, c === 1 ? '$1^p=1$ から $p$ は決まらない' : { calc: 'l', label: `$\\log_{${a}}q$`, value: `$${p}$` }]].map(([x, y], i) => [i && !on('e') ? '$q$' : x, y]),
        note: c !== 1 && on('e') && on('l') ? 'もとの $p$ に戻る：$q=a^p$ と $p=\\log_a q$ は同じこと。' : '' }; }
    if (N1(s) < 2) return null;
    const x = num(s.x), m = M.compare(s.a, s.x, KK); if (m === null) return { rows: [[`$x=${x}$`, c === 1 ? '底が $1$ の対数はない' : '真数が正でない。値なし']] };
    const V = t => n2(M.log(s.a, t));
    return { rows: [[`$x=${x}$`, { calc: 'x', label: `$${Lg(s.a, x)}$`, value: `$${V(s.x)}$` }], [`$${KK}$`, { calc: 'k', label: `$${Lg(s.a, KK)}$`, value: `$${V(KK)}$` }]],
      note: on('x') && on('k') ? (m ? `$${x}${sg(s.x - KK)}${KK}$ で $${Lg(s.a, x)}${sg(m)}${Lg(s.a, KK)}$。大小は<b>${c === 2 ? '同じ' : '逆'}</b>。` : '等しい。') : '' };
  },
  cases: s => { if (N1(s) < (mir(s) ? 4 : 3)) return { groups: [] }; const c = K(s), T = mir(s) ? ['$y=\\log_a x$（減少）', '直線 $x=1$（対数の底になれない）', '$y=\\log_a x$（増加）'] : ['大小が<b>逆</b>：$0<x<2$', '対数を考えられない', '大小が<b>同じ</b>：$x>2$'];
    return ['0<a<1', 'a=1', 'a>1'].map((w, i) => ({ when: `$${w}$`, then: T[i], on: c === i })); },
  points: [
    '$q=a^p$ と $p=\\log_a q$ は同じこと。2つのグラフは直線 $y=x$ に関して<b>対称</b>。',
    '$a>1$：$\\log_a x>\\log_a k$ ⇔ $x>k$',
    '$0<a<1$：<b>不等号の向きが変わり</b>、$0<x<k$',
    '先に<b>真数条件</b>（真数 $>0$）を書く。底は $1$ でない正の数。'
  ],
  exercises: [
    { level: '基本', q: '次の3つの数を小さい順に並べよ。<br>(1) $\\log_3 5,\\ \\log_3 7,\\ 2$　(2) $\\log_{\\frac13}5,\\ \\log_{\\frac13}7,\\ -2$', hint: '$2$ や $-2$ も、同じ底の対数に直す。',
      a: '(1) $2=\\log_3 9$。底 $3$ は $1$ より大きいので、真数の順のまま $\\log_3 5<\\log_3 7<2$。<br>(2) $-2=\\log_{\\frac13}9$。底 $\\dfrac13$ は $1$ より小さいので、真数の順と逆になり $-2<\\log_{\\frac13}7<\\log_{\\frac13}5$。' },
    { level: '標準', q: '方程式 $\\log_2(x-1)+\\log_2(x+5)=4$ を解け。', hint: '先に、2つの真数がどちらも正になる範囲を書く。',
      a: '真数条件は $x-1>0$ かつ $x+5>0$ から $x>1$。<br>$\\log_2(x-1)(x+5)=\\log_2 16$ より $x^2+4x-5=16$、$(x+7)(x-3)=0$ から $x=-7,\\ 3$。<br>$x>1$ に合うのは $x=3$（$x=-7$ では真数が負になる）。' },
    { level: '標準', q: '不等式 $\\log_{\\frac12}(2x-1)>\\log_{\\frac12}(x+4)$ を解け。', hint: '底は $1$ より小さい。真数条件も忘れずに。',
      a: '真数条件は $2x-1>0$ かつ $x+4>0$ から $x>\\dfrac12$。<br>底 $\\dfrac12$ は $1$ より小さいので $2x-1<x+4$、よって $x<5$。<br>合わせて $\\dfrac12<x<5$。' },
    { level: '標準', q: '$\\log_{10}2=0.3010$ として、$5^{40}$ が何けたの整数かを求めよ。', hint: '$5=\\dfrac{10}{2}$。$10^{n-1}\\leqq N<10^{n}$ なら $N$ は $n$ けた。',
      a: '$\\log_{10}5=1-\\log_{10}2=0.6990$。<br>$\\log_{10}5^{40}=40\\times0.6990=27.96$ なので $10^{27}<5^{40}<10^{28}$。<br>底 $10$ は $1$ より大きく、大小の向きは変わらない。よって <b>28けた</b>。' },
    { level: '発展', q: '$a>0,\\ a\\neq1$ とする。不等式 $2\\log_a(x-1)<\\log_a(7-x)$ を解け。', hint: '真数条件を先に求めてから、$a>1$ と $0<a<1$ に分ける。',
      a: '真数条件は $1<x<7$。このとき左辺は $\\log_a(x-1)^2$。<br>$a>1$ のとき $(x-1)^2<7-x$、$(x+2)(x-3)<0$ から $-2<x<3$。真数条件と合わせて $1<x<3$。<br>$0<a<1$ のとき $(x-1)^2>7-x$、$(x+2)(x-3)>0$ から $x<-2,\\ 3<x$。真数条件と合わせて $3<x<7$。' }
  ],
  thumb: { st: 4 }
});
})();
