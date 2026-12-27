(() => {
const { C } = MA, M = MA.math['mC-st-region'];
const V = n => `\\overrightarrow{\\mathrm{${n}}}`, OA = V('OA'), OB = V('OB'), OP = V('OP'), POS = ',\\ s\\geqq 0,\\ t\\geqq 0';
const AB = s => [[s.ax, s.ay], [s.bx, s.by]], K = s => M.cond(s.cond, s.k);
const S0 = -.5, S1 = 1.5, T0 = -.5, T1 = 2;                                  // s, t を動かす範囲
const TX = { line: 's+t=1', ks: 's+t=k' + POS, tri: 's+t\\leqq 1' + POS, par: '0\\leqq s\\leqq 1,\\ 0\\leqq t\\leqq 1', two: '2s+t\\leqq 2' + POS };
const NAME = { line: () => '直線 $\\mathrm{AB}$', ks: s => s.k === 0 ? '点 $\\mathrm{O}$ だけ' : s.k === 1 ? '線分 $\\mathrm{AB}$' : `線分 $\\mathrm{A'B'}$（$\\mathrm{AB}$ に平行）`, tri: () => '三角形 $\\mathrm{OAB}$ の内部と周', par: () => '平行四辺形 $\\mathrm{OACB}$ の内部と周', two: () => `三角形 $\\mathrm{OAB'}$ の内部と周` };
/** 2枚の図に共通のもの：f(s,t) が図の座標。斜めの図でも直交の図でも同じ手順でかく */
const common = (g, s, f, vec) => {
  const c = K(s), ps = c.st.map(p => f(...p)), on = M.inside(c, s.s, s.t);
  for (let i = -4; i <= 6; i++) if (i) { const o = { color: '#dbe3ee', w: 1.3 }; g.line(f(i, 0), f(i, 1), o); g.line(f(0, i), f(1, i), o); }
  g.line(f(0, 0), f(1, 0), { color: C.gray, w: 1.8 }); g.line(f(0, 0), f(0, 1), { color: C.gray, w: 1.8 });
  if (s.reg) g.secret(g => {
    if (c.kind === 'poly') g.poly(ps, { fill: C.gold, fop: .3, color: C.gold, w: 4 });
    else if (c.kind === 'line') g.line(...ps, { color: C.gold, w: 7 });
    else { for (let i = 1; i < Math.round(s.k * 10); i++) g.seg(f(i / 10, 0), f(0, i / 10), { color: C.gold, w: 3, op: .4 }); if (s.k) g.seg(...ps, { color: C.gold, w: 9 }); }
  });
  vec();
  const P = f(s.s, s.t), O = f(0, 0), U = f(s.s, 0);
  g.seg(O, U, { color: C.main, w: 7, op: .5 }); g.seg(U, P, { color: C.min, w: 4, dash: true }); g.seg(f(0, s.t), P, { color: C.main, w: 2, dash: true });
  g.pt(...P, { color: on ? C.max : '#475569', open: !on, r: 9, label: 'P', bold: true, size: 1.2, dir: 'n' });
};
/** 範囲の新しい頂点の名前 */
const extra = (g, s, f, lab) => { if (!s.reg) return; const p = (a, b, t, dir) => g.secret(g => g.pt(...f(a, b), { color: C.gold, r: 6, label: t, bold: true, dir }));
  if (s.cond === 'par' && lab) p(1, 1, 'C', 'ne'); if (s.cond === 'two') p(0, 2, lab ? "B'" : '2', 'w'); if (s.cond === 'ks' && s.k > 0 && s.k !== 1) { p(s.k, 0, lab ? "A'" : 'k', 'se'); p(0, s.k, lab ? "B'" : 'k', 'w'); } };
MA.define({
  id: 'mC-st-region', subject: 'C', unit: '平面上のベクトル',
  title: '点の存在範囲',
  lead: `$${OP}=s${OA}+t${OB}$ の $s,\\ t$ を動かして、条件を満たす $\\mathrm{P}$ が<b>どんな図形をつくるか</b>を見つけよう。`,
  problem: s => `$\\triangle\\mathrm{OAB}$ と実数 $s,\\ t$ に対し、$ {${OP}=s${OA}+t${OB}}$ とする。$ {${TX[s.cond].split(',\\ ').join('},$ $ {')}}$ のとき、点 $\\mathrm{P}$ の存在範囲を求めよ。${s.cond === 'ks' ? 'ただし $k$ は $0$ 以上の定数とする。' : ''}`,
  vary: s => s.ab ? '点 $\\mathrm{A},\\ \\mathrm{B}$ の位置（$s,\\ t$ の値と条件はそのまま）' : `${s.cond === 'ks' ? '$k$（$0$〜$1.5$）、' : ''}$s$（$-0.5$〜$1.5$）、$t$（$-0.5$〜$2$）`,
  params: [
    { key: 'cond', type: 'choice', pick: true, label: '条件', init: 'tri', options: [['line', '$s+t=1$'], ['ks', '$s+t=k$'], ['tri', '$s+t\\leqq 1$'], ['par', '$0\\leqq s,t\\leqq 1$'], ['two', '$2s+t\\leqq 2$']] },
    { key: 'k', label: '$k$', name: 'k', min: 0, max: 1.5, step: .1, init: .7, marks: [0, 1], when: s => s.cond === 'ks' && !s.ab },
    { key: 's', label: '$s$', name: 's', min: S0, max: S1, step: .1, init: .4, marks: [0, 1], when: s => !s.ab },
    { key: 't', label: '$t$', name: 't', min: T0, max: T1, step: .1, init: .3, marks: [0, 1, 2], when: s => !s.ab },
    { key: 'ax', label: '$\\mathrm{A}$ の $x$', name: 'Aのx座標', min: 2, max: 3.5, step: .5, init: 3, when: s => s.ab },
    { key: 'ay', label: '$\\mathrm{A}$ の $y$', name: 'Aのy座標', min: -1, max: 1, step: .5, init: .5, when: s => s.ab },
    { key: 'bx', label: '$\\mathrm{B}$ の $x$', name: 'Bのx座標', min: -1, max: 1.5, step: .5, init: 1, when: s => s.ab },
    { key: 'by', label: '$\\mathrm{B}$ の $y$', name: 'Bのy座標', min: 2, max: 3, step: .5, init: 2.5, when: s => s.ab },
    { key: 'reg', type: 'toggle', label: '条件を満たす範囲を塗る', init: true },
    { key: 'ab', type: 'toggle', label: '$\\mathrm{A},\\ \\mathrm{B}$ を動かし、$st$ 平面と比べる', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .74,
      view: s => { // A, B を動かす間は枠を固定。ふだんは P の動く範囲に合わせる
        if (s.ab) return { x: [-3.9, 8.7], y: [-2.3, 7.8], equal: true, pad: [8, 8, 8, 8] };
        const [A, B] = AB(s), q = [[S0, T0], [S1, T0], [S1, T1], [S0, T1]].map(v => M.at(A, B, ...v)), r = i => [Math.min(...q.map(p => p[i])) - .35, Math.max(...q.map(p => p[i])) + .35];
        return { x: r(0), y: r(1), equal: true, pad: [8, 8, 8, 8] }; },
      draw(g, s) {
        const [A, B] = AB(s), f = (a, b) => M.at(A, B, a, b);
        common(g, s, f, () => g.arrow([0, 0], A, { color: C.main, w: 4.5 }).arrow([0, 0], B, { color: C.min, w: 4.5 }));
        g.pt(...A, { color: C.main, r: 5, label: 'A', bold: true, dir: 'se' }).pt(...B, { color: C.min, r: 5, label: 'B', bold: true, dir: 'nw' }).pt(0, 0, { r: 5, label: 'O', dir: 'sw' }); extra(g, s, f, true);
      },
      handles: s => { const [A, B] = AB(s), P = M.at(A, B, s.s, s.t); return s.ab
        ? [{ x: A[0], y: A[1], name: '点A', move: (x, y) => ({ ax: x, ay: y }) }, { x: B[0], y: B[1], name: '点B', move: (x, y) => ({ bx: x, by: y }) }]
        : [{ x: P[0], y: P[1], name: '点P', move: (x, y, s) => { const c = M.coord(...AB(s), x, y); return c ? { s: c[0], t: c[1] } : {}; } }]; } },
    { ratio: .56, when: s => s.ab, title: '$st$ 平面（横軸 $s$、縦軸 $t$）', view: { x: [-.8, 1.8], y: [-.75, 2.25], equal: true, pad: [8, 8, 8, 8] },
      draw(g, s) {
        const f = (a, b) => [a, b];
        common(g, s, f, () => {}); g.axes({ x: 's', y: 't', xticks: [[1, '1']], yticks: [[1, '1']] }); extra(g, s, f, false);
      } }
  ],
  readout: s => { const on = M.inside(K(s), s.s, s.t); return [
    ['$\\mathrm{P}$ の存在範囲', s.reg ? NAME[s.cond](s) : '？', C.gold],
    ['いまの点 $\\mathrm{P}$', on ? '条件を満たす' : '条件を満たさない', on ? C.max : C.gray]]; },
  points: [
    '$s+t=1$：直線 $\\mathrm{AB}$。さらに $s\\geqq 0,\\ t\\geqq 0$ なら線分 $\\mathrm{AB}$。',
    `$${TX.tri}$：三角形 $\\mathrm{OAB}$ の内部と周。`,
    `$${TX.par}$：平行四辺形の内部と周。`,
    '右辺が $1$ でないときは、両辺を割って<b>右辺を $1$ にし</b>、係数をベクトルの側へ移す。'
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
