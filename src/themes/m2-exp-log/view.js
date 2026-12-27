(() => {
const { C, num } = MA, M = MA.math['m2-exp-log'];
const mir = s => s.view === 'mirror', ineq = s => !mir(s), K = s => M.kind(s.a);
const dg = v => Math.abs(v) < .1 ? 3 : 2, n2 = v => num(v, dg(v)), exact = v => Math.abs(MA.round(v, dg(v)) - v) < 1e-9;
const about = v => (exact(v) ? '' : '約 ') + `$${n2(v)}$`, eq = v => (exact(v) ? '=' : '\\fallingdotseq ') + n2(v);
const X0 = -3.4, X1 = 6.6;                       // スマホの正方形の枠でも必ず見える範囲

function drawMirror(g, s) {
  const { a, p } = s, c = K(s), { v, P, Q, M: mid } = M.pair(a, p), lim = 5.4;
  g.grid({ step: [1, 1] }).axes();
  g.line([0, 0], [1, 1], { color: C.gray, w: 2, dash: true });
  g.fn(x => M.exp(a, x), { color: C.main, w: 5 });
  if (c === 1) g.vline(1, { color: C.min, w: 4, dash: true });
  else g.param(t => [M.exp(a, t), t], { from: g.y0, to: g.y1, color: C.min, w: 5, n: 400 });
  // 同じ長さどうしを同じ色で：p は黄土色、a^p は橙
  const L = { color: C.gold, w: 4 }, H = { color: C.max, w: 4 };
  g.seg([0, v], P, L).seg([p, 0], P, H).seg([v, 0], Q, L).seg([0, p], Q, H);
  g.seg(P, Q, { color: C.accent, w: 2.4, dash: true });
  const inY = v <= g.y1 - .15, inX = v <= g.x1 - .15;
  if (inY && Math.abs(p - v) > .5) g.pt(...mid, { color: C.accent, r: 4 });
  const out = { fixed: true, anchor: 'r', bold: true, size: .9 }, ab = v => (exact(v) ? '' : '約') + n2(v);
  const name = (q, t, o) => g.pt(...q, { color: o.color, r: 9 }).text(...q, t, { bold: true, gap: 17 * g.u, ...o });
  if (inY) name(P, `P(${num(p)}, ${n2(v)})`, { color: C.main, dir: p > v ? 'se' : c === 2 ? 'nw' : 'ne' });
  else g.text(g.x1 - .1, c ? -1.5 : 5.8, `P は枠の上（高さ ${ab(v)}）`, { ...out, color: C.main });
  if (inX) name(Q, `Q(${n2(v)}, ${num(p)})`, { color: C.min, dir: p > v ? 'nw' : 'se' });
  else g.text(g.x1 - .1, c ? -2.3 : 5, `Q は枠の右（横 ${ab(v)}）`, { ...out, color: C.min });
  // グラフの名前（対称な位置に置く）
  let t = c === 1 ? 5 : M.log(a, lim); t = MA.clamp(t, -2.7, 5); const e = M.exp(a, t), nm = { bold: true };
  g.text(t, e, c === 1 ? 'y=1^{x}=1' : `y=${num(a)}^{x}`, { ...nm, color: C.main, dir: c === 2 ? 'w' : 'n' });
  if (c === 1) g.text(1, -2.6, '縦の直線 x=1', { ...nm, color: C.min, dir: 'e' }); else g.text(e, t, `y=log_{${num(a)}}x`, { ...nm, color: C.min, dir: c === 2 ? 's' : 'e' });
  g.text(-2.7, -2.7, 'y=x', { color: C.gray, dir: 'se' });
}

function drawIneq(g, s) {
  const { a, k, x } = s, c = K(s), h = M.log(a, k), y = M.log(a, x), S = M.solve(a, k), cmp = M.compare(a, x, k), yes = cmp === 1, f = t => M.log(a, t) ?? NaN;
  g.vband(g.x0, 0, { fill: '#94a3b8', fop: .22 }).grid({ step: [1, 1] }).axes();
  if (c === 1) {
    g.vline(1, { color: C.min, w: 4, dash: true }).text(1, 3, '1 は何乗しても 1', { color: C.min, bold: true, dir: 'e' }).text(1, -2.4, '底が 1 の対数は決められない', { color: C.accent, bold: true, dir: 'e' });
    g.pt(x, 0, { color: C.gray, r: 7, open: true }); return;
  }
  g.param(t => [M.exp(a, t), t], { from: g.y0, to: g.y1, color: '#7f96bd', w: 3, n: 400 });
  // 解の部分のグラフと、x軸上の範囲。y=log_a k より高い側
  if (h < g.y1) g.secret(g => g.param(t => [M.exp(a, t), t], { from: Math.max(h, g.y0), to: g.y1, color: C.max, w: 6, n: 400 }));
  g.secret(g => g.seg([S.lo, 0], [S.hi ?? g.x1, 0], { color: C.gold, w: 9, op: .75 }));
  const seen = Math.abs(h) < g.y1 - .1;
  if (seen) g.hline(h, { color: C.min, w: 2.4, dash: true }).seg([k, 0], [k, h], { color: C.min, w: 2.4, dash: true });
  g.secret(g => { g.pt(S.lo, 0, { color: C.gold, r: 7, open: true }); if (S.hi) g.pt(S.hi, 0, { color: C.gold, r: 7, open: true }); });
  if (seen) g.pt(k, h, { color: C.min, r: 8, label: `log_{${num(a)}}${num(k)}`, bold: true, dir: c === 2 ? 'se' : 'sw' });
  else g.text(7, (h > 0 ? 1 : -1) * 3.7, `高さ log_{${num(a)}}${num(k)} は枠の${h > 0 ? '上' : '下'}（約 ${num(h)}）`, { color: C.min, bold: true, size: .85, dir: 'w' });
  const col = yes ? C.max : C.gray;
  if (y === null) g.pt(x, 0, { color: C.accent, r: 8, open: true }).text(x, -1.2, '値なし', { color: C.accent, bold: true, dir: 's' });
  else if (cmp) {
    g.seg([x, 0], [x, MA.clamp(y, g.y0, g.y1)], { color: col, w: 2, dash: true }).pt(x, 0, { color: col, r: 5 });
    if (seen && Math.abs(y) < g.y1) { g.arrow([x, h], [x, y], { color: col, w: 4 }); g.pt(x, y, { color: col, r: 9, label: yes ? '高い' : '低い', bold: true, dir: y > h ? 'n' : 's' }); }
    else if (Math.abs(y) < g.y1) g.pt(x, y, { color: col, r: 9 });
  }
  const ty = MA.clamp(M.log(a, 6.6), -3, 3);
  g.text(M.exp(a, ty), ty, `y=log_{${num(a)}}x`, { color: '#4b638f', bold: true, dir: c === 2 ? 's' : 'n', gap: 8 });
  g.text(g.x0 + .1, 3.9, 'x≦0', { fixed: true, anchor: 'l', color: '#475569', size: .85 });
}

const Lg = (a, x) => `\\log_{${num(a)}}${x}`, sol = s => { const c = K(s), k = num(s.k); return c === 2 ? `$x>${k}$` : c === 0 ? `$0<x<${k}$` : 'なし（底が $1$）'; };
MA.define({
  id: 'm2-exp-log', subject: '2', unit: '指数関数・対数関数',
  title: '指数関数と対数関数',
  lead: '底 $a$ を動かして $1$ を通りこすと、<b>2つのグラフと不等号の向き</b>に何が起こるかを見つけよう。',
  params: [
    { key: 'view', type: 'choice', label: '見るもの', init: 'mirror', options: [['mirror', '2つのグラフの関係'], ['ineq', '対数の大小と不等式']] },
    { key: 'a', label: '底 $a$', name: '底 a', min: .2, max: 4, step: .1, init: 2, marks: [[.5, '0.5'], 1, 2, 3] },
    { key: 'p', label: '点 $\\mathrm{P}$ の $x$ 座標 $p$', name: 'p', min: -2, max: 3, step: .25, init: 2, marks: [-1, 0, 1, 2], when: mir },
    { key: 'x', label: '調べる $x$', name: 'x', min: -1, max: 7, step: .25, init: 5, marks: [0, 1, 3, 5], when: ineq },
    { key: 'k', label: '比べる数 $k$', name: 'k', min: .5, max: 5, step: .5, init: 3, marks: [1, 2, 3, 4], when: ineq }
  ],
  plots: [
    { ratio: 1, when: mir, view: { x: [X0, X1], y: [X0, X1], equal: true }, draw: drawMirror,
      handles: s => { const { P, Q } = M.pair(s.a, s.p), r = v => MA.clamp(Math.round(v * 4) / 4, -2, 3); return [{ x: P[0], y: P[1], name: '点Pを動かす', move: x => ({ p: r(x) }) }, { x: Q[0], y: Q[1], name: '点Qを動かす', move: (x, y) => ({ p: r(y) }) }]; } },
    { ratio: .9, when: ineq, view: { x: [-1.4, 7.6], y: [-4.3, 4.3] }, draw: drawIneq,
      handles: s => [{ x: s.x, y: M.log(s.a, s.x) ?? 0, name: '調べるxを動かす', move: x => ({ x: MA.clamp(Math.round(x * 4) / 4, -1, 7) }) }] }
  ],
  formula: s => { const a = num(s.a); if (mir(s)) return K(s) === 1 ? '$y=1^x=1$（$\\log_1 x$ は決められない）' : `$y=${a}^x\\qquad y=${Lg(s.a, 'x')}$`; return K(s) === 1 ? '底が $1$ の対数は決められない' : `$${Lg(s.a, 'x')}>${Lg(s.a, num(s.k))}$`; },
  readout: s => {
    const a = num(s.a), c = K(s);
    if (mir(s)) { const { v } = M.pair(s.a, s.p), p = num(s.p); return [
      ['$\\mathrm{P}$', `$p=${p}$ のとき $${a}^{${p}}${eq(v)}$`, C.main],
      ['$\\mathrm{Q}$', c === 1 ? '$x=1$ なのに高さが1つに決まらない' : exact(v) ? `$${Lg(s.a, n2(v))}=${p}$` : `$${Lg(s.a, 'q')}=${p}$（$q=${a}^{${p}}$）`, C.min],
      ['$\\mathrm{PQ}$ の中点', `$(${n2((s.p + v) / 2)},\\ ${n2((s.p + v) / 2)})$`, C.accent]]; }
    const y = M.log(s.a, s.x), h = M.log(s.a, s.k), x = num(s.x), k = num(s.k), m = M.compare(s.a, s.x, s.k), T = Lg(s.a, x), U = Lg(s.a, k);
    return [
      ['調べる $x$', c === 1 ? '値なし（底が $1$）' : y === null ? `$x=${x}$：真数が正でないので値なし` : `$${T}${eq(y)}$`, C.max],
      ['比べる数 $k$', c === 1 ? '値なし（底が $1$）' : `$${U}${eq(h)}$`, C.min],
      ['大小', m === null ? '比べられない' : `$${T}${m > 0 ? '>' : m < 0 ? '<' : '='}${U}$`, C.ink],
      ['不等式の解', sol(s), C.gold]];
  },
  cases: s => { const c = K(s), T = mir(s) ? ['2つとも<b>減少</b>（右下がり）', '$1^x$ はいつも $1$。対数の底になれない', '2つとも<b>増加</b>（右上がり）'] : [`大小が<b>逆</b>：$0<x<k$`, '対数を考えられない', '大小が<b>同じ</b>：$x>k$'];
    return ['0<a<1', 'a=1', 'a>1'].map((w, i) => ({ when: `$${w}$`, then: T[i], on: c === i })); },
  questions: [
    { q: '$y=2^x$ のグラフの上で、点 $\\mathrm{P}$ を右へ $1$ ずつ動かす。もう一方のグラフの上の点 $\\mathrm{Q}$ は、どの向きに、どんな歩幅で動くだろう。$p=0$ から始めて、次の位置を予想しながら動かそう。', set: { view: 'mirror', a: 2, p: 0 },
      a: '$\\mathrm{P}$ は右へ $1$ 進むごとに高さが $2$ 倍になる（$1,2,4,\\cdots$）。$\\mathrm{Q}$ は縦と横が入れかわり、<b>上へ $1$ 上がるごとに、横の位置が $2$ 倍</b>になる。だから $\\mathrm{Q}$ のグラフは、右へ行くほどなかなか上がらない。', show: { view: 'mirror', a: 2, p: 2 } },
    { q: '$a$ や $\\mathrm{P}$ をどう動かしても、線分 $\\mathrm{PQ}$ と破線の直線 $y=x$ の間で変わらない関係は何だろう。$\\mathrm{P}(p,\\ q)$、$\\mathrm{Q}(q,\\ p)$ とおいて理由を説明しよう。', set: { view: 'mirror', a: 3, p: 1 },
      a: '$y=x$ は $\\mathrm{PQ}$ の垂直二等分線になっている（$p\\neq q$ のとき）。中点は $\\left(\\dfrac{p+q}{2},\\ \\dfrac{p+q}{2}\\right)$ で $y=x$ の上にあり、$\\mathrm{PQ}$ の傾きは $\\dfrac{p-q}{q-p}=-1$ だから $y=x$ と垂直。$q=a^p$ と $p=\\log_a q$ は同じことなので、2つのグラフ全体が $y=x$ に関して対称になる。', show: { view: 'mirror', a: .5, p: -2 } },
    { q: '$a$ を $2$ から少しずつ小さくして $1$ を通りこす。2つのグラフはどう変わるだろう。また、$a$ が<b>ちょうど $1$</b> のとき、対数のグラフだったものは何になるだろう。「結果をかくす」を押してから予想しよう。', set: { view: 'mirror', a: 2, p: 2 },
      a: '$y=a^x$ はだんだんねて $a=1$ で水平な直線 $y=1$ になり、$1$ より小さくなると右下がりに変わる。もう一方はその鏡の像なので、立っていって $a=1$ で<b>縦の直線 $x=1$</b> になる。$x=1$ に対して $y$ が1つに決まらないので、関数ではない。だから対数の底は $1$ にできない。', show: { view: 'mirror', a: 1, p: 2 } },
    { q: '不等式 $\\log_a x>\\log_a 3$ の答えを、いつでも $x>3$ とした人がいる。正しいのは $a$ がどんなときだろう。正しくないときは、どう直せばよいか。「結果をかくす」を押してから考えよう。', set: { view: 'ineq', a: 2, k: 3, x: 5 },
      a: '正しいのは $a>1$ のとき。$0<a<1$ ではグラフが右下がりなので、高さ $\\log_a 3$ より高いのは $3$ の<b>左側</b>。しかもグラフは $x>0$ にしかないので、答えは $x<3$ ではなく $0<x<3$ となる。', show: { view: 'ineq', a: .5, k: 3, x: 1 } }
  ],
  explain: `<h3>対数は、指数を読みかえたもの</h3><p>$a>0,\\ a\\neq1$ のとき $q=a^p$ と $p=\\log_a q$ は同じ関係を表す。$y=a^x$ の上の点 $\\mathrm{P}(p,\\ q)$ の $x$ 座標と $y$ 座標を入れかえた点 $\\mathrm{Q}(q,\\ p)$ は、$y=\\log_a x$ の上にある。だから2つのグラフは直線 $y=x$ に関して<b>対称</b>になる。</p>
<table><tr><th></th><th>$y=a^x$</th><th>$y=\\log_a x$</th></tr><tr><td>$x$ の範囲</td><td>実数全体</td><td>$x>0$（真数条件）</td></tr><tr><td>$y$ の範囲</td><td>$y>0$</td><td>実数全体</td></tr><tr><td>必ず通る点</td><td>$(0,\\ 1)$</td><td>$(1,\\ 0)$</td></tr><tr><td>漸近線</td><td>$x$ 軸</td><td>$y$ 軸</td></tr></table>
<h3>境目は $a=1$</h3><ul><li>$a>1$：どちらも増加。$\\log_a x>\\log_a k$ と $x>k$ は同じこと（$x>0,\\ k>0$）。</li><li>$0<a<1$：どちらも減少。$\\log_a x>\\log_a k$ は $0<x<k$ と同じで、<b>不等号の向きが変わる</b>。</li><li>$a=1$：$1$ は何乗しても $1$ なので、「$1$ を何乗すると $x$ か」に答えがない（$x=1$ なら答えが無数にある）。</li></ul>
<h3>つまずきやすい所</h3><ul><li>$\\log$ をはずす前に、<b>真数が正</b>になる $x$ の範囲を書く。方程式でも不等式でも、最後にこの範囲と合わせる。</li><li>底が $1$ より小さい不等式では、「向きを変える」と「真数条件」の<b>両方</b>が要る。</li><li>数は $\\log$ の形に直して比べる。例えば $2=\\log_5 25$、$0=\\log_a 1$。</li><li>底に文字があるときは、$a>1$ と $0<a<1$ に分ける。</li></ul>`,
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
