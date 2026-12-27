(() => {
const { C, num } = MA, M = MA.math['m2-area'];
const P = C.max, N = C.min, sum = s => s.mode === 'sum', lin = s => s.mode === 'line', L = s => M.line(s.k, s.m, s.n);
const exact = v => /\\|^-?\d+$/.test(MA.frac(v)) || Math.abs(v - MA.round(v, 3)) < 1e-9;
const eq = v => (exact(v) ? '=' : '\\fallingdotseq ') + (exact(v) ? MA.frac(v) : num(v, 2));
const kx = k => `${k === 1 ? '' : k === -1 ? '-' : k}x^2`;
const flip = s => ({ m: -s.m || 0, n: -s.n || 0 });
MA.define({
  id: 'm2-area', subject: '2', unit: '微分法と積分法',
  title: '定積分と面積',
  lead: '色を塗り進めて、<b>積み上がる量がいつ増え、いつ減るか</b>を見つけよう。',
  problem: s => sum(s) ? '$f(x)=3(x-1)(x-3)$ とする。${0\\leqq x\\leqq4}$ のとき、関数 $S(x)=\\displaystyle\\int_0^x f(t)\\,dt$ の増減を調べ、極値を求めよ。' : `放物線 $y=${kx(s.k)}$ と直線 $y=mx+n$ が異なる2点で交わるとき、囲まれた部分の面積 $S$ を求めよ。`,
  vary: s => sum(s) ? '$x$（塗る範囲の右端）を $0$ から $4$ まで' : '$m$（直線の傾き）を $-2$ から $2$、$n$（直線の $y$ 切片）を $-4$ から $4$ まで',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '内容', init: 'sum', options: [['sum', '定積分と増減'], ['line', '囲まれた面積']] },
    { key: 'x', label: '$x$', name: 'x', min: 0, max: 4, step: .1, init: 2.4, marks: [0, 1, 2, 3, 4], when: sum },
    { key: 'abs', type: 'toggle', label: '塗った面積の合計も重ねる', init: false, when: sum },
    { key: 'm', label: '$m$', name: 'm', min: -2, max: 2, step: .5, init: 1, marks: [-2, -1, 0, 1, 2], when: lin },
    { key: 'n', label: '$n$', name: 'n', min: -4, max: 4, step: .25, init: 2, marks: [-4, -1, 0, 1, 4], when: lin },
    { key: 'k', type: 'choice', label: '放物線', init: 1, options: [[1, '$y=x^2$'], [2, '$y=2x^2$'], [-1, '$y=-x^2$']], onset: (v, s) => v * s.k < 0 ? flip(s) : {}, when: lin }
  ],
  layout: 'col',
  plots: [
    { ratio: .5, when: sum, title: '$y=f(t)$ と $t$ 軸の間を、$0$ から $x$ まで塗る', view: { x: [-.55, 4.6], y: [-4.6, 10.4] }, draw(g, s) {
      const { x } = s, a = 0, v = M.f(x), q = M.sign(x), c = q > 0 ? P : q < 0 ? N : C.gray;
      g.axes({ x: 't', yticks: false, xticks: [[1, '1'], [3, '3']] });
      const ps = M.parts(a, x);
      ps.forEach(p => g.area(M.f, null, p.from, p.to, { fill: p.pos ? P : N, fop: .4 }));
      g.fn(M.f, { w: 4 });
      if (q) g.seg([x, 0], [x, v], { color: c, w: 7 });
      g.seg([a, 0], [x, 0], { color: C.gold, w: 5 }).pt(a, 0, { color: C.gold, r: 6 }).pt(x, 0, { color: C.gold, r: 6, label: x ? 'x' : '', bold: true, dir: v < 0 ? 'n' : 's' });
      g.pt(x, v, { color: C.accent, r: 8 });
      g.text(x, v, 'f(x)', { color: C.accent, bold: true, dir: x < 1.5 ? 'e' : x < 3.1 ? (v < 0 ? 's' : 'n') : 'w', gap: 12 });
      ps.forEach(p => { const h = p.pos; if (p.to - p.from < (h ? .55 : .95)) return; const mid = h ? (p.from < 1 ? p.from + .3 * (p.to - p.from) : p.to - .27 * (p.to - p.from)) : (p.from + p.to) / 2; g.text(mid, M.f(mid) * (h ? .42 : .55), h ? '＋' : '−', { color: h ? P : N, bold: true, size: 1.4, fixed: true, anchor: 'm' }); });
    } },
    { ratio: .4, when: sum, title: '$y=S(x)$（<b style="color:#d9480f">増える</b>・<b style="color:#0b7a75">減る</b>）', view: s => ({ x: [-.55, 4.6], y: s.abs ? [-2.4, 13.6] : [-1.5, 5.8] }), draw(g, s) {
      const { x } = s, a = 0, S = t => M.S(a, t), v = S(x), q = M.sign(x), k = M.f(x);
      g.axes({ yticks: false, xticks: [[1, '1'], [3, '3']] });
      if (s.abs && x > a) { g.fn(t => M.area(a, t), { from: a, to: x, color: C.sub, w: 3, dash: true }); g.pt(x, M.area(a, x), { color: C.sub, r: 7, label: '面積の合計', bold: true, dir: x > 2.6 ? 'w' : 'e' }); }
      M.parts(a, x).forEach(p => g.fn(S, { from: p.from, to: p.to, color: p.pos ? P : N, w: 5 }));
      g.seg([x, 0], [x, v], { color: C.gray, w: 2, dash: true });
      const d = Math.min(.55, 2.2 / Math.max(1, Math.abs(k))); g.secret(g => g.seg([x - d, v - k * d], [x + d, v + k * d], { color: C.accent, w: 3 }));
      g.pt(a, 0, { color: C.gold, r: 6 }).pt(x, v, { color: C.accent, r: 8 });
      g.text(x, v, 'S(x)', { color: C.ink, bold: true, dir: x < 1.6 ? 'e' : x < 3.1 ? 'ne' : 'w', gap: 14 });
      g.text(x + (k < 0 ? -d : d), v + Math.abs(k) * d, '傾き f(x)', { color: C.accent, bold: true, dir: k < 0 ? 'e' : x > 3.2 ? 'w' : 'e', gap: 10, secret: true });
    } },
    { ratio: .62, when: lin, title: '放物線と直線で囲まれた部分', view: s => ({ x: [-4, 4], y: s.k > 0 ? [-4.4, 11.4] : [-11.4, 4.4] }), draw(g, s) {
      const r = L(s), up = s.k > 0;
      g.axes({ xticks: false, yticks: false });
      if (r.count === 2) g.area(r.lin, r.par, r.al, r.be, { fill: C.gold, fop: .38 });
      g.fn(r.par, { w: 4 }).fn(r.lin, { color: C.sub, w: 4 });
      { const e = (s.m >= 0 ? -1 : 1) * Math.sqrt(6.5 / Math.abs(s.k)); g.text(e, r.par(e), ({ 1: 'y=x^{2}', 2: 'y=2x^{2}', '-1': 'y=-x^{2}' })[s.k], { color: C.main, bold: true, dir: s.m >= 0 ? 'w' : 'e', gap: 12 }); }
      { const v = up ? [-3, 10.2] : [-10.2, 3], e = (s.m >= 0 ? [3, -3] : [-3, 3]).find(x => r.lin(x) > v[0] && r.lin(x) < v[1]) ?? 0; g.text(e, r.lin(e), 'y=mx+n', { color: C.sub, bold: true, dir: up ? 's' : 'n', gap: 12 }); }
      if (r.count === 2) {
        const c = (r.al + r.be) / 2;
        for (const e of [r.al, r.be]) g.seg([e, 0], [e, r.par(e)], { color: C.gray, dash: true, w: 2 });
        g.seg([r.al, 0], [r.be, 0], { color: C.max, w: 7 });
        g.pt(r.al, r.par(r.al), { r: 8, color: C.max, label: 'α', bold: true, dir: 'w' }).pt(r.be, r.par(r.be), { r: 8, color: C.max, label: 'β', bold: true, dir: 'e' });
        g.text(c, 0, 'β−α', { color: C.max, bold: true, dir: up ? 's' : 'n', gap: 12 });
      } else if (r.count === 1) g.pt(r.al, r.par(r.al), { r: 9, color: C.max, label: '接点', bold: true, dir: up ? 'n' : 's' });
    }, handles: s => [{ x: 0, y: s.n, name: '切片', move: (x, y) => ({ n: y }) }] },
    { ratio: .4, when: lin, title: '横軸は幅 $\\beta-\\alpha$、縦軸は面積 $S$', view: s => ({ x: [-.45, 5.3], y: [-2, 17] }), draw(g, s) {
      const r = L(s), k = Math.abs(s.k), w = r.width;
      g.axes({ x: '', y: 'S', xticks: false, yticks: false });
      g.secret(g => g.fn(t => k * t ** 3 / 6, { from: 0, to: 5.3, color: C.gold, w: 3 }));
      if (r.count === 2) g.seg([0, 0], [w, 0], { color: C.max, w: 7 }).seg([w, 0], [w, r.S], { color: C.gold, w: 6 }).seg([0, r.S], [w, r.S], { color: C.gray, w: 2, dash: true });
      if (r.count) g.pt(w, r.S, { r: 9, color: C.max, label: r.count === 2 ? '' : '面積 0', bold: true, dir: 'nw' });
      else g.text(2.6, 13, '囲まれた部分がない', { bold: true, color: C.gray, fixed: true, anchor: 'm' });
    } }
  ],
  readout: s => {
    if (sum(s)) return [['極値', '極大値 $4$（$x=1$）、極小値 $0$（$x=3$）', C.main], [`$S(${num(s.x)})$`, `$${num(M.S(0, s.x), 3)}$`, C.accent], ...(s.abs ? [['塗った面積の合計', `$${num(M.area(0, s.x), 3)}$`, C.sub]] : [])];
    const r = L(s), c = r.count === 2; return [['幅', c ? `$\\beta-\\alpha${eq(r.width)}$` : '―', C.max], ['面積', c ? `$S=${Math.abs(s.k) === 2 ? '\\frac{2}{6}' : '\\frac{1}{6}'}(\\beta-\\alpha)^3${eq(r.S)}$` : '囲まれた部分がない', C.gold]];
  },
  cases: s => sum(s)
    ? [1, 0, -1].map((q, i) => ({ when: ['$f(x)>0$', '$f(x)=0$', '$f(x)<0$'][i], then: ['$S(x)$ は増えている', '$S(x)$ のグラフの接線が水平', '$S(x)$ は減っている'][i], on: M.sign(s.x) === q }))
    : [2, 1, 0].map((c, i) => ({ when: ['共有点が2個', '共有点が1個（接する）', '共有点がない'][i], then: ['囲まれた部分がある', 'つぶれて面積 $0$', '囲まれた部分がない'][i], on: L(s).count === c })),
  points: [
    "$S'(x)=f(x)$：$f(x)>0$ なら $S(x)$ は増加、$f(x)<0$ なら減少。",
    '面積は、$x$ 軸との交点で<b>区切り</b>、軸より下の部分の符号を変えて加える。',
    '2つのグラフの間の面積は、（上の式）$-$（下の式）を積分する。',
    '放物線（$x^2$ の係数 $a$）と直線の間の面積：$S=\\dfrac{|a|}{6}(\\beta-\\alpha)^3$'
  ],
  exercises: [
    { level: '基本', q: '$f(x)=x^2-2x$ について、(1) $\\displaystyle\\int_0^3 f(x)\\,dx$ を求めよ。(2) $0\\leqq x\\leqq3$ で、曲線 $y=f(x)$ と $x$ 軸、直線 $x=3$ で囲まれた2つの部分の面積の和を求めよ。', hint: '$f(x)=x(x-2)$ の符号は $x=2$ で変わる。',
      a: '(1) $\\Bigl[\\dfrac{x^3}{3}-x^2\\Bigr]_0^3=9-9=0$<br>(2) $0\\leqq x\\leqq2$ では $f(x)\\leqq0$ なので $-\\displaystyle\\int_0^2 f(x)\\,dx=\\dfrac43$、$2\\leqq x\\leqq3$ では $\\displaystyle\\int_2^3 f(x)\\,dx=\\dfrac43$。和は $\\dfrac83$。' },
    { level: '基本', q: '放物線 $y=2x^2-3x$ と直線 $y=x+6$ で囲まれた部分の面積を求めよ。', hint: '交点の $x$ 座標を求め、$x^2$ の係数に注意して幅の公式を使う。',
      a: '$2x^2-3x=x+6$ から $2(x+1)(x-3)=0$、$x=-1,\\ 3$。直線が上にあるので<br>$S=\\displaystyle\\int_{-1}^{3}\\{-2(x+1)(x-3)\\}\\,dx=\\dfrac26\\{3-(-1)\\}^3=\\dfrac{64}{3}$' },
    { level: '標準', q: '$x\\geqq0$ で $S(x)=\\displaystyle\\int_0^x(t^2-4)\\,dt$ とする。(1) $S(x)$ が最小となる $x$ と最小値を求めよ。(2) $S(x)=0$ となる正の $x$ を求めよ。', hint: '$S\'(x)=x^2-4$。(2)は、負の部分と正の部分が打ち消し合う所。',
      a: '(1) $S\'(x)=(x+2)(x-2)$ なので、$0<x<2$ で減り $x>2$ で増える。$x=2$ のとき最小値 $\\dfrac83-8=-\\dfrac{16}{3}$。<br>(2) $\\dfrac{x^3}{3}-4x=\\dfrac{x}{3}(x^2-12)=0$、$x>0$ から $x=2\\sqrt3$。' },
    { level: '標準', q: '$k>0$ とする。放物線 $y=x^2$ と直線 $y=kx$ で囲まれた部分の面積が $36$ のとき、$k$ の値を求めよ。', hint: '交点は $x=0$ と $x=k$。',
      a: '$S=\\displaystyle\\int_0^k(kx-x^2)\\,dx=\\dfrac{k^3}{6}$。$\\dfrac{k^3}{6}=36$ から $k^3=216$、$k=6$。' },
    { level: '発展', q: '点 $(1,\\ 2)$ を通る傾き $m$ の直線と放物線 $y=x^2$ で囲まれた部分の面積が最小になる $m$ の値と、その最小値を求めよ。', hint: '面積が最小になるのは幅 $\\beta-\\alpha$ が最小のとき。$(\\beta-\\alpha)^2$ を $m$ で表す。',
      a: '直線は $y=m(x-1)+2$。交点は $x^2-mx+m-2=0$ の2つの解 $\\alpha,\\ \\beta$ で、<br>$(\\beta-\\alpha)^2=m^2-4(m-2)=(m-2)^2+4$。これは正なので必ず2点で交わり、$m=2$ のとき最小で、幅は $2$。<br>面積の最小値は $\\dfrac{2^3}{6}=\\dfrac43$（$m=2$、直線 $y=2x$）。', show: { mode: 'line', k: 1, m: 2, n: 0 } }
  ],
  thumb: { mode: 'sum', x: 3.6 }, thumbPlot: 0
});
})();
