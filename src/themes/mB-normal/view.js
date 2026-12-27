(() => {
const { C, num, clamp } = MA, M = MA.math['mB-normal'];
const S = s => M.solve(s), f4 = v => v.toFixed(4), REF = { m: 50, sd: 5 };
/** 軸の下に「目盛り」「範囲の端」の2段を置けるだけの余白をとる */
const below = (top, w, h) => { const r = 3 * clamp(w / 34, 15, 24); return [-top * r / Math.max(60, h - 24 - r), top]; };
/** 範囲の両端の名前を2段目に。近いときは左右に振り分けて重ねない */
const ends = (g, L) => {
  const f = g.fs, wid = t => [...t.replace(/[_^{}]/g, '')].reduce((a, c) => a + (/[ .=-]/.test(c) ? .5 : /m/.test(c) ? .8 : .57), 0) * f, y = 2.05 * f;
  const p = L.map(([x, t]) => { const w = wid(t); return { t, w, c: clamp(g.X(x), w / 2 + 3, g.w - w / 2 - 3) }; });
  if (p.length === 2) { const need = (p[0].w + p[1].w) / 2 + f * .6, d = need - (p[1].c - p[0].c); if (d > 0) { p[0].c -= d / 2; p[1].c += d / 2; const l = p[0].w / 2 + 3 - p[0].c, r = p[1].c + p[1].w / 2 + 3 - g.w; if (l > 0) { p[0].c += l; p[1].c += l; } if (r > 0) { p[0].c -= r; p[1].c -= r; } } }
  p.forEach(q => g.text(g.ux(q.c), 0, q.t, { fixed: true, anchor: 'm', dy: y, color: C.gold, bold: true }));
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
const big = (g, l, r) => { g.text(g.x0, g.y1, l, { fixed: true, anchor: 'l', dy: g.fs * .75, dx: 2, color: C.main, bold: true, size: 1.1 }); g.text(g.x1, g.y1, r, { fixed: true, anchor: 'r', dy: g.fs * .75, dx: -2, color: C.max, bold: true, size: 1.1, secret: true }); };
const name = s => +s.mode ? ['-', '+'].map(e => `m${e}${s.mode === '1' ? '' : s.mode}σ`) : ['a', 'b'];
const free = s => s.mode === 'f' || s.mode === 'u';
const toFree = (v, s) => { const r = S(s); return +s.mode && (v === 'f' || v === 'u') ? { a: r.lo, b: r.hi } : {}; };
const rng = (v, l, h, c = num) => h === null ? `${v}\\geqq ${c(l)}` : `${c(l)}\\leqq ${v}\\leqq ${c(h)}`;
MA.define({
  id: 'mB-normal', subject: 'B', unit: '統計的な推測',
  title: '正規分布と確率（標準化）',
  lead: '平均 $m$ と標準偏差 $\\sigma$ を動かして、上と下の<b>面積が等しい理由</b>を見つけよう。',
  params: [
    { key: 'm', label: '平均 $m$', name: '平均', min: 40, max: 60, step: 1, init: 50, marks: [40, 50, 60] },
    { key: 'sd', label: '標準偏差 $\\sigma$', name: '標準偏差', min: 4, max: 10, step: .5, init: 8, marks: [5, 10] },
    { key: 'mode', type: 'choice', label: '範囲', init: 'f', onset: toFree, options: [['1', '$m\\pm\\sigma$'], ['2', '$m\\pm2\\sigma$'], ['3', '$m\\pm3\\sigma$'], ['f', '$a\\leqq X\\leqq b$'], ['u', '$X\\geqq a$']] },
    { key: 'a', label: '$a$', name: 'a', min: M.LO, max: M.HI - 1, step: .5, init: 42, marks: [30, 50, 70], when: free },
    { key: 'b', label: '$b$', name: 'b', min: M.LO + 1, max: M.HI, step: .5, init: 62, marks: [30, 50, 70], when: s => s.mode === 'f' },
    { key: 'g', type: 'toggle', label: '$N(50,\\,5^2)$ の曲線を重ねて比べる', init: false }
  ],
  normalize: s => s.b < s.a + 1 ? { b: s.a + 1 } : {},
  layout: 'col',
  plots: [
    { ratio: .52, title: '$X$ の分布（もとの目盛り）', view: (s, w, h) => ({ x: [8, 92], y: below(.113, w, h), pad: [10, 14, 6, 14] }),
      handles: s => { const r = S(s), h = [{ x: s.m, y: r.top, name: '平均 m', move: x => ({ m: x }) }]; if (free(s)) h.push({ x: s.a, y: 0, name: 'a', move: (x, y, q) => ({ a: q.mode === 'f' ? Math.min(x, q.b - 1) : x }) }); if (s.mode === 'f') h.push({ x: s.b, y: 0, name: 'b', move: (x, y, q) => ({ b: Math.max(x, q.a + 1) }) }); return h; },
      draw(g, s) {
        const r = S(s), n = name(s), L = [[r.lo, `${n[0]}=${num(r.lo)}`]]; if (r.hi !== null) L.push([r.hi, `${n[1]}=${num(r.hi)}`]);
        g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 });
        for (let x = 10; x <= 90; x += 10) { g.seg([x, 0], [g.ux(g.X(x)), g.uy(g.Y(0) + 5 * g.u)], { color: C.ink, w: 1.6 }); g.text(x, 0, String(x), { fixed: true, anchor: 'm', dy: g.fs * .98, size: .82, color: '#334155' }); }
        if (s.g) g.fn(x => M.pdf(x, REF.m, REF.sd), { color: C.gray, w: 2.4, dash: true });
        bell(g, s.m, s.sd, r.lo, r.hi, L); big(g, `N(${num(s.m)}, ${num(s.sd)}^{2})`, `面積 ${f4(r.P)}`);
        const y = M.pdf(s.m + s.sd, s.m, s.sd), e = s.m > 50 ? -1 : 1;
        g.seg([s.m, y], [s.m + e * s.sd, y], { color: C.sub, w: 3.4 }).text(s.m + e * s.sd, y, `σ=${num(s.sd)}`, { color: C.sub, bold: true, dir: e > 0 ? 'e' : 'w', gap: 9 * g.u });
        g.pt(s.m, r.top, { color: C.accent, r: 7 }).text(s.m, r.top, `高さ ${r.top.toFixed(3)}`, { color: C.accent, dir: e > 0 ? 'ne' : 'nw', gap: 20 * g.u, secret: true });
      } },
    { ratio: .49, title: '$Z=\\frac{X-m}{\\sigma}$ の分布（標準正規分布）', view: (s, w, h) => ({ x: [-4.2, 4.2], y: below(.452, w, h), pad: [10, 14, 6, 14] }),
      draw(g, s) {
        const r = S(s), L = [[r.z[0], `z=${num(r.zr[0])}`]]; if (r.hi !== null) L.push([r.z[1], `z=${num(r.zr[1])}`]);
        g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 });
        for (let x = -4; x <= 4; x++) { g.seg([x, 0], [x, g.uy(g.Y(0) + 5 * g.u)], { color: C.ink, w: 1.6 }); g.text(x, 0, String(x), { fixed: true, anchor: 'm', dy: g.fs * .98, size: .82, color: '#334155' }); }
        bell(g, 0, 1, r.z[0], r.z[1], L); big(g, 'N(0, 1)', `面積 ${f4(r.P)}`);
        const e = s.m > 50 ? -1 : 1, y = M.pdf(1);
        g.seg([0, y], [e, y], { color: C.sub, w: 3.4 }).text(e, y, '1', { color: C.sub, bold: true, dir: e > 0 ? 'e' : 'w', gap: 9 * g.u });
      } }
  ],
  formula: s => `$Z=(X-${num(s.m)})\\div ${num(s.sd)}$`,
  readout: s => { const r = S(s), p = r.p.map(f4), e = { tail: `0.5-${p[0]}`, big: `0.5+${p[0]}`, both: `${p[0]}+${p[1]}`, right: `${p[1]}-${p[0]}`, left: `${p[0]}-${p[1]}` }[r.how];
    return [['$X$ の範囲', `$${rng('X', r.lo, r.hi)}$`, C.gold], ['$Z$ の範囲', `$${rng('Z', r.zr[0], r.zr[1])}$${r.exact ? '' : '（四捨五入）'}`, C.gold], ['確率', `$${e}=${f4(r.P)}$`, C.max],
      ['表の使い方', { tail: '右半分 $0.5$ から内側の面積をひく', big: '右半分 $0.5$ に左側の面積をたす', both: '$0$ で左右に分けてたす', right: '$0$ からの面積どうしをひく', left: '右側へ対称に移してひく' }[r.how], C.main]]; },
  questions: [
    { q: '範囲を $m\\pm\\sigma$ にして $\\sigma$ を $4$ から $10$ まで大きくします。$X$ の範囲の幅は $2.5$ 倍に広がります。色のついた面積はどうなるだろう。動かす前に予想しよう。', set: { mode: '1', m: 50, sd: 4 },
      a: '<b>変わらない</b>（約 $0.68$）。横に $2.5$ 倍に広がる分、曲線の高さが $\\dfrac{1}{2.5}$ 倍に縮むので、面積はそのまま。下の図では、範囲は $-1\\leqq Z\\leqq 1$ のまま少しも動かない。$m$ を動かしても同じ。', show: { mode: '1', m: 50, sd: 10 } },
    { q: '今度は範囲を $40\\leqq X\\leqq 60$ に<b>固定</b>して $\\sigma$ を $5$ から $10$ にします。面積は増える、減る、変わらないのどれだろう。前の問いと何が違うのか、下の図を使って説明しよう。', set: { mode: 'f', m: 50, sd: 5, a: 40, b: 60 },
      a: '<b>減る</b>（$0.9544\\to 0.6826$）。範囲の端までの距離 $10$ は、$\\sigma=5$ なら標準偏差 $2$ 個分、$\\sigma=10$ なら $1$ 個分。$X$ の範囲が同じでも $Z$ の範囲が $-2\\leqq Z\\leqq 2$ から $-1\\leqq Z\\leqq 1$ に縮むから。', show: { mode: 'f', m: 50, sd: 10, a: 40, b: 60 } },
    { q: '$\\sigma$ を $2$ 倍にすると、山のいちばん高い所の高さは何倍になるだろう。計算せずに理由を説明できるだろうか。', set: { mode: '1', m: 50, sd: 5, g: true },
      a: '$\\dfrac12$ 倍。曲線と横軸の間の<b>面積の合計は確率の合計なのでいつも $1$</b>。横が $2$ 倍なら、縦は半分でないと合計が $1$ にならない。', show: { mode: '1', m: 50, sd: 10, g: true } },
    { q: '$N(50,\\,10^2)$ で $X\\geqq 65$ となる確率と、$N(40,\\,6^2)$ で $X\\geqq 49$ となる確率は、どちらが大きいだろう。「結果をかくす」を押してから、$m,\\ \\sigma,\\ a$ を動かして予想しよう。', set: { mode: 'u', m: 50, sd: 10, a: 65 },
      a: '<b>等しい</b>（約 $0.0668$）。平均から端までの距離は $15$ と $9$ で違うが、$\\dfrac{65-50}{10}=\\dfrac{49-40}{6}=1.5$ で、どちらも標準偏差 $1.5$ 個分。$Z\\geqq 1.5$ という同じ範囲に移る。', show: { mode: 'u', m: 40, sd: 6, a: 49 } }
  ],
  explain: `<h3>「平均から標準偏差いくつ分か」だけで確率が決まる</h3><p>正規分布の曲線は、$m$ を変えると左右に平行移動し、$\\sigma$ を変えると横に $\\sigma$ 倍、縦に $\\dfrac1\\sigma$ 倍になる。面積は変わらない。そこで目盛りを付けかえて、平均を $0$、標準偏差を $1$ にそろえるのが<b>標準化</b>である。</p>
<p>$$Z=\\dfrac{X-m}{\\sigma}\\ \\text{とおくと}\\quad P(a\\leqq X\\leqq b)=P\\left(\\dfrac{a-m}{\\sigma}\\leqq Z\\leqq \\dfrac{b-m}{\\sigma}\\right)$$</p><p>どんな正規分布も1つの表 $p(z)=P(0\\leqq Z\\leqq z)$ で計算できるのは、このため。</p>
<h3>よく使う範囲</h3><table><tr><th>範囲</th><th>$Z$ の範囲</th><th>表からの計算</th></tr><tr><td>$m\\pm\\sigma$</td><td>$-1\\leqq Z\\leqq 1$</td><td>$2\\times0.3413=0.6826$</td></tr><tr><td>$m\\pm2\\sigma$</td><td>$-2\\leqq Z\\leqq 2$</td><td>$2\\times0.4772=0.9544$</td></tr><tr><td>$m\\pm3\\sigma$</td><td>$-3\\leqq Z\\leqq 3$</td><td>$2\\times0.4987=0.9974$</td></tr></table>
<p>また $p(1.96)=0.4750$ なので、$-1.96\\leqq Z\\leqq 1.96$ の確率は $0.95$ になる。</p>
<h3>つまずきやすい所</h3><ul><li>$N(50,\\,64)$ の $64$ は<b>分散</b>。割るのは標準偏差 $\\sigma=8$。</li><li>表にあるのは $0$ から右の面積だけ。$z$ が負の側は左右対称を使い、右端の外側は $0.5$ からひく。</li><li>曲線の高さは確率ではない。確率は<b>面積</b>。だから $P(X=a)=0$ で、$\\leqq$ と $<$ の区別は確率に影響しない。</li><li>この画面では表と同じく、$z$ を小数第2位に、$p(z)$ を小数第4位に四捨五入している。最後の桁は、より細かい計算と少しずれることがある。</li></ul>`,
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
