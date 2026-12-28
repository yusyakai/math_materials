(() => {
const { C, num, prog } = MA, M = MA.math['mC-cycloid'], PI = Math.PI, LG = '#e3b341';
const T = s => s.n * M.UNIT, B = s => s.kind === 'on' ? 1 : s.b;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const ang = n => { if (!n) return '0'; const g = gcd(n, 12), p = n / g, q = 12 / g, t = `${p === 1 ? '' : p}\\pi`; return q === 1 ? t : `\\frac{${t}}{${q}}`; };
const co = v => { const t = num(v); return t === '0' ? '0' : t === '1' ? 'a' : t + 'a'; };
const RAD = PI / 180;
/** P の文字の向き（度、上が正）。円の中心から外へ。x 軸の近くでは軸の上に出るように横へ寄せる */
const pdir = s => { const d = Math.round(M.turns(T(s)).rest / RAD), y = M.pos(1, B(s), T(s))[1], a = 270 - d; if (Math.abs(y) > .55 && !(y > 0 && a % 360 > 180 && y < .9)) return a; return d <= 180 ? Math.min(a, 180 - Math.max(0, 1 - d / 90) * 25) : Math.max(a, d > 270 ? (d - 270) / 90 * 25 : 0); };
/* 文字の置き場所を決める道具。線・点・ほかの文字を点の列で覚えておき、候補を順に見て、最初に空いている所に置く。空きがなければ円周と y 軸（soft）にはかかってもよいことにして探し、それでもなければ書かない */
const placer = g => {
  const pts = [], soft = [], dist = (c, w, h, q) => Math.hypot(Math.max(0, Math.abs(q[0] - c[0]) - w / 2), Math.max(0, Math.abs(q[1] - c[1]) - h / 2));
  const o = {
    seg: (p, q, r = 2) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5) || 1; for (let i = 0; i <= n; i++) pts.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, r]); return o; },
    curve: (f, a, b, r = 2, to = pts) => { for (let i = 0; i <= 120; i++) to.push([...f(a + (b - a) * i / 120), r]); return o; }, soft,
    /** cands: [[x, y], ...]（px、好ましい順） */
    put: (t, cands, op = {}) => { const f = g.fs * (op.size || 1), w = [...t].reduce((a, c) => a + (/[A-Z−-]/.test(c) ? .7 : c === ' ' ? .3 : .5), 0) * f, h = f * .8;
      const ok = l => c => l.every(q => dist(c, w, h, q) >= q[2] + 2), free = cands.filter(c => c[0] - w / 2 > 2 && c[0] + w / 2 < g.w - 2 && c[1] - h / 2 > 1 && c[1] + h / 2 < g.h - 1).filter(ok(pts)), c = !op.over && free.find(ok(soft)) || free[0]; if (!c) return o;
      g.text(g.ux(c[0]), g.uy(c[1]), t, { fixed: true, anchor: 'm', bold: true, ...op }); for (let i = -2; i <= 2; i++) for (const j of [-1, 0, 1]) pts.push([c[0] + i * w / 4, c[1] + j * h / 2, 3]); return o; } };
  return o;
};
/** 点のまわりの候補：向き a（度）から近い順に、左右へ少しずつずらす */
const round = (p, a, rs) => rs.flatMap(r => [0, 12, -12, 24, -24, 36, -36, 48, -48, 60, -60, 75, -75, 90, -90].map(d => [p[0] + r * Math.cos((a + d) * RAD), p[1] - r * Math.sin((a + d) * RAD)]));
const mid = f => [.5, .42, .58, .34, .66, .26, .74].map(f), isOn = s => s.kind === 'on';
/** 円周と地面の、同じ長さの区切り。φ まで転がったとき。交互の色で「どことどこが同じか」を示す。まだふれていない所は細く */
const strips = (g, s, phi, w, full) => { const st = s.n > 12 ? 2 : 1, col = i => i % 2 ? LG : C.gold, at = a => [phi - Math.sin(phi - a), 1 - Math.cos(phi - a)];
  for (let i = 0, k = full * 24; k < s.n; k += st, i++) { const a = k * M.UNIT, b = Math.min(s.n, k + st) * M.UNIT, m = Math.max(a, Math.min(b, phi)), arc = (u, v, o) => { if (v - u > 1e-9) g.param(at, { from: u, to: v, n: 24, color: col(i), ...o }); };
    if (m > a) g.seg([a, 0], [m, 0], { color: col(i), w }); arc(a, m, { w }); arc(m, b, { w: w * .55 }); } if (full) g.seg([0, 0], [2 * PI, 0], { color: LG, w: w * .6 }); };
