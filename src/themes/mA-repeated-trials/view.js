(() => {
const { C, clamp } = MA, M = MA.math['mA-repeated-trials'];
const S = s => M.solve(s);
const fr = (a, b) => { const [x, y] = M.red(a, b); return y === 1 ? String(x) : `\\frac{${x}}{${y}}`; };
const ox = q => q.map(v => v ? '○' : '×').join('');
const pw = (a, b, k) => k ? `\\left(${fr(a, b)}\\right)${k > 1 ? `^{${k}}` : ''}` : '';
const EYE = { '1/6': '1の目', '1/3': '3の倍数の目', '1/2': '偶数の目', '2/3': '3以上の目' };
const LINE = '#cbd5e1', PALE = '#93b4f5';
MA.define({
  id: 'mA-repeated-trials', subject: 'A', unit: '場合の数と確率',
  title: '反復試行の確率と道順',
  lead: '成功（○）なら右へ、失敗（×）なら上へ1つ進む。同じ点に着く<b>道をいろいろ選んで</b>、変わるものと変わらないものを見つけよう。',
  problem: s => `1個のさいころを $n$ 回投げるとき、${EYE[s.p]}がちょうど $k$ 回出る確率を求めよ。`,
  vary: '$n$（投げる回数）を $1$ から $6$ まで、$k$（その目が出る回数）を $0$ から $n$ まで',
  params: [
    { key: 'p', type: 'choice', pick: true, label: '○の目', init: '1/3', options: [['1/6', '1'], ['1/3', '3の倍数'], ['1/2', '偶数'], ['2/3', '3以上']] },
    { key: 'n', label: '投げる回数 $n$', name: '投げる回数', min: 1, max: 6, step: 1, init: 4, marks: [1, 2, 3, 4, 5, 6] },
    { key: 'k', label: '○の回数 $k$', name: '○の回数', min: 0, max: 6, step: 1, init: 2, marks: [0, 1, 2, 3, 4, 5, 6] },
    { key: 'j', label: '○×の並び（道）', name: '道の番号', min: 1, max: 20, step: 1, init: 2, show: (v, s) => `\\text{${ox(S(s).seq)}}` },
    { key: 'c', type: 'toggle', label: '各点までの道の本数を書く', init: false }
  ],
  normalize: s => { const k = Math.min(s.k, s.n); return { k, j: Math.min(s.j, M.comb(s.n, k)) }; },
  layout: 'row',
  plots: [
    { ratio: .56, title: '○（その目が出た回）は右へ、×は上へ進む',
      view: (s, w) => { const f = clamp(w / 34, 15, 24); return { x: [-.2, s.n + .2], y: [-.2, s.n + .2], equal: true, pad: [f * 1.2, f * 3.4, f * 1.8, f * 1.6] }; },
      handles: s => [{ x: s.k, y: s.n - s.k, name: '着く点', move: (x, y, q) => ({ k: clamp(Math.round((x + q.n - y) / 2), 0, q.n) }) }],
      draw(g, s) {
        const r = S(s), { n, k } = r, h = n - k, u = g.u, out = { fixed: true, anchor: 'l', dx: 10 * u, dy: -14 * u };
        for (let i = 0; i <= n; i++) for (let j = 0; i + j < n; j++) g.seg([i, j], [i + 1, j], { color: LINE, w: 2 }).seg([i, j], [i, j + 1], { color: LINE, w: 2 });
        for (let i = 0; i <= k; i++) if (h) g.seg([i, 0], [i, h], { color: PALE, w: 4 }); for (let j = 0; j <= h; j++) if (k) g.seg([0, j], [k, j], { color: PALE, w: 4 });
        g.poly(r.pts, { close: false, color: C.max, w: 7 });
        if (!s.c || g.kx > 40) r.seq.forEach((v, i) => { const [x, y] = r.pts[i]; g.text(v ? x + .5 : x, v ? y : y + .5, v ? '○' : '×', { fixed: true, dx: v ? 0 : -14 * u, dy: v ? 15 * u : 0, color: C.max, bold: true, size: 1.1 }); });
        for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const end = i + j === n, me = end && i === k, on = i <= k && j <= h;
          if (s.c && i + j) g.text(i, j, M.comb(i + j, i) + (me ? '本' : ''), { ...(me ? { ...out, dx: 21 * u } : end ? out : { fixed: true, anchor: 'l', dx: 7 * u, dy: -12 * u }), bold: true, size: end ? 1 : .85, color: me ? C.max : on ? C.main : C.gray });
          else if (me) g.text(i, j, 'k 回', { ...out, dx: 21 * u, bold: true, color: C.max });
          g.pt(i, j, { r: me ? 9 : 4, color: me ? C.max : on ? C.main : '#94a3b8' }); }
        g.pt(0, 0, { r: 6, color: C.ink });
      } },
    { ratio: .34, title: '○が $k$ 回の確率。<b style="color:#d9480f">濃い1切れ</b>は太い道の分',
      view: (s, w) => { const f = clamp(w / 34, 15, 24); return { x: [-.6, s.n + .6], y: [0, S(s).top * 1.04], pad: [f * .6, 8, f * 1.8, 8] }; },
      draw(g, s) {
        const r = S(s), W = .39, one = r.one / r.den;
        r.P.forEach((v, i) => { const on = i === r.k, c = M.comb(r.n, i), t = v / c;
          g.rect(i - W, 0, 2 * W, v, { fill: on ? C.max : C.main, fop: on ? .22 : .2, color: on ? C.max : C.main, w: on ? 2.4 : 1.4 });
          if (on) g.rect(i - W, (s.j - 1) * t, 2 * W, one, { fill: C.max, fop: .95, color: 'none' });
          for (let q = 1; q < c; q++) if (t * g.ky > 4) g.seg([i - W, q * t], [i + W, q * t], { color: on ? C.max : C.main, w: 1 });
          g.text(i, 0, (i ? '' : 'k=') + i, { fixed: true, dx: i ? 0 : -g.fs * .5, dy: g.fs * .95, bold: on, color: on ? C.max : C.ink }); });
        g.seg([g.x0, 0], [g.x1, 0], { color: C.ink, w: 2 });
      } }
  ],
  thumb: { n: 5, k: 3, j: 4, p: '1/2' }, thumbPlot: 0,
  table: (s, on) => { const r = S(s), one = `${pw(r.a, r.b, r.k)}${pw(r.q, r.b, r.n - r.k)}`;
    return { rows: [
      ['太い道の確率', { calc: 'one', label: `$${r.seq.map(v => fr(v ? r.a : r.q, r.b)).join('\\cdot ')}$`, value: `$${fr(r.one, r.den)}$` }],
      ['道の本数', { calc: 'cnt', label: `$\{}_{${r.n}}\\mathrm{C}_{${r.k}}$`, value: `$${r.count}$` }],
      ['○が $k$ 回の確率', { calc: 'all', label: `$\{}_{${r.n}}\\mathrm{C}_{${r.k}}${one}$`, value: `$${fr(r.N[r.k], r.den)}$` }]],
      note: on('one') ? '太い道の確率は、○と×の順番を変えても同じ。' : '' }; },
  points: [
    '1回の確率が $p$ の道1本の確率は、順番によらず $p^k(1-p)^{n-k}$。',
    '道の本数は、$n$ 回のうち○の $k$ 回を選ぶ ${}_n\\mathrm{C}_k$ 本。',
    '$n$ 回中ちょうど $k$ 回起こる確率は ${}_n\\mathrm{C}_k\\,p^k(1-p)^{n-k}$。'
  ],
  exercises: [
    { level: '基本', q: '赤玉1個と白玉3個が入った袋から1個取り出し、色を見て戻す。これを5回くり返すとき、赤玉がちょうど2回出る確率を求めよ。', hint: '赤が出る確率は $\\frac14$。白は何回出るか。',
      a: '<p>赤2回、白3回なので</p><p>${}_5\\mathrm{C}_2\\left(\\dfrac14\\right)^2\\left(\\dfrac34\\right)^3=10\\cdot\\dfrac{1}{16}\\cdot\\dfrac{27}{64}=\\dfrac{135}{512}$</p>' },
    { level: '基本', q: '東西と南北の道が格子状に通る町で、$\\mathrm{A}$ から東へ5区画、北へ3区画の所に $\\mathrm{B}$ がある。遠回りをせずに $\\mathrm{A}$ から $\\mathrm{B}$ へ行く道順は何通りか。また、$\\mathrm{A}$ から東へ2区画、北へ1区画の点 $\\mathrm{P}$ を通る道順は何通りか。', hint: '$\\mathrm{P}$ を通る道は「$\\mathrm{A}$ から $\\mathrm{P}$」と「$\\mathrm{P}$ から $\\mathrm{B}$」に分ける。',
      a: '<p>8歩のうち北へ進む3歩を選んで ${}_8\\mathrm{C}_3=56$（通り）</p><p>$\\mathrm{A}$ から $\\mathrm{P}$ は ${}_3\\mathrm{C}_1=3$ 通り。$\\mathrm{P}$ から $\\mathrm{B}$ は東へ3、北へ2なので ${}_5\\mathrm{C}_2=10$ 通り。よって $3\\times10=30$（通り）</p>' },
    { level: '標準', q: '数直線上の原点に点 $\\mathrm{Q}$ がある。硬貨を投げて、表なら正の向きに2、裏なら負の向きに1だけ動かす。硬貨を6回投げたとき、次の確率を求めよ。<br>(1) $\\mathrm{Q}$ が原点にある<br>(2) $\\mathrm{Q}$ の座標が5より大きい', hint: '表が $k$ 回のとき、座標は $2k-(6-k)$。',
      a: '<p>表が $k$ 回なら座標は $2k-(6-k)=3k-6$。動く順番によらず、表の回数だけで決まる。</p><p>(1) $3k-6=0$ から $k=2$。${}_6\\mathrm{C}_2\\left(\\dfrac12\\right)^6=\\dfrac{15}{64}$</p><p>(2) $3k-6>5$ から $k\\geqq 4$。$\\dfrac{{}_6\\mathrm{C}_4+{}_6\\mathrm{C}_5+{}_6\\mathrm{C}_6}{64}=\\dfrac{15+6+1}{64}=\\dfrac{11}{32}$</p>', show: { p: '1/2', n: 6, k: 2, j: 1 } },
    { level: '標準', q: '$\\mathrm{A}$ と $\\mathrm{B}$ が試合をくり返し、先に3勝したほうを優勝とする。1試合で $\\mathrm{A}$ が勝つ確率は $\\frac23$ で、引き分けはない。ちょうど4試合目で $\\mathrm{A}$ が優勝する確率を求めよ。', hint: '4試合目はどちらが勝つか。並べ替えられるのは何試合目までか。',
      a: '<p>3試合目までに $\\mathrm{A}$ が2勝1敗で、4試合目に $\\mathrm{A}$ が勝てばよい。</p><p>${}_3\\mathrm{C}_2\\left(\\dfrac23\\right)^2\\cdot\\dfrac13\\times\\dfrac23=\\dfrac49\\times\\dfrac23=\\dfrac{8}{27}$</p><p>${}_4\\mathrm{C}_3$ を使うと、3連勝で終わっている「○○○×」まで数えてしまう。</p>' },
    { level: '発展', q: '1個のさいころを20回投げる。1の目が $k$ 回出る確率を $P_k$ とするとき、$P_k$ が最大になる $k$ を求めよ。', hint: '$\\dfrac{P_k}{P_{k-1}}$ が $1$ より大きい間は増え続ける。',
      a: '<p>$P_k={}_{20}\\mathrm{C}_k\\left(\\dfrac16\\right)^k\\left(\\dfrac56\\right)^{20-k}$ から、$1\\leqq k\\leqq 20$ で</p><p>$\\dfrac{P_k}{P_{k-1}}=\\dfrac{20-k+1}{k}\\cdot\\dfrac{1/6}{5/6}=\\dfrac{21-k}{5k}$</p><p>これが $1$ より大きいのは $21-k>5k$、つまり $k<3.5$ のとき。よって $P_0<P_1<P_2<P_3$、$P_3>P_4>\\cdots$ となり、最大になるのは $k=3$。</p>' }
  ]
});
})();
