(() => {
const { C, num, clamp } = MA, M = MA.math['mC-conics'];
const c = s => ({ e: s.ce, h: s.ch, p: s.p })[s.k], I = s => M.info(s.k, c(s), s.t), whole = s => s.w === 'w';
const zero = v => Math.abs(v) < 1e-9, PF = C.max, PG = C.min;
/* 図の下（縦長の枠）か右（横長の枠）に、図と同じ目盛の棒を置く */
const SZ = { e: { X: 6.2, Y: 5.5, W: 9, H: 5.6 }, h: { X: 8.2, Y: 7, W: 9.4, H: 6 }, p: { X: 8.2, Y: 7, W: 9.4, H: 6 } };
const F0 = (w, h) => clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), w < 300 ? w / 26 : 15, 24), isSide = (w, h) => w > h * 1.12;
function view(s, w, h) {
  const z = SZ[s.k], f = F0(w, h), side = isSide(w, h), k = side ? Math.min((w - 28 - z.W * f) / 2 / z.X, (h - 24) / 2 / z.Y) : Math.min((w - 28) / 2 / z.X, (h - 24 - z.H * f) / 2 / z.Y);
  return side ? { x: [-z.X, z.X + z.W * f / k], y: [-z.Y, z.Y], equal: true } : { x: [-z.X, z.X], y: [-z.Y - z.H * f / k, z.Y], equal: true };
}
function bars(g, s, r) {
  const z = SZ[s.k], side = isSide(g.w, g.h), f = F0(g.w, g.h), k = g.kx, T = { fixed: true, bold: true };
  const e = side ? g.x1 - z.W * f / k : g.y0 + z.H * f / k, big = 40;
  if (side) g.rect(e, g.y0 - big, big, 2 * big + g.y1 - g.y0, { fill: '#f8fafc', fop: 1, color: 'none' }).seg([e, g.y0 - big], [e, g.y1 + big], { color: C.light, w: 1.5 });
  else g.rect(g.x0 - big, e - big, 2 * big + g.x1 - g.x0, big, { fill: '#f8fafc', fop: 1, color: 'none' }).seg([g.x0 - big, e], [g.x1 + big, e], { color: C.light, w: 1.5 });
  const cr = q => side ? e + q * f / k : e - q * f / k, pos = (u, q) => side ? [cr(q), u] : [u, cr(q)];      // u: 長さの向き、q: 幅の向き(文字の大きさが単位)
  const bar = (u0, u1, q0, q1, o) => { if (u1 - u0 > 1e-6) g.poly([pos(u0, q0), pos(u1, q0), pos(u1, q1), pos(u0, q1)], { fop: .85, w: 1.5, ...o }); };
  const t1 = `PF=${num(r.d1)}`, t2 = `${s.k === 'p' ? 'PH' : 'PF\''}=${num(r.d2)}`;
  if (s.k === 'e') {
    const a = -5, m = a + r.d1, [q0, q1, q2, q3] = side ? [4.9, 6.5, 6.8, 7.7] : [1.75, 2.85, 3.1, 3.75], L = side ? 4.6 : 1;
    bar(a, m, q0, q1, { fill: PF, color: PF }); bar(m, 5, q0, q1, { fill: PG, color: PG }); bar(-5, 5, q2, q3, { fill: C.gold, color: C.gold, fop: .35 });
    const lim = side ? 4.75 : 3.9;
    g.text(...pos(clamp((a + m) / 2, -lim, lim), L), t1, { ...T, anchor: side ? 'r' : 'm', color: PF }).text(...pos(clamp((m + 5) / 2, -lim, lim), L), t2, { ...T, anchor: side ? 'r' : 'm', color: PG });
    if (side) g.text(cr(7.25), 5, '2a', { ...T, color: C.gold, dy: -.75 * g.fs }).text(cr(5.7), -5, '和', { ...T, color: C.ink, dy: .8 * g.fs }).text(cr(7.25), -5, '10', { ...T, color: C.gold, dy: .8 * g.fs });
    else g.text(0, cr(4.6), '2a=10', { ...T, color: C.gold });
    return;
  }
  const u0 = side ? g.y0 + 2.5 * g.fs / k : Math.min(g.x0 + 4.7 * g.fs / k, g.x1 - 12.4), Q = side ? [[1, 3.6], [5.2, 7.8]] : [[.8, 2.5], [3.2, 4.9]], sh = r.d1 < r.d2 ? 0 : 1, lo = Math.min(r.d1, r.d2), hi = Math.max(r.d1, r.d2);
  bar(u0, u0 + r.d1, ...Q[0], { fill: PF, color: PF }); bar(u0, u0 + r.d2, ...Q[1], { fill: PG, color: PG });
  if (s.k === 'h') { bar(u0 + lo, u0 + hi, ...Q[sh], { fill: C.band, color: C.gold, dash: true, w: 2 }); g.text(...pos(u0 + (lo + hi) / 2, (Q[sh][0] + Q[sh][1]) / 2), '2a=6', { ...T, color: C.gold, size: side ? .9 : 1 }); }
  const qa = side ? .4 : .3, qb = side ? 8.4 : 5.4; g.seg(pos(u0 + hi, qa), pos(u0 + hi, qb), { color: C.ink, dash: true, w: 1.6 }); if (s.k === 'h') g.seg(pos(u0 + lo, qa), pos(u0 + lo, qb), { color: C.ink, dash: true, w: 1.6 });
  [[t1, PF], [t2, PG]].forEach(([t, col], i) => { const m = (Q[i][0] + Q[i][1]) / 2; if (side) { const [a, b] = t.split('='); g.text(cr(m), u0, a, { ...T, color: col, dy: .7 * g.fs }).text(cr(m), u0, b, { ...T, color: col, dy: 1.75 * g.fs }); } else g.text(u0, cr(m), t, { ...T, anchor: 'r', color: col, dx: -.35 * g.fs }); });
}
function draw(g, s) {
  const k = s.k, f = c(s), r = I(s), W = whole(s), z = SZ[k], side = isSide(g.w, g.h), q = F0(g.w, g.h) / g.kx, xr = side ? g.x1 - z.W * q : g.x1, yb = side ? g.y0 : g.y0 + z.H * q, tri = s.tri && W && k !== 'p' && r.b2 > 1e-9 && f > 0, b = Math.sqrt(r.b2);
  const flat = k === 'p' ? zero(f) : zero(r.b2), over = zero(f) || (k === 'h' && flat);   // 曲線が x 軸に重なる／PF と PF' が重なる
  g.grid({ step: [1, 1] }).arrow([g.x0, 0], [xr - .3 * q, 0], { color: C.ink, w: 1.6, head: 7 }).arrow([0, yb], [0, g.y1], { color: C.ink, w: 1.6, head: 7 });
  g.text(xr, 0, 'x', { fixed: true, dx: -.9 * g.fs, dy: .85 * g.fs }).text(0, g.y1, 'y', { fixed: true, dx: -.7 * g.fs, dy: .5 * g.fs });
  if (k === 'p') { g.seg([-f, yb], [-f, g.y1], { color: C.sub, w: 3.5 }).text(-f, g.y1, '準線 ℓ', { fixed: true, anchor: f <= 0 ? 'l' : 'r', dx: f <= 0 ? .4 * g.fs : -.4 * g.fs, dy: 1.1 * g.fs, color: C.sub, bold: true }); }
  if (W && k === 'h' && r.b2 > 1e-9) { for (const m of [b / 3, -b / 3]) g.line([0, 0], [1, m], { color: C.gray, w: 2, dash: true }); }
  if (tri && k === 'h') g.rect(-3, -b, 6, 2 * b, { color: C.gray, w: 1.5 });
  // 曲線：全体、または出発点からPまでの跡
  const LIM = [22, 20], [br, v] = M.place(k, s.t), arc = (B, v1, o, ...L) => { if (v1 > -1 + 1e-9) g.param(v => M.at(k, f, B, v, ...L), { from: -1, to: v1, n: 260, color: C.main, w: 5, ...o }); };
  if (W) (k === 'h' ? [1, -1] : [1]).forEach(B => arc(B, 1, flat ? { w: 18, op: .35 } : {}, ...LIM));
  else { const o = { w: 6, dash: `0.1 ${num(9 * g.u, 1)}` }; if (br < 0) arc(1, 1, o); arc(br, v, o); g.pt(...M.point(k, f, 0), { open: true, r: 5, color: C.main }); }
  bars(g, s, r);
  const op = tri ? .3 : 1;
  g.seg(r.P, r.F, { color: PF, w: over ? 11 : 5, op }).seg(r.P, r.G, { color: PG, w: over ? 4 : 5, op });
  if (k === 'p' && !flat && r.d2 * g.kx > 30) g.angle(r.G, r.P, [r.G[0], r.G[1] + (r.P[1] > 0 ? -1 : 1)], { right: true, color: C.accent, r: 20 });
  if (tri) {
    const V = k === 'e' ? [[0, 0], [f, 0], [0, b]] : [[0, 0], [3, 0], [3, b]], L = k === 'e' ? ['c', 'a', 'b'] : ['a', 'b', 'c'];
    g.poly(V, { fill: C.gold, fop: .35, color: C.gold, w: 4 }).angle(k === 'e' ? V[0] : V[1], k === 'e' ? V[1] : V[0], V[2], { right: true, r: 20, color: C.gold });
    const G = [(V[0][0] + V[1][0] + V[2][0]) / 3, (V[0][1] + V[1][1] + V[2][1]) / 3];
    V.forEach((p, i) => { const n = V[(i + 1) % 3], m = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]; let u = [p[1] - n[1], n[0] - p[0]]; const l = Math.hypot(...u); u = u.map(t => t / l); if ((G[0] - m[0]) * u[0] + (G[1] - m[1]) * u[1] > 0) u = u.map(t => -t); g.text(...m, L[i], { fixed: true, dx: u[0] * .8 * g.fs, dy: -u[1] * .8 * g.fs, color: C.gold, bold: true, size: 1.15 }); });
  }
  if (k === 'p' && flat) g.pt(0, 0, { r: 7, color: PF, label: 'F=H', bold: true, dir: 'sw' });
  else if (k === 'p') { g.pt(...r.G, { r: 5, color: PG, label: 'H', bold: true, dir: f < 0 ? 'e' : 'w' }); g.pt(f, 0, { r: 7, color: PF, label: `F(${num(f)}, 0)`, bold: true, dir: 's' }); }
  else if (zero(f)) g.pt(0, 0, { r: 7, color: C.ink, label: 'F=F\'', bold: true, dir: 'se' });
  else g.pt(f, 0, { r: 7, color: PF, label: `F(${num(f)}, 0)`, bold: true, dir: 's' }).pt(-f, 0, { r: 7, color: PG, label: `F'(${num(-f)}, 0)`, bold: true, dir: 's' });
  if (W && k !== 'p' && !tri) { [5, 3].filter(a => a === M.A[k] && !zero(f - a)).forEach(a => g.pt(a, 0, { r: 4, color: C.main, label: `${a}`, dir: k === 'e' ? 'ne' : 'nw' }).pt(-a, 0, { r: 4, color: C.main, label: `-${a}`, dir: k === 'e' ? 'nw' : 'ne' })); if (k === 'e' && b > 1) g.pt(0, b, { r: 4, color: C.main, label: 'b', dir: 'ne' }).pt(0, -b, { r: 4, color: C.main, label: '-b', dir: 'se' }); }
  if (k === 'h' && !W && br < 0) g.text(0, yb, 'P は反対側へ移った', { fixed: true, dy: -.9 * g.fs, color: C.accent, bold: true, size: .85 });
  g.pt(...r.P, { r: 10, color: C.accent, label: 'P', bold: true, dir: r.P[1] >= 0 ? 'n' : 's' });
}
/** 0.25 の倍数 q の平方根 */
const root = q => { const n = Math.round(4 * q), t = MA.sqrtTex(n); if (n % 4 === 0) return MA.sqrtTex(n / 4); return `\\frac{${t}}{2}`; };
const sq = v => Number.isInteger(MA.round(v, 6)) ? num(v) : `(${num(v)})`;
const formula = s => { const k = s.k, f = c(s), B = M.b2(k, f);
  if (!whole(s)) return { e: "$\\mathrm{PF}+\\mathrm{PF'}=10$ を守って動く点 $\\mathrm P$", h: "$|\\mathrm{PF}-\\mathrm{PF'}|=6$ を守って動く点 $\\mathrm P$", p: '$\\mathrm{PF}=\\mathrm{PH}$ を守って動く点 $\\mathrm P$' }[k];
  if (k === 'p') return zero(f) ? '$y=0$' : `$y^2=${num(4 * f) === '1' ? '' : num(4 * f)}x$`;
  if (k === 'e') return zero(f) ? '$x^2+y^2=25$' : zero(B) ? '$y=0\\quad(-5\\leqq x\\leqq 5)$' : `$\\dfrac{x^2}{25}+\\dfrac{y^2}{${num(B)}}=1$`;
  return zero(B) ? '$y=0\\quad(x\\leqq -3,\\ 3\\leqq x)$' : `$\\dfrac{x^2}{9}-\\dfrac{y^2}{${num(B)}}=1$`; };
