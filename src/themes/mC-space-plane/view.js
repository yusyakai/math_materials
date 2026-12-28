(() => {
const { C, num, prog } = MA, M = MA.math['mC-space-plane'];
const V = n => `\\overrightarrow{\\mathrm{${n}}}`, OA = V('OA'), OB = V('OB'), OC = V('OC'), OP = V('OP'), OQ = V('OQ');
const R = s => M.solve(s.s, s.t, s.u), cam = s => MA.cam(s.az * Math.PI / 180, M.EL);
const N1 = s => Math.ceil((s.st || 0) - 1e-6);
const KC = [C.main, C.max, C.min], INK = '#334155';
const lin = (a, L = [OA, OB, OC]) => a.reduce((o, v, i) => v === '0' ? o : o + (o && !/^-/.test(v) ? '+' : '') + (v === '1' ? '' : v === '-1' ? '-' : v) + L[i], '');
const inside = (g, [x, y]) => { const X = g.X(x), Y = g.Y(y), e = 10 * g.u; return X > Math.min(g.X(g.x0), g.X(g.x1)) + e && X < Math.max(g.X(g.x0), g.X(g.x1)) - e && Y > Math.min(g.Y(g.y0), g.Y(g.y1)) + e && Y < Math.max(g.Y(g.y0), g.Y(g.y1)) - e; };
const steps = s => [M.O, M.at(s.s, 0, 0), M.at(s.s, s.t, 0), M.at(s.s, s.t, s.u)];
const solidView = s => { const p = cam(s), q = M.BOX.map(p), x = q.map(v => v[0]), y = q.map(v => v[1]); return { x: [Math.min(...x) - .2, Math.max(...x) + .2], y: [Math.min(...y) - .2, Math.max(...y) + .2], equal: true, pad: [10, 10, 10, 10] }; };
/** 点の名前を置く道具。線（segs）とほかの名前をよけて、向き（度）の候補を書いた順に見る。どれも空かなければ、いちばんましな向き */
const namer = g => {
  const pts = [], boxes = [], z = g.fs / 18;
  return { seg: (p, q) => { const a = [g.X(p[0]), g.Y(p[1])], b = [g.X(q[0]), g.Y(q[1])], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4) || 1; for (let i = 0; i <= n; i++) pts.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); },
    put: (p, t, degs, r, o) => { const f = g.fs * (o.size || 1), w = f * .42 + 1, h = f * .42 + 1; let best;
      degs.forEach((d, i) => { const x = g.X(p[0]) + r * z * Math.cos(d * Math.PI / 180), y = g.Y(p[1]) - r * z * Math.sin(d * Math.PI / 180), c = i + 4 * pts.filter(q => Math.abs(q[0] - x) < w && Math.abs(q[1] - y) < h).length + 60 * boxes.filter(b => Math.abs(b[0] - x) < w + b[2] && Math.abs(b[1] - y) < h + b[2]).length; if (!best || c < best.c) best = { c, x, y }; });
      boxes.push([best.x, best.y, w]); g.text(g.ux(best.x), g.uy(best.y), t, { fixed: true, bold: true, ...o }); },
    dot: p => boxes.push([g.X(p[0]), g.Y(p[1]), 6 * z]) }; };
