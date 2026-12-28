(() => {
const { C, num, prog } = MA, M = MA.math['mA-two-circles'], R1 = 3, DMAX = 8;
const C1 = C.sub, C2 = C.min, CE = C.main, CI = C.max;
const K = s => M.relation(R1, s.r, s.d), ALL = s => s.v === 'all', same = s => Math.abs(R1 - s.r) < 1e-9;
/** √(v2) のTeX。v2 は 0.25 の倍数 */
const root = v2 => { const q = Math.round(4 * v2); if (!q) return '0'; let k = 1, n = q; for (let i = Math.floor(Math.sqrt(q)); i > 1; i--) if (q % (i * i) === 0) { k = i; n = q / (i * i); break; }
  const b = n === 1 ? '' : `\\sqrt{${n}}`; return k % 2 ? `\\frac{${k === 1 && b ? '' : k}${b}}{2}` : `${k === 2 && b ? '' : k / 2}${b}`; };
const uv = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; };
/** 図：2円と共通接線。all は本数、ext・int は接線の長さを決める直角三角形 */
function draw(g, s) {
  const r = s.r, d = s.d, k = K(s), O1 = [0, 0], O2 = [d, 0], all = ALL(s), ts = M.tangents(R1, r, d).filter(t => all || t.kind === s.v), f = all ? null : M.foot(s.v, R1, r, d), fs = g.fs, st = s.st, n = f ? Math.ceil(st - 1e-6) : 0, p1 = prog(st, 1), z = f && M.slide(f, prog(st, 2, .1, 1)), co = f && f.o[0] ? C2 : C1, cp = f && f.o[0] ? C1 : C2;
  const put = (x, y, t, dx, dy, o = {}) => g.text(x, y, t, { fixed: true, anchor: 'm', dx: dx * fs, dy: dy * fs, bold: true, ...o });
  g.circle(O1, R1, { color: C1, w: 3.5, fill: C1, fop: .07 }).circle(O2, r, { color: C2, w: 3.5, fill: C2, fop: .1, ...(k === -1 ? { dash: true } : {}) });
  if (n >= 2) { g.poly([z.a, z.b, f.p, f.H], { fill: C.main, fop: .1 * prog(st, 2) * (n > 2 ? 1 - prog(st, 3) : 1), color: 'none' }); if (n >= 3) g.poly([f.o, f.H, f.p], { fill: C.gold, fop: .3 * prog(st, 3), color: 'none' }); }
  for (const t of ts) {
    const hot = all || t.one || t === ts[0];
    g.line(t.T1, [t.T1[0] + t.u[0], t.T1[1] + t.u[1]], { color: t.kind === 'ext' ? CE : CI, w: hot ? 3 : 1.6, dash: t.kind === 'int', op: hot ? 1 : .3 });
    if (hot && n >= 1 && !t.one) for (const [o, T, W, c] of [[O1, t.T1, t.T2, C1], [O2, t.T2, t.T1, C2]]) { g.seg(o, [0, 1].map(i => o[i] + (T[i] - o[i]) * p1), { color: c, w: 4 }); if (p1 > .9) g.angle(T, o, W, { right: true, color: C.accent, r: 20, w: 1.8 }); }
    if (hot) { g.pt(...t.T1, { r: 5, color: C.ink }); if (!t.one) g.pt(...t.T2, { r: 5, color: C.ink }); }
  }
  if (all) { // 中心線の上に半径 r1, r2 をかく。接する側へ向ける（一方が他方の内側にあるときは同じ向き）
    const e1 = k < 2 && r > R1 ? -1 : 1, e2 = k < 2 && r <= R1 ? 1 : -1;
    g.seg(O1, O2, { color: C.gray, w: 1.6, dash: true }).seg(O1, [e1 * R1, 0], { color: C1, w: 5, op: .6 }).seg(O2, [d + e2 * r, 0], { color: C2, w: 5, op: .6 });
    put(e1 > 0 && d < 1.9 ? MA.clamp(d + 2.6 * fs / g.kx, R1 / 2, R1 - .1) : e1 * R1 / 2, 0, 'r_{1}', 0, .85, { color: C1 }); put(d + e2 * r / 2, 0, 'r_{2}', 0, -.85, { color: C2 });
    if (k === 2) for (const p of M.meet(R1, r, d)) g.pt(...p, { r: 5, color: C.gold });
  } else {
    g.seg(O1, O2, { color: C.ink, w: 3.5 }); if (d * g.kx > fs * 2.4) put(d * .3, 0, 'd', 0, .85);
    if (f) { const ext = s.v === 'ext', c = ext ? CE : CI, len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * g.kx, gap0 = len(f.o, f.H), p3 = prog(st, 3), big = f.o[0] ? '2' : '1', sm = f.o[0] ? '1' : '2';
      const nm = (P, Q, t, from, color, o = {}) => { if (len(P, Q) > fs * 1.4) g.side(P, Q, t, { bold: true, from, color, ...o }); };
      g.seg(z.a, z.b, { color: c, w: 6 }); nm(z.a, z.b, 'ℓ', f.o, c);
      if (n >= 2) { // 接線の長さと、短い方の半径を、そのまま平行に移す
        g.seg(z.A, z.B, { color: c, w: 6 }).seg(z.a, z.A, { color: cp, w: 6 });
        if (st >= 2) { if (gap0 > 1e-6) g.angle(f.H, f.p, f.o, { right: true, color: C.accent, r: 20, w: 2 }); nm(f.p, f.H, 'ℓ', f.o, c, { at: ext ? .5 : .7 }); } }
      if (p1 > .9) { nm(f.p, z.b, `r_{${sm}}`, z.a, cp); if (n < 2 || !ext && n === 2) nm(f.o, z.a, `r_{${big}}`, z.b, co); if (st >= 2) nm(z.a, f.H, `r_{${sm}}`, z.b, cp, ext ? {} : { at: .6 }); }
      if (n >= 3 && gap0 > 1e-6) { g.seg(f.o, [0, 1].map(i => f.o[i] + (f.H[i] - f.o[i]) * p3), { color: C.gold, w: 7 }); if (p3 > .6) nm(f.o, f.H, ext ? `r_{${big}}-r_{${sm}}` : 'r_{1}+r_{2}', f.p, C.gold, { at: ext ? (gap0 < fs * 3 ? .12 : .5) : .35 }); }
      if (st >= 2 && gap0 > fs * .5) { const e = uv(ext ? f.p : f.o, f.H); g.pt(...f.H, { r: 5, color: C.gold }); put(...f.H, 'H', e[0] * .95, -e[1] * .95, { color: C.gold }); }
    } else if (!ts.length) g.text(12.1, 4.35, k < 0 ? '共通接線は無数' : s.v === 'ext' ? '外接線は引けない' : '内接線は引けない', { fixed: true, anchor: 'r', color: C.gray, bold: true });
  }
  g.pt(0, 0, { r: 5, color: C1 }).pt(d, 0, { r: 8, color: C.accent }).pt(d + r, 0, { r: 7, color: C2 });
  put(0, 0, 'O_{1}', -.95, .65, { color: C1 }); put(d, 0, 'O_{2}', 1.15, .75, { color: C2 });
}
const STEPS = s => { const k = K(s), x = s.v === 'ext'; if (!ALL(s) && !M.foot(s.v, R1, s.r, s.d)) return Array(5).fill(k < 0 ? '2円が一致している。どの接線も共通で、長さは決まらない。' : (x ? k === 1 : k === 3) ? `2円が${x ? '内' : '外'}接している。接点は1つに重なり、$\\ell=0$` : `$d$ が小さくて、共通${x ? '外' : '内'}接線は引けない。`);
  const b = s.r > R1 ? 2 : 1, a = 3 - b, O = i => `\\mathrm{O}_${i}`, r = i => `r_${i}`, q0 = '接点の間の長さ $\\ell$ は、図のどの長さから求められるか。', q1 = '接点を通る半径は、接線に垂直。どちらの接点にも直角ができる。';
  if (x && same(s)) return [q0, q1, '$r_1=r_2$ なので、2つの半径は平行で長さも等しい。四角形は長方形になる。', '長方形の向かい合う辺だから、$\\ell$ は中心間の距離に等しい。', '半径の差が $0$ のとき、$\\ell=d$'];
  return [q0, q1, `接線を $${r(x ? a : 2)}$ だけ平行にずらして、中心 $${O(x ? a : 2)}$ を通す。長方形ができるから、ずらした線分も長さは $\\ell$`,
    x ? `$\\mathrm{H}$ は直角。半径 $${r(b)}$ から $${r(a)}$ を引いた残りだから $${O(b)}\\mathrm{H}=${r(b)}-${r(a)}$` : '$\\mathrm{H}$ は直角。半径 $r_1$ に $r_2$ をつぎ足したから $\\mathrm{O}_1\\mathrm{H}=r_1+r_2$',
    `直角三角形 $\\mathrm{O}_1\\mathrm{O}_2\\mathrm{H}$ の斜辺は $d$。三平方の定理から $\\ell^2=d^2-(${x ? r(b) + '-' + r(a) : 'r_1+r_2'})^2$`]; };
const hs = s => [{ x: s.d, y: 0, name: '中心 O2', move: x => ({ d: x }) }, { x: s.d + s.r, y: 0, name: '円 O2 の半径', move: (x, y, q) => ({ r: x - q.d }) }];
MA.define({
  id: 'mA-two-circles', subject: 'A', unit: '図形の性質',
  title: '2円の位置関係と共通接線',
  lead: '円 $\\mathrm{O}_2$ を近づけると、2円が<b>接するとき</b>に共通接線の本数が変わる。',
  problem: s => '半径 $r_1=3$ の円 $\\mathrm{O}_1$ と半径 $r_2$ の円 $\\mathrm{O}_2$ があり、中心間の距離は $d$ である。' + ({ all: '共通接線の本数を、$d$ の値で場合分けして求めよ。',
    ext: '${d>|r_1-r_2|}$ のとき、共通外接線の2つの接点の間の長さ $\\ell$ を求めよ。', int: '${d>r_1+r_2}$ のとき、共通内接線の2つの接点の間の長さ $\\ell$ を求めよ。' })[s.v],
  vary: '中心間の距離 $d$（$0$〜$8$）、半径 $r_2$（$1$〜$4$）',
  params: [
    { key: 'v', type: 'choice', pick: true, label: '共通接線', init: 'all', options: [['all', '本数'], ['ext', '外接線の長さ'], ['int', '内接線の長さ']], onset: (v, s) => ({ st: 0, ...(v === 'int' && s.d <= R1 + s.r ? { d: 6.5, r: 2 } : v === 'ext' && s.r > 1.5 && s.r <= R1 ? { r: 1 } : {}) }) },
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS, when: s => s.v !== 'all' },
    { key: 'd', label: '$d$', name: '中心間の距離', min: 0, max: DMAX, step: .5, init: 6.5, marks: [0, 4, 8] },
    { key: 'r', label: '$r_2$', name: 'O2の半径', min: 1, max: 4, step: .5, init: 2, marks: [[3, '3']] }
  ],
  plots: [{ ratio: .62, view: { x: [-4.35, 12.35], y: [-4.5, 4.85], equal: true, pad: [4, 6, 4, 6] }, draw, handles: hs }],
  table: (s, on) => {
    if (ALL(s)) return null; const x = s.v === 'ext', v2 = (x ? M.ext2 : M.int2)(R1, s.r, s.d); if (v2 === null) return null; const big = s.r > R1, z = v2 < 1e-9, sq = Number.isInteger(Math.sqrt(v2));
    return { rows: [[`$d=${num(s.d)}$<br>` + (s.st < 3 ? `$r_1=3,\\ r_2=${num(s.r)}$` : x ? `$${big ? 'r_2-r_1' : 'r_1-r_2'}=${num(Math.abs(R1 - s.r))}$` : `$r_1+r_2=${num(R1 + s.r)}$`), { calc: 'l', label: '$\\ell$', value: `$${root(v2)}$` }]],
      note: on('l') ? `$\\ell=\\sqrt{d^2-(r_1${x ? '-' : '+'}r_2)^2}$` + (z ? '（接点が重なる）' : sq ? '' : `（約 $${num(Math.sqrt(v2))}$）`) : '' };
  },
  readout: s => { const k = K(s), e = k < 1 ? 0 : k === 1 ? 1 : 2, i = k === 4 ? 2 : k === 3 ? 1 : 0, n = v => k < 0 ? '無数' : `$${v}$ 本`;
    return ALL(s) ? [['$r_1+r_2,\\ |r_1-r_2|$', '$' + num(R1 + s.r) + ',\\ ' + num(Math.abs(R1 - s.r)) + '$', C.ink], ['共通外接線（実線）', n(e), CE], ['共通内接線（破線）', k < 0 ? '$0$ 本' : n(i), CI]] : []; },
  cases: s => { const k = K(s), z = same(s), D = '|r_1-r_2|';
    if (!ALL(s)) return (s.v === 'ext' ? [['d>' + D, '外接線が $2$ 本', k > 1], ['d=' + D, k < 0 ? '2円が一致する' : '内接し、接点が重なる', k === 1 || k < 0], ['d<' + D, '引けない', k === 0]]
      : [['d>r_1+r_2', '内接線が $2$ 本', k === 4], ['d=r_1+r_2', '外接し、接点が重なる', k === 3], ['d<r_1+r_2', '引けない', k < 3]]).map(([w, then, on]) => ({ when: '$' + w + '$', then, on }));
    const L = [
    [4, 'd>r_1+r_2', '互いに外部：4本'], [3, 'd=r_1+r_2', '外接する：3本'],
    ...(z ? [[2, '0<d<r_1+r_2', '2点で交わる：2本'], [-1, 'd=0', '一致する：無数（$r_1=r_2$ のときだけ）']]
      : [[2, D + '<d<r_1+r_2', '2点で交わる：2本'], [1, 'd=' + D, '内接する：1本'], [0, 'd<' + D, '一方が内部：0本']])];
    return L.map(([c, w, t]) => ({ when: '$' + w + '$', then: c === k ? t : '', on: c === k })); }, // 本数は、その位置まで動かしたときに出す
  points: [
    '本数の境目は2円が<b>接する</b>とき。外接 $d=r_1+r_2$、内接 $d=|r_1-r_2|$',
    '共通外接線：$\\ell=\\sqrt{d^2-(r_1-r_2)^2}$（直角三角形の1辺は半径の<b>差</b>）',
    '共通内接線：$\\ell=\\sqrt{d^2-(r_1+r_2)^2}$（直角三角形の1辺は半径の<b>和</b>）'
  ],
  exercises: [
    { level: '基本', q: '半径 $5$ の円と半径 $2$ の円がある。中心間の距離 $d$ が次の値のとき、2円の位置関係と共通接線の本数を答えよ。<br>(1) $d=8$　(2) $d=7$　(3) $d=4$<br>(4) $d=3$　(5) $d=1$', hint: '半径の和 $7$ と差 $3$ を、$d$ と比べる。',
      a: '(1) $8>7$：互いに外部、4本<br>(2) $7=7$：外接する、3本<br>(3) $3<4<7$：2点で交わる、2本<br>(4) $3=3$：内接する、1本<br>(5) $1<3$：一方が他方の内部、0本' },
    { level: '基本', q: '半径 $7$ の円 $\\mathrm{O}$ と半径 $2$ の円 $\\mathrm{O}\'$ があり、$\\mathrm{OO}\'=13$ である。共通外接線の2つの接点の間の長さを求めよ。', hint: '小さい円の中心から、大きい円の半径に垂線を下ろす。',
      a: '直角三角形の斜辺は $13$、1辺は半径の差 $7-2=5$。よって $\\sqrt{13^2-5^2}=\\sqrt{144}=12$' },
    { level: '標準', q: '半径 $5$ の円と半径 $3$ の円があり、中心間の距離は $10$ である。共通外接線と共通内接線について、2つの接点の間の長さをそれぞれ求めよ。', hint: '外接線は半径の差、内接線は半径の和を使う。',
      a: '外接線：$\\sqrt{10^2-(5-3)^2}=\\sqrt{96}=4\\sqrt6$<br>内接線：$\\sqrt{10^2-(5+3)^2}=\\sqrt{36}=6$<br>斜辺が同じなので、残る辺の長い内接線のほうが短い。' },
    { level: '標準', q: '中心間の距離が $9$ である2つの円の半径を $4$ と $r$ とする。2円が2点で交わるような $r$ の値の範囲を求めよ。', hint: '$|r-4|<9<r+4$。$r$ が $4$ より大きい場合も忘れない。',
      a: '$9<r+4$ から $r>5$。$|r-4|<9$ から $-5<r<13$。$r>0$ と合わせて $5<r<13$。<br>（$r=5$ で外接、$r=13$ で半径 $4$ の円が内側から接する）' },
    { level: '発展', q: '半径 $9$ の円と半径 $4$ の円が外接し、どちらも直線 $m$ に、同じ側から点 $\\mathrm{A}$、$\\mathrm{B}$ で接している。<br>(1) $\\mathrm{AB}$ の長さを求めよ。<br>(2) 2円と直線 $m$ に囲まれた部分に、この3つすべてに接する円をかく。その半径 $x$ を求めよ。', hint: '外接する半径 $a,\\ b$ の2円の外接線の長さは $\\sqrt{(a+b)^2-(a-b)^2}=2\\sqrt{ab}$。小さい円の接点は $\\mathrm{A}$ と $\\mathrm{B}$ の間にある。',
      a: '(1) $2\\sqrt{9\\cdot4}=12$<br>(2) 小さい円と $m$ の接点を $\\mathrm{C}$ とすると、$\\mathrm{AC}=2\\sqrt{9x}=6\\sqrt x$、$\\mathrm{CB}=2\\sqrt{4x}=4\\sqrt x$。<br>$\\mathrm{AC}+\\mathrm{CB}=\\mathrm{AB}$ から $10\\sqrt x=12$、よって $x=\\dfrac{36}{25}$' }
  ]
});
})();
