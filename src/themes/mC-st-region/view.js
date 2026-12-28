(() => {
const { C } = MA, M = MA.math['mC-st-region'];
const V = n => `\\overrightarrow{\\mathrm{${n}}}`, OA = V('OA'), OB = V('OB'), OP = V('OP'), POS = ',\\ s\\geqq 0,\\ t\\geqq 0';
const A = [3, .5], B = [1, 2.5], O = [0, 0], LO = -.4, HI = 1.4, K = s => M.cond(s.cond, s.k), tied = s => s.cond === 'line' || s.cond === 'ks';   // tied：s+t の値が決まっていて、t を動かすと s も決まる
const f = (a, b) => M.at(A, B, a, b), kk = s => s.cond === 'ks' ? s.k : 1;
const TX = { line: 's+t=1', ks: 's+t=k' + POS, tri: 's+t\\leqq 1' + POS, par: '0\\leqq s\\leqq 1,\\ 0\\leqq t\\leqq 1', half: '2s+t\\leqq 1' + POS };
const NAME = { line: () => '直線 $\\mathrm{AB}$', ks: s => s.k === 0 ? '点 $\\mathrm{O}$ だけ' : s.k === 1 ? '線分 $\\mathrm{AB}$' : `線分 $\\mathrm{A'B'}$（$\\mathrm{AB}$ に平行）`, tri: () => '$\\triangle\\mathrm{OAB}$ の内部と周', par: () => '平行四辺形 $\\mathrm{OACB}$ の内部と周', half: () => `$\\triangle\\mathrm{OA'B}$ の内部と周（$\\mathrm{A'}$ は $\\mathrm{OA}$ の中点）` };
const draw = (g, s) => {
  const c = K(s), ps = c.st.map(p => f(...p)), on = M.inside(c, s.s, s.t), P = f(s.s, s.t), T = f(0, s.t), poly = c.kind === 'poly', z = g.fs / 18, k = kk(s);
  const lab = (v, i, j, w, o) => g.text(v[0], v[1], w, { fixed: true, bold: true, dx: i * z, dy: -j * z, ...o });
  g.line(O, A, { color: '#94a3b8', w: 1.4 }).line(O, B, { color: '#94a3b8', w: 1.4 });
  if (s.reg) g.secret(g => {
    if (poly) g.poly(ps, { fill: C.gold, fop: .28, color: C.gold, w: 3.5 });
    else if (c.kind === 'line') g.line(...ps, { color: C.gold, w: 7 });
    else { for (let i = 1; i < Math.round(k * 10); i++) g.seg(f(i / 10, 0), f(0, i / 10), { color: C.gold, w: 3, op: .4 }); if (k) g.seg(...ps, { color: C.gold, w: 9 }); }
  });
  g.seg(A, B, { color: C.ink, w: 1.8 });
  g.arrow(O, A, { color: C.main, w: 4 }).arrow(O, B, { color: C.min, w: 4 });
  // t を固定したとき P が動ける所
  const r = poly && M.slice(c, s.t); if (r) g.seg(f(r[0], s.t), f(r[1], s.t), { color: C.max, w: 10, op: .45 });
  g.seg(f(s.s, 0), P, { color: C.gray, w: 1.8, dash: true });
  g.seg(O, T, { color: C.min, w: 7, op: .55 }).seg(T, P, { color: C.main, w: 4 });
  // 名前。A は OA の下、B は OB の左。A′・B′ が近いときは、A′ と反対の側へずらす
  const a1 = s.cond === 'ks' && k > 0 && k !== 1 ? k : s.cond === 'half' ? .5 : 0, sd = a1 > 1 ? -1 : 1;
  g.pt(...A, { color: C.main, r: 5 }).pt(...B, { color: C.min, r: 5 }).pt(0, 0, { r: 5 });
  const ln = s.cond === 'line', low = s.t < 0 ? -1 : 1, room = a1 * Math.hypot(...A) * g.kx > 34 * z; // 直線 AB を塗るときは、直線に乗らない側へ
  lab(A, ln ? -9 : 15 * sd, ln ? -23 : -20, 'A', { color: C.main }); lab(O, 13, -17, 'O', {}); lab(B, sd > 0 && !ln ? -14 : -24, sd > 0 && !ln ? 17 : -3, 'B', { color: C.min });
  if (s.reg) g.secret(g => { const v = (a, b, i, j, w) => { g.pt(...f(a, b), { color: C.gold, r: 6 }); if (room || w === 'C') lab(f(a, b), i, j, w, { color: C.gold }); };
    if (a1) v(a1, 0, -12 * sd, -20, "A'"); if (s.cond === 'ks' && a1) v(0, k, sd > 0 ? -25 : -14, sd > 0 ? -3 : 17, "B'"); if (s.cond === 'par') v(1, 1, 16, 14, 'C'); });
  g.pt(...P, { color: on ? C.max : '#475569', open: !on, r: 9 }); lab(P, 17, 19 * low, 'P', { color: on ? C.max : '#475569', size: 1.2 });
};
MA.define({
  id: 'mC-st-region', subject: 'C', unit: '平面上のベクトル',
  title: '点の存在範囲',
  lead: `$${OP}=s${OA}+t${OB}$ の $s,\\ t$ を動かして、条件を満たす $\\mathrm{P}$ が<b>どんな図形をつくるか</b>を見つけよう。`,
  problem: s => `$\\triangle\\mathrm{OAB}$ と実数 $s,\\ t$ に対し、$ {${OP}=s${OA}+t${OB}}$ とする。$ {${TX[s.cond].split(',\\ ').join('},$ $ {')}}$ を満たす点 $\\mathrm{P}$ の存在範囲を求めよ。${s.cond === 'ks' ? 'ただし $k$ は $0$ 以上の定数とする。' : ''}`,
  vary: s => s.cond === 'line' ? '$t$ を $-0.4$ から $1.4$ まで（$s=1-t$ も決まる）' : s.cond === 'ks' ? '$t$（$s=k-t$ も決まる）、$k$ を $0$ から $1.4$ まで' : '$t$（太い線の位置）、$s$（太い線の上の $\\mathrm{P}$ の位置）を $-0.4$ から $1.4$ まで',
  params: [
    { key: 'cond', type: 'choice', pick: true, label: '条件', init: 'tri', options: [['line', '$s+t=1$'], ['ks', '$s+t=k$'], ['tri', '$s+t\\leqq 1$'], ['par', '$0\\leqq s,t\\leqq 1$'], ['half', '$2s+t\\leqq 1$']] },
    { key: 't', label: '$t$', name: 't', min: LO, max: HI, step: .1, init: .3, marks: [0, 1] },
    { key: 's', label: '$s$', name: 's', min: LO, max: HI, step: .1, init: .4, marks: [0, 1], when: s => !tied(s) },
    { key: 'k', label: '$k$', name: 'k', min: 0, max: 1.4, step: .1, init: .7, marks: [0, 1], when: s => s.cond === 'ks' },
    { key: 'reg', type: 'toggle', label: '$\\mathrm{P}$ の存在範囲を塗る', init: false }
  ],
  normalize: s => { if (!tied(s)) return {}; const t = MA.round(MA.clamp(s.t, kk(s) - HI, kk(s) - LO), 1); return { t, s: MA.round(kk(s) - t, 1) }; },
  thumb: { cond: 'tri', reg: true },
  plots: [
    { ratio: .78,
      view: () => { const q = [[LO, LO], [HI, LO], [HI, HI], [LO, HI]].map(v => f(...v)), r = i => [Math.min(...q.map(p => p[i])) - .25, Math.max(...q.map(p => p[i])) + .25]; return { x: r(0), y: r(1), equal: true, pad: [10, 10, 10, 10] }; },
      draw,
      handles: s => { const P = f(s.s, s.t); return [{ x: P[0], y: P[1], name: '点P', move: (x, y, s) => { const c = M.coord(A, B, x, y); return tied(s) ? { t: (c[1] + kk(s) - c[0]) / 2 } : { s: c[0], t: c[1] }; } }]; } }
  ],
  readout: s => { const on = M.inside(K(s), s.s, s.t), n = v => v < 0 ? `(${MA.num(v)})` : MA.num(v), h = s.cond === 'half'; return [
    ...(tied(s) ? [['$s$', `$${MA.num(kk(s))}-${n(s.t)}=${MA.num(s.s)}$`, C.main]] : s.cond === 'par' ? [] : [[h ? '$2s+t$' : '$s+t$', `$${h ? '2\\times ' + n(s.s) : MA.num(s.s)}+${n(s.t)}=${MA.num((h ? 2 : 1) * s.s + s.t)}$`]]),
    ['いまの点 $\\mathrm{P}$', on ? '条件を満たす' : '条件を満たさない', on ? C.max : C.gray],
    ...(s.reg ? [['$\\mathrm{P}$ の存在範囲', NAME[s.cond](s), C.gold]] : [])]; },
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
