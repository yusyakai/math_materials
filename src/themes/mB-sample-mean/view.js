(() => {
const { C, num, clamp, prog } = MA, M = MA.math['mB-sample-mean'];
const S = s => M.solve(s), FS = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
const eq = (v, d = 2) => (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '=' : '\\fallingdotseq ') + num(v, d);
/** 割り切れない値には「約」をつける */
const ap = (v, d) => `${Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '' : '約 '}$${num(v, d)}$`;
/** 余白：上は名前の1行、下は目盛りの1行、左は縦の目盛り */
const pad = (w, h) => { const f = FS(w, h); return [f * 1.65, 12, f * 2.3, f * .7]; };
const XV = [.4, 6.6];
/** 段階1で、取り出す個数を 1 個から n 個へふやす */
const turns = s => 1 + (s.n - 1) * prog(s.st, 1), memo = {};
const peakOf = (pop, k) => memo[pop + k] ??= (r => Math.max(r.peak, r.top))(M.solve({ pop, n: k }));
const top = s => { const v = turns(s), a = Math.floor(v), t = v - a; return peakOf(s.pop, a) * (1 - t) + (t ? peakOf(s.pop, a + 1) * t : 0); };
const Y1 = .955, Y2 = .845; // 標準偏差の矢印の高さ（棒より上）
const WHY = s => ['1個だけ取り出したときの分布（母集団の分布）。平均は $m$、標準偏差は $\\sigma$', '$n$ 個取り出し、まず<b>和</b> $T=X_1+\\cdots+X_n$ を考える。平均も $n$ 個分足して $nm$', '1個ずつは独立なので、分散も足せて $n\\sigma^2$。標準偏差は $\\sqrt{n\\sigma^2}=\\sqrt n\\,\\sigma$' + (s.n > 1 ? ' で、$n\\sigma$ より小さい。' : ''),
  '$T$ を $n$ で割ると $\\overline X$。値も標準偏差も $\\dfrac1n$ になるから、$\\dfrac{\\sqrt n\\,\\sigma}{n}=\\dfrac{\\sigma}{\\sqrt n}$', '母集団の分布（青）と重ねる。平均は同じ $m$ で、広がりは $\\dfrac1{\\sqrt n}$ に縮んでいる。', '$n$ が大きいと、母集団の形によらず、正規分布 $N\\Bigl(m,\\ \\dfrac{\\sigma^2}n\\Bigr)$ の曲線に近い。'];
/* ---------- 問い2：標準偏差が σ/√n になる理由 ---------- */
/** 横軸は、和 T を個数で割った位置。段階1・2では目盛りに和の値を書き、段階3で個数で割る */
const draw = (g, s) => {
  const N = Math.round(turns(s)), r = M.solve({ pop: s.pop, n: N }), st = s.st, now = st === Math.round(st), P = r.M, u = g.u, T = g.y1, w = 1 / N, col = st > 0 ? C.max : C.main, old = prog(st, 4);
  const bars = (D, w, c, o) => { for (const q of D) { if (!q.p) continue; const a = Math.max(g.x0, q.x - w / 2), b = Math.min(g.x1, q.x + w / 2); if (b > a) g.rect(a, 0, b - a, q.d, { color: c, fill: c, w: clamp(w * g.kx * .06, .5, 1.8), ...o }); } };
  if (old > 0) bars(P.P.map(q => ({ ...q, d: q.p })), 1, C.main, { fop: MA.round(.3 * old, 3), op: MA.round(old, 3) });
  bars(r.D, w, col, { fop: .32 });
  const c5 = prog(st, 5); if (c5 > 0) g.fn(x => M.pdf(x, P.m, r.se), { color: C.min, w: 4, n: 400, to: g.x0 + (g.x1 - g.x0) * c5 });
  const sum = st > 0 && st < 3;
  g.seg([P.m, 0], [P.m, T], { color: C.accent, w: 2.6, dash: true });
  const arrow = (d, y, t, c, grip) => { const e = P.m + d; g.arrow([P.m, y * T], [e, y * T], { color: c, w: 4, head: 6 }).seg([e, 0], [e, y * T], { color: c, w: 1.8, dash: true }); g.text(e, y * T, t, { fixed: true, anchor: 'l', dx: (grip ? 21 : 9) * u, color: c, bold: true }); };
  if (now) g.text(P.m, T, `平均 ${sum ? 'nm' : 'm'}`, { fixed: true, anchor: 'm', dy: -g.fs * .85, color: C.accent, bold: true });
  if (st === 0) arrow(P.sd, Y1, 'σ', C.main);
  if (st >= 2) arrow(r.se, Y1, st < 3 ? '\\sqrt{n} σ' : '\\frac{σ}{\\sqrt{n}}', C.sub, st >= 3);
  if (old === 1) arrow(P.sd, Y2, 'σ', C.main);
  if (now) g.text(g.x1, T, st === 0 ? '1個の値 X' : sum ? '和 T' : '平均 \\bar{X}', { fixed: true, anchor: 'r', dy: -g.fs * .85, color: col, bold: true });
  g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 });
  const mid = st > 2.15 && st < 3 && N > 1;
  for (const k of [1, 2, 3, 4, 5, 6]) { g.seg([k, 0], [k, g.uy(g.Y(0) + 5 * u)], { color: C.ink, w: 1.6 }); g.text(k, 0, mid ? `\\frac{${k * N}}{${N}}` : String(sum ? k * N : k), { fixed: true, anchor: 'm', dy: g.fs * (mid ? 1.3 : .95), size: .82, color: '#334155' }); }
};

