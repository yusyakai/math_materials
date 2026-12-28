(() => {
const { C, num, prog } = MA, M = MA.math['mB-recurrence'];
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
const GAP = [C.gold, C.max], THIRD = C.sub, REST = '#a8b3c7';
/** 一般項の段階。α を基準に測り直すと、直線の傾きから「差が p 倍」になることを順に見せる */
const STEPS = s => { const { k, still, p } = S(s), a0 = '直線 $y=px+q$ の $x$ に $a_n$ を入れると、$y$ が次の項 $a_{n+1}$ になる。';
  if (k === 1) return [a0, '$x=a_1$ のときの $y$ が $a_2$。$p=1$ なので $a_2=a_1+q$', ...(s.q === 0 ? ['$q=0$ なので、直線は $y=x$ と重なる。$a_{n+1}=a_n$ で、ずっと同じ値。'] : ['$y=x$ とは平行で、交わらない。$\\alpha=\\alpha+q$ には解がない。', '2直線の高さの差は、どこでも $q$。毎回 $q$ を足すので、公差 $q$ の等差数列。'])];
  const L = [a0, s.q === 0 ? '$x=a_1$ のときの $y$ が $a_2$。$q=0$ なので、もともと $a_2=pa_1$' : '$x=a_1$ のときの $y$ が $a_2$。$q$ も足すので、右の図の棒は前の棒の $p$ 倍にならない。', '入れた値と出る値が同じになる $\\alpha$ を探す。$y=x$ との交点で、$\\alpha=p\\alpha+q$'];
  if (still) return [...L, '$a_1$ がちょうど $\\alpha$。$\\alpha$ からの差がいつも $0$ なので、ずっと $a_n=\\alpha$'];
  L.push('$0$ からではなく、$\\alpha$ から測り直す。左の図の横が $a_1-\\alpha$、縦が $a_2-\\alpha$');
  return L.concat(p === 0 ? ['直線の傾きは $0$。だから縦は $0$ で、$a_2-\\alpha=0$', '次からも同じ直線を使うので、$a_3-\\alpha=0$', '第2項から後は、ずっと $a_n=\\alpha=q$']
    : ['直線の傾きは $p$。だから縦は横の $p$ 倍で、$a_2-\\alpha=p(a_1-\\alpha)$', '赤い長さを横に移す。次も同じ直線を使うので、$a_3-\\alpha=p(a_2-\\alpha)$', '$\\alpha$ からの差は毎回 $p$ 倍。等比数列だから ${a_n-\\alpha=(a_1-\\alpha)p^{n-1}}$']); };
MA.define({
  id: 'mB-recurrence', subject: 'B', unit: '数列',
  title: '漸化式と階段の図',
  lead: '2直線の交点 $\\alpha$ から測ると、直線の傾きが $p$ だから、差が1項ごとに $p$ 倍になる。$p$ の値で、近づくか離れるかが決まる。',
  problem: s => isGen(s) ? '初項が $a_1$ で、$a_{n+1}=pa_n+q$（$p,\\ q$ は定数）を満たす数列 $\\{a_n\\}$ の一般項を求めよ。' : '初項が $a_1$ で、$a_{n+1}=pa_n+q$（$p,\\ q$ は定数）を満たす $\\{a_n\\}$ について、$n$ を大きくするときの $a_n$ の動きを、$p$ の値で場合分けして調べよ。',
  vary: s => `${{ p: '$p$（直線 $y=px+q$ の傾き）', q: '$q$（直線 $y=px+q$ の切片）', a: '初項 $a_1$' }[s.sel]}${isGen(s) ? '' : '、$n$（項の数）'}`,
  params: [
    { key: 'ask', type: 'choice', pick: true, label: '問い', init: 'gen', options: [['gen', '一般項'], ['move', '$a_n$ の動き方']], onset: (v, s) => v === s.ask ? {} : v === 'gen' ? { c: M.half(s.p), st: 0 } : { p: s.c } },
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS, when: isGen },
    { key: 'n', label: '$n$', name: 'n', min: 1, max: 12, step: 1, init: 4, marks: [1, 4, 8, 12], when: isMove },
    { key: 'sel', type: 'choice', label: '変える値', init: 'p', options: [['p', '係数 $p$'], ['q', '定数 $q$'], ['a', '初項 $a_1$']] },
    { key: 'c', label: '$p$', name: 'p', min: -1.5, max: 2, step: .5, init: .5, marks: [-1, 0, 1, 2], when: s => isGen(s) && s.sel === 'p' },
    { key: 'p', label: '$p$', name: 'p', min: -1.5, max: 2, step: .1, init: .5, marks: [-1, 0, 1, 2], when: s => isMove(s) && s.sel === 'p' },
    { key: 'q', label: '$q$', name: 'q', min: -2, max: 4, step: .5, init: 2, marks: [-2, 0, 4], when: s => s.sel === 'q' },
    { key: 'a', label: '$a_1$', name: 'a₁', min: -4, max: 8, step: .5, init: -2, marks: [-4, 0, 8], when: s => s.sel === 'a' }
  ],
  layout: 'row', cols: '3fr 2fr',
  plots: [
    { ratio: .68, title: '直線 $y=px+q$ と $y=x$', view: { x: [LO, HI], y: [LO, HI], equal: true },
      handles: s => [{ x: s.a, y: 0, name: 'a₁', move: x => ({ a: x }) }],
      draw(g, s) {
        const { p, a, al, k, still, n: N } = S(s), gen = isGen(s), st = s.st, P = (i, x, y) => prog(st, i, x, y), n = !gen ? N : st < 5 ? 1 : st < 6 ? 2 : 4, a1 = s.a, L = x => p * x + s.q, same = k === 1 && s.q === 0, f = g.fs, u = g.u;
        const vis = (x, y) => x > g.x0 && x < g.x1 && y > g.y0 && y < g.y1, low = L(a1) >= 0;
        g.axes({ xticks: false, yticks: false, origin: low ? Math.abs(a1 * g.kx) > f * 1.9 && Math.abs(a1 * g.kx - f * .3) > f * 2 : Math.abs(a1 * g.kx + f * .95) > f * 1.1 });
        const y1 = gen ? P(2, 0, .6) : 1; if (y1 > 0) g.fn(x => x, { color: C.gray, w: 3, to: g.x0 + (g.x1 - g.x0) * y1 }); g.fn(L, { color: C.main, w: 4, dash: same ? true : undefined });
        // α からの差：横が a_1-α、縦が a_2-α（傾き p の直角三角形）
        const tri = (x, y, z, cols, nm, u1, u2) => { // 角 (x, α)。横 α→x、縦 α→y。z：濃さ
          const d = x - al, e = y - al; if (u2 > 0) g.poly([[al, al], [x, al], [x, al + e * u2]], { color: 'none', fill: C.band, fop: MA.round(.6 * z * u2, 3) }); if (u1 > 0) g.seg([al, al], [al + d * u1, al], { color: cols[0], w: 6, op: z }); if (e && u2 > 0) g.seg([x, al], [x, al + e * u2], { color: cols[1], w: 6, op: z });
          if (z < 1 || u2 < 1) return; const under = e > 0; // 横の文字が交点と x 軸のすき間に入るときは書かない
          if (Math.abs(d) * g.kx > f * (under && p > 0 ? 4.2 : 2.9) && !(under ? al > 0 && al * g.ky < f * 2.4 : al < 0 && -al * g.ky < f * 2.4)) g.side([al, al], [x, al], nm[0], { from: [x, e ? y : al - 1], at: under && p > 0 ? .62 : .5, color: cols[0], bold: true, gap: 7 * u });
          if (Math.abs(e) * g.ky > f * 1.3) g.side([x, al], [x, y], nm[1], { from: [al, al], color: cols[1], bold: true, gap: 7 * u });
        };
        if (gen && !still && al !== null && st > 2) {
          const [, a2, a3] = a, far = P(5, 0, .3);
          if (far < 1) tri(a1, a2, MA.round(1 - far, 3), GAP, ['a_{1}-α', 'a_{2}-α'], P(3, 0, .5), P(3, .5, 1));
          if (st >= 4 && st < 4.3) g.seg([al, al], [a1, a2], { color: C.main, w: 8 });
          if (st >= 5) tri(a2, a3, 1, [GAP[1], THIRD], ['a_{2}-α', 'a_{3}-α'], 1, 1);
          else if (st > 4 && a2 !== al) { const w = P(5, .2, .6), h = Math.PI / 2 * w, e = a2 - al, q = [a1 + (al - a1) * w, al]; // 赤い長さを、同じ長さのまま回して横へ移す
            g.seg(q, [q[0] + e * Math.sin(h), q[1] + e * Math.cos(h)], { color: GAP[1], w: 6 }); if (w === 1) tri(a2, a3, 1, [GAP[1], THIRD], ['', ''], 1, P(5, .6, 1)); }
        } else if (gen && k === 1 && !still && st > 2) for (const i of [0, 1, 2]) { const z = P(3, i / 4, i / 4 + .4); if (z > 0) g.seg([a[i], a[i]], [a[i], a[i] + s.q * z], { color: C.max, w: 6 }); if (z === 1 && !i) g.side([a1, a1], [a1, a[1]], 'q', { from: [a1 + (s.q > 0 ? 9 : -9), 0], color: C.max, bold: true, gap: 7 * u }); }
        // 階段。一般項では a_1 → a_2 の縦の線から始め、段階5・6で先へのばす
        if (!gen) g.poly(M.web(p, s.q, a1, n), { close: false, color: C.accent, w: 2.6 });
        else if (st > 0) { const v = P(1); g.seg([a1, 0], [a1, a[1] * v], { color: C.accent, w: 2.6, op: st > 2.5 ? .5 : 1 }); if (st > 5.2) g.poly(M.web(p, s.q, a1, 4).slice(1), { close: false, color: C.accent, w: 2.2, op: .55 });
          if (v === 1 && st <= 2) { g.seg([a1, a[1]], [0, a[1]], { color: C.accent, w: 2.4, dash: true }).pt(a1, a[1], { color: C.accent, r: 6 }); if (Math.abs(a1) * g.kx > f && Math.abs(a[1]) * g.ky > f && vis(0, a[1])) g.text(0, a[1], 'a_{2}', { fixed: true, anchor: a1 < 0 ? 'l' : 'r', dx: (a1 < 0 ? 8 : -8) * u, color: C.accent, bold: true }); } }
        // 直線の名前：交点から遠い側の端で、2直線の外側（階段は2直線の間を通る）。交点が右に寄るか、a_1 が右端に近いときだけ左の端
        const right = al === null || al < LO + 3.5 || (al < HI - 3.4 && !(a1 > al && a1 > HI - 4)), ends = h => { const X = MA.range(0, 200).map(i => g.x0 + (g.x1 - g.x0) * i / 200).filter(x => vis(x, h(x) + 1.2 * f / g.ky) && vis(x, h(x) - 1.2 * f / g.ky)); return right ? X[X.length - 1] : X[0]; };
        const name = (h, o, t, col, w) => { const x = ends(h); if (x === undefined) return; const m = h === L ? p : 1, dx = (right ? -1 : 1) * (w * f / Math.hypot(1, m) + 4) / g.kx, P = [x, h(x)], Q = [x + dx, h(x + dx)]; g.side(P, Q, t, { from: [P[0], o(P[0]) === h(P[0]) ? h(P[0]) - 1 : o(P[0])], color: col, bold: true, gap: 5 * u }); };
        if (!same) name(L, x => x, 'y=px+q', C.main, 3.4); if (y1 === 1) name(x => x, L, 'y=x', C.gray, 2);
        // 直線 y=x の上の a_2, a_3, …：階段の外側
        const A1 = [(a1 > 0 && !low ? 1.1 : -1.1) * f, (low ? 1.05 : -1.05) * f], put = al === null ? [[a1, 0]] : [[a1, 0], [al, al]];
        a.forEach((v, i) => { if (!i || i >= n || !vis(v, v)) return; const t = v > a[i - 1], q = t ? 1 : -1; // a_1 の文字とも離れているときだけ書く
          const far = !still && Math.hypot((v - a1) * g.kx + q * f * .95 - A1[0], -v * g.ky + q * f * .75 - A1[1]) > f * 1.5 && put.every(([x, y]) => Math.hypot((x - v) * g.kx, (y - v) * g.ky) > f * 2);
          g.pt(v, v, { color: C.accent, r: i === n - 1 ? 7 : 4.5 }); if (far) { put.push([v, v]); g.text(v, v, `a_{${i + 1}}`, { fixed: true, dx: q * f * .95, dy: q * f * .75, color: C.accent, bold: true }); } });
        g.pt(a1, 0, { color: C.accent, r: 8 }).text(a1, 0, 'a_{1}', { fixed: true, dx: A1[0], dy: A1[1], color: C.accent, bold: true });
        const showA = !gen || st > 1 && P(2, .6, 1) > 0; if (showA && al !== null && vis(al, al)) g.pt(al, al, { color: C.min, r: 8 }).text(al, al, 'α', { fixed: true, dx: p > 0 ? .75 * f : 0, dy: (p > 0 ? 1 : 1.25) * f, bold: true, color: C.min, size: 1.15 });
        const note = same ? '2直線が重なる' : k === 1 ? '平行で交点がない' : !vis(al, al) ? '交点は枠の外' : ''; if (note && (!gen || st >= 2)) g.text(g.x1, g.y0, note, { fixed: true, anchor: 'r', dy: -.7 * f, color: C.min, bold: true });
      } },
    { ratio: .42, title: '横軸は $n$、縦軸は $a_n$', view: s => ({ x: isGen(s) ? [-.4, 5.3] : [-.6, 13.9], y: [LO - 1.6, HI + 1.6] }),
      draw(g, s) {
        const { a, al, still, n } = S(s), f = g.fs, inY = v => v >= g.y0 && v <= g.y1, cut = v => MA.clamp(v, g.y0 - 2, g.y1 + 2), G = isGen(s), w = G ? 8 : 5, P = (i, x, y) => prog(s.st, i, x, y), seen = G ? P(1) : 1, base = G && al !== null ? P(3) : 1, dif = G && al === null ? P(3) : 1;
        g.axes({ x: 'n', y: '', origin: false, xticks: false, yticks: false });
        for (let i = 1; i <= (G ? 4 : 12); i++) g.seg([i, 0], [i, g.uy(g.Y(0) + 5 * g.u)], { color: C.ink, w: 1.4 });
        if (al !== null && inY(al) && (!G || s.st > 1 && P(2, .6, 1) > 0)) g.seg([0, al], [g.x1, al], { color: C.min, w: 3, dash: true }).text(0, al, 'α', { fixed: true, anchor: 'l', dx: 6 * g.u, dy: (al > HI ? 1 : -1) * .85 * f, color: C.min, bold: true, size: 1.15 });
        // 棒：初めは 0 から、段階3で α から測り直す。p=1 では、段階3で前の項との差に変える
        if (!still || G) a.forEach((v, i) => { if (G && i && seen < .5) return; const pre = G && Math.min(base, dif) < .5, b = al !== null ? al * base : pre ? 0 : a[i - 1]; if (b === undefined) return; if (al === null && !pre) g.seg([i, cut(b)], [i + 1, cut(b)], { color: C.gray, w: 1.8, dash: true });
          if (Math.abs(v - b) > 1e-9) g.seg([i + 1, cut(b)], [i + 1, cut(v)], { color: pre ? REST : G ? (al === null ? C.max : [...GAP, THIRD][i] || REST) : i === n - 1 ? C.max : REST, w }); });
        if (G && s.st === 6 && al !== null && inY(al) && !still && S(s).k !== 3) [0, 1, 2].forEach(i => g.text(i + 1.5, al, '×p', { fixed: true, dy: (a[i] > al || a[i + 1] > al ? 1 : -1) * .9 * f, color: C.sub, bold: true }));
        a.forEach((v, i) => { if (!inY(v) || G && i && seen < .5) return; const now = i === n - 1, out = v >= (G && base < .5 ? 0 : al ?? v) ? -1 : 1; g.pt(i + 1, v, { color: C.accent, r: now || !i ? 8 : 6 });
          if (!G && !i) g.text(1, v, 'a_{1}', { fixed: true, dy: out * 1.15 * f, color: C.accent, bold: true }); // 右どなりの点に重ならないよう、α と反対の側
          else if (G || now) g.text(i + 1, v, `a_{${i + 1}}`, { fixed: true, anchor: 'l', dx: 9 * g.u, dy: (v > g.y1 - 1.1 * f / g.ky ? 1 : v < g.y0 + 1.1 * f / g.ky ? -1 : out) * .6 * f, color: C.accent, bold: true }); });
      } }
  ],
  formula: s => `$a_1=${frac(s.a)},\\quad a_{n+1}=${linear(S(s).p, s.q, 'a_n')}$`,
  table: (s, on) => { if (!isGen(s) || s.st < 3) return null; const { p, a, al, k, still } = S(s), T = i => `$a_${i + 1}=${fr(a[i])}$`, done = i => i.every(j => on('r' + j)) ? `一般項：${general(s)}` : '';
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
