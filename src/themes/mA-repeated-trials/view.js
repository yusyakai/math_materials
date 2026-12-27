(() => {
const { C, clamp } = MA, M = MA.math['mA-repeated-trials'];
const S = s => M.solve(s);
const fr = (a, b) => { const [x, y] = M.red(a, b); return y === 1 ? String(x) : `\\frac{${x}}{${y}}`; };
const ox = q => q.map(v => v ? '○' : '×').join('');
const dec = v => v >= .0005 ? v.toFixed(3) : v.toFixed(5);
const LINE = '#cbd5e1', PALE = '#93b4f5';
MA.define({
  id: 'mA-repeated-trials', subject: 'A', unit: '場合の数と確率',
  title: '反復試行の確率と道順',
  lead: '成功（○）なら右へ、失敗（×）なら上へ1つ進む。同じ点に着く<b>道をいろいろ選んで</b>、変わるものと変わらないものを見つけよう。',
  params: [
    { key: 'j', label: '道の番号', name: '道の番号', min: 1, max: 20, step: 1, init: 2, marks: [1, 6, 10, 15, 20], show: (v, s) => `${v}\\ (\\text{全}${M.comb(s.n, s.k)}\\text{本})` },
    { key: 'k', label: '成功の回数 $k$', name: '成功の回数', min: 0, max: 6, step: 1, init: 2, marks: [0, 1, 2, 3, 4, 5, 6] },
    { key: 'n', label: '回数 $n$', name: '回数', min: 1, max: 6, step: 1, init: 4, marks: [1, 2, 3, 4, 5, 6] },
    { key: 'p', type: 'choice', label: '1回の成功の確率 $p$', init: '1/3', options: [['1/6', '$\\frac16$'], ['1/3', '$\\frac13$'], ['1/2', '$\\frac12$'], ['2/3', '$\\frac23$']] },
    { key: 'c', type: 'toggle', label: '各点までの道の本数を書く', init: false }
  ],
  normalize: s => { const k = Math.min(s.k, s.n); return { k, j: Math.min(s.j, M.comb(s.n, k)) }; },
  layout: 'row',
  plots: [
    { ratio: .74, title: '<b style="color:#d9480f">選んだ道</b>と同じ点に着く道（円の面積は確率に比例）',
      view: (s, w) => { const f = clamp(w / 34, 15, 24); return { x: [-.45, s.n + .42], y: [-.42, s.n + .42], equal: true, pad: [f * 1.2, f * 1.6, f * 1.3, f * .5] }; },
      handles: s => [{ x: s.k, y: s.n - s.k, name: '着く点', move: (x, y, q) => ({ k: clamp(Math.round((x + q.n - y) / 2), 0, q.n) }) }],
      draw(g, s) {
        const r = S(s), { n, k } = r, h = n - k, u = g.u, rad = i => .4 * Math.sqrt(r.P[i] / r.top), out = i => ({ fixed: true, anchor: 'l', dx: rad(i) * g.kx * (i ? .71 : 1) + 6 * u, dy: i ? -rad(i) * g.ky * .71 - 9 * u : 0 });
        for (let i = 0; i <= n; i++) for (let j = 0; i + j < n; j++) g.seg([i, j], [i + 1, j], { color: LINE, w: 2 }).seg([i, j], [i, j + 1], { color: LINE, w: 2 });
        for (let i = 0; i <= k; i++) if (h) g.seg([i, 0], [i, h], { color: PALE, w: 4 }); for (let j = 0; j <= h; j++) if (k) g.seg([0, j], [k, j], { color: PALE, w: 4 });
        r.P.forEach((v, i) => g.circle([i, n - i], rad(i), { fill: i === k ? C.max : C.main, fop: i === k ? .3 : .16, color: i === k ? C.max : C.main, w: i === k ? 2.6 : 1.4 }));
        g.poly(r.pts, { close: false, color: C.max, w: 7 });
        r.seq.forEach((v, i) => { const [x, y] = r.pts[i]; g.text(v ? x + .5 : x, v ? y : y + .5, v ? '○' : '×', { fixed: true, dx: v ? 0 : -14 * u, dy: v ? 15 * u : 0, color: C.max, bold: true, size: 1.05 }); });
        for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const end = i + j === n, on = i <= k && j <= h;
          if (s.c && i + j) g.text(i, j, M.comb(i + j, i) + (end ? '本' : ''), { ...(end ? out(i) : { fixed: true, anchor: 'l', dx: 7 * u, dy: -12 * u }), bold: true, size: end ? .95 : .85, color: end && i === k ? C.max : on ? C.main : C.gray });
          else if (end) g.text(i, j, `k=${i}`, { ...out(i), size: .9, bold: i === k, color: i === k ? C.max : C.gray });
          g.pt(i, j, { r: i === k && end ? 7 : 4, color: i === k && end ? C.max : on ? C.main : '#94a3b8' }); }
        g.pt(0, 0, { r: 6, color: C.ink });
        for (let i = 0; i <= n; i++) { g.text(i, 0, String(i), { fixed: true, dy: 19 * u, size: .8, color: '#334155' }); if (i) g.text(0, i, String(i), { fixed: true, anchor: 'r', dx: -11 * u, size: .8, color: '#334155' }); }
        const f = g.fs, X = g.w - 8, T = (t, y, o) => g.text(g.ux(X), g.uy(y), t, { fixed: true, anchor: 'r', ...o });
        T(ox(r.seq), f * 1.05, { color: C.max, bold: true, size: 1.3 });
        T(r.seq.map(v => fr(v ? r.a : r.q, r.b)).join('·'), f * 3.05, { color: C.ink });
        T(`= ${fr(r.one, r.den)}`, f * 5.3, { color: C.max, bold: true, secret: true });
        g.text(g.ux(X), 0, '成功 →', { fixed: true, anchor: 'r', dy: Math.max(rad(n) * g.ky + 12 * u, 38 * u), size: .8, color: '#334155' });
        g.text(0, n, '失敗 ↑', { fixed: true, anchor: 'm', dy: -Math.max(rad(0) * g.ky + 12 * u, 20 * u), size: .8, color: '#334155' });
      } },
    { ratio: .47, title: '棒の<b style="color:#d9480f">濃い1切れ</b>が、選んだ道の確率',
      view: (s, w) => { const f = clamp(w / 34, 15, 24); return { x: [-.6, s.n + .6], y: [0, S(s).top * 1.04], pad: [f * 1.7, 8, f * 3, 8] }; },
      draw(g, s) {
        const r = S(s), W = .39, one = r.one / r.den;
        r.P.forEach((v, i) => { const on = i === r.k, c = M.comb(r.n, i), t = v / c;
          g.rect(i - W, 0, 2 * W, v, { fill: on ? C.max : C.main, fop: on ? .22 : .2, color: on ? C.max : C.main, w: on ? 2.4 : 1.4 });
          if (on) g.rect(i - W, (s.j - 1) * t, 2 * W, one, { fill: C.max, fop: .95, color: 'none' });
          for (let q = 1; q < c; q++) if (t * g.ky > 4) g.seg([i - W, q * t], [i + W, q * t], { color: on ? C.max : C.main, w: 1 });
          g.text(i, v, dec(v), { fixed: true, dy: -g.fs * .75, size: .86, secret: true, bold: on, color: on ? C.max : C.main });
          g.text(i, 0, String(i), { fixed: true, dy: g.fs * .85, size: .95, bold: on, color: on ? C.max : C.ink }); });
        g.seg([g.x0, 0], [g.x1, 0], { color: C.ink, w: 2 }).text(r.n / 2, 0, '成功の回数 k', { fixed: true, dy: g.fs * 2.3, size: .85, color: '#334155' });
      } }
  ],
  thumb: { n: 5, k: 3, j: 4, p: '1/2' }, thumbPlot: 0,
  formula: s => { const r = S(s); return `$P(${r.k}\\text{回})={}_{${r.n}}\\mathrm{C}_{${r.k}}\\left(${fr(r.a, r.b)}\\right)^{${r.k}}\\left(${fr(r.q, r.b)}\\right)^{${r.n - r.k}}=${fr(r.N[r.k], r.den)}$`; },
  readout: s => { const r = S(s); return [
    ['選んだ道の確率', `${ox(r.seq)} は $${fr(r.one, r.den)}$`, C.max],
    ['同じ点に着く道', `$${r.count}$ 本`, C.main],
    [`$${r.k}$ 回成功する確率`, `$${r.count}\\times ${fr(r.one, r.den)}=${fr(r.N[r.k], r.den)}$（約 $${dec(r.P[r.k])}$）`, C.max]]; },
  cases: s => { const r = S(s), a = r.modes[0], b = r.modes[r.modes.length - 1], l = [
    a > 0 && { when: `$k<${a}$`, then: '成功がもう1回多いほうが起こりやすい', on: r.side === 0 },
    { when: `$k=${r.modes.join(',\\ ')}$`, then: `最も起こりやすい（$${fr(r.N[a], r.den)}$${a < b ? 'で並ぶ' : ''}）`, on: r.side === 1 },
    b < r.n && { when: `$k>${b}$`, then: '成功がもう1回少ないほうが起こりやすい', on: r.side === 2 }];
    return { groups: [{ title: '山のどこにいるか（現在地）', items: l.filter(Boolean) }] }; },
  questions: [
    { q: '$p=\\frac13$ で4回くり返す。「○○××」と「×○×○」では、どちらが起こりやすいだろう。動かす前に予想し、理由も考えよう。', set: { p: '1/3', n: 4, k: 2, j: 1 },
      a: '<b>同じ</b>。どちらも $\\frac13$ を2回、$\\frac23$ を2回かけるので $\\frac{4}{81}$。道が違うと<b>かける順番</b>だけが変わり、積は変わらない。同じ点に着く6本は、どれも右へ2つ・上へ2つ進む道だから。', show: { p: '1/3', n: 4, k: 2, j: 5 } },
    { q: '硬貨（$p=\\frac12$）を4回投げる。「○○○○」も「○×○×」も確率は同じ $\\frac1{16}$ なのに、「4回とも表」はめずらしく、「2回だけ表」はよく起こる。なぜだろう。', set: { p: '1/2', n: 4, k: 4, j: 1 },
      a: '着く道の<b>本数</b>が違うから。4回とも表の道は1本、2回だけ表の道は6本ある。「特定の並びになる確率」と「回数だけを決めたときの確率」は別のもの。', show: { p: '1/2', n: 4, k: 2, j: 2, c: true } },
    { q: '$p=\\frac13,\\ n=4$ のとき、1本の道として最も確率が高いのはどの道だろう。「結果をかくす」を押し、かけ算で確かめよう。その道が着く点は、棒グラフの頂上と同じだろうか。', set: { p: '1/3', n: 4, k: 4, j: 1 },
      a: '1本では「××××」の $\\frac{16}{81}$ が最大（失敗のほうが起こりやすいから）。しかし頂上は $k=0$ ではなく<b>$k=1$</b>。「○が1回」の道は1本 $\\frac{8}{81}$ と半分だが、4本あるので合計 $\\frac{32}{81}$ になる。確率の大きさは「1本の確率」と「本数」の<b>両方</b>で決まる。', show: { p: '1/3', n: 4, k: 1, j: 1 } },
    { q: '「結果をかくす」を押し、$n=5$ にして $p$ を4つとも試すと、棒グラフの頂上にどんな共通点があるだろう。それは $n=6$ でも成り立つだろうか。', set: { p: '1/2', n: 5, k: 0, j: 1 },
      a: '$n=5$ では、どの $p$ でも<b>同じ高さの頂上が2つ並ぶ</b>。$n=6$ では並ばない。となりの棒との比は $\\dfrac{P(k)}{P(k-1)}=\\dfrac{n-k+1}{k}\\cdot\\dfrac{p}{1-p}$ で、これが $1$ になるのは $k=(n+1)p$ のとき。$n=5$ では $6p$ が $1,2,3,4$ と整数になり、$n=6$ では $7p$ が整数にならない。', show: { p: '1/3', n: 5, k: 2, j: 1 } }
  ],
  explain: `<h3>1本の道の確率は、着く点だけで決まる</h3><p>各回の試行は独立なので、道の確率は1歩ごとの確率の積になる。点 $(k,\\ n-k)$ に着く道は、右へ $k$ 回、上へ $n-k$ 回進む。どの順に進んでも $p$ を $k$ 回、$1-p$ を $n-k$ 回かけるから</p><p>$$\\text{1本の道の確率}=p^k(1-p)^{n-k}$$</p>
<h3>道は何本あるか</h3><p>$n$ 歩のうち、右へ進む $k$ 歩が何歩目かを選べば道が1本決まる。だから道は $\{}_n\\mathrm{C}_k$ 本。これらは同時には起こらない（互いに排反）ので、足すと</p><p>$$P(k\\text{回成功})={}_n\\mathrm{C}_k\\,p^k(1-p)^{n-k}$$</p><p>「本数を書く」をオンにすると、どの点の本数も<b>左の点と下の点の和</b>になっている（辺の上の点は、となりが1つだけ）。1つ手前にいられるのは、その2か所だけだから。</p>
<h3>図と式の対応</h3><table><tr><th>図</th><th>式</th></tr><tr><td>棒の1切れ（1本の道）</td><td>$p^k(1-p)^{n-k}$</td></tr><tr><td>切れの数（道の本数）</td><td>$\{}_n\\mathrm{C}_k$</td></tr><tr><td>棒全体</td><td>$k$ 回成功する確率</td></tr></table>
<h3>つまずきやすい所</h3><ul><li>$\{}_n\\mathrm{C}_k$ のかけ忘れ。$p^k(1-p)^{n-k}$ だけでは、道1本分の確率にすぎない。</li><li>$(1-p)^{n-k}$ のかけ忘れ。「$k$ 回成功」は、残りの $n-k$ 回が<b>失敗すること</b>も含む。</li><li>「$n$ 回目に $k$ 度目の成功」のように最後が決まっている問題では、自由に並べ替えられるのは<b>手前の $n-1$ 回</b>だけ。</li><li>決まった大きさの町を「分かれ道で硬貨を投げて」進む問題では、端に着くと進む向きが1つに決まり、そこでは $\\frac12$ をかけない。道ごとに確率が変わるので、本数の比で答えてはいけない。</li></ul>`,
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
