(() => {
const { C, num, clamp } = MA, M = MA.math['mB-hypothesis'];
const key = n => 'x' + n, X = s => s[key(s.n)], S = s => M.solve({ n: s.n, x: X(s), side: s.side, lv: s.lv });
const FS = w => clamp(w / 34, 15, 24), pad = w => { const f = FS(w); return [f * .5, 10, f * 2.1, 10]; };
const eq = v => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-7 ? '=' : '\\fallingdotseq ') + num(v);
const near = (n, v) => clamp(Math.round(v), .3 * n, .7 * n);
const at = (n, x, side = 'two', lv = 5) => ({ n, [key(n)]: x, side, lv });
const GRIP = .62; // 動かす点の高さ（枠の高さに対する割合）。軸の目盛りに重ねない
const Zmax = 5, marks = { 50: [18, 25, 32], 100: [40, 50, 60], 200: [86, 100, 114], 400: [180, 200, 220] };
const base = (g, ticks) => { g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 }); for (const [x, t] of ticks) g.seg([x, 0], [x, g.uy(g.Y(0) + 6 * g.u)], { color: C.ink, w: 1.6 }).text(x, 0, t, { fixed: true, dy: g.fs * 1.25, color: '#334155' }); };
MA.define({
  id: 'mB-hypothesis', subject: 'B', unit: '統計的な推測',
  title: '仮説検定と棄却域',
  lead: 'コインを $n$ 回投げたら表が $X$ 回出た。「表の出る確率は $\\dfrac12$」という仮説を<b>疑ってよいのは、どこから</b>だろう。',
  problem: s => `硬貨を $n$ 回投げると、表が $X$ 回出た。表の出る確率 $p$ は $\\frac12$ ${s.side === 'two' ? 'ではない' : 'より大きい'}と判断してよいか。有意水準 $${s.lv}\\%$ で${s.side === 'two' ? '両側' : '片側'}検定せよ。`,
  vary: '$X$（表の出た回数）、$n$（投げた回数）',
  params: [
    { key: 'side', type: 'choice', pick: true, label: '検定', init: 'two', options: [['two', '両側'], ['right', '片側（右）']] },
    ...M.NS.map(n => ({ key: key(n), label: '$X$', name: '表の回数', min: .3 * n, max: .7 * n, step: 1, init: .56 * n, marks: marks[n], when: s => s.n === n })),
    { key: 'n', type: 'choice', label: '$n$', init: 100, options: M.NS.map(n => [n, `$${n}$`]), onset: (v, s) => ({ [key(v)]: near(v, X(s) / s.n * v) }) },
    { key: 'lv', type: 'choice', label: '有意水準', init: 5, options: [[5, '$5\\%$'], [1, '$1\\%$']] }
  ],
  layout: 'row',
  plots: [
    { ratio: .47, title: '標準化した $z$ の分布と<b style="color:#d9480f">棄却域</b>',
      view: (s, w) => ({ x: [-5.2, 5.2], y: [0, .5], pad: pad(w) }),
      handles: s => [{ x: clamp(S(s).z, -Zmax, Zmax), y: GRIP * .5, name: '表の回数', move: (x, y, q) => ({ [key(q.n)]: near(q.n, q.n / 2 + x * Math.sqrt(q.n) / 2) }) }],
      draw(g, s) {
        const r = S(s), f = g.fs, u = g.u, two = s.side === 'two', out = Math.abs(r.z) > Zmax, z = clamp(r.z, -Zmax, Zmax), sides = two ? [-1, 1] : [1];
        g.area(M.pdf, () => 0, two ? -r.c : g.x0, r.c, { fill: C.main, fop: .13 });
        for (const e of sides) {
          g.vband(e > 0 ? r.c : g.x0, e > 0 ? g.x1 : -r.c, { fill: C.max, fop: .1 });
          g.area(M.pdf, () => 0, e > 0 ? r.c : g.x0, e > 0 ? g.x1 : -r.c, { fill: C.max, fop: .75 });
          g.seg([e * r.c, 0], [e * r.c, .3], { color: C.max, w: 2.6, dash: true });
        }
        g.fn(M.pdf, { color: C.main, w: 4 });
        base(g, [[0, '0']]);
        for (const e of sides) {
          g.seg([e * r.c, 0], [e * 5.05, 0], { color: C.max, w: 7 }).pt(e * r.c, 0, { color: C.max, r: 6, open: true });
          g.text(e * r.c, 0, num(e * r.c), { fixed: true, dy: 1.25 * f, color: C.max, bold: true });
          const d = e * z, t = d > 2.3 && d < 3.9 ? Math.min(d + .85, 4.6) : 3.2; // 確率の文字は、データの線をよけて置く
          g.text(e * t, .075, two ? (s.lv === 5 ? '2.5%' : '0.5%') : `${s.lv}%`, { fixed: true, color: C.max, bold: true });
        }
        const lt = Math.abs(z) > 3.6;
        g.seg([z, 0], [z, .435], { color: C.accent, w: 4 }).pt(z, 0, { color: C.accent, r: 7, open: !r.reject }).pt(z, GRIP * .5, { color: C.accent, r: 8 });
        if (out) g.arrow([z - Math.sign(z) * .9, .4], [z, .4], { color: C.accent, w: 3 });
        g.text(z, .468, `z${out ? '（図の外）' : ''}`, { fixed: true, anchor: lt ? (z > 0 ? 'r' : 'l') : 'm', dx: lt ? Math.sign(z) * 6 * u : 0, color: C.accent, bold: true });
      } },
    { ratio: .47, title: '$p=\\frac12$ のときの $X$ の分布と<b style="color:#d9480f">棄却域</b>',
      view: (s, w) => ({ x: [.27 * s.n, .73 * s.n], y: [0, M.pmf(s.n, s.n / 2) * 1.26], pad: pad(w) }),
      handles: (s, g) => [{ x: X(s), y: GRIP * g.y1, name: '表の回数', move: (x, y, q) => ({ [key(q.n)]: near(q.n, x) }) }],
      draw(g, s) {
        const r = S(s), n = s.n, f = g.fs, two = s.side === 'two', x = r.x, top = g.y1;
        if (r.hi - .5 < g.x1) g.vband(r.hi - .5, g.x1, { fill: C.max, fop: .1 }); if (two) g.vband(g.x0, r.lo + .5, { fill: C.max, fop: .1 });
        for (let k = Math.ceil(g.x0 + .5); k <= g.x1 - .5; k++) { const on = k >= r.hi || (two && k <= r.lo), c = on ? C.max : C.main; g.rect(k - .5, 0, 1, M.pmf(n, k), { fill: c, fop: on ? .75 : .28, color: c, w: clamp(g.kx * .1, .3, 1.4) }); }
        g.fn(v => M.pdf(v, r.m, r.sd), { color: C.main, w: 2.6 });
        for (const b of two ? [r.lo + .5, r.hi - .5] : [r.hi - .5]) g.seg([b, 0], [b, top * .86], { color: C.max, w: 2.4, dash: true });
        base(g, [[n / 2, String(n / 2)]]);
        g.seg([r.hi - .5, 0], [g.x1, 0], { color: C.max, w: 7 }); if (two) g.seg([g.x0, 0], [r.lo + .5, 0], { color: C.max, w: 7 });
        g.text(r.hi, 0, String(r.hi), { fixed: true, dy: 1.25 * f, color: C.max, bold: true, secret: true }); if (two) g.text(r.lo, 0, String(r.lo), { fixed: true, dy: 1.25 * f, color: C.max, bold: true, secret: true });
        const e = x > .64 * n ? 'r' : x < .36 * n ? 'l' : 'm';
        g.seg([x, 0], [x, top * .87], { color: C.accent, w: 4 }).pt(x, 0, { color: C.accent, r: 7, open: !r.reject }).pt(x, GRIP * top, { color: C.accent, r: 8 });
        g.text(x, top * .935, 'X', { fixed: true, anchor: e, dx: e === 'r' ? 8 : e === 'l' ? -8 : 0, color: C.accent, bold: true });
      } }
  ],
  thumb: at(100, 62), thumbPlot: 0,
  readout: s => { const r = S(s), two = s.side === 'two'; return [
    ['標準化した値', `$z${eq(r.z)}$`, C.accent], ['棄却域', `$${two ? '|z|' : 'z'}>${r.c}$`, C.max]]; },
  cases: s => { const r = S(s), v = s.side === 'two' ? '|z|' : 'z'; return [
    { when: `$${v}>${r.c}$`, then: `棄却する。$p${s.side === 'two' ? '\\neq' : '>'}\\frac12$ と判断してよい`, on: r.reject },
    { when: `$${v}\\leqq ${r.c}$`, then: `棄却できない。$p${s.side === 'two' ? '\\neq' : '>'}\\frac12$ とは判断できない`, on: !r.reject }]; },
  points: [
    '帰無仮説「$p=\\dfrac12$」のもとで $z=\\dfrac{X-np}{\\sqrt{np(1-p)}}$ は、ほぼ $N(0,\\ 1)$ に従う。',
    '両側検定の棄却域：$5\\%$ は $|z|>1.96$、$1\\%$ は $|z|>2.58$',
    '片側検定（右）の棄却域：$5\\%$ は $z>1.64$、$1\\%$ は $z>2.33$',
    '「棄却できない」は「帰無仮説が正しい」という意味ではない。'
  ],
  exercises: [
    { level: '基本', q: '1個のさいころを $180$ 回投げると、$1$ の目が $41$ 回出た。$1$ の目が出る確率は $\\dfrac16$ ではないと判断してよいか。有意水準 $5\\%$ で両側検定せよ。', hint: '帰無仮説は「確率は $\\dfrac16$」。平均 $30$、分散 $180\\times\\dfrac16\\times\\dfrac56$。',
      a: '<p>帰無仮説「$1$ の目が出る確率は $\\dfrac16$」のもとで、平均 $30$、標準偏差 $\\sqrt{25}=5$。</p><p>$z=\\dfrac{41-30}{5}=2.2$ で、$|z|>1.96$ だから棄却域に入る。</p><p>帰無仮説を棄却する。$\\dfrac16$ ではないと判断してよい。</p>' },
    { level: '基本', q: 'これまで発芽率が $80\\%$ だった種を改良し、$400$ 粒まくと $336$ 粒が発芽した。発芽率は<b>上がった</b>と判断してよいか。(1) 有意水準 $5\\%$、(2) 有意水準 $1\\%$ で、それぞれ片側検定せよ。', hint: '「上がったか」なので右側の片側検定。境は $1.64$ と $2.33$。',
      a: '<p>帰無仮説「発芽率は $0.8$」のもとで、平均 $320$、標準偏差 $\\sqrt{400\\times0.8\\times0.2}=8$。$z=\\dfrac{336-320}{8}=2$。</p><p>(1) $2>1.64$ なので棄却する。上がったと判断してよい。</p><p>(2) $2<2.33$ なので棄却できない。上がったとは判断できない。</p>' },
    { level: '標準', q: '$1$ 枚の硬貨を $900$ 回投げる。「表の出る確率は $\\dfrac12$」を有意水準 $5\\%$ で両側検定するとき、棄却されるのは表が何回以下、または何回以上のときか。', hint: '標準偏差は $15$。$|X-450|>1.96\\times15$ を解く。',
      a: '<p>平均 $450$、標準偏差 $\\sqrt{900\\times\\dfrac14}=15$。$|X-450|>1.96\\times15=29.4$ から $X<420.6$ または $X>479.4$。</p><p>$X$ は整数なので、$420$ 回以下または $480$ 回以上。</p>' },
    { level: '標準', q: '内容量の平均が $300\\,\\mathrm{g}$ と表示された製品がある。$64$ 個を無作為に選んで量ると、平均は $298.2\\,\\mathrm{g}$ だった。母標準偏差は $8\\,\\mathrm{g}$ とする。<br>(1) 平均は $300\\,\\mathrm{g}$ ではないと判断してよいか。有意水準 $5\\%$ で両側検定せよ。<br>(2) この結果から「平均は $300\\,\\mathrm{g}$ だと確かめられた」と言えるか。', hint: '標本平均 $\\overline{X}$ の標準偏差は $\\dfrac{8}{\\sqrt{64}}=1$。',
      a: '<p>(1) 帰無仮説「母平均は $300$」のもとで、$z=\\dfrac{298.2-300}{1}=-1.8$。$|z|<1.96$ なので棄却できない。$300\\,\\mathrm{g}$ ではないとは判断できない。</p><p>(2) 言えない。疑うだけの証拠が足りなかっただけで、正しいと証明されたわけではない。たとえば「$299\\,\\mathrm{g}$」を帰無仮説にしても $z=-0.8$ で棄却できない。</p>' },
    { level: '発展', q: '硬貨を $n$ 回投げると、表の割合がちょうど $52\\%$ だった。「表の出る確率は $\\dfrac12$」が有意水準 $5\\%$ の両側検定で棄却されるのは、$n$ が何回より大きいときか。正規分布で近似して求めよ。', hint: '$X=0.52n$ を $z$ の式に代入して、$\\sqrt n$ で表す。',
      a: '<p>$z=\\dfrac{0.52n-0.5n}{0.5\\sqrt n}=0.04\\sqrt n$。</p><p>$0.04\\sqrt n>1.96$ から $\\sqrt n>49$、$n>2401$。よって $2401$ 回より大きいとき。わずか $2\\%$ の差でも、回数が十分多ければ棄却される。</p>' }
  ]
});
})();