const NAMES = [['O', M.O], ['A', M.A], ['B', M.B], ['C', M.C]], AROUND = [90, 40, 140, 0, 180, -40, -140, -90];
const drawSolid = (g, s) => {
  const r = R(s), p = cam(s), f = v => p(v).slice(0, 2), w = p(M.n)[2], on = r.pos === 1, L = namer(g), n = N1(s), q5 = s.q && n >= 5, now = i => n > 1 && n < 5 && i !== n - 2 ? .3 : 1; // w>0：O のない側から見ている
  const back = [], front = [], put = (a, b, o) => { L.seg(f(a), f(b)); for (const [x, y, d] of M.split(a, b)) (d * w < -1e-9 ? back : front).push([f(x), f(y), o]); };
  const st = steps(s);
  for (const v of [M.A, M.B, M.C]) put(M.O, v, { color: '#64748b', w: 2.2 });
  if (q5 && r.Q) { const far = r.k > 0 && r.k >= 1 ? r.P : r.Q; if (inside(g, f(far))) { put(M.O, far, { color: C.accent, w: 2.4 }); if (r.k < 0) put(M.O, r.P, { color: C.accent, w: 2.4 }); } else put(M.O, r.P, { color: C.accent, w: 2.4 }); }
  st.slice(1).forEach((b, i) => put(st[i], b, { color: KC[i], w: 5, op: now(i) }));
  for (const [a, b, o] of back) g.seg(a, b, { ...o, w: o.w * .75, dash: o.dash || true });
  g.poly(M.PATCH.map(f), { fill: C.gold, fop: .1, color: C.gold, w: 1.2 });
  g.poly([M.A, M.B, M.C].map(f), { fill: C.gold, fop: .32, color: C.gold, w: 3.6 }); [[M.A, M.B], [M.B, M.C], [M.C, M.A]].forEach(([a, b]) => L.seg(f(a), f(b)));
  for (const [a, b, o] of front) g.seg(a, b, o);
  // 頂点の名前は、三角形の重心・四面体の中から離れる向き
  const G = f([2, 1, 1]), al = [M.A, M.B, M.C].map(v => { const [x, y] = f(v); return Math.atan2(y - G[1], x - G[0]) * 180 / Math.PI; });
  NAMES.forEach(([l, v], i) => { g.pt(...f(v), { r: 5, color: i ? C.gold : INK }); L.dot(f(v)); L.put(f(v), l, i ? [al[i - 1], al[i - 1] + 25, al[i - 1] - 25] : [150, 210, 60, 0, -90], 19, { color: i ? C.gold : INK }); });
  const q = q5 && r.Q && !on && inside(g, f(r.Q)); L.dot(f(r.P));
  if (q) { g.pt(...f(r.Q), { r: 7, color: C.accent }); L.dot(f(r.Q)); }
  g.pt(...f(r.P), { r: 9, color: on ? C.accent : INK, open: !on }); L.put(f(r.P), 'P', AROUND, 24, { color: on ? C.accent : INK, size: 1.2 });
  if (q) L.put(f(r.Q), 'Q', [180, 0, 140, 40, -140, -40, 90, -90], 21, { color: C.accent });
};
const RX = [-6.3, -5.3, -4.3, -3.3], o2 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
const drawSide = (g, s) => {
  const r = R(s), f = M.side, P = f(r.P), on = r.pos === 1, st = steps(s).map(f), L = namer(g), n = N1(s), q5 = s.q && n >= 5, seg = (a, b, o) => { L.seg(a, b); g.seg(a, b, o); };
  g.hline(0, { color: C.gold, w: 3 }); L.seg([g.x0, 0], [g.x1, 0]); seg(f(M.C), f(M.A), { color: C.gold, w: 7 });
  for (const v of [M.A, M.B, M.C]) seg(f(M.O), f(v), { color: '#94a3b8', w: 2 });
  if (q5 && r.line !== 'none') { g.line(f(M.O), P, { color: C.accent, w: 2.2 }); const o = f(M.O); L.seg([o[0] - 9 * (P[0] - o[0]), o[1] - 9 * (P[1] - o[1])], [o[0] + 9 * (P[0] - o[0]), o[1] + 9 * (P[1] - o[1])]); }
  // 高さの物さし：O の高さから、sOA・tOB・uOC の順に上がった分（負なら下がった分）を並べる
  const H = M.D, lab = (x, y0, y1, t, color) => g.text(x, (y0 + y1) / 2, t, { fixed: true, anchor: 'r', dx: -.45 * g.fs, color, bold: true });
  if (n >= 1) { const u = prog(s.st, 1, .4, 1); g.seg([RX[0] - .5, -H], [0, -H], { color: '#94a3b8', w: 1.6, dash: true }); if (u > .02) g.arrow([RX[0], -H], [RX[0], -H + H * u], { color: C.gold, w: 4 }); if (u === 1) lab(RX[0], -H, 0, 'h', C.gold); }
  M.ruler(s.s, s.t, s.u).forEach(([a, b], i) => { const u = prog(s.st, i + 2), x = RX[i + 1], y0 = -H + H * a, y1 = y0 + H * (b - a) * u; if (n < i + 2 || !u) return;
    if (i === n - 2 || n === 5) { const V = [M.A, M.B, M.C][i], e = f(V), o = st[i]; if (n < 5) g.seg(o, [o[0] + e[0], o[1] + e[1] + H], { color: KC[i], w: 2, dash: true, op: .7 }); }
    g.seg([x, y1], [o2(st[i], st[i + 1], u)[0], y1], { color: KC[i], w: 1.6, dash: true, op: .75 });
    if (Math.abs(y1 - y0) * g.ky > 6) g.arrow([x, y0], [x, y1], { color: KC[i], w: 5, head: 3.2 }); else g.seg([x - .2, y0], [x + .2, y0], { color: KC[i], w: 4 }); if (u === 1) lab(x, y0, y1, 'stu'[i] + 'h', KC[i]); });
  st.slice(1).forEach((b, i) => { const u = n > 1 && n < 5 ? (n >= i + 2 ? prog(s.st, i + 2) : 0) : 1; if (u < 1) g.seg(st[i], b, { color: KC[i], w: 2.4, op: .35 }); L.seg(st[i], b); if (u) g.seg(st[i], o2(st[i], b, u), { color: KC[i], w: 5 }); });
  if (!on && (n === 0 || n === 5)) { seg(P, [P[0], 0], { color: INK, w: 2.4, dash: '3 5' }); if (Math.abs(P[1]) * g.ky > 26 * g.u) g.angle([P[0], 0], P, [P[0] + 1, 0], { right: true, r: 16, color: INK }); }
  L.dot(P);
  NAMES.forEach(([l, v], i) => { g.pt(...f(v), { r: 5, color: i ? C.gold : INK }); L.dot(f(v)); L.put(f(v), l, [[-90, -130, -50], [-45, 45], [90, 45, 135], [-135, 135]][i], 19, { color: i ? C.gold : INK }); });
  const q = q5 && r.Q && !on && inside(g, f(r.Q));
  if (q) { g.pt(...f(r.Q), { r: 7, color: C.accent }); L.dot(f(r.Q)); }
  g.pt(...P, { r: 9, color: on ? C.accent : INK, open: !on }); L.put(P, 'P', P[1] < -1e-9 ? [180, -140, -90, 0, -40, 140, 40] : AROUND, 24, { color: on ? C.accent : INK, size: 1.2 });
  if (q) L.put(f(r.Q), 'Q', [140, 40, -140, -40, 180, 0], 22, { color: C.accent });
};
const SL = (key, i, init, when) => ({ key, label: `$${key}$（$\\textcolor{${KC[i]}}{${[OA, OB, OC][i]}}$ の係数）`, name: key, min: M.LO, max: M.HI, step: .1, init, marks: [0, 1], when });
const go = v => v > 0 ? '上がる' : v < 0 ? '下がる（負の値）' : '変わらない';
const STEPS = s => [
  '点 $\\mathrm{P}$ は、$\\mathrm{O}$ から $s\\overrightarrow{\\mathrm{OA}},\\ t\\overrightarrow{\\mathrm{OB}},\\ u\\overrightarrow{\\mathrm{OC}}$ と順に進んだ先。平面 $\\mathrm{ABC}$ にちょうど乗るのは、どんなときか。',
  '平面が水平な1本の線に見える向きから見る。$\\mathrm{A},\\ \\mathrm{B},\\ \\mathrm{C}$ は、どれも $\\mathrm{O}$ から同じ高さ $h$ の所にある。',
  `$${OA}$ だけ進むと、高さは $h$ 上がる。$s$ 倍の $s${OA}$ なら、高さも $s$ 倍で、$sh$ だけ${go(s.s)}。`,
  `続けて $t${OB}$ 進む。$${OB}$ で上がる高さも $h$ なので、$th$ だけ${go(s.t)}。`,
  `最後に $u${OC}$ 進むと、$uh$ だけ${go(s.u)}。$\\mathrm{P}$ の高さは、全部で $sh+th+uh=(s+t+u)h$`,
  '$\\mathrm{P}$ が平面に乗るのは、$\\mathrm{P}$ の高さがちょうど $h$ のとき。$(s+t+u)h=h$ だから、$s+t+u=1$'];
