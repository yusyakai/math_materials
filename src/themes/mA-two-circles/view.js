(() => {
const { C, num } = MA, M = MA.math['mA-two-circles'], R1 = 3, DMAX = 8;
const C1 = C.sub, C2 = C.min, CE = C.main, CI = C.max;
const K = s => M.relation(R1, s.r, s.d), ALL = s => s.v === 'all', same = s => Math.abs(R1 - s.r) < 1e-9;
/** √(v2) のTeX。v2 は 0.25 の倍数 */
const root = v2 => { const q = Math.round(4 * v2); if (!q) return '0'; let k = 1, n = q; for (let i = Math.floor(Math.sqrt(q)); i > 1; i--) if (q % (i * i) === 0) { k = i; n = q / (i * i); break; }
  const b = n === 1 ? '' : `\\sqrt{${n}}`; return k % 2 ? `\\frac{${k === 1 && b ? '' : k}${b}}{2}` : `${k === 2 && b ? '' : k / 2}${b}`; };
const len = v2 => v2 === null ? '引けない' : v2 < 1e-9 ? '$0$（接点が一致）' : `$${root(v2)}$${Number.isInteger(Math.sqrt(v2)) ? '' : `（約 $${num(Math.sqrt(v2))}$）`}`;
const mid = (p, q, k = .5) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];

/** 直線に垂直に k px 離して文字を置く。away から遠い側 */
const side = (g, p, q, t, away, o = {}, k = .5) => { const m = mid(p, q, k), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); if (L * g.kx < g.fs * 1.5) return; let n = [-dy / L, dx / L]; if (n[0] * (away[0] - m[0]) + n[1] * (away[1] - m[1]) > 0) n = [-n[0], -n[1]];
  const e = g.fs * (.75 + Math.abs(n[0]) * (o.wide || .1)); g.text(...m, t, { fixed: true, anchor: 'm', dx: n[0] * e, dy: -n[1] * e, bold: true, ...o }); };

