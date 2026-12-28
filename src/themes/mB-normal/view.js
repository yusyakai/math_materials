(() => {
const { C, num, clamp } = MA, M = MA.math['mB-normal'];
const S = s => M.solve(s), f4 = v => v.toFixed(4);
/** 軸の下に「目盛り」「範囲の端」の2段を置けるだけの余白をとる */
const below = (top, w, h) => { const r = 3.5 * clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24); return [-top * r / Math.max(60, h - 24 - r), top]; };
/** 軸の下の2段の文字は、余白に入る大きさにおさえる（文字を大きくしたとき） */
const low = g => Math.min(g.fs, (g.h - g.Y(0)) / 3.6);
/** 範囲の両端の名前を2段目に。近いときは左右に振り分けて重ねない */
const ends = (g, L) => {
  const f = low(g), frac = L.some(l => /frac/.test(l[1])), y = (frac ? 2.55 : 2.05) * f;
  const p = L.map(([x, t]) => { const w = (/frac/.test(t) ? 2.2 : t.length * .62 + .2) * f; return { t, w, c: clamp(g.X(x), w / 2 + 3, g.w - w / 2 - 3) }; });
  if (p.length === 2) { const need = (p[0].w + p[1].w) / 2 + f * .4, d = need - (p[1].c - p[0].c); if (d > 0) { p[0].c -= d / 2; p[1].c += d / 2; const l = p[0].w / 2 + 3 - p[0].c, r = p[1].c + p[1].w / 2 + 3 - g.w; if (l > 0) { p[0].c += l; p[1].c += l; } if (r > 0) { p[0].c -= r; p[1].c -= r; } } }
  p.forEach(q => g.text(g.ux(q.c), 0, q.t, { fixed: true, anchor: 'm', dy: y, size: f / g.fs, color: C.gold, bold: true }));
};
/** 曲線・面積・σごとの線・範囲。上の図と下の図で同じ描き方をして、対応を見せる */
const bell = (g, mu, sd, lo, hi, L) => {
  const f = x => M.pdf(x, mu, sd), a = clamp(lo, g.x0, g.x1), b = hi === null ? g.x1 : clamp(hi, g.x0, g.x1), u = g.u;
  g.area(f, null, a, b, { fill: C.max, fop: .34 });
  for (const k of [-3, -2, -1, 1, 2, 3]) g.seg([mu + k * sd, 0], [mu + k * sd, f(mu + k * sd)], { color: C.gray, w: 1.5, dash: true });
  g.seg([mu, 0], [mu, f(mu)], { color: C.gray, w: 1.8 });
  for (const x of [lo, hi]) if (x !== null && x > g.x0 && x < g.x1) g.seg([x, 0], [x, f(x)], { color: C.max, w: 2.6 });
  g.fn(f, { w: 4.5, to: g.ux(g.X(g.x1) - 18 * u) });
  if (b > a) g.seg([a, 0], [b, 0], { color: C.gold, w: 6 });
  if (hi === null) g.arrow([Math.max(a, g.ux(g.X(g.x1) - 40 * u)), 0], [g.x1, 0], { color: C.gold, w: 6, head: 4 });
  for (const x of [lo, hi]) if (x !== null) { if (x >= g.x0 && x <= g.x1) g.pt(x, 0, { color: C.gold, r: 7 }); else { const e = x < g.x0 ? g.x0 : g.x1; g.arrow([g.ux(g.X(e) + (x < g.x0 ? 34 : -34) * u), 0], [e, 0], { color: C.gold, w: 5 }); } }
  ends(g, L);
};
/** 表のボタンの中で場所をとらないように、記号の前後のすき間をつめる */
const tight = x => x.replace(/\\[lg]eqq|[+-]/g, c => `{${c}}`);
const name = s => +s.mode ? ['-', '+'].map(e => `m${e}${s.mode === '1' ? '' : s.mode}σ`) : ['a', 'b'];
const free = s => s.mode === 'f' || s.mode === 'u';
const toFree = (v, s) => { const r = S(s); return +s.mode && (v === 'f' || v === 'u') ? { a: r.lo, b: r.hi } : {}; };
const rng = (v, l, h) => h === null ? `${v}\\geqq ${l}` : `${l}\\leqq ${v}\\leqq ${h}`;
/** 求める確率の範囲を文字で書いた端 */
const tex = s => +s.mode ? ['-', '+'].map(e => `m${e}${s.mode === '1' ? '' : s.mode}\\sigma`) : ['a', s.mode === 'f' ? 'b' : null];
MA.define({
  id: 'mB-normal', subject: 'B', unit: '統計的な推測',
  title: '正規分布と確率（標準化）',
  lead: '平均 $m$ と標準偏差 $\\sigma$ を動かして、上と下の<b>面積が等しい理由</b>を見つけよう。',
  problem: s => `確率変数 $X$ が正規分布 $N(m,\\ \\sigma^2)$ に従うとき、確率 $P(${rng('X', ...tex(s))})$ を求めよ。`,
  vary: s => `平均 $m$、標準偏差 $\\sigma$${s.mode === 'f' ? '、範囲の両端 $a,\\ b$' : s.mode === 'u' ? '、範囲の端 $a$' : ''}`,
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '範囲', init: 'f', onset: toFree, options: [['f', '$a\\leqq X\\leqq b$'], ['u', '$X\\geqq a$'], ['1', '$m\\pm\\sigma$'], ['2', '$m\\pm2\\sigma$']] },
    { key: 'm', label: '$m$', name: '平均', min: 40, max: 60, step: 1, init: 50, marks: [40, 50, 60] },
    { key: 'sd', label: '$\\sigma$', name: '標準偏差', min: 5, max: 10, step: .5, init: 8, marks: [5, 7.5, 10] },
    { key: 'a', label: '$a$', name: 'a', min: M.LO, max: M.HI - 1, step: .5, init: 42, marks: [30, 50, 70], when: free },
    { key: 'b', label: '$b$', name: 'b', min: M.LO + 1, max: M.HI, step: .5, init: 62, marks: [30, 50, 70], when: s => s.mode === 'f' }
  ],
  normalize: s => s.b < s.a + 1 ? { b: s.a + 1 } : {},
  layout: 'col',
  plots: [
    { ratio: .46, title: '$X$ の分布 $N(m,\\ \\sigma^2)$　色の<b>面積</b>が確率', view: (s, w, h) => ({ x: [8, 92], y: below(.09, w, h), pad: [10, 14, 6, 14] }),
      handles: s => { const r = S(s), h = [{ x: s.m, y: r.top, name: '平均 m', move: x => ({ m: x }) }]; if (free(s)) h.push({ x: s.a, y: 0, name: 'a', move: (x, y, q) => ({ a: q.mode === 'f' ? Math.min(x, q.b - 1) : x }) }); if (s.mode === 'f') h.push({ x: s.b, y: 0, name: 'b', move: (x, y, q) => ({ b: Math.max(x, q.a + 1) }) }); return h; },
      draw(g, s) {
        const r = S(s), n = name(s), L = [[r.lo, n[0]]]; if (r.hi !== null) L.push([r.hi, n[1]]);
        g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 });
        g.text(s.m, 0, 'm', { fixed: true, anchor: 'm', dy: low(g) * .98, size: low(g) / g.fs, bold: true, color: '#334155' });
        bell(g, s.m, s.sd, r.lo, r.hi, L);
        const y = M.pdf(s.m + s.sd, s.m, s.sd);
        g.seg([s.m, y], [s.m + s.sd, y], { color: C.sub, w: 3.4 }).text(s.m + s.sd, y, 'σ', { fixed: true, anchor: 'l', dx: 10 * g.u, dy: -.35 * g.fs, color: C.sub, bold: true });
        g.pt(s.m, r.top, { color: C.accent, r: 7 });
      } },
    { ratio: .46, title: '$Z=\\frac{X-m}{\\sigma}$ の分布 $N(0,\\ 1)$', view: (s, w, h) => ({ x: [-4.2, 4.2], y: below(.452, w, h), pad: [10, 14, 6, 14] }),
      draw(g, s) {
        const r = S(s), L = +s.mode ? [] : [[r.z[0], '\\frac{a-m}{σ}']]; if (s.mode === 'f') L.push([r.z[1], '\\frac{b-m}{σ}']);
        g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 });
        for (let x = -3; x <= 3; x++) { g.seg([x, 0], [x, g.uy(g.Y(0) + 5 * g.u)], { color: C.ink, w: 1.6 }); g.text(x, 0, String(x), { fixed: true, anchor: 'm', dy: low(g) * .98, size: .82 * low(g) / g.fs, color: '#334155' }); }
        bell(g, 0, 1, r.z[0], r.z[1], L);
        const y = M.pdf(1);
        g.seg([0, y], [1, y], { color: C.sub, w: 3.4 }).text(1, y, '1', { fixed: true, anchor: 'l', dx: 10 * g.u, dy: -.35 * g.fs, color: C.sub, bold: true });
      } }
  ],
  table: (s, on) => { const r = S(s), up = f4(M.area(r.lo, r.hi, s.m, s.sd)), dn = f4(M.area(r.z[0], r.z[1])), p = i => `p(${num(Math.abs(r.zr[i]))})`;
    const how = { tail: () => `0.5-${p(0)}`, big: () => `0.5+${p(0)}`, both: () => `${p(0)}+${p(1)}`, right: () => `${p(1)}-${p(0)}`, left: () => `${p(0)}-${p(1)}` }[r.how](), zs = i => (Math.abs(r.zr[i]) < 1e-9 ? '0' : num(r.zr[i]));
    return { rows: [['上の図', { calc: 'up', label: `$${tight(`P(${rng('X', ...tex(s))})`)}$`, value: `$${up}$` }], ['下の図', { calc: 'dn', label: `$${tight(`P(${rng('Z', zs(0), r.hi === null ? null : zs(1))})`)}$`, value: `$${dn}$` }], ['表で計算', { calc: 'tab', label: `$${how}$`, value: `$${f4(r.P)}$` }]],
      note: `$p(z)=P(0\\leqq Z\\leqq z)$${r.exact ? (on('tab') && f4(r.P) !== up ? '。表の値は四捨五入なので少しずれる' : '') : '。$z$ は小数第2位に四捨五入'}` }; },
  points: [
    '標準化：$Z=\\dfrac{X-m}{\\sigma}$ は標準正規分布 $N(0,\\ 1)$ に従う。',
    '範囲の端が、平均から<b>標準偏差いくつ分</b>かで確率が決まる。',
    '$0$ をまたぐ範囲は左右に分けてたす。片側だけなら、面積どうしをひく。',
    '$P(m-\\sigma\\leqq X\\leqq m+\\sigma)\\fallingdotseq0.68$、$P(m-2\\sigma\\leqq X\\leqq m+2\\sigma)\\fallingdotseq0.95$'
  ],
  exercises: [
    { level: '基本', q: '$Z$ が標準正規分布 $N(0,\\,1)$ に従うとき、次の確率を求めよ。ただし $p(0.5)=0.1915,\\ p(1.5)=0.4332,\\ p(2)=0.4772$（$p(z)=P(0\\leqq Z\\leqq z)$、以下の問題も同じ）とする。<br>(1) $P(Z\\geqq 1.5)$　(2) $P(-0.5\\leqq Z\\leqq 2)$', hint: '曲線をかいて、求める所に色をぬる。右半分の面積は $0.5$。',
      a: '(1) 右半分から $0\\leqq Z\\leqq 1.5$ を除く。$0.5-0.4332=0.0668$<br>(2) $0$ で左右に分け、左側は対称に移す。$p(0.5)+p(2)=0.1915+0.4772=0.6687$' },
    { level: '基本', q: '$X$ が正規分布 $N(60,\\,25)$ に従うとき、次の確率を求めよ。$p(1)=0.3413,\\ p(2)=0.4772$ とする。<br>(1) $P(55\\leqq X\\leqq 70)$　(2) $P(65\\leqq X\\leqq 70)$', hint: '$25$ は分散なので $\\sigma=5$。',
      a: '$Z=\\dfrac{X-60}{5}$ とおくと $Z$ は $N(0,\\,1)$ に従う。<br>(1) $P(-1\\leqq Z\\leqq 2)=0.3413+0.4772=0.8185$<br>(2) $P(1\\leqq Z\\leqq 2)=0.4772-0.3413=0.1359$' },
    { level: '標準', q: 'ある工場の袋づめの重さは、平均 $200$ g、標準偏差 $4$ g の正規分布に従う。$194$ g 以上 $208$ g 以下を合格とするとき、$1000$ 袋のうち不合格はおよそ何袋か。一の位を四捨五入して答えよ。$p(1.5)=0.4332,\\ p(2)=0.4772$ とする。', hint: '先に合格の確率を求める。',
      a: '$\\dfrac{194-200}{4}=-1.5,\\ \\dfrac{208-200}{4}=2$ から、合格の確率は $0.4332+0.4772=0.9104$。<br>不合格の確率は $1-0.9104=0.0896$ なので、$1000\\times0.0896=89.6$。およそ $90$ 袋。' },
    { level: '標準', q: '得点が正規分布に従うとみなせる2つのテストがある。国語は平均 $58$ 点、標準偏差 $12$ 点、数学は平均 $44$ 点、標準偏差 $16$ 点。ある生徒は国語が $76$ 点、数学が $72$ 点だった。受験者全体の中での位置が高いのはどちらか。それぞれ上位およそ何％かも求めよ。$p(1.5)=0.4332,\\ p(1.75)=0.4599$ とする。', hint: '平均から標準偏差いくつ分だけ上かをくらべる。',
      a: '<p>国語：$z=\\dfrac{76-58}{12}=1.5$、$P(Z\\geqq1.5)=0.5-0.4332=0.0668$ で上位約 $6.7$％。</p><p>数学：$z=\\dfrac{72-44}{16}=1.75$、$P(Z\\geqq1.75)=0.5-0.4599=0.0401$ で上位約 $4.0$％。</p><p>点数は低いが、位置が高いのは<b>数学</b>。</p>' },
    { level: '発展', q: 'あるテストの得点は平均 $55$ 点、標準偏差 $15$ 点の正規分布に従うとみなせる。上位 $10$％に入るには、およそ何点以上とればよいか。得点は整数とし、$p(1.28)=0.3997,\\ p(1.29)=0.4015$ のうち近い方を使え。', hint: '確率から $z$ を逆に読む。$P(Z\\geqq z)=0.1$ となる $z$ では $p(z)$ はいくつか。',
      a: '$P(Z\\geqq z)=0.5-p(z)=0.1$ から $p(z)=0.4$。近いのは $p(1.28)=0.3997$ なので $z\\fallingdotseq1.28$。<br>$X=m+z\\sigma=55+1.28\\times15=74.2$。整数の得点なので $75$ 点以上。' }
  ]
});
})();
