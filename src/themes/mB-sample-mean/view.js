(() => {
const { C, num, clamp } = MA, M = MA.math['mB-sample-mean'];
const S = s => M.solve(s), FS = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
const eq = (v, d = 2) => (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '=' : '\\fallingdotseq ') + num(v, d);
/** 余白：上は名前の1行、下は目盛りの1行、左は縦の目盛り */
const pad = (w, h) => { const f = FS(w, h); return [f * 1.65, 12, f * 1.55, f * .7]; };
const XV = s => s.v === 'z' ? [-3.7, 3.7] : [.4, 6.6];
/** 横の目盛りを Z にするとき、位置を移し、高さは幅の縮みの逆数だけ高くする（面積は変わらない） */
const scale = (s, m, sd) => s.v === 'z' ? { T: x => (x - m) / sd, h: sd } : { T: x => x, h: 1 };
const draw = (g, s, o) => {
  const { D, m, sd, w, col } = o, { T, h } = scale(s, m, sd), top = g.y1, u = g.u, px = (T(w) - T(0)) * g.kx;
  for (const q of D) { if (!q.p) continue; const a = Math.max(g.x0, T(q.x - w / 2)), b = Math.min(g.x1, T(q.x + w / 2)); if (b <= a) continue; g.rect(a, 0, b - a, q.d * h, { fill: col, fop: .32, color: col, w: clamp(px * .06, .5, 1.8) }); }
  if (o.curve) g.fn(x => M.pdf(x, T(m), sd * (T(1) - T(0))), { color: C.min, w: 4, n: 400 });
  const c = T(m), e = T(m + sd), y = top * .955;
  g.seg([c, 0], [c, top], { color: C.accent, w: 2.6, dash: true });
  g.arrow([c, y], [e, y], { color: C.sub, w: 4, head: 6 }).seg([e, 0], [e, y], { color: C.sub, w: 1.8, dash: true });
  g.text(e, y, o.sdName, { fixed: true, anchor: 'l', dx: (o.grip ? 21 : 9) * u, color: C.sub, bold: true });
  g.text(c, top, o.mName, { fixed: true, anchor: 'm', dy: -g.fs * .85, color: C.accent, bold: true });
  if (o.head) g.text(g.x1, top, o.head, { fixed: true, anchor: 'r', dy: -g.fs * .85, color: C.min, bold: true });
  g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 });
  for (const k of s.v === 'z' ? [-3, -2, -1, 0, 1, 2, 3] : [1, 2, 3, 4, 5, 6]) { g.seg([k, 0], [k, g.uy(g.Y(0) + 5 * u)], { color: C.ink, w: 1.6 }); g.text(k, 0, String(k), { fixed: true, anchor: 'm', dy: g.fs * .95, size: .82, color: '#334155' }); }
};
const Z = s => s.v === 'z', st = (pop, n, v, c) => ({ pop, n, v, c });
MA.define({
  id: 'mB-sample-mean', subject: 'B', unit: '統計的な推測',
  title: '標本平均の分布',
  lead: '標本の大きさ $n$ を増やして、上の<b>母集団の形</b>が下の<b>標本平均の分布</b>にどこまで残るかを調べよう。',
  problem: s => `${{ flat: '1個のさいころを $n$ 回投げ、出た目の', skew: '数 $1$ の札が $6$ 枚、$2,3,4,5$ の札が $1$ 枚ずつある。復元抽出で $n$ 枚とり、数の', two: '数 $1,2,3,5,6$ の札が順に $5,4,2,1,4$ 枚ある。復元抽出で $n$ 枚とり、数の' }[s.pop]}平均を $\\overline{X}$ とする。$\\overline{X}$ の平均と標準偏差を求めよ。`,
  vary: '$n$（標本の大きさ）を $1$ から $30$ まで',
  params: [
    { key: 'pop', type: 'choice', pick: true, label: '母集団', init: 'flat', options: [['flat', 'さいころ'], ['skew', 'かたよる札'], ['two', '山が2つの札']] },
    { key: 'n', label: '$n$', name: '標本の大きさ', min: 1, max: 30, step: 1, init: 2, marks: [1, 4, 9, 16, 25] },
    { key: 'v', type: 'choice', label: '横軸', init: 'x', options: [['x', 'もとの値'], ['z', '標準化']] },
    { key: 'c', type: 'toggle', label: '正規分布の曲線を重ねる', init: false }
  ],
  layout: 'col',
  plots: [
    { ratio: .44, title: `<b style="color:${C.main}">母集団</b>の分布`,
      view: (s, w, h) => { const P = M.pop(s.pop), k = Z(s) ? P.sd : 1; return { x: XV(s), y: [0, Math.max(...P.P.map(q => q.p)) * k * 1.3], pad: pad(w, h) }; },
      draw(g, s) { const P = M.pop(s.pop); draw(g, s, { D: P.P.map(q => ({ ...q, d: q.p })), m: P.m, sd: P.sd, w: 1, col: C.main, mName: Z(s) ? '0' : '母平均 m', sdName: Z(s) ? '1' : 'σ' }); } },
    { ratio: .52, title: `<b style="color:${C.max}">標本平均</b> $\\overline{X}$ の分布　棒の<b>面積</b>が確率`,
      view: (s, w, h) => { const r = S(s), k = Z(s) ? r.se : 1; return { x: XV(s), y: [0, Math.max(r.peak, r.top) * k * 1.2], pad: pad(w, h) }; },
      handles: (s, g) => { const r = S(s); return Z(s) ? [] : [{ x: r.M.m + r.se, y: g.y1 * .955, name: '標本平均の標準偏差', move: (x, y, q) => { const k = M.pop(q.pop), d = Math.max(x - k.m, .05); return { n: clamp(Math.round(k.v / d ** 2), 1, 30) }; } }]; },
      draw(g, s) { const r = S(s), n = r.n;
        draw(g, s, { D: r.D, m: r.M.m, sd: r.se, w: 1 / n, col: C.max, curve: s.c, grip: !Z(s), head: s.c ? (Z(s) ? '曲線 N(0, 1)' : '曲線は正規分布') : '', mName: Z(s) ? '0' : 'E(\\bar{X})', sdName: Z(s) ? '1' : 'σ(\\bar{X})' }); } }
  ],
  thumb: st('two', 16, 'x', true), thumbPlot: 1,
  readout: s => { const r = S(s), P = r.M; return [
    ['母平均・母分散', `$m=${num(P.m)},\\ \\sigma^2=${{ flat: '\\tfrac{35}{12}', skew: '2', two: '4' }[s.pop]}$`, C.main],
    ['平均', `$E(\\overline{X})=${num(r.X.m)}$`, C.accent], ['標準偏差', `$\\sigma(\\overline{X})${eq(r.X.sd, 3)}$`, C.sub]]; },
  points: [
    '$E(\\overline X)=m$、$\\sigma(\\overline X)=\\dfrac{\\sigma}{\\sqrt n}$（母集団の形によらない）',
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
    { level: '発展', q: '$1$ 個のさいころを $n$ 回投げ、出た目の平均を $\\overline X$ とする。$1$ 回の目の平均は $\\dfrac72$、分散は $\\dfrac{35}{12}$ である。正規分布で近似して答えよ。<br>(1) $n=105$ のとき、$\\overline X$ が $3.25$ 以上 $3.75$ 以下になる確率を求めよ。<br>(2) その確率を $0.95$ 以上にするには、$n$ を少なくともいくつにすればよいか。<br>$P(0\\leqq Z\\leqq 1.5)=0.4332,\\ P(0\\leqq Z\\leqq 1.96)=0.475$ とする。', hint: '(1) $\\overline X$ の分散は $\\dfrac{35}{12}\\div 105$。(2) $0.25$ が標準偏差の $1.96$ 倍以上であればよい。',
      a: '<p>(1) 分散は $\\dfrac{35}{12\\cdot105}=\\dfrac1{36}$、標準偏差は $\\dfrac16$。$0.25\\div\\dfrac16=1.5$ より $P(-1.5\\leqq Z\\leqq 1.5)=2\\times0.4332=0.8664$</p><p>(2) $0.25\\geqq 1.96\\sqrt{\\dfrac{35}{12n}}$ より $n\\geqq\\left(\\dfrac{1.96}{0.25}\\right)^2\\cdot\\dfrac{35}{12}=179.2\\cdots$。よって少なくとも $180$。</p>' }
  ]
});
})();