function circles(g, s) {
  const r = s.r, d = s.d, k = K(s), O1 = [0, 0], O2 = [d, 0], ts = M.tangents(R1, r, d), all = s.v === 'all', eps = 1 / g.kx;
  g.circle(O1, R1, { color: C1, w: 3.5, fill: C1, fop: .07 }).circle(O2, r, { color: C2, w: 3.5, fill: C2, fop: .1, ...(k === -1 ? { dash: true } : {}) });
  const f = all ? null : M.foot(s.v, R1, r, d);
  for (const t of ts) {
    if (!all && t.kind !== s.v) continue;
    const hot = all || t.kind === s.v, main = !all && hot && (t.one || t === f?.t || (f && t.n[1] > 0)), a = [t.T1[0] - t.u[0] * 40, t.T1[1] - t.u[1] * 40], b = [t.T1[0] + t.u[0] * 40, t.T1[1] + t.u[1] * 40];
    // 円の側の枠の中だけに描く（下の棒の図に入らないように切る）
    const [p, q] = clip(a, b, g); if (!p) continue;
    g.seg(p, q, { color: t.kind === 'ext' ? CE : CI, w: all ? 3.2 : main ? 3 : 1.6, dash: t.kind === 'int', op: all || main ? 1 : .3 });
    if (all || main) { const rad = (o, T, c) => { g.seg(o, T, { color: c, w: all ? 1.6 : 3.5 }); g.angle(T, o, [T[0] + t.u[0], T[1] + t.u[1]].map((v, i) => t.one ? v : T[i] + (t.T1[i] + t.T2[i]) / 2 - T[i]), { right: true, color: C.accent, r: all ? 15 : 22, w: 1.8 }); };
      if (!t.one) { rad(O1, t.T1, C1); rad(O2, t.T2, C2); g.pt(...t.T1, { r: 5, color: C.ink }).pt(...t.T2, { r: 5, color: C.ink }); }
      else g.angle(t.T1, O1, [t.T1[0], 1], { right: true, color: C.accent, r: 20, w: 1.8 }).pt(...t.T1, { r: 7, color: C.ink }); }
  }
  // 中心線の上の半径：r1 と r2 が届くか、重なるか
  if (all) { const h = 3.2 * g.u * eps; g.seg(O1, O2, { color: C.gray, w: 1.6, dash: true });
    const e1 = k < 2 && r > R1 ? -1 : 1, e2 = k < 2 && r <= R1 ? 1 : -1; // 接する側へ向ける（内側にあるときは、2本とも同じ向き）
    g.seg([0, h], [e1 * R1, h], { color: C1, w: 5.5 }).seg([d, -h], [d + e2 * r, -h], { color: C2, w: 5.5 }); }
  else if (f) {
    const n0 = Math.hypot(f.H[0] - f.o[0], f.H[1] - f.o[1]), c = s.v === 'ext' ? CE : CI, T = f.t;
    if (n0 > 1e-9) {
      g.poly([f.o, f.H, f.p], { fill: C.gold, fop: .28, color: 'none' }).seg(f.p, f.H, { color: c, w: 4 });
      const wide = 1.5;
      if (s.v === 'int') { g.seg(T.T1, f.H, { color: C2, w: 3.5 }); }
      g.angle(f.H, f.o, f.p, { right: true, color: C.accent, r: 22, w: 2.2 });
      side(g, f.p, f.H, 'ℓ', f.o, { color: c, wide: .3 }, .55);
      if (n0 * g.kx > g.fs * (s.v === 'ext' ? 1.2 : 2)) side(g, f.o, f.H, s.v === 'int' ? 'r_{1}+r_{2}' : f.o[0] ? 'r_{2}-r_{1}' : 'r_{1}-r_{2}', f.p, { color: C.gold, wide, size: .95 }, s.v === 'int' ? .3 : .5);
    } else g.poly([O1, T.T1, T.T2, O2], { fill: C.gold, fop: .28, color: 'none' });
    if (s.v === 'ext') side(g, T.T1, T.T2, 'ℓ', O1, { color: c, wide: .3 });
    g.seg(O1, O2, { color: C.ink, w: 4 }); if (d * g.kx > g.fs * 3) g.text(d * (s.v === 'int' ? .3 : .5), 0, 'd', { fixed: true, anchor: 'm', dy: g.fs * .75, bold: true, color: C.ink });
  } else { g.seg(O1, O2, { color: C.ink, w: 4 });
    if (!ts.some(t => t.kind === s.v && t.one)) g.text(d > 3.2 ? -4.2 : 12.1, 4.1, k < 0 ? '共通接線は無数' : s.v === 'ext' ? '外接線は引けない' : '内接線は引けない', { fixed: true, anchor: d > 3.2 ? 'l' : 'r', color: C.gray, bold: true }); }
  if (all && k === 2) for (const p of M.meet(R1, r, d)) g.pt(...p, { r: 5, color: C.gold });
  if (d * g.kx > g.fs * 1.6) g.pt(0, 0, { r: 5, color: C1, label: 'O_{1}', dir: 'sw', bold: true }).pt(d, 0, { r: 9, color: C.accent }).text(d, 0, 'O_{2}', { dir: 'se', color: C2, bold: true, gap: 13 * g.u });
  else g.pt(0, 0, { r: 5, color: C1 }).pt(d, 0, { r: 9, color: C.accent }).text(d / 2, 0, d < .01 ? 'O_{1}=O_{2}' : 'O_{1}  O_{2}', { dir: 's', color: C.ink, bold: true, gap: 13 * g.u });
  g.pt(d + r, 0, { r: 8, color: C2 });
}
const YB = -4.45, YT = 4.75;
function clip(a, b, g) { // 線分を x0..x1, YB..YT に切る
  let t0 = 0, t1 = 1; const D = [b[0] - a[0], b[1] - a[1]];
  for (const [p, q] of [[-D[0], a[0] - g.x0], [D[0], g.x1 - a[0]], [-D[1], a[1] - YB], [D[1], YT - a[1]]]) { if (Math.abs(p) < 1e-12) { if (q < 0) return []; continue; } const t = q / p; if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); }
  return t0 < t1 ? [mid(a, b, t0), mid(a, b, t1)] : [];
}
/** 棒：r1+r2、d、差。横の目盛は円の図とそろえてある */
function bars(g, s) {
  const r = s.r, d = s.d, k = K(s), sum = R1 + r, dif = Math.abs(R1 - r), big = Math.max(R1, r), Y = [-5.35, -6.35, -7.5, -9.4], [cb, cs] = R1 >= r ? [C1, C2] : [C2, C1] , lab = (y, t, c) => g.text(-.55, y, t, { fixed: true, anchor: 'r', color: c || C.ink, bold: true });
  g.seg([g.x0, -4.75], [g.x1, -4.75], { color: C.light, w: 1.5 });
  g.seg([0, Y[0] + .4], [0, Y[3]], { color: C.gray, w: 1.3 });
  g.seg([sum, Y[0] + .35], [sum, Y[3]], { color: CI, w: 1.8, dash: true }); if (dif > 0) g.seg([dif, Y[1] + .35], [dif, Y[3]], { color: CE, w: 1.8, dash: true });
  g.seg([d, 0], [d, Y[1]], { color: C.accent, w: 2, op: .75 });
  const bar = (a, b, y, c) => b > a && g.poly([[a, y - .2], [b, y - .2], [b, y + .2], [a, y + .2]], { fill: c, fop: .85, color: '#fff', w: 1 });
  bar(0, R1, Y[0], C1); bar(R1, sum, Y[0], C2); lab(Y[0], 'r_{1}+r_{2}');
  bar(0, d, Y[1], C.ink); lab(Y[1], 'd');
  bar(0, big, Y[2] + .22, cb); bar(dif, big, Y[2] - .22, cs); bar(0, dif, Y[2] - .22, C.gold); lab(Y[2], R1 >= r ? 'r_{1}-r_{2}' : 'r_{2}-r_{1}');
  // 本数の帯（「結果をかくす」で消える）
  g.secret(() => {
  const y = Y[3], E = DMAX + .35, seg = (a, b, on) => b > a && g.seg([a, y], [b, y], { color: on ? C.accent : '#94a3b8', w: on ? 9 : 4 });
  seg(0, dif, k === 0); seg(dif, sum, k === 2); seg(sum, E, k === 4);
  const T = (x, t, on, up) => g.text(x, y, t, { fixed: true, anchor: 'm', dy: (up ? -1 : 1) * g.fs * (on && !up ? 1.15 : on ? 1.05 : .95), bold: on, color: on ? C.accent : '#475569', size: on ? 1.2 : .95 });
  if (dif > 0) T(dif / 2, '0', k === 0, true); T((dif + sum) / 2, '2', k === 2, true); T((sum + E) / 2, '4', k === 4, true);
  g.pt(sum, y, { r: k === 3 ? 9 : 5.5, color: k === 3 ? C.accent : '#475569' }); T(sum, '3', k === 3);
  g.pt(dif, y, { r: k === 1 || k === -1 ? 9 : 5.5, color: k === 1 || k === -1 ? C.accent : '#475569' }); T(dif, dif > 0 ? '1' : '無数', k === 1 || k === -1);
  if (k % 2 === 0) g.pt(d, y, { r: 8, color: C.accent });
  lab(y, '接線の本数');
  });
  // 凡例
  [['共通外接線', CE, false], ['共通内接線', CI, true]].forEach(([t, c, da], i) => { const yy = [-5.35, -6.65][i]; g.seg([8.55, yy], [9.35, yy], { color: c, w: 3.2, dash: da ? `${6 * g.u} ${5 * g.u}` : false }).text(9.5, yy, g.kx < 30 ? t.slice(2) : t, { fixed: true, anchor: 'l', color: c, size: .9 }); });
}
const hs = s => [{ x: s.d, y: 0, name: '中心 O2', move: x => ({ d: x }) }, { x: s.d + s.r, y: 0, name: '円 O2 の半径', move: (x, y, q) => ({ r: x - q.d }) }];
MA.define({
  id: 'mA-two-circles', subject: 'A', unit: '図形の性質',
  title: '2円の位置関係と共通接線',
  lead: '円 $\\mathrm{O}_2$ を近づけて、共通接線の<b>本数が変わる瞬間</b>に、2円と下の棒がどうなっているかを見よう。',
  problem: s => '半径 $r_1=3$ の円 $\\mathrm{O}_1$ と半径 $r_2$ の円 $\\mathrm{O}_2$ があり、中心間の距離は $d$ である。' + ({ all: '共通接線の本数を、$d$ の値で場合分けして求めよ。',
    ext: '$d>|r_1-r_2|$ のとき、共通外接線の2つの接点の間の長さ $\\ell$ を求めよ。', int: '$d>r_1+r_2$ のとき、共通内接線の2つの接点の間の長さ $\\ell$ を求めよ。' })[s.v],
  vary: '中心間の距離 $d$（$0$〜$8$）、半径 $r_2$（$1$〜$4$）',
  params: [
    { key: 'v', type: 'choice', pick: true, label: '共通接線', init: 'all', options: [['all', '本数'], ['ext', '外接線の長さ'], ['int', '内接線の長さ']] },
    { key: 'd', label: '$d$', name: '中心間の距離', min: 0, max: DMAX, step: .5, init: 6.5, marks: [0, 4, 8] },
    { key: 'r', label: '$r_2$', name: 'O2の半径', min: 1, max: 4, step: .5, init: 2, marks: [[3, '3']] }
  ],
  plots: [
    { ratio: .94, when: ALL, view: { x: [-4.35, 12.35], y: [-10.65, 4.85], equal: true, pad: [4, 6, 4, 6] }, draw(g, s) { bars(g, s); circles(g, s); }, handles: hs },
    { ratio: .62, when: s => !ALL(s), view: { x: [-4.35, 12.35], y: [-4.5, 4.85], equal: true, pad: [4, 6, 4, 6] }, draw: circles, handles: hs }
  ],
  readout: s => { const k = K(s), e = k < 1 ? 0 : k === 1 ? 1 : 2, i = k === 4 ? 2 : k === 3 ? 1 : 0;
    return ALL(s) ? [['$r_1+r_2,\\ |r_1-r_2|$', '$' + num(R1 + s.r) + ',\\ ' + num(Math.abs(R1 - s.r)) + '$', C.ink], ['共通接線', k < 0 ? '無数（2円が重なる）' : '外接線 $' + e + '$ 本 ＋ 内接線 $' + i + '$ 本', C.accent]]
      : s.v === 'ext' ? [['外接線の長さ $\\ell$', k < 0 ? '決まらない' : len(M.ext2(R1, s.r, s.d)), CE]] : [['内接線の長さ $\\ell$', len(M.int2(R1, s.r, s.d)), CI]]; },
  cases: s => { const k = K(s), z = same(s), D = '|r_1-r_2|', dif = '(r_1-r_2)^2', sum = '(r_1+r_2)^2';
    if (!ALL(s)) return (s.v === 'ext' ? [['d>' + D, '$\\ell=\\sqrt{d^2-' + dif + '}$', k > 1], ['d=' + D, k < 0 ? '2円が一致する' : '内接し、接点が重なる', k === 1 || k < 0], ['d<' + D, '引けない', k === 0]]
      : [['d>r_1+r_2', '$\\ell=\\sqrt{d^2-' + sum + '}$', k === 4], ['d=r_1+r_2', '外接し、接点が重なる', k === 3], ['d<r_1+r_2', '引けない', k < 3]]).map(([w, then, on]) => ({ when: '$' + w + '$', then, on }));
    const L = [
    [4, 'd>r_1+r_2', '互いに外部：4本'], [3, 'd=r_1+r_2', '外接する：3本'],
    ...(z ? [[2, '0<d<r_1+r_2', '2点で交わる：2本'], [-1, 'd=0', '一致する：無数（$r_1=r_2$ のときだけ）']]
      : [[2, D + '<d<r_1+r_2', '2点で交わる：2本'], [1, 'd=' + D, '内接する：1本'], [0, 'd<' + D, '一方が内部：0本']])];
    return L.map(([c, w, t]) => ({ when: '$' + w + '$', then: t, on: c === k })); },
  points: [
    '本数の境目は2円が<b>接する</b>とき。外接 $d=r_1+r_2$、内接 $d=|r_1-r_2|$',
    '共通外接線：$\\ell=\\sqrt{d^2-(r_1-r_2)^2}$（直角三角形の1辺は半径の<b>差</b>）',
    '共通内接線：$\\ell=\\sqrt{d^2-(r_1+r_2)^2}$（直角三角形の1辺は半径の<b>和</b>）'
  ],
  exercises: [
    { level: '基本', q: '半径 $5$ の円と半径 $2$ の円がある。中心間の距離 $d$ が次の値のとき、2円の位置関係と共通接線の本数を答えよ。<br>(1) $d=8$　(2) $d=7$　(3) $d=4$　(4) $d=3$　(5) $d=1$', hint: '半径の和 $7$ と差 $3$ を、$d$ と比べる。',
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