/* ---------- 問い1：くり返し取り出して、平均をボールにする ---------- */
const is = m => s => s.m === m, F = { fixed: true }, WHITE = '#ffffff', mv = (a, b, t) => a + (b - a) * t, ease = x => x * x * (3 - 2 * x), part = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
const TOP = 4.93, BASE = 3.13, ROW = 2.1, B = M.BALL, SIDE = { flat: .5, skew: .16, two: .19 }; // 図の高さ、母集団の台、取り出した値を並べる高さ、ボールの直径、母集団の四角の大きさ（目盛り1つ分が1）
const FIRST = 4; // 1組ずつ見せる組の数
const lay = n => { const a = n > 4 ? .36 : .5, gap = n > 4 ? .02 : .12; return { a, x: i => 3.5 + (i - (n - 1) / 2) * (a + gap) }; };
/** ボールをまとめてかく。1つの線にして軽くする */
const balls = (g, L, r) => { const q = r * g.kx; if (L.length) g.b.push(`<path fill="${C.max}" d="${L.map(([x, y]) => `M${MA.round(g.X(x) - q, 1)} ${MA.round(g.Y(y), 1)}a${MA.round(q, 2)} ${MA.round(q, 2)} 0 1 0 ${MA.round(2 * q, 2)} 0a${MA.round(q, 2)} ${MA.round(q, 2)} 0 1 0 ${MA.round(-2 * q, 2)} 0`).join('')}"/>`); };
/** j 組目を取り出す（out）→ 集まってボールになる（join）→ 数直線へ落ちる（fall）。それぞれ 0〜1 */
const trial = (g, s, R, j, out, join, fall) => {
  const n = s.k, v = R.V[j], L = lay(n), q = SIDE[s.pop], w = M.pops[s.pop], x = R.X[j], seen = {};
  if (join < 1) v.forEach((k, i) => {
    const o = part(out * (n + 3), i, i + 4), t = ease(Math.min(1, 1.5 * o)); if (o <= 0) return; // 先に横へ、あとから下へ動かして、並んだ値の上を通らないようにする
    const a = mv(q, L.a, t) * (1 - .45 * join), cx = mv(mv(k, L.x(i), t), x, ease(join)), cy = mv(BASE + (w[k - 1] - .5) * q, ROW, o * o);
    g.rect(cx - a / 2, cy - a / 2, a, a, { fill: '#dbe6fb', fop: 1, color: C.main, w: 2 });
    if (o > .7 && join < .55) g.text(cx, cy, String(k), { ...F, bold: true, size: n > 4 ? .92 : 1.15, color: C.main });
  });
  if (join < 1) return;
  const y = mv(ROW, B / 2 + R.at[j][1] * B, fall * fall), r = mv(.17, B * .46, ease(fall));
  if (fall < 1) balls(g, [[mv(x, R.at[j][0], fall), y]], r); g.text(x, y, num(x, 4), { ...F, bold: true, color: C.max, dy: -r * g.kx - g.fs * .7 });
};
const drawBalls = (g, s) => {
  const R = M.draws(s.pop, s.k), P = M.pop(s.pop), n = s.k, st = s.st, f = i => clamp(st - i + 1, 0, 1), q = SIDE[s.pop], now = Number.isInteger(st), cmp = MA.prog(st, 5), u = g.u;
  // 母集団：四角1つが、目1つ・札1枚
  P.w.forEach((k, i) => { for (let j = 0; j < k; j++) g.rect(i + 1 - q / 2, BASE + j * q, q, q, { fill: C.main, fop: .3, color: C.main, w: 1.6 }); });
  g.seg([.5, BASE], [6.5, BASE], { color: C.ink, w: 1.6 });
  const hi = BASE + Math.max(...P.w) * q + .22, skew = s.pop === 'skew';
  g.text(skew ? 6.55 : .45, hi + .25, s.pop === 'flat' ? 'さいころの目' : '札に書かれた数', { ...F, anchor: skew ? 'r' : 'l', dy: -g.fs * .7, bold: true, color: C.main });
  // 数直線
  g.seg([.5, 0], [6.5, 0], { color: C.ink, w: 1.8 }); for (const k of [1, 2, 3, 4, 5, 6]) g.seg([k, 0], [k, g.uy(g.Y(0) + 5 * u)], { color: C.ink, w: 1.6 }).text(k, 0, String(k), { ...F, dy: g.fs * .95, size: .9, color: '#334155' });
  // t：各ボールの落ち具合（0：まだ、1：積もった）。はじめの4組は1組ずつ、残りはだんだん速く
  const a4 = f(4), t = R.at.map((_, i) => i < FIRST ? 0 : part(a4, .82 * Math.sqrt((i - FIRST) / (M.SETS - FIRST)), .82 * Math.sqrt((i - FIRST) / (M.SETS - FIRST)) + .18));
  if (st > 0 && st <= 2) { t[0] = +(f(2) >= 1); trial(g, s, R, 0, f(1), part(f(2), .15, .5), part(f(2), .62, 1)); }
  else if (st > 2) { const L = FIRST - 1, c = Math.min(L, Math.floor(f(3) * L)), z = f(3) * L - c; for (let i = 0; i <= c; i++) t[i] = 1; if (c < L) trial(g, s, R, c + 1, part(z, 0, .4), part(z, .45, .62), part(z, .68, 1)); }
  // 同じ段のボールは、まん中にそろえて並べる
  const wide = {}; R.at.forEach(([x, k], i) => { wide[x + '/' + k] = (wide[x + '/' + k] || 0) + t[i] ** 3; });
  const rain = R.at.flatMap(([x, k, c], i) => t[i] > 0 ? [[x + (c - (Math.max(1, wide[x + '/' + k]) - 1) / 2) * B, mv(ROW, (k + .5) * B, t[i] ** 2)]] : []), cnt = t.filter(q => q >= 1).length;
  const c6 = MA.prog(st, 6), curve = x => M.SETS * B * B * M.pdf(x, P.m, P.sd / Math.sqrt(n));
  balls(g, rain, B * .46);
  if (c6 > 0) g.fn(curve, { from: .5, to: .5 + 6 * c6, color: C.min, w: 4, n: 300 });
  if (st >= 2 && now) g.text(6.55, BASE - .42, n > 1 ? `ボール1個＝${n}個の平均` : 'ボール1個＝1個の値', { ...F, anchor: 'r', bold: true, size: .92, color: C.max });
  if (a4 > 0) g.text(.45, BASE - .42, `${cnt}組`, { ...F, anchor: 'l', bold: true, size: 1.1, color: C.gold });
  // 比べる：中心と標準偏差
  if (cmp <= 0) return; const op = MA.round(cmp, 3), lo = Math.max(R.high, curve(P.m)) + .22, se = P.sd / Math.sqrt(n);
  g.seg([P.m, 0], [P.m, hi + .25], { color: C.accent, w: 2.4, dash: true, op });
  [[hi, P.sd, 'σ', C.main], [lo, se, n > 1 ? '\\frac{σ}{\\sqrt{n}}' : 'σ', C.sub]].forEach(([y, d, t, c]) => { g.arrow([P.m, y], [P.m + d * cmp, y], { color: c, w: 4, head: 6 }); if (cmp > .5) g.text(P.m + d, y, t, { ...F, anchor: 'l', dx: 8 * u, bold: true, size: 1.12, color: c }); });
  if (cmp > .5) g.text(P.m, hi + .25, '平均 m', { ...F, dy: -g.fs * .7, bold: true, color: C.accent });
};
const DRAW = s => {
  const n = s.k, R = M.draws(s.pop, n), v = R.V[0], die = s.pop === 'flat', x = `$${num(R.X[0], 4)}$`, sum = v.reduce((a, b) => a + b, 0);
  return [
    `青い四角1つが、${die ? 'さいころの目1つ' : '札1枚'}。1${die ? '回' : '枚'}だけなら、値は $1$ から $${s.pop === 'skew' ? 5 : 6}$ まで散らばる。`,
    n > 4 ? `1組目：$${n}$ ${die ? '回投げた' : '枚を、1枚ずつ戻しながら取り出した'}。` : `1組目：${die ? `$${n}$ 回投げて` : n > 1 ? `1枚ずつ戻しながら $${n}$ 枚取り出して` : '1枚取り出して'}、$${v.join(',\\ ')}$ が出た。`,
    n === 1 ? `1個だけだから、平均はその値 ${x} のまま。これをボール1個にして、数直線に置く。` : `この $${n}$ 個の平均 $\\dfrac{${n > 4 ? sum : v.join('+')}}{${n}}=${num(R.X[0], 4)}$ を、ボール1個にして数直線に置く。`,
    n === 1 ? '2組目、3組目、4組目も同じ。値が1つ出るたびに、ボールが1個ふえる。' : `2組目、3組目、4組目も、$${n}$ 個の平均がボール1個になる。平均は、組によって変わる。`,
    `$${M.SETS}$ 組までくり返す。ボールの山が、${n === 1 ? '1個の値' : `$${n}$ 個の平均`}の散らばり方を表す。`,
    n === 1 ? '母集団と比べる。1個だけでは打ち消し合わないので、母集団とほぼ同じ形、同じくらいの広がりになる。' : `母集団と比べる。大きい値と小さい値が打ち消し合うので、平均は $m$ の近くに集まりやすい。`,
    `正規分布 $N\\Bigl(m,\\ \\dfrac{\\sigma^2}n\\Bigr)$ の曲線を重ねる。${{ 1: '1個の値の散らばり方とは、形が合わない。', 4: '母集団の形より、曲線に近づいている。', 16: '母集団の形によらず、曲線に近い。' }[n]}`
  ];
};

