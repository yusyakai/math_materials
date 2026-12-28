(() => {
const { C, prog } = MA, M = MA.math['mC-st-region'];
const V = n => `\\overrightarrow{\\mathrm{${n}}}`, OA = V('OA'), OB = V('OB'), OP = V('OP'), POS = ',\\ s\\geqq 0,\\ t\\geqq 0', R = n => `\\mathrm{${n}}`;
const A = [3, .5], B = [1, 2.5], O = [0, 0], LO = -.4, HI = 1.4, K = s => M.cond(s.cond, s.k), tied = s => s.cond === 'line' || s.cond === 'ks';   // tied：s+t の値が決まっていて、t を動かすと s も決まる
const f = (a, b) => M.at(A, B, a, b), kk = s => s.cond === 'ks' ? s.k : 1;
const TX = { line: 's+t=1', ks: 's+t=k' + POS, tri: 's+t\\leqq 1' + POS, par: '0\\leqq s\\leqq 1,\\ 0\\leqq t\\leqq 1', half: '2s+t\\leqq 1' + POS };
/** いまの P を通る線分の値（tri: s+t、half: 2s+t、par: t）。s,t が負で線分が決まらないときは null */
const now = s => s.cond === 'par' ? s.t : s.s < 0 || s.t < 0 ? null : MA.round((s.cond === 'half' ? 2 : 1) * s.s + s.t, 6);
const lastOf = s => s.cond === 'par' ? 2 : 3;
const draw = (g, s) => {
  const { cond, st } = s, c = K(s), on = M.inside(c, s.s, s.t), P = f(s.s, s.t), T = f(0, s.t), poly = c.kind === 'poly', z = g.fs / 18, k = kk(s), p = i => prog(st, i), n = Math.ceil(st - 1e-6), end = p(lastOf(s));
  const lab = (v, i, j, w, o) => g.text(v[0], v[1], w, { fixed: true, bold: true, dx: i * z, dy: -j * z, ...o }), mix = (u, v, x) => [u[0] + (v[0] - u[0]) * x, u[1] + (v[1] - u[1]) * x];
  g.line(O, A, { color: '#94a3b8', w: 1.4 }).line(O, B, { color: '#94a3b8', w: 1.4 });
  // 最後の段階：線分が 0 から 1 まで動き、通った所が存在範囲になる
  if (poly && end > 0) { g.poly(M.swept(cond, end).map(q => f(...q)), { fill: C.gold, fop: .28, color: end === 1 ? C.gold : 'none', w: 3.5 }); if (end < 1) g.seg(...M.slab(cond, end).map(q => f(...q)), { color: C.gold, w: 8 }); }
  if (cond === 'line' && p(2) > 0) { const x = p(2) * 3; if (p(3) < 1) g.seg(f(.5 + x, .5 - x), f(.5 - x, .5 + x), { color: C.gold, w: 7, op: 1 - .75 * p(3) }); if (p(3) > 0) g.seg(A, B, { color: C.gold, w: 10, op: p(3) }); }
  g.seg(A, B, { color: C.ink, w: 1.8 });
  // 縮めた（のばした）三角形 OA'B'。A' と B' は A, B から動いて出てくる
  const kn = now(s) ?? .7, a1 = cond === 'ks' ? k : cond === 'half' ? .5 : cond === 'tri' ? kn : 0, b1 = cond === 'half' ? 1 : a1, mv = cond === 'par' ? 0 : p(1), ln2 = p(2), show = mv > 0 && !(cond === 'tri' && end > 0);
  g.arrow(O, A, { color: C.main, w: 4 }).arrow(O, B, { color: C.min, w: 4 });
  const A1 = mix(A, f(a1, 0), mv), B1 = mix(B, f(0, b1), mv), good = cond !== 'tri' || kn <= 1, gc = good ? C.gold : '#94a3b8';
  if (show && a1) { if (cond !== 'half') { if (cond === 'ks' && ln2 && p(3) < 1) g.line(A1, B1, { color: gc, w: 6, op: .6 * ln2 }); const sg = cond === 'tri' ? ln2 : p(3); if (sg > 0) g.seg(A1, B1, { color: gc, w: 9, op: sg }); } else if (p(2) > 0 && !end) g.poly([O, A1, B], { color: C.gold, w: 5, op: p(2) }); }
  // t を1つ決めたとき P が動ける線分（平行四辺形）
  if (cond === 'par' && p(1) > 0 && !end) g.seg(T, mix(T, f(1, s.t), p(1)), { color: s.t >= 0 && s.t <= 1 ? C.gold : '#94a3b8', w: 11 });
  // P までの道：O から t倍のOB、s倍のOA。s+t=1 では OA のあとに t倍のAB
  const alt = cond === 'line' ? p(1) : 0, old = 1 - .7 * alt;
  g.seg(f(s.s, 0), P, { color: C.gray, w: 1.8, dash: true, op: old }).seg(O, T, { color: C.min, w: 7, op: .55 * old }).seg(T, P, { color: C.main, w: 4, op: old });
  if (alt > 0) { g.seg(O, A, { color: C.main, w: 8, op: .5 * alt }); if (Math.abs(s.t) > 1e-9) g.arrow(A, mix(A, P, alt), { color: C.max, w: 5 }); }
  // 名前。A は OA の下、B は OB の左。A′・B′ が近いときは、A′ と反対の側へずらす
  const lbl = show && mv > .9 && a1 && a1 !== 1, sd = lbl && a1 > 1 ? -1 : 1, ln = cond === 'line' && st > 1 || cond === 'ks' && st > 1 && k === 1, low = s.t < 0 ? -1 : 1, room = a1 * Math.hypot(...A) * g.kx > 34 * z;
  g.pt(...A, { color: C.main, r: 5 }).pt(...B, { color: C.min, r: 5 }).pt(0, 0, { r: 5 });
  lab(A, ln ? -9 : 15 * sd, ln ? -23 : -20, 'A', { color: C.main }); lab(O, 13, -17, 'O', {}); lab(B, sd > 0 && !ln ? -14 : -24, sd > 0 && !ln ? 17 : -3, 'B', { color: C.min });
  if (show && a1) { g.pt(...A1, { color: gc, r: 6 }); if (cond !== 'half') g.pt(...B1, { color: gc, r: 6 }); if (lbl && room) { lab(A1, -12 * sd, -20, "A'", { color: gc }); if (cond !== 'half') lab(B1, sd > 0 ? -25 : -14, sd > 0 ? -3 : 17, "B'", { color: gc }); } }
  if (cond === 'par') { if (st >= 1 && !end && s.t > .12 && s.t < .88) lab(T, -20, 3, 'T', { color: C.min }); if (end > .95) { g.pt(...f(1, 1), { color: C.gold, r: 6 }); lab(f(1, 1), 16, 14, 'C', { color: C.gold }); } }
  g.pt(...P, { color: on ? C.max : '#475569', open: !on, r: 9 }); lab(P, s.s < 0 && s.t > .5 ? -19 : 17, 19 * low, 'P', { color: on ? C.max : '#475569', size: 1.2 });
};
const STEPS = s => { const AB2 = `$${V("OA'")}=k${OA},\\ ${V("OB'")}=k${OB}$`, seg = `$${R("A'B'")}$`;
  if (s.cond === 'line') return [
    `$s+t=1$ のとき、$t$ を動かすと $${R('P')}$ はどんな線の上を動くか。`,
    `$s=1-t$ を代入すると $${OP}=(1-t)${OA}+t${OB}=${OA}+t(${OB}-${OA})=${OA}+t${V('AB')}$`,
    `$${R('A')}$ から $${V('AB')}$ の向きに $t$ 倍進む。$t$ が実数全体を動くと、$${R('P')}$ は直線 $${R('AB')}$ の全体を動く。`,
    `さらに $s\\geqq0,\\ t\\geqq0$ があると $0\\leqq t\\leqq1$。$${R('A')}$ から $${R('B')}$ までの<b>線分</b> $${R('AB')}$ になる。`];
  if (s.cond === 'ks') { const q = `$s+t=k$ のとき、$${R('P')}$ はどんな線の上を動くか。$s+t=1$ のときと比べる。`;
    if (s.k === 0) { const o = `$k=0$ のとき、$s+t=0$ で $s\\geqq0,\\ t\\geqq0$ だから $s=t=0$。$${R('P')}$ は $${R('O')}$ だけ。`; return [q, o, o, o]; }
    if (s.k === 1) return [q, `$k=1$ なので $s+t=1$。$${OP}=${OA}+t${V('AB')}$ と書ける。`, `$${R('P')}$ は直線 $${R('AB')}$ の上にある。`, `$s\\geqq0,\\ t\\geqq0$ だから、$${R('P')}$ は線分 $${R('AB')}$ の上を動く。`];
    return [q, `${AB2} となる点 $${R("A'")},\\ ${R("B'")}$ をとる。`, `両辺を $k$ でわると $\\dfrac sk+\\dfrac tk=1$。$${OP}=\\dfrac sk${V("OA'")}+\\dfrac tk${V("OB'")}$ で係数の和が $1$ だから、直線 ${seg} の上。`, `$\\dfrac sk\\geqq0,\\ \\dfrac tk\\geqq0$ だから、$${R('P')}$ は<b>線分</b> ${seg}（$${R('AB')}$ に平行）の上を動く。`]; }
  if (s.cond === 'tri') return [
    `$s+t\\leqq1$ を満たす $${R('P')}$ は、どこに集まるか。`,
    `$s+t=k$ とおき、まず $k$ を1つ決める。${AB2} となる点 $${R("A'")},\\ ${R("B'")}$ をとる。`,
    `$k>0$ なら $\\dfrac sk+\\dfrac tk=1$。$${OP}=\\dfrac sk${V("OA'")}+\\dfrac tk${V("OB'")}$ で係数の和が $1$ だから、線分 ${seg} の上。`,
    `$k$ を $0$ から $1$ まで動かす。線分 ${seg} は $${R('O')}$ から $${R('AB')}$ まで平行に動き、$\\triangle${R('OAB')}$ の内部と周になる。`];
  if (s.cond === 'par') return [
    `$s$ と $t$ が、別々に $0$ から $1$ まで動く。$${R('P')}$ はどこに集まるか。`,
    `$${V('OT')}=t${OB}$ とし、まず $t$ を決める。$s$ を $0$ から $1$ まで動かすと、$${R('P')}$ は $${R('T')}$ から $${OA}$ の分だけ動く。`,
    `$t$ を $0$ から $1$ まで動かす。この線分は $${R('OA')}$ から $${R('BC')}$ まで平行に動き、平行四辺形 $${R('OACB')}$ の内部と周になる。`];
  return [`$2s+t\\leqq1$ を満たす $${R('P')}$ は、どこに集まるか。$s+t\\leqq1$ のときと比べる。`,
    `$2s$ をひとまとまりとみたい。$s${OA}=2s\\left(\\dfrac12${OA}\\right)$ だから、$${OA}$ を半分にした $${V("OA'")}$ を使う。`,
    `$${OP}=(2s)${V("OA'")}+t${OB}$ で、$(2s)+t\\leqq1,$ $2s\\geqq0,\\ t\\geqq0$。係数の和が $1$ 以下の形になった。`,
    `$s+t\\leqq1$ のときの $${R('A')}$ を $${R("A'")}$ にかえた図形。$\\triangle${R("OA'B")}$ の内部と周になる。`];
};
MA.define({
  id: 'mC-st-region', subject: 'C', unit: '平面上のベクトル',
  title: '点の存在範囲',
  lead: `$${OP}=s${OA}+t${OB}$ で $s,\\ t$ に条件があるとき、$\\mathrm{P}$ の存在範囲を「係数の和が $1$」の形に直して求める。`,
  problem: s => `$\\triangle\\mathrm{OAB}$ と実数 $s,\\ t$ に対し、$ {${OP}=s${OA}+t${OB}}$ とする。$ {${TX[s.cond].split(',\\ ').join('},$ $ {')}}$ を満たす点 $\\mathrm{P}$ の存在範囲を求めよ。${s.cond === 'ks' ? 'ただし $k$ は $0$ 以上の定数とする。' : ''}`,
  vary: s => s.cond === 'line' ? '$t$ を $-0.4$ から $1.4$ まで（$s=1-t$ も決まる）' : s.cond === 'ks' ? '$t$（$s=k-t$ も決まる）、$k$ を $0$ から $1.4$ まで' : '$s,\\ t$（点 $\\mathrm{P}$ の位置）を $-0.4$ から $1.4$ まで',
  params: [
    { key: 'cond', type: 'choice', pick: true, label: '条件', init: 'line', options: [['line', '$s+t=1$'], ['ks', '$s+t=k$'], ['tri', '$s+t\\leqq 1$'], ['par', '$0\\leqq s,t\\leqq 1$'], ['half', '$2s+t\\leqq 1$']], onset: (v, s) => ({ st: 0, ...(v === s.cond ? {} : v === 'line' || v === 'ks' ? { t: .3 } : v === 'half' ? { s: .2, t: .3 } : { s: .4, t: .3 }) }) },
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS },
    { key: 't', label: '$t$', name: 't', min: LO, max: HI, step: .1, init: .3, marks: [0, 1] },
    { key: 's', label: '$s$', name: 's', min: LO, max: HI, step: .1, init: .4, marks: [0, 1], when: s => !tied(s) },
    { key: 'k', label: '$k$', name: 'k', min: 0, max: 1.4, step: .1, init: .7, marks: [0, 1], when: s => s.cond === 'ks' }
  ],
  normalize: s => { if (!tied(s)) return {}; const t = MA.round(MA.clamp(s.t, kk(s) - HI, kk(s) - LO), 1); return { t, s: MA.round(kk(s) - t, 1) }; },
  thumb: { cond: 'tri', st: 3 },
  plots: [
    { ratio: .7,
      view: () => { const q = [[LO, LO], [HI, LO], [HI, HI], [LO, HI]].map(v => f(...v)), r = i => [Math.min(...q.map(p => p[i])) - .25, Math.max(...q.map(p => p[i])) + .25]; return { x: r(0), y: r(1), equal: true, pad: [10, 10, 10, 10] }; },
      draw,
      handles: s => { const P = f(s.s, s.t); return [{ x: P[0], y: P[1], name: '点P', move: (x, y, s) => { const c = M.coord(A, B, x, y); return tied(s) ? { t: (c[1] + kk(s) - c[0]) / 2 } : { s: c[0], t: c[1] }; } }]; } }
  ],
  readout: s => { const on = M.inside(K(s), s.s, s.t), n = v => v < 0 ? `(${MA.num(v)})` : MA.num(v), h = s.cond === 'half'; return [
    ...(tied(s) ? [['$s$', `$${MA.num(kk(s))}-${n(s.t)}=${MA.num(s.s)}$`, C.main]] : s.cond === 'par' ? [] : [[h ? '$2s+t$' : '$s+t$', `$${h ? '2\\times ' + n(s.s) : MA.num(s.s)}+${n(s.t)}=${MA.num((h ? 2 : 1) * s.s + s.t)}$`]]),
    ['いまの点 $\\mathrm{P}$', on ? '条件を満たす' : '条件を満たさない', on ? C.max : C.gray]]; },
  points: [
    '$s+t=1$：直線 $\\mathrm{AB}$。さらに $s\\geqq 0,\\ t\\geqq 0$ なら線分 $\\mathrm{AB}$。',
    `$${TX.tri}$：三角形 $\\mathrm{OAB}$ の内部と周。`,
    `$${TX.par}$：平行四辺形の内部と周。`,
    `$2s+t\\leqq 1$ は $(2s)+t\\leqq 1$ とみて、$${OP}=(2s)\\left(\\dfrac12${OA}\\right)+t${OB}$ と直す。`
  ],
  exercises: [
    { level: '基本', q: `三角形 $\\mathrm{OAB}$ に対し、$${OP}=s${OA}+t${OB},\\ s+t=3${POS}$ とする。点 $\\mathrm{P}$ の存在範囲を求めよ。`, hint: '両辺を $3$ で割って、右辺を $1$ にする。',
      a: `$\\dfrac s3+\\dfrac t3=1$ で、$${OP}=\\dfrac s3(3${OA})+\\dfrac t3(3${OB})$。<br>$\\dfrac s3\\geqq 0,\\ \\dfrac t3\\geqq 0$ なので、$${V("OA'")}=3${OA},\\ ${V("OB'")}=3${OB}$ となる点をとると、線分 $\\mathrm{A'B'}$。` },
    { level: '基本', q: `$${OA}=(3,\\ 1),\\ ${OB}=(1,\\ 2)$ とする。$${OP}=s${OA}+t${OB},\\ 1\\leqq s\\leqq 2,\\ 0\\leqq t\\leqq 1$ のとき、点 $\\mathrm{P}$ の存在範囲の図形の頂点の座標と、その面積を求めよ。`, hint: '$s$ と $t$ を、それぞれ端の値にした4つの点が頂点。',
      a: `頂点は $(s,\\ t)=(1,0),\\ (2,0),\\ (2,1),\\ (1,1)$ のときの $(3,\\ 1),\\ (6,\\ 2),\\ (7,\\ 4),\\ (4,\\ 3)$ で、これらを頂点とする平行四辺形の内部と周。<br>$${OA},\\ ${OB}$ を2辺とする平行四辺形を $${OA}$ だけずらしたものなので、面積は $|3\\cdot 2-1\\cdot 1|=5$` },
    { level: '標準', q: `三角形 $\\mathrm{OAB}$ に対し、$${OP}=s${OA}+t${OB},\\ 3s+2t\\leqq 6${POS}$ とする。点 $\\mathrm{P}$ の存在範囲を求めよ。また、その面積は三角形 $\\mathrm{OAB}$ の何倍か。`, hint: '両辺を $6$ で割る。どちらの向きに何倍のびるか。',
      a: `$\\dfrac s2+\\dfrac t3\\leqq 1$ で、$${OP}=\\dfrac s2(2${OA})+\\dfrac t3(3${OB})$。<br>$${V("OA'")}=2${OA},\\ ${V("OB'")}=3${OB}$ とすると、三角形 $\\mathrm{OA'B'}$ の内部と周。<br>角 $\\mathrm{O}$ は共通で、2辺が $2$ 倍と $3$ 倍だから、面積は $6$ 倍。` },
    { level: '標準', q: `面積が $5$ の三角形 $\\mathrm{OAB}$ がある。$${OP}=s${OA}+t${OB},\\ 1\\leqq s+t\\leqq 2${POS}$ を満たす点 $\\mathrm{P}$ の存在範囲を求め、その面積を求めよ。`, hint: '$s+t=k$ の線分が、$k=1$ から $k=2$ まで動くと考える。',
      a: `$${V("OA'")}=2${OA},\\ ${V("OB'")}=2${OB}$ とする。線分 $\\mathrm{AB}$ が平行に動いて線分 $\\mathrm{A'B'}$ まで進むので、台形 $\\mathrm{AA'B'B}$ の内部と周。<br>三角形 $\\mathrm{OA'B'}$ の面積は $5\\times 2^2=20$。そこから三角形 $\\mathrm{OAB}$ を除いて $20-5=15$` },
    { level: '発展', q: `$${OA}=(5,\\ 0),\\ ${OB}=(-1,\\ 3)$ とする。$${OP}=s${OA}+t${OB},\\ s+t=1$ のとき、$|${OP}|$ の最小値と、そのときの $s,\\ t$ の値を求めよ。`, hint: '$\\mathrm{P}$ は直線 $\\mathrm{AB}$ の上を動く。$s=1-t$ として $t$ だけの式にする。',
      a: `$s=1-t$ から $${OP}=(5-6t,\\ 3t)$。<br>$|${OP}|^2=(5-6t)^2+9t^2=45t^2-60t+25=45\\left(t-\\dfrac23\\right)^2+5$<br>よって $t=\\dfrac23,\\ s=\\dfrac13$ のとき最小値 $\\sqrt5$。このとき $\\mathrm{P}(1,\\ 2)$ で、$${OP}$ は $${V('AB')}=(-6,\\ 3)$ に垂直。` }
  ]
});
})();
