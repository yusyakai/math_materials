(() => {
const { C, num, clamp, prog } = MA, M = MA.math['mB-binomial'];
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
const free = s => s.r === 'f';
/** 「平均・標準偏差」では、段階1で投げる回数を n から 1 回へ減らし、段階3で 1 回から n 回へふやす */
const turns = s => free(s) ? s.n : 1 + (s.n - 1) * (s.st <= 1 ? 1 - prog(s.st, 1, 0, .85) : prog(s.st, 3));
const peakOf = (n, p) => { const h = k => Math.max(...M.solve({ n: k, p }).P), a = Math.floor(n), t = n - a; return h(a) * (1 - t) + (t ? h(a + 1) * t : 0); };
const SG = '\\sqrt{np(1-p)}';
const STEPS = s => free(s) ? ['求める確率は、色のついた棒の長さの合計。本数が多いと、足すのが大変。', '棒の幅は $1$ なので、棒の面積も確率を表す。求めるのは、色の棒の面積の合計。', `平均 $np$ と標準偏差 $\\sigma=${SG}$ が同じ正規分布の曲線を重ねる。$n$ が大きいほど、棒の山に近い。`,
  '棒の面積の代わりに、曲線の下の $a$ から $b$ までの面積（斜線）を使う。', '標準化する。端は $\\dfrac{a-np}{\\sigma},\\ \\dfrac{b-np}{\\sigma}$ になり、正規分布表で求められる。']
  : ['$X$ の分布。平均と標準偏差を、$1$ 回だけ投げたときから考える。', '$1$ 回だけ投げる。表なら $1$、裏なら $0$。平均は $0\\cdot(1-p)+1\\cdot p=p$', '分散は、平均との差の $2$ 乗の平均。${p^2(1-p)+(1-p)^2p=p(1-p)}$', '$X$ は $n$ 回分の和。$1$ 回ふえるごとに平均が $p$ ずつ増えるから、平均は $np$', `各回は独立なので、分散も足せて $np(1-p)$。標準偏差は $\\sigma=${SG}$`];
const draw = (g, s) => {
  const v = turns(s), N = Math.round(v), r = free(s) ? S(s) : M.solve({ n: N, p: s.p }), { m, sd, P } = r, st = s.st, now = st === Math.round(st), Q = (i, a, b) => prog(st, i, a, b), F0 = free(s), u = g.u, f2 = Math.min(g.fs, (g.h - g.Y(0)) / ROOM), z2 = f2 / g.fs, /* 軸の下の2段は、余白に入る大きさにおさえる */ W = g.kx, top = g.y1, cur = x => M.pdf(x, m, sd), side = s.p > .5 ? -1 : 1, one = !F0 && now && (st === 1 || st === 2);
  const curve = F0 ? Q(2) : 0, hat = F0 ? Q(3) : 0, showM = F0 ? st >= 2 : now && st >= 1, showS = F0 ? st === 2 : st === 4;
  P.forEach((q, k) => { const on = r.on && k >= r.from && k <= r.to; g.rect(k - .5, 0, 1, q, { fill: on ? C.max : C.main, fop: MA.round((on ? .42 : .26) * (1 - .45 * hat), 3), color: on ? C.max : C.main, w: clamp(W * .12, .5, 1.6) }); });
  if (hat > 0 && r.hi > r.lo) { hatch(g, cur, r.lo, r.lo + (r.hi - r.lo) * hat); for (const x of hat === 1 ? [r.lo, r.hi] : [r.lo]) g.seg([x, 0], [x, cur(x)], { color: C.min, w: 3 }); }
  if (curve > 0) g.fn(cur, { color: C.min, w: 4, n: 400, to: g.x0 + (g.x1 - g.x0) * curve });
  if (showM) g.seg([m, 0], [m, top * .885], { color: C.accent, w: 2.4, dash: true }).text(m, top * .945, `平均 ${N === 1 ? 'p' : 'np'}`, { fixed: true, anchor: 'm', color: C.accent, bold: true });
  if (!F0 && st > 2 && s.n <= 40) for (let j = 1; j <= N; j++) g.pt(j * s.p, 0, { color: C.accent, r: j === N ? 6 : 3.6 }); // 1回ごとに p ずつ進む平均
  if (one) { // 1回だけの分布：棒の高さと、平均からの差
    for (const [k, t] of [[0, '1-p'], [1, 'p']]) g.text(k + (k ? .46 : -.46), P[k], t, { fixed: true, anchor: k ? 'r' : 'l', dy: -.75 * g.fs, color: C.main, bold: true });
    if (st === 2) for (const [x, y, t, d] of [[0, .3, 'p', -1], [1, .17, '1-p', 1]]) g.arrow([s.p, y * top], [x, y * top], { color: C.sub, w: 4 }).text((s.p + x) / 2, y * top, t, { fixed: true, dy: d * .8 * g.fs, color: C.sub, bold: true });
  }
  if (showS) { const y = cur(m + sd); let end = m + side * sd; // 名前は、その高さまで届く棒の外側に置く
    for (const e of [-1, 1]) g.seg([m + e * sd, 0], [m + e * sd, y], { color: C.sub, w: 2, dash: true });
    P.forEach((q, k) => { const x = k + side * .5; if (q > y * .9 && (x - end) * side > 0) end = x; });
    g.seg([m, y], [m + side * sd, y], { color: C.sub, w: 4.5 }).text(end, y, 'σ', { fixed: true, anchor: side > 0 ? 'l' : 'r', dx: side * 10 * u, dy: -g.fs * .35, color: C.sub, bold: true }); }
  g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 });
  const gap = Math.max(1, g._step(g.kx, g.fs * 4.5)); for (let k = 0; k <= N; k += gap) { g.seg([k, 0], [k, g.uy(g.Y(0) + 5 * u)], { color: C.ink, w: 1.6 }); g.text(k, 0, one ? ['裏 0', '表 1'][k] : String(k), { fixed: true, anchor: 'm', dy: f2 * .98, size: (one ? 1 : .82) * z2, color: '#334155' }); }
  if (F0) { g.text(g.ux(4), top, '棒：B(n, p)', { fixed: true, anchor: 'l', dy: -g.fs * .95, color: C.main, bold: true }); if (st >= 2) g.text(g.x1, top, '曲線：N(np, np(1-p))', { fixed: true, anchor: 'r', dy: -g.fs * .95, color: C.min, bold: true }); }
  if (F0 && st === 1 && r.to >= r.from) { const c = Math.round(MA.clamp(m, r.from, r.to)), h = P[c]; g.rect(c - .5, 0, 1, h, { color: C.ink, w: 3.5, fill: C.max, fop: .5 }).text(c + .5, h * .5, '幅 1', { fixed: true, anchor: 'l', dx: 5 * u, bold: true }).text(c, h, 'P(X=k)', { fixed: true, dy: -.85 * g.fs, bold: true }); }
  if (r.on) { // 範囲。端の名前は2段目に、近いときは左右に振り分ける
    const a = r.lo, b = r.hi, f = f2, std = st === 4, wid = (std ? 2.8 : .8) * f, L = std ? ['\\frac{a-np}{σ}', '\\frac{b-np}{σ}'] : ['a', 'b'], dy = (std ? 2.55 : 2.1) * f;
    if (b > a) g.seg([a, 0], [b, 0], { color: C.gold, w: 6 });
    for (const x of [a, b]) g.pt(x, 0, { color: C.gold, r: 6.5 });
    if (a === b) g.text(a, 0, L[0], { fixed: true, dy, size: z2, color: C.gold, bold: true });
    else { let xa = g.X(a), xb = g.X(b); const d = wid + f * .7 - (xb - xa); if (d > 0) { xa -= d / 2; xb += d / 2; }
      const l = wid / 2 + 3 - xa; if (l > 0) { xa += l; xb = Math.max(xb, xa + wid + f * .7); } const q = xb + wid / 2 + 3 - g.w; if (q > 0) { xb -= q; xa = Math.min(xa, xb - wid - f * .7); }
      g.text(g.ux(xa), 0, L[0], { fixed: true, dy, size: z2, color: C.gold, bold: true }).text(g.ux(xb), 0, L[1], { fixed: true, dy, size: z2, color: C.gold, bold: true }); }
  }
};
MA.define({
  id: 'mB-binomial', subject: 'B', unit: '統計的な推測',
  title: '二項分布と正規分布',
  lead: '$1$ 回だけの平均と分散を $n$ 回分足すと $np$ と $np(1-p)$。$n$ が大きいときの確率は、正規分布の面積で求める。',
  problem: s => `表の出る確率が $p$ の硬貨を $n$ 回投げ、表の出る回数を $X$ とする。${free(s) ? '確率 $P(a\\leqq X\\leqq b)$ を、正規分布で近似して求めよ。' : '$X$ の平均と標準偏差を求めよ。'}`,
  vary: s => `$n$（投げる回数）、$p$（表の出る確率）${free(s) ? '、$a,\\ b$（範囲の両端）' : ''}`,
  params: [
    { key: 'r', type: 'choice', pick: true, label: '求めるもの', init: 'n', options: [['n', '平均・標準偏差'], ['f', '確率']], onset: (v, s) => { if (v !== 'f' || s.r === 'f') return v === s.r ? {} : { st: 0 }; const n = Math.max(50, s.n), r = M.solve({ ...s, n }), a = Math.max(0, Math.ceil(r.m - 2 * r.sd)), b = Math.min(n, Math.floor(r.m + 2 * r.sd)); return { n, a, b, a2: Math.min(a, FEW), b2: Math.min(b, FEW), st: 0 }; } },
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS }, // 近似が使える n から始める
    { key: 'n', label: '$n$', name: '回数', min: 5, max: 100, step: 1, init: 10, marks: [10, 25, 50, 100] },
    { key: 'p', label: '$p$', name: '確率', min: .1, max: .9, step: .05, init: .2, marks: [.1, .5, .9] },
    { key: 'a', label: '$a$', name: 'a', min: 0, max: 100, step: 1, init: 1, marks: [0, 50, 100], when: s => free(s) && !few(s) },
    { key: 'b', label: '$b$', name: 'b', min: 0, max: 100, step: 1, init: 3, marks: [0, 50, 100], when: s => free(s) && !few(s) },
    { key: 'a2', label: '$a$', name: 'a', min: 0, max: FEW, step: 1, init: 1, marks: [0, 10, 20, 30], when: s => free(s) && few(s) },
    { key: 'b2', label: '$b$', name: 'b', min: 0, max: FEW, step: 1, init: 3, marks: [0, 10, 20, 30], when: s => free(s) && few(s) },
  ],
  normalize: s => { const b = Math.min(B(s), s.n), a = Math.min(A(s), b); return { a, b, a2: Math.min(a, FEW), b2: Math.min(b, FEW) }; }, // 使っていない組も同じ値にそろえる
  plots: [
    { ratio: .84, view: (s, w, h) => { const v = turns(s), e = .5 + v * .02, r = free(s) ? S(s) : null; return { x: [-e, v + e], y: [0, (r ? Math.max(r.peak, r.top) : peakOf(v, s.p)) * 1.22], pad: pad(w, h) }; },
      handles: s => { if (!free(s)) return []; return [{ x: A(s), y: 0, name: 'a', move: (x, y, q) => ({ [ka(q)]: clamp(Math.round(x), 0, B(q)) }) }, { x: B(s), y: 0, name: 'b', move: (x, y, q) => ({ [kb(q)]: clamp(Math.round(x), A(q), q.n) }) }]; }, draw }
  ],
  thumb: { r: 'f', n: 50, p: .2, a: 5, b: 15, a2: 5, b2: 15, st: 3 }, thumbPlot: 0,
  table: (s, on) => { if (s.st < 3) return null; const r = S(s), d = MA.round(Math.abs(+f4(r.exact || 0) - (r.near || 0)), 4); return r.on
    ? { rows: [[`<b style="color:${C.min}">正規分布</b>`, { calc: 'near', label: `$${tight(`P(${num(r.zr[0])}\\leqq Z\\leqq ${num(r.zr[1])})`)}$`, value: `$${f4(r.near)}$` }], [`<b style="color:${C.max}">二項分布</b>`, { calc: 'exact', label: `$${tight('P(a\\leqq X\\leqq b)')}$`, value: `$${f4(r.exact)}$` }]],
      note: on('near') && on('exact') ? `正規分布の値と正確な値の差は $${f4(d)}$` : '' }
    : { rows: [
      ['平均', { calc: 'm', label: '$np$', value: `$${num(r.m)}$` }], ['定義から', { calc: 'em', label: '$\\sum kP_k$', value: `$${num(r.em)}$` }], ...(s.st < 4 ? [] : [
      ['標準偏差', { calc: 'sd', label: '$\\sqrt{np(1-p)}$', value: ap(r.sd, 2) }], ['定義から', { calc: 'esd', label: '$\\sqrt{\\sum(k-m)^2P_k}$', value: ap(r.esd, 2) }]])],
      note: '$P_k=P(X=k)$、$m$ は平均' }; },
  points: [
    '$1$ 回の平均 $p$、分散 $p(1-p)$ を $n$ 回分足すと、平均 $np$、分散 $np(1-p)$',
    '$X$ は二項分布 $B(n,\\ p)$ に従う。標準偏差は $\\sqrt{np(1-p)}$',
    '$n$ が大きいとき、$B(n,\\ p)$ は正規分布 $N(np,\\ np(1-p))$ とみなせる。',
    '$p$ が $0$ や $1$ に近いほど、近似には大きい $n$ がいる。'
  ],
  exercises: [
    { level: '基本', q: '1個のさいころを $180$ 回投げて、$5$ 以上の目が出る回数を $X$ とする。$X$ の平均と標準偏差を求めよ。', hint: '$1$ 回で $5$ 以上の目が出る確率は $\\dfrac26=\\dfrac13$。',
      a: '<p>$X$ は $B\\left(180,\\,\\dfrac13\\right)$ に従う。</p><p>平均 $180\\times\\dfrac13=60$</p><p>分散 $180\\times\\dfrac13\\times\\dfrac23=40$ なので、標準偏差 $\\sqrt{40}=2\\sqrt{10}$</p>' },
    { level: '基本', q: '選択肢が $4$ つで正解が $1$ つの問題が $4$ 問ある。すべてでたらめに答えるとき、$3$ 問以上正解する確率を求めよ。正規分布で近似せず、二項分布の式で計算すること。', hint: '$P(X=3)+P(X=4)$。$n=4$ は小さいので、近似は向かない。',
      a: '<p>正解数 $X$ は $B\\left(4,\\,\\dfrac14\\right)$ に従う。</p><p>${}_4\\mathrm{C}_3\\left(\\dfrac14\\right)^3\\cdot\\dfrac34+\\left(\\dfrac14\\right)^4=\\dfrac{12}{256}+\\dfrac{1}{256}=\\dfrac{13}{256}$（約 $0.051$）</p>' },
    { level: '標準', q: '$X$ は二項分布 $B(n,\\,p)$ に従い、平均が $12$、標準偏差が $3$ である。$n$ と $p$ を求めよ。', hint: '分散 $np(1-p)=9$ を平均 $np=12$ でわる。',
      a: '<p>$np=12,\\ np(1-p)=9$ から $1-p=\\dfrac{9}{12}=\\dfrac34$。</p><p>よって $p=\\dfrac14$。$\\dfrac n4=12$ から $n=48$</p>', show: { n: 48, p: .25, r: 'n', st: 4 } },
    { level: '標準', q: 'ある種は、まいても $20$ ％の確率で発芽しない。この種を $400$ 粒まくとき、発芽しない種が $72$ 粒以上 $92$ 粒以下である確率を、正規分布で近似して求めよ。$P(0\\leqq Z\\leqq 1)=0.3413,\\ P(0\\leqq Z\\leqq 1.5)=0.4332$ とする。', hint: '平均 $80$。分散は $400\\times0.2\\times0.8$。',
      a: '<p>発芽しない種の数 $X$ は $B(400,\\,0.2)$ に従い、平均 $80$、標準偏差 $\\sqrt{64}=8$。$n=400$ は大きいので $Z=\\dfrac{X-80}{8}$ はほぼ $N(0,\\,1)$ に従う。</p><p>$\\dfrac{72-80}{8}=-1,\\ \\dfrac{92-80}{8}=1.5$ から、$P(-1\\leqq Z\\leqq 1.5)=0.3413+0.4332=0.7745$</p>' },
    { level: '発展', q: '1枚の硬貨を $n$ 回投げ、表が出た<b>割合</b> $\\dfrac Xn$ が $0.45$ 以上 $0.55$ 以下になる確率を $0.95$ 以上にしたい。正規分布で近似すると、$n$ は何回以上にすればよいか。$P(0\\leqq Z\\leqq 1.96)=0.475$ とする。', hint: '$\\dfrac Xn$ の範囲を $X$ の範囲に直し、標準化する。',
      a: '<p>$0.45n\\leqq X\\leqq 0.55n$。$X$ の平均は $0.5n$、標準偏差は $0.5\\sqrt n$ なので、標準化した端は $\\pm\\dfrac{0.05n}{0.5\\sqrt n}=\\pm0.1\\sqrt n$。</p><p>$0.1\\sqrt n\\geqq1.96$ から $\\sqrt n\\geqq19.6$、$n\\geqq384.16$。よって $385$ 回以上。</p>' }
  ]
});
})();
