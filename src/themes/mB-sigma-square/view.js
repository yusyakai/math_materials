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
  params: [
    { key: 'way', type: 'choice', label: '見方', init: 'three', options: [['one', '1枚の表'], ['three', '3枚並べる'], ['stack', '重ねる'], ['sum', '重ねた和']] },
    { key: 'r', label: '場所（上から何段目）', name: '段', min: 1, max: 7, step: 1, init: 3, marks: [1, 4, 7], when: s => s.way !== 'one' },
    { key: 'i', label: '場所（左から何番目）', name: '左から', min: 1, max: 7, step: 1, init: 1, marks: [1, 4, 7], when: s => s.way !== 'one' },
    { key: 'n', label: '段の数 $n$', name: 'n', min: 1, max: 7, step: 1, init: 5, marks: [1, 4, 7] }
  ],
  normalize: s => { const r = Math.min(s.r, s.n); return { r, i: Math.min(s.i, r) }; },
  layout: 'row',
  plots: [
    { ratio: .92,
      view: s => { const n = s.n, b = box(n), h = (n - 1) * H;
        if (s.way === 'three') return { x: [-b - .3, b + .3], y: [-1.3, 2 * h + 2.45], equal: true };
        if (s.way === 'one') return { x: [-b / 2 - .1, b / 2 + 1.9], y: [-.6, h + .6], equal: true };
        return { x: [-b / 2 - .1, b / 2 + .1], y: [-.6, h + .6], equal: true }; },
      handles: s => { if (s.way === 'one') return []; const [x, y] = M.pos(s.n, s.r, s.i);
        return (s.way === 'three' ? place(s.n) : [[0, 0]]).map(([ox, oy]) => ({ x: ox + x, y: oy + y, name: '注目する場所', move: (u, v, t) => M.nearest(t.n, u - ox, v - oy) })); },
      draw(g, s) {
        const { n, way } = s, b = box(n), T = M.three(n, s.r, s.i);
        if (way === 'one') {
          table(g, n, 0, 0, 0, null, 1.9);
          const z = cap(g, .42, 1.3);
          for (let k = 1; k <= n; k++) { const y = (n - k) * H; g.seg([k / 2 + .05, y], [b / 2 + .1, y], { color: '#cbd5e1', w: 1.5, dash: true }); g.text(b / 2 + .2, y, `${k}×${k}=${k * k}`, { fixed: true, anchor: 'l', size: z, bold: true, color: C.main }); }
          return;
        }
        if (way === 'three') {
          const P = place(n), z = cap(g, .6, 1);
          P.forEach(([ox, oy], j) => table(g, n, j, ox, oy, s, 1.5));
          g.text(-b - .2, P[0][1] + (n - 1) * H, NAME[0], { fixed: true, anchor: 'l', size: 1, bold: true, color: COL[0] });
          for (const j of [1, 2]) g.text(P[j][0], -.5, NAME[j], { fixed: true, dy: g.fs, size: 1, bold: true, color: COL[j] });
          return;
        }
        for (const [r, i] of M.cells(n)) { const [x, y] = M.pos(n, r, i), v = M.three(n, r, i);
          if (way === 'sum') { g.circle([x, y], .46, { color: C.gold, w: 1.6, fill: C.band, fop: .8, n: 36 }); g.text(x, y, String(2 * n + 1), { fixed: true, size: cap(g, .5, 2), bold: true, secret: true }); continue; }
          g.circle([x, y], .47, { color: '#94a3b8', w: 1.4, fill: '#f8fafc', fop: 1, n: 36 });
          [[0, .22], [-.22, -.15], [.22, -.15]].forEach(([u, w], j) => g.text(x + u, y + w, String(v[j]), { fixed: true, size: cap(g, .36, 1.7), bold: true, color: COL[j] })); }
        const [x, y] = M.pos(n, s.r, s.i); ring(g, x, y, .485);
      } },
    { ratio: .52, when: s => s.way === 'sum', title: '場所を横に並べ、3つの数を積む（各色の面積は $S_n$）',
      view: s => ({ x: [0, M.count(s.n)], y: [0, 2 * s.n + 1], pad: [34, 14, 34, 14] }),
      draw(g, s) {
        const { n } = s, N = M.count(n), cs = M.cells(n), f = cs.findIndex(([r, i]) => r === s.r && i === s.i);
        g.secret(() => {
          cs.forEach(([r, i], k) => { let y = 0; M.three(n, r, i).forEach((v, j) => { g.rect(k, y, 1, v, { color: '#fff', w: .8, fill: COL[j], fop: .5 }); y += v; }); });
          g.rect(0, 0, N, 2 * n + 1, { color: C.ink, w: 2.5 });
          g.rect(f, 0, 1, 2 * n + 1, { color: C.ink, w: 4.5 });
          [[N * .72, n * .32, 'もとの表'], [N - n * .66, n * 1.25, '右回し'], [N * .2, 1.7 * n + .7, '左回し']].forEach(([x, y, w], j) => g.text(x, y, w, { fixed: true, size: .95, bold: true, color: COL[j] }));
          g.text(0, 2 * n + 1, `高さはどこも ${2 * n + 1}`, { fixed: true, anchor: 'l', dy: -17, bold: true });
        });
        g.text(N, 0, `場所は全部で ${N} か所`, { fixed: true, anchor: 'r', dy: 17, bold: true });
      } }
  ],
  formula: s => { const L = Array.from({ length: s.n }, (_, k) => `${k + 1}^2`); return `$S_{${s.n}}=${(L.length > 5 ? [L[0], L[1], '\\cdots', L[L.length - 1]] : L).join('+')}$`; },
  readout: s => { const { n } = s, T = M.three(n, s.r, s.i), N = M.count(n), one = ['1枚の数の合計', `$S_{${n}}=${M.sum(n)}$`, C.main];
    if (s.way === 'one') return [['数の個数', `$${N}$ 個`], one];
    return [['この場所の3つの数', `$${T.join('+')}=${2 * n + 1}$`, C.gold], ['3枚の合計', `$${2 * n + 1}\\times ${N}=${(2 * n + 1) * N}$`], one]; },
  questions: [
    { q: '3枚の表の、同じ場所にある3つの数をたす。その和がいちばん大きくなるのは、どの場所だろう。角・辺の真ん中・内側のどれかを予想しよう。次に「結果をかくす」を押し、輪を動かして自分で計算しよう。', set: { way: 'three', n: 5, r: 3, i: 1 },
      a: '<b>どの場所でも同じ</b>で、$11$ になる。たとえばいちばん上は $1+5+5$、左の辺の真ん中は $3+5+3$、内側（$4$ 段目の左から $2$ 番目）は $4+4+3$。3つの数は変わるのに、和は変わらない。', show: { way: 'sum', n: 5, r: 4, i: 2 } },
    { q: '輪をとなりの場所へ1つ動かすと、3つの数はそれぞれどう変わるだろう。6つの向きを試して、きまりを見つけよう。', set: { way: 'three', n: 5, r: 4, i: 2 },
      a: '1つは $1$ 増え、1つは $1$ 減り、残りの1つは変わらない。だから和は変わらない。たとえば右どなりへ動くと、もとの表の数はそのままで、右へ回した表の数は $1$ 減り、左へ回した表の数は $1$ 増える。どの場所へも、となりへの移動をくり返して行けるので、和は全部の場所で等しい。', show: { way: 'three', n: 5, r: 4, i: 3 } },
    { q: '等差数列の和は、同じ階段を<b>2つ</b>重ねて求めた。この表も、もとの表と右へ回した表の2枚だけを重ねれば足りるだろうか。', set: { way: 'three', n: 4, r: 4, i: 1 },
      a: '足りない。$n=4$ のとき、下の段では左端が $4+4=8$、右端が $4+1=5$ となり、場所によって和がちがう。3枚目は左端が $1$、右端が $4$ で、このちがいをちょうど打ち消す。階段は横の1方向だけに変わるので2つで足りたが、三角形の表では3つの辺を平等にあつかう必要がある。', show: { way: 'three', n: 4, r: 4, i: 4 } },
    { q: '「結果をかくす」を押してから考えよう。$n=7$ の表には $1$ から $7$ までの数が並ぶ。並んでいる数全部の平均は、$1$ と $7$ の真ん中の $4$ より大きいか、小さいか。平均の値も求めよう。', set: { way: 'one', n: 7 },
      a: '大きい数ほど個数が多いので、$4$ より大きい。3枚を重ねると、どの場所も3つの数の和が $15$ だから、3枚に並ぶ数の平均は $15\\div3=5$。3枚は同じ表を回したものなので、1枚の平均も $5$。数は $28$ 個あるから、和は $5\\times28=140$。', show: { way: 'sum', n: 7, r: 4, i: 2 } }
  ],
  explain: `<h3>$k^2$ を「$k$ が $k$ 個」と見る</h3><p>$k$ 段目に $k$ を $k$ 個並べると、その段の和は $k^2$。だから表の数の合計が $S_n=1^2+2^2+\\cdots+n^2$ になる。表を回しても合計は変わらないので、3枚の合計は $3S_n$。</p>
<h3>和がどこでも $2n+1$ になる理由</h3><p>もとの表の数は、下の辺で $n$、辺から1段離れるごとに $1$ ずつ減る。回した表では、減り方の基準が左の辺、右の辺に変わる。注目する場所から下・左・右の辺までの段数を $p,\\ q,\\ r$ とすると、3つの数は $n-p,\\ n-q,\\ n-r$。</p><p>1つの辺に近づくと別の辺からは遠ざかり、$p+q+r$ はいつも $n-1$（角では $n-1,\\ 0,\\ 0$）。よって3つの数の和は $3n-(n-1)=2n+1$。</p>
<h3>公式にする</h3><p>場所の数は $1+2+\\cdots+n=\\dfrac{n(n+1)}2$ だから</p><p>$$3S_n=(2n+1)\\cdot\\frac{n(n+1)}2\\quad\\Rightarrow\\quad \\sum_{k=1}^{n}k^2=\\frac16n(n+1)(2n+1)$$</p><p>右の式を「個数 $\\dfrac{n(n+1)}2$」×「平均 $\\dfrac{2n+1}3$」と読むと、図の意味と結びつけて覚えられる。</p>
<h3>つまずきやすい所</h3><ul><li>$\\sum k^2$ と $\\left(\\sum k\\right)^2$ は別のもの。$n=2$ でも $1+4=5$ と $(1+2)^2=9$ でちがう。</li><li>途中からの和 $\\sum\\limits_{k=m}^{n}$ は、$1$ から $n$ までの和から $1$ から $m-1$ までの和を引く。$m$ までを引くと、第 $m$ 項がなくなってしまう。</li><li>$\\sum\\limits_{k=1}^{n}c=cn$。定数も $n$ 個分たす。</li><li>計算したら $n=1,\\ 2$ を代入して、実際の和と合うか確かめる。</li></ul>`,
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
