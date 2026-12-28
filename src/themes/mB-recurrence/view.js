(() => {
const { C, num } = MA, M = MA.math['mB-recurrence'];
const LO = -5, HI = 9, isGen = s => s.ask === 'gen', isMove = s => s.ask === 'move', frac = MA.frac, fr = v => MA.frac(v, 400);
/** 「一般項」では p を 0.5 刻み（値が分数で書ける）、「動き方」では 0.1 刻みで動かす */
const S = s => { const p = isGen(s) ? s.c : s.p, n = isGen(s) ? 4 : s.n, a = M.terms(p, s.q, s.a, n); return { p, n, a, al: M.alpha(p, s.q), k: M.kind(p), still: M.still(p, s.q, s.a), last: a[n - 1] }; };
/** 等号つきの値。表示の桁で書ききれないときは ≒ */
const dg = v => Math.abs(v) < 10 ? 3 : Math.abs(v) < 100 ? 2 : 1;
const eq = v => { const d = dg(v); return `${Math.abs(MA.round(v, d) - v) < 1e-9 ? '' : '\\fallingdotseq '}${num(v, d)}`; };
const par = p => p < 0 || !Number.isInteger(MA.round(p, 9)) ? `\\left(${frac(p)}\\right)` : frac(p);
const co = (p, v) => p === 1 ? v : p === -1 ? `-${v}` : `${frac(p)}${v}`;
const plus = v => v === 0 ? '' : v > 0 ? `+${frac(v)}` : frac(v);
const linear = (p, q, v) => M.kind(p) === 3 ? frac(q) : co(MA.round(p, 9), v) + plus(MA.round(q, 9));
const general = s => {
  const r = S(s), { p } = r, d = r.al === null ? 0 : s.a - r.al;
  if (r.still) return `$a_n=${fr(s.a)}$（ずっと同じ）`;
  if (r.k === 1) return `$a_n=${s.a === 0 ? '' : fr(s.a) + (s.q < 0 ? '' : '+')}${s.q === 1 ? '(n-1)' : s.q === -1 ? '-(n-1)' : `${fr(s.q)}(n-1)`}$`;
  if (r.k === 3) return `$a_1=${fr(s.a)}$、$n\\geqq 2$ で $a_n=${fr(s.q)}$`;
  const pw = `${par(p)}^{n-1}`, A = M.R(r.al), D = M.R(d);
  return `$a_n=${A === 0 ? '' : fr(r.al) + (d > 0 ? '+' : '')}${D === 1 ? '' : D === -1 ? '-' : `${fr(d)}\\cdot `}${pw}$`;
};
const GAP = [C.gold, C.max], REST = '#a8b3c7';
MA.define({
  id: 'mB-recurrence', subject: 'B', unit: '数列',
  title: '漸化式と階段の図',
  lead: '2直線の交点 $\\alpha$ からの差が、1項ごとに $p$ 倍になることを確かめる。$p$ の値で、近づくか離れるかが決まる。',
  problem: s => isGen(s) ? '初項が $a_1$ で、$a_{n+1}=pa_n+q$（$p,\\ q$ は定数）を満たす数列 $\\{a_n\\}$ の一般項を求めよ。' : '初項が $a_1$ で、$a_{n+1}=pa_n+q$（$p,\\ q$ は定数）を満たす $\\{a_n\\}$ について、$n$ を大きくするときの $a_n$ の動きを、$p$ の値で場合分けして調べよ。',
  vary: s => `${{ p: '$p$（直線 $y=px+q$ の傾き）', q: '$q$（直線 $y=px+q$ の切片）', a: '初項 $a_1$' }[s.sel]}${isGen(s) ? '' : '、$n$（項の数）'}`,
  params: [
    { key: 'ask', type: 'choice', pick: true, label: '問い', init: 'gen', options: [['gen', '一般項'], ['move', '$a_n$ の動き方']], onset: (v, s) => v === s.ask ? {} : v === 'gen' ? { c: M.half(s.p) } : { p: s.c } },
    { key: 'n', label: '$n$', name: 'n', min: 1, max: 12, step: 1, init: 4, marks: [1, 4, 8, 12], when: isMove },
    { key: 'sel', type: 'choice', label: '変える値', init: 'p', options: [['p', '係数 $p$'], ['q', '定数 $q$'], ['a', '初項 $a_1$']] },
    { key: 'c', label: '$p$', name: 'p', min: -1.5, max: 2, step: .5, init: .5, marks: [-1, 0, 1, 2], when: s => isGen(s) && s.sel === 'p' },
    { key: 'p', label: '$p$', name: 'p', min: -1.5, max: 2, step: .1, init: .5, marks: [-1, 0, 1, 2], when: s => isMove(s) && s.sel === 'p' },
    { key: 'q', label: '$q$', name: 'q', min: -2, max: 4, step: .5, init: 2, marks: [-2, 0, 4], when: s => s.sel === 'q' },
    { key: 'a', label: '$a_1$', name: 'a₁', min: -4, max: 8, step: .5, init: -1, marks: [-4, 0, 8], when: s => s.sel === 'a' }
  ],
  layout: 'row',
  plots: [
    { ratio: .68, title: '直線 $y=px+q$ と $y=x$', view: { x: [LO, HI], y: [LO, HI], equal: true },
      handles: s => [{ x: s.a, y: 0, name: 'a₁', move: x => ({ a: x }) }],
      draw(g, s) {
        const { p, a, al, k, still, n } = S(s), a1 = s.a, L = x => p * x + s.q, same = k === 1 && s.q === 0, f = g.fs, u = g.u;
        const vis = (x, y) => x > g.x0 && x < g.x1 && y > g.y0 && y < g.y1, low = L(a1) >= 0;
        g.axes({ xticks: false, yticks: false, origin: low ? Math.abs(a1 * g.kx) > f * 1.9 && Math.abs(a1 * g.kx - f * .3) > f * 2 : Math.abs(a1 * g.kx + f * .95) > f * 1.1 });
        g.fn(x => x, { color: C.gray, w: 3 }).fn(L, { color: C.main, w: 4, dash: same ? true : undefined });
        // α からの差：横が a_1-α、縦が a_2-α（傾き p の直角三角形）
        if (isGen(s) && !still && al !== null) {
          const d = a1 - al, e = a[1] - al;
          g.poly([[al, al], [a1, al], [a1, a[1]]], { color: 'none', fill: C.band, fop: .6 }).seg([al, al], [a1, al], { color: GAP[0], w: 6 });
          if (e) g.seg([a1, al], [a1, a[1]], { color: GAP[1], w: 6 });
          const under = e > 0; // 横の文字が交点と x 軸のすき間に入るときは書かない
          if (Math.abs(d) * g.kx > f * (under && p > 0 ? 4.2 : 2.9) && !(under ? al > 0 && al * g.ky < f * 2.4 : al < 0 && -al * g.ky < f * 2.4)) g.side([al, al], [a1, al], 'a_{1}-α', { from: [a1, e ? a[1] : al - 1], at: under && p > 0 ? .62 : .5, color: GAP[0], bold: true, gap: 7 * u });
          if (Math.abs(e) * g.ky > f * 1.3) g.side([a1, al], [a1, a[1]], 'a_{2}-α', { from: [al, al], color: GAP[1], bold: true, gap: 7 * u });
        } else if (isGen(s) && !still) g.seg([a1, a1], [a1, a[1]], { color: C.max, w: 6 }).side([a1, a1], [a1, a[1]], 'q', { from: [a1 + (s.q > 0 ? 9 : -9), 0], color: C.max, bold: true, gap: 7 * u });
        g.poly(M.web(p, s.q, a1, n), { close: false, color: C.accent, w: 2.6 });
        // 直線の名前：交点から遠い側の端で、2直線の外側（階段は2直線の間を通る）。交点が右に寄るか、a_1 が右端に近いときだけ左の端
        const right = al === null || al < LO + 3.5 || (al < HI - 3.4 && !(a1 > al && a1 > HI - 4)), ends = h => { const X = MA.range(0, 200).map(i => g.x0 + (g.x1 - g.x0) * i / 200).filter(x => vis(x, h(x) + 1.2 * f / g.ky) && vis(x, h(x) - 1.2 * f / g.ky)); return right ? X[X.length - 1] : X[0]; };
        const name = (h, o, t, col, w) => { const x = ends(h); if (x === undefined) return; const m = h === L ? p : 1, dx = (right ? -1 : 1) * (w * f / Math.hypot(1, m) + 4) / g.kx, P = [x, h(x)], Q = [x + dx, h(x + dx)]; g.side(P, Q, t, { from: [P[0], o(P[0]) === h(P[0]) ? h(P[0]) - 1 : o(P[0])], color: col, bold: true, gap: 5 * u }); };
        if (!same) name(L, x => x, 'y=px+q', C.main, 3.4); name(x => x, L, 'y=x', C.gray, 2);
        // 直線 y=x の上の a_2, a_3, …：階段の外側
        const A1 = [(a1 > 0 && !low ? 1.1 : -1.1) * f, (low ? 1.05 : -1.05) * f], put = al === null ? [[a1, 0]] : [[a1, 0], [al, al]];
        a.forEach((v, i) => { if (!i || !vis(v, v)) return; const t = v > a[i - 1], q = t ? 1 : -1; // a_1 の文字とも離れているときだけ書く
          const far = !still && Math.hypot((v - a1) * g.kx + q * f * .95 - A1[0], -v * g.ky + q * f * .75 - A1[1]) > f * 1.5 && put.every(([x, y]) => Math.hypot((x - v) * g.kx, (y - v) * g.ky) > f * 2);
          g.pt(v, v, { color: C.accent, r: i === n - 1 ? 7 : 4.5 }); if (far) { put.push([v, v]); g.text(v, v, `a_{${i + 1}}`, { fixed: true, dx: q * f * .95, dy: q * f * .75, color: C.accent, bold: true }); } });
        g.pt(a1, 0, { color: C.accent, r: 8 }).text(a1, 0, 'a_{1}', { fixed: true, dx: A1[0], dy: A1[1], color: C.accent, bold: true });
        if (al !== null && vis(al, al)) g.pt(al, al, { color: C.min, r: 8 }).text(al, al, 'α', { fixed: true, dx: p > 0 ? .75 * f : 0, dy: (p > 0 ? 1 : 1.25) * f, bold: true, color: C.min, size: 1.15 });
        const note = same ? '2直線が重なる' : k === 1 ? '平行で交点がない' : !vis(al, al) ? '交点は枠の外' : ''; if (note) g.text(g.x1, g.y0, note, { fixed: true, anchor: 'r', dy: -.7 * f, color: C.min, bold: true });
      } },
    { ratio: .42, title: '横軸は $n$、縦軸は $a_n$', view: s => ({ x: isGen(s) ? [-.4, 5.3] : [-.6, 13.9], y: [LO - 1.6, HI + 1.6] }),
      draw(g, s) {
        const { a, al, still, n } = S(s), f = g.fs, inY = v => v >= g.y0 && v <= g.y1, cut = v => MA.clamp(v, g.y0 - 2, g.y1 + 2), G = isGen(s), w = G ? 8 : 5;
        g.axes({ x: 'n', y: '', origin: false, xticks: false, yticks: false });
        for (let i = 1; i <= (G ? 4 : 12); i++) g.seg([i, 0], [i, g.uy(g.Y(0) + 5 * g.u)], { color: C.ink, w: 1.4 });
        if (al !== null && inY(al)) g.seg([0, al], [g.x1, al], { color: C.min, w: 3, dash: true }).text(0, al, 'α', { fixed: true, anchor: 'l', dx: 6 * g.u, dy: (al > HI ? 1 : -1) * .85 * f, color: C.min, bold: true, size: 1.15 });
        if (!still) a.forEach((v, i) => { const b = al !== null ? al : a[i - 1]; if (b === undefined) return; if (al === null) g.seg([i, cut(b)], [i + 1, cut(b)], { color: C.gray, w: 1.8, dash: true });
          g.seg([i + 1, cut(b)], [i + 1, cut(v)], { color: G ? (al === null ? C.max : GAP[i] || REST) : i === n - 1 ? C.max : REST, w }); });
        a.forEach((v, i) => { if (!inY(v)) return; const now = i === n - 1, out = v >= (al ?? v) ? -1 : 1; g.pt(i + 1, v, { color: C.accent, r: now || !i ? 8 : 6 });
          if (!G && !i) g.text(1, v, 'a_{1}', { fixed: true, dy: out * 1.15 * f, color: C.accent, bold: true }); // 右どなりの点に重ならないよう、α と反対の側
          else if (G || now) g.text(i + 1, v, `a_{${i + 1}}`, { fixed: true, anchor: 'l', dx: 9 * g.u, dy: (v > g.y1 - 1.1 * f / g.ky ? 1 : v < g.y0 + 1.1 * f / g.ky ? -1 : out) * .6 * f, color: C.accent, bold: true }); });
      } }
  ],
  formula: s => `$a_1=${frac(s.a)},\\quad a_{n+1}=${linear(S(s).p, s.q, 'a_n')}$`,
  table: (s, on) => { if (!isGen(s)) return null; const { p, a, al, k, still } = S(s), T = i => `$a_${i + 1}=${fr(a[i])}$`, done = i => i.every(j => on('r' + j)) ? `一般項：${general(s)}` : '';
    if (k === 1) return { title: s.q === 0 ? '$p=1,\\ q=0$：$a_{n+1}=a_n$' : `$p=1$：$\\alpha=\\alpha${plus(s.q)}$ は解がない`, head: ['', '前の項との差'], rows: a.map((v, i) => [T(i), i ? { calc: 'r' + i, label: `$a_${i + 1}-a_${i}$`, value: `$${fr(v - a[i - 1])}$` } : '']), note: done([1, 2, 3]) };
    const G = M.gaps(p, s.q, s.a, 4), ok = [1, 2, 3].filter(i => G[i - 1] !== 0);
    return { title: k === 3 ? `$p=0$ なので $\\alpha=${fr(al)}$` : `$\\alpha=${linear(p, s.q, '\\alpha')}$ の解は $\\alpha=${fr(al)}$`, head: ['', '$\\alpha$ との差', '前の差の何倍か'], rows: a.map((v, i) => [T(i), `$${fr(G[i])}$`, !i ? '' : G[i - 1] === 0 ? '―' : { calc: 'r' + i, label: `$\\dfrac{a_${i + 1}-\\alpha}{a_${i}-\\alpha}$`, value: `$${fr(G[i] / G[i - 1])}$` }]),
      note: still ? `$a_1=\\alpha$ なので、ずっと $a_n=${fr(al)}$` : done(ok) }; },
  readout: s => { if (isGen(s)) return []; const { al, k, last, n } = S(s); return [
    ['交点', k === 1 ? (s.q === 0 ? '2直線が重なる' : 'ない（平行）') : `$\\alpha=${frac(al)}$`, C.min],
    [`$a_{${n}}$`, `$${eq(last)}$`, C.accent]]; },
  cases: s => { if (isGen(s)) return { groups: [] }; const { k, still } = S(s), T = ['$\\alpha$ から離れる', '等差数列（公差 $q$）', '$\\alpha$ に近づく', '第2項からずっと $q$', '$\\alpha$ の両側を行き来して近づく', '2つの値をくり返す', '$\\alpha$ の両側を行き来して離れる'];
    return ['p>1', 'p=1', '0<p<1', 'p=0', '-1<p<0', 'p=-1', 'p<-1'].map((w, i) => ({ when: `$${w}$`, then: k === i && still ? (k === 1 ? '$q=0$ なので動かない' : '$a_1=\\alpha$ なので動かない') : T[i], on: k === i })); },
  points: [
    '$p\\neq1$ のとき：$\\alpha=p\\alpha+q$ を引いて $a_{n+1}-\\alpha=p(a_n-\\alpha)$',
    '$\\{a_n-\\alpha\\}$ は公比 $p$ の等比数列。$a_n=\\alpha+(a_1-\\alpha)p^{n-1}$（$p\\neq0,\\ 1$）',
    '$p=1$ のとき：公差 $q$ の等差数列。$a_n=a_1+(n-1)q$',
    '$a_1\\neq\\alpha$ のとき、$|p|<1$ なら $\\alpha$ に近づき、$|p|>1$ なら離れる。'
  ],
  exercises: [
    { level: '基本', q: '$a_1=5,\\ a_{n+1}=3a_n-4$ で定まる数列 $\\{a_n\\}$ の一般項を求めよ。', hint: '$\\alpha=3\\alpha-4$ を解く。',
      a: '$\\alpha=2$ だから $a_{n+1}-2=3(a_n-2)$。$\\{a_n-2\\}$ は初項 $5-2=3$、公比 $3$ の等比数列なので $a_n-2=3\\cdot 3^{n-1}=3^n$。<br>よって $a_n=3^n+2$。（確かめ：$a_2=11$ で、$3\\cdot5-4=11$ と合う）' },
    { level: '基本', q: '$a_1=7$ とする。次の漸化式で定まる数列の一般項をそれぞれ求めよ。<br>(1) $a_{n+1}=a_n-3$<br>(2) $a_{n+1}=-a_n+4$', hint: '(1) は $a_n$ の係数が $1$。(2) は $-1$。',
      a: '(1) 公差 $-3$ の等差数列だから $a_n=7-3(n-1)=-3n+10$。<br>(2) $\\alpha=-\\alpha+4$ より $\\alpha=2$。$a_n-2=(7-2)\\cdot(-1)^{n-1}$ だから $a_n=2+5\\cdot(-1)^{n-1}$。$7,\\ -3,\\ 7,\\ -3,\\cdots$ とくり返す。', show: { ask: 'move', p: -1, q: 4, a: 7, n: 6 } },
    { level: '標準', q: '$a_1=1,\\ a_{n+1}=\\dfrac13a_n+4$ とする。<br>(1) 一般項を求めよ。<br>(2) $n$ を大きくすると $a_n$ はどんな値に近づくか。また、$a_n>5.9$ となる最小の $n$ を求めよ。', hint: '(2) は、近づく値との差が $0.1$ より小さくなる所を探す。',
      a: '(1) $\\alpha=\\dfrac13\\alpha+4$ より $\\alpha=6$。$a_n-6=(1-6)\\left(\\dfrac13\\right)^{n-1}$ だから $a_n=6-5\\left(\\dfrac13\\right)^{n-1}$。<br>(2) $6$ に近づく。$a_n>5.9$ は $5\\left(\\dfrac13\\right)^{n-1}<0.1$、つまり $3^{n-1}>50$。$3^3=27,\\ 3^4=81$ だから $n-1=4$、最小の $n$ は $5$。' },
    { level: '標準', q: '数列 $\\{a_n\\}$ は $a_{n+1}=pa_n+q$（$p,q$ は定数）を満たし、$a_1=2,\\ a_2=5,\\ a_3=11$ である。$p,\\ q$ の値と一般項を求めよ。', hint: '$n=1,\\ 2$ を代入して連立方程式を作る。図では2点 $(2,5),\\ (5,11)$ を通る直線。',
      a: '$2p+q=5,\\ 5p+q=11$ より $p=2,\\ q=1$。<br>$\\alpha=2\\alpha+1$ から $\\alpha=-1$ で、$a_n+1=(2+1)\\cdot2^{n-1}$。よって $a_n=3\\cdot2^{n-1}-1$。' },
    { level: '発展', q: '池に水が $100$ L ある。毎日、昼に水の $20$％を抜き、そのあと $30$ L を加える。$n$ 日目の朝の水の量を $a_n$ L とする（$a_1=100$）。<br>(1) $a_{n+1}$ を $a_n$ で表し、一般項を求めよ。<br>(2) 朝の水の量が初めて $140$ L を超えるのは何日目か。必要なら $0.8^7\\fallingdotseq0.210,\\ 0.8^8\\fallingdotseq0.168$ を用いてよい。', hint: '$20$％を抜くと $0.8$ 倍が残る。',
      a: '(1) $a_{n+1}=0.8a_n+30$。$\\alpha=0.8\\alpha+30$ より $\\alpha=150$ だから $a_n=150-50\\cdot0.8^{n-1}$。<br>(2) $150-50\\cdot0.8^{n-1}>140$ より $0.8^{n-1}<0.2$。$0.8^7>0.2>0.8^8$ だから $n-1=8$、$9$ 日目。水の量は $150$ L に近づくが、超えることはない。' }
  ],
  thumb: { ask: 'move', p: .6, q: 2, a: -4, n: 7 }, thumbPlot: 0
});
})();
