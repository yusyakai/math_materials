(() => {
const { C, num } = MA, M = MA.math['m2-trig-compose'], { U } = M, PI = Math.PI;
const CA = C.sub, CB = C.min, CR = C.max;
/** 角を π の分数で。きれいな角でなければ null */
const ang = (v, p = '\\pi') => { const n = Math.round(v / U); if (Math.abs(v - n * U) > 1e-7) return null; if (!n) return '0'; let q = 12, k = Math.abs(n); for (const d of [2, 2, 3]) if (q % d === 0 && k % d === 0) { q /= d; k /= d; } const s = (n < 0 ? '-' : ''), t = (k === 1 ? '' : k) + p; return s + (q === 1 ? t : `\\frac{${t}}{${q}}`); };
const rt = r => { const { k, m } = M.root(r); if (m === 1) return num(k / 2); const e = k % 2 ? k : k / 2, t = `${e === 1 ? '' : e}\\sqrt{${m}}`; return k % 2 ? `\\frac{${t}}{2}` : t; };
const vt = v => (v < 0 ? '-' : '') + rt(Math.abs(v));
const co = v => Math.abs(v) === 1 ? (v < 0 ? '-' : '') : vt(v);
const rhs = z => { if (z.al === null) return '0'; const e = ang(z.al), c = co(z.r); return e === '0' ? `${c}\\sin\\theta` : `${c}\\sin\\left(\\theta${e ? (z.al > 0 ? '+' + e : e) : '+\\alpha'}\\right)`; };
/** 最大・最小をとる θ。きれいな角でなければ α で表す */
const where = (m, al) => m.at === null ? '$\\theta$ によらない' : '$\\theta=' + m.at.map(v => ang(v) ?? ang(v + al) + (al < 0 ? '+|\\alpha|' : '-\\alpha')).join(',\\ ') + '$';

const RING = 20; // つまみの点線の輪（px）
/* 文字の置き場所を決める道具。線・輪・ほかの文字を点の列で覚え、候補 [x, y, 費用] のうち空いていていちばん近い所に置く。なければ置かない */
const placer = g => {
  const pts = [], o = {
    seg: (p, q, r = 2) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5) || 1; for (let i = 0; i <= n; i++) pts.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, r]); return o; },
    arc: (c, R, a, b, r = 2) => { const n = Math.ceil(R * Math.abs(b - a) / 5) || 1; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; pts.push([c[0] + R * Math.cos(t), c[1] - R * Math.sin(t), r]); } return o; },
    disc: (c, r) => { pts.push([c[0], c[1], r]); return o; },
    put: (t, w, cands, op, m = 2) => {
      const W = w * g.fs, H = g.fs * .84, free = c => c[0] - W / 2 > 2 && c[0] + W / 2 < g.w - 2 && c[1] - H / 2 > 1 && c[1] + H / 2 < g.h - 1 && pts.every(q => Math.hypot(Math.max(0, Math.abs(q[0] - c[0]) - W / 2), Math.max(0, Math.abs(q[1] - c[1]) - H / 2)) >= q[2] + m);
      const c = [...cands].sort((a, b) => a[2] - b[2]).find(free); if (c) { g.text(g.ux(c[0]), g.uy(c[1]), t, { fixed: true, anchor: 'm', ...op }); o.disc(c, g.fs * .5); } return o; }
  };
  return o;
};
/** 点 c のまわり、向き a0 から近い順に、距離 d の候補 */
const around = (c, a0, d, lim = 100) => Array.from({ length: 41 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 5).filter(e => Math.abs(e) <= lim).flatMap(e => [0, 6, 12].map(k => [c[0] + (d + k) * Math.cos(a0 + e * PI / 180), c[1] - (d + k) * Math.sin(a0 + e * PI / 180), Math.abs(e) + k * 2]));
/* 配置：左に点 P・Q の円、右にグラフ。1つの座標にのせ、高さをそろえる。円の大きさは r と一緒に変わって見えるが、小さい r は少し大きめにかく */
const place = (s, w, h) => {
  const [a, b] = M.ab(s), r = Math.hypot(a, b) || 1, big = Math.min(h / 2 - 34, w * .25 - 16), R = Math.max(.42 * big, big * Math.sqrt(r / 4.25)), u = R / r, cx = w * .25 - 4, gx = w * .53, k = (w - gx - 26) / (2 * PI) / u;
  return { u, x0: (gx - cx) / u, k, view: { x: [-cx / u, (w - cx) / u], y: [-h / 2 / u, h / 2 / u], equal: true, pad: [0, 0, 0, 0] } };
};
function draw(g, s) {
  const { x0, k } = place(s, g.w, g.h), z = M.solve(s), { a, b, r, al, th, A, B } = z, rng = s.mode === 'rng', { fs, u } = g, X = t => x0 + k * t, q = p => [g.X(p[0]), g.Y(p[1])], O = [0, 0], c0 = q(O), px = 1 / g.kx, thin = { color: C.ink, w: 1.6, head: 8 };
  const L = placer(g), top = g.uy(10), bot = g.uy(g.h - 8), xl = g.ux(6), xr = g.ux(g.w * .47), gl = X(0) - 10 * px, gr = g.ux(g.w - 6);
  if (rng) g.rect(X(0), bot, X(PI) - X(0), top - bot, { fill: C.band, fop: .35, color: 'none' });
  // 円の側とグラフの側の座標軸
  g.arrow([xl, 0], [xr, 0], thin).arrow([0, bot], [0, top], thin).arrow([gl, 0], [gr, 0], thin).arrow([X(0), bot], [X(0), top], thin);
  g.text(xr, 0, 'x', { fixed: true, dx: -fs * .3, dy: fs * .8 }).text(0, top, 'y', { fixed: true, dx: -fs * .7, dy: fs * .35 }).text(gr, 0, 'θ', { fixed: true, dx: -fs * .1, dy: (b < 0 ? 1 : -1) * fs * .85 }).text(X(0), top, 'y', { fixed: true, dx: fs * .7, dy: fs * .35 }).text(0, 0, 'O', { fixed: true, dx: -fs * .62, dy: fs * .72 }).text(X(0), 0, 'O', { fixed: true, dx: -fs * .62, dy: fs * .72 });
  for (const [t, n] of [[PI, 'π'], [2 * PI, '2π']]) g.seg([X(t), -4 * u * px], [X(t), 4 * u * px], { color: C.ink, w: 1.6 }).text(X(t), 0, n, { fixed: true, dy: (z.f(t) < -1e-9 || (rng && !b && a > 0) ? -1 : 1) * fs * .9, size: .85, color: '#334155' });
  if (al === null) { g.pt(0, 0, { color: C.main, r: 9 }); g.seg([X(0), 0], [X(2 * PI), 0], { color: CR, w: 5 }); g.text(0, 0, 'P は原点（r=0）', { fixed: true, dy: -fs * 2, color: C.main, bold: true }).text(X(PI), 0, 'いつも 0', { fixed: true, dy: -fs * 2, color: CR, bold: true }); return; }
  // グラフ：足す前の2つの波、和の波
  g.param(t => [X(t), a * Math.sin(t)], { from: 0, to: 2 * PI, color: CA, w: 1.8, op: .7 }).param(t => [X(t), b * Math.cos(t)], { from: 0, to: 2 * PI, color: CB, w: 1.8, dash: true, op: .7 });
  g.secret(() => {
    g.param(t => [X(t), z.f(t)], { from: 0, to: 2 * PI, color: CR, w: 2.6, op: .4 }); if (rng) g.param(t => [X(t), z.f(t)], { from: 0, to: PI, color: CR, w: 5 }); else if (s.n) g.param(t => [X(t), z.f(t)], { from: 0, to: th, color: CR, w: 5 });
    if (!rng) for (const j of [1, -1]) g.seg([X(0), j * r], [gr, j * r], { color: CR, w: 1.6, dash: true }).text(gr, j * r, j > 0 ? 'r' : '-r', { fixed: true, anchor: 'r', dx: -4, dy: -j * fs * .6, color: CR, bold: true });
  });
  // 円と、P の三角形（うすく）・θ だけ回した三角形（濃く）
  const P = [a, b], F = [a, 0], F2 = M.turn(F, th), Q = M.turn(P, th), cP = q(P), cQ = q(Q), R = r * g.kx, q1 = Math.min(22 * u, R * .26), q2 = Math.min(q1 + fs * 1.65, R * .8), n = s.n > 0, sgn = Math.sign(a * b);
  g.circle(O, r, { color: '#94a3b8', w: 1.8 }); if (rng) g.arc(O, r, al, al + PI, { color: C.gold, w: 6 });
  g.poly([O, F, P], { fill: C.main, fop: .1, color: 'none' }).seg(O, F, { color: CA, w: n ? 3 : 6 }).seg(F, P, { color: CB, w: n ? 3 : 6 }).seg(O, P, { color: CR, w: n ? 2.4 : 4.5 });
  if (Math.abs(al) > 1e-9) g.arc(O, q1 / g.kx, 0, al, { color: C.accent, w: 3 });
  if (n) {
    if (a) g.seg([X(th), F2[1]], F2, { color: CA, w: 1.8, dash: true }); g.seg(Q, [X(th), Q[1]], { color: CR, w: 1.8, dash: true });
    g.poly([O, F2, Q], { fill: CR, fop: .1, color: 'none' }).seg(O, F2, { color: CA, w: 6 }).seg(F2, Q, { color: CB, w: 6 }).seg(O, Q, { color: CR, w: 4.5 });
    if (a < 0) g.seg(O, M.turn([r, 0], th), { color: C.gray, w: 1.6, dash: true });
    g.arc(O, q2 / g.kx, 0, th, { color: C.gold, w: 3 }); if (Math.abs(al) > 1e-9) g.arc(O, q1 / g.kx, th, th + al, { color: C.accent, w: 3 });
  }
  // グラフの θ の所：回した三角形の2辺の高さを積む
  const d = 3 * px * u; if (Math.abs(A) > 1e-9) g.arrow([X(th) - d, 0], [X(th) - d, A], { color: CA, w: 5, head: 3 }); if (Math.abs(B) > 1e-9) g.arrow([X(th) + d, A], [X(th) + d, A + B], { color: CB, w: 5, head: 3 });
  if (rng && Math.abs(z.max.v - z.min.v) > 1e-9) g.secret(() => { for (const [m, t, j] of [[z.max, '最大', 1], [z.min, '最小', -1]]) for (const v of m.at) g.pt(X(v), m.v, { color: C.main, r: 8, open: j < 0 }).text(X(v), m.v, t, { fixed: true, anchor: v < .8 ? 'l' : 'm', dx: v < .8 ? 8 : 0, dy: -j * fs * 1.15, color: C.main, bold: true }); });
  g.pt(X(th), 0, { color: C.gold, r: 6 }).secret(() => g.pt(X(th), A + B, { color: CR, r: 7 }));
  if (n) g.pt(...Q, { color: CR, r: 7 }); g.pt(a, b, { color: C.main, r: 9 });
  // 文字：P, Q は円の外側、α, θ は弧のすぐ外、r は OP の、三角形と反対の側。線や輪をよけ、入らなければ出さない
  L.disc([g.w * .47 - fs * .3, c0[1] + fs * .8], fs * .35).seg([6, c0[1]], [g.w * .47, c0[1]]).seg([c0[0], 8], [c0[0], g.h - 8]).arc(c0, R, 0, 2 * PI, rng ? 4 : 2).disc(cP, RING).seg(c0, cP).seg(c0, q(F), 4).seg(q(F), cP, 4).disc([c0[0] - fs * .62, c0[1] + fs * .72], fs * .4);
  if (n) L.disc(cQ, 9 * u).seg(c0, cQ).seg(c0, q(F2), 4).seg(q(F2), cQ, 4).seg(cQ, [g.X(X(th)), cQ[1]]); if (n && a) L.seg(q(F2), [g.X(X(th)), q(F2)[1]]);
  L.arc(c0, q1, 0, al).arc(c0, q1, n ? th : 0, n ? th + al : 0).arc(c0, q2, 0, n ? th : 0);
  L.put('P', .7, around(cP, al, RING + fs * .55), { color: C.main, bold: true }, 1); if (n) L.put('Q', .72, around(cQ, al + th, 9 * u + fs * .7), { color: CR, bold: true }, 1);
  if (Math.abs(al) > 1e-9) L.put('α', .6, around(c0, al / 2, q1 + fs * .55, 60), { color: C.accent, bold: true }, 0);
  if (n) L.put('θ', .5, around(c0, th / 2, q2 + fs * .65, 90), { color: C.gold, bold: true }, 1);
  const mid = [(c0[0] + cP[0]) / 2, (c0[1] + cP[1]) / 2], N = [-Math.sin(al) * (sgn || 1), Math.cos(al) * (sgn || 1)]; if (R > fs * 2.2) L.put('r', .4, [.5, .6, .42, .68].flatMap((v, i) => [0, 4, 8].map(e => [c0[0] + (cP[0] - c0[0]) * v + N[0] * (fs * .5 + 4 * u + e), c0[1] + (cP[1] - c0[1]) * v - N[1] * (fs * .5 + 4 * u + e), i * 5 + e])), { color: CR, bold: true }, 0);
  if (Math.abs(a) * g.kx > fs * 1.6) L.put('a', .5, [.5, .65, .8].flatMap((v, i) => [0, 5].map(e => [c0[0] + a * g.kx * v, c0[1] + (b >= 0 ? 1 : -1) * (fs * .7 + e), i * 5 + e])), { color: CA, bold: true }, 0);
  if (Math.abs(b) * g.kx > fs * 1.6) L.put('b', .5, [.5, .35, .2].flatMap((v, i) => [0, 5, 10, 15, 20, 26, 32].map(e => [cP[0] + (a >= 0 ? 1 : -1) * (fs * .55 + 4 * u + e), c0[1] - b * g.kx * v, i * 5 + e])), { color: CB, bold: true }, 0);
}
const snap = v => MA.clamp(Math.round(v * 2) / 2, -3, 3), free = s => s.form === 'free';
MA.define({
  id: 'm2-trig-compose', subject: '2', unit: '三角関数',
  title: '三角関数の合成',
  lead: '$\\sin$ の波と $\\cos$ の波を足すと、どんな波になるだろう。点 $\\mathrm{P}(a,\\ b)$ を動かして確かめよう。',
  problem: s => `$a,\\ b$ は定数とする。$${s.mode === 'rng' ? '{0\\leqq\\theta\\leqq\\pi}' : '{0\\leqq\\theta<2\\pi}'}$ のとき、$y=a\\sin\\theta+b\\cos\\theta$ を $r\\sin(\\theta+\\alpha)$ の形に直し、最大値と最小値を求めよ。`,
  vary: '$a,\\ b$（点 $\\mathrm{P}$ の座標）と $\\theta$（$\\mathrm{P}$ を $\\mathrm{Q}$ まで回す角）',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '$\\theta$ の範囲', init: 'all', options: [['all', '$0\\leqq\\theta<2\\pi$'], ['rng', '$0\\leqq\\theta\\leqq\\pi$']] },
    { key: 'form', type: 'choice', label: '$a,\\,b$', init: 'free', options: [['free', '自由'], ['p', '$\\sqrt3,\\,1$'], ['u', '$-1,\\,\\sqrt3$']] },
    { key: 'a', label: '$a$', name: 'a', min: -3, max: 3, step: .5, init: 2, marks: [-3, 0, 3], when: free },
    { key: 'b', label: '$b$', name: 'b', min: -3, max: 3, step: .5, init: 1.5, marks: [-3, 0, 3], when: free },
    { key: 'n', label: '$\\theta$', name: 'θ', min: 0, max: 24, step: 1, init: 5, marks: [[0, '0'], [6, 'π/2'], [12, 'π'], [18, '3π/2'], [24, '2π']], show: v => ang(v * U) }
  ],
  normalize: s => s.mode === 'rng' && s.n > 12 ? { n: 12 } : {},
  plots: [{ ratio: .66, title: `<b style="color:${CA}">$a\\sin\\theta$（細い実線）</b>＋<b style="color:${CB}">$b\\cos\\theta$（破線）</b>＝<b style="color:${CR}">$\\mathrm{Q}$ の高さ</b>`, view: (s, w, h) => place(s, w, h).view, draw,
    handles: (s, g) => { const [a, b] = M.ab(s), { x0, k } = place(s, g.w, g.h); return [{ x: a, y: b, name: '点Pを動かす', move: (x, y) => ({ form: 'free', a: snap(x), b: snap(y) }) }, { x: x0 + k * s.n * U, y: 0, name: 'θを動かす', move: x => ({ n: MA.clamp(Math.round((x - x0) / k / U), 0, 24) }) }]; } }],
  table: s => { if (s.mode === 'rng') return null; const z = M.solve(s), e = z.al === null ? null : ang(z.al), v = t => { const x = num(t, 3); return `${Math.abs(+x - t) < 1e-9 ? '' : '約 '}$${x}$`; };
    return { title: z.al === null ? '$r=0$（$\\alpha$ は決まらない）' : `$r=\\sqrt{a^2+b^2}=${rt(z.r)},\\quad\\alpha${e ? `=${e}` : `\\fallingdotseq${num(z.al / PI, 3)}\\pi`}$`, rows: [['いまの $\\theta$ で', { calc: 'sum', label: '$a\\sin\\theta+b\\cos\\theta$', value: v(z.A + z.B) }], ['', { calc: 'one', label: '$r\\sin(\\theta+\\alpha)$', value: v(z.al === null ? 0 : z.r * Math.sin(z.th + z.al)) }]] }; },
  readout: s => { const z = M.solve(s); return [['合成', `$y=${rhs(z)}$`, CR], ['最大値', `$${vt(z.max.v)}$（${where(z.max, z.al)}）`, C.main], ['最小値', `$${vt(z.min.v)}$（${where(z.min, z.al)}）`, C.main]]; },
  cases: s => {
    if (s.mode !== 'rng') return { groups: [] };
    const k = M.kind(...M.ab(s)), h = [['$a>0$', '最大 $r$、最小 $-|b|$（端）'], ['$a=0,\\ b\\neq0$', '最大 $r$、最小 $-r$（両方とも端）'], ['$a<0$', '最大 $|b|$（端）、最小 $-r$'], ['$a=b=0$', 'いつも $0$']];
    return { groups: [{ title: '最大値と最小値', items: h.map(([when, then], i) => ({ when, then, on: i === k })).filter((c, i) => i < 3 || k === 3) }] };
  },
  points: [
    '点 $\\mathrm{P}(a,b)$ をとる。$\\mathrm{OP}$ の長さが $r=\\sqrt{a^2+b^2}$、向きの角が $\\alpha$。',
    '$a\\sin\\theta+b\\cos\\theta=r\\sin(\\theta+\\alpha)$',
    '$\\alpha$ は $\\mathrm{P}$ の<b>象限</b>を見て決める（$\\tan\\alpha=\\dfrac{b}{a}$ だけでは決まらない）。',
    '最大・最小は、<b>$\\theta+\\alpha$ の範囲</b>に直してから考える。'
  ],
  exercises: [
    { level: '基本', q: '次の式を $r\\sin(\\theta+\\alpha)$ の形に直せ。ただし $r>0,\\ -\\pi<\\alpha\\leqq\\pi$ とする。<br>(1) $3\\sin\\theta-\\sqrt3\\cos\\theta$　(2) $-\\sin\\theta+\\cos\\theta$', hint: '点 $(3,\\ -\\sqrt3)$ と点 $(-1,\\ 1)$ をかく。',
      a: '<p>(1) 点 $(3,\\ -\\sqrt3)$ は右下。$r=\\sqrt{9+3}=2\\sqrt3$、向きは $-\\dfrac{\\pi}{6}$。よって $2\\sqrt3\\sin\\left(\\theta-\\dfrac{\\pi}{6}\\right)$。</p><p>(2) 点 $(-1,\\ 1)$ は左上。$r=\\sqrt2$、向きは $\\dfrac{3\\pi}{4}$。よって $\\sqrt2\\sin\\left(\\theta+\\dfrac{3\\pi}{4}\\right)$。</p>', show: { form: 'free', a: -1, b: 1, n: 2, mode: 'all' } },
    { level: '基本', q: '$0\\leqq\\theta<2\\pi$ のとき、$y=2\\sin\\theta-\\sqrt5\\cos\\theta+1$ の最大値と最小値を求めよ。', hint: '$\\alpha$ がきれいな角でなくても、最大値・最小値は求められる。',
      a: '<p>$r=\\sqrt{4+5}=3$ なので $y=3\\sin(\\theta+\\alpha)+1$（$\\alpha$ は点 $(2,\\ -\\sqrt5)$ の向きの角）。</p><p>$\\theta$ が1周すると $\\theta+\\alpha$ も1周するので、$\\sin(\\theta+\\alpha)$ は $-1$ から $1$ までのすべての値をとる。最大値 $4$、最小値 $-2$。</p>' },
    { level: '標準', q: '$0\\leqq\\theta\\leqq\\pi$ のとき、$y=-\\sqrt3\\sin\\theta+3\\cos\\theta$ の最大値と最小値、およびそのときの $\\theta$ を求めよ。', hint: '$\\theta+\\alpha$ の範囲を求め、その範囲に $\\dfrac{\\pi}{2}$ が入るかを確かめる。',
      a: '<p>点 $(-\\sqrt3,\\ 3)$ は左上で、$r=2\\sqrt3$、$\\alpha=\\dfrac{2\\pi}{3}$。よって $y=2\\sqrt3\\sin\\left(\\theta+\\dfrac{2\\pi}{3}\\right)$。</p><p>$\\dfrac{2\\pi}{3}\\leqq\\theta+\\dfrac{2\\pi}{3}\\leqq\\dfrac{5\\pi}{3}$ で、この範囲に $\\dfrac{\\pi}{2}$ は入らず、$\\dfrac{3\\pi}{2}$ は入る。</p><p>最大値は $3$（$\\theta=0$）、最小値は $-2\\sqrt3$（$\\theta=\\dfrac{5\\pi}{6}$）。</p><p>（図は、式を $\\sqrt3$ で割った $-\\sin\\theta+\\sqrt3\\cos\\theta$。高さは $\\sqrt3$ 分の1になるが、$\\theta$ の値は同じ。）</p>', show: { form: 'u', n: 0, mode: 'rng' } },
    { level: '標準', q: '$0\\leqq\\theta<2\\pi$ のとき、次の方程式と不等式を解け。<br>(1) $\\sin\\theta-\\sqrt3\\cos\\theta=\\sqrt2$　(2) $\\sin\\theta-\\sqrt3\\cos\\theta\\leqq\\sqrt2$', hint: '合成すると $2\\sin\\left(\\theta-\\dfrac{\\pi}{3}\\right)$。$\\theta-\\dfrac{\\pi}{3}$ の範囲に注意する。',
      a: '<p>(1) $\\sin\\left(\\theta-\\dfrac{\\pi}{3}\\right)=\\dfrac{1}{\\sqrt2}$。</p><p>$-\\dfrac{\\pi}{3}\\leqq\\theta-\\dfrac{\\pi}{3}<\\dfrac{5\\pi}{3}$ なので、$\\theta-\\dfrac{\\pi}{3}=\\dfrac{\\pi}{4},\\ \\dfrac{3\\pi}{4}$。よって $\\theta=\\dfrac{7\\pi}{12},\\ \\dfrac{13\\pi}{12}$。</p><p>(2) (1)の2つの角の間では左辺が $\\sqrt2$ より大きい。よって $0\\leqq\\theta\\leqq\\dfrac{7\\pi}{12},\\ \\dfrac{13\\pi}{12}\\leqq\\theta<2\\pi$。</p>' },
    { level: '発展', q: '$k$ は定数とする。$y=k\\sin\\theta+2\\cos\\theta\\ (0\\leqq\\theta\\leqq\\pi)$ の最大値を $k$ で表せ。また、最大値が $3$ となる $k$ の値を求めよ。', hint: '点 $(k,\\ 2)$ から左回りに半周する点が、円のいちばん上を通るかどうか。',
      a: '<p>点 $(k,\\ 2)$ の向きの角を $\\alpha$ とすると $0<\\alpha<\\pi$ で、$\\theta+\\alpha$ は $\\alpha$ から $\\alpha+\\pi$ まで動く。</p><p>$k\\geqq0$ のとき：$0<\\alpha\\leqq\\dfrac{\\pi}{2}$ なので $\\dfrac{\\pi}{2}$ を通り、最大値は $\\sqrt{k^2+4}$。</p><p>$k<0$ のとき：$\\dfrac{\\pi}{2}<\\alpha<\\pi$ なので $\\dfrac{\\pi}{2}$ を通らない。$\\theta=0$ で最大になり、最大値は $2$。</p><p>最大値が $3$ になるのは $k\\geqq0$ のときだけで、$\\sqrt{k^2+4}=3$ から $k=\\sqrt5$。</p>', show: { form: 'free', a: -2, b: 2, n: 0, mode: 'rng' } }
  ]
});
})();
