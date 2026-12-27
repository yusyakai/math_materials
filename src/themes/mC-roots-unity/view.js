(() => {
const { C, num } = MA, M = MA.math['mC-roots-unity'], O = [0, 0], DEG = '^\\circ', rad = d => d * Math.PI / 180;
const isA = s => s.mode === 'alpha', S = s => isA(s) ? M.roots(s.n, s.r, s.th) : M.roots(s.n);
const ang = d => num(d, 1) + DEG, trig = d => `\\cos${ang(d)}+i\\sin${ang(d)}`, degEq = d => Math.abs(d - MA.round(d, 1)) < 1e-9 ? '=' : '\\fallingdotseq ';
/** √N/2 を簡単にした TeX */
const half = N => { let k = 1, n = N; for (let i = Math.floor(Math.sqrt(N)); i > 1; i--) if (N % (i * i) === 0) { k = i; n = N / i / i; break; } const rt = n === 1 ? '' : `\\sqrt{${n}}`; return k % 2 ? `\\frac{${(k === 1 && rt ? '' : k) + rt}}{2}` : (k === 2 && rt ? '' : k / 2) + rt; };
const join = (a, sa, b, sb) => { const im = sb ? (b === '1' ? '' : b + (b.includes('sqrt') ? '\\,' : '')) + 'i' : ''; return sa ? (sa < 0 ? '-' : '') + a + (im && (sb < 0 ? '-' : '+') + im) : im ? (sb < 0 ? '-' : '') + im : '0'; };
/** 半径 √q、偏角 deg の複素数。=と≒もつける */
const val = (q, deg, z) => { const e = M.exact(q, deg); if (e) return '=' + join(half(e[0].N), e[0].s, half(e[1].N), e[1].s); const t = z.map(v => MA.round(v, 3)); return '\\fallingdotseq ' + join(num(Math.abs(t[0]), 3), Math.sign(t[0]), num(Math.abs(t[1]), 3), Math.sign(t[1])); };
const inner = (p, q, g, px) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) * g.kx, k = Math.min(.3, px * g.u / L); return [q[0] - (q[0] - p[0]) * k, q[1] - (q[1] - p[1]) * k]; };
/** 円の外側に頂点の名前を置く */
const name = (g, z, deg, t, o) => { const c = Math.cos(rad(deg)), v = Math.sin(rad(deg)), k = g.fs * (o.gap || .95), ax = Math.abs(v) < .02, ay = Math.abs(c) < .02; g.text(z[0], z[1], t, { fixed: true, bold: true, anchor: ay || c > .25 ? 'l' : c < -.25 ? 'r' : 'm', dx: ay ? g.fs * .55 : c * k, dy: -v * k - (ax ? g.fs * .85 : 0), ...o }); };
/** 0°からではなく from から turn だけ回る弧。先に矢じり */
const spin = (g, r, from, turn, label, color) => { if (Math.abs(turn) < 1e-9) return; const a = rad(from), b = rad(from + turn), P = t => [r * Math.cos(t), r * Math.sin(t)], e = b - Math.min((b - a) * .6, 11 * g.u / g.kx / r), m = (a + b) / 2;
  g.arc(O, r, a, e, { color, w: 2.8 }).arrow(P(e), P(b), { color, w: 2.8 }); g.text(P(m)[0], P(m)[1], label, { color, bold: true, dir: ['e', 'ne', 'n', 'nw', 'w', 'sw', 's', 'se'][M.mod(Math.round(m * 4 / Math.PI), 8)] }); };
const lim = R => R <= 1.1 ? 1.7 : R <= 1.33 ? 2.1 : R <= 1.6 ? 2.35 : R <= 2.1 ? 3 : R <= 2.9 ? 4 : 5.4;