MA.define({
  id: 'mC-space-plane', subject: 'C', unit: '空間のベクトル',
  title: '点が平面ABC上にある条件',
  lead: '平面を真横から見ると、$\\mathrm{A},\\ \\mathrm{B},\\ \\mathrm{C}$ は同じ高さ $h$。$\\mathrm{P}$ の高さは $(s+t+u)h$ なので、平面に乗るのは $s+t+u=1$ のとき。',
  problem: `四面体 $\\mathrm{OABC}$ と実数 $s,\\ t,\\ u$ に対し、$ {${OP}=s${OA}+t${OB}+u${OC}}$ とする。$\\mathrm{P}$ が平面 $\\mathrm{ABC}$ 上にある条件を、$s,\\ t,\\ u$ で表せ。`,
  vary: s => s.mv === 'c' ? '係数 $s,\\ t,\\ u$ をそれぞれ $-0.5$ から $1$ まで' : s.mv === 'h' ? '$s$ と $t$（$\\mathrm{P}$ が平面 $\\mathrm{ABC}$ からはなれないように $u$ も変わる）' : '見取り図を見る向き（$s,\\ t,\\ u$ はそのまま）',
  params: [
    SL('s', 0, .3, s => s.mv !== 'v'), SL('t', 1, .4, s => s.mv !== 'v'), SL('u', 2, .7, s => s.mv === 'c'),
    { key: 'az', label: '見る向き', name: '見る向き', min: -90, max: 90, step: 5, init: 20, when: s => s.mv === 'v', marks: [[-45, '真横'], [0, 'A側'], [90, 'B側']], show: v => `${v}^{\\circ}` },
    { key: 'mv', type: 'choice', label: '動かし方', init: 'c', options: [['c', '自由に'], ['h', '平面の上だけ'], ['v', '見る向き']] },
    { key: 'q', type: 'toggle', label: '直線 $\\mathrm{OP}$ と平面 $\\mathrm{ABC}$ の交点 $\\mathrm{Q}$', init: false, when: s => N1(s) >= 5 },
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS }
  ],
  normalize: s => { if (s.mv !== 'h') return {}; const t = MA.round(MA.clamp(s.t, -s.s, 1.5 - s.s), 1); return { t, u: MA.round(1 - s.s - t, 1) }; }, // u も -0.5〜1 の中
  layout: 'row', cols: '2fr 3fr',
  plots: [
    { ratio: .46, title: '見取り図（破線は平面の向こう側）', view: solidView, draw: drawSolid },
    { ratio: .7, title: '平面 $\\mathrm{ABC}$ を真横から見た図（縦横の縮尺はちがう）', view: s => ({ x: [-4.8 - 2.4 * prog(s.st, 1, 0, .4), 6.4], y: [-5.5, 4.6], pad: [8, 8, 8, 8] }), draw: drawSide }
  ],
  thumb: { s: .3, t: .4, u: .7, az: 20, st: 5, q: true }, thumbPlot: 0,
  table: (s, on) => { const r = R(s); return {
    head: ['s', 't', 'u'].map((k, i) => `$\\textcolor{${KC[i]}}{${k}}$`).concat(''),
    rows: [['s', 't', 'u'].map(k => `$${num(s[k])}$`).concat({ calc: 'k', label: '$s+t+u$', value: `$${num(r.k)}$` })],
    note: !on('k') ? '' : ['$\\mathrm{P}$ が平面より $\\mathrm{O}$ のある側：和は $1$ より小さい', '$\\mathrm{P}$ が平面 $\\mathrm{ABC}$ 上：和は $1$', '$\\mathrm{P}$ が平面より $\\mathrm{O}$ のない側：和は $1$ より大きい'][r.pos] }; },
  readout: s => { const r = R(s), l = [['点 $\\mathrm{P}$', ['平面 $\\mathrm{ABC}$ より $\\mathrm{O}$ のある側', '平面 $\\mathrm{ABC}$ 上（三角形の' + ['内部', '周', '外'][r.tri] + '）', '平面 $\\mathrm{ABC}$ より $\\mathrm{O}$ のない側'][r.pos], r.pos === 1 ? C.accent : C.gray]];
    if (s.q && N1(s) >= 5) l.push(['$\\mathrm{Q}$', r.line === 'none' ? '$\\mathrm{P}=\\mathrm{O}$ で直線が決まらない' : r.line === 'par' ? 'なし（直線 $\\mathrm{OP}$ は平面に平行）' : r.pos === 1 ? '$\\mathrm{P}$ と同じ点' : `$${OQ}=${lin(r.q.map(v => MA.frac(v)))}$`, C.accent]);
    return l; },
  points: [
    '$\\mathrm{P}$ が平面 $\\mathrm{ABC}$ 上 $\\iff s+t+u=1$（始点 $\\mathrm{O}$ は平面 $\\mathrm{ABC}$ 上にない）。',
    `$${V('CP')}=s${V('CA')}+t${V('CB')}$ の始点を $\\mathrm{O}$ にそろえると、$${OC}$ の係数は $1-s-t$。`,
    '和が $1$ で<b>すべて正</b>なら三角形 $\\mathrm{ABC}$ の内部、$0$ があり負がなければ周、<b>負</b>があれば外。',
    `直線 $\\mathrm{OP}$ と平面の交点 $\\mathrm{Q}$：$${OQ}=k${OP}$ とおき、係数の和 $k(s+t+u)$ を $1$ にする。`
  ],
  exercises: [
    { level: '基本', q: `四面体 $\\mathrm{OABC}$ で、$${OP}=\\dfrac12${OA}+\\dfrac13${OB}+k${OC}$ とする。$\\mathrm{P}$ が平面 $\\mathrm{ABC}$ 上にあるとき、$k$ の値を求めよ。また、$\\mathrm{P}$ は三角形 $\\mathrm{ABC}$ の内部にあるか。`, hint: '係数の和を考える。',
      a: '$\\dfrac12+\\dfrac13+k=1$ から $k=\\dfrac16$。係数がすべて正なので、三角形 $\\mathrm{ABC}$ の内部にある。' },
    { level: '標準', q: '3点 $\\mathrm{A}(1,1,0),\\ \\mathrm{B}(0,2,1),\\ \\mathrm{C}(2,1,3)$ を通る平面上に点 $\\mathrm{P}(-1,2,z)$ がある。$z$ の値を求めよ。', hint: `$${OP}=s${OA}+t${OB}+u${OC},\\ s+t+u=1$ とおき、成分を比べる。`,
      a: '$s+2u=-1,\\ s+2t+u=2,\\ s+t+u=1$。後の2式の差から $t=1$、よって $s+u=0$。最初の式から $u=-1,\\ s=1$。$z=t+3u=1-3=-2$。' },
    { level: '標準', q: `四面体 $\\mathrm{OABC}$ で、$${OP}=${OA}+2${OB}+3${OC}$ とする。直線 $\\mathrm{OP}$ と平面 $\\mathrm{ABC}$ の交点を $\\mathrm{Q}$、直線 $\\mathrm{AQ}$ と辺 $\\mathrm{BC}$ の交点を $\\mathrm{D}$ とする。$\\mathrm{OQ}:\\mathrm{OP}$、$\\mathrm{BD}:\\mathrm{DC}$、$\\mathrm{AQ}:\\mathrm{QD}$ を求めよ。`, hint: `$${OQ}$ の式で、$${OB}$ と $${OC}$ の部分をまとめる。`,
      a: `$${OQ}=k${OP}$ とおくと $k(1+2+3)=1$、$k=\\dfrac16$。よって $\\mathrm{OQ}:\\mathrm{OP}=1:6$。<br>$${OQ}=\\dfrac{${OA}+2${OB}+3${OC}}{6}=\\dfrac16${OA}+\\dfrac56\\cdot\\dfrac{2${OB}+3${OC}}{5}$ なので、$${V('OD')}=\\dfrac{2${OB}+3${OC}}{5}$。<br>$\\mathrm{BD}:\\mathrm{DC}=3:2,\\ \\mathrm{AQ}:\\mathrm{QD}=5:1$。` },
    { level: '発展', q: `四面体 $\\mathrm{OABC}$ の辺 $\\mathrm{OA},\\ \\mathrm{OB},\\ \\mathrm{OC}$ 上に、$${V('OL')}=\\dfrac12${OA},\\ ${V('OM')}=\\dfrac23${OB},\\ ${V('ON')}=\\dfrac25${OC}$ となる点 $\\mathrm{L},\\ \\mathrm{M},\\ \\mathrm{N}$ をとる。三角形 $\\mathrm{ABC}$ の重心を $\\mathrm{G}$、直線 $\\mathrm{OG}$ と平面 $\\mathrm{LMN}$ の交点を $\\mathrm{R}$ とする。$\\mathrm{OR}:\\mathrm{RG}$ を求めよ。`, hint: `$${V('OR')}=k${V('OG')}$ を $${V('OL')},\\ ${V('OM')},\\ ${V('ON')}$ で表す。`,
      a: `$${V('OR')}=\\dfrac k3(${OA}+${OB}+${OC})=\\dfrac k3\\left(2${V('OL')}+\\dfrac32${V('OM')}+\\dfrac52${V('ON')}\\right)$。<br>$\\mathrm{R}$ は平面 $\\mathrm{LMN}$ 上にあるので $\\dfrac k3\\left(2+\\dfrac32+\\dfrac52\\right)=2k=1$、$k=\\dfrac12$。よって $\\mathrm{OR}:\\mathrm{RG}=1:1$。` },
    { level: '発展', q: '$\\mathrm{A}(2,0,0),\\ \\mathrm{B}(0,1,0),\\ \\mathrm{C}(0,0,2)$ とする。原点 $\\mathrm{O}$ から平面 $\\mathrm{ABC}$ に下ろした垂線の足 $\\mathrm{H}$ の座標と、$\\mathrm{OH}$ の長さを求めよ。', hint: `$\\mathrm{H}(2s,\\ t,\\ 2u)$ とおく。$${V('OH')}\\perp${V('AB')},\\ ${V('OH')}\\perp${V('AC')}$。`,
      a: `$\\mathrm{H}(2s,t,2u),\\ s+t+u=1$ とおく。$${V('AB')}=(-2,1,0)$ との内積が $0$ なので $-4s+t=0$、$${V('AC')}=(-2,0,2)$ との内積が $0$ なので $-4s+4u=0$。<br>$t=4s,\\ u=s$ から $6s=1$、$s=\\dfrac16$。$\\mathrm{H}\\left(\\dfrac13,\\dfrac23,\\dfrac13\\right)$、$\\mathrm{OH}=\\sqrt{\\dfrac{1+4+1}{9}}=\\dfrac{\\sqrt6}{3}$。` }
  ]
});
})();
