(() => {
const { C, num, clamp } = MA, M = MA.math['mB-binomial'];
/** 範囲の端のスライダー。n が30以下のときは、目盛りが30までの組を使う */
const FEW = 30, few = s => s.n <= FEW, ka = s => few(s) ? 'a2' : 'a', kb = s => few(s) ? 'b2' : 'b', A = s => s[ka(s)], B = s => s[kb(s)];
const S = s => M.solve({ ...s, a: A(s), b: B(s) }), f4 = v => v.toFixed(4), FS = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), ROOM = 3.65;
/** 割り切れない値には「約」をつける */
const ap = (v, d) => `${Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7 ? '' : '約 '}$${num(v, d)}$`;
/** 図の余白：上は見出し1行、下は目盛りと範囲の名前の2段、左は縦の目盛り */
const pad = (w, h) => { const f = FS(w, h); return [f * 1.9, 14, f * ROOM, f * .7]; };
/** 表のボタンの中で場所をとらないように、記号の前後のすき間をつめる */
const tight = x => x.replace(/\\[lg]eqq|[+-]/g, c => `{${c}}`);
/** 曲線の下（a から b）に斜線を引く。棒の塗りと重なっても、どちらの面積か見分けられる */
const hatch = (g, f, a, b) => {
  const A = g.X(a), B = g.X(b), Y = g.Y(0), H = Y - g.Y(g.y1), d = 10 * g.u;
  for (let c = A - H; c < B; c += d) { let p = null, q = null; const cut = () => { if (p !== null && q - p > 2) g.seg([g.ux(c + p), g.uy(Y - p)], [g.ux(c + q), g.uy(Y - q)], { color: C.min, w: 1.7 }); p = null; };
    for (let t = 0; t <= H; t += 1.5) { const x = c + t; if (x >= A && x <= B && g.uy(Y - t) <= f(g.ux(x))) { p ??= t; q = t; } else cut(); } cut(); }
};
/** 棒・曲線・平均・標準偏差。横の位置を T で移し、高さに h をかける（X の図は T(x)=x, h=1、標準化は h=σ） */
const draw = (g, s, r, T, h, names, tick) => {
  const { m, sd, P } = r, u = g.u, f2 = Math.min(g.fs, (g.h - g.Y(0)) / ROOM), z2 = f2 / g.fs, /* 軸の下の2段は、余白に入る大きさにおさえる */ W = (T(1) - T(0)) * g.kx, top = g.y1, cur = x => M.pdf(x, T(m), sd * (T(1) - T(0))), side = s.p > .5 ? -1 : 1;
  P.forEach((q, k) => { const on = r.on && k >= r.from && k <= r.to, a = Math.max(g.x0 - .1, T(k - .5)), b = Math.min(g.x1 + .1, T(k + .5)); if (b > a) g.rect(a, 0, b - a, q * h, { fill: on ? C.max : C.main, fop: on ? .42 : .26, color: on ? C.max : C.main, w: clamp(W * .12, .5, 1.6) }); });
  if (r.on && s.c && r.hi > r.lo) hatch(g, cur, Math.max(g.x0, T(r.lo)), Math.min(g.x1, T(r.hi)));
  if (r.on && s.c) for (const x of [r.lo, r.hi]) if (T(x) > g.x0 && T(x) < g.x1) g.seg([T(x), 0], [T(x), cur(T(x))], { color: C.min, w: 3 });
  for (const e of [-1, 1]) if (T(m + e * sd) > g.x0 && T(m + e * sd) < g.x1) g.seg([T(m + e * sd), 0], [T(m + e * sd), cur(T(m + sd))], { color: C.sub, w: 2, dash: true });
  g.seg([T(m), 0], [T(m), top * .885], { color: C.accent, w: 2.4, dash: true });
  if (s.c) g.fn(cur, { color: C.min, w: 4, n: 400 });
  const y = cur(T(m + sd)); let end = T(m + side * sd); // 名前は、その高さまで届く棒の外側に置く
  P.forEach((q, k) => { const x = T(k + side * .5); if (q * h > y * .9 && (x - end) * side > 0) end = x; });
  g.seg([T(m), y], [T(m + side * sd), y], { color: C.sub, w: 4.5 }).text(end, y, names[1], { fixed: true, anchor: side > 0 ? 'l' : 'r', dx: side * 10 * u, dy: -g.fs * .35, color: C.sub, bold: true });
  g.text(T(m), top * .945, names[0], { fixed: true, anchor: 'm', color: C.accent, bold: true });
  g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 });
  for (const [x, t] of tick) { g.seg([x, 0], [x, g.uy(g.Y(0) + 5 * u)], { color: C.ink, w: 1.6 }); g.text(x, 0, t, { fixed: true, anchor: 'm', dy: f2 * .98, size: .82 * z2, color: '#334155' }); }
  const head = ['棒：B(n, p)', h === 1 ? '曲線：N(np, np(1-p))' : '曲線：N(0, 1)'];
  g.text(g.ux(4), top, head[0], { fixed: true, anchor: 'l', dy: -g.fs * .95, color: C.main, bold: true });
  if (s.c) g.text(g.x1, top, head[1], { fixed: true, anchor: 'r', dy: -g.fs * .95, color: C.min, bold: true });
  if (r.on) { // 範囲。端の名前は2段目に、近いときは左右に振り分ける
    const a = clamp(T(r.lo), g.x0, g.x1), b = clamp(T(r.hi), g.x0, g.x1), f = f2, wid = t => (/frac/.test(t) ? 2.6 : .8) * f, L = names.slice(2), dy = (h === 1 ? 2.1 : 2.55) * f;
    if (b > a) g.seg([a, 0], [b, 0], { color: C.gold, w: 6 });
    for (const x of [T(r.lo), T(r.hi)]) if (x >= g.x0 && x <= g.x1) g.pt(x, 0, { color: C.gold, r: 6.5 }); else { const e = x < g.x0 ? -1 : 1, w = e < 0 ? g.x0 : g.x1; g.arrow([g.ux(g.X(w) - e * 34 * u), 0], [w, 0], { color: C.gold, w: 5 }); } // 枠の外にある端は矢印
    if (r.lo === r.hi) g.text(a, 0, L[2], { fixed: true, dy, size: z2, color: C.gold, bold: true });
    else { const wa = wid(L[0]), wb = wid(L[1]); let xa = g.X(a), xb = g.X(b), d = (wa + wb) / 2 + f * .7 - (xb - xa); if (d > 0) { xa -= d / 2; xb += d / 2; }
      const l = wa / 2 + 3 - xa; if (l > 0) { xa += l; xb = Math.max(xb, xa + (wa + wb) / 2 + f * .7); } const q = xb + wb / 2 + 3 - g.w; if (q > 0) { xb -= q; xa = Math.min(xa, xb - (wa + wb) / 2 - f * .7); }
      g.text(g.ux(xa), 0, L[0], { fixed: true, dy, size: z2, color: C.gold, bold: true }); g.text(g.ux(xb), 0, L[1], { fixed: true, dy, size: z2, color: C.gold, bold: true }); }
  }
};
const ends = (r, f) => r.on ? [f('a'), f('b'), f('a')] : [];
const free = s => s.r === 'f';
MA.define({
  id: 'mB-binomial', subject: 'B', unit: '統計的な推測',
  title: '二項分布と正規分布',
  lead: '回数 $n$ と確率 $p$ を動かして、<b>棒の山がどんな形に近づくか</b>を調べよう。',
  problem: s => `表の出る確率が $p$ の硬貨を $n$ 回投げ、表の出る回数を $X$ とする。${free(s) ? '確率 $P(a\\leqq X\\leqq b)$ を、正規分布で近似して求めよ。' : '$X$ の平均と標準偏差を求めよ。'}`,
  vary: s => `$n$（投げる回数）、$p$（表の出る確率）${free(s) ? '、$a,\\ b$（範囲の両端）' : ''}`,
  params: [
    { key: 'r', type: 'choice', pick: true, label: '求めるもの', init: 'n', options: [['n', '平均・標準偏差'], ['f', '確率']], onset: (v, s) => { if (v !== 'f' || s.r === 'f') return {}; const n = Math.max(50, s.n), r = M.solve({ ...s, n }), a = Math.max(0, Math.ceil(r.m - 2 * r.sd)), b = Math.min(n, Math.floor(r.m + 2 * r.sd)); return { n, a, b, a2: Math.min(a, FEW), b2: Math.min(b, FEW) }; } }, // 近似が使える n から始める
    { key: 'n', label: '$n$', name: '回数', min: 5, max: 100, step: 1, init: 10, marks: [10, 25, 50, 100] },
    { key: 'p', label: '$p$', name: '確率', min: .1, max: .9, step: .05, init: .2, marks: [.1, .5, .9] },
    { key: 'a', label: '$a$', name: 'a', min: 0, max: 100, step: 1, init: 1, marks: [0, 50, 100], when: s => free(s) && !few(s) },
    { key: 'b', label: '$b$', name: 'b', min: 0, max: 100, step: 1, init: 3, marks: [0, 50, 100], when: s => free(s) && !few(s) },
    { key: 'a2', label: '$a$', name: 'a', min: 0, max: FEW, step: 1, init: 1, marks: [0, 10, 20, 30], when: s => free(s) && few(s) },
    { key: 'b2', label: '$b$', name: 'b', min: 0, max: FEW, step: 1, init: 3, marks: [0, 10, 20, 30], when: s => free(s) && few(s) },
    { key: 'v', type: 'choice', label: '横軸', init: 'x', options: [['x', '$X$'], ['z', '$Z$（標準化）']] },
    { key: 'c', type: 'toggle', label: '正規分布の曲線を重ねる', init: true }
  ],
  normalize: s => { const b = Math.min(B(s), s.n), a = Math.min(A(s), b); return { a, b, a2: Math.min(a, FEW), b2: Math.min(b, FEW) }; }, // 使っていない組も同じ値にそろえる
  plots: [
    { ratio: .86, when: s => s.v === 'x', title: '$X$ の分布　棒の<b>面積</b>が確率（幅は $1$）',
      view: (s, w, h) => { const r = S(s), e = .5 + s.n * .02; return { x: [-e, s.n + e], y: [0, Math.max(r.peak, r.top) * 1.2], pad: pad(w, h) }; },
      handles: s => { const r = S(s), h = [{ x: r.m, y: r.top, name: '平均', move: (x, y, q) => ({ p: x / q.n }) }]; if (free(s)) h.push({ x: A(s), y: 0, name: 'a', move: (x, y, q) => ({ [ka(q)]: clamp(Math.round(x), 0, B(q)) }) }, { x: B(s), y: 0, name: 'b', move: (x, y, q) => ({ [kb(q)]: clamp(Math.round(x), A(q), q.n) }) }); return h; },
      draw(g, s) {
        const r = S(s), st = Math.max(1, g._step(g.kx, g.fs * 4.5)), t = []; for (let k = 0; k <= s.n; k += st) t.push([k, String(k)]);
        draw(g, s, r, x => x, 1, ['平均 np', 'σ', ...ends(r, x => x)], t);
        g.pt(r.m, r.top, { color: C.accent, r: 7 });
      } },
    { ratio: .86, when: s => s.v === 'z', title: '$Z=\\frac{X-np}{\\sqrt{np(1-p)}}$ の分布　棒の<b>面積</b>が確率',
      view: (s, w, h) => ({ x: [-4.2, 4.2], y: [0, .485], pad: pad(w, h) }),
      handles: s => { const r = S(s); return free(s) ? [{ x: r.z[0], y: 0, name: 'a', move: (x, y, q) => ({ [ka(q)]: clamp(Math.round(r.m + x * r.sd), 0, B(q)) }) }, { x: r.z[1], y: 0, name: 'b', move: (x, y, q) => ({ [kb(q)]: clamp(Math.round(r.m + x * r.sd), A(q), q.n) }) }] : []; },
      draw(g, s) { const r = S(s); draw(g, s, r, x => (x - r.m) / r.sd, r.sd, ['', '1', ...ends(r, x => `\\frac{${x}-np}{σ}`)], [-3, -2, -1, 0, 1, 2, 3].map(k => [k, String(k)])); } }
  ],
  thumb: { v: 'z', n: 20, p: .4 }, thumbPlot: 1,
  table: (s, on) => { const r = S(s), d = MA.round(Math.abs(+f4(r.exact || 0) - (r.near || 0)), 4); return r.on
    ? { rows: [[`<b style="color:${C.min}">正規分布</b>`, { calc: 'near', label: `$${tight(`P(${num(r.zr[0])}\\leqq Z\\leqq ${num(r.zr[1])})`)}$`, value: `$${f4(r.near)}$` }], [`<b style="color:${C.max}">二項分布</b>`, { calc: 'exact', label: `$${tight('P(a\\leqq X\\leqq b)')}$`, value: `$${f4(r.exact)}$` }]],
      note: on('near') && on('exact') ? `正規分布の値と正確な値の差は $${f4(d)}$` : '' }
    : { rows: [
      ['平均', { calc: 'm', label: '$np$', value: `$${num(r.m)}$` }], ['定義から', { calc: 'em', label: '$\\sum kP_k$', value: `$${num(r.em)}$` }],
      ['標準偏差', { calc: 'sd', label: '$\\sqrt{np(1-p)}$', value: ap(r.sd, 2) }], ['定義から', { calc: 'esd', label: '$\\sqrt{\\sum(k-m)^2P_k}$', value: ap(r.esd, 2) }]],
      note: '$P_k=P(X=k)$、$m$ は平均' }; },
  points: [
    '$X$ は二項分布 $B(n,\\ p)$ に従う。平均 $np$、標準偏差 $\\sqrt{np(1-p)}$',
    '$n$ が大きいとき、$B(n,\\ p)$ は正規分布 $N(np,\\ np(1-p))$ とみなせる。',
    '$Z=\\dfrac{X-np}{\\sqrt{np(1-p)}}$ は、ほぼ $N(0,\\ 1)$ に従う。',
    '$p$ が $0$ や $1$ に近いほど、近似には大きい $n$ がいる。'
  ],
  exercises: [
    { level: '基本', q: '1個のさいころを $180$ 回投げて、$5$ 以上の目が出る回数を $X$ とする。$X$ の平均と標準偏差を求めよ。', hint: '$1$ 回で $5$ 以上の目が出る確率は $\\dfrac26=\\dfrac13$。',
      a: '<p>$X$ は $B\\left(180,\\,\\dfrac13\\right)$ に従う。</p><p>平均 $180\\times\\dfrac13=60$</p><p>分散 $180\\times\\dfrac13\\times\\dfrac23=40$ なので、標準偏差 $\\sqrt{40}=2\\sqrt{10}$</p>' },
    { level: '基本', q: '選択肢が $4$ つで正解が $1$ つの問題が $4$ 問ある。すべてでたらめに答えるとき、$3$ 問以上正解する確率を求めよ。正規分布で近似せず、二項分布の式で計算すること。', hint: '$P(X=3)+P(X=4)$。$n=4$ は小さいので、近似は向かない。',
      a: '<p>正解数 $X$ は $B\\left(4,\\,\\dfrac14\\right)$ に従う。</p><p>${}_4\\mathrm{C}_3\\left(\\dfrac14\\right)^3\\cdot\\dfrac34+\\left(\\dfrac14\\right)^4=\\dfrac{12}{256}+\\dfrac{1}{256}=\\dfrac{13}{256}$（約 $0.051$）</p>' },
    { level: '標準', q: '$X$ は二項分布 $B(n,\\,p)$ に従い、平均が $12$、標準偏差が $3$ である。$n$ と $p$ を求めよ。', hint: '分散 $np(1-p)=9$ を平均 $np=12$ でわる。',
      a: '<p>$np=12,\\ np(1-p)=9$ から $1-p=\\dfrac{9}{12}=\\dfrac34$。</p><p>よって $p=\\dfrac14$。$\\dfrac n4=12$ から $n=48$</p>', show: { v: 'x', n: 48, p: .25, r: 'n', c: true } },
    { level: '標準', q: 'ある種は、まいても $20$ ％の確率で発芽しない。この種を $400$ 粒まくとき、発芽しない種が $72$ 粒以上 $92$ 粒以下である確率を、正規分布で近似して求めよ。$P(0\\leqq Z\\leqq 1)=0.3413,\\ P(0\\leqq Z\\leqq 1.5)=0.4332$ とする。', hint: '平均 $80$。分散は $400\\times0.2\\times0.8$。',
      a: '<p>発芽しない種の数 $X$ は $B(400,\\,0.2)$ に従い、平均 $80$、標準偏差 $\\sqrt{64}=8$。$n=400$ は大きいので $Z=\\dfrac{X-80}{8}$ はほぼ $N(0,\\,1)$ に従う。</p><p>$\\dfrac{72-80}{8}=-1,\\ \\dfrac{92-80}{8}=1.5$ から、$P(-1\\leqq Z\\leqq 1.5)=0.3413+0.4332=0.7745$</p>' },
    { level: '発展', q: '1枚の硬貨を $n$ 回投げ、表が出た<b>割合</b> $\\dfrac Xn$ が $0.45$ 以上 $0.55$ 以下になる確率を $0.95$ 以上にしたい。正規分布で近似すると、$n$ は何回以上にすればよいか。$P(0\\leqq Z\\leqq 1.96)=0.475$ とする。', hint: '$\\dfrac Xn$ の範囲を $X$ の範囲に直し、標準化する。',
      a: '<p>$0.45n\\leqq X\\leqq 0.55n$。$X$ の平均は $0.5n$、標準偏差は $0.5\\sqrt n$ なので、標準化した端は $\\pm\\dfrac{0.05n}{0.5\\sqrt n}=\\pm0.1\\sqrt n$。</p><p>$0.1\\sqrt n\\geqq1.96$ から $\\sqrt n\\geqq19.6$、$n\\geqq384.16$。よって $385$ 回以上。</p>' }
  ]
});
})();
