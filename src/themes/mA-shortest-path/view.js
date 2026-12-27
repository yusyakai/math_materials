(() => {
const { C, clamp } = MA, M = MA.math['mA-shortest-path'];
const S = s => M.solve(s);
const cb = (n, k) => n ? `{}_{${n}}\\mathrm{C}_{${k}}` : '1';
const R = C.main, U = C.max, ROAD = '#cfd8e6', DEAD = '#e9eef5';
const G = '\\mathrm{G}', SS = '\\mathrm{S}', P = '\\mathrm{P}';
/** 図の寸法(px)：下に並びの列、その上に道。k は1区画の長さ */
const box = (s, w, h) => { const f = clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), b = Math.min((w - 20) / (s.m + s.n), f * 2), L = f * 2.4, Rr = f * 1.9, top = f * 2, bot = b + f * 2.9, k = Math.min((w - L - Rr) / s.m, (h - top - bot) / s.n, f * 9);
  return { f, b, k, ox: L + (w - L - Rr - k * s.m) / 2, oy: h - bot - Math.max(0, h - top - bot - k * s.n) / 2, by: h - b - f * .35 }; };
MA.define({
  id: 'mA-shortest-path', subject: 'A', unit: '場合の数と確率',
  title: '最短経路と組合せ',
  lead: '$\\mathrm{S}$ から $\\mathrm{G}$ へ遠回りせずに行く道を<b>いろいろ選んで</b>、図の道と下の矢印の列を見比べよう。',
  params: [
    { key: 't', label: '道順', name: '道順', min: 1, max: M.T, step: 1, init: 12, show: (v, s) => { const r = S(s); return r.N ? `${r.no}\\ \\text{番目の道}` : '\\text{道がない}'; } },
    { key: 'm', label: '横の区画の数 $m$', name: '横の区画の数', min: 1, max: 6, step: 1, init: 4, marks: [1, 2, 3, 4, 5, 6] },
    { key: 'n', label: '縦の区画の数 $n$', name: '縦の区画の数', min: 1, max: 6, step: 1, init: 3, marks: [1, 2, 3, 4, 5, 6] },
    { key: 'mode', type: 'choice', label: '交差点 $\\mathrm{P}$ の役割', init: 'look', options: [['look', '数の決まり方を見る'], ['via', '必ず通る'], ['block', '通れない']] },
    { key: 'px', label: '$\\mathrm{P}$ の位置（右へ）', name: 'Pの横の位置', min: 0, max: 6, step: 1, init: 3, marks: [0, 1, 2, 3, 4, 5, 6] },
    { key: 'py', label: '$\\mathrm{P}$ の位置（上へ）', name: 'Pの縦の位置', min: 0, max: 6, step: 1, init: 2, marks: [0, 1, 2, 3, 4, 5, 6] }
  ],
  normalize: s => ({ px: Math.min(s.px, s.m), py: Math.min(s.py, s.n) }),
  plots: [
    { ratio: .98, title: `<b style="color:${R}">→</b> と <b style="color:${U}">↑</b> を、進んだ順に下へ並べている。交差点の数は、$\\mathrm{S}$ からそこまでの行き方の数`,
      view: (s, w, h) => { const q = box(s, w, h); return { pad: [6, 6, 6, 6], x: [(6 - q.ox) / q.k, (w - 6 - q.ox) / q.k], y: [(q.oy - h + 6) / q.k, (q.oy - 6) / q.k] }; },
      handles: s => [{ x: s.px, y: s.py, name: '交差点P', move: (x, y, q) => ({ px: clamp(Math.round(x), 0, q.m), py: clamp(Math.round(y), 0, q.n) }) }],
      draw(g, s) {
        const r = S(s), q = box(s, g.w, g.h), u = g.u, { m, n, px: a, py: b } = s, block = s.mode === 'block', fz = g.fs * .98;
        for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) g.rect(i + .1, j + .1, .8, .8, { fill: '#eef2f7', fop: .55, color: 'none' });
        const road = (p, t) => { const live = r.ok(...p) && r.ok(...t); g.seg(p, t, { color: live ? ROAD : DEAD, w: 6 }); };
        for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { if (i < m) road([i, j], [i + 1, j]); if (j < n) road([i, j], [i, j + 1]); }
        // 数の札：交差点の左上。注目する3つには下地をつける
        const at = [-10 * u, -14 * u], tw = v => String(v).length * .56 * fz + 8 * u;
        const tag = (i, j, col) => { const v = r.up[i][j], X = g.X(i) + at[0] + 4 * u, Y = g.Y(j) + at[1], W = tw(v), H = fz * 1.15; g.rect(g.ux(X - W), g.uy(Y + H / 2), W / g.kx, H / g.ky, { fill: '#fff', fop: 1, color: col, w: 2 }); };
        if (s.mode === 'look') g.secret(() => { if (a) tag(a - 1, b, C.gold); if (b) tag(a, b - 1, C.gold); tag(a, b, C.accent); });
        r.seq.forEach((v, i) => g.seg(r.pts[i], r.pts[i + 1], { color: v ? R : U, w: 9 }));
        for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
          const onP = i === a && j === b, end = i === m && j === n;
          if (!(onP && block)) g.pt(i, j, { r: 4, color: r.ok(i, j) ? '#64748b' : '#cbd5e1' });
          if (r.ok(i, j)) g.secret(() => g.text(i, j, String(r.up[i][j]), { fixed: true, anchor: 'r', dx: at[0], dy: at[1], size: end ? 1.12 : .98, bold: end || (onP && s.mode === 'look'), color: end ? '#111827' : onP ? C.accent : block && i >= a && j >= b ? C.min : '#334155' }));
        }
        for (const [i, j] of [[0, 0], [m, n]]) if (!(block && i === a && j === b)) g.pt(i, j, { r: 8, color: C.ink });
        g.text(0, 0, 'S', { fixed: true, dx: -15 * u, dy: 16 * u, bold: true, size: 1.2 }).text(m, n, 'G', { fixed: true, dx: 17 * u, dy: -15 * u, bold: true, size: 1.2 });
        if (block) { const d = 9 * u / g.kx; g.circle([a, b], 13 * u / g.kx, { fill: '#fff', fop: 1, color: C.accent, w: 2.5 }); for (const e of [1, -1]) g.seg([a - d * .75, b - e * d * .75], [a + d * .75, b + e * d * .75], { color: C.accent, w: 4 }); }
        else g.pt(a, b, { r: 9, color: C.accent });
        g.text(a, b, 'P', { fixed: true, dx: 19 * u, dy: 17 * u, bold: true, size: 1.1, color: C.accent });
        // 並びの列
        const L = m + n, bw = q.b, x0 = (g.w - bw * L) / 2, y0 = q.by, pt = (x, y) => [g.ux(x), g.uy(y)], c = bw * .28;
        r.seq.forEach((v, i) => { const X = x0 + i * bw, col = v ? R : U, mx = X + bw / 2, my = y0 + bw / 2, e = bw * .05;
          g.poly([pt(X + e, y0 + e), pt(X + bw - e, y0 + e), pt(X + bw - e, y0 + bw - e), pt(X + e, y0 + bw - e)], { fill: col, fop: .12, color: col, w: 1.6 });
          g.arrow(v ? pt(mx - c, my) : pt(mx, my + c), v ? pt(mx + c, my) : pt(mx, my - c), { color: col, w: Math.min(4, bw * .11 / u), head: 4 }); });
        if (!r.N) g.text(g.ux(g.w / 2), g.uy(y0 + bw / 2), a + b ? 'G に入れないので、道は1本もない' : 'S から出られないので、道は1本もない', { fixed: true, bold: true, color: C.accent });
        else if (s.mode === 'via') { const X = x0 + (a + b) * bw; g.seg(pt(X, y0 - 5 * u), pt(X, y0 + bw + 2 * u), { color: C.accent, w: 4 }); g.text(g.ux(X), g.uy(y0 - g.fs * .75), 'P', { fixed: true, bold: true, size: .95, color: C.accent }); }
      } }
  ],
  thumb: { m: 4, n: 3, t: 12, mode: 'look' }, thumbPlot: 0,
  formula: s => { const r = S(s), { m, n, px: a, py: b } = s, prod = `${cb(a + b, a)}\\times ${cb(m - a + n - b, m - a)}`, all = cb(m + n, m);
    return s.mode === 'look' ? `→ $${m}$ 個と ↑ $${n}$ 個の並べ方：$${all}=${r.total}$` : s.mode === 'via' ? `$\\mathrm{P}$ を通る：$${prod}=${r.via}$` : `$\\mathrm{P}$ を通らない：$${all}-${prod}=${r.N}$`; },
  readout: s => { const r = S(s), { px: a, py: b } = s, both = a && b;
    if (s.mode === 'look') return [['$\\mathrm{P}$ までの行き方', both ? `左 $${r.left}$ ＋ 下 $${r.below}$ $=${r.up[a][b]}$ 通り` : a + b ? `${a ? '左' : '下'}からだけ来られるので $1$ 通り` : '出発点なので $1$ 通りとする', C.accent]];
    if (s.mode === 'via') return [[`$${SS}\\to ${P}\\to ${G}$`, `$${r.toP}$ 通り $\\times\\ ${r.fromP}$ 通り $=${r.N}$ 通り`, C.accent]];
    return [['すべて − $\\mathrm{P}$ を通る', `$${r.total}-${r.toP}\\times ${r.fromP}=${r.N}$ 通り`, C.min]]; },
  questions: [
    { q: '「結果をかくす」を押してから「道順」を動かし、道をいろいろ変えよう。下の矢印の列で、<b>どの道でも変わらないもの</b>と、道によって変わるものは何だろう。そこから、道が全部で何通りあるかを計算できるだろうか。', set: { m: 4, n: 3, mode: 'look', px: 3, py: 2, t: 12 },
      a: '<p>変わらないのは矢印の個数で、いつも → が4個、↑ が3個。変わるのは<b>並ぶ順番</b>だけ。逆に、→4個と↑3個の並べ方を1つ決めると、道が1本決まる。</p><p>だから道の数は、7つの場所から → を置く4か所を選ぶ選び方の数と同じで、${}_7\\mathrm{C}_4=35$（通り）。</p>', show: { m: 4, n: 3, mode: 'look', px: 4, py: 3, t: 20 } },
    { q: '「結果をかくす」を押し、「$\\mathrm{S}$ からそこまでの行き方の数」を、$\\mathrm{S}$ に近い交差点から順にノートの図へ書き込もう。$\\mathrm{P}$ の数は、まわりのどの数から決まるだろう。<b>ほかの数を使わない</b>のはなぜだろう。', set: { m: 4, n: 3, mode: 'look', px: 2, py: 2 },
      a: '<p>左の数と下の数の<b>和</b>。遠回りをしない道では、$\\mathrm{P}$ の1つ手前にいられるのは左どなりか下どなりだけ。左から来る道と下から来る道は別の道なので、足せばよい。</p><p>右や上の交差点を通ってから $\\mathrm{P}$ へ行くと後もどりになるので、その数は使わない。いちばん下の列と左の列は、来る方向が1つしかないので $1$ のまま。</p>', show: { m: 4, n: 3, mode: 'look', px: 3, py: 2 } },
    { q: '$\\mathrm{S}$ から3歩で着く交差点は4つある。その1つずつを「必ず通る」にして道の数を調べ、<b>4つの数を足す</b>といくつになるだろう。足す前に予想し、理由も考えよう。', set: { m: 4, n: 3, mode: 'via', px: 0, py: 3, t: 1 },
      a: '<p>左上から順に $1,\\ 12,\\ 18,\\ 4$ で、和は $35$。すべての道の数と一致する。</p><p>どの道も、3歩目が終わったときに4つのうちの<b>ちょうど1つ</b>にいる。だから、すべての道が重なりなく、もれなく4つに分かれる。</p>', show: { m: 4, n: 3, mode: 'via', px: 2, py: 1, t: 5 } },
    { q: '$\\mathrm{P}$ を「通れない」に変えると、交差点の数のうち<b>変わるのはどこ</b>だろう。変わらないのはどこだろう。$\\mathrm{G}$ の数はいくつ減るだろう。', set: { m: 4, n: 3, mode: 'look', px: 2, py: 1 },
      a: '<p>変わるのは、$\\mathrm{P}$ から先に行ける交差点（$\\mathrm{P}$ と同じかそれより右で、しかも同じかそれより上）だけ。ほかの交差点へ行く道は、もともと $\\mathrm{P}$ を通らないので変わらない。</p><p>$\\mathrm{G}$ の数が減る分は、$\\mathrm{P}$ を通る道の数 $3\\times6=18$ で、$35-18=17$ になる。</p>', show: { m: 4, n: 3, mode: 'block', px: 2, py: 1, t: 1 } }
  ],
  explain: `<h3>道と「矢印の並べ方」は1対1に対応する</h3><p>横 $m$ 区画、縦 $n$ 区画の町で、遠回りをしない道は → を $m$ 回、↑ を $n$ 回進む。道が違えば並び方が違い、並び方が違えば道が違う。だから、道を数える代わりに並べ方を数えてよい。$m+n$ 個の場所から → を置く $m$ か所を選んで</p><p>$$\\text{最短経路の数}={}_{m+n}\\mathrm{C}_m$$</p><p>同じものを含む順列の考え方で $\\dfrac{(m+n)!}{m!\\,n!}$ としても同じ値になる。</p>
<h3>数を書き込む方法</h3><p>交差点の数は、左の数と下の数の和になる。最後の1歩が → か ↑ かで分けているからで、右へ $i$、上へ $j$ の交差点（$i\\geqq 1,\\ j\\geqq 1$）では</p><p>$$\{}_{i+j}\\mathrm{C}_i={}_{i+j-1}\\mathrm{C}_{i-1}+{}_{i+j-1}\\mathrm{C}_i$$</p><p>図を $\\mathrm{S}$ が上に来るように回すと、数の並びは<b>パスカルの三角形</b>になっている。</p>
<h3>交差点 $\\mathrm{P}$ に条件があるとき</h3><table><tr><th>条件</th><th>数え方</th></tr><tr><td>$\\mathrm{P}$ を必ず通る</td><td>（$\\mathrm{S}$ から $\\mathrm{P}$）$\\times$（$\\mathrm{P}$ から $\\mathrm{G}$）</td></tr><tr><td>$\\mathrm{P}$ を通れない</td><td>（すべて）$-$（$\\mathrm{P}$ を通る）</td></tr></table><p>通れない所がいくつもあるときや町の形がふぞろいのときは、公式1つでは表しにくい。それでも、通れない交差点の数を $0$ として、左と下を足していけば数えられる。</p>
<h3>つまずきやすい所</h3><ul><li>「$\\mathrm{P}$ を通る」は<b>かけ算</b>。$\\mathrm{P}$ までの道の1本ずつに、$\\mathrm{P}$ からの道がどれでもつなげられるから。</li><li>$\{}_{m+n}\\mathrm{C}_m$ の $m+n$ は<b>歩数</b>（区画の数）で、交差点の数ではない。横向きの道が $5$ 本あるとき、縦の区画の数は $4$。</li><li>通れないのが<b>交差点</b>か、交差点の間の<b>道</b>かを読み分ける。道1本だけが通れないときは、その道の手前の交差点までは行ける。</li></ul>`,
  exercises: [
    { level: '基本', q: '横に5区画、縦に2区画の碁盤の目の形をした町がある。左下の角から右上の角まで、遠回りをせずに行く道は何通りあるか。', hint: '→ と ↑ をそれぞれ何個並べるか。',
      a: '<p>→5個と↑2個の並べ方の数と同じ。7つの場所から↑を置く2か所を選んで</p><p>${}_7\\mathrm{C}_2=\\dfrac{7\\cdot6}{2\\cdot1}=21$（通り）</p>', show: { m: 5, n: 2, mode: 'look', px: 5, py: 2, t: 1 } },
    { level: '標準', q: '横に5区画、縦に4区画の町で、左下の角を $\\mathrm{S}$、右上の角を $\\mathrm{G}$ とする。$\\mathrm{S}$ から右へ2区画、上へ2区画の交差点を $\\mathrm{P}$ とするとき、$\\mathrm{S}$ から $\\mathrm{G}$ までの最短経路について、次の数を求めよ。<br>(1) $\\mathrm{P}$ を通るもの<br>(2) $\\mathrm{P}$ を通らないもの', hint: '$\\mathrm{P}$ から $\\mathrm{G}$ までは、右へ何区画、上へ何区画か。',
      a: '<p>(1) $\\mathrm{S}$ から $\\mathrm{P}$ は ${}_4\\mathrm{C}_2=6$ 通り。$\\mathrm{P}$ から $\\mathrm{G}$ は右へ3、上へ2なので ${}_5\\mathrm{C}_2=10$ 通り。よって $6\\times10=60$（通り）</p><p>(2) すべての最短経路は ${}_9\\mathrm{C}_4=126$ 通り。よって $126-60=66$（通り）</p>', show: { m: 5, n: 4, mode: 'via', px: 2, py: 2, t: 1 } },
    { level: '標準', q: '白玉5個と黒玉3個を左から横1列に並べる。同じ色の玉は区別しない。左から4個目までの中に、黒玉がちょうど1個ある並べ方は何通りあるか。また、この並べ方を最短経路に置きかえると、どんな道を数えていることになるか。', hint: '白を →、黒を ↑ と読みかえる。4個並べ終えたとき、どの交差点にいるか。',
      a: '<p>白を →、黒を ↑ と読む。横5区画、縦3区画の町で、4歩進んだときに黒が1個なら、右へ3、上へ1の交差点にいる。つまり<b>その交差点を通る最短経路</b>を数えることになる。</p><p>前の4個は白3個と黒1個で ${}_4\\mathrm{C}_1=4$ 通り、後の4個は白2個と黒2個で ${}_4\\mathrm{C}_2=6$ 通り。よって $4\\times6=24$（通り）</p>', show: { m: 5, n: 3, mode: 'via', px: 3, py: 1, t: 1 } },
    { level: '標準', q: '横に4区画、縦に4区画の町で、左下の角を $\\mathrm{S}$、右上の角を $\\mathrm{G}$ とする。$\\mathrm{S}$ から右へ $x$ 区画、上へ $y$ 区画の交差点を $(x,\\ y)$ と書く。次の場合に、$\\mathrm{S}$ から $\\mathrm{G}$ までの最短経路は何通りあるか。<br>(1) $(2,\\ 2)$ と $(3,\\ 2)$ を結ぶ道が通れない<br>(2) (1) に加えて、交差点 $(1,\\ 3)$ も通れない', hint: '(1) 通れない道を通る経路の数を引く。(2) 1つの経路が、通れない道と $(1,\\ 3)$ の両方を通ることはあるか。',
      a: '<p>(1) すべての経路は ${}_8\\mathrm{C}_4=70$ 通り。このうち $(2,\\ 2)$ から $(3,\\ 2)$ へ進むものは、$\\mathrm{S}$ から $(2,\\ 2)$ が ${}_4\\mathrm{C}_2=6$ 通り、$(3,\\ 2)$ から $\\mathrm{G}$ が ${}_3\\mathrm{C}_1=3$ 通りなので $6\\times3=18$ 通り。よって $70-18=52$（通り）</p><p>(2) $(1,\\ 3)$ を通るものは ${}_4\\mathrm{C}_1\\times{}_4\\mathrm{C}_1=16$ 通り。$(1,\\ 3)$ を通ると、もう下へはもどれないので、(1) の道は通らない。重なりがないから $52-16=36$（通り）</p><p>(1) では交差点 $(2,\\ 2)$ は通れるので、$(2,\\ 2)$ を通る経路を全部引いてはいけない。</p>' },
    { level: '発展', q: '→5個と↑3個を1列に並べる。左から何個目までを見ても、<b>→ の個数が ↑ の個数以上</b>になっている並べ方は何通りあるか。', hint: '横5、縦3の町に直す。右へ $x$、上へ $y$ の交差点のうち、通ってよいのは $x\\geqq y$ の所だけ。数を書き込もう。',
      a: '<p>通ってよい交差点は $x\\geqq y$ の所だけなので、そのほかを $0$ と考えて、左と下の数を足していく。</p><table><tr><th></th><th>$x=0$</th><th>$1$</th><th>$2$</th><th>$3$</th><th>$4$</th><th>$5$</th></tr><tr><th>$y=3$</th><td></td><td></td><td></td><td>5</td><td>14</td><td><b>28</b></td></tr><tr><th>$y=2$</th><td></td><td></td><td>2</td><td>5</td><td>9</td><td>14</td></tr><tr><th>$y=1$</th><td></td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr><tr><th>$y=0$</th><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td></tr></table><p>よって $28$ 通り。</p>' }
  ]
});
})();
