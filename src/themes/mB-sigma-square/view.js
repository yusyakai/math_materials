(() => {
const { C } = MA, M = MA.math['mB-sigma-square'], H = M.H;
const COL = [C.main, C.max, C.min], NAME = ['もとの表', '右へ 120° 回す', '左へ 120° 回す'];
/** 図の縦横（1マス=1）。n が小さいときは広めにとって、文字が図からはみ出ないようにする */
const box = n => Math.max(n, 3);
/** 並べる3枚の、下の辺の中央の位置 */
const place = n => { const b = box(n), dx = (b + .5) / 2, h = (n - 1) * H; return [[0, h + 1.9], [-dx, 0], [dx, 0]]; };
const disc = (g, x, y, r, v, n, col) => { g.circle([x, y], r, { color: col, w: 1.2, fill: col, fop: .1 + .5 * v / n, n: 36 }); };
const ring = (g, x, y, r) => g.circle([x, y], r, { color: C.ink, w: 4.5, n: 48 });
const cap = (g, k, mx) => Math.min(mx, g.kx * k / g.fs);
const table = (g, n, j, ox, oy, f, mx) => { const z = cap(g, .56, mx);
  for (const [r, i] of M.cells(n)) { const [x, y] = M.pos(n, r, i), v = M.three(n, r, i)[j]; disc(g, ox + x, oy + y, .45, v, n, COL[j]); g.text(ox + x, oy + y, String(v), { fixed: true, size: z, bold: true, color: C.ink }); }
  if (f) { const [x, y] = M.pos(n, f.r, f.i); ring(g, ox + x, oy + y, .47); } };
MA.define({
  id: 'mB-sigma-square', subject: 'B', unit: '数列',
  title: '平方の和の公式',
  lead: '注目する場所（太い輪）を動かして、3枚の表の同じ場所にある<b>3つの数</b>をくらべよう。',
  problem: '上から $k$ 段目に、数 $k$ を $k$ 個並べた $n$ 段の三角形の表がある。これを利用して、和 $S_n=1^2+2^2+\\cdots+n^2$ を $n$ の式で表せ。',
  vary: s => s.way !== 'three' ? '$n$（表の段の数）' : '$n$（表の段の数）と、注目する場所（太い輪。上から何段目の、左から何番目か）',
  params: [
    { key: 'way', type: 'choice', label: '見方', init: 'three', options: [['one', '1枚の表'], ['three', '3枚並べる'], ['sum', '3枚の和']] },
    { key: 'r', label: '場所（上から何段目）', name: '段', min: 1, max: 7, step: 1, init: 4, marks: [1, 4, 7], when: s => s.way === 'three' },
    { key: 'i', label: '場所（左から何番目）', name: '左から', min: 1, max: 7, step: 1, init: 2, marks: [1, 4, 7], when: s => s.way === 'three' },
    { key: 'n', label: '段の数 $n$', name: 'n', min: 2, max: 7, step: 1, init: 5, marks: [2, 4, 7] }
  ],
  normalize: s => { const r = Math.min(s.r, s.n); return { r, i: Math.min(s.i, r) }; },
  layout: 'row',
  plots: [
    { ratio: .92,
      view: s => { const n = s.n, b = box(n), h = (n - 1) * H;
        if (s.way === 'three') return { x: [-b - .3, b + .3], y: [-1.3, 2 * h + 2.45], equal: true };
        if (s.way === 'one') return { x: [-b / 2 - .1, b / 2 + 1], y: [-.6, h + .6], equal: true };
        return { x: [-b / 2 - .1, b / 2 + .1], y: [-1.05, h + .6], equal: true }; },
      handles: s => { if (s.way !== 'three') return []; const [x, y] = M.pos(s.n, s.r, s.i);
        return place(s.n).slice(0, 1).map(([ox, oy]) => ({ x: ox + x, y: oy + y, name: '注目する場所', move: (u, v, t) => M.nearest(t.n, u - ox, v - oy) })); },
      draw(g, s) {
        const { n, way } = s, b = box(n);
        if (way === 'one') {
          table(g, n, 0, 0, 0, null, 1.9);
          const z = cap(g, .42, 1.3);
          for (let k = 1; k <= n; k++) { const y = (n - k) * H; g.seg([k / 2 + .05, y], [b / 2 + .1, y], { color: '#cbd5e1', w: 1.5, dash: true }); g.text(b / 2 + .2, y, `${k}^{2}`, { fixed: true, anchor: 'l', size: z, bold: true, color: C.main }); }
          return;
        }
        if (way === 'three') {
          const P = place(n);
          P.forEach(([ox, oy], j) => table(g, n, j, ox, oy, s, 1.5));
          g.text(-b - .2, P[0][1] + (n - 1) * H, NAME[0], { fixed: true, anchor: 'l', size: 1, bold: true, color: COL[0] });
          for (const j of [1, 2]) g.text(P[j][0], -.5, NAME[j], { fixed: true, dy: g.fs, size: 1, bold: true, color: COL[j] });
          return;
        }
        for (const [r, i] of M.cells(n)) { const [x, y] = M.pos(n, r, i);
          g.circle([x, y], .46, { color: C.gold, w: 1.6, fill: C.band, fop: .8, n: 36 }); g.text(x, y, '2n+1', { fixed: true, size: cap(g, .34, 1.7), bold: true, secret: true }); }
        g.text(0, -.8, '場所は n(n+1)/2 か所', { fixed: true, bold: true, color: C.gold, secret: true });
      } }
  ],
  table: (s, on) => { const { n, way } = s; if (way === 'one') return null;
    if (way === 'three') return { title: '同じ場所にある3つの数の和', rows: [['上の頂点', 1, 1], ['左下の頂点', n, 1], ['太い輪の場所', s.r, s.i]].map(([t, r, i], k) => { const T = M.three(n, r, i); return [t, { calc: 'p' + k, label: `$${T.join('+')}$`, value: `$${T[0] + T[1] + T[2]}$` }]; }),
      note: on('p0') && on('p1') && on('p2') ? 'どの場所でも $2n+1$。' : '' };
    const S = `$${M.sum(n)}$`; return { title: `$S_n$ を2通りで計算（$n=${n}$）`, rows: [
      ['3枚の合計から', { calc: 'by3', label: `$\\dfrac13\\cdot${2 * n + 1}\\cdot${M.count(n)}$`, value: S }],
      ['1段ずつ足す', { calc: 'add', label: `$${n < 4 ? MA.range(1, n).map(k => `${k}^2`).join('+') : `1^2+2^2+\\cdots+${n}^2`}$`, value: S }]],
      note: on('by3') && on('add') ? '同じ値になる。$S_n=\\dfrac16n(n+1)(2n+1)$' : '' }; },
  points: [
    '$k$ 段目の和は $k\\times k=k^2$。1枚の表の合計が $S_n$、3枚では $3S_n$。',
    '3枚を重ねると、3つの数の和は<b>どの場所でも</b> $2n+1$。場所は $\\dfrac12n(n+1)$ か所。',
    '$3S_n=(2n+1)\\cdot\\dfrac12n(n+1)$ より $S_n=\\dfrac16n(n+1)(2n+1)$'
  ],
  exercises: [
    { level: '基本', q: '次の和を求めよ。<br>(1) $1^2+2^2+3^2+\\cdots+12^2$<br>(2) $\\displaystyle\\sum_{k=1}^{10}(k^2-3k+2)$', hint: '(2) は $\\sum k^2,\\ \\sum k,\\ \\sum 1$ に分ける。',
      a: '<p>(1) $\\dfrac16\\cdot12\\cdot13\\cdot25=650$</p><p>(2) $\\dfrac16\\cdot10\\cdot11\\cdot21-3\\cdot\\dfrac12\\cdot10\\cdot11+2\\cdot10=385-165+20=240$</p>' },
    { level: '基本', q: '$11^2+12^2+13^2+\\cdots+20^2$ を求めよ。', hint: '$1^2$ から $20^2$ までの和から、何を引けばよいか。',
      a: '<p>$1^2$ から $20^2$ までの和は $\\dfrac16\\cdot20\\cdot21\\cdot41=2870$。</p><p>$1^2$ から $10^2$ までの和は $\\dfrac16\\cdot10\\cdot11\\cdot21=385$。</p><p>よって $2870-385=2485$。</p>' },
    { level: '標準', q: '奇数の平方の和 $1^2+3^2+5^2+\\cdots+(2n-1)^2$ を $n$ の式で表せ。', hint: '第 $k$ 項は $(2k-1)^2=4k^2-4k+1$。',
      a: '<p>$\\displaystyle\\sum_{k=1}^{n}(4k^2-4k+1)=4\\cdot\\frac16n(n+1)(2n+1)-4\\cdot\\frac12n(n+1)+n$</p><p>$=\\dfrac13n\\{2(n+1)(2n+1)-6(n+1)+3\\}=\\dfrac13n(4n^2-1)$</p><p>$=\\dfrac13n(2n+1)(2n-1)$。</p><p>$n=2$ のとき $\\dfrac13\\cdot2\\cdot5\\cdot3=10=1^2+3^2$ で合う。</p>' },
    { level: '標準', q: '次の和を $n$ の式で表せ。<br>(1) $1\\cdot2+2\\cdot3+3\\cdot4+\\cdots+n(n+1)$<br>(2) $1\\cdot n+2(n-1)+3(n-2)+\\cdots+n\\cdot1$', hint: '(2) の第 $k$ 項は $k(n+1-k)$。$n$ は $k$ によらない定数としてあつかう。',
      a: '<p>(1) $\\displaystyle\\sum_{k=1}^{n}(k^2+k)=\\frac16n(n+1)(2n+1)+\\frac12n(n+1)$</p><p>$=\\dfrac16n(n+1)\\{(2n+1)+3\\}=\\dfrac13n(n+1)(n+2)$</p><p>(2) $\\displaystyle(n+1)\\sum_{k=1}^{n}k-\\sum_{k=1}^{n}k^2=\\frac12n(n+1)^2-\\frac16n(n+1)(2n+1)$</p><p>$=\\dfrac16n(n+1)\\{3(n+1)-(2n+1)\\}=\\dfrac16n(n+1)(n+2)$</p>' },
    { level: '発展', q: '$A_n=1+2+\\cdots+n,\\ B_n=1^2+2^2+\\cdots+n^2$ とする。<br>(1) $B_n=9A_n$ となる自然数 $n$ を求めよ。<br>(2) $B_n$ が $A_n$ で割り切れるのは、$n$ がどのような自然数のときか。', hint: '$\\dfrac{B_n}{A_n}$ を計算する。図では「1枚の表の数の平均」にあたる。',
      a: '<p>$\\dfrac{B_n}{A_n}=\\dfrac{n(n+1)(2n+1)}6\\cdot\\dfrac2{n(n+1)}=\\dfrac{2n+1}3$</p><p>(1) $\\dfrac{2n+1}3=9$ より $n=13$。（$A_{13}=91,\\ B_{13}=819$）</p><p>(2) $2n+1$ が $3$ の倍数になればよい。$n$ を $3$ で割った余りが $0,\\ 1,\\ 2$ のとき、$2n+1$ を $3$ で割った余りは順に $1,\\ 0,\\ 2$。よって、$n$ を $3$ で割った余りが $1$ のとき。</p>' }
  ],
  thumb: { way: 'three', n: 4, r: 3, i: 2 }, thumbPlot: 0
});
})();