function drawOne(g, s) {
  const { n, z, deg } = S(s), P = M.path(n, s.k, s.m), a = 360 * s.k / n, now = P[s.m];
  g.axes({ xticks: false, yticks: false }).circle(O, 1, { color: C.gray, w: 1.8 });
  if (n > 2) g.poly(z, { fill: C.main, fop: .07, color: C.main, w: 2, dash: true });
  if (s.sum) z.forEach(q => g.arrow(O, inner(O, q, g, 6), { color: C.sub, w: 2, op: .65 }));
  for (let i = 1; i <= s.m; i++) if (P[i] !== P[i - 1]) g.arrow(z[P[i - 1]], inner(z[P[i - 1]], z[P[i]], g, i === s.m ? 9 : 7), { color: C.max, w: i === s.m ? 5 : 3.2, op: i === s.m ? 1 : .7, head: i === s.m ? 4.6 : 5.4 });
  if (s.m && s.k) { const p = P[s.m - 1]; g.seg(O, z[p], { color: C.accent, w: 1.8, dash: true }).seg(O, z[now], { color: C.accent, w: 1.8 }); spin(g, .27, deg[p], a, `arg z_{${s.k}}`, C.accent); }
  const seen = new Set(s.m ? P.slice(1) : []);
  z.forEach((q, j) => { const on = seen.has(j), t = (j ? `z_{${j}}` : '1') + (s.m > 1 && j === now ? `=z^{${s.m}}` : j === s.k && j ? '=z' : ''), c = on || !j ? C.max : j === s.k ? C.main : C.gray;
    g.pt(q[0], q[1], { color: c, r: j === now ? 9.5 : 6.5, open: !on && j > 0 }); name(g, q, deg[j], t, { color: c, size: j === now || !j ? 1.12 : 1 }); });
}
function drawAlpha(g, s) {
  const { n, z, deg, R } = S(s), L = lim(R), far = s.r > L * .93, A = M.polar(far ? L * .93 : s.r, s.th);
  g.axes({ xticks: false, yticks: false });
  g.circle(O, R, { color: C.gray, w: 1.8 });
  if (n > 2) g.poly(z, { fill: C.main, fop: .1, color: C.main, w: 3.4 }); else g.seg(z[0], z[1], { color: C.main, w: 3.4 });
  if (s.sum) z.forEach(q => g.arrow(O, inner(O, q, g, 6), { color: C.sub, w: 2, op: .65 }));
  g.arrow(O, A, { color: C.gold, w: 2.6, dash: true });
  if (far) g.text(A[0], A[1], 'α の向き', { color: C.gold, bold: true }); else g.pt(A[0], A[1], { color: C.gold, r: 6, label: 'α', bold: true });
  g.seg(O, z[0], { color: C.accent, w: 3 }); if (s.k) g.seg(O, z[s.k], { color: C.max, w: 4.5 });
  if (s.th) { spin(g, R * .3, 0, s.th, 'arg α', C.gold); spin(g, R * .56, 0, s.th / n, 'arg α÷n', C.accent); }
  if (s.k) g.arc(O, R, rad(deg[0]), rad(deg[s.k]), { color: C.max, w: 5.5 });
  z.forEach((q, j) => { const on = j === s.k, c = on ? C.max : j ? C.main : C.accent; g.pt(q[0], q[1], { color: c, r: on ? 10 : 7 }); name(g, q, deg[j], `z_{${j}}`, { color: c, size: on ? 1.2 : 1, gap: 1.1 }); });
}
/** 解の矢印を順につないだ図の、中心と大きさ */
const box = s => { const p = M.chain(S(s).z), f = i => { const v = p.map(q => q[i]), a = Math.min(...v), b = Math.max(...v); return [(a + b) / 2, (b - a) / 2]; }; return { p, x: f(0), y: f(1) }; };
function drawSum(g, s) {
  const { z } = S(s), { p } = box(s), n = s.n, cs = [C.max, C.main, C.min], sh = n === 2 ? 9 * g.u / g.kx : 0;
  z.forEach((v, j) => { const h = Math.hypot(...v), d = [-v[1] / h * sh, v[0] / h * sh], a = [p[j][0] + d[0], p[j][1] + d[1]], b = [p[j + 1][0] + d[0], p[j + 1][1] + d[1]], c = j === n - 1 && n % 3 === 1 ? C.sub : cs[j % 3];
    g.arrow(a, b, { color: c, w: 4 }); g.text((a[0] + b[0]) / 2 + v[1] / h * 12 * g.u / g.kx * (n === 2 ? -1 : 1), (a[1] + b[1]) / 2 - v[0] / h * 12 * g.u / g.kx * (n === 2 ? -1 : 1), `z_{${j}}`, { fixed: true, color: c, bold: true }); });
  g.pt(0, 0, { color: C.ink, r: 7 }); g.text(0, 0, '0', { bold: true, dir: 's' });
}
MA.define({
  id: 'mC-roots-unity', subject: 'C', unit: '複素数平面',
  title: '1 の n 乗根と正多角形',
  lead: '$z^n=1$ の解を1つ選んで<b>くり返しかけ</b>、いつ $1$ に戻るかを調べよう。',
  problem: s => isA(s) ? '$n$ は $2$ 以上の整数、$\\alpha$ は $0$ でない複素数とする。方程式 $z^n=\\alpha$ を解け。'
    : '$z^n=1\\ (n\\geqq 2)$ の解を、偏角の小さい順に $z_0(=1),$ $z_1,$ $\\cdots,$ $z_{n-1}$ とする。$z=z_k$ のとき、$z^m=1$ となる最小の自然数 $m$ を求めよ。',
  vary: s => isA(s) ? '$n$（$2$〜$12$）、解の番号 $k$、$|\\alpha|$（$1$〜$16$）、$\\arg\\alpha$（$0^\\circ$〜$360^\\circ$）' : '$n$（$2$〜$12$）、解の番号 $k$、かけた回数 $m$',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '方程式', init: 'one', options: [['one', '$z^n=1$'], ['alpha', '$z^n=\\alpha$']] },
    { key: 'n', label: '$n$', name: 'n', min: 2, max: 12, step: 1, init: 8, marks: [3, 4, 6, 8, 12] },
    { key: 'k', label: '解の番号 $k$', name: 'k', min: 0, max: 11, step: 1, init: 3, marks: [0, 3, 6, 9] },
    { key: 'm', label: 'かけた回数 $m$', name: 'かけた回数', min: 0, max: 12, step: 1, init: 3, marks: [0, 4, 8, 12], when: s => !isA(s) },
    { key: 'r', label: '$|\\alpha|$', name: 'αの大きさ', min: 1, max: 16, step: 1, init: 8, marks: [1, 4, 8, 16], when: isA },
    { key: 'th', label: '$\\arg\\alpha$', name: 'αの偏角', min: 0, max: 360, step: 15, init: 90, marks: [0, 90, 180, 270, 360], show: v => v + DEG, when: isA },
    { key: 'sum', type: 'toggle', label: '解をぜんぶたす（矢印をつなぐ）', init: false }
  ],
  normalize: s => ({ k: Math.min(s.k, s.n - 1), m: Math.min(s.m, s.n) }),
  layout: 'row', thumb: { m: 8 }, thumbPlot: 0,
  plots: [
    { ratio: .88, view: s => { if (!isA(s)) return { x: [-1.62, 1.62], y: [-1.36, 1.36], equal: true, pad: [8, 8, 8, 8] }; const L = lim(S(s).R); return { x: [-L, L], y: [-L * .87, L * .87], equal: true, pad: [8, 8, 8, 8] }; },
      draw: (g, s) => isA(s) ? drawAlpha(g, s) : drawOne(g, s),
      handles: s => { const o = S(s), q = o.z[s.k]; return [{ x: q[0], y: q[1], name: '解の番号', move: (x, y, t) => ({ k: M.nearest(x, y, t.n, isA(t) ? t.th : 0) }) }]; } },
    { ratio: .7, when: s => s.sum, title: '$z_0+z_1+\\cdots$ を順につなぐ', view: s => { const b = box(s), R = S(s).R, w = Math.max(b.x[1], R * .6) + R * .32, h = Math.max(b.y[1], R * .5) + R * .32; return { x: [b.x[0] - w, b.x[0] + w], y: [b.y[0] - h, b.y[0] + h], equal: true }; }, draw: drawSum }
  ],
  readout: s => {
    const o = S(s), d = o.deg[s.k], v = `$z_{${s.k}}${val(o.R ** 2, d, o.z[s.k])}$`;
    if (isA(s)) { const q = Math.round(o.R ** 2), ex = Math.abs(o.R ** 2 - q) < 1e-7, R = ex ? MA.sqrtTex(q) : `\\sqrt[${s.n}]{${s.r}}`; return [
      ['いまの $\\alpha$', `$\\alpha${val(s.r ** 2, s.th, M.polar(s.r, s.th))}$`, C.gold],
      [`$z_{${s.k}}$ の極形式`, `$${R === '1' ? trig(d) : `${R}\\,(${trig(d)})`}$`, C.max], ['選んだ解', v, C.max]]; }
    const t = s.k * s.m % s.n;
    return [['選んだ解', v, C.main], [`いまの $z^{${s.m}}$`, `$${t ? `z_{${t}}` : '1'}$`, C.max], ['初めて $1$ に戻る', `$m=${M.order(s.n, s.k)}$`, C.accent]];
  },
  cases: s => {
    if (isA(s)) return { groups: [] };
    const d = M.gcd(s.n, s.k);
    return { groups: [{ title: '$k$ と $n$ の最大公約数を $d$ とする', items: [{ when: '$d=1$', then: '$m=n$。全部の頂点を通る', on: d === 1 }, { when: '$d\\geqq 2$', then: '$m=n\\div d$。一部の頂点だけを通る', on: d > 1 }] }] };
  },
  points: [
    '$z^n=1$ の解：$z_k=\\cos\\dfrac{360^\\circ k}{n}+i\\sin\\dfrac{360^\\circ k}{n}$。単位円を $n$ 等分する点。',
    '$k$ と $n$ の最大公約数を $d$ とすると、$z_k$ は $n\\div d$ 回かけて初めて $1$ に戻る。',
    '$z^n=\\alpha$ の解：$|z|=\\sqrt[n]{|\\alpha|}$、偏角 $\\dfrac{\\arg\\alpha+360^\\circ k}{n}$（$k=0,\\ 1,\\ \\cdots,\\ n-1$）。',
    '$z^n=1$ の解の和は $0$（$n\\geqq 2$）。'
  ],
  exercises: [
    { level: '基本', q: '$w=\\cos50^\\circ+i\\sin50^\\circ$ とする。$w^m=1$ となる最小の自然数 $m$ を求めよ。', hint: '$50^\\circ\\times m$ が $360^\\circ$ の倍数になればよい。',
      a: '$50m$ が $360$ の倍数、つまり $5m$ が $36$ の倍数。$5$ と $36$ は互いに素なので、最小の $m$ は $36$（5周して戻る）。' },
    { level: '基本', q: '方程式 $z^6=64$ を解き、解を $a+bi$ の形で表せ。', hint: '半径は $\\sqrt[6]{64}$。偏角は $60^\\circ$ おき。',
      a: '半径は $2$、偏角は $0^\\circ,60^\\circ,120^\\circ,180^\\circ,240^\\circ,300^\\circ$。<br>$z=\\pm2,\\ \\ 1\\pm\\sqrt3\\,i,\\ \\ -1\\pm\\sqrt3\\,i$' },
    { level: '標準', q: '方程式 $z^3=-27i$ を解き、解を $a+bi$ の形で表せ。', hint: '$-27i$ の大きさは $27$、偏角は $270^\\circ$。',
      a: '半径は $3$、偏角は $(270^\\circ+360^\\circ\\times k)\\div3=90^\\circ,\\ 210^\\circ,\\ 330^\\circ$。<br>$z=3i,\\ \\ -\\dfrac{3\\sqrt3}{2}-\\dfrac32i,\\ \\ \\dfrac{3\\sqrt3}{2}-\\dfrac32i$' },
    { level: '標準', q: '方程式 $z^4=-8+8\\sqrt3\\,i$ を解け。また、解を頂点とする四角形の面積を求めよ。', hint: '$|-8+8\\sqrt3\\,i|=16$。四角形は円に内接する正方形。',
      a: '$-8+8\\sqrt3\\,i=16(\\cos120^\\circ+i\\sin120^\\circ)$ より、半径 $2$、偏角 $30^\\circ,120^\\circ,210^\\circ,300^\\circ$。<br>$z=\\pm(\\sqrt3+i),\\ \\ \\pm(1-\\sqrt3\\,i)$<br>対角線の長さが $4$ の正方形なので、面積は $\\dfrac12\\times4\\times4=8$。' },
    { level: '発展', q: '$z=\\cos72^\\circ+i\\sin72^\\circ$ とする。<br>(1) $z+\\dfrac1z$ の値を求め、$\\cos72^\\circ$ を求めよ。<br>(2) $(1-z)(1-z^2)(1-z^3)(1-z^4)$ の値を求めよ。', hint: '(1) $1+z+z^2+z^3+z^4=0$ を $z^2$ でわる。(2) $x^4+x^3+x^2+x+1$ を因数分解した形に $x=1$ を代入する。',
      a: '(1) $z^5=1,\\ z\\neq1$ より $1+z+z^2+z^3+z^4=0$。$z^2$ でわり $t=z+\\dfrac1z$ とおくと $t^2+t-1=0$。$t=2\\cos72^\\circ>0$ なので $t=\\dfrac{-1+\\sqrt5}{2}$、$\\cos72^\\circ=\\dfrac{\\sqrt5-1}{4}$。<br>(2) $z,z^2,z^3,z^4$ は $x^4+x^3+x^2+x+1=0$ の4つの解なので、$x^4+x^3+x^2+x+1=(x-z)(x-z^2)(x-z^3)(x-z^4)$。$x=1$ を代入して、値は $5$。' }
  ]
});
})();
