(() => {
const { C, prog } = MA, M = MA.math['mB-sigma-square'], H = M.H;
const COL = [C.main, C.max, C.min], NAME = ['もとの表', '右へ 120° 回す', '左へ 120° 回す'], DEG = [0, -120, 120];
/** 図の縦横（1マス=1）。n が小さいときは広めにとって、文字が図からはみ出ないようにする */
const box = n => Math.max(n, 3);
/** 並べる3枚の、下の辺の中央の位置 */
const place = n => { const b = box(n), dx = (b + .5) / 2, h = (n - 1) * H; return [[0, h + 1.9], [-dx, 0], [dx, 0]]; };
const disc = (g, x, y, r, v, n, col, op = 1) => { g.circle([x, y], r, { color: col, w: 1.2, op, fill: '#fff', fop: 1, n: 36 }).circle([x, y], r, { color: 'none', w: 0, fill: col, fop: (.1 + .5 * v / n) * op, n: 36 }); };
const cap = (g, k, mx) => Math.min(mx, g.kx * k / g.fs), sgn = d => d > 0 ? '+1' : d < 0 ? '−1' : '±0';
const chg = (n, a, b) => { const p = M.three(n, ...a), q = M.three(n, ...b); return q.map((v, k) => v - p[k]); };
const say = d => d ? `$${d > 0 ? '+' : '-'}1$` : '変わらず';
const STEPS = s => { const n = s.n, N = 2 * n + 1, w = M.three(n, 1, 1), a = chg(n, M.path[0], M.path[1]), b = chg(n, M.path[1], M.path[2]), mv = d => `1枚目は${say(d[0])}、2枚目は${say(d[1])}、3枚目は${say(d[2])}`;
  return ['$k$ 段目には、$k$ が $k$ 個ならんでいる。',
    '$k$ 段目の和は $k\\times k=k^2$。だから、表の数を全部たすと $S_n$ になる。',
    '同じ表を2枚写して、右と左に $120^\\circ$ 回す。3枚とも、合計は $S_n$ のまま。',
    `いちばん上の3つの数は $1,\\ n,\\ n$。和は $${w.join('+')}=${N}$ で、$2n+1$`,
    `左下へ1つ動くと、${mv(a)}。3つの和は変わらない。`,
    `右へ1つ動くと、${mv(b)}。くり返せばどこへでも行けるので、和はどこでも $2n+1$`,
    '重ねると、どの場所も $2n+1$。3枚の合計は $3S_n=(2n+1)\\times$（場所の数）']; };
const mix = (p, q, u) => p.map((v, i) => v + (q[i] - v) * u);
MA.define({
  id: 'mB-sigma-square', subject: 'B', unit: '数列',
  title: '平方の和の公式',
  lead: '三角形に並べた数の表を3枚、向きを変えて重ねると、どの場所でも3つの数の和が $2n+1$ になる。',
  problem: '上から $k$ 段目に、数 $k$ を $k$ 個並べた $n$ 段の三角形の表がある。これを利用して、和 $S_n=1^2+2^2+\\cdots+n^2$ を $n$ の式で表せ。',
  vary: '$n$（表の段の数）を $2$ から $7$ まで',
  params: [
    { key: 'st', type: 'step', init: 0, ms: 2200, steps: STEPS },
    { key: 'n', label: '段の数 $n$', name: 'n', min: 2, max: 7, step: 1, init: 5, marks: [2, 3, 4, 5, 6, 7] }
  ],
  plots: [
    { ratio: .92,
      view: s => { const n = s.n, b = box(n), h = (n - 1) * H, o = place(n)[0][1], one = { x: [-b / 2 - .3, b / 2 + 1], y: [o - .6, o + h + .6] }, all = { x: [-b - .3, b + .3], y: [-1.3, 2 * h + 2.45] }, end = { x: [-b / 2 - .3, b / 2 + .3], y: [o - 1.15, o + h + .6] };
        const u = prog(s.st, 2, 0, .4), w = prog(s.st, 6, .5, 1), v = { x: mix(mix(one.x, all.x, u), end.x, w), y: mix(mix(one.y, all.y, u), end.y, w) }; return { ...v, equal: true }; },
      draw(g, s) {
        const { n, st } = s, b = box(n), P = place(n), p = (i, a, z) => prog(st, i, a, z), O = P[0], h = (n - 1) * H, T = (x, y, t, o) => g.text(x, y, t, { fixed: true, bold: true, ...o });
        const slide = p(2, .2, .6), spin = p(2, .6, 1), join = p(6, 0, .55), done = p(6, .55, .8), z = cap(g, .56, 1.9);
        // 1段の和
        const row = p(1) * (1 - p(2, 0, .2)); if (row > 0) for (let k = 1; k <= n; k++) { const y = O[1] + (n - k) * H, q = MA.clamp(row * (n + 1) - k + 1, 0, 1); if (q > 0) g.seg([k / 2 + .05, y], [k / 2 + .05 + (b / 2 + .05 - k / 2) * q, y], { color: '#94a3b8', w: 1.5, dash: true }); if (q > .9) T(b / 2 + .2, y, `${k}^{2}`, { anchor: 'l', size: cap(g, .42, 1.3), color: C.main }); }
        // 写した2枚。もとの表の上から、回りながら動く
        const bare = j => j && slide < .5 || join > .2; // 重なっている間は数を書かない
        const table = (j, ox, oy, deg, op) => { for (const [r, i] of M.cells(n)) { const [x, y] = M.turn(n, r, i, deg); disc(g, ox + x, oy + y, .45, r, n, COL[j], op); if (!bare(j)) T(ox + x, oy + y, String(r), { size: z, color: C.ink }); } };
        const at = j => { const q = mix(O, P[j], slide); return mix(q, O, join); };
        if (done < 1) for (const j of slide > 0 ? [0, 1, 2] : [0]) { if (join === 1 && j < 2) continue; table(j, ...(j ? at(j) : O), DEG[j] * spin, 1); }
        // 注目する場所
        const k4 = p(4, .1, .7), k5 = p(5, .1, .7), ring = st >= 3 && st <= 5 ? 1 : st > 2 && st < 3 && p(3, .3, 1) > .5 ? 1 : 0;
        if (ring) { const [a, c, d] = M.path.map(q => M.pos(n, ...q)), c0 = mix(mix(a, c, k4), d, k5), from = st > 4 ? c : a, to = st > 4 ? d : c, now = st >= 5 ? 2 : st >= 4 ? 1 : 0, moving = st !== Math.round(st);
          P.forEach(([ox, oy], j) => { if (st > 3) { g.circle([ox + from[0], oy + from[1]], .47, { color: C.accent, w: 2.4, dash: true, n: 48 }); }
            g.circle([ox + c0[0], oy + c0[1]], .47, { color: C.ink, w: 4.5, n: 48 });
            if (st >= 4 && !moving) { const dv = chg(n, M.path[now - 1], M.path[now])[j], side = now === 1 ? -1 : 1; T(ox + to[0] + side * .62, oy + to[1], sgn(dv), { anchor: side < 0 ? 'r' : 'l', size: cap(g, .62, 1.35), color: dv ? C.accent : C.gray }); } });
          if (!moving) T(b + .2, O[1] + h, `${M.three(n, ...M.path[now]).join('+')}=${2 * n + 1}`, { anchor: 'r', size: 1.15, color: C.ink }); }
        if (st >= 2 && st <= 5) { T(-b - .2, O[1] + h, NAME[0], { anchor: 'l', color: COL[0] }); for (const j of [1, 2]) T(P[j][0], -.5, NAME[j], { dy: g.fs, color: COL[j] }); }
        if (done > 0) for (const [r, i] of M.cells(n)) { const [x, y] = M.pos(n, r, i); g.circle([x, O[1] + y], .46, { color: C.gold, w: 1.6, fill: '#fef3c7', fop: 1, op: done, n: 36 }); if (done > .5) T(x, O[1] + y, '2n+1', { size: cap(g, .34, 1.7) }); }
        if (st === 6) T(0, O[1] - .85, `場所は 1+2+…+n = \\frac{n(n+1)}{2} か所`, { color: C.gold });
      } }
  ],
  table: (s, on) => { const { n, st } = s, S = `$${M.sum(n)}$`;
    if (st >= 5 && st < 6) return { title: '同じ場所にある3つの数の和', rows: [['上の頂点', [1, 1]], ['左下の頂点', [n, 1]], ['右下の頂点', [n, n]], ['下の段の真ん中', [n, Math.ceil(n / 2)]]].slice(0, n < 3 ? 3 : 4).map(([t, q], i) => { const v = M.three(n, ...q); return [t, { calc: 'p' + i, label: `$${v.join('+')}$`, value: `$${v[0] + v[1] + v[2]}$` }]; }),
      note: [0, 1, 2, n < 3 ? 2 : 3].every(i => on('p' + i)) ? 'どの場所でも $2n+1$。' : '' };
    if (st >= 6) return { title: `$S_{${n}}$ を2通りで計算`, rows: [
      ['3枚の合計から', { calc: 'by3', label: `$\\dfrac13\\cdot${2 * n + 1}\\cdot${M.count(n)}$`, value: S }],
      ['1段ずつ足す', { calc: 'add', label: `$${n < 4 ? MA.range(1, n).map(k => `${k}^2`).join('+') : `1^2+2^2+\\cdots+${n}^2`}$`, value: S }]],
      note: on('by3') && on('add') ? '同じ値になる。$S_n=\\dfrac16n(n+1)(2n+1)$' : '' };
    return null; },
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
  thumb: { n: 4, st: 3 }, thumbPlot: 0
});
})();
