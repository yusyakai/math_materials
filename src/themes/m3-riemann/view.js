(() => {
const { C, num } = MA, M = MA.math['m3-riemann'];
const T = { // 式の表示
  sq: { y: 'y=x^{2}', tex: 'x^2', at: q => `\\Bigl(${q}\\Bigr)^{2}`, I: '\\dfrac13' },
  root: { y: 'y=\\sqrt{x}', tex: '\\sqrt{x}', at: q => `\\sqrt{${q}}`, I: '\\dfrac23' },
  inv: { y: 'y=\\frac{1}{1+x}', tex: '\\dfrac{1}{1+x}', at: q => `\\frac{1}{1+${q}}`, I: '\\log 2' },
  sin: { y: 'y=sin πx', tex: '\\sin\\pi x', at: q => `\\sin\\frac{${q.includes('k-1') ? '(k-1)' : 'k'}\\pi}{n}`, I: '\\dfrac{2}{\\pi}' }
};
const SC = { right: C.max, left: C.min }, JP = { right: '右端', left: '左端' };
const exact = v => Math.abs(v - MA.round(v, 4)) < 1e-11, val = v => exact(v) ? num(v, 4) : v.toFixed(4), eq = v => (exact(v) ? '=' : '\\fallingdotseq ') + val(v);
const sides = s => s.mode === 'both' ? ['right', 'left'] : [s.mode];
const stacked = s => s.mode === 'both' && s.col && s.f !== 'sin';
const lim = (s, side) => `\\displaystyle\\frac1n\\sum_{k=1}^{n}${T[s.f].at(side === 'left' ? '\\frac{k-1}{n}' : '\\frac{k}{n}')}`;
MA.define({
  id: 'm3-riemann', subject: '3', unit: '積分法の応用',
  title: '区分求積法',
  lead: '区間を細かく分けて長方形の面積をたすと、和は何に近づくだろう。<b>和と定積分のずれ</b>の減り方に注目しよう。',
  params: [
    { key: 'f', type: 'choice', label: '$f(x)$', init: 'sq', options: [['sq', '$x^2$'], ['root', '$\\sqrt{x}$'], ['inv', '$\\frac{1}{1+x}$'], ['sin', '$\\sin\\pi x$']] },
    { key: 'mode', type: 'choice', label: '長方形の高さ', init: 'right', options: [['right', '右端'], ['left', '左端'], ['both', '両方を比べる']] },
    { key: 'n', label: '分ける数 $n$', name: 'n', min: 1, max: 50, step: 1, init: 6, marks: [1, 10, 20, 30, 40, 50] },
    { key: 'k', label: '強調する番号 $k$（$n$ まで）', name: 'k', min: 1, max: 50, step: 1, init: 4 },
    { key: 'col', type: 'toggle', label: '差の部分を横にずらして1列に積む', init: false, when: s => s.mode === 'both' && s.f !== 'sin' },
    { key: 'g', type: 'toggle', label: '和の値を $n$ のグラフにする', init: false }
  ],
  normalize: s => s.k > s.n ? { k: s.n } : {},
  layout: 'row',
  plots: [
    { ratio: .84, view: { x: [-.13, 1.24], y: [-.24, 1.15] }, draw(g, s) {
      const { f, dir } = M.F[s.f], { n, k } = s, w = 1 / n, both = s.mode === 'both', st = stacked(s), thin = n > 25 ? .8 : n > 12 ? 1.2 : 1.8;
      const xk = side => M.node(n, k, side), main = both ? 'right' : s.mode;
      g.grid({ step: [.25, .25] });
      const xt = [], add = (v, t) => { if (v > 1e-9 && !xt.some(q => Math.abs(q[0] - v) < .11)) xt.push([v, t]); };
      add(xk(main), xk(main) === 1 ? '1' : `${main === 'left' ? k - 1 : k}/${n}`); add(1, '1'); if (both && n < 8) add(xk('left'), `${k - 1}/${n}`);
      g.axes({ xticks: xt, yticks: [[.5, '0.5'], [1, '1']] });
      for (let i = 1; i <= n; i++) {
        const x = (i - 1) / n, on = i === k;
        if (!both) { g.rect(x, 0, w, f(M.node(n, i, s.mode)), { fill: SC[s.mode], fop: on ? .5 : .15, color: SC[s.mode], w: thin }); continue; }
        const R = f(M.node(n, i, 'right')), L = f(M.node(n, i, 'left')), lo = Math.min(R, L), hi = Math.max(R, L), c = R > L ? C.max : C.min;
        g.rect(x, 0, w, lo, { fill: C.gray, fop: on ? .4 : .14, color: C.gray, w: thin });
        if (hi - lo > 1e-9) g.rect(x, lo, w, hi - lo, { fill: c, fop: st ? .12 : on ? .75 : .4, color: c, w: thin, ...(st ? { dash: n <= 12 } : {}) });
      }
      const q = both ? Math.max(f(xk('right')), f(xk('left'))) : f(xk(main));
      if (!st) g.rect((k - 1) / n, 0, w, q, { color: both ? C.ink : SC[s.mode], w: 3.6 });
      if (st) { // 差の部分を1列に積む
        const c = M.column(s.f, n), col = dir > 0 ? C.max : C.min;
        for (let i = 1; i <= n; i++) { const a = f((i - 1) / n), b = f(i / n), y = Math.min(a, b), h = Math.abs(a - b); g.rect(c.x, y, w, h, { fill: col, fop: i === k ? .85 : .42, color: col, w: thin });
          if (i === k) { g.rect((k - 1) / n, y, w, h, { color: C.ink, w: 3 }).rect(c.x, y, w, h, { color: C.ink, w: 3 }); const p = dir > 0 ? (k - 1) / n : k / n, e = dir > 0 ? c.x + w : c.x; if (k !== (dir > 0 ? 1 : n)) g.arrow([p, y + h / 2], [e, y + h / 2], { color: C.ink, w: 2.4 }); } }
        g.text(dir > 0 && n > 2 ? c.x + w : c.x + w / 2, c.hi, '差の合計', { color: col, bold: true, dir: dir > 0 && n > 2 ? 'e' : 'n', gap: 8 });
      }
      g.fn(f, { from: 0, to: 1, w: 4.5, n: 240 });
      g.text(...(dir ? [1, f(1)] : [.7, 1.07]), T[s.f].y, { color: C.main, bold: true, ...(dir ? { dir: 'e', gap: k === n && s.mode !== 'left' ? 26 : 12 * g.u } : { fixed: true, anchor: 'l' }) });
      const bx = st ? M.column(s.f, n).x : (k - 1) / n, by = g.uy(g.Y(0) + g.fs * 1.55); // 横の長さ
      g.seg([bx, by], [bx + w, by], { color: C.gold, w: 5 }).text(bx + w / 2, by, `横 1/${n}`, { fixed: true, color: C.gold, bold: true, dy: g.fs * .85 });
      sides(s).slice().reverse().forEach(d => { const x = xk(d), y = f(x), i = d === 'left' ? k - 1 : k; g.pt(x, y, { color: SC[d], r: 8 }); if (!st) g.text(x, y, `f(${i === 0 ? '0' : i === n ? '1' : `${i}/${n}`})`, { color: SC[d], bold: true, ...(i === 0 && dir < 0 ? { fixed: true, anchor: 'l', dx: 32, dy: -g.fs * .7 } : {}), gap: d === (s.mode === 'left' ? 'left' : 'right') ? 25 : 13 * g.u, dir: dir > 0 ? 'nw' : dir < 0 ? 'ne' : x < .5 ? 'nw' : 'ne' }); });
    },
    handles: s => { const d = s.mode === 'left' ? 'left' : 'right', x = M.node(s.n, s.k, d); return [{ x, y: M.F[s.f].f(x), name: '強調する長方形を選ぶ', move: x => ({ k: MA.clamp(Math.round(x * s.n) + (d === 'left' ? 1 : 0), 1, s.n) }) }]; } },
    { ratio: .6, when: s => s.g, title: '横軸は $n$：和の値と定積分（青い線）', view: { x: [-3.5, 54], y: [-.14, 1.15] }, draw(g, s) {
      const I = M.F[s.f].I, ds = sides(s), same = s.mode === 'both' && s.f === 'sin';
      g.grid({ step: [10, .25] }).axes({ x: 'n', y: '', yticks: [[.5, '0.5'], [1, '1']] });
      ds.slice().reverse().forEach(d => { const c = SC[d]; for (let n = 1; n <= 50; n++) { const v = M.sum(s.f, n, d); if (n !== s.n) g.seg([n, v], [n, v], { color: n < s.n ? c : '#b6c2d3', w: same && d === 'left' ? 12 : 7 }); } });
      g.seg([0, I], [54, I], { color: C.main, w: 2.6 });
      const over = M.sum(s.f, s.n, ds[0]) > I;
      g.text(43, I, '定積分', { color: C.main, bold: true, dir: s.mode !== 'both' && !over ? 'n' : 's', gap: 14 * g.u });
      ds.slice().reverse().forEach(d => { const v = M.sum(s.f, s.n, d); g.pt(s.n, v, { color: SC[d], r: 8, label: same && d === 'left' ? '' : num(v, 3), bold: true, dir: v > I || (s.mode !== 'both' && Math.abs(v - I) < .03 && over) ? 'n' : 's' }); });
    } }
  ],
  formula: s => { const J = `\\displaystyle\\int_0^1 ${T[s.f].tex}\\,dx`; return s.mode === 'both' ? `$${lim(s, 'left')}$ と $${lim(s, 'right')}$` : `$\\displaystyle\\lim_{n\\to\\infty}${lim(s, s.mode)}=${J}$`; },
  readout: s => {
    const { f, I } = M.F[s.f], { n, k } = s, out = sides(s).map(d => [`${JP[d]}の和`, `$${val(M.sum(s.f, n, d))}$`, SC[d]]);
    out.push(['定積分', `$${T[s.f].I}${eq(I)}$`, C.main]);
    if (s.mode === 'both') { out.push(['右端の和 − 左端の和', `$\\dfrac{f(1)-f(0)}{n}=\\dfrac{${num(f(1) - f(0))}}{${n}}${eq(M.gap(s.f, n))}$`, C.gray]); }
    else { const x = M.node(n, k, s.mode), i = s.mode === 'left' ? k - 1 : k, v = f(x); out.push(['和 − 定積分', `$${val(M.sum(s.f, n, s.mode) - I)}$`, C.gray], [`$${k}$ 番目の長方形`, `$\\dfrac{1}{${n}}\\cdot f\\!\\left(\\dfrac{${i}}{${n}}\\right)${eq(v / n)}$`, C.gold]); }
    return out;
  },
  questions: [
    { q: '$f(x)=x^2$ で右端の和を考える。$n$ を $5\\to10\\to20$ と2倍ずつにすると、「和 − 定積分」はおよそ何倍ずつになるだろう。先に予想しよう。', set: { n: 5, k: 3 },
      a: 'およそ $\\dfrac12$ 倍ずつ。値は $0.1067\\to0.0517\\to0.0254$。はみ出した部分は、幅が $\\dfrac12$ の小さな三角形に近い形になり、個数は2倍、1つの面積は約 $\\dfrac14$ になる。だから合計は約 $\\dfrac12$ になる。', show: { n: 20, k: 11, g: true } },
    { q: '「両方を比べる」にすると、色のついた段々が左右の和の差を表す。「結果をかくす」を押してから、この部分を横にずらして全部1列に積んだ形を思いうかべよう。どんな形になるだろう。$n$ を大きくするとその形はどう変わるだろう。', set: { mode: 'both', n: 6, k: 4 },
      a: '横 $\\dfrac1n$、縦 $f(1)-f(0)$ の<b>1本の長方形</b>になる。$n$ を大きくしても縦の長さは変わらず、横だけが細くなるので、面積 $\\dfrac{f(1)-f(0)}{n}$ は $0$ に近づく。', show: { mode: 'both', n: 6, k: 4, col: true } },
    { q: '$f(x)=\\dfrac{1}{1+x}$ に変えると、右端の和と左端の和はどちらが大きいだろう。グラフの形を根拠に説明しよう。', set: { f: 'sq', mode: 'both', n: 6, k: 3 },
      a: '左端の和のほうが大きい。$\\dfrac{1}{1+x}$ は<b>減少</b>するので、どの小区間でも左端の高さが最大、右端の高さが最小になる。はさみうちの大小は「右端が上」と決まっているのではなく、増加か減少かで入れかわる。', show: { f: 'inv', mode: 'both', n: 6, k: 3 } },
    { q: '$f(x)=\\sin\\pi x$ では、右端の和と左端の和の差がいつも $0$ になる。では、和は定積分と等しいといえるだろうか。「結果をかくす」を押してから考えよう。', set: { f: 'sin', mode: 'both', n: 4, k: 2 },
      a: 'いえない。差が $0$ なのは $f(0)=f(1)$ だからで、2つの和が同じ値というだけ。たとえば $n=1$ ではどちらの和も $0$ だが、定積分は $\\dfrac{2}{\\pi}$ である。増加と減少がまざる関数では、左右の和で定積分を<b>はさめる</b>とは限らない。それでも $n\\to\\infty$ とすれば、和は定積分に近づく。', show: { f: 'sin', mode: 'both', n: 1, k: 1, g: true } }
  ],
  explain: `<h3>式の部品と図の対応</h3><p>$[0,1]$ を $n$ 等分すると、右端の $f(x)$ の値を高さにした $k$ 番目の長方形は次のようになる。</p>
<table><tr><th>式の部品</th><th>図での意味</th><th>積分の記号</th></tr><tr><td>$\\dfrac1n$</td><td>長方形の横</td><td>$dx$</td></tr><tr><td>$\\dfrac kn$</td><td>$k$ 番目の右端の $x$ 座標</td><td>$x$</td></tr><tr><td>$f\\!\\left(\\dfrac kn\\right)$</td><td>長方形の縦</td><td>$f(x)$</td></tr><tr><td>$\\displaystyle\\sum_{k=1}^{n}$</td><td>左から右まで全部たす</td><td>$\\displaystyle\\int_0^1$</td></tr></table>
<p>$$\\lim_{n\\to\\infty}\\frac1n\\sum_{k=1}^{n}f\\!\\left(\\frac kn\\right)=\\int_0^1f(x)\\,dx$$</p>
<h3>なぜ定積分に近づくか（$f(x)$ が増加するとき）</h3><p>左端の和を $L_n$、右端の和を $R_n$、定積分を $I$ とすると、図から $L_n<I<R_n$。また、差をとると途中の項が打ち消し合い、</p>
<p>$$R_n-L_n=\\frac{f(1)-f(0)}{n}\\to0$$</p><p>となる。$0<R_n-I<R_n-L_n$ なので、はさみうちの原理から $R_n\\to I$。$L_n\\to I$ も同じように分かる。</p>
<h3>$f(x)=x^2$ を式で確かめる</h3><p>$$R_n=\\frac{1}{n^3}\\cdot\\frac{n(n+1)(2n+1)}{6}=\\frac16\\left(1+\\frac1n\\right)\\left(2+\\frac1n\\right)\\to\\frac13$$</p>
<h3>極限の問題での使い方</h3><ul><li>まず $\\dfrac1n$ を1つ外に出す。残りを $\\dfrac kn$ だけの式に直し、$\\dfrac kn$ を $x$ に置きかえる。</li><li>積分する範囲は、$\\dfrac kn$ の<b>最初と最後の値の極限</b>で決まる。$k=1$ から $2n$ までなら $0$ から $2$。</li></ul>
<h3>つまずきやすい所</h3><ul><li>$\\dfrac1n$ を忘れて $\\displaystyle\\sum f\\!\\left(\\frac kn\\right)$ だけにすると、縦の長さの合計になる。面積ではないので、定積分には近づかない。</li><li>左端の和は $\\displaystyle\\frac1n\\sum_{k=0}^{n-1}f\\!\\left(\\frac kn\\right)$ とも書く。$k$ の範囲が1つずれても、違うのは両端の項だけなので極限は同じになる。</li></ul>`,
  exercises: [
    { level: '基本', q: '極限 $\\displaystyle\\lim_{n\\to\\infty}\\frac{1^3+2^3+3^3+\\cdots+n^3}{n^4}$ を、定積分を使って求めよ。', hint: '$n^4=n\\cdot n^3$ と分ける。',
      a: '$\\displaystyle\\frac1n\\sum_{k=1}^{n}\\left(\\frac kn\\right)^3\\to\\int_0^1x^3dx=\\left[\\frac{x^4}{4}\\right]_0^1=\\frac14$' },
    { level: '基本', q: '極限 $\\displaystyle\\lim_{n\\to\\infty}\\sum_{k=1}^{n}\\frac{1}{2n+k}$ を求めよ。', hint: '分母を $n$ でくくると $\\dfrac1n$ が外に出る。',
      a: '$\\displaystyle\\frac{1}{2n+k}=\\frac1n\\cdot\\frac{1}{2+\\frac kn}$ なので、<br>$\\displaystyle\\int_0^1\\frac{dx}{2+x}=\\Bigl[\\log(2+x)\\Bigr]_0^1=\\log3-\\log2=\\log\\frac32$' },
    { level: '標準', q: '極限 $\\displaystyle\\lim_{n\\to\\infty}\\frac{\\sqrt{n+1}+\\sqrt{n+2}+\\cdots+\\sqrt{2n}}{n\\sqrt n}$ を求めよ。', hint: '$\\sqrt{2n}=\\sqrt{n+n}$。$k$ 番目の項は $\\sqrt{n+k}$。',
      a: '$\\displaystyle\\frac1n\\sum_{k=1}^{n}\\sqrt{\\frac{n+k}{n}}=\\frac1n\\sum_{k=1}^{n}\\sqrt{1+\\frac kn}$ なので、<br>$\\displaystyle\\int_0^1\\sqrt{1+x}\\,dx=\\left[\\frac23(1+x)^{\\frac32}\\right]_0^1=\\frac{2(2\\sqrt2-1)}{3}$' },
    { level: '標準', q: '極限 $\\displaystyle\\lim_{n\\to\\infty}\\sum_{k=1}^{2n}\\frac{n}{(n+k)^2}$ を求めよ。', hint: '$k$ は $2n$ まで動く。$\\dfrac kn$ はどこからどこまで動くか。',
      a: '$\\displaystyle\\frac{n}{(n+k)^2}=\\frac1n\\cdot\\frac{1}{\\left(1+\\frac kn\\right)^2}$。$\\dfrac kn$ は $\\dfrac1n$ から $2$ まで動くので、積分の範囲は $0$ から $2$。<br>$\\displaystyle\\int_0^2\\frac{dx}{(1+x)^2}=\\left[-\\frac{1}{1+x}\\right]_0^2=1-\\frac13=\\frac23$' },
    { level: '発展', q: '$f(x)=\\dfrac{1}{1+2x}\\ (0\\leqq x\\leqq1)$ とし、区間を $n$ 等分したときの左端の和を $L_n$、右端の和を $R_n$ とする。<br>(1) $R_n<\\dfrac12\\log3<L_n$ を示せ。<br>(2) $L_n-R_n\\leqq0.01$ となる最小の自然数 $n$ を求めよ。', hint: '(1) $f(x)$ は減少関数。(2) 差は1本の長方形の面積にまとまる。',
      a: '(1) $f(x)$ は減少するので、各小区間で (右端の長方形) < (曲線の下の面積) < (左端の長方形)。全部たすと $\\displaystyle R_n<\\int_0^1\\frac{dx}{1+2x}<L_n$。定積分の値は $\\left[\\dfrac12\\log(1+2x)\\right]_0^1=\\dfrac12\\log3$。<br>(2) $L_n-R_n=\\dfrac{f(0)-f(1)}{n}=\\dfrac{1-\\frac13}{n}=\\dfrac{2}{3n}$。$\\dfrac{2}{3n}\\leqq\\dfrac{1}{100}$ から $n\\geqq\\dfrac{200}{3}=66.6\\cdots$。よって $n=67$。' }
  ],
  thumb: { n: 8, k: 6 }
});
})();