const viewOf = s => { const last = prog(s.st, 5), n = s.n, b = B(s), a = n > 24 ? [T(s) - 2.4, T(s) + 2] : [-1.35, n <= 8 ? 3.5 : n <= 14 ? 5.1 : 7.8], e = [-1.35, n > 24 ? 4 * PI + 1.4 : 7.6], x = a.map((v, i) => v + (e[i] - v) * last); return { x, y: [Math.min(-.6, .55 - b), Math.max(2.3, 1.35 + b)], equal: true, pad: [6, 8, 6, 8] }; };
function draw(g, s) {
  const st = s.st, end = T(s), roll = st > 0 && st < 1 ? prog(st, 1) : 1, th = end * roll, still = roll === 1, b = B(s), P = M.pos(1, b, th), [dx, dy] = M.off(b, th), H = [th, P[1]], c = [th, 1], nm = isOn(s) ? 'a' : 'b', f = g.fs, k = g.kx, px = p => [g.X(p[0]), g.Y(p[1])], p = i => prog(st, i), last = p(5), tri = p(3) * (1 - last), foot = p(4) * (1 - last), { full, rest } = M.turns(th), O = g.x0 < 0;
  g.hline(0, { color: C.ink, w: 2 }); if (O) g.vline(0, { color: C.ink, w: 2 }).text(0, 0, 'O', { fixed: true, dx: -.9 * f, dy: f });
  if (st < 2 && O && s.n) g.circle([0, 1], 1, { color: C.light, w: 2, dash: true }); // はじめの円
  if (b > 1) g.circle(c, b, { color: C.light, w: 2, dash: true });
  g.circle(c, 1, { color: C.gray, w: 2.5, fill: '#93a4c3', fop: .12 });
  if (st > 0 && s.n) strips(g, s, th, 8, M.turns(end).full);
  if (last > 0) { g.param(t => M.pos(1, b, t), { from: 0, to: Math.max(end, 2 * PI), color: C.main, w: 2, op: .35 * last, n: 500 }); if (s.n) g.param(t => M.pos(1, b, t), { from: 0, to: end, color: C.main, w: 4.5, op: last, n: 500 }); }
  if (b < 1 && b > 0) g.seg(P, [th - Math.sin(th), 1 - Math.cos(th)], { color: C.gray, w: 2, dash: true }); // 弧の端は CP の延長上
  g.seg(c, [th, 0], { color: C.gray, w: 2, dash: true });
  const X = Math.abs(dx) > .02, Y = Math.abs(dy) > .02;
  if (tri > 0) {
    if (X && Y) { g.poly([c, H, P], { color: 'none', fill: C.accent, fop: .16 * tri }); if (Math.min(Math.abs(dx), Math.abs(dy)) * k > 18 * g.u) g.angle(H, c, P, { right: true, r: 20, color: C.gray }); }
    if (X) g.seg(H, P, { color: C.max, w: 5, op: tri }); if (Y) g.seg(c, H, { color: C.min, w: 5, op: tri });
  }
  if (foot > 0) { // C の座標から引いた残りが x と y。PH を地面に下ろして見せる
    const q = P[1] * (1 - foot); if (X) { g.seg(P, [P[0], 0], { color: C.gray, w: 1.8, dash: true, op: foot }); g.seg([th, q], [P[0], q], { color: C.max, w: 5 }); }
    if (Math.abs(P[1]) > .02) g.seg([th, P[1] * foot], [th, 0], { color: C.main, w: 6, op: foot }); if (O && Math.abs(P[0]) > .02) g.seg([0, 0], [P[0] * foot, 0], { color: C.main, w: 5 }); }
  if (b) g.seg(c, P, { color: C.accent, w: 3 });
  const R = t => .2 + .012 * t, sp = t => [th + R(t) * Math.cos(-PI / 2 - t), 1 + R(t) * Math.sin(-PI / 2 - t)]; if (s.n) g.param(sp, { from: full * 2 * PI, to: th, color: C.accent, w: 2.4, n: 240 });
  g.pt(...c, { color: C.accent, r: 6 }).pt(th, 0, { color: C.gold, r: 7 }).pt(...P, { color: C.main, r: 9 });
  // 文字。三角形の辺の文字は三角形の外側、P は円の外側、θ は弧のすぐ外
  const L = placer(g), [Cx, Cy] = px(c), [Px, Py] = px(P), Hy = g.Y(P[1]), sd = dx > .02 ? -1 : 1, vd = dy > .02 ? -1 : 1, deg = rest / RAD;
  L.seg([0, g.Y(0)], [g.w, g.Y(0)], 3).curve(t => px([th + Math.cos(t), 1 + Math.sin(t)]), 0, 2 * PI, 3, L.soft).seg([Cx, Cy], [Cx, g.Y(0)]).seg([Cx, Cy], [Px, Py]).seg([Cx, Cy], [Cx, Cy], 6 * g.u).seg([Px, Py], [Px, Py], 9 * g.u);
  if (tri > 0) L.seg([Cx, Cy], [Cx, Hy], 3).seg([Cx, Hy], [Px, Py], 3); if (foot > 0) L.seg([Px, Py], [Px, g.Y(0)]);
  if (O) { L.curve(y => [g.X(0), y], 0, g.h, 2, L.soft).seg([g.X(0) - .9 * f, g.Y(0) + f], [g.X(0) - .9 * f, g.Y(0) + f], .45 * f); }
  if (s.n) L.curve(t => px(sp(t)), full * 2 * PI, th);
  const now = { ...s, n: th / M.UNIT }; if (b) L.put('P', round([Px, Py], pdir(now), [1.3 * f, 1.7 * f, 2.1 * f]), { color: C.main, over: true });
  if (s.n) L.put('A', [[g.X(th) + (th < .5 && O ? .5 * f : 0), g.Y(0) + f]], { color: C.gold });
  const len = v => Math.abs(v) * k > 1.5 * f, under = (x0, x1, t, col) => { if (Math.abs(x1 - x0) * k > (t.length * .5 + 1) * f) L.put(t, mid(v => [g.X(x0 + (x1 - x0) * v), g.Y(0) + f]), { color: col }); };
  if (still && tri > .6) {
    if (len(dx)) L.put(`${dx < 0 ? '' : '-'}${nm} sinθ`, [.85, 1.05, 1.3, 1.6].flatMap(o => mid(t => [Cx + (Px - Cx) * t, Hy + vd * o * f])), { color: C.max });
    if (len(dy)) L.put(`${dy < 0 ? '' : '-'}${nm} cosθ`, [2.15, 2.4, 2.7].flatMap(o => mid(t => [Cx + sd * o * f, Cy + (Hy - Cy) * t])), { color: C.min });
  }
  if (still && O && st >= 1.9 && foot < .5) under(0, th, 'aθ', C.gold);
  if (still && foot > .5) { if (O && Math.abs(P[0]) * k > .5 * f) L.put('x', mid(v => [g.X(P[0] * v), g.Y(0) + f]), { color: C.main }); if (P[1] * k > 1.5 * f) L.put('y', mid(t => [Cx + sd * .9 * f, g.Y(P[1] * t)]), { color: C.main }); }
  if (s.n > 1 && deg > 14) L.put('θ', [1, 1.2, 1.5, 1.9, 2.3].flatMap(m => [0, -10, 10, -20, 20].map(e => { const a = (-90 - deg / 2 + e) * RAD, r = R(th) * k + .72 * m * f; return [Cx + r * Math.cos(a), Cy - r * Math.sin(a)]; })), { color: C.accent });
  if (tri > .6 && X && Y && !foot && len(dx) && len(dy)) L.put('H', round([Cx, Hy], sd > 0 ? (vd > 0 ? -35 : 35) : (vd > 0 ? 215 : 145), [1.05 * f, 1.4 * f]), { color: C.gray });
  L.put(b ? 'C' : 'C=P', round([Cx, Cy], sd > 0 ? (dy > .02 ? -35 : 35) : (dy > .02 ? 215 : 145), [1.05 * f, 1.4 * f, 1.8 * f, 2.3 * f]), { color: C.accent });
}
/** 直角三角形 CPH の説明。θ の範囲（右下・真左など）で文が変わる */
const triText = s => { const m = isOn(s) ? 'a' : 'b', { full, rest } = M.turns(T(s)), r = Math.round(rest / M.UNIT), PH = '\\mathrm{PH}', CH = '\\mathrm{CH}', sn = r <= 12 ? '' : '-', cs = r <= 6 || r >= 18 ? '' : '-', both = `$${PH}=${sn}${m}\\sin\\theta,\\ ${CH}=${cs}${m}\\cos\\theta$`;
  if (!B(s)) return '$b=0$ のとき、$\\mathrm P$ は中心 $\\mathrm C$ と同じ点。';
  if (r % 6 === 0) return `$\\mathrm P$ は $\\mathrm C$ の真${['下', '左', '上', '右', '下'][r / 6]}。$\\sin\\theta=${[0, 1, 0, -1, 0][r / 6]},\\ \\cos\\theta=${[1, 0, -1, 0, 1][r / 6]}$ で、横のずれは $${r % 12 ? m : 0}$、縦のずれは $${r % 12 ? 0 : m}$`;
  const head = `$\\mathrm{CP}=${m}$ を斜辺とする直角三角形 $\\mathrm{CPH}$。`;
  if (full) return `${head}2周目は1周分を引いた角で考える。$\\sin,\\ \\cos$ の値は同じで ${both}`;
  if (r < 6) return `${head}$\\mathrm C$ の角が $\\theta$ だから ${both}`;
  const g = r < 12 ? '\\pi-\\theta' : r < 18 ? '\\theta-\\pi' : '2\\pi-\\theta'; return `${head}$\\mathrm C$ の角は $${g}$。$${PH}=${m}\\sin(${g})=${sn}${m}\\sin\\theta$、$${CH}=${m}\\cos(${g})=${cs}${m}\\cos\\theta$`; };
