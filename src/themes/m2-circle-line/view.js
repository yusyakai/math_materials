(() => {
const { C, num, poly, signed } = MA, M = MA.math['m2-circle-line'];
const isK = s => s.mode === 'slide', S = s => isK(s) ? M.slide(s.k) : M.spin(s.i);
const fr = v => MA.frac(v, 64), qt = ([n, d]) => d === 1 ? `${n}` : `\\frac{${n}}{${d}}`, qd = q => { const z = q[0] / q[1]; return Math.abs(z * 100 - Math.round(z * 100)) < 1e-9 ? num(z) : qt(q); };
/** √q：ちょうど有理数なら =、そうでなければ ≒ */
const rt = q => { const n = Math.sqrt(q[0]), d = Math.sqrt(q[1]); return Number.isInteger(n) && Number.isInteger(d) ? `=${qt([n, d])}` : `\\fallingdotseq ${num(n / d)}`; };
const mT = i => { const [u, v] = M.DIR[i]; return u === 0 ? '\\text{なし（縦）}' : fr(v / u); };
const lineT = (s, o) => isK(s) ? `y=2x${s.k ? signed(s.k) : ''}` : o.vert ? 'x=2' : `y=${o.m ? poly([o.m, o.k], 'x', fr) : '1'}`;
/* 1枚の図の上半分に円と直線、下半分に連立してできる二次関数。横の目もりは共通 */
const TOP = 2.75, CUT = -2.72, YB = -4.85, SC = .24, YT = -2.85, BOT = -6.75;
const bars = (g, rows) => { const y0 = g.h - g.pad[2], bh = g.pad[2] / 2 - 4, x = g.pad[3] + g.fs * 1.5, k = Math.min(g.kx * 1.25, (g.w - x - g.fs * 5) / 3.4);
  rows.forEach(([name, len, col], i) => { const y = y0 + 6 + i * (bh + 1), w = Math.max(1, len * k), h = bh - 5; g.top.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${col}"/>`);
    const at = (px, t, an) => g.text(g.ux(px), g.uy(y + h / 2), t, { fixed: true, anchor: an, color: col, bold: true }); at(x - 7, name, 'r'); at(x + Math.max(w, rows[1][1] * k) + 7, num(len), 'l'); });
  const e = x + rows[1][1] * k; g.top.push(`<path d="M${e.toFixed(1)} ${(y0 + 3).toFixed(1)}V${(g.h - 1).toFixed(1)}" stroke="${rows[1][2]}" stroke-width="${2 * g.u}" stroke-dasharray="5 4"/>`); };
const draw = (g, s) => {
  const o = S(s), [ax, ay] = [o.a, o.b], L = Math.hypot(ax, ay), e = [ax / L, ay / L], xa = g.x0, xb = g.x1, tick = '#475569';
  // 上の段：円と直線
  for (let x = Math.ceil(xa); x <= xb; x++) g.seg([x, CUT], [x, TOP], { color: '#e2e8f0', w: 1 }); for (let y = -2; y <= 2; y++) g.seg([xa, y], [xb, y], { color: '#e2e8f0', w: 1 });
  g.rect(xa - 1, BOT - 1, xb - xa + 2, YT - BOT + 1, { fill: '#eef2f7', fop: 1, color: 'none', w: 0 });
  g.seg([xa, 0], [xb, 0], { color: tick, w: 1.6 }).seg([0, CUT], [0, TOP], { color: tick, w: 1.6 }).seg([xa, YB], [xb, YB], { color: tick, w: 2 });
  for (const x of [-4, -2, 2, 4]) for (const y of [0, YB]) if (x > xa + .3 && x < xb - .3) { g.seg([x, y - .07], [x, y + .07], { color: tick, w: 1.6 }); if (y) g.text(x, y, `${x}`, { fixed: true, anchor: 'm', dy: g.fs * .85, size: .8, color: tick }); }
  g.text(xb, 0, 'x', { fixed: true, anchor: 'r', dy: g.fs * .8, color: tick }).text(xb, YB, 'x', { fixed: true, anchor: 'r', dy: g.fs * .8, color: tick });
  g.text(0, TOP, 'y', { fixed: true, anchor: 'l', dx: 7, dy: g.fs * .5, color: tick });
  g.circle([0, 0], o.r, { color: C.min, w: 4, fill: C.min, fop: .05, n: 200 });
  let lo = -20, hi = 20; const cut = (p, v, a, b) => { if (Math.abs(v) < 1e-12) return; const q = [(a - p) / v, (b - p) / v].sort((x, y) => x - y); lo = Math.max(lo, q[0]); hi = Math.min(hi, q[1]); };
  cut(o.H[0], e[0], xa - .1, xb + .1); cut(o.H[1], e[1], CUT, TOP); const at = t => [o.H[0] + t * e[0], o.H[1] + t * e[1]];
  // 縦のつながり
  if (!o.vert) { g.seg(o.H, [o.H[0], YB + SC * o.low[0] / o.low[1]], { color: C.max, w: 1.6, dash: true }); o.pts.forEach(p => g.seg(p, [p[0], YB], { color: C.accent, w: 2, dash: true })); }
  g.seg(at(lo), at(hi), { color: C.main, w: 4.5 });
  const w = o.d > 1e-9 ? [-o.H[0] / o.d, -o.H[1] / o.d] : [e[1], -e[0]], R = [w[0] * o.r, w[1] * o.r];
  g.seg([0, 0], R, { color: C.min, w: 3.5 }); g.text(R[0] / 2, R[1] / 2, 'r', { color: C.min, bold: true });
  if (o.d > 1e-9) { g.seg([0, 0], o.H, { color: C.max, w: 5 }); if (o.d > .45) { g.angle(o.H, [0, 0], [o.H[0] + e[0], o.H[1] + e[1]], { right: true, r: 21, color: C.max, w: 2 }); g.text(o.H[0] / 2, o.H[1] / 2, 'd', { color: C.max, bold: true }); } }
  g.pt(0, 0, { r: 5, label: 'O', dir: 'se' });
  if (o.sgn) g.pt(...o.H, { r: 5, color: C.max, label: 'H', bold: true, dir: o.H[0] > 0 ? 'e' : 'w' });
  if (!isK(s)) { g.pt(2, 1, { r: 7, color: C.main, label: '(2, 1)', bold: true, dir: ay >= 0 ? 'se' : 'ne' }); g.pt(2 + 1.1 * e[0], 1 + 1.1 * e[1], { r: 6, color: C.main, open: true }); }
  const nm = o.pts.length === 2 ? ['A', 'B'] : ['接点']; o.pts.forEach((p, i) => g.pt(...p, { r: 8, color: C.accent, label: nm[i], bold: true, dir: Math.abs(p[1]) < .3 ? 'sw' : p[1] > 0 ? 'nw' : 'se' }));
  // 下の段：二次関数
  if (o.vert) { g.text((xa + xb) / 2, YB + .95, '縦の直線では y=mx+k が使えない', { fixed: true, anchor: 'm', color: C.sub, bold: true }).text((xa + xb) / 2, YB - 1.1, 'x=2 を代入 → y^{2}=0（重解）', { fixed: true, anchor: 'm', color: C.accent, bold: true }); }
  else { const v = o.low[0] / o.low[1], h = Math.sqrt((YT - .12 - YB - SC * v) / SC / o.co[0]), x0 = o.H[0], f = x => YB + SC * (o.co[0] * (x - x0) ** 2 + v);
    g.fn(f, { from: Math.max(xa - .1, x0 - h), to: Math.min(xb + .1, x0 + h), color: C.sub, w: 4.5, n: 200 });
    if (v) g.seg([x0, YB], [x0, YB + SC * v], { color: C.gold, w: 5 });
    g.pt(x0, YB + SC * v, { r: 6, color: v ? C.gold : C.accent });
    o.pts.forEach(p => g.pt(p[0], YB, { r: 8, color: C.accent }));
    g.secret(() => g.text(x0, YB + SC * Math.min(v, 0), `高さ ${num(v)}`, { color: C.gold, bold: true, dir: 's', gap: v > 0 || v === 0 ? 20 * g.u : 9 * g.u }));
    const l = x0 > 0; g.text(l ? xa : xb, BOT, 'x の二次関数', { fixed: true, anchor: l ? 'l' : 'r', dx: l ? 4 : -4, dy: -g.fs * .8, color: C.sub, bold: true, size: .9 }); }
  bars(g, [['d', o.d, C.max], ['r', o.r, C.min]]);
};
MA.define({
  id: 'm2-circle-line', subject: '2', unit: '図形と方程式',
  title: '円と直線の位置関係',
  lead: '共有点の個数を<b>距離</b>と<b>判別式</b>の2通りで調べる。2つの見方が切りかわるのは、同じとき？',
  params: [
    { key: 'mode', type: 'choice', label: '直線の動かし方', init: 'slide', options: [['slide', '平行に動かす'], ['spin', '点 $(2,1)$ のまわりに回す']] },
    { key: 'k', label: '$k$（$y$ 切片）', name: 'k', min: -7, max: 7, step: .5, init: 3, marks: [-5, 0, 5], when: isK },
    { key: 'i', label: '傾き $m$', name: '直線の向き', min: 0, max: 34, step: 1, init: 8, marks: [[0, '0'], [8, '1'], [17, '縦'], [28, '−¾']], show: mT, when: s => !isK(s) }
  ],
  plots: [{ ratio: 1.02, view: (s, w, h) => ({ x: [-4.3, 4.3], y: [BOT, TOP], equal: true, pad: [8, 10, Math.max(50, h * .115), 10] }), draw,
    handles: s => { const o = S(s); if (isK(s)) return [{ x: o.H[0], y: o.H[1], name: '直線を平行に動かす', move: (x, y) => ({ k: MA.clamp(y - 2 * x, -7, 7) }) }];
      const [u, v] = M.DIR[s.i], L = Math.hypot(u, v); return [{ x: 2 + 1.1 * u / L, y: 1 + 1.1 * v / L, name: '直線を回す', move: (x, y) => ({ i: M.near(x, y) }) }]; } }],
  thumb: { k: 3 },
  formula: s => { const o = S(s); return `$x^2+y^2=${o.R}$ と $${lineT(s, o)}$<br>${o.vert ? '代入すると $y^2=0$' : `連立：$${poly(o.co, 'x', fr)}=0$`}`; },
  readout: s => { const o = S(s), e = isK(s); return [
    ['距離 $d$ と半径 $r$', `$d${rt(o.d2)},\\ r${rt([o.R, 1])}$`, C.max],
    ['2乗すると', `$d^2=${qd(o.d2)},\\ r^2=${o.R}$`, C.min],
    ['$D/4$', o.vert ? '$y^2=0$ の $D/4=0$' : `$${e ? '25-k^2' : '4m+3'}=${fr(o.D4)}$`, C.sub],
    ['弦の長さ', o.sgn > 0 ? `$2\\sqrt{r^2-d^2}${rt(o.chord2)}$` : 'なし', C.accent]]; },
  cases: s => { const c = S(s).sgn; return [{ when: '$d<r$、$D>0$', then: '異なる2点で交わる', on: c === 1 }, { when: '$d=r$、$D=0$', then: '接する（1点）', on: c === 0 }, { when: '$d>r$、$D<0$', then: '共有点なし', on: c === -1 }]; },
  questions: [
    { q: '円 $x^2+y^2=5$ と $y$ 軸は $(0,\\sqrt5)$ で交わる。では、直線 $y=2x+k$ が円に接するのは $k=\\sqrt5\\ (\\fallingdotseq2.24)$ のときだろうか。「結果をかくす」を押し、$k$ を大きくしていくとどうなるか予想しよう。', set: { mode: 'slide', k: 0 },
      a: 'ちがう。$k=\\sqrt5$ の直線は点 $(0,\\sqrt5)$ を通るが、斜めなので円の中に入り、2点で交わる。接するのは $\\mathrm{OH}$ の長さ $d$ が $r$ に届いたとき。$d=\\dfrac{|k|}{\\sqrt5}=\\sqrt5$ から $k=\\pm5$。', show: { mode: 'slide', k: 5 } },
    { q: '下の二次関数の頂点は、いつも上の図の点 $\\mathrm{H}$（中心から直線に下ろした垂線の足）の真下にある。なぜだろう。', set: { mode: 'slide', k: 2 },
      a: '2点で交わるとき、放物線と $x$ 軸の共有点は $\\mathrm{A},\\mathrm{B}$ の真下にある。放物線の軸はその2点のまん中を通り、$\\mathrm{H}$ は弦 $\\mathrm{AB}$ の中点だから、$x$ 座標が一致する。交わらないときも真下にある理由は、次の問いで分かる。', show: { mode: 'slide', k: 3 } },
    { q: '$d$ と $r$ の大小が切りかわるのに、$D$ の符号は変わらない。そんな直線はあるだろうか。「結果をかくす」を押し、頂点の高さ（金色）に注目して、理由も考えよう。', set: { mode: 'slide', k: 4 },
      a: 'ない。連立した式の左辺は、直線上の点の $x^2+y^2-r^2$ の値、つまり $(\\text{中心からの距離})^2-r^2$。いちばん小さくなるのは $\\mathrm{H}$ で、その値が頂点の高さ $d^2-r^2$。だから $d<r$ なら頂点は $x$ 軸の下で $D>0$、$d>r$ なら上で $D<0$ と、必ず同時に切りかわる。', show: { mode: 'slide', k: 5.5 } },
    { q: '点 $(2,1)$ から円 $x^2+y^2=4$ に接線を引く。直線を $y=m(x-2)+1$ とおいて $D=0$ を解くと、$m$ は1つしか出てこない。接線は本当に1本だけだろうか。', set: { mode: 'spin', i: 24 },
      a: '2本ある。$\\dfrac D4=4m+3=0$ から出るのは $m=-\\dfrac34$ の1本。もう1本は縦の直線 $x=2$ で、傾きがないので $y=m(x-2)+1$ の形では表せず、計算から抜け落ちる。図で $d=r$ になる向きを数えると気づける。', show: { mode: 'spin', i: 17 } }
  ],
  explain: `<h3>2通りの調べ方</h3><table><tr><th>距離で見る</th><th>判別式で見る</th><th>共有点</th></tr><tr><td>$d<r$</td><td>$D>0$</td><td>2個</td></tr><tr><td>$d=r$</td><td>$D=0$</td><td>1個（接する）</td></tr><tr><td>$d>r$</td><td>$D<0$</td><td>0個</td></tr></table>
<h3>なぜ同時に切りかわるのか</h3><p>$x^2+y^2=r^2$ に $y=mx+k$ を代入すると $(1+m^2)x^2+2mkx+k^2-r^2=0$。</p><p>$\\dfrac D4=(mk)^2-(1+m^2)(k^2-r^2)=(1+m^2)r^2-k^2$</p><p>一方、中心 $(0,0)$ と直線 $mx-y+k=0$ の距離は $d=\\dfrac{|k|}{\\sqrt{1+m^2}}$ なので、$k^2=(1+m^2)d^2$。これを使うと</p><p>$\\dfrac D4=(1+m^2)(r^2-d^2)$</p><p>$1+m^2$ はいつも正だから、$D$ の符号は $r^2-d^2$ の符号と同じ。</p>
<h3>どちらを使うか</h3><ul><li><b>個数・接線・弦の長さ</b>だけなら、距離が速い。弦の長さは三平方の定理で $2\\sqrt{r^2-d^2}$。</li><li><b>共有点の座標</b>も要るなら、連立して二次方程式を解く。</li></ul>
<h3>つまずきやすい所</h3><ul><li>距離の公式は $ax+by+c=0$ の形に直してから使う。$k$ に絶対値がつくので、接する $k$ は正と負の2つある。</li><li>円の中心が原点でないときは、中心の座標を公式に代入する。</li><li>円の外の点から引ける接線は<b>必ず2本</b>。傾き $m$ が1つしか出なければ、縦の直線 $x=(\\text{一定})$ を確かめる。</li></ul>`,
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
