(() => {
const { C } = MA, M = MA.math['mB-geometric-sum'];
const tex = ([p, q]) => q === 1 ? `${p}` : `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`;
const par = v => v[0] < 0 ? `(${tex(v)})` : tex(v);
const pw = k => k === 0 ? 'a' : k === 1 ? 'ar' : `ar^{${k}}`;
const full = s => s.shift && s.k >= s.n - 1;
/** 段の下端：文字の行 .19、棒の場所 1（値の文字を含む）、上の余白 */
const Y1 = .42, Y2 = 1.9, ROW = 1.36;
MA.define({
  id: 'mB-geometric-sum', subject: 'B', unit: '数列',
  title: '等比数列とその和',
  lead: '和 $S$ と、全部の項を $r$ 倍した $rS$ を上下に並べる。引き算をすると、<b>どの棒が残るか</b>を見つけよう。',
  params: [
    { key: 'shift', type: 'choice', label: '$rS$ の並べ方', init: true, options: [[false, 'そのまま'], [true, 'ずらす']] },
    { key: 'k', label: '打ち消した組の数', name: '打ち消した組の数', min: 0, max: 7, step: 1, init: 2, marks: [0, 7], show: v => `${v}`, when: s => s.shift },
    { key: 'r', type: 'choice', label: '公比 $r$', init: 2, options: [[-2, '−2'], [-1, '−1'], [.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2'], [3, '3']] },
    { key: 'n', label: '項数 $n$', name: 'n', min: 1, max: 8, step: 1, init: 5, marks: [1, 8] },
    { key: 'a', type: 'choice', label: '初項 $a$', init: 2, options: [[1, '1'], [2, '2'], [3, '3'], [4, '4']] }
  ],
  normalize: s => s.k > s.n - 1 ? { k: s.n - 1 } : {},
  thumb: { k: 4 },
  plots: [
    { ratio: .98, title: '上の段 $rS$ から下の段 $S$ を引く（棒の長さが項の値）',
      view: s => { const c = s.n / 2 - .3, w = Math.max(s.n + 1.75, 5) / 2; return { x: [c - w, c + w], y: [0, 3.3], pad: [6, 6, 6, 6] }; },
      draw(g, s) {
        const { a, r, n, k, shift } = s, f = M.fit(a, r, n), neg = f.down > 0, done = full(s), fs = g.fs;
        const tall = Number.isInteger(r) ? 0 : .1, room = (neg ? .72 : .9) - tall, u = f.u * room, base = y => y + .19 + (neg ? .2 : 0) + f.down * room;
        const long = Math.max(...M.terms(a, r, n + 1).map(([p, q]) => Math.max(String(p).length, String(q).length)));
        const size = Math.min(1, g.kx * .92 / (long * .6 * fs)), lx = g.x0 + .36;
        const top = Array.from({ length: n }, (_, i) => ({ c: shift ? i + 1 : i, e: i + 1 })), low = top.map((_, i) => ({ c: i, e: i }));
        const gone = e => shift && e >= 1 && e <= Math.min(k, n - 1);
        g.rect(g.x0, Y2 - .04, g.x1 - g.x0, ROW + .02, { fill: '#e8f0ff', fop: .55, color: 'none', w: 0 }).rect(g.x0, Y1 - .02, g.x1 - g.x0, ROW + .02, { fill: '#e6f6f3', fop: .55, color: 'none', w: 0 });
        for (let e = 1; e <= k && shift && e < n; e++) g.rect(e - .47, Y1 + .01, .94, Y2 + ROW - Y1 - .06, { fill: '#ffffff', fop: .8, color: C.gray, w: 2, dash: true });
        const bars = (list, y, col) => list.forEach(({ c, e }) => {
          const v = M.term(a, r, e), h = v[0] / v[1] * u, b = base(y), off = gone(e), key = done && !off, cl = off ? '#8a96a8' : col;
          g.rect(c - .33, b, .66, h, { color: cl, w: off ? 1.5 : 2.5, fill: cl, fop: off ? .12 : .5, dash: off });
          g.seg([c - .33, b], [c + .33, b], { color: cl, w: 2.5 });
          if (key) g.secret(() => g.rect(c - .33, b, .66, h, { color: C.max, w: 5, fill: C.max, fop: .25 }));
          g.text(c, b + h, tex(v), { fixed: true, dy: (h < 0 ? 1 : -1) * fs * (v[1] > 1 ? .98 : .72), size: size * (v[1] > 1 ? .9 : 1), bold: !off, color: off ? '#66738a' : C.ink });
          g.text(c, y + .09, pw(e), { fixed: true, size: .92, color: off ? '#66738a' : col, bold: !off });
        });
        bars(top, Y2, C.main); bars(low, Y1, C.min);
        g.text(lx, base(Y2) + .12, 'rS', { fixed: true, anchor: 'm', dx: -4, bold: true, size: 1.15, color: C.main }).text(lx, base(Y1) + .12, '−S', { fixed: true, anchor: 'm', dx: -4, bold: true, size: 1.15, color: C.min });
        if (shift) {
          g.seg([g.x0, .37], [g.x1, .37], { color: C.ink, w: 2.5 });
          g.text(lx, .17, '差', { fixed: true, anchor: 'm', dx: -4, bold: true });
          for (let e = 1; e <= k && e < n; e++) g.text(e, .17, '0', { fixed: true, color: '#66738a' });
          if (done) g.secret(() => g.text(0, .17, '−a', { fixed: true, bold: true, color: C.max, size: 1.15 }).text(n, .17, pw(n), { fixed: true, bold: true, color: C.max, size: 1.15 }));
        }
      } }
  ],
  formula: s => { const l = M.terms(s.a, s.r, s.n), n = s.n; return `$S=${n < 5 ? l.map((v, i) => i ? par(v) : tex(v)).join('+') : `${tex(l[0])}+${par(l[1])}+${par(l[2])}+\\cdots+${par(l[n - 1])}`}$`; },
  readout: s => { const { a, r, n } = s, S = M.sum(a, r, n), D = M.rest(a, r, n), q = M.term(1, r, 1), d = [q[0] - q[1], q[1]]; return [
    ['順に足すと', `$S=${tex(S)},\\ \\ rS=${tex(M.times(r, S))}$`, C.main],
    ['$rS-S$', `$ar^{${n}}-a=${tex(M.term(a, r, n))}-${a}=${tex(D)}$`, C.max],
    ['$r-1$ で割る', r === 1 ? `割れない。$S=na=${n * a}$` : `$S=${par(D)}\\div ${par(d)}=${tex(S)}$`]]; },
  cases: s => ({ groups: [{ title: '公比による違い', items: [['r>1', 'だんだん長くなる'], ['r=1', '全部同じ長さ'], ['0<r<1', 'だんだん短くなる'], ['r<0', '正と負が交互に並ぶ']].map(([w, then], i) => ({ when: `$${w}$`, then, on: M.type(s.r) === i })) }] }),
  questions: [
    { q: '$rS$ を「そのまま」並べると、上下の棒は長さが合わない。$rS$ の段をどう動かすと、同じ長さの棒が上下にそろうだろう。なぜそろうのかも説明しよう。', set: { shift: false, r: 2, a: 2, n: 5 },
      a: '右へ1つずらす。$r$ 倍は「次の項に進む」ことなので、$rS$ の1番目の棒 $ar$ は $S$ の2番目の棒、$rS$ の2番目の棒 $ar^2$ は $S$ の3番目の棒と同じになる。', show: { shift: true, k: 0, r: 2, a: 2, n: 5 } },
    { q: '「結果をかくす」を押してから予想しよう。同じ長さの組を全部打ち消すと、棒は何本残るだろう。$n$ を $5$ から $8$ に増やすと、残る本数は増えるだろうか。', set: { shift: true, k: 0, r: 2, a: 2, n: 5 },
      a: '残るのは上の段の右端 $ar^n$ と下の段の左端 $a$ の<b>2本だけ</b>。$n$ が増えても、増えるのは消える組のほうで、残る本数は変わらない。だから $rS-S=ar^n-a$。', show: { shift: true, k: 7, r: 2, a: 2, n: 8 } },
    { q: '「結果をかくす」を押し、公比を $1$ にして同じことをする。残った2本はどんな関係になるだろう。また、この方法で $S$ は求められるだろうか。', set: { shift: true, k: 2, r: 1, a: 2, n: 5 },
      a: '残る2本も同じ長さなので、差は $0$。$(1-1)S=0$ という式になり、$S$ が何であっても成り立つので $S$ は決まらない。$r=1$ なら同じ数 $a$ が $n$ 個並ぶだけなので、直接 $S=na$ と求める。', show: { shift: true, k: 4, r: 1, a: 2, n: 5 } },
    { q: '「結果をかくす」を押す。公比が $-2$ のとき、棒の向きは上下に入れかわる。それでも打ち消しはできるだろうか。また、$n$ を1つずつ増やすと、和 $S$ の符号はどう変わるだろう。', set: { shift: true, k: 0, r: -2, a: 1, n: 4 },
      a: 'できる。上下で組になる2本は、向きも長さも同じだから。和の符号は最後の項の符号と同じで、$n$ が奇数なら正、偶数なら負。後の項ほど長く、最後の1本がそれまでの和に勝つからである。', show: { shift: true, k: 4, r: -2, a: 1, n: 5 } }
  ],
  explain: `<h3>ずらして引くと、両端だけが残る</h3><p>初項 $a$、公比 $r$、項数 $n$ の和を $S$ とする。全部の項を $r$ 倍すると、どの項も「次の項」に変わる。</p>
<p>$rS=\\phantom{a+{}}ar+ar^2+\\cdots+ar^{n-1}+ar^n$<br>$\\phantom{r}S=a+ar+ar^2+\\cdots+ar^{n-1}$</p><p>上から下を引くと、$ar$ から $ar^{n-1}$ までの $n-1$ 組が消えて $(r-1)S=ar^n-a$。$r\\neq1$ なら両辺を $r-1$ で割れる。</p>
<table><tr><th>$r\\neq1$</th><th>$r=1$</th></tr><tr><td>$S=\\dfrac{a(r^n-1)}{r-1}=\\dfrac{a(1-r^n)}{1-r}$</td><td>$S=na$</td></tr></table>
<h3>「足す」増え方と「かける」増え方</h3><p>$a=1$ のとき、$r=1$ なら和は $1,\\ 2,\\ 3,\\ 4,\\ \\cdots$ と同じ量ずつ増える。$r=2$ なら $1,\\ 3,\\ 7,\\ 15,\\ \\cdots$ で、増える量そのものが2倍になっていく。預金の複利も「前の年の残高 $\\times(1+\\text{利率})$」なので、かける増え方である。</p>
<h3>つまずきやすい所</h3><ul><li>残る項は $ar^{n-1}$ ではなく $ar^n$。$rS$ の最後の項は、$S$ の最後の項のさらに次の項になる。</li><li>公比が負のときは $(-2)^5=-32$ のように、かっこをつけて累乗する。</li><li>文字の公比では、先に $r=1$ かどうかで場合を分ける。</li><li>項数は「最後の指数 $+1$」。$1+2+2^2+\\cdots+2^{6}$ は $7$ 項。</li></ul>`,
  exercises: [
    { level: '基本', q: '次の等比数列の和を求めよ。<br>(1) 初項 $3$、公比 $2$、項数 $6$　(2) 初項 $2$、公比 $-3$、項数 $5$', hint: '(2) は $(-3)^5=-243$。', a: '<p>(1) $\\dfrac{3(2^6-1)}{2-1}=3\\cdot63=189$</p><p>(2) $\\dfrac{2\\{1-(-3)^5\\}}{1-(-3)}=\\dfrac{2\\cdot244}{4}=122$</p>' },
    { level: '標準', q: '和 $3+6+12+\\cdots+384$ を求めよ。', hint: 'まず $384$ が第何項かを調べる。', a: '初項 $3$、公比 $2$。$3\\cdot2^{n-1}=384$ から $2^{n-1}=128=2^7$、$n=8$。<br>$\\dfrac{3(2^8-1)}{2-1}=765$' },
    { level: '標準', q: '毎年の初めに $10$ 万円ずつ積み立てる。年利率 $5\\%$、1年ごとの複利とすると、10年目の終わりには合計およそ何万円になるか。$1.05^{10}=1.629$ として、1万円未満を四捨五入して答えよ。', hint: '最後に積み立てた $10$ 万円は1年分、最初の $10$ 万円は10年分の利息がつく。', a: '合計は $10\\cdot1.05+10\\cdot1.05^2+\\cdots+10\\cdot1.05^{10}$。初項 $10.5$、公比 $1.05$、項数 $10$ なので<br>$\\dfrac{10.5(1.05^{10}-1)}{1.05-1}=\\dfrac{10.5\\cdot0.629}{0.05}=132.09$。約 $132$ 万円。' },
    { level: '標準', q: '貯金の方法Aは、1日目に $100$ 円、2日目に $200$ 円、3日目に $300$ 円、…と入れる。方法Bは、1日目に $1$ 円、2日目に $2$ 円、3日目に $4$ 円、…と前の日の2倍を入れる。Bの合計がはじめてAの合計より多くなるのは何日目か。', hint: '$n$ 日目までの合計を、それぞれ $n$ の式で表す。', a: 'Aは $\\dfrac12n\\{100+100n\\}=50n(n+1)$、Bは $\\dfrac{2^n-1}{2-1}=2^n-1$。<br>$n=13$ ではA $9100$、B $8191$。$n=14$ ではA $10500$、B $16383$。Bは途中まで少ないが、$14$ 日目に追いこす。' },
    { level: '発展', q: '$T=1\\cdot1+2\\cdot2+3\\cdot2^2+\\cdots+n\\cdot2^{n-1}$ を、$2T$ とのずらし引きを使って求めよ。', hint: '同じ $2^k$ をそろえて引くと、係数の差がどこも $1$ になる。', a: '$T-2T=(1+2+2^2+\\cdots+2^{n-1})-n\\cdot2^n$。<br>かっこの中は $2^n-1$ なので $-T=2^n-1-n\\cdot2^n$。よって $T=(n-1)2^n+1$。<br>検算：$n=2$ なら $1+4=5$、式も $1\\cdot4+1=5$。' }
  ]
});
})();