const STEPS = s => { const on = isOn(s), m = on ? 'a' : 'b', arc = on ? '弧 $\\mathrm{AP}$' : '太い弧', z = !s.n;
  return ['$\\mathrm P$ の位置を、円の中心 $\\mathrm C$ の位置と、$\\mathrm C$ から見た $\\mathrm P$ のずれに分けて求める。',
    z ? '$\\theta=0$ では、まだ転がっていない。$\\mathrm A$ は $\\mathrm O$ と同じ点。' : `すべらないので、円周のふれた部分が、同じ長さだけ地面に写る。${arc} と $\\mathrm{OA}$ は同じ長さ。`,
    z ? '$\\mathrm{OA}=0$ で、中心は $\\mathrm C(0,\\ a)$。' : `半径 $a$、中心角 $\\theta$ の弧の長さは $a\\theta$。だから $\\mathrm{OA}=a\\theta$ で、中心は $\\mathrm C(a\\theta,\\ a)$。`,
    triText(s),
    `$\\mathrm P$ は、$\\mathrm C$ から左へ $${m}\\sin\\theta$、下へ $${m}\\cos\\theta$ の所（負なら反対向き）。$\\mathrm C$ の座標 $(a\\theta,\\ a)$ から引く。`,
    on ? '$x=a(\\theta-\\sin\\theta),\\ y=a(1-\\cos\\theta)$。1回転ごとに地面にもどり、そこでとがる。この曲線がサイクロイド。' : `$x=a\\theta-b\\sin\\theta,\\ y=a-b\\cos\\theta$。${s.b < 1 ? '$b<a$ なので、とがらない波になる。' : s.b === 1 ? '$b=a$ なので、地面でとがる（サイクロイド）。' : '$b>a$ なので、下で後ろにもどり、輪ができる。'}`]; };
