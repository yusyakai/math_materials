(() => {
const { C, clamp, prog } = MA, M = MA.math['mA-repeated-trials'];
const S = s => M.solve(s);
const fr = (a, b) => { const [x, y] = M.red(a, b); return y === 1 ? String(x) : `\\frac{${x}}{${y}}`; };
const pw = (a, b, k) => k ? `\\left(${fr(a, b)}\\right)${k > 1 ? `^{${k}}` : ''}` : '';
const flat = (a, b, k) => k ? `(${fr(a, b)})${k > 1 ? `^{${k}}` : ''}` : '';
const EYE = { '1/6': '1の目', '1/3': '3の倍数の目', '1/2': '偶数の目', '2/3': '3以上の目' };
const cnt = (n, k) => `{}_{${n}}\\mathrm{C}_{${k}}`;
const STEPS = s => { const { n, k, p } = s, c = M.comb(n, k), h = n - k, all = k ? '○' : '×';
  return [`${EYE[p]}が出た回を○、出なかった回を×と書く。$${n}$ 回のうち、○が $${k}$ 回になる場合を調べる。`,
    `${k && h ? `たとえば、はじめの $${k}$ 回が○の場合。` : `$${n}$ 回とも${all}の場合。`}各回は独立だから、確率をかける。`,
    c > 1 ? '○と×の順番を変えても、かける順番が変わるだけ。確率は同じ。' : `$${n}$ 回とも${all}なので、並び方はこの1通りだけ。`,
    c > 1 ? `並び方は、$${n}$ 回のうち○になる $${k}$ 回の選び方だけある。全部で $${cnt(n, k)}$ 通り。` : `$${n}$ 回のうち○になる $${k}$ 回の選び方は、$${cnt(n, k)}=1$ 通り。`,
    c > 1 ? `どの並びも同じ確率で、2つが同時に起こることはない。たすと、1つの確率の $${cnt(n, k)}$ 倍になる。` : '1通りだけなので、その確率がそのまま答え。']; };
MA.define({
  id: 'mA-repeated-trials', subject: 'A', unit: '場合の数と確率',
  title: '反復試行の確率',
  lead: '○が $k$ 回になる並びを全部書き出すと、どれも確率が同じで、その数が ${}_n\\mathrm{C}_k$ 通りあることが分かる。',
  problem: s => `1個のさいころを $n$ 回投げるとき、${EYE[s.p]}がちょうど $k$ 回出る確率を求めよ。`,
  vary: '$n$（投げる回数）を $1$ から $6$ まで、$k$（その目が出る回数）を $0$ から $n$ まで',
  params: [
    { key: 'st', type: 'step', init: 0, ms: 2000, steps: STEPS },
    { key: 'p', type: 'choice', pick: true, label: '○の目', init: '1/3', options: [['1/6', '1'], ['1/3', '3の倍数'], ['1/2', '偶数'], ['2/3', '3以上']] },
    { key: 'n', label: '投げる回数 $n$', name: '投げる回数', min: 1, max: 6, step: 1, init: 4, marks: [1, 2, 3, 4, 5, 6] },
    { key: 'k', label: '○の回数 $k$', name: '○の回数', min: 0, max: 6, step: 1, init: 2, marks: [0, 1, 2, 3, 4, 5, 6] }
  ],
  normalize: s => ({ k: Math.min(s.k, s.n) }),
  plots: [
    { ratio: 1.08, view: (s, w, h) => ({ x: [0, w], y: [0, h], pad: [0, 0, 0, 0] }), draw(g, s) {
      const r = S(s), { n, k } = r, f = g.fs, W = g.w, H = g.h, P = (i, a, b) => prog(s.st, i, a, b), T = (x, y, t, o) => g.text(x, y, t, { fixed: true, bold: true, ...o }), L = M.list(n, k), c = L.length, two = M.second(n, k) - 1;
      const col = v => v ? C.max : C.main, prob = v => fr(v ? r.a : r.q, r.b), one = `${flat(r.a, r.b, k)}${flat(r.q, r.b, n - k)}`;
      const tile = (x, y, b, v, op = 1, soft = 0) => { if (op <= 0) return; const h = b * .46; g.rect(x - h, y - h, 2 * h, 2 * h, { fill: '#fff', fop: op, color: 'none' }).rect(x - h, y - h, 2 * h, 2 * h, { fill: col(v), fop: (v ? .16 + .3 * soft : .1 * (1 - soft)) * op, color: col(v), w: 1.8, op: op * (v ? 1 : 1 - .6 * soft) });
        const e = b * .25, o = { color: col(v), w: Math.min(4, b * .1 / g.u), op: op * (v ? 1 : 1 - .6 * soft) }; v ? g.circle([x, y], e, { ...o, n: 40 }) : g.seg([x - e, y - e], [x + e, y + e], o).seg([x - e, y + e], [x + e, y - e], o); };
      // 大きく見せる2行（段階0〜2）
      const B = Math.min(W / (n + 1.4), f * 3.2, H * .15), xa = i => W / 2 + (i - (n - 1) / 2) * B * 1.12, ya = H - f * 1.9 - B / 2, yb = ya - B - f * 3.7;
      // 全部を並べる場所（段階3〜4）
      const few = M.roomy(c, W), sd = few ? f * 3.6 : f * .8, low = few ? f * 2.3 : f, foot = f * 3.2, head = f * 1.5, q = M.grid(c, n, W - f, H - foot - head, sd, low), b = Math.min(q.b, f * 2.6), cw = Math.min((W - f) / q.cols, n * b + (few ? f * 6 : f * 3)), rh = Math.min((H - foot - head) / q.rows, Math.max(b * 1.5, f * 3)), x0 = (W - cw * q.cols) / 2, top = H - head - Math.max(0, H - foot - head - rh * q.rows) * .3;
      const spot = (j, i) => [x0 + Math.floor(j / q.rows) * cw + (cw - n * b - (few ? f * 3 : 0)) / 2 + (i + .5) * b, top - (j % q.rows + .5) * rh];
      const e3 = P(3, 0, .5), soft = P(3, .5, 1), big = 1 - e3;
      const rowOf = (j, y, seq, from, pr) => seq.forEach((v, i) => { const [cx, cy] = spot(j, from ? from[i] : i), t = from ? P(2, .3, 1) : 1, xx = xa(i) + (xa(from ? from[i] : i) - xa(i)) * t, yy = from ? ya + (y - ya) * P(2, 0, .45) : y, X = xx + (cx - xx) * e3, Y = yy + (cy - yy) * e3; tile(X, Y, B * .98 + (b - B * .98) * e3, v, pr, soft); if (big === 1 && pr > .5) T(xx, yy - B * .5 - f * 1.05, prob(v), { color: col(v), size: .95 }); });
      if (s.st < 1) { for (let i = 0; i < n; i++) g.rect(xa(i) - B * .46, ya - B * .46, B * .92, B * .92, { color: '#94a3b8', w: 1.8, dash: true }); }
      if (big === 1) { for (let i = 0; i < n; i++) T(xa(i), H - f * .9, `${i + 1}回目`, { size: Math.min(.9, B * .3 / f + .1), color: C.gray, bold: false }); if (s.st < 1) { const z = P(1, 0, .4); if (z < .5) { T(W / 2, yb, `1回の確率は　○ ${fr(r.a, r.b)}　× ${fr(r.q, r.b)}`, { size: 1.1 }); } } }
      const A = L[0]; if (s.st > 0) { const u = clamp(s.st, 0, 1); A.forEach((v, i) => { const w = clamp(u * (n + 1) - i, 0, 1); if (w <= 0 || u === 1) return; tile(xa(i), ya, B * .98, v, w); if (w > .5) T(xa(i), ya - B * .5 - f * 1.05, prob(v), { color: col(v), size: .95 }); }); if (u === 1 && s.st < 3 || s.st >= 3 || u === 1) rowOf(0, ya, A, null, 1);
        if (big === 1 && u === 1) for (let i = 0; i + 1 < n; i++) T((xa(i) + xa(i + 1)) / 2, ya - B * .5 - f * 1.05, '×', { size: .8, color: C.gray }); }
      if (s.st > 1 && c > 1) { rowOf(two, yb, A, M.order(A, L[two]), 1); if (s.st === 2) for (let i = 0; i + 1 < n; i++) T((xa(i) + xa(i + 1)) / 2, yb - B * .5 - f * 1.05, '×', { size: .8, color: C.gray }); }
      if (s.st === 1) T(W / 2, yb, `1つの確率　${one}`, { size: 1.15 });
      if (s.st === 2) T(W / 2, (yb - B * .5 - f * 2) / 2, `${c > 1 ? 'どちらも　' : '1つの確率　'}${one}`, { size: 1.15 });
      if (s.st > 2) { L.forEach((seq, j) => { if (j === 0 || j === two) return; const w = clamp(P(3, .45, 1) * (c + 2) - j, 0, 1); seq.forEach((v, i) => tile(...spot(j, i), b, v, w, soft)); });
        const val = fr(r.one, r.den), e4 = clamp(s.st - 3, 0, 1); if (few) L.forEach((_, j) => { const [x, y] = spot(j, n - 1); if (e4 * (c + .5) >= j + .5 || e4 === 1) T(x + b * .5 + f * 1.75, y, val, { color: C.ink, size: Math.min(.95, rh / (2.1 * f)) }); });
        if (s.st === 3) T(W / 2, foot * .5, c > 1 ? `全部で ${c} 通り` : '1通りだけ', { size: 1.15 }); if (e4 === 1) T(W / 2, foot * .5, `同じ確率 ${val} が ${c} 通り分`, { size: 1.15 }); }
    } }
  ],
  thumb: { n: 4, k: 2, p: '1/2', st: 3 }, thumbPlot: 0,
  table: (s, on) => { const r = S(s), one = `${pw(r.a, r.b, r.k)}${pw(r.q, r.b, r.n - r.k)}`, rows = [];
    if (s.st >= 1) rows.push(['並び1つの確率', { calc: 'one', label: `$${r.seq.map(v => fr(v ? r.a : r.q, r.b)).join('\\cdot ')}$`, value: `$${fr(r.one, r.den)}$` }]);
    if (s.st >= 3) rows.push(['並び方の数', { calc: 'cnt', label: `$${cnt(r.n, r.k)}$`, value: `$${r.count}$` }]);
    if (s.st >= 4) rows.push(['○が $k$ 回の確率', { calc: 'all', label: `$${cnt(r.n, r.k)}${one}$`, value: `$${fr(r.N[r.k], r.den)}$` }]);
    return rows.length ? { rows } : null; },
  points: [
    '○が $k$ 回の並び1つの確率は、順番によらず $p^k(1-p)^{n-k}$。',
    '並びの数は、$n$ 回のうち○になる $k$ 回を選ぶ ${}_n\\mathrm{C}_k$ 通り。',
    '$n$ 回中ちょうど $k$ 回起こる確率は ${}_n\\mathrm{C}_k\\,p^k(1-p)^{n-k}$。'
  ],
  exercises: [
    { level: '基本', q: '赤玉1個と白玉3個が入った袋から1個取り出し、色を見て戻す。これを5回くり返すとき、赤玉がちょうど2回出る確率を求めよ。', hint: '赤が出る確率は $\\frac14$。白は何回出るか。',
      a: '<p>赤2回、白3回なので</p><p>${}_5\\mathrm{C}_2\\left(\\dfrac14\\right)^2\\left(\\dfrac34\\right)^3=10\\cdot\\dfrac{1}{16}\\cdot\\dfrac{27}{64}=\\dfrac{135}{512}$</p>' },
    { level: '基本', q: '東西と南北の道が格子状に通る町で、$\\mathrm{A}$ から東へ5区画、北へ3区画の所に $\\mathrm{B}$ がある。遠回りをせずに $\\mathrm{A}$ から $\\mathrm{B}$ へ行く道順は何通りか。また、$\\mathrm{A}$ から東へ2区画、北へ1区画の点 $\\mathrm{P}$ を通る道順は何通りか。', hint: '$\\mathrm{P}$ を通る道は「$\\mathrm{A}$ から $\\mathrm{P}$」と「$\\mathrm{P}$ から $\\mathrm{B}$」に分ける。',
      a: '<p>8歩のうち北へ進む3歩を選んで ${}_8\\mathrm{C}_3=56$（通り）</p><p>$\\mathrm{A}$ から $\\mathrm{P}$ は ${}_3\\mathrm{C}_1=3$ 通り。$\\mathrm{P}$ から $\\mathrm{B}$ は東へ3、北へ2なので ${}_5\\mathrm{C}_2=10$ 通り。よって $3\\times10=30$（通り）</p>' },
    { level: '標準', q: '数直線上の原点に点 $\\mathrm{Q}$ がある。硬貨を投げて、表なら正の向きに2、裏なら負の向きに1だけ動かす。硬貨を6回投げたとき、次の確率を求めよ。<br>(1) $\\mathrm{Q}$ が原点にある<br>(2) $\\mathrm{Q}$ の座標が5より大きい', hint: '表が $k$ 回のとき、座標は $2k-(6-k)$。',
      a: '<p>表が $k$ 回なら座標は $2k-(6-k)=3k-6$。動く順番によらず、表の回数だけで決まる。</p><p>(1) $3k-6=0$ から $k=2$。${}_6\\mathrm{C}_2\\left(\\dfrac12\\right)^6=\\dfrac{15}{64}$</p><p>(2) $3k-6>5$ から $k\\geqq 4$。$\\dfrac{{}_6\\mathrm{C}_4+{}_6\\mathrm{C}_5+{}_6\\mathrm{C}_6}{64}=\\dfrac{15+6+1}{64}=\\dfrac{11}{32}$</p>', show: { p: '1/2', n: 6, k: 2, st: 4 } },
    { level: '標準', q: '$\\mathrm{A}$ と $\\mathrm{B}$ が試合をくり返し、先に3勝したほうを優勝とする。1試合で $\\mathrm{A}$ が勝つ確率は $\\frac23$ で、引き分けはない。ちょうど4試合目で $\\mathrm{A}$ が優勝する確率を求めよ。', hint: '4試合目はどちらが勝つか。並べ替えられるのは何試合目までか。',
      a: '<p>3試合目までに $\\mathrm{A}$ が2勝1敗で、4試合目に $\\mathrm{A}$ が勝てばよい。</p><p>${}_3\\mathrm{C}_2\\left(\\dfrac23\\right)^2\\cdot\\dfrac13\\times\\dfrac23=\\dfrac49\\times\\dfrac23=\\dfrac{8}{27}$</p><p>${}_4\\mathrm{C}_3$ を使うと、3連勝で終わっている「○○○×」まで数えてしまう。</p>' },
    { level: '発展', q: '1個のさいころを20回投げる。1の目が $k$ 回出る確率を $P_k$ とするとき、$P_k$ が最大になる $k$ を求めよ。', hint: '$\\dfrac{P_k}{P_{k-1}}$ が $1$ より大きい間は増え続ける。',
      a: '<p>$P_k={}_{20}\\mathrm{C}_k\\left(\\dfrac16\\right)^k\\left(\\dfrac56\\right)^{20-k}$ から、$1\\leqq k\\leqq 20$ で</p><p>$\\dfrac{P_k}{P_{k-1}}=\\dfrac{20-k+1}{k}\\cdot\\dfrac{1/6}{5/6}=\\dfrac{21-k}{5k}$</p><p>これが $1$ より大きいのは $21-k>5k$、つまり $k<3.5$ のとき。よって $P_0<P_1<P_2<P_3$、$P_3>P_4>\\cdots$ となり、最大になるのは $k=3$。</p>' }
  ]
});
})();
