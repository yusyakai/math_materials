(() => {
const { C, num } = MA, M = MA.math['m3-sinx-x'], PI = Math.PI;
const far = s => s.u === 'far', U = s => s.u === 'deg' ? 'deg' : 'rad', X = s => far(s) ? s.w : s.u === 'rad' ? s.x : s.d, G = s => M.geom(U(s), X(s));
const asp = g => g.h / g.w;
/** d桁で切り、続きがあれば … をつける */
const cutTo = (v, d) => { const e = MA.round(v, d); return Math.abs(v - e) < 1e-12 ? num(e, d) : `${v < 0 ? '-' : ''}${(Math.trunc(Math.abs(v) * 10 ** d + 1e-9) / 10 ** d).toFixed(d)}\\cdots`; };
const name = s => { const d = s.u === 'deg' ? '°' : '', m = X(s) < 0 ? '-' : ''; return { sin: `${m}sin x${d}`, arc: d ? '弧 AB' : `弧 ${m}x`, tan: `${m}tan x${d}` }; };
const drawZero = g => { g.arc([0, 0], 1, -.6, 2, { color: C.gray, w: 1.6 }).seg([0, 0], [1, 0], { w: 4, color: C.ink }).pt(0, 0, { label: 'O', color: C.ink, dir: 's', keep: true }).pt(1, 0, { label: 'A', color: C.ink, dir: 'se', keep: true }); };
/** △OAB ⊂ 扇形OAB ⊂ △OAT：足されていく部分を重ねずに塗る */
const region = (g, q, k = 1) => {
  const O = [0, 0], arc = []; for (let i = 0; i <= 48; i++) { const a = q.r * i / 48; arc.push([Math.cos(a), Math.sin(a)]); }
  g.poly([...arc, q.T], { fill: C.max, fop: .3 * k, color: 'none' }).poly(arc, { fill: C.main, fop: .5 * k, color: 'none' }).poly([O, q.A, q.B], { fill: C.min, fop: .32 * k, color: 'none' });
};
MA.define({
  id: 'm3-sinx-x', subject: '3', unit: '極限',
  title: 'sin x / x の極限',
  lead: '角 $x$ を $0$ に近づけると、垂線・弧・接線の長さは<b>どれも $0$ に近づく</b>。では、長さの<b>比</b>はどうなるだろう。',
  problem: s => { if (far(s)) return '極限 $\\displaystyle\\lim_{x\\to\\infty}\\frac{\\sin x}{x}$ を求めよ。'; const d = s.u === 'deg' ? '^\\circ' : '';
    return `単位円上の点 $\\mathrm{A}(1,\\ 0)$、$\\mathrm{B}(\\cos x${d},\\ \\sin x${d})$ と、$\\mathrm{A}$ での接線と直線 $\\mathrm{OB}$ の交点 $\\mathrm{T}$ をとる。△OAB、扇形 OAB、△OAT の面積を比べて、$\\displaystyle\\lim_{x\\to0}\\frac{\\sin x${d}}{x}$ を求めよ。`; },
  vary: s => ({ rad: '$x$（∠AOB、ラジアン）を $-1$ から $1$ まで', deg: '$x$（∠AOB、度）を $-60$ から $60$ まで', far: '$x$（グラフの横軸の値）を $1$ から $30$ まで' })[s.u],
  params: [
    { key: 'u', type: 'choice', pick: true, label: '極限', init: 'rad', options: [['rad', '$x\\to0$（ラジアン）'], ['deg', '$x\\to0$（度）'], ['far', '$x\\to\\infty$']], onset: (v, s) => v === 'deg' && s.u === 'rad' ? { d: M.swap('deg', s.x) } : v === 'rad' && s.u === 'deg' ? { x: M.swap('rad', s.d) } : {} },
    { key: 'w', label: '$x$', name: 'x', min: 1, max: 30, step: .5, init: 5, marks: [1, 10, 20, 30], when: far },
    { key: 'x', label: '$x$', name: 'x', min: -1, max: 1, step: .01, init: .8, marks: [-1, -.5, 0, .5, 1], when: s => s.u === 'rad' },
    { key: 'd', label: '$x$', name: 'x', min: -60, max: 60, step: 1, init: 45, marks: [-60, -30, 0, 30, 60], when: s => s.u === 'deg' },
    { key: 'z', type: 'choice', label: '単位円の見方', init: false, options: [[false, '全体（面積）'], [true, '弧を拡大（長さ）']], when: s => !far(s) }
  ],
  layout: 'row',
  plots: [
    { ratio: .66, when: s => !far(s), view: (s, W, H) => { const q = G(s), w = s.z && !q.zero ? M.zoom(q, H / W) : M.whole(q.sg, H / W); return { x: w.x, y: w.y, equal: true, pad: [6, 6, 6, 6] }; }, draw(g, s) {
      const q = G(s), O = [0, 0], n = name(s), sg = q.sg, up = sg > 0, D = up ? { a: 'se', h: 'sw', b: 'nw', t: 'ne' } : { a: 'ne', h: 'nw', b: 'sw', t: 'se' }, fs = g.fs;
      if (q.zero) return void drawZero(g);
      if (s.z) {
        const z = M.zoom(q, asp(g)), L = g.ux(g.X(q.cos) - (q.cos * g.kx > fs * 6.2 ? fs * 1.9 : q.cos * g.kx + fs * .4)), R = g.ux(g.w - g.pad[1] - fs * .4), y3 = q.sin * .27, y1 = q.tan * .84;
        region(g, q, .35);
        g.seg([g.x0, 0], [g.x1, 0], { color: C.gray, w: 1.8 }).seg(O, q.T, { color: C.gray, w: 1.8 });
        g.seg(q.A, q.T, { color: C.max, w: 5 }).arc(O, 1, Math.min(0, q.r), Math.max(0, q.r), { color: C.main, w: 5 }).seg(q.B, q.H, { color: C.min, w: 5 });
        const lab = (k, c, p, right, y = p[1]) => { const e = right ? g.ux(g.X(R) - fs * 4.7) : g.ux(g.X(L) + fs * .3); g.seg([e, y], p, { color: c, w: 1.4 }).seg(p, p, { color: c, w: 11 });
          g.text(right ? R : L, y, n[k], { fixed: true, anchor: 'r', color: c, bold: true }); };
        lab('sin', C.min, [q.cos, sg * y3], false); lab('arc', C.main, q.M, true); lab('tan', C.max, [1, sg * y1], true);
        [[q.A, 'A', D.a], [q.H, 'H', D.h], [q.B, 'B', D.b], [q.T, 'T', D.t]].forEach(([p, l, d]) => g.pt(...p, { label: l, dir: d, keep: true, color: C.ink, r: 4.5 }));
        return;
      }
      region(g, q);
      g.arc(O, 1, up ? -.2 : -2.2, up ? 2.2 : .2, { color: C.gray, w: 1.6 }).seg([g.x0, 0], [g.x1, 0], { color: C.gray, w: 1.6 });
      g.seg(O, q.T, { color: C.ink, w: 2.2 }).seg(O, q.A, { color: C.ink, w: 2.2 }).seg(q.A, q.B, { color: C.min, w: 2.4 });
      g.seg(q.A, q.T, { color: C.max, w: 5 }).arc(O, 1, Math.min(0, q.r), Math.max(0, q.r), { color: C.main, w: 5 }).seg(q.B, q.H, { color: C.min, w: 5 });
      if (q.t > .3) g.angle(O, up ? q.A : q.B, up ? q.B : q.A, { label: s.u === 'deg' ? 'x°' : 'x', r: fs * 1.7 });
      if (q.sin * g.ky > fs * 4.2 && q.cos * g.kx > fs * 6) g.side(q.B, q.H, n.sin, { from: q.A, at: .7, color: C.min, bold: true });
      if (q.tan * g.ky > fs * 3.4) g.side(q.A, q.T, n.tan, { from: O, color: C.max, bold: true });
      g.pt(...O, { label: 'O', dir: up ? 's' : 'n', keep: true, color: C.ink, r: 4 });
      if (q.t > .3) g.pt(...q.H, { label: 'H', dir: up ? 's' : 'n', keep: true, color: C.ink, r: 4 });
      g.pt(...q.A, { label: 'A', dir: D.a, keep: true, color: C.ink, r: 4 }).pt(...q.T, { label: 'T', dir: 'e', keep: true, color: C.ink, r: 4 }).pt(...q.B, { color: C.accent, r: 7 });
      const b = q.t + PI * .75, bd = fs * 1.05 + 10 * g.u; // B は、線 OB と円の間（円の内側）に
      g.text(...q.B, 'B', { fixed: true, dx: bd * Math.cos(b), dy: -sg * bd * Math.sin(b), color: C.accent });
    },
    handles: s => { const q = G(s); return s.z || q.zero ? [] : [{ x: q.B[0], y: q.B[1], name: '点Bを動かす', move: (x, y) => { const a = q.sg * MA.clamp(Math.atan2(q.sg * y, x), .01, 1.05); return s.u === 'rad' ? { x: a } : { d: q.sg * Math.max(1, Math.round(Math.abs(a) * 180 / PI)) }; } }]; } },
    { ratio: .44, view: s => s.u === 'deg' ? { x: [-232, 232], y: [-.0055, .0232] } : far(s) ? { x: [-1.5, 32], y: [-.5, 1.15] } : { x: [-4.05, 4.05], y: [-.32, 1.33] }, draw(g, s) {
      const deg = s.u === 'deg', L = M.LIM[U(s)], x = X(s), f = v => Math.abs(v) < 1e-9 ? L : M.ratio(U(s), v), v = M.ratio(U(s), x), xe = g.x1, q = deg ? 90 : PI / 2;
      g.axes({ x: deg ? 'x°' : 'x', y: '', xticks: false, yticks: false });
      if (far(s)) for (const a of [1, -1]) g.fn(t => a / t, { from: .7, to: 31, color: C.sub, w: 2.6, dash: true });
      else g.secret(() => g.seg([g.x0, L], [g.x1, L], { color: C.gold, w: 2.6, dash: true }).fn(t => M.bounds(U(s), t)[0], { from: -q, to: q, color: C.sub, w: 2.6, dash: true }));
      g.fn(f, { from: far(s) ? .02 : -xe * .87, to: far(s) ? 31 : xe * .87, w: 4.5, n: far(s) ? 700 : 300 });
      if (far(s)) g.text(3.4, 1 / 3.4, 'y=\\frac{1}{x}', { color: C.sub, bold: true, dir: 'ne', gap: 10 * g.u }).text(3, -1 / 3, 'y=-\\frac{1}{x}', { color: C.sub, bold: true, dir: 'se', gap: 10 * g.u }).text(1.2, .78, 'y=\\frac{sin x}{x}', { color: C.main, bold: true, dir: 'e', gap: 40 * g.u });
      else { g.secret(() => g.text(xe * .8, L, deg ? 'y=\\frac{π}{180}' : 'y=1', { color: C.gold, bold: true, dir: deg ? 's' : 'n', gap: 5 }).seg([-xe * (deg ? .46 : .58), L * .7], [-q * Math.acos(.7) / (PI / 2), L * .7], { color: C.sub, w: 1.4 }).text(-xe * (deg ? .48 : .6), L * .7, deg ? 'y=\\frac{π}{180}cos x°' : 'y=cos x', { fixed: true, anchor: 'r', color: C.sub, bold: true })); g.text(q * 1.5, f(q * 1.5), deg ? 'y=\\frac{sin x°}{x}' : 'y=\\frac{sin x}{x}', { color: C.main, bold: true, dir: 'ne', gap: 10 * g.u }); }
      if (v !== null) g.seg([x, 0], [x, v], { color: C.accent, w: 2, dash: true }).pt(x, v, { color: C.accent, r: 8 });
      g.pt(0, L, { color: v === null ? C.max : C.main, r: v === null ? 9 : 6, open: true });
      if (v === null) g.text(0, L, 'x=0 の値はない', { fixed: true, anchor: 'l', color: C.max, bold: true, dx: 14 * g.u, dy: -g.fs * 1.1 });
    },
    handles: s => { const x = X(s), v = M.ratio(U(s), x); return v === null ? [] : [{ x, y: v, name: 'xを動かす', move: a => far(s) ? { w: MA.clamp(a, 1, 30) } : s.u === 'rad' ? { x: MA.clamp(a, -1, 1) } : { d: MA.clamp(a, -60, 60) } }]; } }
  ],
  table: (s, on) => {
    const x = X(s), d = s.u === 'deg' ? '^\\circ' : '', D = 5, c = (k, t) => `\\textcolor{${k}}{${t}}`, ok = ks => x !== 0 && ks.every(on);
    if (far(s)) return { head: ['分子', '$x$ で割る'], rows: [[`$\\sin x=${cutTo(Math.sin(x), 3)}$`, { calc: 'r', label: '$\\dfrac{\\sin x}{x}$', value: `$${cutTo(M.ratio('rad', x), 4)}$` }]], note: ok(['r']) ? '分子は $-1$ 以上 $1$ 以下、分母だけが大きくなる。' : '' };
    const q = G(s), g = q.sg, rows = [['sin', `\\sin x${d}`, C.min, g * q.sin], ['arc', d ? '\\dfrac{\\pi}{180}x' : 'x', C.main, q.r], ['tan', `\\tan x${d}`, C.max, g * q.tan]];
    return { head: ['値', '$x$ で割る'], rows: rows.map(([k, t, col, v]) => [`$${c(col, t)}=${cutTo(v, D - 1)}$`, x === 0 ? '―' : { calc: k, label: `$\\dfrac{${c(col, d && k === 'arc' ? '\\frac{\\pi}{180}x' : t)}}{x}$`, value: `$${cutTo(v / x, D)}$` }]),
      note: x === 0 ? '$x=0$ では分母が $0$ になり、割れない。' : ok(['sin', 'arc', 'tan']) ? `$x$ を $0$ に近づけると、3つとも ${d ? '$\\dfrac{\\pi}{180}=0.01745\\cdots$' : '$1$'} にそろう。` : '' };
  },
  readout: () => [],
  points: [
    `面積の比較：$0<x<\\dfrac{\\pi}{2}$ で $\\sin x<x<\\tan x$、つまり $\\cos x<\\dfrac{\\sin x}{x}<1$`,
    `はさみうちの原理より $\\displaystyle\\lim_{x\\to0}\\frac{\\sin x}{x}=1$（$x$ は<b>ラジアン</b>）`,
    `$\\sin$ の中身と分母をそろえて使う：$\\displaystyle\\lim_{x\\to0}\\frac{\\sin kx}{x}=k$`,
    `$x\\to\\infty$ のときは $0$。$x$ が何に近づくかを先に見る。`
  ],
  exercises: [
    { level: '基本', q: '次の極限を求めよ。<br>(1) $\\displaystyle\\lim_{x\\to0}\\frac{\\sin3x}{x}$　　(2) $\\displaystyle\\lim_{x\\to0}\\frac{\\sin2x}{\\sin5x}$', hint: '$\\sin$ の中身と同じ式を分母に作る。',
      a: '<p>(1) $\\displaystyle\\frac{\\sin3x}{x}=3\\cdot\\frac{\\sin3x}{3x}\\to3$</p><p>(2) $\\displaystyle\\frac{\\sin2x}{\\sin5x}=\\frac25\\cdot\\frac{\\sin2x}{2x}\\cdot\\frac{5x}{\\sin5x}\\to\\frac25$</p>' },
    { level: '標準', q: '極限 $\\displaystyle\\lim_{x\\to0}\\frac{1-\\cos3x}{x^2}$ を求めよ。', hint: '分母と分子に $1+\\cos3x$ をかける。',
      a: '$\\displaystyle\\frac{1-\\cos3x}{x^2}=\\frac{\\sin^23x}{x^2(1+\\cos3x)}=9\\left(\\frac{\\sin3x}{3x}\\right)^2\\cdot\\frac{1}{1+\\cos3x}\\to9\\cdot1\\cdot\\frac12=\\frac92$' },
    { level: '標準', q: '極限 $\\displaystyle\\lim_{x\\to0}\\frac{x+\\tan3x}{\\sin2x}$ を求めよ。', hint: '分母と分子を $x$ で割る。$\\tan3x=\\dfrac{\\sin3x}{\\cos3x}$。',
      a: '<p>$\\displaystyle\\frac{\\tan3x}{x}=3\\cdot\\frac{\\sin3x}{3x}\\cdot\\frac{1}{\\cos3x}\\to3$、$\\displaystyle\\frac{\\sin2x}{x}\\to2$ なので、</p><p>$\\displaystyle\\frac{x+\\tan3x}{\\sin2x}=\\frac{1+\\dfrac{\\tan3x}{x}}{\\dfrac{\\sin2x}{x}}\\to\\frac{1+3}{2}=2$</p>' },
    { level: '標準', q: '次の極限を求めよ。<br>(1) $\\displaystyle\\lim_{x\\to\\infty}\\frac{\\sin3x}{x}$　　(2) $\\displaystyle\\lim_{x\\to\\infty}x\\sin\\frac3x$', hint: '(1) $\\sin3x$ は $-1$ 以上 $1$ 以下。(2) $\\dfrac3x=t$ とおくと、$t$ は何に近づくか。',
      a: '<p>(1) $x>0$ のとき $-\\dfrac1x\\leqq\\dfrac{\\sin3x}{x}\\leqq\\dfrac1x$。両端が $0$ に近づくので、はさみうちの原理より $0$。</p><p>(2) $\\dfrac3x=t$ とおくと $x\\to\\infty$ のとき $t\\to+0$。$\\displaystyle x\\sin\\frac3x=\\frac{3\\sin t}{t}\\to3$</p>' },
    { level: '発展', q: '半径 $1$、中心角 $\\theta\\ (0<\\theta<\\pi)$ の扇形 OAB がある。2つの半径 OA, OB と弧 AB のすべてに接する円の半径を $r$ とする。<br>(1) $r$ を $\\theta$ で表せ。<br>(2) $\\displaystyle\\lim_{\\theta\\to+0}\\frac{r}{\\theta}$ を求めよ。', hint: '円の中心を P とすると $\\mathrm{OP}=1-r$。P から OA に垂線を下ろした直角三角形を見る。',
      a: '<p>(1) P は角 $\\theta$ の二等分線上にあり、P と OA の距離が $r$ なので $r=(1-r)\\sin\\dfrac{\\theta}{2}$。よって $r=\\dfrac{\\sin\\frac{\\theta}{2}}{1+\\sin\\frac{\\theta}{2}}$。</p><p>(2) $\\displaystyle\\frac{r}{\\theta}=\\frac12\\cdot\\frac{\\sin\\frac{\\theta}{2}}{\\frac{\\theta}{2}}\\cdot\\frac{1}{1+\\sin\\frac{\\theta}{2}}\\to\\frac12\\cdot1\\cdot1=\\frac12$</p><p>細い扇形では、内接円の直径 $2r$ が弧の長さ $\\theta$ とほぼ同じになる。</p>' }
  ],
  thumb: { x: .8 }, thumbPlot: 0
});
})();
