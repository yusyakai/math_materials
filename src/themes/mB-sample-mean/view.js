(() => {
const { C, num, clamp } = MA, M = MA.math['mB-sample-mean'];
const S = s => M.solve(s), FS = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
const eq = (v, d = 2) => (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '=' : '\\fallingdotseq ') + num(v, d), eqT = v => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-7 ? '=' : '≒') + num(v);
/** 余白：上は名前の1行、下は目盛りの1行、左は縦の目盛り */
const pad = (w, h) => { const f = FS(w, h); return [f * 1.65, 12, f * 1.55, f * 2.3]; };
const XV = s => s.v === 'z' ? [-3.7, 3.7] : [.4, 6.6];
/** 横の目盛りを Z にするとき、位置を移し、高さは幅の縮みの逆数だけ高くする（面積は変わらない） */
const scale = (s, m, sd) => s.v === 'z' ? { T: x => (x - m) / sd, h: sd } : { T: x => x, h: 1 };
const draw = (g, s, o) => {
  const { D, m, sd, w, col } = o, { T, h } = scale(s, m, sd), top = g.y1, u = g.u, st = g._step(g.ky, 30 + g.fs), px = (T(w) - T(0)) * g.kx;
  for (let i = 0; i * st <= top; i++) { g.seg([g.x0, i * st], [g.x1, i * st], { color: '#e2e8f0', w: 1.2 }); if (i) g.text(g.x0, i * st, num(i * st, 3), { fixed: true, anchor: 'r', dx: -7, size: .8, color: '#334155' }); }
  let base = 0, foot = 0;
  for (const q of D) { if (!q.p) continue; const a = Math.max(g.x0, T(q.x - w / 2)), b = Math.min(g.x1, T(q.x + w / 2)); if (b <= a) continue; g.rect(a, 0, b - a, q.d * h, { fill: col, fop: .32, color: col, w: clamp(px * .06, .5, 1.8) });
    if (o.names) { g.text(T(q.x), q.d * h, q.name, { fixed: true, anchor: 'm', dy: -g.fs * .62, size: .88, color: col, bold: true }); const up = g.uy(g.Y(q.d * h) - g.fs * 1.25), hit = x => Math.abs(T(q.x) - x) * g.kx < g.fs * 1.5; if (hit(T(m))) base = up; if (hit(T(m + sd))) foot = up; } }
  if (o.curve) g.fn(x => M.pdf(x, T(m), sd * (T(1) - T(0))), { color: C.min, w: 4, n: 400 });
  const c = T(m), e = T(m + sd), y = top * .955;
  g.seg([c, base], [c, top], { color: C.accent, w: 2.6, dash: true });
  g.arrow([c, y], [e, y], { color: C.sub, w: 4, head: 6 }).seg([e, foot], [e, y], { color: C.sub, w: 1.8, dash: true });
  const tight = o.grip && g.X(e) + 21 * u + g.fs * 7.2 > g.w; // 右に入らないときは数だけにする
  g.text(e, y, tight ? o.sdName.replace(/^標準偏差=?/, '') : o.sdName, { fixed: true, anchor: 'l', dx: (o.grip ? 21 : 9) * u, color: C.sub, bold: true });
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
  params: [
    { key: 'pop', type: 'choice', label: '母集団の形', init: 'flat', options: [['flat', '平ら（さいころ）'], ['skew', 'かたよる'], ['two', '山が2つ']] },
    { key: 'n', label: '標本の大きさ $n$', name: '標本の大きさ', min: 1, max: 30, step: 1, init: 2, marks: [1, 4, 9, 16, 25] },
    { key: 'v', type: 'choice', label: '横の目盛り', init: 'x', options: [['x', 'もとの値'], ['z', '標準化した値']] },
    { key: 'c', type: 'toggle', label: '正規分布の曲線を重ねる', init: false }
  ],
  layout: 'col',
  plots: [
    { ratio: .52, title: `<b style="color:${C.main}">母集団</b>から1個取り出した値 $X$ の分布（棒の上の数は確率）`,
      view: (s, w, h) => { const P = M.pop(s.pop), k = Z(s) ? P.sd : 1; return { x: XV(s), y: [0, Math.max(...P.P.map(q => q.p)) * k * 1.42], pad: pad(w, h) }; },
      draw(g, s) { const P = M.pop(s.pop), g0 = (a, b) => b ? g0(b, a % b) : a;
        draw(g, s, { D: P.P.map((q, i) => { const d = g0(P.w[i], P.N) || 1; return { ...q, d: q.p, name: `${P.w[i] / d}/${P.N / d}` }; }), m: P.m, sd: P.sd, w: 1, col: C.main, names: true, mName: Z(s) ? '平均 0' : `母平均 m=${num(P.m)}`, sdName: Z(s) ? 'σ が 1' : `σ${eqT(P.sd)}` }); } },
    { ratio: .66, title: `<b style="color:${C.max}">標本平均</b> $\\overline{X}$ の分布（棒の<b>面積</b>が確率。面積の合計は $1$）`,
      view: (s, w, h) => { const r = S(s), k = Z(s) ? r.se : 1; return { x: XV(s), y: [0, Math.max(r.peak, r.top) * k * 1.2], pad: pad(w, h) }; },
      handles: (s, g) => { const r = S(s); return Z(s) ? [] : [{ x: r.M.m + r.se, y: g.y1 * .955, name: '標本平均の標準偏差', move: (x, y, q) => { const k = M.pop(q.pop), d = Math.max(x - k.m, .05); return { n: clamp(Math.round(k.v / d ** 2), 1, 30) }; } }]; },
      draw(g, s) { const r = S(s), n = r.n;
        draw(g, s, { D: r.D, m: r.M.m, sd: r.se, w: 1 / n, col: C.max, curve: s.c, grip: !Z(s), head: s.c ? (Z(s) ? '曲線 N(0, 1)' : '曲線は正規分布') : '', mName: `平均 ${Z(s) ? 0 : num(r.X.m)}`, sdName: Z(s) ? 'σ/√n が 1' : `標準偏差${eqT(r.X.sd)}` }); } }
  ],
  thumb: st('two', 16, 'x', true), thumbPlot: 1,
  formula: s => { const n = s.n, b = n === 1 ? 'X_1' : `\\dfrac{X_1+${n === 2 ? '' : n === 3 ? 'X_2+' : '\\cdots+'}X_{${n}}}{${n}}`; return Z(s) ? `$Z=\\dfrac{\\overline{X}-${num(M.pop(s.pop).m)}}{\\sigma/\\sqrt{${n}}}$` : `$\\overline{X}=${b}$`; },
  readout: s => { const r = S(s), P = r.M, V = { flat: '\\tfrac{35}{12}', skew: '2', two: '4' }[s.pop], R = [
    ['母平均・母分散', `$m=${num(P.m)},\\ \\sigma^2=${V}$`, C.main], ['$\\overline{X}$ の平均', `$${num(r.X.m)}$`, C.accent],
    ['$\\overline{X}$ の標準偏差', `$${num(r.X.sd, 3)}$（母集団の $${num(r.X.sd / P.sd * 100, 1)}$ ％）`, C.sub], ['$\\overline{X}$ がとる値', `$${(s.pop === 'skew' ? 4 : 5) * s.n + 1}$ 通り、間隔 $${s.n === 1 ? 1 : `\\tfrac{1}{${s.n}}`}$`, C.max]];
    if (s.c) R.push(['棒と曲線のずれ（最大）', `曲線の頂上の高さの $${num(r.gap * 100, 1)}$ ％`, C.min]); return R; },
  questions: [
    { q: 'さいころの目は $1$ から $6$ までどれも同じ確率で、分布は平ら。では、$2$ 個投げたときの目の<b>平均</b>の分布も平らになるだろうか。形を予想して、かいてみよう。', set: st('flat', 1, 'x', false),
      a: '平らではなく、中央が高い<b>三角形</b>になる。平均が $1$ になる目の出方は $(1,1)$ の $1$ 通りだけだが、平均が $3.5$ になるのは $(1,6),(2,5),\\cdots,(6,1)$ の $6$ 通りある。大きい目と小さい目が<b>打ち消し合う</b>組が多いので、真ん中に集まる。', show: st('flat', 2, 'x', false) },
    { q: '「山が2つ」の母集団で $n=2$ にすると、山はいくつになるだろう。$n$ をもっと増やすと、山の数はどうなっていくだろう。', set: st('two', 1, 'x', false),
      a: '$n=2$ では山は <b>$3$ つ</b>。「$2$ 個とも小さい値」「小さい値と大きい値が $1$ 個ずつ」「$2$ 個とも大きい値」に対応する。$n=3$ では $4$ つ、$n=4$ では $5$ つと、混ざり方の種類が増えるのでいったん増える。さらに $n$ を増やすと、となりの山どうしがつながり、$n=9$ からは<b>山が $1$ つ</b>になる。標準化した目盛りで見ると、正規分布の曲線にそろっていくのが分かる。', show: st('two', 16, 'z', true) },
    { q: '「かたよる」母集団では、いちばん出やすい値は $1$。$n$ を増やしていくと、$\\overline{X}$ の山の<b>頂上</b>と、$\\overline{X}$ の<b>平均</b>は、それぞれどう動くだろう。', set: st('skew', 1, 'x', false),
      a: '頂上は $1$ から離れて $2$ のすぐ近くへ移るが、平均は<b>はじめから $2$ のまま動かない</b>。左右のゆがみが取れて、頂上が平均に追いついたと見ることができる。ただし、ゆがみの強い母集団ほど曲線に合うまでに大きい $n$ がいる。$n=30$ でも、頂上はまだ少し左にある。', show: st('skew', 30, 'x', true) },
    { q: '「山が2つ」の母集団で $n=4$ のとき、紫の矢印（標準偏差）の長さは $1$。これを<b>半分</b>の $0.5$ にするには、$n$ をいくつにすればよいだろう。$8$ で足りるだろうか。スライダーを動かす前に、$n$ の値を予想しよう。', set: st('two', 4, 'x', false),
      a: '$8$ では足りず（約 $0.71$）、<b>$n=16$</b> が必要。標準偏差は $\\dfrac{\\sigma}{\\sqrt n}$ なので、半分にするには $n$ を $4$ 倍、$\\dfrac13$ にするには $9$ 倍にする。精度を上げるほど、必要な標本は急に増える。', show: st('two', 16, 'x', false) }
  ],
  explain: `<h3>中心は動かず、幅だけが $\\dfrac{1}{\\sqrt n}$ になる</h3><p>母平均 $m$、母標準偏差 $\\sigma$ の母集団から、大きさ $n$ の標本 $X_1,\\ X_2,\\ \\cdots,\\ X_n$ を無作為に（復元抽出で）とる。どの $X_i$ も母集団と同じ分布に従うから</p>
<p>$$E(\\overline X)=\\dfrac{1}{n}(m+m+\\cdots+m)=m$$</p><p>$X_i$ は互いに独立なので、合計の分散は分散の和 $n\\sigma^2$。それを $n$ で割るので、分散は $\\dfrac{1}{n^2}$ 倍になり</p><p>$$V(\\overline X)=\\dfrac{1}{n^2}\\cdot n\\sigma^2=\\dfrac{\\sigma^2}{n},\\qquad \\sigma(\\overline X)=\\dfrac{\\sigma}{\\sqrt n}$$</p><p>この2つは、母集団の形にも $n$ の大きさにもよらず<b>いつでも</b>成り立つ。</p>
<h3>$n$ が大きいと、形は正規分布に近づく</h3><p>$n$ が大きいとき、母集団がどんな形でも、$\\overline X$ の分布は正規分布 $N\\!\\left(m,\\ \\dfrac{\\sigma^2}{n}\\right)$ とほぼ同じとみなせる。標準化した目盛りは、細くなる山を $\\dfrac{\\sqrt n}{\\sigma}$ 倍に引きのばして幅をそろえた図で、<b>形の変化だけ</b>を見ることができる。棒と曲線の高さのずれの最大（曲線の頂上の高さに対する割合）は次のとおり。</p>
<table><tr><th>母集団</th><th>$n=2$</th><th>$n=5$</th><th>$n=10$</th><th>$n=30$</th></tr><tr><td>平ら</td><td>$8.3$ ％</td><td>$3.1$ ％</td><td>$1.6$ ％</td><td>$0.5$ ％</td></tr><tr><td>山が2つ</td><td>$61.2$ ％</td><td>$18.7$ ％</td><td>$6.0$ ％</td><td>$2.5$ ％</td></tr><tr><td>かたよる</td><td>$119.8$ ％</td><td>$33.0$ ％</td><td>$8.5$ ％</td><td>$4.7$ ％</td></tr></table>
<h3>つまずきやすい所</h3><ul><li>$n$ を増やしても<b>母集団の分布は変わらない</b>。正規分布に近づくのは、標本を何度もとり直したときの「平均の値」の分布。</li><li>$N(m,\\ \\sigma^2/n)$ の2番目は<b>分散</b>。標準化で割るのは標準偏差 $\\dfrac{\\sigma}{\\sqrt n}$。</li><li>山が高くなるのは確率が増えたからではない。棒の幅が $\\dfrac1n$ と細くなるので、面積を $1$ に保つために「確率 ÷ 棒の幅」を高さにしている。</li><li>縦の目盛りは $n$ に合わせて変わる。高さは左の数字で読む。</li></ul>`,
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