MA.define({
  id: 'mC-cycloid', subject: 'C', unit: '式と曲線',
  title: 'サイクロイド（媒介変数表示）',
  lead: '転がった長さと弧の長さが同じことから中心の位置を、直角三角形から点 $\\mathrm{P}$ のずれを求めて、媒介変数表示を作る。',
  problem: s => s.kind === 'on' ? '半径 $a$ の円が $x$ 軸上を正の向きに、すべらずに転がる。はじめ原点 $\\mathrm{O}$ にあった円周上の点 $\\mathrm{P}(x,\\ y)$ の座標を、円の回転角 $\\theta$ で表せ。'
    : '半径 $a$ の円が $x$ 軸上を正の向きに、すべらずに転がる。円に固定され、はじめ $(0,\\ a-b)$ にあった点 $\\mathrm{P}(x,\\ y)$ の座標を、円の回転角 $\\theta$ で表せ。ただし $b\\geqq 0$ とする。',
  vary: s => `回転角 $\\theta$ を $0$ から $4\\pi$ まで${s.kind === 'on' ? '' : '、$b=\\mathrm{CP}$ を $0$ から $2a$ まで'}`,
  params: [
    { key: 'kind', type: 'choice', pick: true, label: '点 $\\mathrm{P}$', init: 'on', options: [['on', '円周上'], ['b', '中心から距離 $b$']], onset: () => ({ st: 0 }) },
    { key: 'st', type: 'step', init: 0, ms: 2200, steps: STEPS },
    { key: 'n', label: '回転角 $\\theta$', name: 'θ', min: 0, max: 48, step: 1, init: 4, marks: [[0, '0'], [12, 'π'], [24, '2π'], [36, '3π'], [48, '4π']], show: v => ang(v) },
    { key: 'b', label: '$b$', name: 'b', min: 0, max: 2, step: 0.1, init: 0.5, marks: [[0, '0'], [1, 'a'], [2, '2a']], show: v => co(v), when: s => s.kind === 'b' }
  ],
  plots: [{ ratio: .7, view: viewOf, draw }],
  table: s => { if (s.st < 4) return null; const m = s.kind === 'on' ? 'a' : 'b', on = m === 'a'; return { head: ['', '$\\mathrm{C}$', '$\\overrightarrow{\\mathrm{CP}}$', '$\\mathrm{P}$'], rows: [
    ['$x$', '$a\\theta$', `$-${m}\\sin\\theta$`, { calc: 'x', label: '$x$', ask: 'を求める', value: on ? '$a(\\theta-\\sin\\theta)$' : '$a\\theta-b\\sin\\theta$' }],
    ['$y$', '$a$', `$-${m}\\cos\\theta$`, { calc: 'y', label: '$y$', ask: 'を求める', value: on ? '$a(1-\\cos\\theta)$' : '$a-b\\cos\\theta$' }]] }; },
  points: [
    'すべらないので $\\mathrm{OA}=$ 弧 $\\mathrm{AP}=a\\theta$。中心は $\\mathrm{C}(a\\theta,\\ a)$。',
    '$\\mathrm{P}$ は $\\mathrm{C}$ から<b>左へ $a\\sin\\theta$、下へ $a\\cos\\theta$</b>。',
    'サイクロイド：$x=a(\\theta-\\sin\\theta),\\ y=a(1-\\cos\\theta)$',
    '$\\mathrm{CP}=b$ のとき：$b<a$ なめらかな波、$b=a$ とがる、$b>a$ 輪ができる。'
  ],
  exercises: [
    { level: '基本', q: '半径 $2$ の円が $x$ 軸上をすべらずに転がる。はじめ原点にあった円周上の点を $\\mathrm{P}$ とする。円が $\\dfrac{\\pi}{3}$ だけ回転したとき、中心 $\\mathrm{C}$ と点 $\\mathrm{P}$ の座標を求めよ。', hint: '先に $\\mathrm{C}$ を求め、そこから左と下へのずれを引く。',
      a: '進んだ距離は $2\\cdot\\dfrac{\\pi}{3}$ だから $\\mathrm{C}\\left(\\dfrac{2\\pi}{3},\\ 2\\right)$。<br>ずれは左へ $2\\sin\\dfrac{\\pi}{3}=\\sqrt3$、下へ $2\\cos\\dfrac{\\pi}{3}=1$。<br>よって $\\mathrm{P}\\left(\\dfrac{2\\pi}{3}-\\sqrt3,\\ 1\\right)$。', show: { n: 4, kind: 'on' } },
    { level: '基本', q: 'サイクロイド $x=\\theta-\\sin\\theta,\\ y=1-\\cos\\theta\\ (0\\leqq\\theta\\leqq 2\\pi)$ 上で、$y$ 座標が $\\dfrac32$ である点の座標をすべて求めよ。', hint: 'まず $y$ の式から $\\theta$ を決める。',
      a: '$1-\\cos\\theta=\\dfrac32$ より $\\cos\\theta=-\\dfrac12$、$\\theta=\\dfrac{2\\pi}{3},\\ \\dfrac{4\\pi}{3}$。<br>よって $\\left(\\dfrac{2\\pi}{3}-\\dfrac{\\sqrt3}{2},\\ \\dfrac32\\right),\\ \\left(\\dfrac{4\\pi}{3}+\\dfrac{\\sqrt3}{2},\\ \\dfrac32\\right)$。<br>2点は、アーチの対称軸 $x=\\pi$ について対称である。', show: { n: 16, kind: 'on' } },
    { level: '標準', q: '半径 $30\\,\\mathrm{cm}$ の自転車の車輪に、中心から $20\\,\\mathrm{cm}$ の所に反射板がついている。はじめ反射板は中心の真下にあった。車輪が $\\theta$ だけ回転したときの反射板の位置 $(x,\\ y)$ を $\\theta$ で表せ。また、1回転で進む距離と、反射板の高さの範囲を求めよ。', hint: '進む距離を決めるのは車輪の半径、ずれを決めるのは反射板までの距離。',
      a: '中心は $(30\\theta,\\ 30)$、ずれは左へ $20\\sin\\theta$、下へ $20\\cos\\theta$ だから<br>$x=30\\theta-20\\sin\\theta,\\ y=30-20\\cos\\theta$（単位は cm）。<br>1回転で進む距離は $30\\cdot2\\pi=60\\pi$（cm）。<br>$-1\\leqq\\cos\\theta\\leqq1$ より、高さは $10\\,\\mathrm{cm}$ 以上 $50\\,\\mathrm{cm}$ 以下。' },
    { level: '標準', q: '半径 $a$ の円が原点で $x$ 軸に接している。はじめ円の<b>最高点</b> $(0,\\ 2a)$ にあった点 $\\mathrm{P}$ について、円が $x$ 軸の正の向きにすべらずに $\\theta$ だけ転がったときの座標を求めよ。また、$\\mathrm{P}$ がはじめて $x$ 軸に触れる点の座標を求めよ。', hint: '時計回りに回るので、$\\mathrm{P}$ は真上から右へ動き始める。',
      a: '中心は $(a\\theta,\\ a)$。$\\mathrm{P}$ は中心の右へ $a\\sin\\theta$、上へ $a\\cos\\theta$ だけずれるから<br>$x=a(\\theta+\\sin\\theta),\\ y=a(1+\\cos\\theta)$。<br>$y=0$ となる最初の $\\theta$ は $\\cos\\theta=-1$ より $\\theta=\\pi$。このとき $(\\pi a,\\ 0)$。' },
    { level: '発展', q: '（数学Ⅲ）サイクロイド $x=\\theta-\\sin\\theta,\\ y=1-\\cos\\theta$ の、$\\theta=\\dfrac{\\pi}{3}$ に対応する点における接線の方程式を求めよ。また、この接線は、そのときの円の最高点を通ることを示せ。', hint: '$\\dfrac{dy}{dx}=\\dfrac{\\;\\frac{dy}{d\\theta}\\;}{\\frac{dx}{d\\theta}}$。円の最高点は中心の真上。',
      a: '$\\dfrac{dy}{dx}=\\dfrac{\\sin\\theta}{1-\\cos\\theta}$ に $\\theta=\\dfrac{\\pi}{3}$ を代入して、$\\sin\\theta=\\dfrac{\\sqrt3}{2},\\ 1-\\cos\\theta=\\dfrac12$ から傾きは $\\sqrt3$。<br>接点は $\\left(\\dfrac{\\pi}{3}-\\dfrac{\\sqrt3}{2},\\ \\dfrac12\\right)$ だから<br>$y=\\sqrt3\\left(x-\\dfrac{\\pi}{3}+\\dfrac{\\sqrt3}{2}\\right)+\\dfrac12=\\sqrt3\\left(x-\\dfrac{\\pi}{3}\\right)+2$。<br>円の最高点は $\\left(\\dfrac{\\pi}{3},\\ 2\\right)$ で、$x=\\dfrac{\\pi}{3}$ のとき $y=2$ となるから、接線はこの点を通る。', show: { n: 4, kind: 'on' } }
  ],
  thumb: { n: 32, kind: 'on', st: 5 }, thumbPlot: 0
});
})();
