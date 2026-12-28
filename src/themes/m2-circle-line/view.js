(() => {
const { C, num, prog } = MA, M = MA.math['m2-circle-line'];
const isK = s => s.mode === 'slide', S = s => isK(s) ? M.slide(s.k) : M.spin(s.i);
const N1 = s => Math.ceil((s.st || 0) - 1e-6);
const fr = v => MA.frac(v, 64), sg = c => c > 0 ? '>' : c < 0 ? '<' : '=';
const eqT = i => { const [u, v] = M.DIR[i]; return u === 0 ? 'x=2' : 'y=' + MA.poly([v / u, 1 - 2 * v / u], 'x', x => MA.frac(x, 64)); };
const mT = i => { const [u, v] = M.DIR[i]; return u === 0 ? '\\text{なし（縦）}' : fr(v / u); };
/* 1枚の図の上半分に円と直線、下半分に連立してできる二次関数。横の目もりは共通 */
const TOP = 2.75, CUT = -2.72, YB = -4.85, SC = .24, YT = -2.85, BOT = -6.75;
/** 点 p から向き d の側に、間を同じだけあけて文字を置く。w は文字の幅（文字の大きさの何倍か） */
const lab = (g, p, d, t, w, gap, o = {}) => { const L = Math.hypot(...d) || 1, n = [d[0] / L, d[1] / L], f = g.fs, k = gap * g.u + Math.abs(n[0]) * w * f / 2 + Math.abs(n[1]) * f * .42;
  g.text(g.ux(g.X(p[0]) + n[0] * k), g.uy(g.Y(p[1]) - n[1] * k), t, { fixed: true, anchor: 'm', bold: true, ...o }); };
const draw = (g, s) => {
  const n0 = N1(s), Pr = i => prog(s.st, i), low = isK(s) && n0 >= 4, ga = isK(s) ? Pr(3) : Pr(2), gb = isK(s) ? Pr(3) : Pr(3);
  const o = S(s), L = Math.hypot(o.a, o.b), e = [o.a / L, o.b / L], xa = g.x0, xb = g.x1, tick = '#475569', em = g.fs / g.kx;
  // 上の段：円と直線
  if (low) g.rect(xa - 1, BOT - 1, xb - xa + 2, YT - BOT + 1, { fill: '#eef2f7', fop: 1, color: 'none', w: 0 });
  g.seg([xa, 0], [xb, 0], { color: tick, w: 1.6 }).seg([0, CUT], [0, TOP], { color: tick, w: 1.6 });
  if (low) g.seg([xa, YB], [xb, YB], { color: tick, w: 2 }).text(xb, YB, 'x', { fixed: true, anchor: 'r', dy: g.fs * .8, color: tick });
  g.text(xb, 0, 'x', { fixed: true, anchor: 'r', dy: g.fs * .8, color: tick });
  g.circle([0, 0], o.r, { color: C.min, w: 4, fill: C.min, fop: .05, n: 200 });
  let lo = -20, hi = 20; const cut = (p, v, a, b) => { if (Math.abs(v) < 1e-12) return; const q = [(a - p) / v, (b - p) / v].sort((x, y) => x - y); lo = Math.max(lo, q[0]); hi = Math.min(hi, q[1]); };
  cut(o.H[0], e[0], xa - .1, xb + .1); cut(o.H[1], e[1], CUT, TOP); const at = t => [o.H[0] + t * e[0], o.H[1] + t * e[1]];
  // 共有点の x 座標を下の段へつなぐ
  const pe = Pr(4); if (low) o.pts.forEach(p => g.seg(p, [p[0], p[1] + (YB - p[1]) * pe], { color: C.accent, w: 2, dash: true }));
  // 求めた境目の直線（接線）
  const lim = (p, q, u) => { if (u > 0) g.seg(p, [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], { color: C.max, w: 3, dash: isK(s) }); };
  if (isK(s) && n0 === 3) for (const z of [5, -5]) { lim([(CUT - z) / 2, CUT], [(TOP - z) / 2, TOP], ga); if (ga === 1 && Math.abs(s.k - z) > 1) g.text((z > 0 ? 2.35 : -2.35) / 2 - z / 2, z > 0 ? 2.35 : -2.35, `k=${z}`, { fixed: true, anchor: z > 0 ? 'r' : 'l', dx: (z > 0 ? -12 : 12) * g.u, color: C.max, bold: true }); }
  if (!isK(s)) { const X = y => (2.5 - y) / .75; lim([X(TOP), TOP], [Math.min(xb, X(CUT)), 2.5 - .75 * Math.min(xb, X(CUT))], ga); lim([2, TOP], [2, CUT], n0 >= 3 ? gb : 0);
    if (ga === 1) g.text(-.2, 2.35, 'y=-\\frac{3}{4}x+\\frac{5}{2}', { fixed: true, anchor: 'r', dx: -6 * g.u, color: C.max, bold: true }); if (n0 >= 3 && gb === 1) g.text(2, -2.3, 'x=2', { fixed: true, anchor: 'l', dx: 9 * g.u, color: C.max, bold: true }); }
  if (n0 === 2 && isK(s) && o.sgn > 0 && o.d > 1e-9) g.poly([[0, 0], o.H, o.pts[0]], { fill: C.band, fop: .75 * Pr(2), color: 'none' });
  g.seg(at(lo), at(hi), { color: C.main, w: 4.5 });
  // n：中心から直線へ向かう向き。OH（d）と半径 r は中心をはさんで一直線
  const zero = o.d < 1e-9, n = zero ? [-e[1], e[0]] : [o.H[0] / o.d, o.H[1] / o.d], tri = isK(s) && n0 === 2 && o.sgn > 0, R = tri ? o.pts[0] : [-n[0] * o.r, -n[1] * o.r], back = [-e[0], -e[1]];
  if (n0 > 0) {
  g.seg([0, 0], R, { color: C.min, w: 3.5 }); lab(g, [R[0] * .56, R[1] * .56], tri ? [-e[0] - n[0] * .6, -e[1] - n[1] * .6] : back, 'r', .4, 5, { color: C.min });
  if (tri && !zero) g.seg(o.H, o.pts[0], { color: C.accent, w: 6 });
  if (!zero) { g.seg([0, 0], o.H, { color: C.max, w: 5 }); if (o.d > em * .9) g.angle(o.H, [0, 0], [o.H[0] - e[0], o.H[1] - e[1]], { right: true, r: 21, color: C.max, w: 2 }); if (o.d > em * 2) lab(g, [o.H[0] * .56, o.H[1] * .56], tri ? e : back, 'd', .5, 5, { color: C.max }); }
  }
  g.pt(0, 0, { r: 5 }); g.text(0, 0, 'O', { fixed: true, anchor: 'm', dx: g.fs * (n[0] * n[1] > .25 ? .75 : -.75), dy: g.fs * .8 });
  if (o.sgn && n0 > 0 && !zero) { const gap = (o.r - o.d) * g.kx, wide = gap > 0 && gap < g.fs * 2.3 ? gap / g.u + 5 : 9; g.pt(...o.H, { r: 5, color: C.max }); const q = [o.H[0] - 2, o.H[1] - 1], z = Math.hypot(...q), m = !isK(s) && z > 1e-9 && z < 1 ? [n[0] * .6 + q[0] / z * .8, n[1] * .6 + q[1] / z * .8] : n; lab(g, o.H, m, 'H', .72, wide, { color: C.max }); }
  if (isK(s)) { const q = at(hi - .15), right = q[0] + em * 3.6 < xb; g.text(...q, 'y=2x+k', { fixed: true, anchor: right ? 'l' : 'r', dx: (right ? 13 : -13) * g.u, color: C.main, bold: true }); }
  else { g.pt(2, 1, { r: 7, color: C.main }).pt(2 + 1.1 * e[0], 1 + 1.1 * e[1], { r: 6, color: C.main, open: true }); if (n0 > 1 && s.i < 11) lab(g, [2, 1], s.i < 4 ? [.6, 1] : [1, -.02], '(2, 1)', 2.4, 16, { color: C.main }); else lab(g, [2, 1], s.i > M.V ? [1, .75 * e[0]] : [1, -.75 * e[0] ** 3], '(2, 1)', 2.4, s.i > M.V ? 13 : 18, { color: C.main }); }
  // 共有点の名前は、円の外で、直線から見て中心と反対の側
  if (o.sgn > 0) { const h = Math.sqrt(Math.max(0, o.r * o.r - o.d * o.d)), al = Math.atan2(h, o.d), b = (Math.PI - al) * (!isK(s) && s.i > 4 && s.i < M.V ? .72 : .5); o.pts.map((p, i) => [p, 'AB'[i], i ? 1 : -1]).forEach(([p, t, q]) => { g.pt(...p, { r: 8, color: C.accent }); lab(g, p, [q * e[0] * Math.cos(b) + n[0] * Math.sin(b), q * e[1] * Math.cos(b) + n[1] * Math.sin(b)], t, .72, 11, { color: C.accent }); }); }
  else if (!o.sgn) { g.pt(...o.H, { r: 8, color: C.accent }); lab(g, o.H, isK(s) ? n : [n[0], n[1] - .4], '接点', 2, 12, { color: C.accent }); }
  // 下の段：二次関数
  if (!low || pe < .5) return;
  const v = o.low[0] / o.low[1], h = Math.sqrt((YT - .12 - YB - SC * v) / SC / o.co[0]), x0 = o.H[0], f = x => YB + SC * (o.co[0] * (x - x0) ** 2 + v);
  g.fn(f, { from: Math.max(xa - .1, x0 - h), to: Math.min(xb + .1, x0 + h), color: C.sub, w: 4.5, n: 200 });
  o.pts.forEach(p => g.pt(p[0], YB, { r: 8, color: C.accent }));
  g.text(xa, BOT, 'y=5x^{2}+4kx+k^{2}-5', { fixed: true, anchor: 'l', dx: 4, dy: -g.fs * .65, color: C.sub, bold: true, size: .9 });
};
const STEPS = s => { const o = S(s), H = '\\mathrm{H}', zero = o.d < 1e-9;
  if (isK(s)) return ['直線を平行に動かすと、円との共有点の個数が変わる。変わり目の $k$ はいくつか。',
    zero ? '$k=0$ では直線が中心 $\\mathrm{O}$ を通る。$\\mathrm{O}$ と直線の距離は $d=0$' : `中心 $\\mathrm{O}$ から垂線 $\\mathrm{O${'H'}}$ を下ろす。$${H}$ は、直線の上で $\\mathrm{O}$ にいちばん近い点。$\\mathrm{OH}=d$`,
    o.sgn > 0 ? (zero ? '$d=0$ なので、$\\mathrm{O}$ の両側に、半径 $r$ だけはなれた点が2つある。' : '直角三角形 $\\mathrm{OHA}$ で $\\mathrm{HA}^2=r^2-d^2$。$d<r$ なら正なので、$\\mathrm{H}$ の両側に $\\mathrm{A},\\ \\mathrm{B}$ がある。') : o.sgn ? '$d>r$ なので、いちばん近い点 $\\mathrm{H}$ でも円の外。共有点はない。' : '$d=r$ なので $\\mathrm{H}$ が円の上。ほかの点は $\\mathrm{H}$ より遠く、円の外。だから接する。',
    '点と直線の距離の公式で $d=\\dfrac{|k|}{\\sqrt5}$。$d=r=\\sqrt5$ となるのは $|k|=5$、つまり $k=\\pm5$ のとき。',
    '別の方法。$y$ を消すと $5x^2+4kx+k^2-5=0$。この実数解が、共有点の $x$ 座標。',
    '$\\dfrac D4=(2k)^2-5(k^2-5)=25-k^2$。符号が変わるのは、やはり $k=\\pm5$'];
  return ['点 $(2,1)$ を通る直線を回す。円に接するのは、どの向きのときか。', '中心 $\\mathrm{O}$ から垂線 $\\mathrm{OH}$ を下ろす。$\\mathrm{H}$ がちょうど円の上に来る、$d=r$ のとき接する。',
    '傾き $m$ の直線は $mx-y+1-2m=0$。$\\dfrac{|1-2m|}{\\sqrt{m^2+1}}=2$ を2乗して解くと、$m=-\\dfrac34$ だけ。',
    '縦の直線は $y=mx+n$ の形で書けないので、前の計算に出てこない。$x=2$ も $d=2=r$ で接線。']; };
MA.define({
  id: 'm2-circle-line', subject: '2', unit: '図形と方程式',
  title: '円と直線の位置関係',
  lead: '中心から垂線を下ろした直角三角形で $\\mathrm{HA}^2=r^2-d^2$。共有点の個数は、距離 $d$ と半径 $r$ の大小で決まる。',
  problem: s => isK(s) ? '円 $x^2+y^2=5$ と直線 $y=2x+k$ の共有点の個数を、定数 $k$ の値で場合分けして求めよ。' : '点 $(2,1)$ から円 $x^2+y^2=4$ に引いた接線の方程式をすべて求めよ。',
  vary: s => isK(s) ? '$k$（直線の $y$ 切片）を $-7$ から $7$ まで' : '$m$（点 $(2,1)$ を通る直線の傾き）。縦の直線を通って1回転',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '直線', init: 'slide', options: [['slide', '平行に動かす'], ['spin', '点のまわりに回す']], onset: () => ({ st: 0 }) },
    { key: 'k', label: '$k$', name: 'k', min: -7, max: 7, step: .5, init: 3, marks: [-5, 0, 5], when: isK },
    { key: 'i', label: '$m$', name: '直線の向き', min: 0, max: 34, step: 1, init: 8, marks: [[0, '0'], [8, '1'], [17, '縦'], [28, '−¾']], show: mT, when: s => !isK(s) },
    { key: 'st', type: 'step', init: 0, ms: 1500, steps: STEPS }
  ],
  plots: [{ ratio: 1, view: s => ({ x: [-4.3, 4.3], y: [isK(s) ? CUT + (BOT - CUT) * prog(s.st, 4, 0, .5) : CUT, TOP], equal: true, pad: [6, 10, 6, 10] }), draw,
    handles: s => { const o = S(s); if (isK(s)) return [{ x: o.H[0], y: o.H[1], name: '直線を平行に動かす', move: (x, y) => ({ k: MA.clamp(y - 2 * x, -7, 7) }) }];
      const [u, v] = M.DIR[s.i], L = Math.hypot(u, v); return [{ x: 2 + 1.1 * u / L, y: 1 + 1.1 * v / L, name: '直線を回す', move: (x, y) => ({ i: M.near(x, y) }) }]; } }],
  thumb: { k: 3, st: 2 },
  // 2つの方法で計算し、大小の結果がいつもそろうことを見る
  table: (s, on) => { const o = S(s), c = o.sgn, k = isK(s);
    return { head: ['', '', '基準'], rows: [
      ['距離', { calc: 'd', label: k ? '$d=\\dfrac{|k|}{\\sqrt5}$' : o.vert ? '$d$' : '$d=\\dfrac{|1-2m|}{\\sqrt{m^2+1}}$', value: `$${num(o.d)}$` }, k ? '$r\\fallingdotseq2.24$' : '$r=2$'],
      ['判別式', o.vert ? '傾き $m$ がなく、使えない' : { calc: 'D', label: k ? '$\\dfrac D4=25-k^2$' : '$\\dfrac D4=4m+3$', value: `$${num(o.D4)}$` }, o.vert ? '' : '$0$']],
      note: on('d') && (o.vert || on('D')) ? `$d${sg(-c)}r$${o.vert ? '' : `、$\\dfrac D4${sg(c)}0$`}：${['共有点なし', '接する', '2点で交わる'][c + 1]}` : '' }; },
  readout: s => isK(s) ? [] : [[S(s).sgn ? '今の直線' : '接線', `$${eqT(s.i)}$`, S(s).sgn ? C.gray : C.max]],
  cases: s => { if (N1(s) < (isK(s) ? 3 : 1)) return { groups: [] }; const c = S(s).sgn, w = isK(s) ? ['$-5<k<5$', '$k=\\pm5$', '$k<-5,\\ 5<k$'] : ['$d<r$', '$d=r$', '$d>r$'], i = s => isK(s) ? ['（$d<r$）', '（$d=r$）', '（$d>r$）'] : ['', '', '']; return { groups: [{ title: '共有点の個数', items: ['2個', '1個。接する', '0個'].map((t, j) => ({ when: w[j], then: t + i(s)[j], on: c === 1 - j })) }] }; },
  points: [
    '中心と直線の距離 $d$：$d<r$ なら2点で交わる、$d=r$ なら接する、$d>r$ なら共有点なし。',
    '直線 $y=mx+n$ と円 $x^2+y^2=r^2$ では $\\dfrac D4=(1+m^2)(r^2-d^2)$。符号は同じ。',
    '弦の長さは $2\\sqrt{r^2-d^2}$。',
    '円の外の点から引ける接線は<b>2本</b>。縦の直線を忘れない。'
  ],
  exercises: [
    { level: '基本', q: '円 $x^2+y^2=10$ と直線 $y=3x+k$ の共有点の個数を、定数 $k$ の値で場合分けして答えよ。', hint: '直線を $3x-y+k=0$ と直して、中心との距離を求める。',
      a: '<p>$d=\\dfrac{|k|}{\\sqrt{10}}$、$r=\\sqrt{10}$。$d<r$ は $|k|<10$ と同じ。</p><p>$-10<k<10$ のとき2個、$k=\\pm10$ のとき1個、$k<-10,\\ 10<k$ のとき0個。</p><p>（判別式なら $10x^2+6kx+k^2-10=0$ から $\\dfrac D4=100-k^2$ で、同じ結果になる。）</p>' },
    { level: '基本', q: '円 $x^2+y^2=9$ が直線 $x+2y=5$ から切り取る線分の長さを求めよ。', hint: '中心・弦の中点・弦の端で直角三角形を作る。',
      a: '<p>$d=\\dfrac{|-5|}{\\sqrt{1^2+2^2}}=\\sqrt5$、$r=3$。</p><p>弦の半分は $\\sqrt{3^2-(\\sqrt5)^2}=2$ なので、長さは $4$。</p>' },
    { level: '標準', q: '円 $x^2+y^2-6x-2y+5=0$ と直線 $x+2y=a$ が接するような定数 $a$ の値を求めよ。また、そのときの接点の座標を求めよ。', hint: '中心は原点ではない。接点は、中心から直線に下ろした垂線の足。',
      a: '<p>$(x-3)^2+(y-1)^2=5$ なので、中心 $(3,1)$、半径 $\\sqrt5$。</p><p>$\\dfrac{|3+2-a|}{\\sqrt5}=\\sqrt5$ から $|5-a|=5$、よって $a=0,\\ 10$。</p><p>中心を通り接線に垂直な直線は $y=2x-5$。$x+2y=a$ と連立すると $x=\\dfrac{a+10}5$。</p><p>$a=0$ のとき接点 $(2,-1)$、$a=10$ のとき接点 $(4,3)$。</p>' },
    { level: '標準', q: '点 $(3,9)$ から円 $x^2+y^2=9$ に引いた接線の方程式をすべて求めよ。', hint: '円の外の点から引ける接線は何本か、先に図をかいて確かめる。',
      a: '<p>傾き $m$ の直線 $y=m(x-3)+9$、つまり $mx-y-3m+9=0$ が接するのは $\\dfrac{|9-3m|}{\\sqrt{m^2+1}}=3$ のとき。</p><p>両辺を $3$ で割って2乗すると $(3-m)^2=m^2+1$ となり、$m=\\dfrac43$。接線は $y=\\dfrac43x+5$。</p><p>傾きのない直線 $x=3$ も、中心との距離が $3$ なので接線。</p><p>答え：$x=3$ と $y=\\dfrac43x+5$</p>' },
    { level: '発展', q: '$a>0$ とする。円 $x^2+y^2=2a$ と直線 $x+y=a$ の共有点の個数を調べよ。また、異なる2点で交わるとき、弦の長さの最大値とそのときの $a$ の値を求めよ。', hint: '$a$ が変わると円も直線も動く。$d$ と $r$ は正なので、$d^2$ と $r^2$ をくらべてよい。',
      a: '<p>$d=\\dfrac{a}{\\sqrt2}$ なので $d^2=\\dfrac{a^2}2$、$r^2=2a$。$\\dfrac{a^2}2<2a$ は、$a>0$ から $a<4$ と同じ。</p><p>$0<a<4$ のとき2個、$a=4$ のとき1個、$a>4$ のとき0個。</p><p>$0<a<4$ のとき、弦の長さは $2\\sqrt{2a-\\dfrac{a^2}2}=2\\sqrt{-\\dfrac12(a-2)^2+2}$。</p><p>よって $a=2$ のとき最大値 $2\\sqrt2$。</p>' }
  ]
});
})();
