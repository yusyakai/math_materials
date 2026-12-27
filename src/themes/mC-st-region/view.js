(() => {
const { C, num } = MA, M = MA.math['mC-st-region'];
const V = n => `\\overrightarrow{\\mathrm{${n}}}`, OA = V('OA'), OB = V('OB'), OP = V('OP'), POS = ',\\ s\\geqq 0,\\ t\\geqq 0';
const AB = s => [[s.ax, s.ay], [s.bx, s.by]], K = s => M.cond(s.cond, s.k);
const S0 = -.5, S1 = 1.5, T0 = -.5, T1 = 2;                                  // s, t を動かす範囲
const TX = { line: 's+t=1', seg: 's+t=1' + POS, k: 's+t=k', tri: 's+t\\leqq 1' + POS, par: '0\\leqq s\\leqq 1,\\ 0\\leqq t\\leqq 1', two: '2s+t\\leqq 2' + POS };
const NAME = { line: () => '直線 $\\mathrm{AB}$', seg: () => '線分 $\\mathrm{AB}$（両端を含む）', k: s => s.k === 0 ? '$\\mathrm{O}$ を通り $\\mathrm{AB}$ に平行な直線' : s.k === 1 ? '直線 $\\mathrm{AB}$' : `$\\mathrm{AB}$ に平行な直線 $\\mathrm{A'B'}$`, tri: () => '三角形 $\\mathrm{OAB}$（内部と周）', par: () => '平行四辺形 $\\mathrm{OACB}$（内部と周）', two: () => `三角形 $\\mathrm{OAB'}$（内部と周）` };
const lhs = r => r[0] && r[1] ? (r[0] === 1 ? '' : r[0]) + 's+t' : r[0] ? 's' : 't';
const rel = r => r[2] === 'in' ? `0\\leqq ${lhs(r)}\\leqq 1` : `${lhs(r)}${{ eq: '=', le: '\\leqq ', ge: '\\geqq ' }[r[2]]}${num(r[3])}`;
/** 2枚の図に共通のもの：f(s,t) が図の座標。斜めの図でも直交の図でも同じ手順でかく */
const common = (g, s, f, labels) => {
  const c = K(s), ps = c.st.map(p => f(...p)), on = M.inside(c, s.s, s.t);
  for (let i = -8; i <= 12; i++) { const o = { color: i % 2 ? '#e2e8f0' : '#cbd5e1', w: i % 2 ? 1 : 1.5 }; if (i) { g.line(f(i / 2, 0), f(i / 2, 1), o); g.line(f(0, i / 2), f(1, i / 2), o); } }
  g.line(f(0, 0), f(1, 0), { color: C.gray, w: 1.8 }); g.line(f(0, 0), f(0, 1), { color: C.gray, w: 1.8 });
  if (s.reg) {
    if (c.kind === 'poly') g.poly(ps, { fill: C.gold, fop: .3, color: C.gold, w: 4 });
    else if (c.kind === 'seg') g.seg(...ps, { color: C.gold, w: 9 });
    else {
      if (s.cond === 'k') for (let i = 1; i < Math.round(s.k * 10); i++) g.seg(f(i / 10, 0), f(0, i / 10), { color: C.gold, w: 3, op: .4 });
      g.line(...ps, { color: C.gold, w: s.cond === 'k' ? 4 : 7 });
      if (s.cond === 'k' && s.k > 0) g.seg(f(s.k, 0), f(0, s.k), { color: C.gold, w: 8 });
    }
  }
  labels.vec();
  const P = f(s.s, s.t), O = f(0, 0), U = f(s.s, 0);
  g.seg(O, U, { color: C.main, w: 7, op: .5 }); g.seg(U, P, { color: C.min, w: 4, dash: true }); g.seg(f(0, s.t), P, { color: C.main, w: 2, dash: true });
  g.pt(...P, { color: on ? C.max : '#475569', open: !on, r: 9, label: 'P', bold: true, size: 1.2, dir: 'n' });
};
/** 範囲の新しい頂点の名前 */
const extra = (g, s, f, lab) => { if (!s.reg) return; const p = (a, b, t, dir) => g.pt(...f(a, b), { color: C.gold, r: 6, label: t, bold: true, dir });
  if (s.cond === 'par') p(1, 1, lab ? 'C' : '(1, 1)', 'ne'); if (s.cond === 'two') p(0, 2, lab ? "B'" : '2', 'w'); if (s.cond === 'k' && s.k > 0 && s.k !== 1) { p(s.k, 0, lab ? "A'" : 'k', 'se'); p(0, s.k, lab ? "B'" : 'k', 'w'); } };
MA.define({
  id: 'mC-st-region', subject: 'C', unit: '平面上のベクトル',
  title: '点の存在範囲',
  lead: `$${OP}=s${OA}+t${OB}$ の $s,\\ t$ を動かして、条件を満たす $\\mathrm{P}$ が<b>どんな図形をつくるか</b>を見つけよう。`,
  params: [
    { key: 's', label: '$s$', name: 's', min: S0, max: S1, step: .1, init: .4, marks: [0, 1], when: s => !s.ab },
    { key: 't', label: '$t$', name: 't', min: T0, max: T1, step: .1, init: .3, marks: [0, 1, 2], when: s => !s.ab },
    { key: 'cond', type: 'choice', label: '条件（※ は $s\\geqq 0,\\ t\\geqq 0$ もつける）', when: s => !s.ab, init: 'tri', options: [['line', '$s+t=1$'], ['seg', '$s+t=1$ ※'], ['k', '$s+t=k$'], ['tri', '$s+t\\leqq 1$ ※'], ['par', '$0\\leqq s\\leqq 1,\\ 0\\leqq t\\leqq 1$'], ['two', '$2s+t\\leqq 2$ ※']] },
    { key: 'k', label: '$k$', name: 'k', min: 0, max: 1.5, step: .1, init: .6, marks: [0, 1], when: s => s.cond === 'k' && !s.ab },
    { key: 'ax', label: '$\\mathrm{A}$ の $x$', name: 'Aのx座標', min: 2, max: 3.5, step: .5, init: 3, when: s => s.ab },
    { key: 'ay', label: '$\\mathrm{A}$ の $y$', name: 'Aのy座標', min: -1, max: 1, step: .5, init: .5, when: s => s.ab },
    { key: 'bx', label: '$\\mathrm{B}$ の $x$', name: 'Bのx座標', min: -1, max: 1.5, step: .5, init: 1, when: s => s.ab },
    { key: 'by', label: '$\\mathrm{B}$ の $y$', name: 'Bのy座標', min: 2, max: 3, step: .5, init: 2.5, when: s => s.ab },
    { key: 'reg', type: 'toggle', label: '条件を満たす範囲を塗る', init: true },
    { key: 'ab', type: 'toggle', label: '$\\mathrm{A},\\ \\mathrm{B}$ を動かす（条件と $s,\\ t$ はそのまま）', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .7, title: `$\\mathrm{P}$ のある平面（${'$' + OA + '$'} と ${'$' + OB + '$'} の目盛り）`,
      view: s => { // A, B を動かす間は枠を固定。ふだんは P の動く範囲に合わせる
        if (s.ab) return { x: [-3.9, 8.7], y: [-2.3, 7.8], equal: true, pad: [8, 8, 8, 8] };
        const [A, B] = AB(s), q = [[S0, T0], [S1, T0], [S1, T1], [S0, T1]].map(v => M.at(A, B, ...v)), r = i => [Math.min(...q.map(p => p[i])) - .35, Math.max(...q.map(p => p[i])) + .35];
        return { x: r(0), y: r(1), equal: true, pad: [8, 8, 8, 8] }; },
      draw(g, s) {
        const [A, B] = AB(s), f = (a, b) => M.at(A, B, a, b);
        common(g, s, f, { vec() { g.arrow([0, 0], A, { color: C.main, w: 4.5 }).arrow([0, 0], B, { color: C.min, w: 4.5 }); } });
        g.text(g.ux(10), g.uy(g.fs * 1.1), M.inside(K(s), s.s, s.t) ? 'P は範囲の中' : 'P は範囲の外', { fixed: true, anchor: 'l', bold: true, size: 1.1, color: M.inside(K(s), s.s, s.t) ? C.max : '#475569' });
        g.pt(...A, { color: C.main, r: 5, label: 'A', bold: true, dir: 'se' }).pt(...B, { color: C.min, r: 5, label: 'B', bold: true, dir: 'nw' }).pt(0, 0, { r: 5, label: 'O', dir: 'sw' }); extra(g, s, f, true);
      },
      handles: s => { const [A, B] = AB(s), P = M.at(A, B, s.s, s.t); return s.ab
        ? [{ x: A[0], y: A[1], name: '点A', move: (x, y) => ({ ax: x, ay: y }) }, { x: B[0], y: B[1], name: '点B', move: (x, y) => ({ bx: x, by: y }) }]
        : [{ x: P[0], y: P[1], name: '点P', move: (x, y, s) => { const c = M.coord(...AB(s), x, y); return c ? { s: c[0], t: c[1] } : {}; } }]; } },
    { ratio: .56, title: '$s$ を横軸、$t$ を縦軸にした平面', view: { x: [-.8, 1.8], y: [-.75, 2.25], equal: true, pad: [8, 8, 8, 8] },
      draw(g, s) {
        const f = (a, b) => [a, b];
        common(g, s, f, { vec() {} }); g.axes({ x: 's', y: 't', xticks: [[1, '1']], yticks: [[1, '1'], ...(s.cond === 'two' && s.reg ? [] : [[2, '2']])] }); extra(g, s, f, false);
      },
      handles: s => s.ab ? [] : [{ x: s.s, y: s.t, name: '点(s, t)', move: (x, y) => ({ s: x, t: y }) }] }
  ],
  formula: s => { const v = x => x < 0 ? `(${num(x)})` : num(x); return `$${OP}=${num(s.s)}\\,${OA}+${v(s.t)}\\,${OB}$<br>条件 $${TX[s.cond]}$`; },
  readout: s => { const c = K(s), on = M.inside(c, s.s, s.t); return [
    ...(s.ab && c.rows.length > 2 ? [c.rows.slice(0, 1), c.rows.slice(1)] : c.rows.map(r => [r])).map(q => { // A, B を動かす間は s≧0 と t≧0 を1行にまとめ、欄を1画面に入れる
      if (q.length > 1) { const h = q.map(r => M.holds(r, s.s, s.t)); return [`$${q.map(rel).join(',\\ ')}$`, q.map((r, i) => `$${lhs(r)}=${num(M.value(r, s.s, s.t))}$ ${h[i] ? '○' : '×'}`).join('　'), h.every(Boolean) ? C.max : C.gray]; }
      const [r] = q; const h = M.holds(r, s.s, s.t); return [`$${rel(r)}$`, `$${lhs(r)}=${num(M.value(r, s.s, s.t))}$ ${h ? '○' : '×'}`, h ? C.max : C.gray]; }),
    ...s.ab ? [] : [['点 $\\mathrm{P}$', on ? '<b>範囲の中</b>' : '範囲の外', on ? C.max : C.gray]], ['範囲', s.reg ? NAME[s.cond](s) : '？', C.gold]]; },
  questions: [
    { q: '範囲の色を消してある。$s+t=1$ となる $s,\\ t$ の組を、<b>負の数も混ぜて</b>5組選び、$\\mathrm{P}$ を置いてみよう。置く前に、$\\mathrm{P}$ がどう並ぶかを予想しよう。', set: { cond: 'line', reg: false, ab: false, s: .3, t: .7 },
      a: `すべて直線 $\\mathrm{AB}$ の上に並ぶ。$s=1-t$ を入れると $${OP}=${OA}+t(${OB}-${OA})=${OA}+t\\,${V('AB')}$ となり、$\\mathrm{A}$ から $${V('AB')}$ の向きに $t$ 倍だけ進んだ点だから。$t<0$ なら $\\mathrm{A}$ の手前側、$t>1$ なら $\\mathrm{B}$ の先に出る。間にとどめる条件が $s\\geqq 0,\\ t\\geqq 0$。`, show: { cond: 'line', reg: true, s: -.3, t: 1.3 } },
    { q: '$k$ を $0$ から $1$ までゆっくり大きくする。直線 $s+t=k$ の傾きは変わるだろうか。また、直線のうち $s\\geqq 0,\\ t\\geqq 0$ の部分（太い所）が通ったあとは、どんな図形になるだろう。', set: { cond: 'k', k: 0, reg: true, ab: false },
      a: `傾きは変わらず、$\\mathrm{AB}$ に平行なまま $\\mathrm{O}$ から離れていく。太い所は、$${V("OA'")}=k${OA},\\ ${V("OB'")}=k${OB}$ となる線分 $\\mathrm{A'B'}$。$k=0$ の点 $\\mathrm{O}$ から $k=1$ の線分 $\\mathrm{AB}$ まで積み重なると、三角形 $\\mathrm{OAB}$ が塗られる。だから $s+t\\leqq 1,\\ s\\geqq 0,\\ t\\geqq 0$ は三角形になる。`, show: { cond: 'k', k: 1 } },
    { q: '条件を $2s+t\\leqq 2,\\ s\\geqq 0,\\ t\\geqq 0$ に変える。三角形 $\\mathrm{OAB}$ は、$\\mathrm{A}$ の側と $\\mathrm{B}$ の側のどちらへ広がるだろう。係数の $2$ は $s$ についている。', set: { cond: 'two', reg: false, ab: false, s: .4, t: .3 },
      a: `$\\mathrm{B}$ の側へ $2$ 倍に広がる。$t=0$ とすると $s\\leqq 1$、$s=0$ とすると $t\\leqq 2$ だから、伸びるのは $${OB}$ の向き。係数が大きい文字ほど、動ける幅は<b>小さく</b>なる。両辺を $2$ で割ると $s+\\dfrac t2\\leqq 1$ で、$${OP}=s${OA}+\\dfrac t2(2${OB})$ と書ける。頂点は $\\mathrm{O},\\ \\mathrm{A},\\ \\mathrm{B'}$（$${V("OB'")}=2${OB}$）。`, show: { cond: 'two', reg: true } },
    { q: '今度は $s,\\ t$ をとめて、$\\mathrm{A},\\ \\mathrm{B}$ を動かす。$\\mathrm{P}$ が範囲の外へ出てしまうことはあるだろうか。$st$ 平面の図と見比べて、理由を説明しよう。', set: { cond: 'tri', reg: true, ab: true, s: .6, t: .3 },
      a: `ない。中か外かは $s,\\ t$ の値だけで決まり、$st$ 平面の図は $\\mathrm{A},\\ \\mathrm{B}$ を動かしても変わらない。左の図は、直交座標の目盛りを $${OA},\\ ${OB}$ に合わせてゆがめたもの。直線は直線に、平行な線は平行な線にうつる。ただし $${OA}$ と $${OB}$ が平行だと目盛りが1本の直線につぶれ、三角形や平行四辺形は作れない。`, show: { cond: 'tri', reg: true, ab: true, ax: 3.5, ay: 1, bx: 1.5, by: 2 } }
  ],
  explain: `<h3>$(s,\\ t)$ は斜めの目盛りで読んだ座標</h3><p>$${OA}$ と $${OB}$ が $\\vec{0}$ でなく平行でもないとき、平面上のどの点も $${OP}=s${OA}+t${OB}$ とただ1通りに表せる。$(s,\\ t)$ は $${OA},\\ ${OB}$ を1目盛りとする<b>斜交座標</b>と考えてよい。直交座標で $s+t\\leqq 1,\\ s\\geqq 0,\\ t\\geqq 0$ が三角形になるのだから、斜めの目盛りでも三角形になる。</p>
<h3>基本の4つ</h3><table><tr><th>条件</th><th>$\\mathrm{P}$ の存在範囲</th></tr><tr><td>$s+t=1$</td><td>直線 $\\mathrm{AB}$</td></tr><tr><td>$${TX.seg}$</td><td>線分 $\\mathrm{AB}$</td></tr><tr><td>$${TX.tri}$</td><td>三角形 $\\mathrm{OAB}$ の内部と周</td></tr><tr><td>$${TX.par}$</td><td>平行四辺形 $\\mathrm{OACB}$ の内部と周（$${V('OC')}=${OA}+${OB}$）</td></tr></table>
<h3>右辺を1に直す</h3><p>$s+t=k\\ (k\\neq 0)$ は、両辺を $k$ で割って $\\dfrac sk+\\dfrac tk=1$ とする。$$${OP}=\\frac sk(k${OA})+\\frac tk(k${OB})$$ だから、$k${OA},\\ k${OB}$ の終点 $\\mathrm{A'},\\ \\mathrm{B'}$ を通る直線になる。係数のついた $2s+t\\leqq 2$ も、右辺を $1$ にしてから、係数をベクトルの側に移す。</p>
<h3>頂点を早く見つける</h3><p>$t=0$ として $s$ の端、$s=0$ として $t$ の端を求めると、斜めの目盛りの上の頂点が分かる。$2s+t=2$ なら $(1,\\ 0)$ と $(0,\\ 2)$。</p>
<h3>つまずきやすい所</h3><ul><li>$s+t\\leqq 1$ だけでは三角形にならない。$s\\geqq 0,\\ t\\geqq 0$ がないと、直線 $\\mathrm{AB}$ で分けた $\\mathrm{O}$ の側全体になる。</li><li>$2s$ だから $${OA}$ を2倍、とするのは逆。$s$ の動ける幅は半分になる。</li><li>$0\\leqq s\\leqq 1,\\ 0\\leqq t\\leqq 1$ では $s+t$ が $2$ まで大きくなれる。三角形ではなく平行四辺形。</li></ul>`,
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
