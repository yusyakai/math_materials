(() => {
const { C, prog } = MA, M = MA.math['mB-geometric-sum'];
const tex = ([p, q]) => q === 1 ? `${p}` : `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`;
const par = v => v[0] < 0 ? `(${tex(v)})` : tex(v);
/** ar^k の書き方。最後の2つは n の式で書く */
const pw = (k, n) => k === 0 ? 'a' : k === 1 ? 'ar' : k === n ? 'ar^{n}' : k === n - 1 ? 'ar^{n-1}' : `ar^{${k}}`;
/** 計算の表は残り2本になってから（段階4）、公式は r-1 で割ってから（段階5） */
const full = s => s.st >= 4, done5 = s => s.st >= 5;
const STEPS = s => ['初項から第 $n$ 項までを並べた。棒の長さが項の値で、全部足すと $S$。', '$S$ の項を全部 $r$ 倍して、上に並べる。$a$ は $ar$ に、$ar$ は $ar^2$ になる。', '上の段を1つ右へずらす。同じ項どうしが、上下にそろう。',
  s.n === 2 ? '上から下を引く。上下が同じ $ar$ は、引くと $0$。' : '上から下を引く。$ar$ から $ar^{n-1}$ までは上下が同じなので、引くと全部 $0$。',
  ...(s.r === 1 ? ['残りの2本も同じ長さで、$rS-S=0$。引き算では $S$ が決まらない。', '$r=1$ なら、同じ $a$ を $n$ 個足すだけ。$S=na$'] : ['残るのは、上の右端 $ar^n$ と、下の左端 $a$。だから $rS-S=ar^n-a$', '左辺は $(r-1)S$。$r-1\\neq0$ なので割ってよい。$S=\\dfrac{a(r^n-1)}{r-1}$'])];
/** 図は比だけで決まるので、初項は 2 で代表させる */
const A = 2;
const rt = r => Number.isInteger(r) ? String(r) : `\\frac{${2 * r}}{2}`, rp = r => r < 0 ? `(${r})` : Number.isInteger(r) ? `${r}` : `\\left(${rt(r)}\\right)`;
/** 段の下端：文字の行 .19、棒の場所、上の余白 */
const Y1 = .42, Y2 = 1.9, ROW = 1.36;
MA.define({
  id: 'mB-geometric-sum', subject: 'B', unit: '数列',
  title: '等比数列とその和',
  lead: '和 $S$ と、全部の項を $r$ 倍した $rS$ を上下に並べる。1つずらして引くと、<b>両端の2本だけ</b>が残る。',
  problem: '初項 $a$、公比 $r$ の等比数列の、初項から第 $n$ 項までの和 $S$ を求めよ。',
  vary: '$r$（公比）、$n$（項数）。図と計算は $a=2$ の場合',
  params: [
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS },
    { key: 'r', type: 'choice', label: '公比 $r$', init: 2, options: [[-2, '−2'], [-1, '−1'], [.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']] },
    { key: 'n', label: '項数 $n$', name: 'n', min: 2, max: 6, step: 1, init: 4, marks: [2, 6] }
  ],
  thumb: { st: 4 },
  plots: [
    { ratio: .98, 
      view: s => { const c = s.n / 2 - .3, w = Math.max(s.n + 1.75, 5) / 2; return { x: [c - w, c + w], y: [0, 3.3], pad: [6, 6, 6, 6] }; },
      draw(g, s) {
        const { r, n, st } = s, a = A, f = M.fit(a, r, n), neg = f.down > 0, done = st >= 4, P = (i, x, y) => prog(st, i, x, y);
        const room = neg ? 1.02 : 1.08, u = f.u * room, base = y => y + .19 + (neg ? .06 : 0) + f.down * room, lx = g.x0 + .36;
        const rise = P(1, 0, .6), grow = P(1, .6, 1), shift = P(2), off = e => e >= 1 && e < n ? P(3, (e - 1) / (n - 1) * .6, (e - 1) / (n - 1) * .6 + .4) : 0;
        if (rise > 0) g.rect(g.x0, Y2 - .04, g.x1 - g.x0, ROW + .02, { fill: '#e8f0ff', fop: MA.round(.55 * rise, 3), color: 'none', w: 0 });
        g.rect(g.x0, Y1 - .02, g.x1 - g.x0, ROW + .02, { fill: '#e6f6f3', fop: .55, color: 'none', w: 0 });
        for (let e = 1; e < n; e++) if (st > 1) { const o = P(2, .7, 1); if (o > 0) g.rect(e - .43, Y1 + .01, .86, Y2 + ROW - Y1 - .06, { fill: '#ffffff', fop: .8, color: C.gray, w: 2, dash: true, op: MA.round(o, 3) }); }
        // 棒1本。c：横の位置、e：指数、y：段の下端、v：項の値
        const bar = (c, y, v, name, col, gone, key) => { const h = v * u, b = base(y), z = gone > .5, cl = z ? '#8a96a8' : col;
          g.rect(c - .33, b, .66, h, { color: cl, w: z ? 1.5 : 2.5, fill: cl, fop: z ? .12 : .5, dash: z }).seg([c - .33, b], [c + .33, b], { color: cl, w: 2.5 });
          if (key) g.rect(c - .33, b, .66, h, { color: C.max, w: 5, fill: C.max, fop: .25 });
          g.text(c, y + .09, name, { fixed: true, size: .92, color: z ? '#66738a' : col, bold: !z }); };
        const T = e => { const [p, q] = M.term(a, r, e); return p / q; };
        for (let i = 0; i < n; i++) bar(i, Y1, T(i), pw(i, n), C.min, off(i), done && i === 0);
        // r 倍：下の段の棒を写して上へ運び、そこで長さを r 倍にする。次に1つ右へずらす
        if (rise > 0) for (let i = 0; i < n; i++) { const e = i + 1; if (rise < 1) g.rect(i - .33, base(Y1) + (base(Y2) - base(Y1)) * rise, .66, T(i) * u, { color: C.main, w: 2.5, fill: C.main, fop: .4 }); else bar(i + shift, Y2, T(i) + (T(e) - T(i)) * grow, grow < 1 ? pw(i, n) : pw(e, n), C.main, off(e), done && e === n); }
        g.text(lx, base(Y2) + .12, rise < 1 ? '' : 'rS', { fixed: true, anchor: 'm', dx: -4, bold: true, size: 1.15, color: C.main }).text(lx, base(Y1) + .12, st > 2 ? '−) S' : 'S', { fixed: true, anchor: 'm', dx: -4, bold: true, size: 1.15, color: C.min });
        if (st > 2) {
          g.seg([g.x0, .37], [g.x1, .37], { color: C.ink, w: 2.5 }).text(lx, .17, '差', { fixed: true, anchor: 'm', dx: -4, bold: true });
          for (let e = 1; e < n; e++) if (off(e) > .5) g.text(e, .17, '0', { fixed: true, color: '#66738a' });
          if (done) g.text(0, .17, '−a', { fixed: true, bold: true, color: C.max, size: 1.15 }).text(n, .17, pw(n, n), { fixed: true, bold: true, color: C.max, size: 1.15 });
        }
      } }
  ],
  table: (s, on) => { const { r, n } = s, l = M.terms(A, r, n), D = full(s), S = `$${tex(M.sum(A, r, n))}$`, sum = (n < 5 ? l : [...l.slice(0, r < 0 ? 2 : 3), null, l[n - 1]]).map((v, i) => !v ? '\\cdots' : i ? par(v) : tex(v)).join('+');
    return { title: `$S$ を2通りで計算（$a=2$）`, rows: [
      ['全部足す', n === 1 ? S : { calc: 'add', label: `$${sum}$`, value: S }],
      ['残り2つから', !D ? '引き算のあとで' : r === 1 ? '$r-1=0$ で割れない' : { calc: 'two', label: `$\\dfrac{2\\cdot${rp(r)}^{${n}}-2}{${rt(r)}-1}$`, value: S }]],
      note: D && r === 1 ? '$rS-S=0$ となり、引き算では $S$ が求められない。' : D && on('two') && (n === 1 || on('add')) ? '同じ値になる。' : '' }; },
  cases: s => ({ groups: !done5(s) ? [] : [{ title: '和の公式', items: [['r\\neq1', '$S=\\dfrac{a(r^n-1)}{r-1}$', s.r !== 1], ['r=1', '$S=na$（同じ数を $n$ 個足す）', s.r === 1]].map(([w, then, on]) => ({ when: `$${w}$`, then, on })) }] }),
  points: [
    '$rS$ を1項ずらして $S$ を引くと、残るのは両端の $ar^n$ と $-a$ だけ。',
    '$r\\neq1$ のとき $S=\\dfrac{a(r^n-1)}{r-1}=\\dfrac{a(1-r^n)}{1-r}$',
    '$r=1$ のとき $S=na$。文字の公比では、先に $r=1$ かどうかで分ける。'
  ],
  exercises: [
    { level: '基本', q: '次の等比数列の和を求めよ。<br>(1) 初項 $3$、公比 $2$、項数 $6$　(2) 初項 $2$、公比 $-3$、項数 $5$', hint: '(2) は $(-3)^5=-243$。', a: '<p>(1) $\\dfrac{3(2^6-1)}{2-1}=3\\cdot63=189$</p><p>(2) $\\dfrac{2\\{1-(-3)^5\\}}{1-(-3)}=\\dfrac{2\\cdot244}{4}=122$</p>' },
    { level: '標準', q: '和 $3+6+12+\\cdots+384$ を求めよ。', hint: 'まず $384$ が第何項かを調べる。', a: '初項 $3$、公比 $2$。$3\\cdot2^{n-1}=384$ から $2^{n-1}=128=2^7$、$n=8$。<br>$\\dfrac{3(2^8-1)}{2-1}=765$' },
    { level: '標準', q: '毎年の初めに $10$ 万円ずつ積み立てる。年利率 $5\\%$、1年ごとの複利とすると、10年目の終わりには合計およそ何万円になるか。$1.05^{10}=1.629$ として、1万円未満を四捨五入して答えよ。', hint: '最後に積み立てた $10$ 万円は1年分、最初の $10$ 万円は10年分の利息がつく。', a: '合計は $10\\cdot1.05+10\\cdot1.05^2+\\cdots+10\\cdot1.05^{10}$。初項 $10.5$、公比 $1.05$、項数 $10$ なので<br>$\\dfrac{10.5(1.05^{10}-1)}{1.05-1}=\\dfrac{10.5\\cdot0.629}{0.05}=132.09$。約 $132$ 万円。' },
    { level: '標準', q: '貯金の方法Aは、1日目に $100$ 円、2日目に $200$ 円、3日目に $300$ 円、…と入れる。方法Bは、1日目に $1$ 円、2日目に $2$ 円、3日目に $4$ 円、…と前の日の2倍を入れる。Bの合計がはじめてAの合計より多くなるのは何日目か。', hint: '$n$ 日目までの合計を、それぞれ $n$ の式で表す。', a: 'Aは $\\dfrac12n\\{100+100n\\}=50n(n+1)$、Bは $\\dfrac{2^n-1}{2-1}=2^n-1$。<br>$n=13$ ではA $9100$、B $8191$。$n=14$ ではA $10500$、B $16383$。Bは途中まで少ないが、$14$ 日目に追いこす。' },
    { level: '発展', q: '$T=1\\cdot1+2\\cdot2+3\\cdot2^2+\\cdots+n\\cdot2^{n-1}$ を、$2T$ とのずらし引きを使って求めよ。', hint: '同じ $2^k$ をそろえて引くと、係数の差がどこも $1$ になる。', a: '$T-2T=(1+2+2^2+\\cdots+2^{n-1})-n\\cdot2^n$。<br>かっこの中は $2^n-1$ なので $-T=2^n-1-n\\cdot2^n$。よって $T=(n-1)2^n+1$。<br>検算：$n=2$ なら $1+4=5$、式も $1\\cdot4+1=5$。' }
  ]
});
})();
