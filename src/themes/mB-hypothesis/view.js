(() => {
const { C, num, clamp, prog } = MA, M = MA.math['mB-hypothesis'];
const key = n => 'x' + n, X = s => s[key(s.n)], S = s => M.solve({ n: s.n, x: X(s), side: s.side, lv: s.lv });
const FS = w => clamp(w / 34, 15, 24), pad = w => { const f = FS(w); return [f * .5, 10, f * 3.5, 10]; };
/** 割り切れない値には「約」をつける */
const ap = (v, d) => `${Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '' : '約 '}$${num(v, d)}$`;
const near = (n, v) => clamp(Math.round(v), .3 * n, .7 * n);
const at = (n, x, side = 'two', lv = 5) => ({ n, [key(n)]: x, side, lv });
const GRIP = .62; // 動かす点の高さ（枠の高さに対する割合）。軸の目盛りに重ねない
const marks = { 50: [18, 25, 32], 100: [40, 50, 60], 200: [86, 100, 114], 400: [180, 200, 220] };
const STEPS = s => { const r = S(s), two = s.side === 'two', q = `$p${two ? '\\neq' : '>'}\\frac12$`; return [
  '表が $X$ 回出た。$p=\\frac12$ のときの平均 $\\frac n2$ とのずれは、たまたまか、硬貨のかたよりか。', 'まず $p=\\frac12$ だと仮定する（帰無仮説）。このときの $X$ の分布では、$\\frac n2$ から離れた回数ほど起こりにくい。',
  two ? '$p=\\frac12$ なら起こりにくい両端を、棄却域にする。どこで区切るかは、次に正規分布で決める。' : '$p>\\frac12$ なら $X$ は大きくなるはず。右端を棄却域にする。どこで区切るかは、次に正規分布で決める。',
  `平均 $\\frac n2$、標準偏差 $\\frac{\\sqrt n}2$ の正規分布で近似する。曲線の${two ? '両端の面積が合わせて' : '右端の面積が'} $${s.lv}\\%$ になるのは、標準化した $z$ が $${two ? '\\pm' : ''}${r.c}$ の所。`,
  r.reject ? `正規近似では、$X$ は棄却域の中。$p=\\frac12$ なら起こりにくいことが起きたので、$p=\\frac12$ を疑い、${q} と判断する。` : `正規近似では、$X$ は棄却域の外。$p=\\frac12$ を疑うだけの証拠が足りず、${q} とは判断できない。`]; };
MA.define({
  id: 'mB-hypothesis', subject: 'B', unit: '統計的な推測',
  title: '仮説検定と棄却域',
  lead: 'コインを $n$ 回投げたら表が $X$ 回出た。「表の出る確率は $\\dfrac12$」という仮定のもとでは約 $5\\%$ しか起こらない範囲に入ったら、仮定を疑う。',
  problem: s => `硬貨を $n$ 回投げると、表が $X$ 回出た。表の出る確率 $p$ は $\\frac12$ ${s.side === 'two' ? 'ではない' : 'より大きい'}と判断してよいか。正規分布で近似して、有意水準 $${s.lv}\\%$ で${s.side === 'two' ? '両側' : '片側'}検定せよ。`,
  vary: '$X$（表の出た回数）、$n$（投げた回数）',
  params: [
    { key: 'side', type: 'choice', pick: true, keep: true, label: '検定', init: 'two', options: [['two', '両側'], ['right', '片側（右）']] },
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS },
    ...M.NS.map(n => ({ key: key(n), label: '$X$', name: '表の回数', min: .3 * n, max: .7 * n, step: 1, init: .56 * n, marks: marks[n], when: s => s.n === n })),
    { key: 'n', type: 'choice', label: '$n$', init: 100, options: M.NS.map(n => [n, `$${n}$`]), onset: (v, s) => ({ [key(v)]: near(v, X(s) / s.n * v) }) },
    { key: 'lv', type: 'choice', label: '有意水準', init: 5, options: [[5, '$5\\%$'], [1, '$1\\%$']] }
  ],
  plots: [
    { ratio: .84, view: (s, w) => ({ x: [.27 * s.n, .73 * s.n], y: [0, M.pmf(s.n, s.n / 2) * 1.26], pad: pad(w) }),
      handles: (s, g) => [{ x: X(s), y: GRIP * g.y1, name: '表の回数', move: (x, y, q) => ({ [key(q.n)]: near(q.n, x) }) }],
      draw(g, s) {
        const r = S(s), n = s.n, st = s.st, P = (i, a, b) => prog(st, i, a, b), f = g.fs, u = g.u, two = s.side === 'two', x = r.x, top = g.y1, now = st === Math.round(st);
        // 棄却域の境目。段階2で、端から内側へ、合わせて約 5%（1%）になる所まで動かす
        const w = P(2), c = P(3), hi = g.x1 + (r.hi - .5 - g.x1) * w, lo = two ? g.x0 + (r.lo + .5 - g.x0) * w : g.x0 - 1, hz = hi + (r.m + r.c * r.sd - hi) * c, lz = lo + (r.m - r.c * r.sd - lo) * c; // hz, lz：段階3で、曲線の面積から決めた境目に合わせる
        if (w > 0) { g.vband(hz, g.x1, { fill: C.max, fop: .1 }); if (two) g.vband(g.x0, lz, { fill: C.max, fop: .1 }); }
        const up = P(1); if (up > 0) for (let k = Math.ceil(g.x0 + .5); k <= g.x1 - .5; k++) { const on = w > 0 && (k > hi || two && k < lo), q = on ? C.max : C.main; g.rect(k - .5, 0, 1, M.pmf(n, k) * up, { fill: q, fop: .28, color: q, w: clamp(g.kx * .1, .3, 1.4) }); }
        const pd = v => M.pdf(v, r.m, r.sd); if (c > 0) { g.area(pd, null, hz, g.x1, { fill: C.max, fop: .7 * c }); if (two) g.area(pd, null, g.x0, lz, { fill: C.max, fop: .7 * c }); }
        if (st > 2) g.fn(v => M.pdf(v, r.m, r.sd), { color: C.main, w: 3, to: g.x0 + (g.x1 - g.x0) * P(3) });
        if (w > 0) for (const b of two ? [lz, hz] : [hz]) g.seg([b, 0], [b, top * .86], { color: C.max, w: 2.4, dash: true });
        g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 }); if (w > 0) { g.seg([hz, 0], [g.x1, 0], { color: C.max, w: 7 }); if (two) g.seg([g.x0, 0], [lz, 0], { color: C.max, w: 7 }); }
        const row = (v, t, i, c, b) => g.text(v, 0, t, { fixed: true, dy: (i ? 2.75 : 1.25) * f, color: c, bold: b });
        g.seg([n / 2, 0], [n / 2, g.uy(g.Y(0) + 6 * u)], { color: C.ink, w: 1.6 }); row(n / 2, String(n / 2), 0, '#334155');
        if (w === 1) { row(r.hi, String(r.hi), 0, C.max, true); if (two) row(r.lo, String(r.lo), 0, C.max, true);
          if (c === 1) for (const e of two ? [-1, 1] : [1]) { const A = e > 0 ? r.hi : r.lo, B = e > 0 ? g.x1 : g.x0, t = [.55, .25, .8, .15, .88].map(k => A + (B - A) * k).find(v => Math.abs(v - x) * g.kx > 1.5 * f) ?? (A + B) / 2; g.text(t, .33 * top, two ? (s.lv === 5 ? '2.5%' : '0.5%') : `${s.lv}%`, { fixed: true, color: C.max, bold: true }); } }
        if (P(3) === 1) { g.text(g.x0, 0, 'z', { fixed: true, anchor: 'l', dx: 4, dy: 2.75 * f, bold: true }); row(n / 2, '0', 1, '#334155'); for (const e of two ? [-1, 1] : [1]) row(n / 2 + e * r.c * r.sd, num(e * r.c), 1, C.max, true); }
        const e = x > .64 * n ? 'r' : x < .36 * n ? 'l' : 'm';
        g.seg([x, 0], [x, top * .87], { color: C.accent, w: 4 }).pt(x, 0, { color: C.accent, r: 7, open: !(r.reject && st >= 4) }).pt(x, GRIP * top, { color: C.accent, r: 8 });
        g.text(x, top * .935, 'X', { fixed: true, anchor: e, dx: e === 'r' ? 8 : e === 'l' ? -8 : 0, color: C.accent, bold: true });
      } }
  ],
  thumb: { ...at(100, 62), st: 4 }, thumbPlot: 0,
  table: (s, on) => { if (s.st < 3) return null; const r = S(s), two = s.side === 'two', v = two ? '|z|' : 'z', q = `$p${two ? '\\neq' : '>'}\\frac12$ `; return {
    rows: [['棄却域', `$${v}>${r.c}$`], ['標準化', { calc: 'z', label: `$z=\\dfrac{${s.n === 50 ? `${r.x}-25}{\\sqrt{12.5}` : s.n === 200 ? `${r.x}-100}{\\sqrt{50}` : `${r.x}-${s.n / 2}}{${r.sd}`}}$`, value: ap(r.z, 2) }]],
    note: on('z') ? (r.reject ? `棄却域に入る。${q}と判断してよい` : `棄却域に入らない。${q}とは判断できない`) : '' }; },
  points: [
    '帰無仮説「$p=\\dfrac12$」のもとで $z=\\dfrac{X-np}{\\sqrt{np(1-p)}}$ は、ほぼ $N(0,\\ 1)$ に従う。',
    '両側検定の棄却域：$5\\%$ は $|z|>1.96$、$1\\%$ は $|z|>2.58$',
    '片側検定（右）の棄却域：$5\\%$ は $z>1.64$、$1\\%$ は $z>2.33$',
    '「棄却できない」は「帰無仮説が正しい」という意味ではない。'
  ],
  exercises: [
    { level: '基本', q: '1個のさいころを $180$ 回投げると、$1$ の目が $41$ 回出た。$1$ の目が出る確率は $\\dfrac16$ ではないと判断してよいか。正規分布で近似して、有意水準 $5\\%$ で両側検定せよ。', hint: '帰無仮説は「確率は $\\dfrac16$」。平均 $30$、分散 $180\\times\\dfrac16\\times\\dfrac56$。',
      a: '<p>帰無仮説「$1$ の目が出る確率は $\\dfrac16$」のもとで、平均 $30$、標準偏差 $\\sqrt{25}=5$。</p><p>$z=\\dfrac{41-30}{5}=2.2$ で、$|z|>1.96$ だから棄却域に入る。</p><p>帰無仮説を棄却する。$\\dfrac16$ ではないと判断してよい。</p>' },
    { level: '基本', q: 'これまで発芽率が $80\\%$ だった種を改良し、$400$ 粒まくと $336$ 粒が発芽した。発芽率は<b>上がった</b>と判断してよいか。正規分布で近似して、(1) 有意水準 $5\\%$、(2) 有意水準 $1\\%$ で、それぞれ片側検定せよ。', hint: '「上がったか」なので右側の片側検定。境は $1.64$ と $2.33$。',
      a: '<p>帰無仮説「発芽率は $0.8$」のもとで、平均 $320$、標準偏差 $\\sqrt{400\\times0.8\\times0.2}=8$。$z=\\dfrac{336-320}{8}=2$。</p><p>(1) $2>1.64$ なので棄却する。上がったと判断してよい。</p><p>(2) $2<2.33$ なので棄却できない。上がったとは判断できない。</p>' },
    { level: '標準', q: '$1$ 枚の硬貨を $900$ 回投げる。「表の出る確率は $\\dfrac12$」を、正規分布で近似して有意水準 $5\\%$ で両側検定するとき、棄却されるのは表が何回以下、または何回以上のときか。', hint: '標準偏差は $15$。$|X-450|>1.96\\times15$ を解く。',
      a: '<p>平均 $450$、標準偏差 $\\sqrt{900\\times\\dfrac14}=15$。$|X-450|>1.96\\times15=29.4$ から $X<420.6$ または $X>479.4$。</p><p>$X$ は整数なので、$420$ 回以下または $480$ 回以上。</p>' },
    { level: '標準', q: '内容量の平均が $300\\,\\mathrm{g}$ と表示された製品がある。$64$ 個を無作為に選んで量ると、平均は $298.2\\,\\mathrm{g}$ だった。母標準偏差は $8\\,\\mathrm{g}$ とする。<br>(1) 平均は $300\\,\\mathrm{g}$ ではないと判断してよいか。有意水準 $5\\%$ で両側検定せよ。<br>(2) この結果から「平均は $300\\,\\mathrm{g}$ だと確かめられた」と言えるか。', hint: '標本平均 $\\overline{X}$ の標準偏差は $\\dfrac{8}{\\sqrt{64}}=1$。',
      a: '<p>(1) 帰無仮説「母平均は $300$」のもとで、$z=\\dfrac{298.2-300}{1}=-1.8$。$|z|<1.96$ なので棄却できない。$300\\,\\mathrm{g}$ ではないとは判断できない。</p><p>(2) 言えない。疑うだけの証拠が足りなかっただけで、正しいと証明されたわけではない。たとえば「$299\\,\\mathrm{g}$」を帰無仮説にしても $z=-0.8$ で棄却できない。</p>' },
    { level: '発展', q: '硬貨を $n$ 回投げると、表の割合がちょうど $52\\%$ だった。「表の出る確率は $\\dfrac12$」が有意水準 $5\\%$ の両側検定で棄却されるのは、$n$ が何回より大きいときか。正規分布で近似して求めよ。', hint: '$X=0.52n$ を $z$ の式に代入して、$\\sqrt n$ で表す。',
      a: '<p>$z=\\dfrac{0.52n-0.5n}{0.5\\sqrt n}=0.04\\sqrt n$。</p><p>$0.04\\sqrt n>1.96$ から $\\sqrt n>49$、$n>2401$。よって $2401$ 回より大きいとき。わずか $2\\%$ の差でも、回数が十分多ければ棄却される。</p>' }
  ]
});
})();
