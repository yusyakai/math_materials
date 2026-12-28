(() => {
const { C, num, prog } = MA, M = MA.math['m2-area'];
const P = C.max, N = C.min, sum = s => s.mode === 'sum', lin = s => s.mode === 'line', Q = s => M.cap(s.a, s.al, s.w), N1 = s => Math.ceil((s.st || 0) - 1e-6), BAND = C.sub;
const pt = a => a === 1 ? 'x^2' : a === -1 ? '-x^2' : '\\frac12x^2', fr = v => MA.frac(v, 96);
/** 点 p から向き d（画面での向き）の側に、間を同じだけあけて文字を置く。w は文字の幅（文字の大きさの何倍か） */
const lab = (g, p, d, t, w, gap, o = {}) => { const L = Math.hypot(...d) || 1, n = [d[0] / L, d[1] / L], f = g.fs, k = gap * g.u + Math.abs(n[0]) * w * f / 2 + Math.abs(n[1]) * f * .42;
  g.text(g.ux(g.X(p[0]) + n[0] * k), g.uy(g.Y(p[1]) - n[1] * k), t, { fixed: true, anchor: 'm', bold: true, ...o }); };
/* 上の段：放物線と直線。下の段：間の縦の長さをそのままにして、底を水平にそろえた図。目もりは上下で同じ */
const GAP = 1.1, zone = a => a > 0 ? [-1, 10.4] : [-10.4, 1], base = a => zone(a)[0] - GAP - 4.2;
const XR = [-3.6, 4.4], mix = (p, q, u) => p.map((z, i) => z + (q[i] - z) * u);
const capView = s => { const z = zone(s.a); return { x: XR, y: mix([z[0] - .3, z[1]], [base(s.a) - 1.9, z[1]], prog(s.st, 2, 0, .4)), pad: [8, 10, 4, 10] }; };
const drawCap = (g, s) => {
  const r = Q(s), up = s.a > 0, [z0, z1] = zone(s.a), YB = base(s.a), tick = '#475569', q = up ? 1 : -1, st = s.st, n = N1(s), p1 = prog(st, 1), u = prog(st, 2, .4, 1), v = prog(st, 3), mv = M.move(s.a, s.al, s.w, YB, u, v);
  if (n > 1) g.rect(g.x0 - 1, base(s.a) - 3, g.x1 - g.x0 + 2, z0 - base(s.a) + 3 - GAP * .3, { fill: '#eef2f7', fop: 1, color: 'none' });
  g.arrow([g.x0, 0], [g.x1, 0], { color: tick, w: 1.6 }).arrow([0, z0], [0, z1], { color: tick, w: 1.6 });
  g.text(g.x1, 0, 'x', { fixed: true, anchor: 'r', dy: g.fs * .8, color: tick }).text(0, 0, 'O', { fixed: true, anchor: 'm', dx: -g.fs * .7, dy: q * g.fs * .75, color: tick });
  // もとの部分
  g.area(r.lin, r.par, r.al, r.be, { fill: C.gold, fop: n > 1 ? .34 - .2 * u : .34 });
  if (n > 0) for (let j = 1; j < 8; j++) { const x = r.al + r.w * j / 8, [b, t] = M.move(s.a, s.al, s.w, YB, 0, 0).at(x); g.seg([x, b], [x, b + (t - b) * p1], { color: C.gold, w: 2.6, op: 1 - .6 * u }); }
  const k = Math.sqrt(z1 - z0 - 1.1) / Math.sqrt(Math.abs(s.a)); g.fn(r.par, { from: -k, to: k, w: 4 });
  const cut = [z0, z1].map(y => r.m ? (y - r.n) / r.m : (y > 0 ? 9 : -9)).sort((a, b) => a - b); g.seg([Math.max(g.x0, cut[0]), r.lin(Math.max(g.x0, cut[0]))], [Math.min(g.x1, cut[1]), r.lin(Math.min(g.x1, cut[1]))], { color: C.sub, w: 4 });
  // 下へ移す部分。縦の長さはそのまま
  if (n > 1 && u > 0) {
    const top = [], bot = []; for (let j = 0; j <= 80; j++) { const x = r.al + r.w * j / 80, [b, t] = mv.at(x); top.push([x + mv.dx, t]); bot.push([x + mv.dx, b]); }
    if (n > 2 && s.al) { const o = M.move(s.a, s.al, s.w, YB, 1, 0), P0 = MA.range(0, 80).map(j => { const x = r.al + r.w * j / 80; return [x, o.at(x)[1]]; }); g.poly(P0, { color: C.gold, w: 1.8, dash: true }); }
    if (n > 2) g.seg([0, YB - .5], [0, z0 - GAP * .6], { color: tick, w: 1.6 });
    g.poly([...top, ...bot.reverse()], { fill: '#fff', fop: 1, color: 'none' }).poly([...top, ...bot], { fill: C.gold, fop: .4, color: C.gold, w: 3 });
    for (let j = 1; j < 8; j++) { const x = r.al + r.w * j / 8, [b, t] = mv.at(x); g.seg([x + mv.dx, b], [x + mv.dx, t], { color: C.gold, w: 2.6 }); }
    if (u === 1) g.seg([r.al + mv.dx, YB], [r.be + mv.dx, YB], { color: C.max, w: 7 });
    if (n === 2) for (const x of [r.al, r.be]) g.seg([x, r.par(x)], [x, r.par(x) + (YB - r.par(x)) * u], { color: C.gray, w: 1.8, dash: true });
  }
  const nv = [-r.m * g.ky * q, g.kx * q]; // 直線に垂直で、囲まれた部分と反対の向き
  for (const [x, t] of [[r.al, 'P'], [r.be, 'Q']]) { g.pt(x, r.par(x), { r: 8, color: C.max }); lab(g, [x, r.par(x)], nv, t, .72, 11, { color: C.max }); }
  const L = r.al <= -2.5 ? 1 : -1, px = L * (s.a === .5 ? 3 : 2.5); lab(g, [px, r.par(px)], s.a === .5 ? [-L * .7, 1] : [L, -.25 * q], ({ 1: 'y=x^{2}', 0.5: 'y=\\frac{1}{2}x^{2}', '-1': 'y=-x^{2}' })[s.a], s.a === 1 ? 2.3 : 2.9, s.a === .5 ? 13 : 9, { color: C.main });
  if (st !== n) return;
  const half = s.a === .5, b = (x, t, dx, o) => g.text(x, YB, t, { fixed: true, anchor: 'm', dx: dx * g.fs, dy: g.fs * 1.05, color: C.max, bold: true, ...o });
  if (n === 1 || n === 2) g.text(.2, up ? z1 - .8 : z0 + .5, `縦の長さ ${half ? '\\frac{1}{2}' : ''}(x-α)(β-x)`, { fixed: true, anchor: 'l', color: C.gold, bold: true, size: .88 });
  if (n === 2) { b(r.al, 'α', -.45); b(r.be, 'β', .45); b((r.al + r.be) / 2, 'β-α', 0); }
  if (n > 2) { b(0, '0', -.6); b(r.w, 'β-α', 0); }
  if (n > 3) g.text(XR[0] + .15, YB + 1.3, `S=\\frac{1}{${half ? 12 : 6}}(β-α)^{3}`, { fixed: true, anchor: 'l', color: C.ink, bold: true, size: 1.1 });
};
/* 段階の説明 */
const STEPS = s => {
  if (sum(s)) { const { x } = s, v = M.strip(x, M.width(0)).v, k = M.sign(x); return [
    '$S(x)$ は、$0$ から $x$ までの面積（$t$ 軸より下は引く）。下の図は、その値を記録したグラフ。',
    `$x$ から $h$ だけ進めると、$S(x)$ は<b style="color:#7c3aed">紫の帯</b>の面積の分だけ${v > 0 ? '増える' : '減る'}。`,
    k ? `$h$ が小さければ、帯は横 $h$、縦 $f(x)$ の長方形とほぼ同じ${k < 0 ? '（下なので負）' : ''}。$S(x+h)-S(x)\\fallingdotseq f(x)\\,h$` : '$f(x)=0$ なので、帯の縦の長さはほぼ $0$。$S(x+h)-S(x)\\fallingdotseq f(x)\\,h=0$',
    '両辺を $h$ で割る。左辺は $S$ の平均変化率（下の図の直線の傾き）で、$f(x)$ とほぼ等しい。',
    '帯の縦は $f(x)$ から $f(x+h)$ まで。$h$ を $0$ に近づけると $f(x)$ にそろい、$S\'(x)=f(x)$',
    '$f(x)>0$ の所で $S(x)$ は増え、$f(x)<0$ の所で減る。$x=1$ で極大、$x=3$ で極小。']; }
  const h = s.a === .5 ? '\\dfrac12' : '', d = s.a > 0 ? '（直線）$-$（放物線）' : '（放物線）$-$（直線）', d2 = s.a === .5 ? [4, 6, 12] : [2, 3, 6];
  return [`面積は、縦の長さ ${d} を $\\alpha$ から $\\beta$ まで積分したもの。`,
    `縦の長さは $x$ の2次式で、$x=\\alpha,\\ \\beta$ のとき $0$。だから $${h}(x-\\alpha)(\\beta-x)$ と因数分解できる。`,
    '縦の長さを変えずに下へ動かして、底をそろえる。面積は変わらない。',
    '左の端を $0$ にずらす。形も面積も同じ。残った文字は、底の幅 $\\beta-\\alpha$ だけ。',
    `幅を $w$ とおくと $\\displaystyle\\int_0^w ${h}x(w-x)\\,dx=\\dfrac{w^3}{${d2[0]}}-\\dfrac{w^3}{${d2[1]}}=\\dfrac{w^3}{${d2[2]}}$。$w=\\beta-\\alpha$ に戻す。`];
};
const drawTop = (g, s) => {
  const { x, st } = s, n = N1(s), v = M.f(x), on = v > 1e-9, p1 = prog(st, 1), h = M.width(prog(st, 4)), show = n >= 1 && n < 5;
  g.axes({ x: 't', y: '', yticks: false, xticks: [[1, '1'], [3, '3']].filter(([z]) => (z < x - .3 || z > x + (show ? h + .25 : .3)) || (n === 5 && Math.abs(z - x) > .3)) });
  const ps = n === 5 ? M.parts(0, Math.max(x, 4 * prog(st, 5))) : M.parts(0, x);
  ps.forEach(p => g.area(M.f, null, p.from, p.to, { fill: p.pos ? P : N, fop: .36 }));
  if (n === 5) M.parts(0, 4).forEach(p => g.seg([p.from, 0], [p.to, 0], { color: p.pos ? P : N, w: 5, op: prog(st, 5) }));
  if (show) g.area(M.f, null, x, x + h * p1, { fill: BAND, fop: .62 });
  g.fn(M.f, { w: 4 });
  if (n !== 5) g.seg([0, 0], [x, 0], { color: C.gold, w: 5 });
  if (show && n >= 2) g.rect(x, 0, h, v, { color: C.accent, w: 2.6, dash: true, op: prog(st, 2) });
  if (n >= 2 && M.sign(x)) g.seg([x, 0], [x, v], { color: C.accent, w: 6, op: prog(st, 2) });
  g.pt(0, 0, { color: C.gold, r: 6 }).pt(x, 0, { color: C.gold, r: 6 });
  const low = [0, on ? -1 : 1]; if (x > .25) show ? g.text(x, 0, 'x', { fixed: true, anchor: 'r', dx: -4 * g.u, dy: -low[1] * g.fs * .85, color: C.gold, bold: true }) : lab(g, [x, 0], low, 'x', .5, on ? 9 : 10, { color: C.gold });
  if (show && p1 === 1 && h * g.kx > g.fs * .6) g.text(x + h / 2, 0, 'h', { fixed: true, anchor: 'm', dy: -low[1] * g.fs * .85, color: BAND, bold: true });
  if (n >= 2) { g.pt(x, v, { color: C.accent, r: 7 }); if (Math.abs(v) > 1.5) x > .75 ? g.text(x, v / 2, 'f(x)', { fixed: true, anchor: 'r', dx: -8 * g.u, color: C.accent, bold: true }) : lab(g, [x, v], [1, .35], 'f(x)', 1.7, 11, { color: C.accent }); }
  if (n < 2 || n === 5) ps.forEach(p => { const h = p.pos; if (p.to - p.from < (h ? .55 : .95)) return; const mid = h ? (p.from < 1 ? p.from + .3 * (p.to - p.from) : p.to - .27 * (p.to - p.from)) : (p.from + p.to) / 2; if (n === 5 && mid - x < .3 && x - mid < .65) return; g.text(mid, M.f(mid) * (h ? .42 : .55), h ? '＋' : '−', { color: h ? P : N, bold: true, size: 1.4, fixed: true, anchor: 'm' }); });
};
const drawS = (g, s) => {
  const { x, st } = s, n = N1(s), S = t => M.S(0, t), v = S(x), k = M.f(x), p1 = prog(st, 1), h = M.width(prog(st, 4)), show = n >= 1 && n < 5, w = S(x + h * p1), INK = '#475569';
  g.axes({ y: '', yticks: false, xticks: [[1, '1'], [3, '3']].filter(([z]) => !show || z < x - .15 || z > x + h + .15) });
  if (n === 5) M.parts(0, Math.max(x, 4 * prog(st, 5))).forEach(p => g.fn(S, { from: p.from, to: p.to, color: p.pos ? P : N, w: 5 })); else g.fn(S, { from: 0, to: x, color: INK, w: 5 });
  g.seg([x, 0], [x, v], { color: C.gray, w: 2, dash: true });
  if (show) { g.fn(S, { from: x, to: x + h * p1, color: BAND, w: 5 });
    if (n < 4 || h > .1) g.seg([x, v], [x + h * p1, v], { color: C.gray, w: 2.4 }).seg([x + h * p1, v], [x + h * p1, w], { color: BAND, w: 7 }); }
  const line = (m, o) => { const d = Math.min(.75, 2.2 / Math.max(1, Math.abs(m))); g.seg([x - d, v - m * d], [x + h * (n < 4 ? 1 : 0) + d, v + m * (d + h * (n < 4 ? 1 : 0))], { color: C.accent, w: 3, ...o }); };
  if (n === 3) line((S(x + h) - v) / h, { op: prog(st, 3) }); else if (n >= 4) line(M.strip(x, h).v / h * (1 - prog(st, 4)) + k * prog(st, 4));
  if (n === 5 && st === n) { g.pt(1, 4, { color: P, r: 7 }).pt(3, 0, { color: N, r: 7 }); g.text(1, 4, '極大', { fixed: true, anchor: 'm', dy: -g.fs * 1.1, color: P, bold: true }).text(3, 0, '極小', { fixed: true, anchor: 'm', dy: -g.fs * 1.1, color: N, bold: true }); }
  g.pt(0, 0, { color: C.gold, r: 6 }).pt(x, v, { color: C.accent, r: 8 }); if (show && n < 4) g.pt(x + h * p1, w, { color: BAND, r: 6 });
  if (n < 1) { if (k > 1e-9) { const y = v * g.ky - .45 * g.fs; g.text(x, 0, 'S(x)', { fixed: true, anchor: 'l', dx: 11 * g.u, dy: Math.abs(y) < g.fs * .75 ? g.fs * .85 : -y, bold: true }); } // 軸に重なるときは軸の下へ
    else lab(g, [x, v], [-k * g.ky / g.kx, 1], 'S(x)', 2, 11, { color: C.ink }); }
  const say = [, 'S(x+h)-S(x) = 帯の面積', 'S(x+h)-S(x) ≒ f(x) h', '\\frac{S(x+h)-S(x)}{h} ≒ f(x)', "傾き S'(x)=f(x)", "傾き S'(x)=f(x)"][n]; // 図の上のあいた所に、いま見ている関係を1つだけ
  if (say && st === n) g.text(2.1, n === 3 ? 5.75 : 5.95, say, { fixed: true, anchor: 'm', color: n < 3 ? BAND : C.accent, bold: true });
};
MA.define({
  id: 'm2-area', subject: '2', unit: '微分法と積分法',
  title: '定積分と面積',
  lead: '細い帯を長方形とみると $S\'(x)=f(x)$ が分かる。放物線と直線の間の面積は、底をそろえると幅だけで決まる。',
  problem: s => sum(s) ? '$f(x)=3(x-1)(x-3)$ とする。${0\\leqq x\\leqq4}$ のとき、関数 $S(x)=\\displaystyle\\int_0^x f(t)\\,dt$ の増減を調べ、極値を求めよ。' : `放物線 $y=${pt(s.a)}$ 上の2点 $\\mathrm{P},\\ \\mathrm{Q}$ の $x$ 座標を $\\alpha,\\ \\beta\\ (\\alpha<\\beta)$ とする。放物線と直線 $\\mathrm{PQ}$ で囲まれた部分の面積を $\\alpha,\\ \\beta$ で表せ。`,
  vary: s => sum(s) ? '$x$（塗る範囲の右端）を $0$ から $4$ まで' : '$\\alpha$（$\\mathrm{P}$ の $x$ 座標）と、幅 $\\beta-\\alpha$（$\\mathrm{P}$ から $\\mathrm{Q}$ までの横の長さ）',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '内容', init: 'sum', options: [['sum', '定積分と増減'], ['line', '囲まれた面積']], onset: () => ({ st: 0 }) },
    { key: 'x', label: '$x$', name: 'x', min: 0, max: 4, step: .1, init: .4, marks: [0, 1, 2, 3, 4], when: sum },
    { key: 'al', label: '$\\alpha$', name: 'α', min: -3, max: 2, step: .5, init: -1, marks: [-3, -2, -1, 0, 1, 2], when: lin },
    { key: 'w', label: '幅 $\\beta-\\alpha$', name: '幅', min: 1, max: 4, step: .5, init: 3, marks: [1, 2, 3, 4], when: lin },
    { key: 'a', type: 'choice', label: '放物線', init: 1, options: [[1, '$y=x^2$'], [.5, '$y=\\frac12x^2$'], [-1, '$y=-x^2$']], when: lin },
    { key: 'st', type: 'step', init: 0, ms: 1600, steps: STEPS }
  ],
  normalize: s => ({ al: Math.min(s.al, 3 - s.w), x: s.mode === 'sum' && N1(s) > 0 && N1(s) < 5 ? Math.min(s.x, 3.7) : s.x }), // β は 3 まで。帯を見せる段階では x+h が 4 をこえないように
  layout: 'col',
  plots: [
    { ratio: .5, when: sum, title: '$y=f(t)$ と $t$ 軸の間を、$0$ から $x$ まで塗る', view: { x: [-.55, 4.6], y: [-5.4, 10.4] }, draw: drawTop },
    { ratio: .5, when: sum, title: '塗った分の合計 $y=S(x)$', view: { x: [-.55, 4.6], y: [-1.5, 6.6] }, draw: drawS },
    { ratio: 1, when: lin, view: capView, draw: drawCap,
      handles: s => { const r = Q(s); return [{ x: r.al, y: r.par(r.al), name: '点Pを動かす', move: x => ({ al: x }) }, { x: r.be, y: r.par(r.be), name: '点Qを動かす', move: (x, y, s) => ({ w: x - s.al }) }]; } }
  ],
  // 足す・引くの結果の差（定積分と面積）、2つの計算の結果がそろうこと（積分と幅の公式）を見る
  table: (s, on) => {
    if (sum(s)) { const T = v => MA.num(v, 3), [u, d] = [1, 0].map(q => M.parts(0, s.x).filter(p => p.pos == q).reduce((t, p) => t + Math.abs(p.v), 0)), a = `\\textcolor{${P}}{${T(u)}}`, b = `\\textcolor{${N}}{${T(d)}}`;
      return { rows: [['定積分 $S(x)$', { calc: 'S', label: `$${a}-${b}$`, value: `$${T(M.S(0, s.x))}$` }], ['塗った面積の和', { calc: 'A', label: `$${a}+${b}$`, value: `$${T(M.area(0, s.x))}$` }]] }; }
    const r = Q(s), q = s.a > 0 ? 1 : -1;
    return { rows: [['定積分', { calc: 'I', label: `$\\displaystyle\\int_{${num(r.al)}}^{${num(r.be)}}(${MA.poly([-Math.abs(s.a), q * r.m, q * r.n], 'x', fr)})\\,dx$`, value: `$${fr(r.S)}$` }], ...(s.st >= 4 ? [['幅で計算', { calc: 'F', label: `$\\dfrac{1}{${s.a === .5 ? 12 : 6}}(\\beta-\\alpha)^3$`, value: `$${fr(r.S)}$` }]] : [])],
      note: on('I') && on('F') ? '幅 $\\beta-\\alpha$ が同じなら、面積は変わらない。' : '' };
  },
  cases: s => sum(s) && N1(s) === 5 ? [1, 0, -1].map((q, i) => ({ when: ['$f(x)>0$', '$f(x)=0$', '$f(x)<0$'][i], then: ['$S(x)$ は増えている', s.x === 1 ? '極大値 $S(1)=4$' : s.x === 3 ? '極小値 $S(3)=0$' : '$S(x)$ の接線が水平', '$S(x)$ は減っている'][i], on: M.sign(s.x) === q })) : { groups: [] },
  points: [
    "$S'(x)=f(x)$：$f(x)>0$ なら $S(x)$ は増加、$f(x)<0$ なら減少。",
    '面積は、$x$ 軸との交点で<b>区切り</b>、軸より下の部分の符号を変えて加える。',
    '2つのグラフの間の面積は、（上の式）$-$（下の式）を積分する。',
    '放物線（$x^2$ の係数 $a$）と直線の間の面積：$S=\\dfrac{|a|}{6}(\\beta-\\alpha)^3$'
  ],
  exercises: [
    { level: '基本', q: '$f(x)=x^2-2x$ について、(1) $\\displaystyle\\int_0^3 f(x)\\,dx$ を求めよ。(2) $0\\leqq x\\leqq3$ で、曲線 $y=f(x)$ と $x$ 軸、直線 $x=3$ で囲まれた2つの部分の面積の和を求めよ。', hint: '$f(x)=x(x-2)$ の符号は $x=2$ で変わる。',
      a: '(1) $\\Bigl[\\dfrac{x^3}{3}-x^2\\Bigr]_0^3=9-9=0$<br>(2) $0\\leqq x\\leqq2$ では $f(x)\\leqq0$ なので $-\\displaystyle\\int_0^2 f(x)\\,dx=\\dfrac43$、$2\\leqq x\\leqq3$ では $\\displaystyle\\int_2^3 f(x)\\,dx=\\dfrac43$。和は $\\dfrac83$。' },
    { level: '基本', q: '放物線 $y=2x^2-3x$ と直線 $y=x+6$ で囲まれた部分の面積を求めよ。', hint: '交点の $x$ 座標を求め、$x^2$ の係数に注意して幅の公式を使う。',
      a: '$2x^2-3x=x+6$ から $2(x+1)(x-3)=0$、$x=-1,\\ 3$。直線が上にあるので<br>$S=\\displaystyle\\int_{-1}^{3}\\{-2(x+1)(x-3)\\}\\,dx=\\dfrac26\\{3-(-1)\\}^3=\\dfrac{64}{3}$' },
    { level: '標準', q: '$x\\geqq0$ で $S(x)=\\displaystyle\\int_0^x(t^2-4)\\,dt$ とする。(1) $S(x)$ が最小となる $x$ と最小値を求めよ。(2) $S(x)=0$ となる正の $x$ を求めよ。', hint: '$S\'(x)=x^2-4$。(2)は、負の部分と正の部分が打ち消し合う所。',
      a: '(1) $S\'(x)=(x+2)(x-2)$ なので、$0<x<2$ で減り $x>2$ で増える。$x=2$ のとき最小値 $\\dfrac83-8=-\\dfrac{16}{3}$。<br>(2) $\\dfrac{x^3}{3}-4x=\\dfrac{x}{3}(x^2-12)=0$、$x>0$ から $x=2\\sqrt3$。' },
    { level: '標準', q: '$k>0$ とする。放物線 $y=x^2$ と直線 $y=kx$ で囲まれた部分の面積が $36$ のとき、$k$ の値を求めよ。', hint: '交点は $x=0$ と $x=k$。',
      a: '$S=\\displaystyle\\int_0^k(kx-x^2)\\,dx=\\dfrac{k^3}{6}$。$\\dfrac{k^3}{6}=36$ から $k^3=216$、$k=6$。' },
    { level: '発展', q: '点 $(1,\\ 2)$ を通る傾き $m$ の直線と放物線 $y=x^2$ で囲まれた部分の面積が最小になる $m$ の値と、その最小値を求めよ。', hint: '面積が最小になるのは幅 $\\beta-\\alpha$ が最小のとき。$(\\beta-\\alpha)^2$ を $m$ で表す。',
      a: '直線は $y=m(x-1)+2$。交点は $x^2-mx+m-2=0$ の2つの解 $\\alpha,\\ \\beta$ で、<br>$(\\beta-\\alpha)^2=m^2-4(m-2)=(m-2)^2+4$。これは正なので必ず2点で交わり、$m=2$ のとき最小で、幅は $2$。<br>面積の最小値は $\\dfrac{2^3}{6}=\\dfrac43$（$m=2$、直線 $y=2x$）。', show: { mode: 'line', a: 1, al: 0, w: 2, st: 4 } }
  ],
  thumb: { mode: 'sum', x: .4, st: 2 }, thumbPlot: 0
});
})();
