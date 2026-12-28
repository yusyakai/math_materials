(() => {
const { C, num } = MA, M = MA.math['m3-e-tangent'];
const base = s => s.mode === 'seq' ? M.base(s.n) : s.pick === 'e' ? M.E : s.a;
const n3 = v => num(v, 3);
const eq = (v, d = 3) => (Math.abs(v - MA.round(v, d)) < 1e-10 ? '=' : '\\fallingdotseq ') + num(v, d), A01 = '$\\mathrm{A}(0,\\ 1)$', ET = 'e=2.71828\\cdots';
const lin = s => s.mode === 'line' || s.mode === 'seq', isBase = s => s.mode === 'line' || s.mode === 'rate';
const V = { line: { x: [-2.3, 3.2], y: [-1.05, 4.5] }, rate: { x: [-2.1, 2.1], y: [-1.1, 4.9] }, touch: { x: [-3.4, 2.4], y: [-.75, 4.85], equal: true }, seq: { x: [-.9, 1.35], y: [-.18, 2.4] } };
/** 点(px,py)を通る傾き k の直線の、枠の上端か右端に近い点（名前を置く所） */
const end = (v, px, py, k, r = .1) => { const Y = v.y[1] - (v.y[1] - v.y[0]) * r, X = v.x[1] - (v.x[1] - v.x[0]) * r, x = Math.min(X, px + (Y - py) / k); return [x, py + k * (x - px)]; };
/** 点の文字を、点から決まった向き（文字の大きさの何倍か）へ置く。clear なら y 軸に重なるとき右へよける */
const lab = (g, x, y, t, dx, dy, color, clear) => { let X = g.X(x) + dx * (g.fs + 4 * g.u); const h = g.fs * .38 + 4 * g.u, ax = g.X(0); if (clear && Math.abs(X - ax) < h) X = ax + h; g.text(g.ux(X), g.uy(g.Y(y) + dy * (g.fs + 4 * g.u)), t, { fixed: true, anchor: 'm', color, bold: true }); };
const HS = [.1, .01, .001], NS = [10, 100, 1000, 10000];
MA.define({
  id: 'm3-e-tangent', subject: '3', unit: '微分法',
  title: '指数関数の接線と e',
  lead: '底 $a$ を動かして、曲線 $y=a^x$ が直線 $y=x+1$ と<b>交わらずに触れるだけ</b>になる瞬間をさがそう。',
  problem: s => ({
    line: `$a>1$ とする。曲線 $y=a^x$ が点 ${A01} で直線 $y=x+1$ に接するような、$a$ の値を求めよ。`,
    rate: `$a>1$ とする。曲線 $y=a^x$ 上の2点 ${A01}、$\\mathrm{B}(h,\\ a^h)$ を通る直線の傾きが、$h\\to0$ のとき $1$ に近づくような $a$ の値を求めよ。`,
    touch: '曲線 $y=e^x$ 上の点 $\\mathrm{P}(t,\\ e^t)$ での接線と $x$ 軸の交点を $\\mathrm{T}$、$\\mathrm{P}$ から $x$ 軸に下ろした垂線を $\\mathrm{PH}$ とする。線分 $\\mathrm{TH}$ の長さを求めよ。',
    seq: `$n$ は自然数、$a=\\left(1+\\frac1n\\right)^n$ とする。曲線 $y=a^x$ と直線 $y=x+1$ の ${A01} 以外の共有点 $\\mathrm{Q}$ と、$n\\to\\infty$ のときの $a$ の極限を求めよ。`
  })[s.mode],
  vary: s => ({ line: '$a$（曲線 $y=a^x$ の底）を $1.7$ から $4.5$ まで', rate: '$h$（$\\mathrm{B}$ の $x$ 座標）を $-1$ から $1$ まで、$a$（底）', touch: '$t$（接点 $\\mathrm{P}$ の $x$ 座標）を $-2$ から $1.5$ まで', seq: '$n$（底 $a$ を決める自然数）を $1$ から $20$ まで' })[s.mode],
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '問い', init: 'line', options: [['line', '底 $a$'], ['rate', '平均変化率'], ['touch', '接線と $x$ 軸'], ['seq', '$e$ と数列']] },
    { key: 'a', label: '$a$', name: 'a', min: 1.7, max: 4.5, step: .02, init: 2, marks: [2, 3, 4], when: s => isBase(s) && s.pick === 'free' },
    { key: 'h', label: '$h$', name: 'h', min: -1, max: 1, step: .05, init: .8, marks: [-1, 0, 1], when: s => s.mode === 'rate' },
    { key: 'pick', type: 'choice', label: '底', init: 'free', options: [['free', 'スライダーの $a$'], ['e', 'ちょうど $e$']], when: isBase },
    { key: 't', label: '$t$', name: 't', min: -2, max: 1.5, step: .05, init: .5, marks: [-1, 0, 1], when: s => s.mode === 'touch' },
    { key: 'tri', type: 'toggle', label: '三角形 PTH をかく', init: false, when: s => s.mode === 'touch' },
    { key: 'n', label: '$n$', name: 'n', min: 1, max: 20, step: 1, init: 2, marks: [1, 5, 10, 20], when: s => s.mode === 'seq' }
  ],
  layout: 'row',
  plots: [
    { ratio: .54, view: s => V[s.mode], draw(g, s) {
      const v = V[s.mode];
      if (s.mode === 'touch') {
        const r = M.touch(s.t), k = s.t, P = [k, r.y], T = [r.foot, 0], F = [k, 0];
        g.axes({ xticks: false, yticks: false, origin: false });
        if (s.tri) g.poly([T, F, P], { fill: C.gold, fop: .22, close: true, color: C.gold, w: 2 }).angle(F, T, P, { right: true, color: C.gold });
        g.fn(x => Math.exp(x), { w: 5 }).fn(x => r.m * x + r.b, { color: C.max, w: 3.5 });
        g.seg(F, P, { color: s.tri ? C.gold : C.gray, w: s.tri ? 5 : 2, dash: !s.tri });
        if (s.tri) { g.seg(T, F, { color: C.gold, w: 5 }); if (r.y * g.ky > 1.6 * g.fs) g.side(F, P, 'e^{t}', { from: T, color: C.gold, bold: true }); }
        g.text(-2.75, Math.exp(-2.75), 'y=e^{x}', { color: C.main, bold: true, dir: 'n', gap: 8 });
        g.pt(...F, { color: C.gray, r: 5 }).pt(...T, { color: C.max, r: 7 }).pt(...P, { color: C.accent, r: 9 });
        lab(g, ...T, 'T', .6, .7, C.max, true); lab(g, ...F, 'H', .6, .7, C.ink, true); lab(g, ...P, 'P', -1.1, -1.05, C.accent);
        return;
      }
      const a = base(s), k = M.slope(a), f = x => M.f(a, x), name = s.pick === 'e' && s.mode !== 'seq' ? 'y=e^{x}' : 'y=a^{x}';
      g.axes({ xticks: false, yticks: false });
      if (lin(s)) {
        const q = M.other(a); if (q !== null) g.area(f, x => x + 1, Math.min(0, q), Math.max(0, q), { fill: C.min, fop: .3 });
        if (s.mode === 'line') g.fn(x => k * x + 1, { color: C.max, w: s.pick === 'e' ? 8 : 3 });
        g.fn(f, { w: 5, n: 400 }).fn(x => x + 1, { color: C.sub, w: 3, dash: true });
        s.mode === 'line' ? g.text(-1.55, -.55, 'y=x+1', { color: C.sub, bold: true, dir: 'se', gap: 6 }) : g.text(-.6, .4, 'y=x+1', { color: C.sub, bold: true, dir: 'se', gap: 6 });
        if (s.mode === 'line') { const p = end(v, 0, 1, k); g.text(...p, '接線', { color: C.max, bold: true, dir: k < 1 ? 'se' : 'nw', gap: 8 }); }
        if (q !== null) g.pt(q, q + 1, { color: C.min, r: 8, }); if (q !== null && (s.mode === 'seq' || Math.abs(q) > .05)) lab(g, q, q + 1, 'Q', -.65, -.75, C.min, q > 0);
      } else {
        const r = M.rate(a, s.h), p = end(v, 0, 1, k);
        g.fn(f, { w: 5, n: 400 }).fn(x => k * x + 1, { color: C.max, w: 3 }); s.h >= 0 ? g.text(...p, '接線', { color: C.max, bold: true, dir: 'se', gap: 8 }) : g.text(Math.max(-1.55, -1.55 / k), 1 + k * Math.max(-1.55, -1.55 / k), '接線', { color: C.max, bold: true, dir: 'se', gap: 8 });
        if (r !== null) { const B = [s.h, f(s.h)]; g.fn(x => r * x + 1, { color: C.gold, w: 3, dash: true }); if (Math.abs(s.h) > .3) g.seg([0, 1], [s.h, 1], { color: C.gold, w: 3 }).seg([s.h, 1], B, { color: C.gold, w: 3 }); if (Math.abs(s.h) > .49) g.side([0, 1], [s.h, 1], 'h', { from: B, at: .62, color: C.gold, bold: true }); g.pt(...B, { color: C.gold, r: 8, }); if (Math.abs(s.h) > .12) lab(g, ...B, 'B', -.6, -.75, C.gold, s.h > 0); }
      }
      const x = v.x[0] + (s.mode === 'seq' ? .17 : .14) * (v.x[1] - v.x[0]); g.text(x, f(x), name, { color: C.main, bold: true, dir: 'n', gap: 8 });
      g.pt(0, 1, { color: C.accent, r: 9 }); lab(g, 0, 1, 'A', .75, .7, C.accent);
    }, handles: s => s.mode === 'touch' ? [{ x: s.t, y: Math.exp(s.t), name: '接点P', move: x => ({ t: MA.clamp(MA.round(Math.round(x * 20) / 20, 2), -2, 1.5) }) }] : [] },
    { ratio: .46, when: s => s.mode === 'line', title: '差 $a^x-(x+1)$（拡大）。<b style="color:#0b7a75">緑</b>は曲線が直線の下', view: { x: [-1.6, 2.6], y: [-.36, .66] }, draw(g, s) {
      const a = base(s), q = M.other(a), d = x => M.f(a, x) - x - 1;
      g.axes({ x: 'x', y: '差', xticks: false, yticks: false, origin: false });
      if (q !== null) g.area(d, () => 0, Math.min(0, q), Math.max(0, q), { fill: C.min, fop: .35 });
      g.fn(d, { w: 5, n: 400 });
      if (q !== null) { g.pt(q, 0, { color: C.min, r: 8 }); if (Math.abs(q) * g.kx > 1.7 * g.fs) lab(g, q, 0, 'Q', q > 0 ? .7 : -.7, .7, C.min); }
      g.pt(0, 0, { color: C.accent, r: 9 }); lab(g, 0, 0, 'A', .7, q !== null && q < 0 ? .75 : -.75, C.accent); // 差が負になる側をよける
    } },
    { ratio: .6, when: s => s.mode === 'rate', title: '横軸 $h$：<b style="color:#8a6100">直線ABの傾き</b>', view: { x: [-1.2, 1.2], y: [-.4, 3.9] }, draw(g, s) {
      const a = base(s), k = M.slope(a), r = M.rate(a, s.h);
      g.axes({ x: 'h', y: '', xticks: false, yticks: false }).hline(1, { color: C.sub, dash: true, w: 2.5 }).fn(h => M.rate(a, h) ?? k, { from: -1, to: 1, w: 4 });
      g.text(-1, 1, '傾き 1', { color: C.sub, bold: true, dir: 'n', keep: true, gap: 6 });
      g.pt(0, k, { color: C.max, r: 8, open: true }).text(0, k, s.pick === 'e' ? '1' : 'log a', { secret: true, color: C.max, bold: true, dir: 'nw', keep: true, gap: 12 });
      if (r !== null) g.drop(s.h, r, { color: C.gold, y: false }).pt(s.h, r, { color: C.gold, r: 8 });
    } },
    { ratio: .6, when: s => s.mode === 'seq', title: '横軸 $n$：底 $\\left(1+\\frac1n\\right)^n$', view: { x: [-1.6, 21.5], y: [1.82, 2.88] }, draw(g, s) {
      g.axes({ x: 'n', y: '', origin: [0, 1.9], xticks: [[1, '1'], [10, '10'], [20, '20']], yticks: [[2, '2']] });
      g.secret(() => g.hline(M.E, { color: C.max, dash: true, w: 3 }).text(3, M.E, 'e', { color: C.max, bold: true, dir: 'n', gap: 6, size: 1.2 }));
      for (let n = 1; n <= 20; n++) g.pt(n, M.base(n), { color: n <= s.n ? C.main : '#a9b4c9', r: 4.5 });
      g.seg([s.n, g.y0], [s.n, M.base(s.n)], { color: C.gray, dash: true, w: 2 }).pt(s.n, M.base(s.n), { color: C.accent, r: 9, }); lab(g, s.n, M.base(s.n), 'a', .6, .7, C.accent);
    } }
  ],
  table: (s, on) => {
    if (s.mode === 'touch') { const r = M.touch(s.t); return { rows: [['$\\mathrm{T}$ の $x$ 座標', `$${num(r.foot)}$`], ['$\\mathrm{H}$ の $x$ 座標', `$${num(s.t)}$`], ['線分 $\\mathrm{TH}$', { calc: 'TH', label: '$\\mathrm{TH}$', value: `$${num(s.t - r.foot)}$` }]], note: on('TH') ? '$t$ を動かしても、$\\mathrm{TH}$ は変わらない。' : '' }; }
    if (s.mode === 'rate') {
      const a = base(s), hs = [...(M.rate(a, s.h) === null || HS.includes(s.h) ? [] : [s.h]), ...HS], L = h => `\\dfrac{${s.pick === 'e' ? 'e' : 'a'}^{${num(h, 3)}}-1}{${num(h, 3)}}`;
      return { title: '直線 $\\mathrm{AB}$ の傾き', rows: hs.map((h, i) => { const now = hs.length > HS.length && !i; return [`$h=${num(h, 3)}$${h === s.h ? '（図）' : ''}`, { calc: now ? 'h' : 'h' + h, label: `$${L(h)}$`, value: `約 $${M.rate(a, h).toFixed(4)}$` }]; }),
        note: HS.every(h => on('h' + h)) ? (s.pick === 'e' ? '$h\\to0$ のとき $1$ に近づく。' : `$h\\to0$ のとき $\\log a${eq(M.slope(a), 4)}$ に近づく。`) : '' };
    }
    if (s.mode === 'seq') return { title: '$n$ をもっと大きくする', rows: NS.map(n => [`$n=${n}$`, { calc: 'n' + n, label: `$\\left(1+\\frac{1}{${n}}\\right)^{${n}}$`, value: `約 $${M.base(n).toFixed(4)}$` }]), note: NS.every(n => on('n' + n)) ? `$n\\to\\infty$ のとき $${ET}$ に近づく。` : '' };
    return null;
  },
  readout: s => {
    if (s.mode === 'touch') return [['接線の傾き（$=\\mathrm{PH}$）', `$e^t${eq(M.touch(s.t).m)}$`, C.accent]];
    const a = base(s), k = M.slope(a), q = M.other(a), e = s.pick === 'e', E = ['底 $a$', `$${ET}$`, C.main];
    if (s.mode === 'seq') return [['底 $a$（図）', `$${n3(a)}$`, C.main], ['共有点 $\\mathrm{Q}$', s.n === 1 ? '$(1,\\ 2)$' : `$\\left(\\frac{1}{${s.n}},\\ 1+\\frac{1}{${s.n}}\\right)$`, C.min]];
    if (s.mode === 'rate') return e ? [E] : [];
    return [['A での接線の傾き', e ? '$1$' : `$\\log a${eq(k)}$`, C.max], ['A 以外の共有点 Q', q === null ? 'ない' : `$(${n3(q)},\\ ${n3(q + 1)})$`, C.min], ...(e ? [E] : [])];
  },
  cases: s => {
    const W = ['傾き $<1$', '傾き $=1$', '傾き $>1$'];
    if (s.mode !== 'line') return { groups: [] };
    const c = M.side(base(s)) + 1, T = ['$a<e$（A の右でも交わる）', '$a=e$（A で接する）', '$a>e$（A の左でも交わる）'];
    return { groups: [{ title: 'A での接線の傾き', items: T.map((x, i) => ({ when: W[i], then: x, on: i === c })) }] };
  },
  points: [
    `$e$ は、$y=a^x$ の点 $(0,1)$ での接線の傾きが $1$ になる底。$\\displaystyle\\lim_{h\\to0}\\frac{e^h-1}{h}=1$`,
    `$(e^x)'=e^x$：接線の傾きは<b>接点の高さ</b>に等しい。底が $a$ なら $(a^x)'=a^x\\log a$`,
    `$\\displaystyle\\lim_{h\\to0}(1+h)^{\\frac1h}=\\lim_{n\\to\\infty}\\left(1+\\frac1n\\right)^n=e$`
  ],
  exercises: [
    { level: '基本', q: '曲線 $y=e^x$ 上の $x=2$ の点における接線の方程式と、その接線が $x$ 軸と交わる点の座標を求めよ。', hint: '傾きは接点の高さと同じ。',
      a: '接点は $(2,\\ e^2)$、傾きは $e^2$。$y-e^2=e^2(x-2)$ より $y=e^2x-e^2$。$y=0$ とすると $x=1$ なので、交点は $(1,0)$。接点の1つ左になっている。', show: { mode: 'touch', t: 1.5, tri: true } },
    { level: '基本', q: '次の極限を求めよ。<br>(1) $\\displaystyle\\lim_{h\\to0}\\frac{e^{3h}-1}{h}$　(2) $\\displaystyle\\lim_{n\\to\\infty}\\left(1+\\frac2n\\right)^n$', hint: '(1) $3h=k$、(2) $\\dfrac2n=k$ とおき、知っている形を作る。',
      a: '(1) $3h=k$ とおくと $\\displaystyle 3\\cdot\\lim_{k\\to0}\\frac{e^k-1}{k}=3$。<br>(2) $\\dfrac2n=k$ とおくと $n=\\dfrac2k$ で、$\\displaystyle\\lim_{k\\to+0}\\left\\{(1+k)^{\\frac1k}\\right\\}^2=e^2$。' },
    { level: '標準', q: '原点から曲線 $y=e^x$ にひいた接線の方程式と、接点の座標を求めよ。', hint: '接点の $x$ 座標を $t$ とおく。$x$ 軸との交点が原点になるのはいつか。',
      a: '接線 $y-e^t=e^t(x-t)$ が $(0,0)$ を通るので $-e^t=-te^t$。$e^t\\ne0$ だから $t=1$。接線は $y=ex$、接点は $(1,\\ e)$。', show: { mode: 'touch', t: 1, tri: true } },
    { level: '標準', q: '曲線 $y=2^x$ 上の $x=t$ の点における接線が、$x$ 軸と交わる点の $x$ 座標を $s$ とする。$t-s$ は $t$ によらず一定であることを示し、その値を求めよ。', hint: '$(2^x)\'=2^x\\log2$。',
      a: '接線は $y-2^t=2^t\\log2\\,(x-t)$。$y=0$ とし、$2^t\\ne0$ で割ると $-1=\\log2\\,(s-t)$。よって $t-s=\\dfrac{1}{\\log2}$（約 $1.44$）で一定。底が $e$ なら $\\log e=1$ なので、この差が $1$ になる。' },
    { level: '発展', q: 'すべての実数 $x$ について $e^x\\geqq kx$ が成り立つような、定数 $k$ の値の範囲を求めよ。', hint: '$y=kx$ は原点を通る直線。曲線に接するときの傾きと比べる。$k<0$ のときも調べる。',
      a: '$k<0$ のとき：$x=\\dfrac1k<0$ とすると、$e^x<1=kx$ となり成り立たない。<br>$k=0$ のとき：$e^x>0$ で成り立つ。<br>$k>0$ のとき：$f(x)=e^x-kx$ は $f\'(x)=e^x-k$ より $x=\\log k$ で最小値 $k(1-\\log k)$ をとる。これが $0$ 以上になるのは $\\log k\\leqq1$、すなわち $0<k\\leqq e$。<br>まとめて $0\\leqq k\\leqq e$。$k=e$ が、原点を通る接線 $y=ex$ の場合。' }
  ],
  thumb: { mode: 'line', pick: 'free', a: 2 }
});
})();
