(() => {
const { C, num } = MA, M = MA.math['mC-space-plane'];
const V = n => `\\overrightarrow{\\mathrm{${n}}}`, OA = V('OA'), OB = V('OB'), OC = V('OC'), OP = V('OP'), OQ = V('OQ');
const R = s => M.solve(s.s, s.t, s.u), cam = s => MA.cam(s.az * Math.PI / 180, M.EL);
const KC = [C.main, C.max, C.min], sg = v => (v > 0 ? '+' : '') + num(v), INK = '#334155';
const lin = (a, L = [OA, OB, OC]) => a.map((v, i) => (i && !/^-/.test(v) ? '+' : '') + v + L[i]).join('');
const inside = (g, [x, y]) => { const X = g.X(x), Y = g.Y(y), e = 10 * g.u; return X > Math.min(g.X(g.x0), g.X(g.x1)) + e && X < Math.max(g.X(g.x0), g.X(g.x1)) - e && Y > Math.min(g.Y(g.y0), g.Y(g.y1)) + e && Y < Math.max(g.Y(g.y0), g.Y(g.y1)) - e; };
const steps = s => [M.O, M.at(s.s, 0, 0), M.at(s.s, s.t, 0), M.at(s.s, s.t, s.u)];
const solidView = s => { const p = cam(s), q = M.BOX.map(p), x = q.map(v => v[0]), y = q.map(v => v[1]); return { x: [Math.min(...x) - .2, Math.max(...x) + .2], y: [Math.min(...y) - .2, Math.max(...y) + .2], equal: true, pad: [10, 10, 10, 10] }; };
const drawSolid = (g, s) => {
  const r = R(s), p = cam(s), f = v => p(v).slice(0, 2), w = p(M.n)[2], on = r.pos === 1; // w>0：O のない側から見ている
  const back = [], front = [], put = (a, b, o) => { for (const [x, y, d] of M.split(a, b)) (d * w < -1e-9 ? back : front).push([f(x), f(y), o]); };
  const st = steps(s);
  for (const v of [M.A, M.B, M.C]) put(M.O, v, { color: '#64748b', w: 2.2 });
  if (s.q && r.Q) { const far = r.k > 0 && r.k >= 1 ? r.P : r.Q; if (inside(g, f(far))) { put(M.O, far, { color: C.accent, w: 2.4 }); if (r.k < 0) put(M.O, r.P, { color: C.accent, w: 2.4 }); } else put(M.O, r.P, { color: C.accent, w: 2.4 }); }
  st.slice(1).forEach((b, i) => put(st[i], b, { color: KC[i], w: 5 }));
  if (!on) put(r.P, r.H, { color: INK, w: 2.4, dash: '3 5' });
  for (const [a, b, o] of back) g.seg(a, b, { ...o, w: o.w * .75, dash: o.dash || true });
  g.poly(M.PATCH.map(f), { fill: C.gold, fop: .1, color: C.gold, w: 1.2 });
  g.poly([M.A, M.B, M.C].map(f), { fill: C.gold, fop: .32, color: C.gold, w: 3.6 });
  for (const [a, b, o] of front) g.seg(a, b, o);
  [['O', M.O, 'nw'], ['A', M.A, 'w'], ['B', M.B, 'e'], ['C', M.C, 'n']].forEach(([l, v, dir]) => g.pt(...f(v), { r: 5, color: l === 'O' ? INK : C.gold, label: l, dir, bold: true }));
  if (!on) g.pt(...f(r.H), { r: 3.5, color: INK });
  if (s.q && r.Q && !on && inside(g, f(r.Q))) g.pt(...f(r.Q), { r: 7, color: C.accent, label: 'Q', bold: true });
  g.pt(...f(r.P), { r: 9, color: on ? C.accent : INK, open: !on, label: 'P', bold: true, size: 1.2 });
};
const drawSide = (g, s) => {
  const r = R(s), f = M.side, P = f(r.P), on = r.pos === 1, st = steps(s).map(f);
  for (const k of [-1, 0, .5, 1.5, 2, 3]) { const y = M.D * (k - 1); g.hline(y, { color: '#cbd5e1', w: 1.4, dash: true }); g.secret(g => g.text(5.5, y, `和 ${num(k)}`, { fixed: true, anchor: 'r', dx: 0, dy: -g.fs * .55, size: .8, color: '#64748b' })); }
  g.hline(0, { color: C.gold, w: 3 }); g.seg(f(M.C), f(M.A), { color: C.gold, w: 9 });
  for (const v of [M.A, M.B, M.C]) g.seg(f(M.O), f(v), { color: '#94a3b8', w: 2 });
  if (s.q && r.line !== 'none') g.line(f(M.O), P, { color: C.accent, w: 2.2 });
  st.slice(1).forEach((b, i) => g.seg(st[i], b, { color: KC[i], w: 5 }));
  st.slice(1, 3).forEach((b, i) => g.pt(...b, { r: 3.5, color: KC[i] }));
  if (!on) { g.seg(P, [P[0], 0], { color: INK, w: 2.4, dash: '3 5' }); g.secret(g => g.text(P[0], P[1] / 2, sg(r.d), { color: INK, bold: true, dir: P[0] > 3.5 ? 'w' : 'e' })); }
  [['O', M.O, 's'], ['A', M.A, 'se'], ['B', M.B, 'n'], ['C', M.C, 'nw']].forEach(([l, v, dir]) => g.pt(...f(v), { r: 5, color: l === 'O' ? INK : C.gold, label: l, dir, bold: true }));
  if (s.q && r.Q && !on && inside(g, f(r.Q))) g.pt(...f(r.Q), { r: 7, color: C.accent, label: 'Q', bold: true });
  g.pt(...P, { r: 9, color: on ? C.accent : INK, open: !on, label: 'P', bold: true, size: 1.2 });
  g.text(g.ux(g.X(-4.6)), 0, '平面 ABC', { fixed: true, anchor: 'l', dy: g.fs * .95, color: '#8a5a00', bold: true, size: .9 });
};
const SL = (key, l, init) => ({ key, label: `$${key}$（$${l}$ の係数）`, name: key, min: M.LO, max: M.HI, step: .1, init, marks: [0, 1], when: s => s.mv === 'c' });
MA.define({
  id: 'mC-space-plane', subject: 'C', unit: '空間のベクトル',
  title: '点が平面ABC上にある条件',
  lead: `$${OP}=s${OA}+t${OB}+u${OC}$ の $s,\\ t,\\ u$ を動かして、$\\mathrm{P}$ が<b>平面 $\\mathrm{ABC}$ に乗る瞬間</b>をさがそう。`,
  params: [
    { key: 'mv', type: 'choice', label: '動かすもの', init: 'c', options: [['c', '係数 $s,\\ t,\\ u$'], ['v', '見る向き']] },
    SL('s', OA, .3), SL('t', OB, .4), SL('u', OC, .7),
    { key: 'az', label: '見る向き', name: '見る向き', min: -90, max: 90, step: 5, init: 20, when: s => s.mv === 'v', marks: [[-45, '真横'], [0, 'A側'], [90, 'B側']], show: v => `${v}^{\\circ}` },
    { key: 'q', type: 'toggle', label: '直線 $\\mathrm{OP}$ と平面 $\\mathrm{ABC}$ の交点 $\\mathrm{Q}$', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .55, title: '見取り図（破線は平面の向こう側）', view: solidView, draw: drawSolid },
    { ratio: .55, title: '平面を真横から見た図', view: { x: [-4.7, 5.7], y: [-5.2, 4.3], equal: true, pad: [8, 8, 8, 8] }, draw: drawSide }
  ],
  thumb: { s: .3, t: .4, u: .7, az: 20, q: true }, thumbPlot: 0,
  formula: s => `$${OP}=${lin([s.s, s.t, s.u].map(v => num(v)))}$`,
  readout: s => { const r = R(s), l = [
    ['和と符号つき距離', `和 $${num(r.k)}$、距離 $${sg(r.d)}$`, r.pos === 1 ? C.accent : undefined]];
    if (s.q) l.push(['$\\mathrm{Q}$', r.line === 'none' ? '$\\mathrm{P}=\\mathrm{O}$ で直線が決まらない' : r.line === 'par' ? 'なし（直線 $\\mathrm{OP}$ は平面に平行）' : r.pos === 1 ? '$\\mathrm{P}$ と同じ点' : `$${OQ}=${lin(r.q.map(v => MA.frac(v)))}$`, C.accent]);
    return l; },
  cases: s => { const r = R(s), k = r.pos === 0 ? 0 : r.pos === 2 ? 3 : r.tri === 2 ? 2 : 1; return [['s+t+u<1', '平面より $\\mathrm{O}$ のある側'], ['s+t+u=1', '負がない：三角形の内部・周上'], ['s+t+u=1', '負がある：平面上で三角形の外'], ['s+t+u>1', '平面より $\\mathrm{O}$ のない側']].map(([a, then], i) => ({ when: `$${a}$`, then, on: i === k })); },
  questions: [
    { q: '$s=0.3,\\ t=0.4$ のまま、$u$ だけを左端から右端まで動かす。$\\mathrm{P}$ は平面 $\\mathrm{ABC}$ を何回通るだろう。通るときの $u$ はいくつだろう。「結果をかくす」を押し、予想してから動かそう。', set: { s: .3, t: .4, u: -.5, mv: 'c', az: 20, q: false },
      a: '1回だけ、$u=0.3$ のとき。$u$ を増やすと $\\mathrm{P}$ は $\\mathrm{OC}$ と平行にまっすぐ進み、平面に一定の割合で近づいて、通り抜ける。平面に乗るのは $0.3+0.4+u=1$ となる所。', show: { s: .3, t: .4, u: .3 } },
    { q: '見取り図だけを見て、$\\mathrm{P}$ が平面の上にあるかどうかを判断できるだろうか。「結果をかくす」を押してから、見る向きをいろいろ変えて、いちばん判断しやすい向きをさがそう。', set: { s: .4, t: .3, u: .1, mv: 'v', az: 20, q: false },
      a: `見取り図で $\\mathrm{P}$ が三角形に重なって見えても、平面の上とは限らない。見る向きを $-45^{\\circ}$ にすると、平面が1本の線に見え、$\\mathrm{P}$ が線から外れていることがはっきりする。2枚目の図は、このように平面を真横から見たもの（同じ向きの図を回したもの）。`, show: { s: .4, t: .3, u: .1, mv: 'v', az: -45 } },
    { q: '2枚目の図で、$s$ を $0.1$ 増やしたとき、$t$ を $0.1$ 増やしたとき、$u$ を $0.1$ 増やしたときの、$\\mathrm{P}$ の高さの変わり方を、「結果をかくす」を押してから比べよう。何が分かるだろう。それはなぜだろう。', set: { s: .2, t: .2, u: .2, q: false },
      a: '高さの変わり方は3つとも同じ（$0.2$ ずつ上がる）。$\\mathrm{A},\\ \\mathrm{B},\\ \\mathrm{C}$ はどれも平面の上にあり、$\\mathrm{O}$ から測った高さが等しいから。だから $\\mathrm{P}$ の高さは、$s,\\ t,\\ u$ の1つ1つではなく<b>和だけ</b>で決まる。', show: { s: .5, t: .3, u: .2 } },
    { q: '$s:t:u$ の比を変えずに $\\mathrm{P}$ を動かすと、$\\mathrm{P}$ は直線 $\\mathrm{OP}$ の上を動く。$s=0.3,\\ t=0.4,\\ u=0.7$ のとき、この直線は平面のどこを通るだろう。また、平面と交わらないのはどんなときだろう。', set: { s: .3, t: .4, u: .7, q: false },
      a: `和は $1.4$ なので、全体を $1.4$ で割って和を $1$ にする。$${OQ}=\\dfrac{3}{14}${OA}+\\dfrac{4}{14}${OB}+\\dfrac{7}{14}${OC}$。和が $0$（$\\mathrm{P}$ は $\\mathrm{O}$ と異なる）のときは $1$ にできず、直線 $\\mathrm{OP}$ は平面に平行になる（例：$s=0.5,\\ t=-0.3,\\ u=-0.2$）。`, show: { s: .5, t: -.3, u: -.2, q: true } }
  ],
  explain: `<h3>和が 1 になる理由</h3><p>$\\mathrm{P}$ が平面 $\\mathrm{ABC}$ 上にあることは、$${V('CP')}=s${V('CA')}+t${V('CB')}$ となる実数 $s,\\ t$ があることと同じ。始点を $\\mathrm{O}$ にそろえると</p><p>$${OP}-${OC}=s(${OA}-${OC})+t(${OB}-${OC})$<br>$${OP}=s${OA}+t${OB}+(1-s-t)${OC}$</p><p>$${OC}$ の係数を $u$ とおけば、$s+t+u=1$ になる。</p>
<h3>図で見たこととのつながり</h3><p>この図では $\\mathrm{A}(6,0,0),\\ \\mathrm{B}(0,3,0),\\ \\mathrm{C}(0,0,3)$ で、平面の方程式は $x+2y+2z=6$、$\\mathrm{O}$ から平面までの距離は $2$。$\\mathrm{P}(6s,\\ 3t,\\ 3u)$ を代入すると、左辺は $6(s+t+u)$ になる。よって符号つきの距離は</p><p>$\\dfrac{6(s+t+u)-6}{\\sqrt{1^2+2^2+2^2}}=2(s+t+u-1)$</p><p>和が $1$ のとき $0$、$1$ より小さければ $\\mathrm{O}$ のある側、大きければ反対側。</p>
<h3>和が 1 のとき、さらに符号を見る</h3><ul><li>$s,\\ t,\\ u$ がすべて正：三角形 $\\mathrm{ABC}$ の内部。</li><li>$0$ があり負のものがない：三角形 $\\mathrm{ABC}$ の周上。</li><li>$u=0$：直線 $\\mathrm{AB}$ の上。$u<0$：直線 $\\mathrm{AB}$ について $\\mathrm{C}$ と反対側。$s,\\ t$ も同じように考える。</li></ul>
<h3>直線と平面の交点の求め方</h3><p>交点 $\\mathrm{Q}$ は直線 $\\mathrm{OP}$ 上にあるので $${OQ}=k${OP}$。係数の和 $k(s+t+u)$ を $1$ とおけば $k$ が決まる。</p>
<h3>つまずきやすい所</h3><ul><li>「和が $1$」が使えるのは、始点が平面 $\\mathrm{ABC}$ の上になく、$${OA},\\ ${OB},\\ ${OC}$ で表しているとき。平面が $\\mathrm{LMN}$ なら、$${V('OL')},\\ ${V('OM')},\\ ${V('ON')}$ の式に直してから和を考える。</li><li>和が $1$ だけなら平面全体。三角形の中とは限らない。</li></ul>`,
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
