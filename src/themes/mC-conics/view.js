(() => {
const { C, num } = MA, M = MA.math['mC-conics'];
const c = s => ({ e: s.ce, h: s.ch, p: s.p })[s.k], I = s => M.info(s.k, c(s), s.t), whole = s => s.w === 'w', triOn = s => s.tri && whole(s) && s.k !== 'p';
const zero = v => Math.abs(v) < 1e-9, PF = C.max, PG = C.min;
const SZ = { e: [6.2, 5.9], h: [8.2, 7], p: [8.2, 7.8] }, view = s => ({ x: [-SZ[s.k][0], SZ[s.k][0]], y: [-SZ[s.k][1], SZ[s.k][1]], equal: true });
/** P の文字の向き（上を正とする単位ベクトル）。楕円は外側、双曲線は2本の線分にはさまれない側、放物線は曲線の外側 */
const away = (k, f, P) => { const n = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, up = P[1] < -1e-9 ? -1 : 1, B = M.b2(k, f);
  if (k === 'e') return zero(B) ? n(Math.abs(P[0]) > 4.99 ? P[0] : 0, Math.abs(P[0]) > 4.99 ? 0 : 1) : n(P[0] / 25, P[1] / B);
  if (k === 'h') return n(-Math.sign(P[0]), up * 1.1);
  return zero(f) ? [0, 1] : n(-Math.sign(f) * .35, up); };
function draw(g, s) {
  const k = s.k, f = c(s), r = I(s), W = whole(s), tri = triOn(s), solid = r.b2 > 1e-9 && f > 0, b = Math.sqrt(r.b2), F = g.fs, FX = { fixed: true, anchor: 'm' };
  const flat = k === 'p' ? zero(f) : zero(r.b2), over = zero(f) || (k === 'h' && flat);   // 曲線が x 軸に重なる／PF と PF' が重なる
  const px = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * g.kx, clear = p => px(p, r.P) > 2.1 * F, tag = (p, t, x, y, o) => g.text(...p, t, { ...FX, dx: x * F, dy: y * F, ...o });
  g.axes({ xticks: false, yticks: false, origin: false });
  if (k === 'p') g.vline(-f, { color: C.sub, w: 3.5 }).text(-f, g.y1, '準線 ℓ', { fixed: true, anchor: f <= 0 ? 'l' : 'r', dx: (f <= 0 ? .4 : -.4) * F, dy: (f === 0 ? 2.4 : 1) * F, color: C.sub, bold: true });
  if (W && k === 'h' && r.b2 > 1e-9) for (const m of [b / 3, -b / 3]) g.line([0, 0], [1, m], { color: C.gray, w: 2, dash: true });
  if (tri && solid && k === 'h') g.rect(-3, -b, 6, 2 * b, { color: C.gray, w: 1.5 });
  // 曲線：全体、または出発点からPまでの跡
  const LIM = [26, 22], [br, v] = M.place(k, s.t), arc = (B, v1, o, ...L) => { if (v1 > -1 + 1e-9) g.param(v => M.at(k, f, B, v, ...L), { from: -1, to: v1, n: 260, color: C.main, w: 5, ...o }); };
  if (W) (k === 'h' ? [1, -1] : [1]).forEach(B => arc(B, 1, flat ? { w: 18, op: .35 } : {}, ...LIM));
  else { const o = { w: 6, dash: `0.1 ${num(9 * g.u, 1)}` }; if (br < 0) arc(1, 1, o); arc(br, v, o); }
  if (!tri) g.seg(r.P, r.F, { color: PF, w: over ? 11 : 5 }).seg(r.P, r.G, { color: PG, w: over ? 4 : 5 });
  if (k === 'p' && !flat && r.d2 * g.kx > 30) g.angle(r.G, r.P, [r.G[0], r.G[1] + (r.P[1] > 0 ? -1 : 1)], { right: true, color: C.accent, r: 20 });
  if (tri && solid) {
    const V = k === 'e' ? [[0, 0], [f, 0], [0, b]] : [[0, 0], [3, 0], [3, b]], L = k === 'e' ? ['c', 'a', 'b'] : ['a', 'b', 'c'];
    g.poly(V, { fill: C.gold, fop: .35, color: C.gold, w: 4 }).angle(k === 'e' ? V[0] : V[1], k === 'e' ? V[1] : V[0], V[2], { right: true, r: 20, color: C.gold });
    V.forEach((p, i) => g.side(p, V[(i + 1) % 3], L[i], { from: k === 'h' && i === 1 ? [9, 0] : V[(i + 2) % 3], color: C.gold, bold: true, size: 1.15 }));
  }
  // F, F' の文字は、P と反対の側（x 軸の上か下）
  const dn = !tri && r.P[1] < -1e-9 ? -1 : 1, fl = (x, t, color, o = 0) => { g.pt(x, 0, { r: 7, color }); tag([x, 0], t, o, dn * 1.05, { color, bold: true }); };
  if (k === 'p' && flat) fl(0, 'F=H', PF, -1.4);
  else if (k === 'p') { fl(f, 'F', PF); g.pt(...r.G, { r: 5, color: PG }); tag(r.G, 'H', f < 0 ? .85 : -.85, 0, { color: PG, bold: true }); }
  else if (zero(f)) fl(0, "F=F'", C.ink, 1.5);
  else { fl(f, 'F', PF); fl(-f, "F'", PG); }
  if (W && k !== 'p' && !tri && !flat) { // 頂点の文字は曲線から離れた側。P が近いときは書かない
    const q = k === 'e' ? 1 : -1, a = M.A[k];
    for (const z of [1, -1]) if (clear([z * a, 0])) { g.pt(z * a, 0, { r: 4, color: C.main }); tag([z * a, 0], z > 0 ? 'a' : '-a', z * q * (z > 0 ? .7 : .95), -q * dn * .75, { color: C.main }); }
    if (k === 'e') for (const z of [1, -1]) if (clear([0, z * b])) { g.pt(0, z * b, { r: 4, color: C.main }); tag([0, z * b], z > 0 ? 'b' : '-b', z > 0 ? -.7 : -.95, -z * .8, { color: C.main }); }
  }
  if (tri) return;
  const u = away(k, f, r.P); g.pt(...r.P, { r: 10, color: C.accent }); tag(r.P, 'P', 1.15 * u[0], -1.15 * u[1], { color: C.accent, bold: true });
}
/** 0.25 の倍数 q の平方根 */
const root = q => { const n = Math.round(4 * q), t = MA.sqrtTex(n); if (n % 4 === 0) return MA.sqrtTex(n / 4); return `\\frac{${t}}{2}`; };
const sq = v => Number.isInteger(MA.round(v, 6)) ? num(v) : `(${num(v)})`;
/** 軌跡の方程式 */
const locus = s => { const k = s.k, f = c(s), B = M.b2(k, f);
  if (k === 'p') return zero(f) ? '$y=0$' : `$y^2=${num(4 * f) === '1' ? '' : num(4 * f)}x$`;
  if (k === 'e') return zero(f) ? '$x^2+y^2=25$' : zero(B) ? '$y=0\\quad(-5\\leqq x\\leqq 5)$' : `$\\dfrac{x^2}{25}+\\dfrac{y^2}{${num(B)}}=1$`;
  return zero(B) ? '$y=0\\quad(x\\leqq -3,\\ 3\\leqq x)$' : `$\\dfrac{x^2}{9}-\\dfrac{y^2}{${num(B)}}=1$`; };
MA.define({
  id: 'mC-conics', subject: 'C', unit: '式と曲線',
  title: '楕円・双曲線・放物線と焦点',
  lead: '点 $\\mathrm P$ は<b>距離の約束</b>を守って動く。跡がどんな図形になるか予想してから、全体を見よう。',
  problem: s => s.k === 'p' ? '$p$ は定数とする。点 $\\mathrm{F}(p,\\ 0)$ と直線 $\\ell:x=-p$ から等しい距離にある点 $\\mathrm{P}$ の軌跡を求めよ。'
    : `$${s.k === 'e' ? '0\\leqq c\\leqq 5' : 'c\\geqq 3'}$ とする。点 $\\mathrm{F}(c,\\ 0)$、$\\mathrm{F'}(-c,\\ 0)$ からの距離の${s.k === 'e' ? '和が $10$' : '差が $6$'} である点 $\\mathrm{P}$ の軌跡を求めよ。`,
  vary: s => `${{ e: '$c$（$\\mathrm{F}$ の $x$ 座標）を $0$ から $5$ まで', h: '$c$（$\\mathrm{F}$ の $x$ 座標）を $3$ から $6$ まで', p: '$p$（$\\mathrm{F}$ の $x$ 座標）を $-3$ から $3$ まで' }[s.k]}、点 $\\mathrm{P}$`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '条件', init: 'e', options: [['e', '和が一定'], ['h', '差が一定'], ['p', '点と直線']], onset: () => ({ w: 't', t: 20, tri: false }) },
    { key: 'w', type: 'choice', label: '見せ方', init: 't', options: [['t', '通った所だけ'], ['w', '曲線全体']] },
    { key: 't', label: '点 $\\mathrm P$', name: '点Pの位置', min: 0, max: 100, step: 1, init: 34, show: (v, s) => { const P = I(s).P; return `(${num(P[0], 1)},\\ ${num(P[1], 1)})`; }, when: s => !triOn(s) },
    { key: 'ce', label: '$c$', name: 'c', min: 0, max: 5, step: .5, init: 4, marks: [0, 3, 4, 5], when: s => s.k === 'e' },
    { key: 'ch', label: '$c$', name: 'c', min: 3, max: 6, step: .5, init: 5, marks: [3, 4, 5, 6], when: s => s.k === 'h' },
    { key: 'p', label: '$p$', name: 'p', min: -3, max: 3, step: .5, init: 2, marks: [-3, 0, 3], when: s => s.k === 'p' },
    { key: 'tri', type: 'toggle', label: '$a,\\ b,\\ c$ の直角三角形', init: false, when: s => s.k !== 'p' && s.w === 'w' }
  ],
  thumb: { k: 'e', w: 'w', t: 17, ce: 4 },
  plots: [{ ratio: .88, view, draw, handles: s => { const r = I(s), f = c(s); return [
    { x: f, y: 0, name: '焦点F', move: (x, y, s) => ({ [{ e: 'ce', h: 'ch', p: 'p' }[s.k]]: x }) },
    ...(triOn(s) ? [] : [{ x: r.P[0], y: r.P[1], name: '点P', move: (x, y, s) => ({ t: M.nearest(s.k, c(s), x, y) }) }])]; } }],
  table: s => { if (triOn(s)) return null; const r = I(s), v = x => { const z = MA.round(x, 6); return Number.isInteger(z) ? num(z) : MA.round(x, 2).toFixed(2); }, T = x => `$${v(x)}$`, F = '$\\mathrm{PF}$', G = "$\\mathrm{PF'}$", e = s.k === 'e';
    if (s.k === 'p') return { head: [F, ''], rows: [[T(r.d1), { calc: 'ph', label: '$\\mathrm{PH}$', value: T(r.d2) }]] };
    return { head: [F, G, ''], rows: [[T(r.d1), T(e ? 10 - MA.round(r.d1, 2) : r.d2), { calc: 'sum', label: e ? "$\\mathrm{PF}+\\mathrm{PF'}$" : "$|\\mathrm{PF}-\\mathrm{PF'}|$", value: T(e ? r.d1 + r.d2 : Math.abs(r.d1 - r.d2)) }]] }; },
  readout: s => { const k = s.k, f = c(s), B = M.b2(k, f); if (!whole(s)) return [];
    const o = [['軌跡', locus(s), C.main]];
    if (k === 'e') o.push(['$b^2=a^2-c^2$', `$25-${sq(f * f)}=${num(B)}$`, C.gray]);
    if (k === 'h') o.push(['漸近線', zero(B) ? 'なし' : `$y=\\pm${Math.round(B * 4) === 36 ? '' : MA.sqrtTex(Math.round(B)) === String(Math.sqrt(B)) ? `\\frac{${Math.sqrt(B)}}{3}` : `\\frac{${root(B)}}{3}`}x$`, C.gray]);
    return o; },
  cases: s => { const f = c(s), k = s.k, h = t => whole(s) ? t : '？';
    if (k === 'e') return { groups: [{ title: "$\\mathrm{FF'}=2c$ と $10$ の大小", items: [{ when: '$c=0$', then: h('円（2つの焦点が重なる）'), on: zero(f) }, { when: '$0<c<5$', then: h('楕円'), on: f > 0 && f < 5 }, { when: '$c=5$', then: h("線分 $\\mathrm{FF'}$"), on: f === 5 }] }] };
    if (k === 'h') return { groups: [{ title: "$\\mathrm{FF'}=2c$ と $6$ の大小", items: [{ when: '$c=3$', then: h('$x$ 軸上の2つの半直線'), on: f === 3 }, { when: '$c>3$', then: h('双曲線'), on: f > 3 }] }] };
    return { groups: [{ title: '焦点 $\\mathrm F$ の位置', items: [{ when: '$p<0$', then: h('左に開く放物線'), on: f < 0 && !zero(f) }, { when: '$p=0$', then: h('直線（$\\mathrm F$ が準線の上）'), on: zero(f) }, { when: '$p>0$', then: h('右に開く放物線'), on: f > 0 && !zero(f) }] }] }; },
  points: [
    `楕円：$\\mathrm{PF}+\\mathrm{PF'}=2a$ → $\\dfrac{x^2}{a^2}+\\dfrac{y^2}{b^2}=1$、焦点 $(\\pm c,\\ 0)$、$b^2=a^2-c^2$`,
    `双曲線：$|\\mathrm{PF}-\\mathrm{PF'}|=2a$ → $\\dfrac{x^2}{a^2}-\\dfrac{y^2}{b^2}=1$、焦点 $(\\pm c,\\ 0)$、$b^2=c^2-a^2$`,
    `双曲線の漸近線：$y=\\pm\\dfrac{b}{a}x$`,
    `放物線：$\\mathrm{PF}=\\mathrm{PH}$ → $y^2=4px$、焦点 $(p,\\ 0)$、準線 $x=-p$`
  ],
  exercises: [
    { level: '基本', q: '楕円 $\\dfrac{x^2}{36}+\\dfrac{y^2}{20}=1$ の焦点の座標と、楕円上の点から2つの焦点までの距離の和を求めよ。', hint: '$c^2=a^2-b^2$。和は $2a$。',
      a: '$c^2=36-20=16$ から $c=4$。焦点は $(4,\\ 0),\\ (-4,\\ 0)$。$a=6$ なので、距離の和は $2a=12$。' },
    { level: '基本', q: '放物線 $y^2=-12x$ の焦点の座標と準線の方程式を求めよ。また、この放物線上で $x$ 座標が $-4$ である点と焦点との距離を求めよ。', hint: '焦点までの距離は、準線までの距離と等しい。',
      a: '$4p=-12$ から $p=-3$。焦点は $(-3,\\ 0)$、準線は $x=3$。<br>焦点までの距離は準線までの距離に等しく、$3-(-4)=7$。$y$ 座標を求めなくてよい。' },
    { level: '標準', q: '2点 $(6,\\ 0),\\ (-6,\\ 0)$ からの距離の差が $8$ である点の軌跡の方程式と、その漸近線の方程式を求めよ。', hint: '$2a=8,\\ c=6$。斜辺が $c$ の直角三角形を考える。',
      a: '$a=4,\\ c=6$ から $b^2=c^2-a^2=36-16=20$。<br>軌跡は双曲線 $\\dfrac{x^2}{16}-\\dfrac{y^2}{20}=1$、漸近線は $y=\\pm\\dfrac{2\\sqrt5}{4}x=\\pm\\dfrac{\\sqrt5}{2}x$。' },
    { level: '標準', q: '2点 $(0,\\ 2),\\ (0,\\ -2)$ からの距離の和が $8$ である点の軌跡の方程式を求めよ。', hint: '焦点が $y$ 軸上にある。長いのは縦と横のどちらか。',
      a: '焦点が $y$ 軸上なので縦長の楕円。縦の半分の長さは $\\dfrac{8}{2}=4$、焦点までの距離は $2$ なので、横の半分の長さの2乗は $4^2-2^2=12$。<br>よって $\\dfrac{x^2}{12}+\\dfrac{y^2}{16}=1$。' },
    { level: '発展', q: '円 $(x+3)^2+y^2=16$ に外接し、点 $\\mathrm A(3,\\ 0)$ を通る円の中心 $\\mathrm P$ の軌跡を求めよ。', hint: '動く円の半径を $r$ として、$\\mathrm P$ から円の中心 $\\mathrm C(-3,\\ 0)$ までと $\\mathrm A$ までの距離を $r$ で表す。',
      a: '半径を $r$ とすると、外接するので $\\mathrm{PC}=r+4$、$\\mathrm A$ を通るので $\\mathrm{PA}=r$。よって $\\mathrm{PC}-\\mathrm{PA}=4$（一定）。<br>$\\mathrm C,\\ \\mathrm A$ を焦点とし $2a=4,\\ c=3$ の双曲線で、$b^2=9-4=5$。$\\mathrm{PC}>\\mathrm{PA}$ なので $\\mathrm A$ に近い側だけ。<br>軌跡は、双曲線 $\\dfrac{x^2}{4}-\\dfrac{y^2}{5}=1$ の $x>0$ の部分。' }
  ]
});
})();