MA.define({
  id: 'mC-conics', subject: 'C', unit: '式と曲線',
  title: '楕円・双曲線・放物線と焦点',
  lead: '点 $\\mathrm P$ は<b>距離の約束</b>を守って動く。跡がどんな図形になるか予想してから、全体を見よう。',
  params: [
    { key: 'k', type: 'choice', label: '距離の約束', init: 'e', options: [['e', '2点からの和が一定'], ['h', '2点からの差が一定'], ['p', '点と直線から等しい']], onset: () => ({ w: 't', t: 20, tri: false }) },
    { key: 'w', type: 'choice', label: '見せ方', init: 't', options: [['t', '通った所だけ'], ['w', '曲線全体']] },
    { key: 't', label: '点 $\\mathrm P$', name: '点Pの位置', min: 0, max: 100, step: 1, init: 34, show: (v, s) => { const P = I(s).P; return `(${num(P[0], 1)},\\ ${num(P[1], 1)})`; } },
    { key: 'ce', label: '焦点の位置 $c$', name: 'c', min: 0, max: 5, step: .5, init: 4, marks: [0, 3, 4, 5], when: s => s.k === 'e' },
    { key: 'ch', label: '焦点の位置 $c$', name: 'c', min: 3, max: 6, step: .5, init: 5, marks: [3, 4, 5, 6], when: s => s.k === 'h' },
    { key: 'p', label: '焦点の位置 $p$', name: 'p', min: -3, max: 3, step: .5, init: 2, marks: [-3, 0, 3], when: s => s.k === 'p' },
    { key: 'tri', type: 'toggle', label: '$a,\\ b,\\ c$ の直角三角形', init: false, when: s => s.k !== 'p' && s.w === 'w' }
  ],
  thumb: { k: 'e', w: 'w', t: 17, ce: 4 },
  plots: [{ ratio: 1.08, view, draw, handles: s => { const r = I(s), f = c(s); return [
    { x: f, y: 0, name: '焦点F', move: (x, y, s) => ({ [{ e: 'ce', h: 'ch', p: 'p' }[s.k]]: x }) },
    { x: r.P[0], y: r.P[1], name: '点P', move: (x, y, s) => ({ t: M.nearest(s.k, c(s), x, y) }) }]; } }],
  formula,
  readout: s => { const r = I(s), k = s.k, B = r.b2, f = c(s), lo = Math.min(r.d1, r.d2), hi = Math.max(r.d1, r.d2), o = [['$\\mathrm{PF}$', `$${num(r.d1)}$`, PF], [k === 'p' ? '$\\mathrm{PH}$' : "$\\mathrm{PF'}$", `$${num(r.d2)}$`, PG]];
    if (k === 'e') o.push(['和', `$${num(r.d1 + r.d2)}$（いつも $2a$）`, C.gold]); if (k === 'h') o.push(['差', `$${num(hi - lo)}$（いつも $2a$）`, C.gold]);
    if (whole(s) && k === 'e') o.push(['$b^2=a^2-c^2$', `$25-${sq(f * f)}=${num(B)}$`, C.main]);
    if (whole(s) && k === 'h') o.push(['$b^2=c^2-a^2$', `$${sq(f * f)}-9=${num(B)}$`, C.main], ['漸近線', zero(B) ? 'なし' : `$y=\\pm${Math.round(B * 4) === 36 ? '' : MA.sqrtTex(Math.round(B)) === String(Math.sqrt(B)) ? `\\frac{${Math.sqrt(B)}}{3}` : `\\frac{${root(B)}}{3}`}x$`, C.gray]);
    if (whole(s) && k === 'p') o.push(['準線', `$x=${num(-f)}$`, C.sub]); return o; },
  cases: s => { const f = c(s), k = s.k, h = t => whole(s) ? t : '？　跡から予想しよう';
    if (k === 'e') return { groups: [{ title: "$\\mathrm{FF'}=2c$ と $2a=10$ の大小", items: [{ when: '$c=0$', then: h('円（2つの焦点が重なる）'), on: zero(f) }, { when: '$0<c<5$', then: h('楕円'), on: f > 0 && f < 5 }, { when: '$c=5$', then: h("線分 $\\mathrm{FF'}$"), on: f === 5 }] }] };
    if (k === 'h') return { groups: [{ title: "$\\mathrm{FF'}=2c$ と $2a=6$ の大小", items: [{ when: '$c=3$', then: h('$x$ 軸上の2つの半直線'), on: f === 3 }, { when: '$c>3$', then: h('双曲線'), on: f > 3 }] }] };
    return { groups: [{ title: '焦点 $\\mathrm F$ と準線の位置', items: [{ when: '$p<0$', then: h('左に開く放物線'), on: f < 0 && !zero(f) }, { when: '$p=0$', then: h('直線（$\\mathrm F$ が準線の上）'), on: zero(f) }, { when: '$p>0$', then: h('右に開く放物線'), on: f > 0 && !zero(f) }] }] }; },
  questions: [
    { q: "長さ $10$ の糸の両端を $\\mathrm F,\\ \\mathrm F'$ に留め、ぴんと張ったまま鉛筆の先 $\\mathrm P$ を動かす。1周するとどんな図形がかけるだろう。横と縦では、どちらが長くなるだろう。", set: { k: 'e', w: 't', ce: 4, t: 8, tri: false },
      a: "横に長い<b>楕円</b>。糸の長さが $\\mathrm{PF}+\\mathrm{PF'}$ なので、$\\mathrm P$ がどこにあっても和は $10$。$\\mathrm P$ が $x$ 軸上に来たとき、$\\mathrm{PF}+\\mathrm{PF'}$ は原点からの距離のちょうど2倍になるので、横の長さは糸と同じ $10$。縦は、焦点が離れている分だけ糸が斜めになり、$10$ より短い。", show: { k: 'e', w: 'w', ce: 4, t: 25, tri: false } },
    { q: "糸の長さは変えずに、2つの焦点を近づけて重ねると、どんな図形になるだろう。反対に、糸が張りきるまで離すとどうなるだろう。", set: { k: 'e', w: 'w', ce: 4, t: 17, tri: false },
      a: "重ねる（$c=0$）と $\\mathrm{PF}=\\mathrm{PF'}=5$ となり、半径 $5$ の<b>円</b>。張りきる（$c=5$）と、$\\mathrm{PF}+\\mathrm{PF'}=\\mathrm{FF'}$ となる点は $\\mathrm F$ と $\\mathrm F'$ の間にしかないので、つぶれて<b>線分</b>になる。それより離すと、条件に合う点はなくなる。", show: { k: 'e', w: 'w', ce: 0, t: 17, tri: false } },
    { q: "今度は<b>差</b>を一定にする。点 $\\mathrm P$ は $y$ 軸を横切ることができるだろうか。跡の形とあわせて理由を考えよう。", set: { k: 'h', w: 't', ch: 5, t: 20, tri: false },
      a: "できない。$y$ 軸は $\\mathrm F$ と $\\mathrm F'$ から等しい距離にある点の集まりで、そこでは差が $0$ になり、$6$ にならない。だから跡は、$\\mathrm F$ に近い側と $\\mathrm F'$ に近い側の<b>2つの部分に分かれる</b>。", show: { k: 'h', w: 'w', ch: 5, t: 75, tri: false } },
    { q: '点 $\\mathrm F$ と直線 $\\ell$ から等しい距離にある点の集まりを考える。$\\mathrm F$ を $\\ell$ から遠ざけると、曲線の開き方は広くなるだろうか、狭くなるだろうか。', set: { k: 'p', w: 'w', p: 1, t: 80, tri: false },
      a: '<b>広くなる</b>。$\\mathrm F$ の真上（$x=p$）の点では $\\mathrm{PH}=2p$ なので、$\\mathrm F$ からの高さも $2p$。$\\mathrm F$ が遠いほど、この高さが大きくなる。式 $y^2=4px$ で $p$ が大きいことに当たる。', show: { k: 'p', w: 'w', p: 3, t: 98, tri: false } }
  ],
  explain: `<h3>3つの曲線は「距離の約束」で決まる</h3>
<table><tr><th>曲線</th><th>約束</th><th>式</th><th>焦点</th></tr>
<tr><td>楕円<br>（$a>b>0$）</td><td>$\\mathrm{PF}+\\mathrm{PF'}=2a$</td><td>$\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$</td><td>$(\\pm\\sqrt{a^2-b^2},\\ 0)$</td></tr>
<tr><td>双曲線</td><td>$|\\mathrm{PF}-\\mathrm{PF'}|=2a$</td><td>$\\dfrac{x^2}{a^2}-\\dfrac{y^2}{b^2}=1$</td><td>$(\\pm\\sqrt{a^2+b^2},\\ 0)$</td></tr>
<tr><td>放物線</td><td>$\\mathrm{PF}=\\mathrm{PH}$</td><td>$y^2=4px$</td><td>$(p,\\ 0)$、準線 $x=-p$</td></tr></table>
<h3>楕円の $b^2=a^2-c^2$ は、直角三角形で読む</h3>
<p>$\\mathrm P$ が $y$ 軸上の点 $(0,\\ b)$ に来ると、左右対称なので $\\mathrm{PF}=\\mathrm{PF'}=a$。原点・$\\mathrm F$・この点を結ぶと、<b>斜辺が $a$</b>、他の2辺が $b$ と $c$ の直角三角形になる。だから $a^2=b^2+c^2$。</p>
<h3>双曲線は、斜辺が $c$ に変わる</h3>
<p>双曲線では焦点が頂点より外側にあるので $c>a$。横 $a$、縦 $b$ の直角三角形の<b>斜辺が $c$</b> で、$c^2=a^2+b^2$。その斜辺をのばした直線が漸近線 $y=\\pm\\dfrac ba x$。$\\mathrm F$ を遠ざけると $b$ が大きくなり、漸近線の傾きも急になる。</p>
<h3>放物線の式を距離から出す</h3>
<p>$\\mathrm P(x,\\ y)$ とすると、$\\mathrm{PF}^2=\\mathrm{PH}^2$ は $(x-p)^2+y^2=(x+p)^2$。両辺の $x^2$ と $p^2$ が消えて $y^2=4px$ が残る。</p>
<h3>つまずきやすい所</h3>
<ul><li>一定になるのは $a$ ではなく <b>$2a$</b>。「距離の和が $10$」なら $a=5$。</li>
<li>$b^2$ の式は、丸暗記より<b>どこが斜辺か</b>で区別する。楕円は $a$ が最大、双曲線は $c$ が最大。</li>
<li>$\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$ で $b>a$ なら縦長で、焦点は <b>$y$ 軸上</b>にある。距離の和は $2b$。</li></ul>`,
  exercises: [
    { level: '基本', q: '楕円 $\\dfrac{x^2}{36}+\\dfrac{y^2}{20}=1$ の焦点の座標と、楕円上の点から2つの焦点までの距離の和を求めよ。', hint: '$c^2=a^2-b^2$。和は $2a$。',
      a: '$c^2=36-20=16$ から $c=4$。焦点は $(4,\\ 0),\\ (-4,\\ 0)$。$a=6$ なので、距離の和は $2a=12$。' },
    { level: '基本', q: '放物線 $y^2=-12x$ の焦点の座標と準線の方程式を求めよ。また、この放物線上で $x$ 座標が $-4$ である点と焦点との距離を求めよ。', hint: '焦点までの距離は、準線までの距離と等しい。',
      a: '$4p=-12$ から $p=-3$。焦点は $(-3,\\ 0)$、準線は $x=3$。<br>焦点までの距離は準線までの距離に等しく、$3-(-4)=7$。$y$ 座標を求めなくてよい。' },
    { level: '標準', q: '2点 $(6,\\ 0),\\ (-6,\\ 0)$ からの距離の差が $8$ である点の軌跡の方程式と、その漸近線の方程式を求めよ。', hint: '$2a=8,\\ c=6$。斜辺が $c$ の直角三角形を考える。',
      a: '$a=4,\\ c=6$ から $b^2=c^2-a^2=36-16=20$。<br>軌跡は双曲線 $\\dfrac{x^2}{16}-\\dfrac{y^2}{20}=1$、漸近線は $y=\\pm\\dfrac{2\\sqrt5}{4}x=\\pm\\dfrac{\\sqrt5}{2}x$。' },
    { level: '標準', q: '2点 $(0,\\ 2),\\ (0,\\ -2)$ からの距離の和が $8$ である点の軌跡の方程式を求めよ。', hint: '焦点が $y$ 軸上にある。長いのは縦と横のどちらか。',
      a: '焦点が $y$ 軸上なので縦長の楕円。縦の半分の長さは $8\\div2=4$、焦点までの距離は $2$ なので、横の半分の長さの2乗は $4^2-2^2=12$。<br>よって $\\dfrac{x^2}{12}+\\dfrac{y^2}{16}=1$。' },
    { level: '発展', q: '円 $(x+3)^2+y^2=16$ に外接し、点 $\\mathrm A(3,\\ 0)$ を通る円の中心 $\\mathrm P$ の軌跡を求めよ。', hint: '動く円の半径を $r$ として、$\\mathrm P$ から円の中心 $\\mathrm C(-3,\\ 0)$ までと $\\mathrm A$ までの距離を $r$ で表す。',
      a: '半径を $r$ とすると、外接するので $\\mathrm{PC}=r+4$、$\\mathrm A$ を通るので $\\mathrm{PA}=r$。よって $\\mathrm{PC}-\\mathrm{PA}=4$（一定）。<br>$\\mathrm C,\\ \\mathrm A$ を焦点とし $2a=4,\\ c=3$ の双曲線で、$b^2=9-4=5$。$\\mathrm{PC}>\\mathrm{PA}$ なので $\\mathrm A$ に近い側だけ。<br>軌跡は、双曲線 $\\dfrac{x^2}{4}-\\dfrac{y^2}{5}=1$ の $x>0$ の部分。' }
  ]
});
})();
