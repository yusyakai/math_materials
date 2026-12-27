(() => {
const { C, frac, poly } = MA, M = MA.math['mB-arithmetic-sum'];
const N = 12, X = [-.9, 12.95], POS = C.main, NEG = C.accent;
const S = s => { const { a, d, n } = s, l = M.term(a, d, n), sg = M.sign(a, d, n); return { a, d, n, l, sg, t: M.terms(a, d, N), sum: M.sum(a, d, n), way: s.way === 'two' && sg === 0 ? 'avg' : s.way, hi: M.maxAt(a, d), lo: M.minAt(a, d) }; };
/** 目盛の上端を、とびとびの値に切り上げる（動かしたときに目盛が細かく変わらないように） */
const up = v => [2, 4, 6, 10, 14, 20, 30, 40, 55, 80, 120, 180, 260, 380, 600].find(x => x >= v);
const range = (vs, m = 1.2) => { let hi = up(Math.max(...vs, 0) * m), lo = up(Math.max(...vs.map(v => -v), 0) * m); const w = .27 * (hi + lo); return [-Math.max(lo, w), Math.max(hi, w)]; };
const nice = h => [1, 2, 5, 10, 20, 50, 100].find(x => h / x <= 7) || 200;
const ticks = (g, st) => { const r = []; for (let v = Math.ceil(g.y0 / st) * st; v <= g.y1; v += st) if (v) r.push([v, String(v)]); return r; };
/** 番号 k を、棒や点のない側に書く */
const index = (g, k, below, on) => g.text(k, 0, String(k), { fixed: true, dy: (below ? .72 : -.72) * g.fs, size: .8, color: on ? C.ink : '#7b8798', bold: on });
/** 最大（最小）を過ぎたら印をつける */
const seen = (at, n) => Array.isArray(at) && at.length > 0 && n > at[at.length - 1];
const par = v => v < 0 ? `(${v})` : `${v}`;
MA.define({
  id: 'mB-arithmetic-sum', subject: 'B', unit: '数列',
  title: '等差数列の和（図で見る）',
  lead: '$n$ を1つずつ増やして、和 $S_n$ が<b>どこで最大になるか</b>を、上の図の棒の向きとくらべよう。',
  params: [
    { key: 'n', label: '項数 $n$', name: 'n', min: 1, max: N, step: 1, init: 7, marks: [1, 4, 8, 12] },
    { key: 'a', label: '初項 $a_1$', name: '初項', min: -8, max: 10, step: 1, init: 9, marks: [-8, 0, 10] },
    { key: 'd', label: '公差 $d$', name: '公差', min: -3, max: 3, step: 1, init: -2, marks: [-3, 0, 3] },
    { key: 'way', type: 'choice', label: '和の見方', init: 'bar', options: [['bar', '項を並べる'], ['two', '2つ重ねる'], ['avg', '平均の高さ']] }
  ],
  layout: 'col',
  plots: [
    { ratio: .7, title: '項を幅 $1$ の棒で並べる（棒の面積が項の値）',
      view: s => { const r = S(s); return { x: X, y: range(r.way === 'two' ? [r.a + r.l] : r.t, r.way === 'two' ? 1.25 : 1.2) }; },
      handles: s => [{ x: .5, y: s.a, name: '初項', move: (x, y) => ({ a: y }) }],
      draw(g, s) {
        const r = S(s), { a, d, n, l, t, way, sg } = r, st = nice(g.y1 - g.y0), f = g.fs, H = a + l;
        g.grid({ step: [1, st] }).axes({ x: '', y: '', xticks: false, yticks: ticks(g, st), origin: false });
        t.forEach((v, i) => { const k = i + 1, on = k <= n, col = v < 0 ? NEG : POS;
          if (!on && way === 'two') return;
          if (v) g.rect(k - .5, 0, 1, v, on ? { color: col, w: 2, fill: col, fop: .3 } : { color: '#94a3b8', w: 1.5, dash: true });
          else g.seg([k - .5, 0], [k + .5, 0], { color: on ? C.ink : '#94a3b8', w: on ? 6 : 3 }); });
        if (way === 'two') {
          for (let k = 1; k <= n; k++) { const v = t[k - 1], w = t[n - k]; if (w) g.rect(k - .5, v, 1, w, { color: C.gold, w: 2, fill: C.band, fop: .75 }); }
          g.rect(.5, 0, n, H, { color: C.ink, w: 3.5 });
          for (let k = 1; k <= n; k++) for (const [y0, v, col] of [[0, t[k - 1], POS], [t[k - 1], t[n - k], C.gold]]) if (Math.abs(v) * g.ky > f * .9) g.text(k, y0 + v / 2, String(v), { fixed: true, size: .85, bold: true, color: v < 0 && col === POS ? NEG : col });
          g.text(Math.max(n / 2 + .5, 4.2), H, `長方形：横 ${n}，高さ a_{1}+a_{${n}}=${H}`, { fixed: true, dy: (sg < 0 ? 1 : -1) * .95 * f, bold: true });
        } else {
          for (let k = 1; k <= n; k++) { const v = t[k - 1]; g.text(k, v, String(v), { fixed: true, dy: (v < 0 ? .72 : -.72) * f - (v ? 0 : f * .15), size: .9, bold: true, color: v < 0 ? NEG : v ? POS : C.ink }); }
          if (way === 'avg') { const h = H / 2; if (h) g.rect(.5, 0, n, h, { color: C.gold, w: 4.5, fill: C.band, fop: .45 }); else g.seg([.5, 0], [n + .5, 0], { color: C.gold, w: 7 }); }
        }
        for (let k = 1; k <= (way === 'two' ? n : N); k++) { const v = t[k - 1]; index(g, k, v ? v > 0 : true, k <= n); }
        const high = g.y1 >= -g.y0, right = high === d <= 0, note = way === 'avg' ? `平均の高さ (a_{1}+a_{${n}})/2=${H / 2}` : '';
        if (note) g.text(right ? g.x1 - .1 : .4, high ? g.y1 : g.y0, note, { fixed: true, anchor: right ? 'r' : 'l', dy: (high ? .7 : -.7) * f, color: C.gold, bold: true });
        if (seen(r.hi, n) && way !== 'two') g.secret(() => { const e = r.hi[r.hi.length - 1] + .5; const low = g.y1 < .35 * (g.y1 - g.y0); if (!low || way === 'bar') g.seg([e, g.y0 * (low ? .92 : .45)], [e, g.y1 * .72], { color: C.max, w: 3, dash: true }).text(e, low ? g.y0 * .86 : g.y1 * .55, a <= 0 ? '最初の項だけで最大' : 'ここまで足すと最大', { fixed: true, anchor: e > 8 ? 'r' : 'l', dx: e > 8 ? -8 : 8, color: C.max, bold: true }); });
      } },
    { ratio: .7, title: '和 $S_n$（縦の太線は、足した項の値）',
      view: s => { const v = []; for (let k = 1; k <= Math.max(s.n, 8); k++) v.push(M.sum(s.a, s.d, k)); return { x: X, y: range(v, 1.3) }; },
      handles: s => [{ x: s.n, y: M.sum(s.a, s.d, s.n), name: 'n', move: x => ({ n: x }) }],
      draw(g, s) {
        const r = S(s), { a, d, n } = r, st = nice(g.y1 - g.y0), F = k => M.sum(a, d, k);
        g.grid({ step: [1, st] }).axes({ x: '', y: '', xticks: false, yticks: ticks(g, st), origin: false });
        g.fn(x => d / 2 * x * x + (a - d / 2) * x, { from: 0, to: n, color: '#8b98ad', w: 2, dash: true });
        for (let k = 1; k <= N; k++) index(g, k, k > n || F(k) > 0 || (F(k) === 0 && F(k - 1) >= 0), k <= n);
        for (let k = 1; k <= n; k++) { const p = F(k - 1), q = F(k); g.seg([k - 1, p], [k, p], { color: '#b6c0cf', w: 1.6 }); if (q !== p) g.seg([k, p], [k, q], { color: q > p ? POS : NEG, w: 6 }); }
        const mark = (at, name, col, dir) => at.forEach((k, i) => { g.drop(k, F(k), { color: col, y: false }); g.pt(k, F(k), { color: col, r: 8, bold: true, dir, ...(i === 0 ? { label: at.length > 1 ? `S_{${k}}=S_{${at[1]}}=${F(k)} ${name}` : `S_{${k}}=${F(k)} ${name}`, dir: at.length > 1 ? dir + 'w' : dir } : {}) }); });
        g.pt(0, 0, { color: C.gray, r: 4.5, open: true });
        for (let k = 1; k <= n; k++) g.pt(k, F(k), { color: C.ink, r: k === n ? 7 : 4 });
        g.secret(() => { if (seen(r.hi, n)) mark(r.hi, '最大', C.max, 'n'); if (seen(r.lo, n) && a < 0) mark(r.lo, '最小', C.min, 's'); });
        const low = n > 1 && r.l < 0 ? 'se' : 'nw';
        g.text(n, F(n), `S_{${n}}=${F(n)}`, { bold: true, dir: n > 10 && low === 'se' ? 'sw' : low, gap: 11 * g.u });
      } }
  ],
  formula: s => `$a_n=${poly([s.d, s.a - s.d], 'n')},\\quad S_n=${poly([...M.coef(s.a, s.d), 0], 'n', frac)}$`,
  readout: s => { const r = S(s), { a, d, n, l, sum, way, sg } = r, [u, v] = M.areas(a, d, n), H = a + l; return [
    [`和 $S_{${n}}$`, `$\\tfrac12\\cdot${n}\\{${a}+${par(l)}\\}=${sum}$`],
    way === 'two' ? ['横 × 高さ', `$${n}\\times${par(H)}=${n * H}$（和の $2$ 倍）`, C.gold]
      : way === 'avg' ? ['項数 × 平均', `$${n}\\times${par(H / 2)}=${sum}$${s.way === 'two' && sg === 0 ? '（正負が混じるので平均で）' : ''}`, C.gold]
        : ['上の面積 − 下の面積', `$${u}-${v}=${u - v}$`]]; },
  cases: s => { const { a, d } = s, k = M.kind(a, d), hi = M.maxAt(a, d), past = seen(hi, s.n);
    return [['$d>0$', k === 0 && a < 0 ? '最大はない（負の項を足し終えると最小）' : '最大はない'], ['$d=0$', '$S_n=na_1$（$1$ 直線上に並ぶ）'],
      ['$d<0,\\ a_1>0$（$0$ の項なし）', k === 2 && past ? `最大は $1$ か所（$n=${hi[0]}$）` : '最大は $1$ か所'], ['$d<0,\\ a_1>0$（$0$ の項あり）', k === 3 && past ? `最大は $2$ か所（$n=${hi[0]},\\ ${hi[1]}$）` : '最大は $2$ か所'], ['$d<0,\\ a_1\\leqq0$', '$n=1$ で最大']]
      .map(([when, then], i) => ({ when, then, on: k === i })); },
  questions: [
    { q: '$a_1=7,\\ d=-2$ とする。$n$ を増やしていくと、$S_n$ はいつまで大きくなるだろう。$n$ を動かす前に、上の図の点線の棒だけを見て予想しよう。', set: { a: 7, d: -2, n: 2, way: 'bar' },
      a: '$n=4$ まで。項は $7,\\ 5,\\ 3,\\ 1,\\ -1,\\ \\cdots$ で、第 $4$ 項までは正だから、足すたびに和は増える。第 $5$ 項からは負なので、足すと減る。項そのものは初めから減り続けているが、<b>項が正であるかぎり和は増える</b>。', show: { a: 7, d: -2, n: 7, way: 'bar' } },
    { q: '公差は $-2$ のまま、初項だけを $7$ から $8$ に変える。$S_n$ が最大になる $n$ は $4$ のままだろうか、$5$ に移るだろうか。', set: { a: 7, d: -2, n: 7, way: 'bar' },
      a: '$4$ と $5$ の<b>両方</b>。$a_5=0$ なので、第 $5$ 項を足しても和が変わらず、$S_4=S_5=20$ になる。$0$ の項があると、最大になる $n$ は $2$ か所になる。', show: { a: 8, d: -2, n: 7, way: 'bar' } },
    { q: '同じ階段をもう1つ用意し、$180^\\circ$ 回して上に重ねた。階段には段差があるのに、重ねると上の辺がまっすぐになるのはなぜだろう。', set: { a: 2, d: 3, n: 6, way: 'two' },
      a: '右へ1列進むと、青い棒は $d$ だけ増え、黄色い棒は $d$ だけ減る。だから高さの和はどの列でも、左端の $a_1+a_n$ と同じになる。$d$ がどんな値でも同じことがいえる。長方形は階段 $2$ つ分なので、和はその面積の半分。', show: { a: 8, d: -1, n: 6, way: 'two' } },
    { q: '$a_1=7,\\ d=-2$ のとき、$S_n=0$ となる $n$ はあるだろうか。棒の面積で考えよう。見つかったら、最大になる $n$ との関係も調べよう。', set: { a: 7, d: -2, n: 5, way: 'bar' },
      a: '$n=8$。軸より上の面積は $7+5+3+1=16$、下の面積も $1+3+5+7=16$ で、ちょうど打ち消し合う。$a_1+a_8=0$ なので平均の高さも $0$。$S_n=-n^2+8n=-n(n-8)$ のグラフは $n=0$ と $n=8$ で $0$ になり、最大になる $n=4$ はその真ん中にある。', show: { a: 7, d: -2, n: 8, way: 'avg' } }
  ],
  explain: `<h3>階段を2つ重ねると長方形</h3><p>項を棒で並べると階段になる。同じ階段を $180^\\circ$ 回して重ねると、どの列の高さも $a_1+a_n$ にそろう。横の長さは項数 $n$ だから</p><p>$$2S_n=n(a_1+a_n)\\quad\\Rightarrow\\quad S_n=\\frac12n(a_1+a_n)$$</p><p>$a_n=a_1+(n-1)d$ を代入すると、$S_n=\\dfrac12n\\{2a_1+(n-1)d\\}$ となる。</p>
<h3>負の項が混じるとき</h3><p>棒が軸の下にも出るので、和は「上の面積 $-$ 下の面積」になる。このときは、でこぼこを<b>平均の高さ</b> $\\dfrac{a_1+a_n}2$ にならして、「和 $=$ 項数 $\\times$ 平均」と見るとよい。公式は負の項があってもそのまま使える。</p>
<h3>和の増減は、足す項の符号で決まる</h3><p>$S_n-S_{n-1}=a_n\\ (n\\geqq2)$ だから、$a_n>0$ なら和は増え、$a_n<0$ なら減り、$a_n=0$ なら変わらない。$a_1>0,\\ d<0$ のとき、$S_n$ が最大になるのは<b>正の項をすべて足した所</b>。次の項が $0$ なら、それを足した所も最大になる。</p>
<h3>$S_n$ のグラフ</h3><p>$S_n=\\dfrac d2n^2+\\left(a_1-\\dfrac d2\\right)n$ なので、$d\\neq0$ のとき点は原点を通る放物線の上に並ぶ。平方完成で最大を求めるときは、頂点の $n$ が自然数とは限らないことに注意し、最も近い自然数を選ぶ。頂点がちょうど $4.5$ のような真ん中の値になると、両どなりの $2$ か所で最大になる。</p>
<h3>つまずきやすい所</h3><ul><li>最大になるのは「項が最大の所」ではない。$d<0$ なら項が最大なのは $a_1$ だが、和はそのあとも増える。</li><li>項数の数えまちがい。$a_5$ から $a_{12}$ までは $12-5=7$ 個ではなく、$12-5+1=8$ 個。</li><li>$a_n=S_n-S_{n-1}$ が使えるのは $n\\geqq2$ のとき。$a_1=S_1$ は別に求めて、同じ式で書けるかを確かめる。</li></ul>`,
  exercises: [
    { level: '基本', q: '次の和を求めよ。<br>(1) 初項 $5$、公差 $4$ の等差数列の、初項から第 $20$ 項まで<br>(2) 等差数列 $60,\\ 53,\\ 46,\\ \\cdots,\\ -10$ のすべての項', hint: '(2) は、先に項数を求める。',
      a: '<p>(1) 第 $20$ 項は $5+19\\cdot4=81$。和は $\\dfrac12\\cdot20(5+81)=860$。</p><p>(2) 公差は $-7$。$60-7(n-1)=-10$ より $n=11$。和は $\\dfrac12\\cdot11\\{60+(-10)\\}=275$。</p>' },
    { level: '基本', q: '$100$ 以上 $300$ 以下の自然数のうち、$6$ の倍数であるものの和を求めよ。', hint: '最初と最後の $6$ の倍数は何か。個数は「引いて $1$ を足す」。',
      a: '<p>$6\\cdot17=102$ から $6\\cdot50=300$ までで、個数は $50-17+1=34$。</p><p>和は $\\dfrac12\\cdot34(102+300)=6834$。</p>' },
    { level: '標準', q: '初項から第 $n$ 項までの和 $S_n$ が次の式で表される数列 $\\{a_n\\}$ の一般項を求めよ。<br>(1) $S_n=2n^2-3n$<br>(2) $S_n=n^2+2n+3$', hint: '$n\\geqq2$ のとき $a_n=S_n-S_{n-1}$。$a_1=S_1$ と合うかを確かめる。',
      a: '<p>(1) $a_1=S_1=-1$。$n\\geqq2$ のとき $a_n=2n^2-3n-\\{2(n-1)^2-3(n-1)\\}=4n-5$。$n=1$ とすると $-1$ で $a_1$ と合う。よって $a_n=4n-5$。</p><p>(2) $a_1=S_1=6$。$n\\geqq2$ のとき $a_n=2n+1$。$n=1$ とすると $3$ で $a_1$ と合わない。よって $a_1=6$、$n\\geqq2$ のとき $a_n=2n+1$。</p><p>(2) は定数項 $3$ があるため、数列全体では等差数列にならない。</p>' },
    { level: '標準', q: '第 $3$ 項が $40$、第 $10$ 項が $19$ である等差数列がある。<br>(1) 初項と公差を求めよ。<br>(2) 初項から第 $n$ 項までの和 $S_n$ の最大値と、そのときの $n$ を求めよ。', hint: '(2) は、初めて負になる項を探す。',
      a: '<p>(1) 初項を $a$、公差を $d$ とすると $a+2d=40,\\ a+9d=19$。これを解いて $a=46,\\ d=-3$。</p><p>(2) $a_n=-3n+49$。$a_{16}=1>0,\\ a_{17}=-2<0$ だから、$n=16$ のとき最大。</p><p>最大値は $\\dfrac12\\cdot16(46+1)=376$。</p>' },
    { level: '発展', q: '初項が $36$ の等差数列で、初項から第 $n$ 項までの和を $S_n$ とすると、$S_{10}=S_{15}$ であった。<br>(1) 公差を求めよ。<br>(2) $S_n$ の最大値と、そのときの $n$ をすべて求めよ。', hint: '$S_{15}-S_{10}$ は、どの項の和か。',
      a: '<p>(1) $S_{15}-S_{10}=a_{11}+a_{12}+a_{13}+a_{14}+a_{15}=0$。等差数列なので、この $5$ つの和は真ん中の項の $5$ 倍、つまり $5a_{13}=0$。</p><p>$a_{13}=36+12d=0$ より $d=-3$。</p><p>(2) $a_{12}=3>0,\\ a_{13}=0,\\ a_{14}=-3<0$ だから、$n=12,\\ 13$ のとき最大。</p><p>最大値は $\\dfrac12\\cdot12(36+3)=234$。</p>' }
  ],
  thumb: { a: 9, d: -2, n: 8, way: 'bar' }, thumbPlot: 0
});
})();
