(() => {
const { C, num } = MA, M = MA.math['m3-sinx-x'], PI = Math.PI;
const X = s => s.u === 'rad' ? s.x : s.d, G = s => M.geom(s.u, X(s)), far = s => s.u === 'rad' && s.far;
const exact = v => Math.abs(v - MA.round(v, 4)) < 1e-12, sig = v => exact(v) ? num(v, 4) : v.toPrecision(6), asp = g => g.h / g.w;
const LINES = [['sin', C.min], ['arc', C.main], ['tan', C.max]];
const name = s => { const d = s.u === 'deg' ? '°' : '', n = X(s) < 0; return n ? { sin: `sin(-x${d})`, arc: d ? '弧 AB' : '弧 -x', tan: `tan(-x${d})` } : { sin: `sin x${d}`, arc: d ? '弧 AB' : '弧 x', tan: `tan x${d}` }; };
const drawZero = g => { g.arc([0, 0], 1, -.6, 2, { color: C.gray, w: 1.6 }).seg([0, 0], [1, 0], { w: 4, color: C.ink }).pt(0, 0, { label: 'O', color: C.ink, dir: 's' }).pt(1, 0, { label: 'A', color: C.ink, dir: 'se' });
  g.text(.26, 1.42, 'x=0 では三角形も扇形も', { fixed: true, anchor: 'm', bold: true, color: C.max }).text(.26, 1.42, 'つぶれて、比をとれない', { fixed: true, anchor: 'm', bold: true, color: C.max, dy: g.fs * 1.4 }); };
const region = (g, q, k = 1) => { // 3つの図形の面積と線
  const O = [0, 0], arc = []; for (let i = 0; i <= 48; i++) { const a = q.r * i / 48; arc.push([Math.cos(a), Math.sin(a)]); }
  g.poly([O, q.A, q.T], { fill: C.max, fop: .2 * k, close: true, color: 'none', w: 0 }).poly([O, ...arc], { fill: C.main, fop: .26 * k, close: true, color: 'none', w: 0 }).poly([O, q.A, q.B], { fill: C.min, fop: .34 * k, close: true, color: 'none', w: 0 });
};
MA.define({
  id: 'm3-sinx-x', subject: '3', unit: '極限',
  title: 'sin x / x の極限',
  lead: '角 $x$ を $0$ に近づけると、垂線・弧・接線の長さは<b>どれも $0$ に近づく</b>。では、長さの<b>比</b>はどうなるだろう。',
  params: [
    { key: 'x', label: '$x$（ラジアン）', name: 'x', min: -1, max: 1, step: .01, init: .8, marks: [-1, -.5, 0, .5, 1], when: s => s.u === 'rad' },
    { key: 'd', label: '$x$（度）', name: 'x', min: -60, max: 60, step: 1, init: 45, marks: [-60, -30, 0, 30, 60], when: s => s.u === 'deg' },
    { key: 'z', type: 'choice', label: '単位円の見方', init: false, options: [[false, '全体（面積）'], [true, '弧を拡大（長さ）']] },
    { key: 'u', type: 'choice', label: '角の単位', init: 'rad', options: [['rad', '弧度法'], ['deg', '度数法']], onset: (v, s) => v === 'deg' ? { d: M.swap('deg', s.x) } : { x: M.swap('rad', s.d) } },
    { key: 'far', type: 'toggle', label: 'グラフを遠くまで見る', init: false, when: s => s.u === 'rad' }
  ],
  layout: 'row',
  plots: [
    { ratio: .74, view: (s, W, H) => { const q = G(s), w = s.z && !q.zero ? M.zoom(q, H / W) : M.whole(q.sg, H / W); return { x: w.x, y: w.y, equal: true, pad: [6, 6, 6, 6] }; }, draw(g, s) {
      const q = G(s), O = [0, 0], n = name(s), sg = q.sg, up = sg > 0, D = up ? { a: 'se', h: 'sw', b: 'nw', t: 'ne' } : { a: 'ne', h: 'nw', b: 'sw', t: 'se' }, fs = g.fs;
      if (q.zero) return void drawZero(g);
      if (s.z) {
        const z = M.zoom(q, asp(g)), L = g.ux(g.pad[3] + fs * .4), R = g.ux(g.w - g.pad[1] - fs * .4), y3 = q.sin * .4, y1 = q.tan * .84;
        region(g, q, .35);
        g.seg([g.x0, 0], [g.x1, 0], { color: C.gray, w: 1.8 }).seg(O, q.T, { color: C.gray, w: 1.8 });
        g.seg(q.A, q.T, { color: C.max, w: 5 }).arc(O, 1, Math.min(0, q.r), Math.max(0, q.r), { color: C.main, w: 5 }).seg(q.B, q.H, { color: C.min, w: 5 });
        const lab = (k, c, p, right, y = p[1]) => { const e = right ? g.ux(g.X(R) - fs * 4.7) : g.ux(g.X(L) + fs * 4.7); g.seg([e, y], p, { color: c, w: 1.4 }).seg(p, p, { color: c, w: 11 });
          g.text(right ? R : L, y, n[k], { fixed: true, anchor: right ? 'r' : 'l', color: c, bold: true, dy: -fs * .62 }).text(right ? R : L, y, sig(q[k]), { fixed: true, anchor: right ? 'r' : 'l', color: c, dy: fs * .62 }); };
        lab('sin', C.min, [q.cos, sg * y3], false); lab('arc', C.main, q.M, true); lab('tan', C.max, [1, sg * y1], true);
        [[q.A, 'A', D.a], [q.H, 'H', D.h], [q.B, 'B', D.b], [q.T, 'T', D.t]].forEach(([p, l, d]) => g.pt(...p, { label: l, dir: d, color: C.ink, r: 4.5 }));
        const m = 1 / z.k; g.text(L, up ? g.y1 : g.y0, `全体の図の ${m < 10 ? num(m, 1) : Math.round(m)} 倍`, { fixed: true, anchor: 'l', bold: true, color: C.ink, dy: up ? fs * .8 : -fs * .8 });
        return;
      }
      region(g, q);
      g.arc(O, 1, up ? -.2 : -2.2, up ? 2.2 : .2, { color: C.gray, w: 1.6 }).seg([g.x0, 0], [g.x1, 0], { color: C.gray, w: 1.6 });
      g.seg(O, q.T, { color: C.ink, w: 2.2 }).seg(O, q.A, { color: C.ink, w: 2.2 }).seg(q.A, q.B, { color: C.min, w: 2.4 });
      g.seg(q.A, q.T, { color: C.max, w: 5 }).arc(O, 1, Math.min(0, q.r), Math.max(0, q.r), { color: C.main, w: 5 }).seg(q.B, q.H, { color: C.min, w: 5 });
      if (q.t > .3) g.angle(O, up ? q.A : q.B, up ? q.B : q.A, { label: s.u === 'deg' ? 'x°' : 'x', r: fs * 1.7 });
      const z = M.zoom(q, asp(g)); if (z.k < .4) g.rect(z.x[0], z.y[0], z.x[1] - z.x[0], z.y[1] - z.y[0], { color: C.gray, w: 1.4, dash: true }).text((z.x[0] + z.x[1]) / 2, z.y[up ? 1 : 0], '拡大する所', { color: C.gray, size: .85, dir: up ? 'n' : 's' });
      g.pt(...O, { label: 'O', dir: up ? 's' : 'n', color: C.ink, r: 4 });
      if (q.t > .3) g.pt(...q.H, { label: 'H', dir: up ? 's' : 'n', color: C.ink, r: 4 });
      g.pt(...q.A, { label: 'A', dir: D.a, color: C.ink, r: 4 }).pt(...q.T, { label: 'T', dir: D.t, color: C.ink, r: 4 }).pt(...q.B, { label: 'B', dir: D.b, color: C.accent, r: 7 });
      // 面積の帯：扇形の長さをいつも同じにそろえるので、小さい角でもつぶれない
      const left = g.pad[3] + fs * .3, bx = left + fs * 4.4, unit = Math.min(g.w * .19, fs * 6), row = fs * 1.35, top = up ? g.pad[0] + fs * .8 : g.h - g.pad[2] - fs * .8 - row * 3, P = (x, y) => [g.ux(x), g.uy(y)];
      g.text(...P(left, top), '面積（扇形を 1 とする）', { fixed: true, anchor: 'l', size: .88, color: C.ink });
      ['△OAB', '扇形OAB', '△OAT'].forEach((l, i) => { const [k, c] = LINES[i], y = top + row * (i + 1), [a, b] = P(bx, y + fs * .42), len = unit * q[k] / q.arc;
        g.text(...P(left, y), l, { fixed: true, anchor: 'l', color: c, bold: true, size: .92 }).rect(a, b, len / g.kx, fs * .84 / g.ky, { fill: c, fop: .55, color: c, w: 1.4 }); });
      g.seg(P(bx + unit, top + row * .5), P(bx + unit, top + row * 3.5), { color: C.ink, w: 1.8, dash: true });
    },
    handles: s => { const q = G(s); return s.z || q.zero ? [] : [{ x: q.B[0], y: q.B[1], name: '点Bを動かす', move: (x, y) => { const a = q.sg * MA.clamp(Math.atan2(q.sg * y, x), .01, 1.05); return s.u === 'rad' ? { x: a } : { d: q.sg * Math.max(1, Math.round(Math.abs(a) * 180 / PI)) }; } }]; } },
    { ratio: .56, title: '横軸は $x$：$\\sin$ の値を $x$ で割った値', view: s => s.u === 'deg' ? { x: [-232, 232], y: [-.0055, .0232] } : far(s) ? { x: [-31, 31], y: [-.5, 1.3] } : { x: [-4.05, 4.05], y: [-.32, 1.33] }, draw(g, s) {
      const deg = s.u === 'deg', L = M.LIM[s.u], x = X(s), f = v => Math.abs(v) < 1e-9 ? L : M.ratio(s.u, v), v = M.ratio(s.u, x), xe = g.x1, q = deg ? 90 : PI / 2;
      const tk = deg ? [-90, 90].map(v => [v, `${v}`]) : far(s) ? [-20, -10, 10, 20].map(v => [v, `${v}`]) : [[-PI / 2, '-\\frac{π}{2}'], [PI / 2, '\\frac{π}{2}']];
      g.axes({ x: deg ? 'x°' : 'x', y: '', xticks: tk, yticks: deg ? [[.01, '0.01']] : [[.5, '0.5']] });
      if (!far(s)) [[-2 * q, deg ? '-180' : '-π', 'nw'], [2 * q, deg ? '180' : 'π', 'ne']].forEach(([p, l, d]) => g.pt(p, 0, { r: 3.5, color: C.main }).text(p, 0, l, { dir: d, gap: 7 * g.u, size: .9 }));
      if (far(s)) for (const a of [1, -1]) for (const b of [1, -1]) g.fn(t => a / Math.abs(t), { from: b > 0 ? .78 : -31, to: b > 0 ? 31 : -.78, color: C.gray, w: 2, dash: true });
      else g.secret(() => g.seg([g.x0, L], [g.x1, L], { color: C.gold, w: 2.6, dash: true }).fn(t => M.bounds(s.u, t)[0], { from: -q, to: q, color: C.sub, w: 2.6, dash: true }));
      g.fn(f, { from: far(s) ? g.x0 : -xe * .87, to: far(s) ? xe * .92 : xe * .87, w: 4.5, n: far(s) ? 700 : 300 });
      if (far(s)) g.text(9, 1 / 9, 'y=\\frac{1}{|x|}', { color: C.gray, bold: true, dir: 'ne', gap: 22 * g.u });
      else { g.secret(() => g.text(xe * .8, L, deg ? 'y=\\frac{π}{180}' : 'y=1', { color: C.gold, bold: true, dir: deg ? 's' : 'n', gap: 5 }).seg([-xe * .58, L * .7], [-q * Math.acos(.7) / (PI / 2), L * .7], { color: C.sub, w: 1.4 }).text(-xe * .6, L * .7, deg ? 'y=\\frac{π}{180}cos x°' : 'y=cos x', { fixed: true, anchor: 'r', color: C.sub, bold: true })); g.text(q * 1.5, f(q * 1.5), deg ? 'y=\\frac{sin x°}{x}' : 'y=\\frac{sin x}{x}', { color: C.main, bold: true, dir: 'ne', gap: 10 * g.u }); }
      if (v !== null) g.seg([x, 0], [x, v], { color: C.accent, w: 2, dash: true }).pt(x, v, { color: C.accent, r: 8 });
      g.pt(0, L, { color: v === null ? C.max : C.main, r: v === null ? 9 : 6, open: true });
      if (v === null) g.text(0, L, 'x=0 の値はない', { fixed: true, anchor: 'm', color: C.max, bold: true, dy: -g.fs * 1.2 });
      else if (Math.abs(x) < xe * .19) g.text(x, L, sig(v), { secret: true, fixed: true, anchor: far(s) ? 'l' : x > 0 ? 'l' : 'r', color: C.accent, bold: true, dx: (x > 0 || far(s) ? 1 : -1) * g.fs * .4, dy: -g.fs * .95 });
      else g.text(x, v, sig(v), { secret: true, color: C.accent, bold: true, dir: x > 0 ? 'e' : 'w', gap: 14 * g.u });
    },
    handles: s => { const x = X(s), v = M.ratio(s.u, x); return v === null ? [] : [{ x, y: v, name: 'xを動かす', move: a => s.u === 'rad' ? { x: MA.clamp(a, -1, 1) } : { d: MA.clamp(a, -60, 60) } }]; } }
  ],
  formula: s => { const x = X(s), d = s.u === 'deg' ? '^\\circ' : '', v = M.ratio(s.u, x); return `$\\dfrac{\\sin x${d}}{x}=\\dfrac{\\sin${x < 0 ? `(${num(x)}${d})` : ` ${num(x)}${d}`}}{${num(x)}}$${v === null ? '：分母が $0$ で、値なし' : ''}`; },
  readout: s => {
    const q = G(s), ap = w => (exact(w) ? '=' : '\\fallingdotseq ') + sig(w), d = s.u === 'deg' ? '^\\circ' : '', a = X(s) < 0 ? `(-x${d})` : ` x${d}`, v = M.ratio(s.u, X(s)), [lo, hi] = M.bounds(s.u, X(s));
    return [
      ['垂線 BH', `$\\sin${a}${ap(q.sin)}$`, C.min],
      ['弧 AB', d ? (q.zero ? '$0$' : `$\\dfrac{\\pi}{180}\\times ${Math.abs(X(s))}${ap(q.arc)}$`) : `$${X(s) < 0 ? '-x' : 'x'}=${num(q.arc)}$`, C.main],
      ['接線 AT', `$\\tan${a}${ap(q.tan)}$`, C.max],
      [`$\\dfrac{\\sin x${d}}{x}$`, v === null ? '$\\dfrac00$ となり、<b>値なし</b>' : `$${ap(v)}$`, C.accent],
      ['はさむ2つの値', v === null ? `どちらも $${d ? '\\dfrac{\\pi}{180}' : '1'}$ に近づく` : `$${sig(lo)}$ と $${d ? sig(hi) : '1'}$`, C.sub]
    ];
  },
  questions: [
    { q: '$x$ を $0.8\\to0.3\\to0.05$ と小さくしていく。そのたびに弧が同じくらいの大きさに見えるまで<b>拡大</b>したら、垂線 BH・弧 AB・接線 AT はどんな図に見えるだろう。動かす前に、$x=0.05$ の図をかいて予想しよう。', set: { u: 'rad', x: .8, z: true },
      a: '3本がほとんど重なって、<b>1本の縦の線分</b>に見える。弧はまっすぐに近づき、左右のすき間 AH は、縦の長さに比べてずっと小さくなる。3つの長さはどれも $0$ に近づくが、<b>長さの比は $1$ に近づく</b>。これが $\\dfrac{\\sin x}{x}\\to1$ の図での意味。', show: { u: 'rad', x: .05, z: true } },
    { q: '$x\\to0$ のとき、$\\dfrac{\\sin x}{x}$ は $1$ より大きい側から近づくか、小さい側から近づくか。$x$ が負の側から近づくときはどうか。「結果をかくす」を押し、単位円の図形の大小をもとに説明しよう。', set: { u: 'rad', x: .8, z: false },
      a: 'どちらの側からでも、$1$ より<b>小さい</b>側から近づく。$x>0$ では △OAB は扇形 OAB に含まれるので $\\dfrac12\\sin x<\\dfrac12x$、つまり $\\dfrac{\\sin x}{x}<1$。$x<0$ では図が上下に折り返されるだけで、$\\dfrac{\\sin(-x)}{-x}=\\dfrac{\\sin x}{x}$ だから比は同じ値になる。', show: { u: 'rad', x: -.8, z: false } },
    { q: '角の単位を度数法に変えても、$\\dfrac{\\sin x^\\circ}{x}$ は $1$ に近づくだろうか。単位円の図は変わらないのに、何が変わるのだろう。', set: { u: 'rad', x: .5, z: true },
      a: '$1$ ではなく $\\dfrac{\\pi}{180}\\fallingdotseq0.01745$ に近づく。図の中では「垂線 ÷ 弧」がやはり $1$ に近づくが、度数法の $x$ は<b>弧の長さではない</b>。弧の長さは $\\dfrac{\\pi}{180}x$ なので、$\\dfrac{\\sin x^\\circ}{x}=\\dfrac{\\pi}{180}\\times\\dfrac{垂線}{弧}$ となる。角を弧の長さで表す弧度法だから、極限がちょうど $1$ になる。', show: { u: 'deg', d: 10, z: true } },
    { q: 'グラフを遠くまで見ると、$x\\to\\infty$ のとき $\\dfrac{\\sin x}{x}$ はどうなるだろう。$x\\to0$ のときと、同じ「はさみうち」でも何ではさんでいるかを比べよう。', set: { u: 'rad', x: .8, far: false },
      a: '$0$ に近づく。$-1\\leqq\\sin x\\leqq1$ だから、$x>0$ で $-\\dfrac1x\\leqq\\dfrac{\\sin x}{x}\\leqq\\dfrac1x$。はさむのは $\\pm\\dfrac1x$ で、どちらも $0$ に近づく。$x\\to0$ のときは $\\cos x$ と $1$ ではさむ。式が同じでも、<b>$x$ が何に近づくか</b>で極限は違う。', show: { u: 'rad', x: .8, far: true } }
  ],
  explain: `<h3>面積の大小から、はさむ式を作る</h3><p>$0<x<\\dfrac{\\pi}{2}$ のとき、図から △OAB < 扇形 OAB < △OAT。半径は $1$ なので</p>
<p>$$\\frac12\\sin x<\\frac12x<\\frac12\\tan x\\quad\\text{すなわち}\\quad\\sin x<x<\\tan x$$</p>
<p>$\\sin x>0$ で割ると $1<\\dfrac{x}{\\sin x}<\\dfrac{1}{\\cos x}$。各辺は正なので、逆数をとると<b>不等号の向きが変わり</b></p><p>$$\\cos x<\\frac{\\sin x}{x}<1$$</p>
<p>$x\\to+0$ のとき $\\cos x\\to1$ だから、はさみうちの原理より $\\dfrac{\\sin x}{x}\\to1$。</p>
<h3>$x$ が負の側から近づくとき</h3><p>$x=-t\\ (t>0)$ とおくと $\\dfrac{\\sin(-t)}{-t}=\\dfrac{\\sin t}{t}$ で、$t\\to+0$ の場合と同じになる。両側からの極限が等しいので $\\displaystyle\\lim_{x\\to0}\\frac{\\sin x}{x}=1$。</p>
<h3>近似の式として読む</h3><p>比が $1$ に近づくので、$x$ が $0$ に近いとき $\\sin x\\fallingdotseq x$、$\\tan x\\fallingdotseq x$ とみなせる。拡大図で3本の線が重なって見えるのは、このことを表す。</p>
<h3>使うときの形</h3><p>$\\sin$ の中身と分母を<b>同じ式</b>にそろえる。$k\\neq0$ のとき</p><p>$$\\lim_{x\\to0}\\frac{\\sin kx}{x}=\\lim_{x\\to0}k\\cdot\\frac{\\sin kx}{kx}=k$$</p>
<h3>つまずきやすい所</h3><ul><li>$x=0$ を代入すると $\\dfrac00$ となり、値はない。グラフの白丸がそれを表す。極限は「$x=0$ での値」ではなく「近づいていく先の値」。</li><li>「分子も分母も $0$ に近づくから比は $1$」は誤り。$\\dfrac{\\sin3x}{x}$ も分子・分母が $0$ に近づくが、極限は $3$ になる。</li><li>$x\\to\\infty$ のときは $0$。まず $x$ が何に近づくかを見る。</li></ul>`,
  exercises: [
    { level: '基本', q: '次の極限を求めよ。<br>(1) $\\displaystyle\\lim_{x\\to0}\\frac{\\sin3x}{x}$　　(2) $\\displaystyle\\lim_{x\\to0}\\frac{\\sin2x}{\\sin5x}$', hint: '$\\sin$ の中身と同じ式を分母に作る。',
      a: '<p>(1) $\\displaystyle\\frac{\\sin3x}{x}=3\\cdot\\frac{\\sin3x}{3x}\\to3$</p><p>(2) $\\displaystyle\\frac{\\sin2x}{\\sin5x}=\\frac25\\cdot\\frac{\\sin2x}{2x}\\cdot\\frac{5x}{\\sin5x}\\to\\frac25$</p>' },
    { level: '標準', q: '極限 $\\displaystyle\\lim_{x\\to0}\\frac{1-\\cos3x}{x^2}$ を求めよ。', hint: '分母と分子に $1+\\cos3x$ をかける。',
      a: '$\\displaystyle\\frac{1-\\cos3x}{x^2}=\\frac{\\sin^23x}{x^2(1+\\cos3x)}=9\\left(\\frac{\\sin3x}{3x}\\right)^2\\cdot\\frac{1}{1+\\cos3x}\\to9\\cdot1\\cdot\\frac12=\\frac92$' },
    { level: '標準', q: '極限 $\\displaystyle\\lim_{x\\to0}\\frac{x+\\tan3x}{\\sin2x}$ を求めよ。', hint: '分母と分子を $x$ で割る。$\\tan3x=\\dfrac{\\sin3x}{\\cos3x}$。',
      a: '<p>$\\displaystyle\\frac{\\tan3x}{x}=3\\cdot\\frac{\\sin3x}{3x}\\cdot\\frac{1}{\\cos3x}\\to3$、$\\displaystyle\\frac{\\sin2x}{x}\\to2$ なので、</p><p>$\\displaystyle\\frac{x+\\tan3x}{\\sin2x}=\\left(1+\\frac{\\tan3x}{x}\\right)\\div\\frac{\\sin2x}{x}\\to\\frac{1+3}{2}=2$</p>' },
    { level: '標準', q: '次の極限を求めよ。<br>(1) $\\displaystyle\\lim_{x\\to\\infty}\\frac{\\sin3x}{x}$　　(2) $\\displaystyle\\lim_{x\\to\\infty}x\\sin\\frac3x$', hint: '(1) $\\sin3x$ は $-1$ 以上 $1$ 以下。(2) $\\dfrac3x=t$ とおくと、$t$ は何に近づくか。',
      a: '<p>(1) $x>0$ のとき $-\\dfrac1x\\leqq\\dfrac{\\sin3x}{x}\\leqq\\dfrac1x$。両端が $0$ に近づくので、はさみうちの原理より $0$。</p><p>(2) $\\dfrac3x=t$ とおくと $x\\to\\infty$ のとき $t\\to+0$。$\\displaystyle x\\sin\\frac3x=\\frac{3\\sin t}{t}\\to3$</p>' },
    { level: '発展', q: '半径 $1$、中心角 $\\theta\\ (0<\\theta<\\pi)$ の扇形 OAB がある。2つの半径 OA, OB と弧 AB のすべてに接する円の半径を $r$ とする。<br>(1) $r$ を $\\theta$ で表せ。<br>(2) $\\displaystyle\\lim_{\\theta\\to+0}\\frac{r}{\\theta}$ を求めよ。', hint: '円の中心を P とすると $\\mathrm{OP}=1-r$。P から OA に垂線を下ろした直角三角形を見る。',
      a: '<p>(1) P は角 $\\theta$ の二等分線上にあり、P と OA の距離が $r$ なので $r=(1-r)\\sin\\dfrac{\\theta}{2}$。よって $r=\\dfrac{\\sin\\frac{\\theta}{2}}{1+\\sin\\frac{\\theta}{2}}$。</p><p>(2) $\\displaystyle\\frac{r}{\\theta}=\\frac12\\cdot\\frac{\\sin\\frac{\\theta}{2}}{\\frac{\\theta}{2}}\\cdot\\frac{1}{1+\\sin\\frac{\\theta}{2}}\\to\\frac12\\cdot1\\cdot1=\\frac12$</p><p>細い扇形では、内接円の直径 $2r$ が弧の長さ $\\theta$ とほぼ同じになる。</p>' }
  ],
  thumb: { x: .8 }, thumbPlot: 0
});
})();
