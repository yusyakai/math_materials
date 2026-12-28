(() => {
const { C, clamp } = MA, M = MA.math['mA-shortest-path'];
const S = s => M.solve(s);
const cb = (n, k) => n ? `{}_{${n}}\\mathrm{C}_{${k}}` : '1';
const R = C.main, U = C.max, ROAD = '#cfd8e6', DEAD = '#e9eef5';
/** 図の寸法(px)：下に並びの列、その上に道。k は1区画の長さ */
const box = (s, w, h) => { const f = clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), b = Math.min((w - 20) / (s.m + s.n), f * 2), L = f * 2.4, Rr = f * 1.9, top = f * 2, bot = b + f * 2.9, k = Math.min((w - L - Rr) / s.m, (h - top - bot) / s.n, f * 9);
  return { f, b, k, ox: L + (w - L - Rr - k * s.m) / 2, oy: h - bot - Math.max(0, h - top - bot - k * s.n) / 2, by: h - b - f * .35 }; };
MA.define({
  id: 'mA-shortest-path', subject: 'A', unit: '場合の数と確率',
  title: '最短経路と組合せ',
  lead: '$\\mathrm{S}$ から $\\mathrm{G}$ へ遠回りせずに行く道を<b>いろいろ選んで</b>、図の道と下の矢印の列を見比べよう。',
  problem: s => `横 $m$ 区画、縦 $n$ 区画の碁盤の目の道で、左下の $\\mathrm{S}$ から${{ look: '', via: '$\\mathrm{P}$ を通って', block: '$\\mathrm{P}$ を通らずに' }[s.mode]}右上の $\\mathrm{G}$ まで遠回りしない道順は何通りか。`,
  vary: s => `横 $m$、縦 $n$（$1$ から $6$ まで）${s.mode === 'look' ? '' : 'と、交差点 $\\mathrm{P}$ の位置'}`,
  params: [
    { key: 'm', label: '横の区画 $m$', name: '横の区画の数', min: 1, max: 6, step: 1, init: 4, marks: [1, 2, 3, 4, 5, 6] },
    { key: 'n', label: '縦の区画 $n$', name: '縦の区画の数', min: 1, max: 6, step: 1, init: 3, marks: [1, 2, 3, 4, 5, 6] },
    { key: 'mode', type: 'choice', pick: true, label: '条件', init: 'look', options: [['look', 'なし'], ['via', '$\\mathrm{P}$ を通る'], ['block', '$\\mathrm{P}$ を通らない']] },
    { key: 'px', label: '$\\mathrm{P}$ の位置（右へ）', name: 'Pの横の位置', min: 0, max: 6, step: 1, init: 2, marks: [0, 1, 2, 3, 4, 5, 6], when: s => s.mode !== 'look' },
    { key: 'py', label: '$\\mathrm{P}$ の位置（上へ）', name: 'Pの縦の位置', min: 0, max: 6, step: 1, init: 1, marks: [0, 1, 2, 3, 4, 5, 6], when: s => s.mode !== 'look' },
    { key: 't', label: '道順（太い線）', name: '道順', min: 1, max: M.T, step: 1, init: 12, show: (v, s) => { const r = S(s); return r.N ? `${r.no}\\ \\text{番目}` : '\\text{なし}'; } },
    { key: 'c', type: 'toggle', label: '各交差点までの道順の数を書く', init: false }
  ],
  normalize: s => ({ px: Math.min(s.px, s.m), py: Math.min(s.py, s.n) }),
  plots: [
    { ratio: .98, title: '下の矢印は、太い線の進み方',
      view: (s, w, h) => { const q = box(s, w, h); return { pad: [6, 6, 6, 6], x: [(6 - q.ox) / q.k, (w - 6 - q.ox) / q.k], y: [(q.oy - h + 6) / q.k, (q.oy - 6) / q.k] }; },
      handles: s => s.mode === 'look' ? [] : [{ x: s.px, y: s.py, name: '交差点P', move: (x, y, q) => ({ px: clamp(Math.round(x), 0, q.m), py: clamp(Math.round(y), 0, q.n) }) }],
      draw(g, s) {
        const r = S(s), q = box(s, g.w, g.h), u = g.u, { m, n, px: a, py: b } = s, block = s.mode === 'block', free = s.mode === 'look';
        for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) g.rect(i + .1, j + .1, .8, .8, { fill: '#eef2f7', fop: .55, color: 'none' });
        const road = (p, t) => { const live = r.ok(...p) && r.ok(...t); g.seg(p, t, { color: live ? ROAD : DEAD, w: 6 }); };
        for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { if (i < m) road([i, j], [i + 1, j]); if (j < n) road([i, j], [i, j + 1]); }
        const at = [-10 * u, -14 * u]; // 数は交差点の左上
        r.seq.forEach((v, i) => g.seg(r.pts[i], r.pts[i + 1], { color: v ? R : U, w: 9 }));
        for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
          const onP = !free && i === a && j === b, end = i === m && j === n;
          if (!(onP && block)) g.pt(i, j, { r: 4, color: r.ok(i, j) ? '#64748b' : '#cbd5e1' });
          if (s.c && r.ok(i, j)) g.secret(() => g.text(i, j, String(r.up[i][j]), { fixed: true, anchor: 'r', dx: at[0], dy: at[1], size: end ? 1.12 : .98, bold: end, color: end ? '#111827' : onP ? C.accent : block && i >= a && j >= b ? C.min : '#334155' }));
        }
        for (const [i, j] of [[0, 0], [m, n]]) if (!(block && i === a && j === b)) g.pt(i, j, { r: 8, color: C.ink });
        g.text(0, 0, 'S', { fixed: true, dx: -15 * u, dy: 16 * u, bold: true, size: 1.2 }).text(m, n, 'G', { fixed: true, dx: 17 * u, dy: -15 * u, bold: true, size: 1.2 });
        if (block) { const d = 9 * u / g.kx; g.circle([a, b], 13 * u / g.kx, { fill: '#fff', fop: 1, color: C.accent, w: 2.5 }); for (const e of [1, -1]) g.seg([a - d * .75, b - e * d * .75], [a + d * .75, b + e * d * .75], { color: C.accent, w: 4 }); }
        else if (!free) g.pt(a, b, { r: 9, color: C.accent });
        if (!free) g.text(a, b, 'P', { fixed: true, dx: 19 * u, dy: 17 * u, bold: true, size: 1.1, color: C.accent });
        // 並びの列
        const L = m + n, bw = q.b, x0 = (g.w - bw * L) / 2, y0 = q.by, pt = (x, y) => [g.ux(x), g.uy(y)], c = bw * .28;
        r.seq.forEach((v, i) => { const X = x0 + i * bw, col = v ? R : U, mx = X + bw / 2, my = y0 + bw / 2, e = bw * .05;
          g.poly([pt(X + e, y0 + e), pt(X + bw - e, y0 + e), pt(X + bw - e, y0 + bw - e), pt(X + e, y0 + bw - e)], { fill: col, fop: .12, color: col, w: 1.6 });
          g.arrow(v ? pt(mx - c, my) : pt(mx, my + c), v ? pt(mx + c, my) : pt(mx, my - c), { color: col, w: Math.min(4, bw * .11 / u), head: 4 }); });
        if (!r.N) g.text(g.ux(g.w / 2), g.uy(y0 + bw / 2), a + b ? 'G に入れないので、道は1本もない' : 'S から出られないので、道は1本もない', { fixed: true, bold: true, color: C.accent });
        else if (s.mode === 'via') { const X = x0 + (a + b) * bw; g.seg(pt(X, y0 - 5 * u), pt(X, y0 + bw + 2 * u), { color: C.accent, w: 4 }); g.text(g.ux(X), g.uy(y0 - g.fs * .75), 'P', { fixed: true, bold: true, size: .95, color: C.accent }); }
      } }
  ],
  thumb: { m: 4, n: 3, t: 12, mode: 'look', c: true }, thumbPlot: 0,
  table: (s, on) => { const r = S(s), { m, n, px: a, py: b } = s, all = cb(m + n, m), tight = t => m + n < 10 ? t : t.replace(/\\times|[-+]/g, '{$&}'), p1 = cb(a + b, a), p2 = cb(m - a + n - b, m - a), shut = s.mode === 'block' && a === m && b === n;
    const [f, v] = s.mode === 'look' ? [all, r.N] : s.mode === 'via' ? [`${p1}\\times ${p2}`, r.N] : [`${all}-${p1}\\times ${p2}`, r.N];
    return { head: ['矢印の並べ方', '$\\mathrm{G}$ の左の数＋下の数'], rows: [
      [{ calc: 'c', label: `$${tight(f)}$`, value: `$${v}$` }, shut ? '$\\mathrm{G}$ に入れない' : { calc: 'u', label: `$${tight(r.up[m - 1][n] + '+' + r.up[m][n - 1])}$`, value: `$${r.up[m - 1][n] + r.up[m][n - 1]}$` }]],
      note: on('c') && (shut || on('u')) ? `$\\mathrm{S}$ から $\\mathrm{G}$ まで $${r.N}$ 通り。${shut ? '' : 'どちらで数えても同じ。'}` : '' }; },
  points: [
    '道順は、→ $m$ 個と ↑ $n$ 個の並べ方と1対1に対応し、${}_{m+n}\\mathrm{C}_m$ 通り。',
    '$\\mathrm{P}$ を通る：（$\\mathrm{S}$ から $\\mathrm{P}$）$\\times$（$\\mathrm{P}$ から $\\mathrm{G}$）。',
    '$\\mathrm{P}$ を通らない：（すべて）$-$（$\\mathrm{P}$ を通る）。',
    '書き込みで数えるときは、左の数と下の数を足していく。'
  ],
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
