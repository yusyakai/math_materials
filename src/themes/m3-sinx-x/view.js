(() => {
const { C, num } = MA, M = MA.math['m3-sinx-x'], PI = Math.PI;
const far = s => s.u === 'far', U = s => s.u === 'deg' ? 'deg' : 'rad', X = s => far(s) ? s.w : s.u === 'rad' ? s.x : s.d, G = s => M.geom(U(s), X(s));
/** d桁で切り、続きがあれば … をつける */
const cutTo = (v, d) => { const e = MA.round(v, d); return Math.abs(v - e) < 1e-12 ? num(e, d) : `${v < 0 ? '-' : ''}${(Math.trunc(Math.abs(v) * 10 ** d + 1e-9) / 10 ** d).toFixed(d)}\\cdots`; };
const name = s => { const d = s.u === 'deg' ? '°' : '', m = X(s) < 0 ? '-' : ''; return { sin: `${m}sin x${d}`, arc: d ? '弧 AB' : `弧 ${m}x`, tan: `${m}tan x${d}` }; };
const P = (s, i, a, b) => MA.prog(s.st, i, a, b), late = s => s.st > 4 + 1e-9;
const drawZero = g => { g.arc([0, 0], 1, -.6, 2, { color: C.gray, w: 1.6 }).seg([0, 0], [1, 0], { w: 4, color: C.ink }).pt(0, 0, { label: 'O', color: C.ink, dir: 's', keep: true }).pt(1, 0, { label: 'A', color: C.ink, dir: 'se', keep: true }); };
const sector = r => Array.from({ length: 49 }, (_, i) => [Math.cos(r * i / 48), Math.sin(r * i / 48)]);
/** △OAB ⊂ 扇形OAB ⊂ △OAT：大きい順に重ねて塗る。k は [△OAB, 扇形, △OAT] の濃さ */
const region = (g, q, k) => {
  const O = [0, 0], f = (ps, c, o) => o > .01 && g.poly(ps, { fill: c, fop: o, color: 'none' });
  f([O, q.A, q.T], C.max, k[2]); f([O, ...sector(q.r)], C.main, k[1]); f([O, q.A, q.B], C.min, k[0]);
};
/** 重ねたときの塗り（下の色を消してから塗る） */
const nest = (g, q, k) => { const O = [0, 0], w = ps => g.poly(ps, { fill: '#fff', fop: k, color: 'none' }); g.poly([O, q.A, q.T], { fill: C.max, fop: .34 * k, color: 'none' }); w([O, ...sector(q.r)]); g.poly([O, ...sector(q.r)], { fill: C.main, fop: .48 * k, color: 'none' }); w([O, q.A, q.B]); g.poly([O, q.A, q.B], { fill: C.min, fop: .38 * k, color: 'none' }); };
/** 図の右のあいた所に、面積の式を1つずつ。段階4で横1列に集まり、大小の記号でつながる */
const areas = (g, s) => {
  const f = g.fs, m = X(s) < 0 ? '-' : '', d = s.u === 'deg' ? '°' : '', x0 = g.X(1) + f * (3.3 - .9 * P(s, 4)), y0 = g.pad[0] + f * 2, h = f * 3.4, k = P(s, 4), up = X(s) > 0;
  const L = [[`\\frac{1}{2}(${m}sin x${d})`, C.min], [d ? `\\frac{1}{2}(${m}\\frac{π}{180}x)` : `\\frac{1}{2}(${m}x)`, C.main], [`\\frac{1}{2}(${m}tan x${d})`, C.max]].map(([t, c]) => [m ? t : t.replace('(', '').replace(/\)$/, ''), c]);
  const wide = m && d ? [6.2, 5.9] : m ? [5.7, 4.1] : d ? [5.2, 4.7] : [4.6, 2.9], xs = [0, wide[0], wide[0] + wide[1]].map(v => v * f), fit = x0 + (wide[0] * 2 + wide[1]) * f < g.w + f; // 1列に並べる幅がなければ縦のまま
  const yy = i => up ? y0 + i * h : g.h - y0 - (2 - i) * h;
  L.forEach(([t, c], i) => { if (P(s, i + 1) < .6) return; const u = fit ? k : 0, px = x0 + xs[i] * u + (fit ? 1 - k : 1) * f * 3.1,  py = yy(i) + (yy(1) - yy(i)) * u; if (!k || !fit) g.text(g.ux(x0), g.uy(py), ['△OAB', '扇形', '△OAT'][i], { fixed: true, anchor: 'l', color: c, bold: true, size: .9 }); g.text(g.ux(px), g.uy(py), t, { fixed: true, anchor: 'l', color: c, bold: true, size: 1.05 });
    if (i && k === 1) fit ? g.text(g.ux(px - f * .75), g.uy(py), '<', { fixed: true, anchor: 'm', bold: true }) : g.text(g.ux(x0 + f * 4), g.uy(yy(i) - h / 2), '∧', { fixed: true, anchor: 'm', bold: true }); });
};
/** 段階の説明 */
const STEPS = s => {
  const x = X(s), d = s.u === 'deg' ? '^\\circ' : '', m = x < 0 ? '-' : '', w = t => m ? `(-${t})` : t, sn = `\\sin x${d}`, tn = `\\tan x${d}`, L = d ? '\\dfrac{\\pi}{180}' : '1';
  if (far(s)) return ['分母も分子も動く。まず、分子 $\\sin x$ だけのグラフを見る。', '$\\sin x$ は、いつも $-1$ と $1$ の間にある。', '$x>0$ で割ると、上下の線も $\\dfrac1x$ と $-\\dfrac1x$ になる。間にあることは変わらない。', '$x\\to\\infty$ のとき $\\pm\\dfrac1x\\to0$。はさまれているので、$\\dfrac{\\sin x}{x}\\to0$'];
  if (x === 0) { const z = '$x=0$ では三角形も扇形もつぶれる。$x$ を $0$ 以外にして、面積を比べる。'; return [z, z, z, z, z, z, `$x=0$ の値はないが、両側から同じ値 $${L}$ に近づく。`, z]; }
  return ['OA も OB も半径で、長さは $1$。3つの図形の面積を、1つずつ求める。',
    `直角三角形 OBH で OB $=1$ だから BH $=${m}${sn}$。△OAB は底辺 $1$、高さ $${m}${sn}$`,
    d ? `$x^\\circ$ は $\\dfrac{\\pi}{180}x$ ラジアン。扇形 OAB の面積は $\\dfrac12\\cdot1^2\\cdot ${w('\\dfrac{\\pi}{180}x')}$` : `扇形は、円（面積 $\\pi$）の $\\dfrac{${m}x}{2\\pi}$ 倍。面積は $\\pi\\cdot\\dfrac{${m}x}{2\\pi}=\\dfrac12\\cdot ${w('x')}$`,
    `直角三角形 OAT で OA $=1$ だから AT $=${m}${tn}$。△OAT は底辺 $1$、高さ $${m}${tn}$`,
    `重ねると、△OAB は扇形の中、扇形は △OAT の中。だから $${m}${sn}<${m}${d ? '\\dfrac{\\pi}{180}' : ''}x<${m}${tn}$`,
    d ? `$x$ で割る形に直すと $\\dfrac{\\pi}{180}\\cos x^\\circ<\\dfrac{\\sin x^\\circ}{x}<\\dfrac{\\pi}{180}$。点は2本の線の間。` : m ? '$-x$ で割る形に直すと、$x>0$ と同じ $\\cos x<\\dfrac{\\sin x}{x}<1$。点は2本の線の間。' : '$\\sin x<x$ から $\\dfrac{\\sin x}{x}<1$。$x<\\dfrac{\\sin x}{\\cos x}$ から $\\cos x<\\dfrac{\\sin x}{x}$。点は2本の線の間。',
    `$x\\to0$ のとき $\\cos x${d}\\to1$。上下の線が $${L}$ に集まるので、$\\dfrac{${sn}}{x}\\to${L}$`,
    '弧のまわりを拡大。$x$ を $0$ に近づけるほど、垂線・弧・接線の3つの長さがそろう。'];
};
MA.define({
  id: 'm3-sinx-x', subject: '3', unit: '極限',
  title: 'sin x / x の極限',
  lead: '角 $x$ を $0$ に近づけると、垂線・弧・接線の長さは<b>どれも $0$ に近づく</b>。では、長さの<b>比</b>はどうなるだろう。',
  problem: s => { if (far(s)) return '極限 $\\displaystyle\\lim_{x\\to\\infty}\\frac{\\sin x}{x}$ を求めよ。'; const d = s.u === 'deg' ? '^\\circ' : '';
    return `単位円上の点 $\\mathrm{A}(1,\\ 0)$、$\\mathrm{B}(\\cos x${d},\\ \\sin x${d})$ と、$\\mathrm{A}$ での接線と直線 $\\mathrm{OB}$ の交点 $\\mathrm{T}$ をとる。△OAB、扇形 OAB、△OAT の面積を比べて、$\\displaystyle\\lim_{x\\to0}\\frac{\\sin x${d}}{x}$ を求めよ。`; },
  vary: s => ({ rad: '$x$（∠AOB、ラジアン）を $-1$ から $1$ まで', deg: '$x$（∠AOB、度）を $-60$ から $60$ まで', far: '$x$（グラフの横軸の値）を $1$ から $30$ まで' })[s.u],
  params: [
    { key: 'u', type: 'choice', pick: true, keep: (v, s) => v !== 'far' && s.u !== 'far', label: '極限', init: 'rad', options: [['rad', '$x\\to0$（ラジアン）'], ['deg', '$x\\to0$（度）'], ['far', '$x\\to\\infty$']], onset: (v, s) => v === 'deg' && s.u === 'rad' ? { d: M.swap('deg', s.x) } : v === 'rad' && s.u === 'deg' ? { x: M.swap('rad', s.d) } : {} },
    { key: 'w', label: '$x$', name: 'x', min: 1, max: 30, step: .5, init: 5, marks: [1, 10, 20, 30], when: far },
    { key: 'x', label: '$x$', name: 'x', min: -1, max: 1, step: .01, init: .8, marks: [-1, -.5, 0, .5, 1], when: s => s.u === 'rad' },
    { key: 'd', label: '$x$', name: 'x', min: -60, max: 60, step: 1, init: 45, marks: [-60, -30, 0, 30, 60], when: s => s.u === 'deg' },
    { key: 'st', type: 'step', init: 0, ms: 1600, steps: STEPS }
  ],
  layout: 'row',
  plots: [
    { ratio: .66, when: s => !far(s), view: (s, W, H) => { const q = G(s), a = M.whole(q.sg, H / W), z = P(s, 7); if (!z || q.zero) return { ...a, equal: true, pad: [6, 6, 6, 6] };
      const b = M.zoom(q, H / W), k = b.k ** z, mid = v => (v[0] + v[1]) / 2, u = b.k === 1 ? z : (1 - k) / (1 - b.k), w = (p, r) => { const c = mid(p) + (mid(r) - mid(p)) * u, l = (p[1] - p[0]) * k / 2; return [c - l, c + l]; }; return { x: w(a.x, b.x), y: w(a.y, b.y), equal: true, pad: [6, 6, 6, 6] }; }, draw(g, s) {
      const q = G(s), O = [0, 0], n = name(s), sg = q.sg, up = sg > 0, D = up ? { a: 'se', h: 'sw', b: 'nw', t: 'ne' } : { a: 'ne', h: 'nw', b: 'sw', t: 'se' }, fs = g.fs;
      if (q.zero) return void drawZero(g);
      const [p1, p2, p3, p4, z] = [1, 2, 3, 4, 7].map(i => P(s, i)), AH = [q.B[0], q.B[1] * (1 - p1)], AT = [1, q.T[1] * p3];
      region(g, q, [.45 * p1 * (1 - p2), .45 * p2 * (1 - p3), .4 * p3 * (1 - p4)]); if (p4) nest(g, q, p4 * (1 - .65 * z));
      g.arc(O, 1, up ? -.2 : -2.2, up ? 2.2 : .2, { color: C.gray, w: 1.6 }).seg([g.x0, 0], [g.x1, 0], { color: C.gray, w: 1.6 }).seg([1, g.y0], [1, g.y1], { color: C.gray, w: 1.4, dash: true });
      g.seg(O, q.T, { color: z ? C.gray : C.ink, w: 2.2 }).seg(O, q.A, { color: z ? C.gray : C.ink, w: 2.2 }); if (p1) g.seg(q.A, q.B, { color: C.min, w: 2.4, op: p1 * (1 - z) });
      if (p3) g.seg(q.A, AT, { color: C.max, w: 5 }); if (p2) g.arc(O, 1, Math.min(0, q.r * p2), Math.max(0, q.r * p2), { color: C.main, w: 5 }); if (p1) g.seg(q.B, AH, { color: C.min, w: 5 });
      if (z) { // 拡大した図：線の名前を、線の左右のあいた所へ引き出す
        if (z === 1) { const L = g.ux(g.X(q.cos) - (q.cos * g.kx > fs * 6.2 ? fs * 1.9 : q.cos * g.kx + fs * .4)), R = g.ux(g.w - g.pad[1] - fs * .4), y3 = q.sin * .27, y1 = q.tan * .84;
          const lab = (k, c, p, right, y = p[1]) => { const e = right ? g.ux(g.X(R) - fs * 4.7) : g.ux(g.X(L) + fs * .3); g.seg([e, y], p, { color: c, w: 1.4 }).seg(p, p, { color: c, w: 11 }); g.text(right ? R : L, y, n[k], { fixed: true, anchor: 'r', color: c, bold: true }); };
          lab('sin', C.min, [q.cos, sg * y3], false); lab('arc', C.main, q.M, true); lab('tan', C.max, [1, sg * y1], true); }
        [[q.A, 'A', D.a], [q.H, 'H', D.h], [q.B, 'B', D.b], [q.T, 'T', D.t]].forEach(([p, l, d]) => g.pt(...p, { label: l, dir: d, keep: true, color: C.ink, r: 4.5 }));
        return;
      }
      if (q.t > .3) g.angle(O, up ? q.A : q.B, up ? q.B : q.A, { label: s.u === 'deg' ? 'x°' : 'x', r: fs * 1.7 });
      const big = q.t > .3, now = Math.ceil(s.st - 1e-6);
      if (big) g.side(O, q.A, '1', { from: [.5, sg], at: .32, bold: true }).side(O, q.B, '1', { from: q.A, at: .55, bold: true });
      if (now === 1 && big) g.angle(q.H, q.A, q.B, { right: true, r: 16, color: C.min }); if (now === 3 && big) g.angle(q.A, O, q.T, { right: true, r: 16, color: C.max });
      if (p1 > .6 && q.sin * g.ky > fs * 4.2 && q.cos * g.kx > fs * 6) g.side(q.B, q.H, n.sin, { from: q.A, at: .7, color: C.min, bold: true });
      if (p2 > .6 && !p3 && big) g.text(1, q.M[1], s.u === 'deg' ? '弧' : '弧 ' + (up ? 'x' : '-x'), { fixed: true, anchor: 'l', dx: fs * .5, color: C.main, bold: true });
      if (p3 > .6 && q.tan * g.ky > fs * 3.4) g.side(q.A, q.T, n.tan, { from: O, color: C.max, bold: true });
      g.pt(...O, { label: 'O', dir: up ? 's' : 'n', keep: true, color: C.ink, r: 4 });
      if (p1 > .6 && big) g.pt(...q.H, { label: 'H', dir: up ? 's' : 'n', keep: true, color: C.ink, r: 4 });
      g.pt(...q.A, { label: 'A', dir: D.a, keep: true, color: C.ink, r: 4 }).pt(...q.T, { label: 'T', dir: 'e', keep: true, color: C.ink, r: 4 }).pt(...q.B, { color: C.accent, r: 7 });
      const b = q.t + PI * .75, bd = fs * 1.05 + 10 * g.u; // B は、線 OB と円の間（円の内側）に
      g.text(...q.B, 'B', { fixed: true, dx: bd * Math.cos(b), dy: -sg * bd * Math.sin(b), color: C.accent });
      if (!late(s)) areas(g, s);
    },
    handles: s => { const q = G(s); return s.st > 6 || q.zero ? [] : [{ x: q.B[0], y: q.B[1], name: '点Bを動かす', move: (x, y) => { const a = q.sg * MA.clamp(Math.atan2(q.sg * y, x), .01, 1.05); return s.u === 'rad' ? { x: a } : { d: q.sg * Math.max(1, Math.round(Math.abs(a) * 180 / PI)) }; } }]; } },
    { ratio: .44, when: s => far(s) || late(s), view: s => s.u === 'deg' ? { x: [-232, 232], y: [-.0055, .0232] } : far(s) ? { x: [-1.5, 32], y: [-1.45, 1.45] } : { x: [-4.05, 4.05], y: [-.32, 1.33] }, draw(g, s) {
      const deg = s.u === 'deg', L = M.LIM[U(s)], x = X(s), f = v => Math.abs(v) < 1e-9 ? L : M.ratio(U(s), v), v = M.ratio(U(s), x), xe = g.x1, q = deg ? 90 : PI / 2;
      g.axes({ x: deg ? 'x°' : 'x', y: '', xticks: false, yticks: false });
      if (far(s)) { // sin x のグラフと上下の線 ±1 を、いっしょに x で割る
        const p = P(s, 1), u = P(s, 2), k = t => 1 - u + u / t, end = P(s, 3), n = u > .5, y = Math.sin(x) * k(x);
        if (p) { const e = .7 + (31 - .7) * p; g.area(t => k(t), t => -k(t), .7, e, { fill: C.sub, fop: .08 + .1 * end }); for (const a of [1, -1]) g.fn(t => a * k(t), { from: .7, to: e, color: C.sub, w: 2.6, dash: true }); }
        g.fn(t => Math.sin(t) * k(t), { from: .02, to: 31, w: 4.5, n: 700 });
        if (p > .6 && (u === 0 || u === 1)) [1, -1].forEach(a => g.text(g.x1, a * k(n ? 4.6 : 31), n ? `y=${a < 0 ? '-' : ''}\\frac{1}{x}` : `y=${a}`, { fixed: true, anchor: n ? 'l' : 'r', dx: n ? g.X(4.6) - g.X(g.x1) : 0, dy: -a * g.fs * (n ? 1.7 : .8), color: C.sub, bold: true }));
        if (u === 0 || u === 1) n ? g.text(1.2, .78, 'y=\\frac{sin x}{x}', { color: C.main, bold: true, fixed: true, anchor: 'l', dx: g.fs * 2, dy: -g.fs * 1.2 }) : p === 0 && g.text(PI / 2, 1, 'y=sin x', { color: C.main, bold: true, fixed: true, anchor: 'm', dx: g.fs, dy: -g.fs * .8 });
        g.seg([x, 0], [x, y], { color: C.accent, w: 2, dash: true }).pt(x, y, { color: C.accent, r: 8 }); return;
      }
      const p5 = P(s, 5), p6 = P(s, 6), a = xe * .87; // 上下の線は A から離れた側へのびる。y=(sin x)/x は両端から 0 へ向かってかく
      g.seg([-xe * p5, L], [xe * p5, L], { color: C.gold, w: 2.6, dash: true }).fn(t => M.bounds(U(s), t)[0], { from: -q * p5, to: q * p5, color: C.sub, w: 2.6, dash: true });
      if (p6) g.fn(f, { from: a * (1 - p6), to: a, w: 4.5, n: 300 }).fn(f, { from: -a, to: -a * (1 - p6), w: 4.5, n: 300 });
      if (p5 > .6) g.text(xe * .8, L, deg ? 'y=\\frac{π}{180}' : 'y=1', { color: C.gold, bold: true, dir: deg ? 's' : 'n', keep: true, gap: 5 }).seg([-xe * (deg ? .46 : .58), L * .7], [-q * Math.acos(.7) / (PI / 2), L * .7], { color: C.sub, w: 1.4 }).text(-xe * (deg ? .48 : .6), L * .7, deg ? 'y=\\frac{π}{180}cos x°' : 'y=cos x', { fixed: true, anchor: 'r', color: C.sub, bold: true });
      const nm = deg ? '\\frac{sin x°}{x}' : '\\frac{sin x}{x}'; if (p6 > .6) g.text(q * 1.5, f(q * 1.5), 'y=' + nm, { color: C.main, bold: true, dir: 'ne', keep: true, gap: 10 * g.u }); else if (v !== null) g.text(xe * .62 * Math.sign(x), L * .5, nm, { fixed: true, anchor: 'm', color: C.accent, bold: true }).seg([xe * .5 * Math.sign(x), L * .54], [x, v], { color: C.accent, w: 1.4 });
      if (v !== null) g.seg([x, 0], [x, v], { color: C.accent, w: 2, dash: true }).pt(x, v, { color: C.accent, r: 8 });
      if (p6 > .9 || v === null) g.pt(0, L, { color: v === null ? C.max : C.main, r: v === null ? 9 : 6, open: true });
      if (v === null) g.text(0, L, 'x=0 の値はない', { fixed: true, anchor: 'l', color: C.max, bold: true, dx: 14 * g.u, dy: -g.fs * 1.1 });
    },
    handles: s => { const x = X(s), v = far(s) ? Math.sin(x) * (1 - P(s, 2) + P(s, 2) / x) : M.ratio(U(s), x); return v === null ? [] : [{ x, y: v, name: 'xを動かす', move: a => far(s) ? { w: MA.clamp(a, 1, 30) } : s.u === 'rad' ? { x: MA.clamp(a, -1, 1) } : { d: MA.clamp(a, -60, 60) } }]; } }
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
  thumb: { x: .8, st: 4 }, thumbPlot: 0
});
})();
