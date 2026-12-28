(() => {
const { C, num, prog } = MA, M = MA.math['mC-conics'];
const c = s => ({ e: s.ce, h: s.ch, p: s.p })[s.k], zero = v => Math.abs(v) < 1e-9, PF = C.max, PG = C.min, BASE = '#a16207';
/** つぶれた場合（円・線分・半直線・直線）には、途中の三角形の段階がない */
const flatOf = s => s.k === 'p' ? zero(s.p) : zero(c(s)) || zero(M.b2(s.k, c(s))), endOf = s => ({ e: 5, h: 5, p: 3 })[s.k], triAt = s => ({ e: 3, h: 2, p: 1 })[s.k], curveAt = s => flatOf(s) ? 1 : { e: 5, h: 4, p: 3 }[s.k];
const I = s => M.info(s.k, c(s), flatOf(s) ? s.t : M.walk(s.k, s.t, s.st)), whole = s => s.st > curveAt(s) - 1;
const SZ = { e: [6.2, 5.4], h: [8.2, 6.4], p: [8.2, 7.7] }, view = s => ({ x: [-SZ[s.k][0], SZ[s.k][0]], y: [-SZ[s.k][1], SZ[s.k][1]], equal: true });
/** P の文字の向き（上を正とする単位ベクトル）。楕円は外側、双曲線は2本の線分にはさまれない側、放物線は曲線の外側 */
const away = (k, f, P) => { const n = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, up = P[1] < -1e-9 ? -1 : 1, B = M.b2(k, f);
  if (k === 'e') return zero(B) ? n(Math.abs(P[0]) > 4.99 ? P[0] : 0, Math.abs(P[0]) > 4.99 ? 0 : 1) : n(P[0] / 25, P[1] / B);
  if (k === 'h') return n(-Math.sign(P[0]), up * 1.1);
  return zero(f) ? [0, 1] : n(-Math.sign(f) * .35, up); };
/** x 軸の上の長さ x-c, x+c を、正の長さになる形で書く */
const diff = (x, f, v) => f >= 0 ? (x >= f ? `x-${v}` : `${v}-x`) : (x >= f ? `x+${v}` : `-x-${v}`);
function draw(g, s) {
  const k = s.k, f = c(s), r = I(s), W = whole(s), st = s.st, deg = flatOf(s), b = Math.sqrt(Math.max(0, r.b2)), F = g.fs, FX = { fixed: true, anchor: 'm' }, P = r.P, last = k === 'h' && !deg ? prog(st, 5) : 0;
  const flat = k === 'p' ? zero(f) : zero(r.b2), over = zero(f) || (k === 'h' && flat);   // 曲線が x 軸に重なる／PF と PF' が重なる
  const px = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * g.kx, clear = p => px(p, P) > 2.1 * F, tag = (p, t, x, y, o) => g.text(...p, t, { ...FX, dx: x * F, dy: y * F, ...o });
  g.axes({ xticks: false, yticks: false, origin: false });
  if (k === 'p') g.vline(-f, { color: C.sub, w: 3.5 }).text(-f, g.y1, '準線 ℓ', { fixed: true, anchor: f <= 0 ? 'l' : 'r', dx: (f <= 0 ? .4 : -.4) * F, dy: (f === 0 ? 2.4 : 1) * F, color: C.sub, bold: true });
  if (last > 0) { for (const m of [b / 3, -b / 3]) g.line([0, 0], [1, m], { color: C.gray, w: 2, dash: true, op: last }); g.rect(-3, -b, 6, 2 * b, { color: C.gray, w: 1.5, op: last }); }
  // 直角三角形（高さ y が共通）で PF, PF' を表す
  const ta = triAt(s), tri = deg ? 0 : st > curveAt(s) - 1 ? 1 - prog(st, curveAt(s)) : prog(st, ta, .4, 1), Q = [P[0], 0], up = P[1] < 0 ? -1 : 1;
  if (tri > .02) { for (const [G, col] of k === 'p' ? [[r.F, PF]] : [[r.F, PF], [r.G, PG]]) g.poly([P, Q, G], { fill: col, fop: .16 * tri, color: 'none' }).seg(Q, G, { color: BASE, w: 3.4, op: tri }); g.seg(P, Q, { color: C.sub, w: 4, op: tri }); }
  // 曲線：全体、または出発点からPまでの跡（段階0）
  const LIM = [26, 22], [br, v] = M.place(k, s.t), arc = (B, v1, o, ...L) => { if (v1 > -1 + 1e-9) g.param(v => M.at(k, f, B, v, ...L), { from: -1, to: v1, n: 260, color: C.main, w: 5, ...o }); };
  if (W) { const op = prog(st, curveAt(s)); (k === 'h' ? [1, -1] : [1]).forEach(B => arc(B, 1, flat ? { w: 18, op: .35 * op } : { op }, ...LIM)); }
  else if (st < 1) { const o = { w: 6, dash: `0.1 ${num(9 * g.u, 1)}`, op: 1 - prog(st, 1) }; if (br < 0) arc(1, 1, o); arc(br, v, o); }
  const axis = Math.abs(P[1]) * g.kx < 2; // P が x 軸の上：PF と PF' が重なる
  if (last < 1) g.seg(P, r.F, { color: PF, w: over || axis ? 11 : 5, op: 1 - last }).seg(P, r.G, { color: PG, w: over || axis ? 4 : 5, op: 1 - last });
  if (k === 'p' && !flat && r.d2 * g.kx > 30) g.angle(r.G, P, [r.G[0], r.G[1] + (P[1] > 0 ? -1 : 1)], { right: true, color: C.accent, r: 20 });
  if (tri > .6 && Math.abs(P[1]) * g.kx > 1.7 * F) { // 辺の長さの文字は三角形の内側（x 軸のすぐ上）
    const n = k === 'p' ? 'p' : 'c', put = (G, name) => { const A = G[0], l = Math.abs(P[0] - A) * g.kx, w = name.length * .62 * F; if (l > w + .8 * F) { const o = k !== 'p' && Math.abs(P[0]) > f && A * P[0] < 0 ? -.25 * A : (P[0] + A) / 2; tag([o, 0], name, 0, -up * .75, { color: BASE, bold: true, size: .95 }); } };
    if (Math.abs(P[0]) > f && k !== 'p') { put(P[0] > 0 ? r.G : r.F, diff(P[0], P[0] > 0 ? -f : f, n)); put(P[0] > 0 ? r.F : r.G, diff(P[0], P[0] > 0 ? f : -f, n)); } else { put(r.F, k === 'p' ? (f > 0 ? diff(P[0], f, 'p') : P[0] >= f ? 'x-p' : 'p-x') : diff(P[0], f, n)); if (k !== 'p') put(r.G, diff(P[0], -f, n)); }
    g.angle(Q, P, [Q[0] + (P[0] < 0 ? 1 : -1), 0], { right: true, r: 14, color: C.gray }); const yl = Math.abs(P[1]) * g.kx > 2.6 * F; if (yl) g.side(P, Q, up > 0 ? 'y' : '-y', { from: [P[0] + (P[0] < 0 ? -9 : 9) * (k === 'h' ? 1 : -1), 0], color: C.sub, bold: true }); if (px(Q, r.F) > 1.7 * F && px(Q, r.G) > 1.7 * F && (k !== 'p' || px(Q, [0, 0]) > 0)) tag(Q, 'Q', 0, up * 1.05, { bold: true });
  }
  // 頂点での長さ：楕円の上端の直角三角形、双曲線の a, b, c の直角三角形
  const top = k === 'e' && !deg ? prog(st, 2, .5, 1) * (1 - prog(st, 3, 0, .4)) : 0, V = k === 'e' ? [[0, 0], [f, 0], [0, b]] : [[0, 0], [3, 0], [3, b]], show = Math.max(top, last);
  if (show > .02) {
    g.poly(V, { fill: C.gold, fop: .35 * show, color: C.gold, w: 4, op: show }); if (show > .9) { g.angle(k === 'e' ? V[0] : V[1], k === 'e' ? V[1] : V[0], V[2], { right: true, r: 20, color: C.gold });
      (k === 'e' ? ['c', '5', 'b'] : ['3', 'b', 'c']).forEach((n, i) => g.side(V[i], V[(i + 1) % 3], n, { from: k === 'h' && i === 1 ? [9, 0] : V[(i + 2) % 3], color: C.gold, bold: true, size: 1.15 })); }
  }
  // F, F' の文字は、P と反対の側（x 軸の上か下）
  const dn = last < 1 && P[1] < -1e-9 ? -1 : 1, fl = (x, t, color, o = 0) => { g.pt(x, 0, { r: 7, color }); tag([x, 0], t, o, dn * 1.05, { color, bold: true }); };
  if (k === 'p' && flat) fl(0, 'F=H', PF, -1.4);
  else if (k === 'p') { fl(f, 'F', PF); g.pt(...r.G, { r: 5, color: PG }); tag(r.G, 'H', f < 0 ? .85 : -.85, 0, { color: PG, bold: true }); }
  else if (zero(f)) fl(0, "F=F'", C.ink, 1.5);
  else { fl(f, 'F', PF); fl(-f, "F'", PG); }
  const vx = !deg && st === 1 && (k === 'e' || k === 'h'); // 段階1：端の点の x 座標
  if (vx) { const a = Math.sign(P[0]) * M.A[k]; g.seg([0, 0], [a, 0], { color: C.main, w: 3 }).pt(0, 0, { r: 4, color: C.main }); tag([0, 0], 'O', -.8, dn * 1.05, {}); tag([a, 0], a < 0 ? `-${-a}` : `${a}`, k === 'h' ? 0 : .55, 1.1, { color: C.main, bold: true }); }
  if (W && k !== 'p' && !last && !flat) { // 頂点の文字は曲線から離れた側。P が近いときは書かない
    const q = k === 'e' ? 1 : -1, a = M.A[k];
    for (const z of [1, -1]) if (clear([z * a, 0])) { g.pt(z * a, 0, { r: 4, color: C.main }); tag([z * a, 0], z > 0 ? `${a}` : `-${a}`, z * q * (z > 0 ? .7 : .95), -q * dn * .75, { color: C.main }); }
    if (k === 'e' && f) for (const z of [1, -1]) if (clear([0, z * b])) { g.pt(0, z * b, { r: 4, color: C.main }); tag([0, z * b], z > 0 ? 'b' : '-b', z > 0 ? -.7 : -.95, -z * .8, { color: C.main }); }
  }
  if (last === 1) return;
  const u = away(k, f, P), th = top > .5; g.pt(...P, { r: 10, color: C.accent }); tag(P, 'P', vx ? .3 : th ? 1 : 1.15 * u[0], vx ? -1.15 : th ? -.7 : -1.15 * u[1], { color: C.accent, bold: true });
}
/** 0.25 の倍数 q の平方根 */
const root = q => { const n = Math.round(4 * q), t = MA.sqrtTex(n); if (n % 4 === 0) return MA.sqrtTex(n / 4); return `\\frac{${t}}{2}`; };
const sq = v => Number.isInteger(MA.round(v, 6)) ? num(v) : `(${num(v)})`;
/** 軌跡の方程式 */
const locus = s => { const k = s.k, f = c(s), B = M.b2(k, f);
  if (k === 'p') return zero(f) ? '$y=0$' : `$y^2=${num(4 * f) === '1' ? '' : num(4 * f)}x$`;
  if (k === 'e') return zero(f) ? '$x^2+y^2=25$' : zero(B) ? '$y=0\\quad(-5\\leqq x\\leqq 5)$' : `$\\dfrac{x^2}{25}+\\dfrac{y^2}{${num(B)}}=1$`;
  return zero(B) ? '$y=0\\quad(x\\leqq -3,\\ 3\\leqq x)$' : `$\\dfrac{x^2}{9}-\\dfrac{y^2}{${num(B)}}=1$`; };
const F1 = '\\mathrm{PF}', F2 = "\\mathrm{PF'}", OP = '\\mathrm{OP}', FF = "\\mathrm{FF'}";
const STEPS = s => { const all = (n, q, t, e) => [q, ...Array(n - 2).fill(t), e], sg = I({ ...s, st: 0 }).P[0] < 0;
  if (s.k === 'p') { const q = `$${F1}=\\mathrm{PH}$ を保って動く点 $\\mathrm P$ は、どんな図形をえがくか。`;
    return zero(s.p) ? all(4, q, '$p=0$ のとき、$\\mathrm F$ は $\\ell$ の上にある。', '$x^2+y^2=x^2$ から $y=0$。軌跡は $x$ 軸（$\\mathrm F$ を通り $\\ell$ に垂直な直線）。') : [q,
      `$\\mathrm P(x,\\ y)$ とする。直角三角形 $\\mathrm{PQF}$ で $${F1}^2=(x-p)^2+y^2$。$\\mathrm{PH}$ は横の距離で $|x+p|$`,
      `$${F1}=\\mathrm{PH}$ の両辺を2乗する。$(x-p)^2+y^2=(x+p)^2$`,
      '展開すると $x^2$ と $p^2$ が消えて $y^2=4px$。これが放物線。']; }
  const tri = `$\\mathrm P(x,\\ y)$ から $x$ 軸に垂線 $\\mathrm{PQ}$ を下ろす。三平方の定理で $${F2}^2=(x+c)^2+y^2$、$${F1}^2=(x-c)^2+y^2$`;
  if (s.k === 'e') { const q = `$${F1}+${F2}=10$ を保って動く点 $\\mathrm P$ は、どんな図形をえがくか。`;
    if (zero(s.ce)) return all(6, q, `$c=0$ のとき、$\\mathrm F$ と $\\mathrm{F'}$ は原点に重なる。$${F1}=${F2}=5$ なので $${OP}=5$`, '原点からの距離がいつも $5$。軌跡は円 $x^2+y^2=25$');
    if (s.ce === 5) return all(6, q, `$c=5$ のとき $${FF}=10$。$${F1}+${F2}\\geqq ${FF}$ で、等しくなるのは $\\mathrm P$ が線分 $${FF}$ の上にあるとき。`, `軌跡は線分 $${FF}$。楕円がつぶれた形。`);
    return [q, `$\\mathrm P$ が $x$ 軸の上にきたとき。$${F1}+${F2}=(${OP}-c)+(${OP}+c)=2\\,${OP}=10$ だから $${OP}=5$`,
      `$\\mathrm P$ が $y$ 軸の上にきたとき。$${F1}=${F2}=5$。直角三角形 $\\mathrm{OFP}$ で $b^2=5^2-c^2$（$b=${OP}$）`, tri,
      `引くと $${F2}^2-${F1}^2=4cx$。和が $10$ だから、差は $${F2}-${F1}=\\dfrac{4cx}{10}$。よって $${F1}=5-\\dfrac c5x$`,
      `これを $${F1}^2=(x-c)^2+y^2$ に代入して整理すると $\\dfrac{x^2}{25}+\\dfrac{y^2}{25-c^2}=1$。$25-c^2$ は上端の $b^2$ と同じ。`]; }
  const q = `$${F1}$ と $${F2}$ の差 $6$ を保って動く点 $\\mathrm P$ は、どんな図形をえがくか。`;
  if (s.ch === 3) return all(6, q, `$c=3$ のとき $${FF}=6$。差が $${FF}$ に等しいのは、$\\mathrm P$ が $x$ 軸の上で、線分 $${FF}$ の外側（端もふくむ）にあるとき。`, '軌跡は $x$ 軸上の2つの半直線。双曲線がつぶれた形。');
  return [q, `$\\mathrm P$ が $x$ 軸の上にきたとき。差は $(c+${OP})-(c-${OP})=2\\,${OP}=6$ だから $${OP}=3$`, tri,
    sg ? `引くと $${F1}^2-${F2}^2=-4cx$。差が $6$ だから、和は $${F1}+${F2}=\\dfrac{-4cx}{6}$。よって $${F1}=3-\\dfrac c3x$` : `引くと $${F2}^2-${F1}^2=4cx$。差が $6$ だから、和は $${F2}+${F1}=\\dfrac{4cx}{6}$。よって $${F1}=\\dfrac c3x-3$`,
    `これを $${F1}^2=(x-c)^2+y^2$ に代入して整理すると $\\dfrac{x^2}{9}-\\dfrac{y^2}{c^2-9}=1$。左の枝でも同じ式になる。`,
    '$b^2=c^2-9$ とすると $3,\\ b,\\ c$ は直角三角形。$y^2=\\dfrac{b^2}{9}(x^2-9)$ は、$x$ が大きいと $y=\\pm\\dfrac b3x$ に近づく。'];
};
MA.define({
  id: 'mC-conics', subject: 'C', unit: '式と曲線',
  title: '楕円・双曲線・放物線と焦点',
  lead: '距離の条件から、直角三角形と三平方の定理だけで、楕円・双曲線・放物線の方程式を出す。',
  problem: s => s.k === 'p' ? '$p$ は定数とする。点 $\\mathrm{F}(p,\\ 0)$ と直線 $\\ell:x=-p$ から等しい距離にある点 $\\mathrm{P}$ の軌跡を求めよ。'
    : `$${s.k === 'e' ? '0\\leqq c\\leqq 5' : 'c\\geqq 3'}$ とする。点 $\\mathrm{F}(c,\\ 0)$、$\\mathrm{F'}(-c,\\ 0)$ からの距離の${s.k === 'e' ? '和が $10$' : '差が $6$'} である点 $\\mathrm{P}$ の軌跡を求めよ。`,
  vary: s => `点 $\\mathrm{P}$、${{ e: '$c$（$\\mathrm{F}$ の $x$ 座標）を $0$ から $5$ まで', h: '$c$（$\\mathrm{F}$ の $x$ 座標）を $3$ から $6$ まで', p: '$p$（$\\mathrm{F}$ の $x$ 座標）を $-3$ から $3$ まで' }[s.k]}`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '条件', init: 'e', options: [['e', '和が一定'], ['h', '差が一定'], ['p', '点と直線']], onset: v => ({ st: 0, t: { e: 19, h: 35, p: 66 }[v] }) },
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS },
    { key: 't', label: '点 $\\mathrm P$', name: '点Pの位置', min: 0, max: 100, step: 1, init: 19, show: (v, s) => { const P = M.info(s.k, c(s), v).P; return `(${num(P[0], 1)},\\ ${num(P[1], 1)})`; }, when: s => flatOf(s) || !(s.k === 'e' ? s.st > 0 && s.st < 3 : s.k === 'h' ? s.st > 0 && s.st < 2 || s.st > 4 : false) },
    { key: 'ce', label: '$c$', name: 'c', min: 0, max: 5, step: .5, init: 4, marks: [0, 3, 4, 5], when: s => s.k === 'e' },
    { key: 'ch', label: '$c$', name: 'c', min: 3, max: 6, step: .5, init: 5, marks: [3, 4, 5, 6], when: s => s.k === 'h' },
    { key: 'p', label: '$p$', name: 'p', min: -3, max: 3, step: .5, init: 2, marks: [-3, 0, 3], when: s => s.k === 'p' }
  ],
  thumb: { k: 'e', st: 5, t: 17, ce: 4 },
  plots: [{ ratio: .8, view, draw, handles: s => { const r = I(s), f = c(s), move = !(s.k === 'h' && s.st > 4) && (flatOf(s) || s.st === 0 || s.st >= triAt(s)); return [
    { x: f, y: 0, name: '焦点F', move: (x, y, s) => ({ [{ e: 'ce', h: 'ch', p: 'p' }[s.k]]: x }) },
    ...(move ? [{ x: r.P[0], y: r.P[1], name: '点P', move: (x, y, s) => ({ t: M.nearest(s.k, c(s), x, y) }) }] : [])]; } }],
  table: s => { const r = I(s), v = x => { const z = MA.round(x, 6); return Number.isInteger(z) ? num(z) : MA.round(x, 2).toFixed(2); }, T = x => `$${v(x)}$`, e = s.k === 'e';
    if (!flatOf(s) && s.k !== 'p' && s.st === curveAt(s)) return { title: '整理のしかた', rows: (e ? ['\\left(5-\\dfrac c5x\\right)^2=(x-c)^2+y^2', '25+\\dfrac{c^2}{25}x^2=x^2+c^2+y^2', '\\dfrac{25-c^2}{25}x^2+y^2=25-c^2'] : ['\\left(\\dfrac c3x-3\\right)^2=(x-c)^2+y^2', '\\dfrac{c^2}{9}x^2+9=x^2+c^2+y^2', '\\dfrac{c^2-9}{9}x^2-y^2=c^2-9']).map(x => [`$${x}$`]) };
    if (s.st > 0) return null;
    if (s.k === 'p') return { head: [`$${F1}$`, ''], rows: [[T(r.d1), { calc: 'ph', label: '$\\mathrm{PH}$', value: T(r.d2) }]] };
    return { head: [`$${F1}$`, `$${F2}$`, ''], rows: [[T(r.d1), T(e ? 10 - MA.round(r.d1, 2) : r.d2), { calc: 'sum', label: e ? `$${F1}+${F2}$` : `$|${F1}-${F2}|$`, value: T(e ? r.d1 + r.d2 : Math.abs(r.d1 - r.d2)) }]] }; },
  readout: s => { const k = s.k, f = c(s), B = M.b2(k, f); if (s.st < curveAt(s)) return [];
    const o = [[k === 'p' ? `$p=${num(f)}$ のとき` : `$c=${num(f)}$ のとき`, locus(s), C.main]];
    if (k === 'h' && (s.st > 4 || zero(B))) o.push(['漸近線', zero(B) ? 'なし' : `$y=\\pm${Math.round(B * 4) === 36 ? '' : MA.sqrtTex(Math.round(B)) === String(Math.sqrt(B)) ? `\\frac{${Math.sqrt(B)}}{3}` : `\\frac{${root(B)}}{3}`}x$`, C.gray]);
    return o; },
  cases: s => { const f = c(s), k = s.k; if (s.st < endOf(s)) return { groups: [] };
    if (k === 'e') return { groups: [{ title: "$\\mathrm{FF'}=2c$ と $10$ の大小", items: [{ when: '$c=0$', then: '円（2つの焦点が重なる）', on: zero(f) }, { when: '$0<c<5$', then: '楕円', on: f > 0 && f < 5 }, { when: '$c=5$', then: "線分 $\\mathrm{FF'}$", on: f === 5 }] }] };
    if (k === 'h') return { groups: [{ title: "$\\mathrm{FF'}=2c$ と $6$ の大小", items: [{ when: '$c=3$', then: '$x$ 軸上の2つの半直線', on: f === 3 }, { when: '$c>3$', then: '双曲線', on: f > 3 }] }] };
    return { groups: [{ title: '焦点 $\\mathrm F$ の位置', items: [{ when: '$p<0$', then: '左に開く放物線', on: f < 0 && !zero(f) }, { when: '$p=0$', then: '直線（$\\mathrm F$ が準線の上）', on: zero(f) }, { when: '$p>0$', then: '右に開く放物線', on: f > 0 && !zero(f) }] }] }; },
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
