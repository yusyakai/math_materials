(() => {
const { C } = MA, M = MA.math['m2-circle-line'];
const isK = s => s.mode === 'slide', S = s => isK(s) ? M.slide(s.k) : M.spin(s.i);
const fr = v => MA.frac(v, 64), sg = c => c > 0 ? '>' : c < 0 ? '<' : '=';
const mT = i => { const [u, v] = M.DIR[i]; return u === 0 ? '\\text{なし（縦）}' : fr(v / u); };
/* 1枚の図の上半分に円と直線、下半分に連立してできる二次関数。横の目もりは共通 */
const TOP = 2.75, CUT = -2.72, YB = -4.85, SC = .24, YT = -2.85, BOT = -6.75;
const bars = (g, rows) => { const y0 = g.h - g.pad[2], bh = g.pad[2] / 2 - 4, x = g.pad[3] + g.fs * 1.5, k = Math.min(g.kx * 1.25, (g.w - x - g.fs * 5) / 3.4);
  rows.forEach(([name, len, col], i) => { const y = y0 + 6 + i * (bh + 1), w = Math.max(1, len * k), h = bh - 5; g.top.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${col}"/>`);
    const at = (px, t, an) => g.text(g.ux(px), g.uy(y + h / 2), t, { fixed: true, anchor: an, color: col, bold: true }); at(x - 7, name, 'r'); });
  const e = x + rows[1][1] * k; g.top.push(`<path d="M${e.toFixed(1)} ${(y0 + 3).toFixed(1)}V${(g.h - 1).toFixed(1)}" stroke="${rows[1][2]}" stroke-width="${2 * g.u}" stroke-dasharray="5 4"/>`); };
const draw = (g, s) => {
  const o = S(s), [ax, ay] = [o.a, o.b], L = Math.hypot(ax, ay), e = [ax / L, ay / L], xa = g.x0, xb = g.x1, tick = '#475569';
  // 上の段：円と直線
  g.rect(xa - 1, BOT - 1, xb - xa + 2, YT - BOT + 1, { fill: '#eef2f7', fop: 1, color: 'none', w: 0 });
  g.seg([xa, 0], [xb, 0], { color: tick, w: 1.6 }).seg([0, CUT], [0, TOP], { color: tick, w: 1.6 }).seg([xa, YB], [xb, YB], { color: tick, w: 2 });
  g.text(xb, 0, 'x', { fixed: true, anchor: 'r', dy: g.fs * .8, color: tick }).text(xb, YB, 'x', { fixed: true, anchor: 'r', dy: g.fs * .8, color: tick });
  g.text(0, TOP, 'y', { fixed: true, anchor: 'l', dx: 7, dy: g.fs * .5, color: tick });
  g.circle([0, 0], o.r, { color: C.min, w: 4, fill: C.min, fop: .05, n: 200 });
  let lo = -20, hi = 20; const cut = (p, v, a, b) => { if (Math.abs(v) < 1e-12) return; const q = [(a - p) / v, (b - p) / v].sort((x, y) => x - y); lo = Math.max(lo, q[0]); hi = Math.min(hi, q[1]); };
  cut(o.H[0], e[0], xa - .1, xb + .1); cut(o.H[1], e[1], CUT, TOP); const at = t => [o.H[0] + t * e[0], o.H[1] + t * e[1]];
  // 縦のつながり
  if (!o.vert) { g.seg(o.H, [o.H[0], YB + SC * o.low[0] / o.low[1]], { color: C.max, w: 1.6, dash: true }); o.pts.forEach(p => g.seg(p, [p[0], YB], { color: C.accent, w: 2, dash: true })); }
  g.seg(at(lo), at(hi), { color: C.main, w: 4.5 });
  if (isK(s)) { const q = at(s.k > 0 ? lo + .5 : hi - .5); g.text(...q, 'y=2x+k', { color: C.main, bold: true, dir: s.k > 0 ? 'w' : 'e', gap: 10 }); }
  const w = o.d > 1e-9 ? [-o.H[0] / o.d, -o.H[1] / o.d] : [e[1], -e[0]], R = [w[0] * o.r, w[1] * o.r];
  g.seg([0, 0], R, { color: C.min, w: 3.5 }); g.text(R[0] / 2, R[1] / 2, 'r', { color: C.min, bold: true });
  if (o.d > 1e-9) { g.seg([0, 0], o.H, { color: C.max, w: 5 }); if (o.d > .45) { g.angle(o.H, [0, 0], [o.H[0] + e[0], o.H[1] + e[1]], { right: true, r: 21, color: C.max, w: 2 }); g.text(o.H[0] / 2, o.H[1] / 2, 'd', { color: C.max, bold: true }); } }
  g.pt(0, 0, { r: 5, label: 'O', dir: 'se' });
  if (o.sgn) g.pt(...o.H, { r: 5, color: C.max, label: 'H', bold: true, dir: o.H[0] > 0 ? 'e' : 'w' });
  if (!isK(s)) { g.pt(2, 1, { r: 7, color: C.main, label: '(2, 1)', bold: true, dir: ay >= 0 ? 'se' : 'ne' }); g.pt(2 + 1.1 * e[0], 1 + 1.1 * e[1], { r: 6, color: C.main, open: true }); }
  const nm = o.pts.length === 2 ? ['A', 'B'] : ['接点']; o.pts.forEach((p, i) => g.pt(...p, { r: 8, color: C.accent, label: nm[i], bold: true, dir: Math.abs(p[1]) < .3 ? 'sw' : p[1] > 0 ? 'nw' : 'se' }));
  // 下の段：二次関数
  if (o.vert) { g.text((xa + xb) / 2, YB + .95, '縦の直線は y=m(x-2)+1 で表せない', { fixed: true, anchor: 'm', color: C.sub, bold: true }).text((xa + xb) / 2, YB - 1.1, 'x=2 を代入 → y^{2}=0（重解）', { fixed: true, anchor: 'm', color: C.accent, bold: true }); }
  else { const v = o.low[0] / o.low[1], h = Math.sqrt((YT - .12 - YB - SC * v) / SC / o.co[0]), x0 = o.H[0], f = x => YB + SC * (o.co[0] * (x - x0) ** 2 + v);
    g.fn(f, { from: Math.max(xa - .1, x0 - h), to: Math.min(xb + .1, x0 + h), color: C.sub, w: 4.5, n: 200 });
    if (v) g.seg([x0, YB], [x0, YB + SC * v], { color: C.gold, w: 5 });
    g.pt(x0, YB + SC * v, { r: 6, color: v ? C.gold : C.accent });
    o.pts.forEach(p => g.pt(p[0], YB, { r: 8, color: C.accent }));
    g.secret(() => g.text(x0, YB + SC * Math.min(v, 0), 'd^{2}-r^{2}', { color: C.gold, bold: true, dir: 's', gap: v > 0 || v === 0 ? 20 * g.u : 9 * g.u }));
    const l = x0 > 0; g.text(l ? xa : xb, BOT, isK(s) ? 'y=5x^{2}+4kx+k^{2}-5' : '連立してできる二次関数', { fixed: true, anchor: l ? 'l' : 'r', dx: l ? 4 : -4, dy: -g.fs * .8, color: C.sub, bold: true, size: .9 }); }
  bars(g, [['d', o.d, C.max], ['r', o.r, C.min]]);
};
MA.define({
  id: 'm2-circle-line', subject: '2', unit: '図形と方程式',
  title: '円と直線の位置関係',
  lead: '共有点の個数を<b>距離</b>と<b>判別式</b>の2通りで調べる。2つの見方が切りかわるのは、同じとき？',
  problem: s => isK(s) ? '円 $x^2+y^2=5$ と直線 $y=2x+k$ の共有点の個数を、定数 $k$ の値で場合分けして求めよ。' : '点 $(2,1)$ から円 $x^2+y^2=4$ に引いた接線の方程式をすべて求めよ。',
  vary: s => isK(s) ? '$k$（直線の $y$ 切片）を $-7$ から $7$ まで' : '$m$（点 $(2,1)$ を通る直線の傾き）。縦の直線を通って1回転',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '直線', init: 'slide', options: [['slide', '平行に動かす'], ['spin', '点のまわりに回す']] },
    { key: 'k', label: '$k$', name: 'k', min: -7, max: 7, step: .5, init: 3, marks: [-5, 0, 5], when: isK },
    { key: 'i', label: '$m$', name: '直線の向き', min: 0, max: 34, step: 1, init: 8, marks: [[0, '0'], [8, '1'], [17, '縦'], [28, '−¾']], show: mT, when: s => !isK(s) }
  ],
  plots: [{ ratio: 1.02, view: (s, w, h) => ({ x: [-4.3, 4.3], y: [BOT, TOP], equal: true, pad: [8, 10, Math.max(50, h * .115), 10] }), draw,
    handles: s => { const o = S(s); if (isK(s)) return [{ x: o.H[0], y: o.H[1], name: '直線を平行に動かす', move: (x, y) => ({ k: MA.clamp(y - 2 * x, -7, 7) }) }];
      const [u, v] = M.DIR[s.i], L = Math.hypot(u, v); return [{ x: 2 + 1.1 * u / L, y: 1 + 1.1 * v / L, name: '直線を回す', move: (x, y) => ({ i: M.near(x, y) }) }]; } }],
  thumb: { k: 3 },
  readout: s => { const o = S(s), c = o.sgn; return isK(s) ? [
    ['距離で見る', `$d=\\frac{|k|}{\\sqrt5}${sg(-c)}r=\\sqrt5$`, C.max], ['判別式で見る', `$\\frac D4=25-k^2${sg(c)}0$`, C.sub]] : [
    ['接線', '$x=2,\\ \\ y=-\\frac34x+\\frac52$', C.main], ['距離で見る', `$d${sg(-c)}r=2$`, C.max], ['判別式で見る', o.vert ? '傾き $m$ がなく、使えない' : `$\\frac D4=4m+3${sg(c)}0$`, C.sub]]; },
  cases: s => { const c = S(s).sgn, w = isK(s) ? ['$-5<k<5$', '$k=\\pm5$', '$k<-5,\\ 5<k$'] : ['$d<r$', '$d=r$', '$d>r$'], i = s => isK(s) ? ['（$d<r$）', '（$d=r$）', '（$d>r$）'] : ['', '', '']; return { groups: [{ title: '共有点の個数', items: ['2個', '1個。接する', '0個'].map((t, j) => ({ when: w[j], then: t + i(s)[j], on: c === 1 - j })) }] }; },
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