MA.define({
  id: 'mB-sample-mean', subject: 'B', unit: '統計的な推測',
  title: '標本平均の分布',
  lead: '母集団から $n$ 個ずつ取り出し、平均をボールにして積むと、母集団より狭い山ができる。$n$ 個の和の分散は $n\\sigma^2$、標準偏差は $\\sqrt n\\,\\sigma$。$n$ で割るので、標本平均の標準偏差は $\\dfrac{\\sigma}{\\sqrt n}$ になる。',
  problem: s => s.m === 'draw' ? `${{ flat: `1個のさいころを $${s.k}$ 回投げ、出た目の`, skew: `数 $1$ の札が $6$ 枚、$2,3,4,5$ の札が $1$ 枚ずつある。復元抽出で $${s.k}$ 枚とり、数の`, two: `数 $1,2,3,5,6$ の札が順に $5,4,2,1,4$ 枚ある。復元抽出で $${s.k}$ 枚とり、数の` }[s.pop]}平均を $\\overline{X}$ とする。これをくり返すとき、$\\overline{X}$ の散らばり方を、${s.pop === 'flat' ? '1回の目' : '札1枚の数'}の散らばり方と比べよ。`
    : `${{ flat: '1個のさいころを $n$ 回投げ、出た目の', skew: '数 $1$ の札が $6$ 枚、$2,3,4,5$ の札が $1$ 枚ずつある。復元抽出で $n$ 枚とり、数の', two: '数 $1,2,3,5,6$ の札が順に $5,4,2,1,4$ 枚ある。復元抽出で $n$ 枚とり、数の' }[s.pop]}平均を $\\overline{X}$ とする。$\\overline{X}$ の平均と標準偏差を求めよ。`,
  vary: s => s.m === 'draw' ? '$n$（1組の個数）を $1,\\ 4,\\ 16$ と、母集団3種類' : '$n$（標本の大きさ）を $1$ から $30$ まで',
  params: [
    { key: 'm', type: 'choice', pick: true, label: '問い', init: 'draw', options: [['draw', 'くり返し取り出す'], ['why', '標準偏差の理由']] },
    { key: 'pop', type: 'choice', label: '母集団', init: 'flat', options: [['flat', 'さいころ'], ['skew', 'かたよる札'], ['two', '山が2つの札']] },
    { key: 'k', type: 'choice', label: '$n$（1組の個数）', init: 4, options: [[1, '1'], [4, '4'], [16, '16']], when: is('draw') },
    { key: 'st', type: 'step', init: 0, ms: (i, s) => s.m === 'draw' ? [0, { 1: 1200, 4: 2600, 16: 3600 }[s.k], 2600, 6000, 7500, 1400, 1800][i] : 1800, steps: s => s.m === 'draw' ? DRAW(s) : WHY(s) },
    { key: 'n', label: '$n$', name: '標本の大きさ', min: 1, max: 30, step: 1, init: 4, marks: [1, 4, 9, 16, 25], when: is('why') }
  ],
  plots: [
    { ratio: .89, when: is('draw'), view: { x: [.35, 6.65], y: [0, TOP], equal: true, pad: [6, 6, 30, 6] }, draw: drawBalls },
    { ratio: .84, when: is('why'), view: (s, w, h) => ({ x: XV, y: [0, top(s) * 1.36], pad: pad(w, h) }), draw,
      handles: (s, g) => { if (s.st < 3) return []; const r = S(s); return [{ x: r.M.m + r.se, y: g.y1 * Y1, name: '標本平均の標準偏差', move: (x, y, q) => { const k = M.pop(q.pop), d = Math.max(x - k.m, .05); return { n: clamp(Math.round(k.v / d ** 2), 1, 30) }; } }]; } }
  ],
  thumb: { pop: 'two', k: 16, st: 5 }, thumbPlot: 0,
  readout: s => { const P = M.pop(s.pop); return [
    ['母集団', `$m=${num(P.m)},\\ \\sigma=${{ flat: '\\sqrt{\\tfrac{35}{12}}', skew: '\\sqrt2', two: '2' }[s.pop]}${s.pop === 'two' ? '' : eq(P.sd, 3)}$`, C.main],
    ...(s.m === 'draw' && s.st >= 5 ? [[`ボール$${M.SETS}$個の平均`, `$${num(M.draws(s.pop, s.k).m, 2)}$`, C.max]] : [])]; },
  table: (s, on) => {
    if (s.m === 'draw') { if (s.st < 5) return null; const P = M.pop(s.pop); return { head: ['$n$', 'ボールの標準偏差', '$\\dfrac{\\sigma}{\\sqrt n}$'],
      rows: [1, 4, 16].map(n => [n === s.k ? `<b>$${n}$</b>` : `$${n}$`, { calc: 'b' + n, label: '標準偏差', value: `$${num(M.draws(s.pop, n).sd, 2)}$` }, { calc: 'c' + n, label: n === 1 ? '$\\sigma$' : `$\\dfrac{\\sigma}{\\sqrt{${n}}}$`, value: `$${num(P.sd / Math.sqrt(n), 2)}$` }]),
      note: [1, 4, 16].every(n => on('b' + n)) ? '$n$ が $4$ 倍になるたびに、標準偏差はほぼ半分になる。' : `ボールは、乱数で $${M.SETS}$ 組取り出した結果。値は小数第3位を四捨五入` }; }
    if (s.st < 3) return null; const r = S(s); return { rows: [
    ['平均', { calc: 'e', label: '$E(\\overline{X})$', value: `$${num(r.X.m)}$` }],
    ['標準偏差', { calc: 'sd', label: '$\\sigma(\\overline{X})$', value: ap(r.X.sd, 3) }],
    ['公式', { calc: 'se', label: `$\\dfrac{\\sigma}{\\sqrt{${s.n}}}$`, value: ap(r.M.sd / Math.sqrt(s.n), 3) }]],
    note: '$E(\\overline{X}),\\ \\sigma(\\overline{X})$ は、図の分布から定義どおりに計算' }; },
  points: [
    '$E(\\overline X)=m$、$\\sigma(\\overline X)=\\dfrac{\\sigma}{\\sqrt n}$（母集団の形によらない）',
    '$n$ を $4$ 倍にすると、$\\sigma(\\overline X)$ は $\\dfrac12$ 倍になる。',
    '$n$ が大きいとき、$\\overline X$ の分布は正規分布 $N\\Bigl(m,\\ \\dfrac{\\sigma^2}{n}\\Bigr)$ とみなせる。',
    '$n$ を増やしても、母集団の分布は変わらない。'
  ],
  exercises: [
    { level: '基本', q: '母平均 $50$、母標準偏差 $12$ の母集団から、大きさ $36$ の標本を無作為に復元抽出する。標本平均 $\\overline X$ の平均と標準偏差を求めよ。', hint: '平均は $n$ によらない。標準偏差は $\\sqrt n$ で割る。',
      a: '平均は母平均と同じ $50$。標準偏差は $\\dfrac{12}{\\sqrt{36}}=2$。' },
    { level: '基本', q: '袋に $2,\\ 2,\\ 5$ と書いた $3$ 枚の札がある。$1$ 枚取り出して数を見て戻すことを $2$ 回行い、出た数の平均を $\\overline X$ とする。$\\overline X$ の確率分布を求め、平均と標準偏差を計算せよ。', hint: '$1$ 回に $2$ が出る確率は $\\dfrac23$、$5$ が出る確率は $\\dfrac13$。',
      a: '<p>$\\overline X$ の値は $2,\\ \\dfrac72,\\ 5$ で、確率は順に $\\dfrac49,\\ \\dfrac49,\\ \\dfrac19$。</p><p>平均：$2\\cdot\\dfrac49+\\dfrac72\\cdot\\dfrac49+5\\cdot\\dfrac19=3$</p><p>分散：$(2-3)^2\\cdot\\dfrac49+\\left(\\dfrac72-3\\right)^2\\cdot\\dfrac49+(5-3)^2\\cdot\\dfrac19=1$、標準偏差は $1$。</p><p>母平均 $3$、母分散 $2$ なので、$\\dfrac{\\sigma^2}{n}=\\dfrac22=1$ と一致する。</p>' },
    { level: '標準', q: '母標準偏差 $15$ の母集団から標本をとる。標本平均の標準偏差を $2$ 以下にするには、標本の大きさを少なくともいくつにすればよいか。', hint: '$\\dfrac{15}{\\sqrt n}\\leqq 2$ を $\\sqrt n$ について解く。',
      a: '$\\sqrt n\\geqq \\dfrac{15}{2}=7.5$ より $n\\geqq 56.25$。$n$ は自然数なので、少なくとも $57$。' },
    { level: '標準', q: '母平均 $60$、母標準偏差 $20$ の母集団から、大きさ $100$ の標本を無作為抽出する。標本平均が $63$ 以上になる確率を、正規分布で近似して求めよ。ただし、標準正規分布に従う $Z$ について $P(0\\leqq Z\\leqq 1.5)=0.4332$ とする。', hint: '$\\overline X$ の標準偏差は $20$ ではない。',
      a: '<p>$\\overline X$ の標準偏差は $\\dfrac{20}{\\sqrt{100}}=2$ で、$\\overline X$ はほぼ $N(60,\\ 2^2)$ に従う。</p><p>$P(\\overline X\\geqq 63)=P\\!\\left(Z\\geqq \\dfrac{63-60}{2}\\right)=P(Z\\geqq 1.5)=0.5-0.4332=0.0668$</p>' },
    { level: '発展', q: '$1$ 個のさいころを $n$ 回投げ、出た目の平均を $\\overline X$ とする。$1$ 回の目の平均は $\\dfrac72$、分散は $\\dfrac{35}{12}$ である。正規分布で近似して答えよ。<br>(1) $n=105$ のとき、$\\overline X$ が $3.25$ 以上 $3.75$ 以下になる確率を求めよ。<br>(2) その確率を $0.95$ 以上にするには、$n$ を少なくともいくつにすればよいか。<br>$P(0\\leqq Z\\leqq 1.5)=0.4332,\\ P(0\\leqq Z\\leqq 1.96)=0.475$ とする。', hint: '(1) $\\overline X$ の分散は $\\dfrac{\\sigma^2}{n}$。(2) $0.25$ が標準偏差の $1.96$ 倍以上であればよい。',
      a: '<p>(1) 分散は $\\dfrac{35}{12\\cdot105}=\\dfrac1{36}$、標準偏差は $\\dfrac16$。$\\dfrac{3.75-3.5}{1/6}=1.5$ より $P(-1.5\\leqq Z\\leqq 1.5)=2\\times0.4332=0.8664$</p><p>(2) $0.25\\geqq 1.96\\sqrt{\\dfrac{35}{12n}}$ より $n\\geqq\\left(\\dfrac{1.96}{0.25}\\right)^2\\cdot\\dfrac{35}{12}=179.2\\cdots$。よって少なくとも $180$。</p>' }
  ]
});
})();
