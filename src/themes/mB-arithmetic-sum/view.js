(() => {
const { C, frac, poly, prog } = MA, M = MA.math['mB-arithmetic-sum'];
const N = 12, X = [-.9, 13.7], POS = C.main, NEG = C.accent;
const isSum = s => s.ask === 'sum', isMax = s => s.ask === 'max';
/** 和の公式の段階。どの列も同じ高さになる理由（下は d 増え、上は d 減る）を順に見せる */
const STEPS = s => ['棒の高さが項で、幅は $1$。青い部分の面積が $S_n$。', '同じ棒をもう1組使う。$a_1$ の上に $a_n$ をのせると、高さは $a_1+a_n$。',
  s.c === 0 ? '$a_2$ の上に $a_{n-1}$ をのせる。$d=0$ でどの項も同じだから、高さも同じ。' : '$a_2$ は $a_1$ より $d$ だけ高く、$a_{n-1}$ は $a_n$ より $d$ だけ低い。だから、のせた高さは同じ。',
  '右へ1列進むと、下は $d$ 増え、上は $d$ 減る。どの列も高さは $a_1+a_n$。', '青も黄も面積は $S_n$。合わせて縦 $a_1+a_n$、横 $n$ の長方形。だから ${2S_n=n(a_1+a_n)}$'];
/** 目盛の上端を、とびとびの値に切り上げる（動かしたときに目盛が細かく変わらないように） */
const up = v => [2, 3, 4, 6, 8, 10, 14, 20, 26, 32, 40, 55, 80, 120, 180, 260, 380, 600, 900].find(x => x >= v);
const range = (vs, m, q = m) => { let hi = up(Math.max(...vs, 0) * m), lo = up(Math.max(...vs.map(v => -v), 0) * q); const w = .27 * (hi + lo); return [-Math.max(lo, w), Math.max(hi, w)]; };
/** 最大を過ぎるまでは、答えを出さない */
const seen = (at, n) => Array.isArray(at) && at.length > 0 && n > at[at.length - 1];
const par = v => v < 0 ? `(${v})` : `${v}`;
/** 計算ボタンで確かめる列（左から3つまで） */
const cols = n => MA.range(1, Math.min(n, 3));
MA.define({
  id: 'mB-arithmetic-sum', subject: 'B', unit: '数列',
  title: '等差数列の和（図で見る）',
  lead: '逆の順に並べた棒を上に重ねる。下が公差だけ増え、上が公差だけ減るので、どの列も同じ高さになる。和が最大になる所は、足す項の符号で見る。',
  problem: s => isSum(s) ? '初項 $a_1$、公差 $d$ の等差数列 $\\{a_n\\}$ の、初項から第 $n$ 項までの和 $S_n$ を、$n,\\ a_1,\\ a_n$ を用いて表せ。' : '初項 $a_1$、公差 $d$ の等差数列 $\\{a_n\\}$ の、初項から第 $n$ 項までの和を $S_n$ とする。$S_n$ が最大になる $n$ があれば求めよ。',
  vary: s => isSum(s) ? '$n$（項数）、$a_1$（左端の棒の高さ）、$d$（となりの棒との高さの差）' : '$n$（足した項の数）、$a_1$（左端の棒の高さ）、$d$（となりの棒との高さの差）',
  params: [
    { key: 'ask', type: 'choice', pick: true, label: '問い', init: 'sum', options: [['sum', '和の公式'], ['max', '和が最大になる $n$']], onset: () => ({ st: 0, t: 3 }) },
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS, when: isSum },
    { key: 'n', label: '項数 $n$', name: 'n', min: 3, max: N, step: 1, init: 7, marks: [3, 7, 12], when: isSum },
    { key: 't', label: '$n$', name: 'n', min: 1, max: N, step: 1, init: 3, marks: [1, 4, 8, 12], when: isMax },
    { key: 'b', label: '初項 $a_1$', name: '初項', min: 1, max: 8, step: 1, init: 3, marks: [1, 8], when: isSum },
    { key: 'c', label: '公差 $d$', name: '公差', min: 0, max: 3, step: 1, init: 2, marks: [0, 3], when: isSum },
    { key: 'a', label: '初項 $a_1$', name: '初項', min: -8, max: 10, step: 1, init: 9, marks: [-8, 0, 10], when: isMax },
    { key: 'd', label: '公差 $d$', name: '公差', min: -3, max: 3, step: 1, init: -2, marks: [-3, 0, 3], when: isMax }
  ],
  layout: 'col',
  plots: [
    { ratio: .72, when: isSum,
      view: s => { const H = up((2 * s.b + (s.n - 1) * s.c) * 1.06); return { x: s.n > 8 ? [-2.7, 12.9] : [-1.9, 8.9], y: [-.13 * H, H] }; },
      draw(g, s) {
        const { b, c, n, st } = s, f = g.fs, H = 2 * b + (n - 1) * c, P = (i, x, y) => prog(st, i, x, y), n0 = Math.min(n - 1, Math.ceil(.7 * n));
        // のせる棒：もとの場所（同じ棒の上）から、逆の順の列へ、長さを変えずに動かす。3列目からは少しずつおくらせる
        const go = k => k === 1 ? P(1, .1, .9) : k === 2 ? P(2, 0, .7) : P(3, (k - 3) / (n - 2) * .6, (k - 3) / (n - 2) * .6 + .4);
        for (let k = 1; k <= n; k++) g.rect(k - .5, 0, 1, M.term(b, c, k), { color: POS, w: 2, fill: POS, fop: .3 });
        for (let k = n; k >= 1; k--) { const { p, q } = M.pair(b, c, n, k), u = go(k); if (u > 0) g.rect(n + 1 - k + (2 * k - n - 1) * u - .5, p * u, 1, q, { color: C.gold, w: 2, fill: C.band, fop: .8 }); }
        g.seg([.2, 0], [n + .8, 0], { color: C.ink, w: 2.5 });
        const put = (k, v, y, name, color) => { if (v * g.ky > f * 1.15 && (!/-1/.test(name) || g.kx > f * 1.75)) g.text(k, y, name, { fixed: true, bold: true, color }); };
        const on = k => go(k) === 1, one = M.pair(b, c, n, 1), two = M.pair(b, c, n, 2), v = P(2, .7, 1), d2 = v > 0 && st < 3 && c > 0;
        put(1, b, b / 2, 'a_{1}', POS); put(n, one.q, one.q / 2, 'a_{n}', POS); if (on(1)) put(1, one.q, one.p + one.q / 2, 'a_{n}', C.gold); if (on(n)) put(n, b, one.q + b / 2, 'a_{1}', C.gold);
        if (st > 1 && st <= 3) { put(2, two.p, two.p / 2, 'a_{2}', POS); if (n > 3) put(n - 1, two.q, two.q / 2, 'a_{n-1}', POS); if (on(2)) put(2, two.q, two.p + two.q / 2, 'a_{n-1}', C.gold); }
        // となりとの差 d：左は d 高くなり、右は d 低くなる
        if (d2) for (const [x, y, k] of [[1.5, b, -1], [n - .5, two.q, 1]]) g.seg([x, y], [x, y + c], { color: C.accent, w: 7, op: v }).seg([x - .5 - k * .5, y], [x + .5 - k * .5, y], { color: C.accent, w: 2, dash: true, op: v });
        if (d2 && v === 1 && c * g.ky > f * .7) for (const [x, y] of [[1.5, b], [n - .5, two.q]]) g.text(x, y + c / 2, 'd', { fixed: true, anchor: 'r', dx: -7 * g.u, bold: true, color: C.accent });
        if (on(1)) g.seg([.1, 0], [.1, H], { color: C.max, w: 4 }).seg([.1, H], [st > 1 ? n + .5 : 1.5, H], { color: C.max, w: 2.5, dash: true }).text(0, H / 2, 'a_{1}+a_{n}', { fixed: true, anchor: 'r', dx: -3 * g.u, bold: true, color: C.max });
        if (P(4) > 0) g.rect(.5, 0, n, H, { color: C.max, w: 5, op: P(4) });
        if (st === 4) { const q = M.pair(b, c, n, n0); g.text(n / 2 + .5, 0, 'n', { fixed: true, dy: .85 * f, bold: true, color: C.max, size: 1.1 }); put(n0, q.p, q.p / 2, 'S_{n}', POS); put(n + 1 - n0, q.p, H - q.p / 2, 'S_{n}', C.gold); }
      } },
    { ratio: .47, title: '足す項 $a_1,\\ a_2,\\ \\cdots$（色つきは第 $n$ 項まで）', when: isMax,
      view: s => ({ x: X, y: range(M.terms(s.a, s.d, N), 1.32) }),
      draw(g, s) {
        const { a, d, t: n } = s, t = M.terms(a, d, N), hi = M.maxAt(a, d), f = g.fs;
        g.axes({ x: '', y: '', xticks: false, yticks: false, origin: false });
        t.forEach((v, i) => { const k = i + 1, on = k <= n, col = v < 0 ? NEG : POS;
          if (v) g.rect(k - .5, 0, 1, v, on ? { color: col, w: 2, fill: col, fop: .3 } : { color: 'none', fill: '#94a3b8', fop: .1 });
          if (on ? !v : 1) g.seg([k - .5, v], [k + .5, v], on ? { color: C.ink, w: 6 } : { color: '#94a3b8', w: v ? 1.8 : 3, dash: !!v });
          if (!on) for (const [x, u] of [[k - .5, k - 1 > n ? t[k - 2] : v], ...(k === N ? [[k + .5, v]] : [])]) { const z = Math.abs(u) > Math.abs(v) ? u : v; if (z) g.seg([x, 0], [x, z], { color: '#94a3b8', w: 1.8, dash: true }); } });
        for (const k of n > 1 ? [1, n] : [1]) { const v = t[k - 1]; g.text(k, v, k === 1 ? 'a_{1}' : 'a_{n}', { fixed: true, dy: (v < 0 ? .8 : -.8) * f - (v ? 0 : f * .15), bold: true, color: v < 0 ? NEG : v ? POS : C.ink }); }
        if (seen(hi, n)) { const e = hi[hi.length - 1] + .5, L = e > 8; g.seg([e, g.y0 * .8], [e, g.y1 * .95], { color: C.max, w: 3, dash: true }).text(e, g.y1, a <= 0 ? '最初の項だけで最大' : 'ここまで足すと最大', { fixed: true, anchor: L ? 'r' : 'l', dx: L ? -8 : 8, dy: .6 * f, color: C.max, bold: true }); }
      } },
    { ratio: .47, title: '和 $S_n$（縦の太線は、足した項の分の増減）', when: isMax,
      view: s => { const v = []; for (let k = 1; k <= Math.max(s.t, 8); k++) v.push(M.sum(s.a, s.d, k)); return { x: X, y: range(v, 1.35, 2.1) }; },
      draw(g, s) {
        const { a, d, t: n } = s, F = k => M.sum(a, d, k), hi = M.maxAt(a, d);
        g.axes({ x: '', y: '', xticks: false, yticks: false, origin: false });
        g.fn(x => d / 2 * x * x + (a - d / 2) * x, { from: 0, to: n, color: '#8b98ad', w: 2, dash: true });
        for (let k = 1; k <= N; k++) g.text(k, g.y0, String(k), { fixed: true, dy: -.35 * g.fs, size: .8, color: k <= n ? C.ink : '#7b8798', bold: k <= n });
        for (let k = 1; k <= n; k++) { const p = F(k - 1), q = F(k); g.seg([k - 1, p], [k, p], { color: '#b6c0cf', w: 1.6 }); if (q !== p) g.seg([k, p], [k, q], { color: q > p ? POS : NEG, w: 6 }); }
        g.pt(0, 0, { color: C.gray, r: 4.5, open: true });
        for (let k = 1; k <= n; k++) g.pt(k, F(k), { color: C.ink, r: k === n ? 7 : 4 });
        if (seen(hi, n)) { for (const k of hi) g.seg([k, F(k)], [k, g.y0 + g.fs * 1.1 / g.ky], { color: C.max, w: 1.8, dash: true }).pt(k, F(k), { color: C.max, r: 8 }); g.text((hi[0] + hi[hi.length - 1]) / 2, F(hi[0]), '最大', { fixed: true, dy: -1.25 * g.fs, bold: true, color: C.max }); }
        g.text(n, F(n), 'S_{n}', { bold: true, fixed: true, anchor: 'l', dx: 11 * g.u, dy: (F(n) < 0 ? .5 : -.5) * g.fs });
      } }
  ],
  table: (s, on) => { if (!isSum(s)) return null; const { b, c, n } = s, k = cols(n), all = k.every(i => on('h' + i));
    return { title: `重ねた列の高さ（$n=${n}$）`, head: ['', '下の項', '上の項', '高さ'], rows: k.map(i => { const { p, q, h } = M.pair(b, c, n, i); return [`$${i}$ 列目`, `$a_{${i}}=${p}$`, `$a_{${n + 1 - i}}=${q}$`, { calc: 'h' + i, label: `$${p}+${q}$`, value: `$${h}$` }]; }),
      note: all ? `$2S_n=n(a_1+a_n)$ より $S_n=\\dfrac12\\cdot${n}\\cdot${M.pair(b, c, n, 1).h}=${M.sum(b, c, n)}$` : '' }; },
  readout: s => isSum(s) ? [] : (({ a, d, t: n }, l) => [
    ['足した項 $a_n$', `$${l}$（${l > 0 ? '正：和は増える' : l < 0 ? '負：和は減る' : '和は変わらない'}）`, l < 0 ? NEG : POS],
    ['和 $S_n$', `$${poly([...M.coef(a, d), 0], 'n', frac)}${a === 0 && d === 0 ? '' : `=${M.sum(a, d, n)}`}$`]])(s, M.term(s.a, s.d, s.t)),
  cases: s => { if (isSum(s)) return { groups: [] }; const { a, d } = s, k = M.kind(a, d), hi = M.maxAt(a, d), past = seen(hi, s.t);
    return [['$d>0$', '最大はない'], ['$d=0$', '$S_n=na_1$（$1$ 直線上に並ぶ）'],
      ['$d<0,\\ a_1>0$（$0$ の項なし）', k === 2 && past ? `最大は $1$ か所（$n=${hi[0]}$）` : '最大は $1$ か所'], ['$d<0,\\ a_1>0$（$0$ の項あり）', k === 3 && past ? `最大は $2$ か所（$n=${hi[0]},\\ ${hi[1]}$）` : '最大は $2$ か所'], ['$d<0,\\ a_1\\leqq0$', '$n=1$ で最大']]
      .map(([when, then], i) => ({ when, then, on: k === i })); },
  points: [
    '逆の順に重ねると、どの列も高さ $a_1+a_n$。$S_n=\\dfrac12n(a_1+a_n)=\\dfrac12n\\{2a_1+(n-1)d\\}$',
    '足す項 $a_n$ が正なら $S_n$ は増え、負なら減り、$0$ なら変わらない。',
    '$a_1>0,\\ d<0$ のとき、<b>正の項をすべて足した所</b>で $S_n$ は最大。',
    'その次の項が $0$ なら、それを足した所も最大（$2$ か所）。'
  ],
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
  thumb: { ask: 'sum', b: 2, c: 2, n: 7, st: 3 }, thumbPlot: 0
});
})();
