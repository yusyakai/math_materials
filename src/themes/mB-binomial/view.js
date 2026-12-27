(() => {
const { C, num, clamp } = MA, M = MA.math['mB-binomial'];
/** 範囲の端のスライダー。n が30以下のときは、目盛りが30までの組を使う */
const FEW = 30, few = s => s.n <= FEW, ka = s => few(s) ? 'a2' : 'a', kb = s => few(s) ? 'b2' : 'b', A = s => s[ka(s)], B = s => s[kb(s)];
const S = s => M.solve({ ...s, a: A(s), b: B(s) }), f4 = v => v.toFixed(4), FS = w => clamp(w / 34, 15, 24);
const eq = v => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-7 ? '=' : '\\fallingdotseq ') + num(v);
/** 図の余白：上は見出し1行、下は目盛りと範囲の名前の2段、左は縦の目盛り */
const pad = w => { const f = FS(w); return [f * 1.9, 14, f * 2.9, f * 2.3]; };
/** 曲線の下（a から b）に斜線を引く。棒の塗りと重なっても、どちらの面積か見分けられる */
const hatch = (g, f, a, b) => {
  const A = g.X(a), B = g.X(b), Y = g.Y(0), H = Y - g.Y(g.y1), d = 10 * g.u;
  for (let c = A - H; c < B; c += d) { let p = null, q = null; const cut = () => { if (p !== null && q - p > 2) g.seg([g.ux(c + p), g.uy(Y - p)], [g.ux(c + q), g.uy(Y - q)], { color: C.min, w: 1.7 }); p = null; };
    for (let t = 0; t <= H; t += 1.5) { const x = c + t; if (x >= A && x <= B && g.uy(Y - t) <= f(g.ux(x))) { p ??= t; q = t; } else cut(); } cut(); }
};
/** 棒・曲線・平均・標準偏差。横の位置を T で移し、高さに h をかける（X の図は T(x)=x, h=1、標準化は h=σ） */
const draw = (g, s, r, T, h, names, tick) => {
  const { m, sd, P } = r, u = g.u, W = (T(1) - T(0)) * g.kx, top = g.y1, cur = x => M.pdf(x, T(m), sd * (T(1) - T(0))), side = s.p > .5 ? -1 : 1, st = g._step(g.ky, 40 + g.fs);
  for (let i = 0; i * st <= top * .93; i++) { g.seg([g.x0, i * st], [g.x1, i * st], { color: '#e2e8f0', w: 1.2 }); if (i) g.text(g.x0, i * st, num(i * st, 3), { fixed: true, anchor: 'r', dx: -7, size: .8, color: '#334155' }); }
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
  for (const [x, t] of tick) { g.seg([x, 0], [x, g.uy(g.Y(0) + 5 * u)], { color: C.ink, w: 1.6 }); g.text(x, 0, t, { fixed: true, anchor: 'm', dy: g.fs * .98, size: .82, color: '#334155' }); }
  const head = r.on ? [`棒の面積 ${f4(r.exact)}`, `曲線の面積 ${f4(r.near)}`] : [`棒：B(${s.n}, ${num(s.p)})`, h === 1 ? `曲線：N(${num(m)}, ${num(r.v)})` : '曲線：N(0, 1)'];
  g.text(g.ux(4), top, head[0], { fixed: true, anchor: 'l', dy: -g.fs * .95, color: r.on ? C.max : C.main, bold: true, secret: r.on });
  if (s.c) g.text(g.x1, top, head[1], { fixed: true, anchor: 'r', dy: -g.fs * .95, color: C.min, bold: true, secret: r.on });
  if (r.on) { // 範囲。端の名前は2段目に、近いときは左右に振り分ける
    const a = clamp(T(r.lo), g.x0, g.x1), b = clamp(T(r.hi), g.x0, g.x1), f = g.fs, wid = t => [...t].length * f * .55, L = names.slice(2);
    if (b > a) g.seg([a, 0], [b, 0], { color: C.gold, w: 6 });
    for (const x of [T(r.lo), T(r.hi)]) if (x >= g.x0 && x <= g.x1) g.pt(x, 0, { color: C.gold, r: 6.5 });
    if (r.lo === r.hi) g.text(a, 0, L[2], { fixed: true, dy: 2.1 * f, color: C.gold, bold: true });
    else { const wa = wid(L[0]), wb = wid(L[1]); let xa = g.X(a), xb = g.X(b), d = (wa + wb) / 2 + f * .7 - (xb - xa); if (d > 0) { xa -= d / 2; xb += d / 2; }
      const l = wa / 2 + 3 - xa; if (l > 0) { xa += l; xb = Math.max(xb, xa + (wa + wb) / 2 + f * .7); } const q = xb + wb / 2 + 3 - g.w; if (q > 0) { xb -= q; xa = Math.min(xa, xb - (wa + wb) / 2 - f * .7); }
      g.text(g.ux(xa), 0, L[0], { fixed: true, dy: 2.1 * f, color: C.gold, bold: true }); g.text(g.ux(xb), 0, L[1], { fixed: true, dy: 2.1 * f, color: C.gold, bold: true }); }
  }
};
const ends = (r, v, f) => r.on ? [`${v}=${num(f(r.lo))}`, `${v}=${num(f(r.hi))}`, `${v}=${num(f(r.lo))}`] : [];
const free = s => s.r === 'f';
MA.define({
  id: 'mB-binomial', subject: 'B', unit: '統計的な推測',
  title: '二項分布と正規分布',
  lead: '回数 $n$ と確率 $p$ を動かして、<b>棒の山がどんな形に近づくか</b>を調べよう。',
  params: [
    { key: 'v', type: 'choice', label: '横の目盛り', init: 'x', options: [['x', '$X$（$0$ から $n$ まで）'], ['z', '標準化した $Z$']] },
    { key: 'n', label: '回数 $n$', name: '回数', min: 5, max: 100, step: 1, init: 10, marks: [10, 25, 50, 100] },
    { key: 'p', label: '確率 $p$', name: '確率', min: .1, max: .9, step: .05, init: .2, marks: [.1, .5, .9] },
    { key: 'c', type: 'toggle', label: '正規分布の曲線を重ねる', init: true },
    { key: 'r', type: 'choice', label: '確率を比べる範囲', init: 'n', options: [['n', 'なし'], ['1', '平均 $\\pm\\sigma$'], ['f', '$a\\leqq X\\leqq b$']], onset: (v, s) => { if (v !== 'f' || s.r === 'f') return {}; const r = M.solve({ ...s, r: '1' }); const a = r.from, b = Math.max(a, r.to); return { a, b, a2: Math.min(a, FEW), b2: Math.min(b, FEW) }; } },
    { key: 'a', label: '$a$', name: 'a', min: 0, max: 100, step: 1, init: 1, marks: [0, 50, 100], when: s => free(s) && !few(s) },
    { key: 'b', label: '$b$', name: 'b', min: 0, max: 100, step: 1, init: 3, marks: [0, 50, 100], when: s => free(s) && !few(s) },
    { key: 'a2', label: '$a$', name: 'a', min: 0, max: FEW, step: 1, init: 1, marks: [0, 10, 20, 30], when: s => free(s) && few(s) },
    { key: 'b2', label: '$b$', name: 'b', min: 0, max: FEW, step: 1, init: 3, marks: [0, 10, 20, 30], when: s => free(s) && few(s) }
  ],
  normalize: s => { const b = Math.min(B(s), s.n), a = Math.min(A(s), b); return { a, b, a2: Math.min(a, FEW), b2: Math.min(b, FEW) }; }, // 使っていない組も同じ値にそろえる
  plots: [
    { ratio: .86, when: s => s.v === 'x', title: '$X$ の分布：棒の幅は $1$、高さが確率 $P(X=k)$',
      view: (s, w) => { const r = S(s), e = .5 + s.n * .02; return { x: [-e, s.n + e], y: [0, Math.max(r.peak, r.top) * 1.2], pad: pad(w) }; },
      handles: s => { const r = S(s), h = [{ x: r.m, y: r.top, name: '平均', move: (x, y, q) => ({ p: x / q.n }) }]; if (free(s)) h.push({ x: A(s), y: 0, name: 'a', move: (x, y, q) => ({ [ka(q)]: clamp(Math.round(x), 0, B(q)) }) }, { x: B(s), y: 0, name: 'b', move: (x, y, q) => ({ [kb(q)]: clamp(Math.round(x), A(q), q.n) }) }); return h; },
      draw(g, s) {
        const r = S(s), st = Math.max(1, g._step(g.kx, g.fs * 1.9)), t = []; for (let k = 0; k <= s.n; k += st) t.push([k, String(k)]);
        draw(g, s, r, x => x, 1, [`平均 np=${num(r.m)}`, `σ=${num(r.sd)}`, ...ends(r, 'X', x => x)], t);
        g.pt(r.m, r.top, { color: C.accent, r: 7 });
      } },
    { ratio: .86, when: s => s.v === 'z', title: '$Z=\\frac{X-np}{\\sqrt{np(1-p)}}$ の分布：棒の面積が確率',
      view: (s, w) => ({ x: [-4.2, 4.2], y: [0, .485], pad: pad(w) }),
      handles: s => { const r = S(s); return free(s) ? [{ x: r.z[0], y: 0, name: 'a', move: (x, y, q) => ({ [ka(q)]: clamp(Math.round(r.m + x * r.sd), 0, B(q)) }) }, { x: r.z[1], y: 0, name: 'b', move: (x, y, q) => ({ [kb(q)]: clamp(Math.round(r.m + x * r.sd), A(q), q.n) }) }] : []; },
      draw(g, s) { const r = S(s); draw(g, s, r, x => (x - r.m) / r.sd, r.sd, ['平均 0', 'σ=1', ...ends(r, 'z', x => (x - r.m) / r.sd)], [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(k => [k, String(k)])); } }
  ],
  thumb: { v: 'z', n: 20, p: .4 }, thumbPlot: 1,
  formula: s => { const r = S(s); return r.on ? `$P(${num(r.lo)}\\leqq X\\leqq ${num(r.hi)})\\fallingdotseq P(${num(r.zr[0])}\\leqq Z\\leqq ${num(r.zr[1])})$` : `$P(X=k)={}_{${s.n}}\\mathrm{C}_k\\,${num(s.p)}^{k}\\cdot ${num(1 - s.p)}^{${s.n}-k}$`; },
  readout: s => { const r = S(s), a = r.on ? [['平均・標準偏差', `$np=${num(r.m)},\\ \\sigma${eq(r.sd)}$`, C.sub]] : [['平均 $np$', `$${s.n}\\times ${num(s.p)}=${num(r.m)}$`, C.accent], ['標準偏差 $\\sigma$', `$\\sqrt{np(1-p)}=\\sqrt{${num(r.v, 4)}}${eq(r.sd)}$`, C.sub]];
    if (!r.on) return [...a, ['棒と曲線のずれ（最大）', `曲線の頂上の高さの $${(r.gap * 100).toFixed(1)}$ ％`, C.min]];
    return [...a, ['正確な確率', r.from > r.to ? '範囲に整数がなく $0$' : `$${r.from}\\leqq X\\leqq ${r.to}$ の棒の和 $${f4(r.exact)}$`, C.max], ['正規分布で近似', `$${f4(r.near)}$（差 $${(r.near - r.exact).toFixed(3)}$）`, C.min]]; },
  questions: [
    { q: '$p=0.1,\\ n=10$ の棒の山は、頂上から右へ長くすそを引いて<b>ゆがんで</b>いる。$p$ はこのままで $n$ だけを $100$ まで増やすと、ゆがみは残るだろうか、消えるだろうか。', set: { v: 'z', n: 10, p: .1, r: 'n', c: false },
      a: 'ほとんど<b>消える</b>。左右対称な山に近づき、曲線を重ねるとよく合う。$n=10$ では平均 $1$ のすぐ左が端の $0$ で、左に広がる場所がない。$n=100$ なら平均は $10$、$\\sigma=3$ で、左にも標準偏差 $3$ 個分以上の余裕ができる。', show: { v: 'z', n: 100, p: .1, r: 'n', c: true } },
    { q: '$p=0.5$ のまま $n$ を $25$ から $100$ にすると、$X$ の図の山は<b>細く</b>見えるようになる。では標準偏差 $\\sigma$ は小さくなったのだろうか。', set: { v: 'x', n: 25, p: .5, r: 'n', c: true },
      a: '小さくなっていない。$\\sigma$ は $2.5$ から $5$ へ <b>$2$ 倍</b>になる。横軸の全体 $0$〜$n$ は $4$ 倍になるのに、$\\sigma=\\sqrt{np(1-p)}$ は $\\sqrt4=2$ 倍にしかならないので、<b>全体に対する割合</b>で見ると細くなる。「回数は $4$ 倍、ばらつきは $2$ 倍」。', show: { v: 'x', n: 100, p: .5, r: 'n', c: true } },
    { q: '$n=20$ にそろえて $p=0.1,\\ 0.5,\\ 0.9$ を比べる。曲線といちばんよく合うのはどれだろう。また、$p=0.1$ と $p=0.9$ の図にはどんな関係があるだろう。', set: { v: 'x', n: 20, p: .1, r: 'n', c: true },
      a: '<b>$p=0.5$</b>。山が中央にあり、もとから左右対称。$p=0.1$ と $p=0.9$ は<b>左右を裏返した形</b>で、曲線とのずれの大きさは等しい。「起こる回数」が $k$ 回なら「起こらない回数」は $20-k$ 回だから。端に近い山ほど、正規分布で近似するには大きい $n$ がいる。', show: { v: 'x', n: 20, p: .5, r: 'n', c: true } },
    { q: '$n=100,\\ p=0.5$ で $45\\leqq X\\leqq 55$ の確率を比べると、曲線の下の面積は棒の和より小さい。$n$ は十分大きいのに、<b>図のどの部分</b>が足りないのだろう。', set: { v: 'x', n: 100, p: .5, r: 'f', a: 45, b: 55, c: true },
      a: '<b>両端の棒の外側半分</b>。$X=45$ の棒は $44.5$ から、$X=55$ の棒は $55.5$ まであるのに、曲線の面積は $45$ から $55$ までしか取っていない。標準化した図で見ると、棒の半分がはみ出しているのが分かる。$n$ が大きいほど棒は細くなり、この不足も小さくなっていく。', show: { v: 'z', n: 100, p: .5, r: 'f', a: 45, b: 55, c: true } }
  ],
  explain: `<h3>二項分布の中心と広がり</h3><p>$1$ 回ごとに確率 $p$ で起こることを、独立に $n$ 回くり返す。起こる回数 $X$ は二項分布 $B(n,\\,p)$ に従い、</p><p>$$\\text{平均}\\ np,\\qquad \\text{標準偏差}\\ \\sigma=\\sqrt{np(1-p)}$$</p><p>図では、平均が山の中心、$\\sigma$ が山の横の広がりを表す。$n$ を増やすと平均は $n$ に比例して右へ進み、広がりは $\\sqrt n$ に比例してゆっくり増える。</p>
<h3>$n$ が大きいと正規分布に近づく</h3><p>$n$ が大きいとき、$B(n,\\,p)$ は正規分布 $N(np,\\ np(1-p))$ とほぼ同じとみなせる。標準化すると</p><p>$$Z=\\dfrac{X-np}{\\sqrt{np(1-p)}}\\ \\text{は、ほぼ}\\ N(0,\\,1)\\ \\text{に従う}$$</p><p>標準化した図では、$n$ や $p$ を変えても曲線は動かず、棒のほうが曲線に近づいてくる。棒と曲線の高さのずれの最大（曲線の頂上の高さに対する割合）は次のとおり。</p>
<table><tr><th></th><th>$n=10$</th><th>$n=30$</th><th>$n=100$</th></tr><tr><td>$p=0.5$</td><td>$2.5$ ％</td><td>$0.8$ ％</td><td>$0.2$ ％</td></tr><tr><td>$p=0.1$</td><td>$25.5$ ％</td><td>$10.7$ ％</td><td>$6.3$ ％</td></tr></table>
<h3>つまずきやすい所</h3><ul><li>$N(np,\\ np(1-p))$ の2番目は<b>分散</b>。標準化で割るのは、その正の平方根。</li><li>「$n$ が大きい」の目安は $p$ によって違う。$p$ が $0$ や $1$ に近いと、平均が端に近くてゆがみが残りやすい。</li><li>$X$ はとびとびの値、曲線はつながった値なので、近似した面積は正確な値と少し違う。この画面の近似は、教科書の表と同じく $z$ を小数第2位に四捨五入して求めている。</li><li>【発展】棒の幅まで含めて $a-0.5$ から $b+0.5$ の面積を使うと、近似がよくなる（半整数補正という）。$n=100,\\ p=0.5$ の $45\\leqq X\\leqq 55$ では、正確な値 $0.7287$ に対し、補正なし $0.6826$、補正あり $0.7286$。</li></ul>`,
  exercises: [
    { level: '基本', q: '1個のさいころを $180$ 回投げて、$5$ 以上の目が出る回数を $X$ とする。$X$ の平均と標準偏差を求めよ。', hint: '$1$ 回で $5$ 以上の目が出る確率は $\\dfrac26=\\dfrac13$。',
      a: '<p>$X$ は $B\\left(180,\\,\\dfrac13\\right)$ に従う。</p><p>平均 $180\\times\\dfrac13=60$</p><p>分散 $180\\times\\dfrac13\\times\\dfrac23=40$ なので、標準偏差 $\\sqrt{40}=2\\sqrt{10}$</p>' },
    { level: '基本', q: '選択肢が $4$ つで正解が $1$ つの問題が $4$ 問ある。すべてでたらめに答えるとき、$3$ 問以上正解する確率を求めよ。正規分布で近似せず、二項分布の式で計算すること。', hint: '$P(X=3)+P(X=4)$。$n=4$ は小さいので、近似は向かない。',
      a: '<p>正解数 $X$ は $B\\left(4,\\,\\dfrac14\\right)$ に従う。</p><p>${}_4\\mathrm{C}_3\\left(\\dfrac14\\right)^3\\cdot\\dfrac34+\\left(\\dfrac14\\right)^4=\\dfrac{12}{256}+\\dfrac{1}{256}=\\dfrac{13}{256}$（約 $0.051$）</p>' },
    { level: '標準', q: '$X$ は二項分布 $B(n,\\,p)$ に従い、平均が $12$、標準偏差が $3$ である。$n$ と $p$ を求めよ。', hint: '分散 $np(1-p)=9$ を平均 $np=12$ でわる。',
      a: '<p>$np=12,\\ np(1-p)=9$ から $1-p=\\dfrac{9}{12}=\\dfrac34$。</p><p>よって $p=\\dfrac14,\\ n=12\\div\\dfrac14=48$</p>', show: { v: 'x', n: 48, p: .25, r: 'n', c: true } },
    { level: '標準', q: 'ある種は、まいても $20$ ％の確率で発芽しない。この種を $400$ 粒まくとき、発芽しない種が $72$ 粒以上 $92$ 粒以下である確率を、正規分布で近似して求めよ。$P(0\\leqq Z\\leqq 1)=0.3413,\\ P(0\\leqq Z\\leqq 1.5)=0.4332$ とする。', hint: '平均 $80$。分散は $400\\times0.2\\times0.8$。',
      a: '<p>発芽しない種の数 $X$ は $B(400,\\,0.2)$ に従い、平均 $80$、標準偏差 $\\sqrt{64}=8$。$n=400$ は大きいので $Z=\\dfrac{X-80}{8}$ はほぼ $N(0,\\,1)$ に従う。</p><p>$\\dfrac{72-80}{8}=-1,\\ \\dfrac{92-80}{8}=1.5$ から、$P(-1\\leqq Z\\leqq 1.5)=0.3413+0.4332=0.7745$</p>' },
    { level: '発展', q: '1枚の硬貨を $n$ 回投げ、表が出た<b>割合</b> $\\dfrac Xn$ が $0.45$ 以上 $0.55$ 以下になる確率を $0.95$ 以上にしたい。正規分布で近似すると、$n$ は何回以上にすればよいか。$P(0\\leqq Z\\leqq 1.96)=0.475$ とする。', hint: '$\\dfrac Xn$ の範囲を $X$ の範囲に直し、標準化する。',
      a: '<p>$0.45n\\leqq X\\leqq 0.55n$。$X$ の平均は $0.5n$、標準偏差は $0.5\\sqrt n$ なので、標準化した端は $\\pm\\dfrac{0.05n}{0.5\\sqrt n}=\\pm0.1\\sqrt n$。</p><p>$0.1\\sqrt n\\geqq1.96$ から $\\sqrt n\\geqq19.6$、$n\\geqq384.16$。よって $385$ 回以上。</p>' }
  ]
});
})();
