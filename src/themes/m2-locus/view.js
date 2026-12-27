(() => {
const { C, num } = MA, M = MA.math['m2-locus'], { dist, H, R, AY } = M, A = [-H, 0], B = [H, 0];
const rm = t => `\\mathrm{${t}}`, isR = s => s.mode === 'ratio', all = s => s.show === 'all';
/** 分母が小さい分数で書けるときだけ分数、だめなら小数。[TeX, ちょうどの値か] */
const F = v => { const t = MA.frac(v, 20), m = /frac\{(\d+)/.exec(t); if (m && +m[1] > 99) return [num(v), false]; return [t, !t.includes('.')]; };
const eqT = (cx, cy, r) => { const sh = (v, c) => { const z = MA.round(c, 9); if (z === 0) return `${v}^2`; return `\\left(${v}${z > 0 ? '-' : '+'}${F(Math.abs(z))[0]}\\right)^2`; }, simple = !F(r)[0].includes('frac');
  const t = `${sh('x', cx)}+${sh('y', cy)}=${simple ? `${F(r)[0]}^2` : `\\left(${F(r)[0]}\\right)^2`}`; return [cx, cy, r].every(v => F(v)[1]) ? t : t.replace('=', '\\fallingdotseq '); };
const val = v => { const [t, ok] = F(v); return ok ? `=${t}` : `\\fallingdotseq ${t}`; };
const ptT = (x, y) => { const a = F(x), b = F(y); return `${a[1] && b[1] ? '' : '\\fallingdotseq '}(${a[0]},\\ ${b[0]})`; };
/** 図の下に、2つの長さを図と同じ縮尺の棒で並べる。比が簡単なら同じ大きさの目もりで区切る */
const bars = (g, rows) => {
  const y0 = g.h - g.pad[2], bh = g.pad[2] / 2 - 5, x = g.pad[3] + g.fs * 2.1;
  rows.forEach(([name, len, col, n], i) => { const y = y0 + 8 + i * (bh + 1), w = Math.max(1, len * g.kx), hh = bh - 6;
    let o = `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" fill="${col}"/>`;
    if (n) for (let c = 1; c < n; c++) o += `<path d="M${(x + w * c / n).toFixed(1)} ${y.toFixed(1)}v${hh.toFixed(1)}" stroke="#fff" stroke-width="${(2 * g.u).toFixed(1)}"/>`;
    g.top.push(o); const at = (px, t, an, op) => g.text(g.ux(px), g.uy(y + hh / 2), t, { fixed: true, anchor: an, color: col, bold: true, ...op });
    at(x - 6, name, 'r'); at(x + w + 6, num(len), 'l'); });
};
const cells = (m, n) => m <= 12 && n <= 12 ? [m, n] : [0, 0];
const drawR = (g, s) => {
  const o = M.ratio(s.k), P = M.P(o, s.p), k0 = o.L * (1 - s.p / 50), [m, n] = cells(...M.pair(s.k)), path = l => M.at(o, l);
  if (all(s)) {
    if (o.line) g.vline(0, { color: C.main, w: 5 }); else { g.circle([o.cx, 0], o.r, { color: C.main, w: 5, n: 240, fill: C.main, fop: .05 }); g.seg([o.c, 0], [o.d, 0], { color: C.gold, w: 4, dash: true }); }
    if (s.bis && !o.line) { g.seg(P, [o.c, 0], { color: C.accent, w: 2.5 }).seg(P, [o.d, 0], { color: C.accent, w: 2.5 }); if (Math.abs(P[1]) > .7) g.angle(P, [o.c, 0], [o.d, 0], { right: true, r: 24, w: 2.5 }); }
  } else {
    if (o.L - k0 > 1e-6) g.param(path, { from: o.L, to: k0, color: C.main, w: 5, n: 160 });
    for (let w = 0; w <= s.p; w += 5) g.pt(...M.P(o, w), { color: C.main, r: 4 });
  }
  g.seg(A, B, { color: C.ink, w: 3 }).seg(A, P, { color: C.max, w: 4 }).seg(B, P, { color: C.min, w: 4 });
  g.pt(...A, { r: 7, label: 'A', bold: true, dir: 'sw' }).pt(...B, { r: 7, label: 'B', bold: true, dir: o.sgn < 0 ? 'se' : 's' });
  if (all(s)) {
    const e = o.sgn > 0 ? 1 : -1, gap = 12 * g.u, name = (x, t, side, dx) => g.text(x, 0, t, { fixed: true, anchor: side > 0 ? 'l' : 'r', dx: side * dx, dy: -g.fs * .9, color: C.gold, bold: true }); // 円の外側の、軸より上に置く
    g.pt(o.c, 0, { color: C.gold, r: 7 }); name(o.c, 'C', -e, Math.abs(o.c) < .9 ? Math.max(gap, Math.abs(o.c) * g.kx + 6 * g.u) : gap);
    if (!o.line) { if (Math.abs(o.d) < g.x1) { g.pt(o.d, 0, { color: C.gold, r: 7 }); name(o.d, 'D', e, gap); } else g.text(o.sgn > 0 ? g.x1 : g.x0, 0, o.sgn > 0 ? 'D はこの先 →' : '← D はこの先', { fixed: true, anchor: o.sgn > 0 ? 'r' : 'l', dy: -g.fs * 1.6, color: C.gold, size: .9, bold: true });
      if (Math.abs(o.cx) < g.x1 - .3) g.pt(o.cx, 0, { color: C.main, r: 5, open: true, label: '中心', size: .85, dir: 'n' }); }
  }
  g.pt(...P, { color: C.accent, r: 10, label: 'P', bold: true, dir: P[1] < 0 ? 's' : 'n' });
  bars(g, [['AP', dist(A, P), C.max, m], ['BP', dist(B, P), C.min, n]]);
};
const drawD = (g, s) => {
  const o = M.div(s.j, s.ax, s.q), T = Math.PI / 180, [p, , q] = M.pair12(s.j);
  g.circle([0, 0], R, { color: '#8fa1bd', w: 3 });
  if (all(s)) { g.circle(o.O, o.r, { color: C.main, w: 5, fill: C.main, fop: .07 });
    g.seg(o.A, [0, 0], { color: C.gray, dash: true, w: 2 }).seg([0, 0], o.Q, { color: C.gray, w: 3 }).seg(o.O, o.M, { color: C.main, w: 3 }); }
  else { if (s.q > 0) g.arc(o.O, o.r, 0, s.q * T, { color: C.main, w: 5, n: 160 }); for (let d = 0; d <= s.q; d += 15) { const e = M.div(s.j, s.ax, d).M; g.pt(...e, { color: C.main, r: 3.5 }); } }
  g.seg(o.A, o.Q, { color: C.min, w: 4 }).seg(o.A, o.M, { color: C.max, w: 6 });
  g.pt(0, 0, { r: 5, color: C.gray });
  if (all(s)) g.pt(...o.O, { r: 6, color: C.main, open: true, label: '中心', size: .85, dir: 's' });
  g.pt(...o.A, { r: 9, label: 'A', bold: true, dir: 'n' }).pt(...o.Q, { r: 9, color: C.min, label: 'Q', bold: true, dir: o.Q[1] < 0 ? 's' : 'nw' }).pt(...o.M, { r: 10, color: C.accent, label: 'M', bold: true, dir: 'n' });
  bars(g, [['AM', dist(o.A, o.M), C.max, p], ['AQ', dist(o.A, o.Q), C.min, q]]);
};
const quiz = '（図を予想してから「全体」で確かめる）';
MA.define({
  id: 'm2-locus', subject: '2', unit: '図形と方程式',
  title: '軌跡（アポロニウスの円と中点の軌跡）',
  lead: '条件を守って点を動かすと、どんな跡が残る？ <b>まず予想</b>してから、動かして確かめよう。',
  params: [
    { key: 'mode', type: 'choice', label: '条件', init: 'ratio', options: [['ratio', '$\\mathrm{AP}:\\mathrm{BP}$ が一定'], ['div', '線分 $\\mathrm{AQ}$ の内分点 $\\mathrm{M}$']] },
    { key: 'show', type: 'choice', label: '跡', init: 'trail', options: [['trail', '通った所だけ'], ['all', '全体']] },
    { key: 'p', label: '点 $\\mathrm{P}$ を動かす', name: 'Pの位置', min: 0, max: 100, step: 1, init: 24, show: v => `${v}\\,\\%`, when: isR },
    { key: 'k', label: '比の値 $k$', name: '比の値k', min: 0.3, max: 3, step: 0.05, init: 2, marks: [0.5, 1, 2, 3], show: v => { const [m, n] = M.pair(v); return `${num(v)}\\ (${m}:${n})`; }, when: isR },
    { key: 'q', label: '点 $\\mathrm{Q}$ を動かす', name: 'Qの位置', min: 0, max: 360, step: 3, init: 81, marks: [[0, '0°'], [180, '180°'], [360, '360°']], show: v => `${v}^\\circ`, when: s => !isR(s) },
    { key: 'j', label: '$\\mathrm{AM}:\\mathrm{MQ}$', name: '内分の比', min: 2, max: 10, step: 1, init: 6, marks: [[4, '1:2'], [6, '1:1'], [8, '2:1']], show: v => { const [a, b] = M.pair12(v); return `${a}:${b}`; }, when: s => !isR(s) },
    { key: 'ax', label: '定点 $\\mathrm{A}$ の $x$ 座標', name: 'Aのx座標', min: -9, max: 9, step: 1, init: 9, marks: [-4, 0, 4], when: s => !isR(s) },
    { key: 'bis', type: 'toggle', label: '線分 $\\mathrm{PC},\\ \\mathrm{PD}$ をかく', init: false, when: s => isR(s) && all(s) }
  ],
  plots: [{ ratio: .92, view: (s, w, h) => ({ x: [-11, 11], y: [-7, 7], equal: true, pad: [10, 12, Math.max(58, h * .15), 12] }),
    draw(g, s) { const left = isR(s) && s.k < 1 - 1e-9; // k<1 の軌跡は y 軸の左側に来るので、目もりの文字を右側に置く
      g.grid({ step: [1, 1] }).axes({ xticks: [[-10, '-10'], [-5, '-5'], [5, '5'], [10, '10']], yticks: left ? false : [[-5, '-5'], [5, '5']], origin: !left });
      if (left) for (const y of [-5, 0, 5]) { if (y) g.seg([-4 / g.kx, y], [4 / g.kx, y], { color: C.ink, w: 1.6 }); g.text(0, y, y ? `${y}` : 'O', { fixed: true, anchor: 'l', dx: 7, dy: y ? 0 : g.fs * .8, size: y ? .85 : .95, color: '#334155' }); }
      (isR(s) ? drawR : drawD)(g, s); },
    handles: s => { if (isR(s)) { const o = M.ratio(s.k), P = M.P(o, s.p); return [{ x: P[0], y: P[1], name: '点Pを動かす', move: (x, y, s) => ({ p: M.wOf(M.ratio(s.k), x, y) }) }]; }
      const o = M.div(s.j, s.ax, s.q); return [{ x: o.A[0], y: o.A[1], name: '点Aを動かす', move: x => ({ ax: x }) }, { x: o.Q[0], y: o.Q[1], name: '点Qを動かす', move: (x, y) => ({ q: (Math.atan2(y, x) * 180 / Math.PI + 360) % 360 }) }]; } }],
  thumb: { show: 'all', p: 22 },
  formula: s => {
    if (isR(s)) { const [m, n] = M.pair(s.k), o = M.ratio(s.k), c = `$\\mathrm{AP}:\\mathrm{BP}=${m}:${n}$`; return !all(s) ? `条件：${c}<br>$\\mathrm{A}(-3,0),\\ \\mathrm{B}(3,0)$` : `${c}<br>$${o.line ? 'x=0' : eqT(o.cx, 0, o.r)}$`; }
    const [a, b] = M.pair12(s.j), o = M.div(s.j, s.ax, s.q), c = `$\\mathrm{AM}:\\mathrm{MQ}=${a}:${b}$`; return !all(s) ? `条件：${c}<br>$\\mathrm{A}(${s.ax},${AY})$、$\\mathrm{Q}$ は $x^2+y^2=25$ の上` : `${c}<br>$${eqT(o.O[0], o.O[1], o.r)}$`; },
  readout: s => {
    if (isR(s)) { const o = M.ratio(s.k), P = M.P(o, s.p), a = dist(A, P), b = dist(B, P), r = [['$k=\\mathrm{AP}\\div\\mathrm{BP}$', `$${num(a)}\\div${num(b)}\\fallingdotseq${num(a / b)}$`, C.max]];
      if (all(s)) { r.push([o.line ? '中点 $\\mathrm{C}$' : '内分点・外分点', o.line ? '$(0,\\ 0)$（外分点はない）' : `$\\mathrm{C}${ptT(o.c, 0)}$、$\\mathrm{D}${ptT(o.d, 0)}$`, C.gold], ['中心と半径', o.line ? '（円ではない）' : `$${ptT(o.cx, 0)}$、$r${val(o.r)}$`, C.main]); } return r; }
    const o = M.div(s.j, s.ax, s.q), a = dist(o.A, o.M), b = dist(o.A, o.Q), [p, , q] = M.pair12(s.j), r = [['$\\mathrm{AM}\\div\\mathrm{AQ}$', `$${num(a)}\\div${num(b)}\\fallingdotseq${num(a / b)}$`, C.max]];
    if (all(s)) r.push(['中心と半径', `$${ptT(...o.O)}$、$r=5\\times\\frac{${p}}{${q}}${val(o.r)}$`, C.main]); return r; },
  cases: s => { const mk = (g, i) => ({ groups: [{ title: g.t, items: g.l.map(([w, t], n) => ({ when: w, then: all(s) ? t : '', on: n === i })) }] });
    if (isR(s)) return mk({ t: `比の値と軌跡${all(s) ? '' : quiz}`, l: [['$0<k<1$', '$\\mathrm{A}$ を囲む円'], ['$k=1$', '線分 $\\mathrm{AB}$ の垂直二等分線'], ['$k>1$', '$\\mathrm{B}$ を囲む円']] }, M.ratio(s.k).sgn + 1);
    return mk({ t: `定点 $\\mathrm{A}$ の場所と軌跡${all(s) ? '' : quiz}`, l: [['$\\mathrm{A}$ が円の外', '縮んだ円。$\\mathrm{A}$ は外側'], ['$\\mathrm{A}$ が円の上', 'もとの円に $\\mathrm{A}$ で内接する円'], ['$\\mathrm{A}$ が円の中', 'もとの円の内側の円']] }, M.div(s.j, s.ax, s.q).pos); },
  questions: [
    { q: '$\\mathrm{A}$ までの距離がいつも $\\mathrm{B}$ までの距離の2倍になるように、点 $\\mathrm{P}$ を動かす。通り道はどんな形で、どのあたりにできるだろう。条件に合う点をいくつか探してから、ノートに予想をかこう。', set: { p: 0, k: 2 },
      a: '円になる。線分 $\\mathrm{AB}$ の上では $\\mathrm{B}$ 寄りの $(1,0)$、$\\mathrm{B}$ の向こう側では $(9,0)$ が条件に合い、この2点を直径の両端とする円。$\\mathrm{P}$ がどこにあっても、下の棒は $\\mathrm{AP}$ が2目もり、$\\mathrm{BP}$ が1目もりのまま。', show: { p: 24, k: 2, show: 'all' } },
    { q: '比の値 $k$ を $2$ から少しずつ小さくして $1$ に近づけ、さらに $1$ より小さくする。跡の形・大きさ・位置はどう変わるだろう。変わり方が切りかわる所で何が起きているか説明しよう。', set: { k: 2, show: 'all' },
      a: '円はどんどん大きくなり、$k=1$ で<b>まっすぐな直線</b>（線分 $\\mathrm{AB}$ の垂直二等分線）になる。$1$ を過ぎると、大きな円が反対側に現れ、$\\mathrm{A}$ を囲んで縮んでいく。$k$ が $1$ に近いと外分点 $\\mathrm{D}$ が限りなく遠くへ行き、$k=1$ では外分点がなくなるので円が閉じない。', show: { k: 1, show: 'all', p: 30 } },
    { q: '$k=2$ の円の中心は、点 $\\mathrm{B}$ だろうか。中心を計算しないで、この円をかくには、どの点が分かればよいだろう。', set: { k: 2, show: 'trail', p: 100 },
      a: '中心は $\\mathrm{B}(3,0)$ ではなく $(5,0)$。もし中心が $\\mathrm{B}$ なら $\\mathrm{BP}$ が一定になるが、棒を見ると $\\mathrm{BP}$ は伸び縮みしている。線分 $\\mathrm{AB}$ を $2:1$ に内分する点 $\\mathrm{C}$ と外分する点 $\\mathrm{D}$ が直径の両端なので、この2点からかける。', show: { k: 2, show: 'all', p: 24, bis: true } },
    { q: '条件を「線分 $\\mathrm{AQ}$ の中点 $\\mathrm{M}$」に変える。$\\mathrm{Q}$ が円を1周すると、$\\mathrm{M}$ の跡はどんな形・大きさになるだろう。定点 $\\mathrm{A}$ を動かすと変わるもの、変わらないものは何か。', set: { mode: 'div', q: 0, j: 6, ax: 9 },
      a: '半径が半分の $\\dfrac52$ の円。$\\mathrm{A}$ を動かすと円の<b>位置</b>は変わるが、<b>半径</b>は変わらない。$\\mathrm{A}$ から見て、もとの円全体を $\\dfrac12$ 倍に縮めた図になっているから。中心も $\\mathrm{A}$ ともとの円の中心を結ぶ線分の中点にある。', show: { mode: 'div', show: 'all', q: 81, j: 6, ax: 9 } }
  ],
  explain: `<h3>1. 比が一定なら、なぜ円か（式で見る）</h3><p>$\\mathrm{P}(x,y)$ とする。$\\mathrm{AP}:\\mathrm{BP}=2:1$ は $\\mathrm{AP}=2\\mathrm{BP}$、両辺は $0$ 以上なので2乗して $\\mathrm{AP}^2=4\\mathrm{BP}^2$。</p>
<p>$(x+3)^2+y^2=4\\{(x-3)^2+y^2\\}$ を整理すると $x^2+y^2-10x+9=0$、つまり $(x-5)^2+y^2=4^2$。$x^2$ と $y^2$ の係数がどちらも $1-k^2$ 倍でそろうので円になり、$k=1$ のときだけ2次の項が消えて直線になる。</p>
<h3>2. 図で見ると：2つの二等分線</h3><p>$\\mathrm{AP}:\\mathrm{BP}=\\mathrm{AC}:\\mathrm{CB}=\\mathrm{AD}:\\mathrm{DB}$ だから、$\\mathrm{PC}$ は $\\angle\\mathrm{APB}$ の二等分線、$\\mathrm{PD}$ はその外角の二等分線。2本はいつも<b>垂直</b>なので、$\\mathrm{P}$ は $\\mathrm{CD}$ を直径とする円の上にある。</p>
<h3>3. 動く点につられて動く点の軌跡</h3><p>① 動く点を $\\mathrm{Q}(s,t)$、軌跡を求める点を $\\mathrm{M}(x,y)$ と<b>別の文字</b>でおく。② $s,t$ を $x,y$ で表す。③ $\\mathrm{Q}$ の条件に代入して $s,t$ を消す。</p>
<p>例：$\\mathrm{A}(9,3)$、$s^2+t^2=25$、中点なら $s=2x-9,\\ t=2y-3$。代入して $\\left(x-\\dfrac92\\right)^2+\\left(y-\\dfrac32\\right)^2=\\left(\\dfrac52\\right)^2$。</p>
<h3>つまずきやすい所</h3><ul><li>$\\mathrm{AP}:\\mathrm{BP}=2:1$ を $2\\mathrm{AP}=\\mathrm{BP}$ としない。$\\mathrm{A}$ から遠いほうが2倍で、$\\mathrm{AP}=2\\mathrm{BP}$。2乗すると係数は $4$。</li><li>$\\mathrm{AM}:\\mathrm{MQ}=1:2$ のとき、半径は $\\dfrac12$ 倍ではなく $\\dfrac{\\mathrm{AM}}{\\mathrm{AQ}}=\\dfrac13$ 倍。</li><li>式を求めたら、<b>逆に</b>その図形の上のどの点も条件に合うかを確かめる。「三角形ができる」などの条件があれば、除く点が出る。</li></ul>`,
  exercises: [
    { level: '基本', q: '2点 $\\mathrm{A}(0,0),\\ \\mathrm{B}(6,0)$ からの距離の比が $\\mathrm{AP}:\\mathrm{BP}=1:2$ である点 $\\mathrm{P}$ の軌跡を求めよ。', hint: '$2\\mathrm{AP}=\\mathrm{BP}$ を2乗する。',
      a: '$4(x^2+y^2)=(x-6)^2+y^2$ から $x^2+y^2+4x-12=0$、つまり $(x+2)^2+y^2=16$。逆に、この円の上の点はすべて条件を満たす。<br>答え：中心 $(-2,0)$、半径 $4$ の円。（内分点 $(2,0)$ と外分点 $(-6,0)$ が直径の両端になっている。）' },
    { level: '基本', q: '2点 $\\mathrm{A}(-1,2),\\ \\mathrm{B}(3,4)$ から等しい距離にある点 $\\mathrm{P}$ の軌跡の方程式を求めよ。', hint: '比の値が $1$ の場合。$\\mathrm{AP}^2=\\mathrm{BP}^2$ とすると2次の項が消える。',
      a: '$(x+1)^2+(y-2)^2=(x-3)^2+(y-4)^2$ を整理して $8x+4y-20=0$。<br>答え：直線 $y=-2x+5$（中点 $(1,3)$ を通り、$\\mathrm{AB}$ に垂直）。' },
    { level: '標準', q: '点 $\\mathrm{Q}$ が円 $x^2+y^2=16$ の上を動くとき、点 $\\mathrm{A}(6,-2)$ と $\\mathrm{Q}$ を結ぶ線分の中点 $\\mathrm{M}$ の軌跡を求めよ。', hint: '$\\mathrm{Q}(s,t)$ とおき、$s,t$ を $\\mathrm{M}$ の座標 $x,y$ で表す。',
      a: '$x=\\dfrac{s+6}2,\\ y=\\dfrac{t-2}2$ から $s=2x-6,\\ t=2y+2$。$s^2+t^2=16$ に代入して $4(x-3)^2+4(y+1)^2=16$。<br>答え：円 $(x-3)^2+(y+1)^2=4$（中心 $(3,-1)$、半径 $2$）。' },
    { level: '標準', q: '点 $\\mathrm{Q}$ が円 $(x-3)^2+y^2=9$ の上を動くとき、点 $\\mathrm{A}(-3,6)$ と $\\mathrm{Q}$ を結ぶ線分を $2:1$ に内分する点 $\\mathrm{M}$ の軌跡を求めよ。', hint: '$\\mathrm{AM}:\\mathrm{AQ}=2:3$。半径は何倍になるか。',
      a: '$x=\\dfrac{-3+2s}3,\\ y=\\dfrac{6+2t}3$ から $s=\\dfrac{3x+3}2,\\ t=\\dfrac{3y-6}2$。$(s-3)^2+t^2=9$ に代入して $\\dfrac94(x-1)^2+\\dfrac94(y-2)^2=9$。<br>答え：円 $(x-1)^2+(y-2)^2=4$。半径は $3$ の $\\dfrac23$ 倍で $2$。' },
    { level: '発展', q: '$\\mathrm{A}(-2,0),\\ \\mathrm{B}(2,0)$ とする。$\\mathrm{AP}:\\mathrm{BP}=3:1$ を満たし、三角形 $\\mathrm{ABP}$ ができるような点 $\\mathrm{P}$ の軌跡を求めよ。また、三角形 $\\mathrm{ABP}$ の面積の最大値を求めよ。', hint: '三角形ができないのは $\\mathrm{P}$ が直線 $\\mathrm{AB}$ の上にあるとき。底辺を $\\mathrm{AB}$ と見る。',
      a: '$(x+2)^2+y^2=9\\{(x-2)^2+y^2\\}$ から $x^2+y^2-5x+4=0$、つまり $\\left(x-\\dfrac52\\right)^2+y^2=\\dfrac94$。直線 $\\mathrm{AB}$（$x$ 軸）上の点 $(1,0),\\ (4,0)$ では三角形ができない。<br>答え：この円から2点 $(1,0),\\ (4,0)$ を除いたもの。<br>底辺 $\\mathrm{AB}=4$、高さは最大で半径の $\\dfrac32$ なので、面積の最大値は $\\dfrac12\\cdot4\\cdot\\dfrac32=3$。' }
  ]
});
})();
