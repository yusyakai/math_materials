(() => {
const { C, num } = MA, M = MA.math['m2-exp-log'];
const mir = s => s.view === 'mirror', ineq = s => !mir(s), K = s => M.kind(s.a);
const dg = v => Math.abs(v) < .1 ? 3 : 2, n2 = v => num(v, dg(v));
const X0 = -3.4, X1 = 6.6, TOPQ = 5.2, KK = 2;    // スマホの正方形の枠でも必ず見える範囲／点Pの高さの上限／不等式の右辺の真数
/** 点 p から向き d の側に、間を同じだけあけて文字を置く。w は文字の幅（文字の大きさの何倍か） */
const lab = (g, p, d, t, w, gap, o = {}) => { const L = Math.hypot(...d) || 1, n = [d[0] / L, d[1] / L], f = g.fs * (o.size || 1), k = gap * g.u + Math.abs(n[0]) * w * f / 2 + Math.abs(n[1]) * f * .42;
  g.text(g.ux(g.X(p[0]) + n[0] * k), g.uy(g.Y(p[1]) - n[1] * k), t, { fixed: true, anchor: 'm', bold: true, ...o }); };

function drawMirror(g, s) {
  const { a, p } = s, c = K(s), { v, P, Q } = M.pair(a, p);
  g.axes({ xticks: false, yticks: false, origin: false }).text(0, 0, 'O', { fixed: true, anchor: 'm', dx: -g.fs * 1.1, dy: g.fs * .62, color: '#334155' });
  g.line([0, 0], [1, 1], { color: C.gray, w: 2, dash: true });
  g.fn(x => M.exp(a, x), { color: C.main, w: 5 });
  if (c === 1) g.vline(1, { color: C.min, w: 4, dash: true });
  else g.param(t => [M.exp(a, t), t], { from: g.y0, to: g.y1, color: C.min, w: 5, n: 400 });
  const o1 = { size: .9, bold: false }; g.pt(0, 1, { color: C.main, r: 4 }).pt(1, 0, { color: C.min, r: 4 }); lab(g, [0, 1], [-1, c ? .8 : -.8], '1', .5, 5, { ...o1, color: C.main }); lab(g, [1, 0], [c ? .8 : -.8, -1], '1', .5, 5, { ...o1, color: C.min });
  // 同じ長さどうしを同じ色で：p は黄土色、q は橙
  const L = { color: C.gold, w: 4 }, H = { color: C.max, w: 4 };
  g.seg([0, v], P, L).seg([p, 0], P, H).seg([v, 0], Q, L).seg([0, p], Q, H).seg(P, Q, { color: C.accent, w: 2.4, dash: true });
  // 名前。a≧1 は直線 y=x から離れる向き、a<1 は2つのグラフの上側。近いときは縦と横に開く
  const up = v >= p, D = Math.abs(v - p), z = Math.max(0, 1 - D / 2.4), hi = 62 + 21 * z, lo = 16 - 9 * z, rad = t => [Math.cos(t * Math.PI / 180), Math.sin(t * Math.PI / 180)];
  const dP = c ? (up ? [-.8, .6] : [.9, -.45]) : rad(up ? hi : lo), dQ = c ? (up ? [.9, -.45] : [-.8, .6]) : rad(up ? lo : hi);
  for (const [q, d, t, col] of [[P, dP, 'P(p, q)', C.main], [Q, dQ, 'Q(q, p)', C.min]]) { g.pt(...q, { color: col, r: 9 }); lab(g, q, d, t, 3.3, 12, { color: col }); }
  // グラフの名前（点の名前が来ない側・端に置く）
  const nE = (q, d) => lab(g, q, d, c === 1 ? 'y=1' : 'y=a^{x}', 2.4, 9, { color: C.main }), nL = (q, d) => lab(g, q, d, c === 1 ? 'x=1' : 'y=log_{a} x', c === 1 ? 2.1 : 3.9, 9, { color: C.min });
  if (c === 1) { nE([5.4, 1], [0, 1]); nL([1, -2.6], [1, 0]); }
  else if (c === 2 && a < 1.35) { const e = M.exp(a, 4.9); nE([4.9, e], [.5, -1]); nL([e, 4.9], a > 1.15 ? [-1, .3] : [1, 0]); }
  else if (c === 2) { nE([M.log(a, 6.1), 6.1], [1, -.15]); nL(a < 1.65 ? [5.7, M.log(a, 5.7)] : [6.1, M.log(a, 6.1)], a < 1.65 ? [.5, -1] : [0, 1]); }
  else { nE([5.5, M.exp(a, 5.5)], [0, 1]); const x = M.exp(a, -2.6); if (a > .65) nL([x, -2.6], [1, .3]); else { const e = Math.min(5, x); nL([e, M.log(a, e)], [-.35, -1]); } }
  g.text(-2.75, -2.75, 'y=x', { fixed: true, anchor: 'l', dx: 8 * g.u, dy: g.fs * .3, color: C.gray });
}

function drawIneq(g, s) {
  const { a, x } = s, k = KK, c = K(s), h = M.log(a, k), y = M.log(a, x), S = M.solve(a, k), cmp = M.compare(a, x, k), yes = cmp === 1;
  g.vband(g.x0, 0, { fill: '#94a3b8', fop: .22 }).axes({ xticks: false, yticks: false });
  g.text(g.x0 + .1, h > 0 ? -3.9 : 3.9, 'x≦0', { fixed: true, anchor: 'l', color: '#475569', size: .85 });
  if (c === 1) {
    const at = (y, t, col) => g.text(1, y, t, { fixed: true, anchor: 'l', dx: 10 * g.u, color: col, bold: true });
    g.vline(1, { color: C.min, w: 4, dash: true }); at(3, '1 は何乗しても 1', C.min); at(-2.4, '底が 1 の対数は決められない', C.accent);
    g.pt(x, 0, { color: C.gray, r: 7, open: true }); return;
  }
  g.param(t => [M.exp(a, t), t], { from: g.y0, to: g.y1, color: '#7f96bd', w: 3, n: 400 });
  // 解の部分のグラフと、x軸上の範囲。y=log_a k より高い側
  if (h < g.y1) g.secret(g => g.param(t => [M.exp(a, t), t], { from: Math.max(h, g.y0), to: g.y1, color: C.max, w: 6, n: 400 }));
  g.secret(g => g.seg([S.lo, 0], [S.hi ?? g.x1, 0], { color: C.gold, w: 9, op: .75 }));
  const seen = Math.abs(h) < g.y1 - .1;
  if (seen) { g.hline(h, { color: C.min, w: 2.4, dash: true }).seg([k, 0], [k, h], { color: C.min, w: 2.4, dash: true }); g.text(0, h, `log_{a} ${k}`, { fixed: true, anchor: 'r', dx: -7 * g.u, dy: (h > 0 ? -1 : 1) * g.fs * .75, color: C.min, bold: true }); }
  g.secret(g => { g.pt(S.lo, 0, { color: C.gold, r: 7, open: true }); if (S.hi) g.pt(S.hi, 0, { color: C.gold, r: 7, open: true }); });
  lab(g, [k, 0], [0, h > 0 ? -1 : 1], String(k), .5, 10, { color: C.min });
  if (seen) g.pt(k, h, { color: C.min, r: 8 }); else g.text(7.4, (h > 0 ? 1 : -1) * 3.7, `高さ log_{a} ${k} は枠の${h > 0 ? '上' : '下'}`, { fixed: true, anchor: 'r', color: C.min, bold: true, size: .85 });
  const col = yes ? C.max : C.gray;
  if (y === null) { g.pt(x, 0, { color: C.accent, r: 8, open: true }); lab(g, [x, 0], [0, h > 0 ? -1 : 1], '値なし', 3, h > 0 && x > -.8 ? 32 : 12, { color: C.accent }); }
  else if (cmp) {
    g.seg([x, 0], [x, MA.clamp(y, g.y0, g.y1)], { color: col, w: 2, dash: true }).pt(x, 0, { color: col, r: 5 });
    if (Math.abs(y) < g.y1) { if (seen) g.arrow([x, h], [x, y], { color: col, w: 4 }); g.pt(x, y, { color: col, r: 9 }); if (seen) lab(g, [x, y], c === 2 ? (yes ? [0, 1] : [1, -.6]) : yes ? [1, .6] : [0, -1], yes ? '高い' : '低い', 2, 12, { color: col }); }
  }
  // グラフの名前は、y 軸に近い側の端（調べる x が来ない所）
  const ty = c === 2 ? -3.75 : 3.35; g.text(M.exp(a, ty), ty, 'y=log_{a} x', { fixed: true, anchor: 'l', dx: 11 * g.u, color: '#4b638f', bold: true });
}

const Lg = (a, x) => `\\log_{${num(a)}}${x}`, sg = m => m > 0 ? '>' : m < 0 ? '<' : '=';
MA.define({
  id: 'm2-exp-log', subject: '2', unit: '指数関数・対数関数',
  title: '指数関数と対数関数',
  lead: '底 $a$ を動かして $1$ を通りこすと、<b>2つのグラフと不等号の向き</b>に何が起こるかを見つけよう。',
  problem: s => mir(s) ? '$a$ は正の定数とする。$y=a^x$ のグラフ上の点 $\\mathrm{P}$ と直線 $y=x$ に関して対称な点 $\\mathrm{Q}$ は、どんなグラフの上を動くか。' : '$a$ は $1$ でない正の定数とする。不等式 $\\log_a x>\\log_a 2$ を解け。',
  vary: s => mir(s) ? '底 $a$（$0.2$ から $4$ まで）と、$p$（点 $\\mathrm{P}$ の $x$ 座標）' : '底 $a$ と、$x$（不等式が成り立つか調べる値）',
  params: [
    { key: 'view', type: 'choice', pick: true, label: '内容', init: 'mirror', options: [['mirror', 'グラフの対称'], ['ineq', '対数の不等式']] },
    { key: 'a', label: '$a$', name: '底 a', min: .2, max: 4, step: .1, init: 2, marks: [[.5, '0.5'], 1, 2, 3] },
    { key: 'p', label: '$p$', name: 'p', min: -2, max: 3, step: .25, init: 2, marks: [-1, 0, 1, 2], when: mir },
    { key: 'x', label: '$x$', name: 'x', min: -1, max: 7, step: .25, init: 5, marks: [0, 1, 2, 5], when: ineq }
  ],
  normalize: s => ({ p: M.fit(s.a, s.p, TOPQ) }), // P と Q がいつも図の中に入るように
  plots: [
    { ratio: 1, when: mir, view: { x: [X0, X1], y: [X0, X1], equal: true }, draw: drawMirror,
      handles: s => { const { P, Q } = M.pair(s.a, s.p), r = v => MA.clamp(Math.round(v * 4) / 4, -2, 3); return [{ x: P[0], y: P[1], name: '点Pを動かす', move: x => ({ p: r(x) }) }, { x: Q[0], y: Q[1], name: '点Qを動かす', move: (x, y) => ({ p: r(y) }) }]; } },
    { ratio: .9, when: ineq, view: { x: [-1.5, 7.6], y: [-4.3, 4.3] }, draw: drawIneq,
      handles: s => [{ x: s.x, y: MA.clamp(M.log(s.a, s.x) ?? 0, -4.2, 4.2), name: '調べるxを動かす', move: x => ({ x: MA.clamp(Math.round(x * 4) / 4, -1, 7) }) }] }
  ],
  // グラフの対称：指数で出した q から、対数で p に戻る　不等式：真数の大小と対数の大小をくらべる
  table: (s, on) => {
    const a = num(s.a), c = K(s);
    if (mir(s)) { const { v } = M.pair(s.a, s.p), p = num(s.p), ok = Math.abs(MA.round(v, dg(v)) - v) < 1e-9, q = n2(v);
      return { rows: [[`$p=${p}$`, { calc: 'e', label: `$q=${a}^{${p}}$`, value: `$${q}$` }], [`$q${ok ? '=' : '\\fallingdotseq '}${q}$`, c === 1 ? '$1^p=1$ から $p$ は決まらない' : { calc: 'l', label: `$\\log_{${a}}q$`, value: `$${p}$` }]].map(([x, y], i) => [i && !on('e') ? '$q$' : x, y]),
        note: c !== 1 && on('e') && on('l') ? 'もとの $p$ に戻る：$q=a^p$ と $p=\\log_a q$ は同じこと。' : '' }; }
    const x = num(s.x), m = M.compare(s.a, s.x, KK); if (m === null) return { rows: [[`$x=${x}$`, c === 1 ? '底が $1$ の対数はない' : '真数が正でない。値なし']] };
    const V = t => n2(M.log(s.a, t));
    return { rows: [[`$x=${x}$`, { calc: 'x', label: `$${Lg(s.a, x)}$`, value: `$${V(s.x)}$` }], [`$${KK}$`, { calc: 'k', label: `$${Lg(s.a, KK)}$`, value: `$${V(KK)}$` }]],
      note: on('x') && on('k') ? (m ? `$${x}${sg(s.x - KK)}${KK}$ で $${Lg(s.a, x)}${sg(m)}${Lg(s.a, KK)}$。大小は<b>${c === 2 ? '同じ' : '逆'}</b>。` : '等しい。') : '' };
  },
  cases: s => { const c = K(s), T = mir(s) ? ['$y=\\log_a x$（減少）', '直線 $x=1$（対数の底になれない）', '$y=\\log_a x$（増加）'] : ['大小が<b>逆</b>：$0<x<2$', '対数を考えられない', '大小が<b>同じ</b>：$x>2$'];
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
  ]
});
})();
