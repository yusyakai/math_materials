(() => {
const { C, num } = MA, M = MA.math['m3-riemann'];
const T = { // 式の表示
  sq: { y: 'y=x^{2}', at: q => `\\Bigl(${q}\\Bigr)^{2}`, I: '\\dfrac13' },
  root: { y: 'y=\\sqrt{x}', at: q => `\\sqrt{${q}}`, I: '\\dfrac23' },
  inv: { y: 'y=\\frac{1}{1+x}', at: q => `\\frac{1}{1+${q}}`, I: '\\log 2' },
  sin: { y: 'y=sin πx', at: q => `\\sin\\frac{${q.includes('k-1') ? '(k-1)' : 'k'}\\pi}{n}`, I: '\\dfrac{2}{\\pi}' }
};
const SC = { right: C.max, left: C.min }, JP = { right: '右端', left: '左端' };
const exact = v => Math.abs(v - MA.round(v, 4)) < 1e-11, val = v => exact(v) ? num(v, 4) : `${(Math.trunc(v * 1e4 + 1e-7) / 1e4).toFixed(4)}\\cdots`; // 4桁で切り、続きは …
const FEW = 12, few = s => s.n <= FEW; // 1本ずつ見分けられる数。これより多いときは全体だけを見る
const sides = s => s.mode === 'both' ? ['left', 'right'] : [s.mode];
const stacked = s => s.mode === 'both' && s.col && s.f !== 'sin';
const lim = (s, side) => `\\frac1n\\sum_{k=1}^{n}${T[s.f].at(side === 'left' ? '\\frac{k-1}{n}' : '\\frac{k}{n}')}`;
MA.define({
  id: 'm3-riemann', subject: '3', unit: '積分法の応用',
  title: '区分求積法',
  lead: '区間を細かく分けて長方形の面積をたすと、和は何に近づくだろう。<b>和と定積分のずれ</b>の減り方に注目しよう。',
  problem: s => `定積分を利用して、極限 $\\displaystyle\\lim_{n\\to\\infty}${lim(s, s.mode === 'left' ? 'left' : 'right')}$ を求めよ。`,
  vary: s => `$n$（区間 $0\\leqq x\\leqq1$ を等分する数）${few(s) ? 'と $k$（左から何番目の長方形か）' : ''}。高さは${s.mode === 'both' ? '左端と右端' : JP[s.mode]}の $f(x)$ の値`,
  params: [
    { key: 'f', type: 'choice', pick: true, label: '$f(x)$', init: 'sq', options: [['sq', '$x^2$'], ['root', '$\\sqrt{x}$'], ['inv', '$\\frac{1}{1+x}$'], ['sin', '$\\sin\\pi x$']] },
    { key: 'mode', type: 'choice', label: '長方形の高さ', init: 'right', options: [['right', '右端'], ['left', '左端'], ['both', '両方を比べる']] },
    { key: 'n', label: '分ける数 $n$', name: 'n', min: 1, max: 50, step: 1, init: 6, marks: [1, 10, 20, 30, 40, 50] },
    { key: 'k', label: '長方形の番号 $k$', name: 'k', min: 1, max: FEW, step: 1, init: 4, when: few },
    { key: 'col', type: 'toggle', label: '差の部分を横にずらして1列に積む', init: false, when: s => s.mode === 'both' && s.f !== 'sin' }
  ],
  normalize: s => s.k > s.n ? { k: s.n } : {},
  plots: [
    { ratio: .84, view: { x: [-.2, 1.3], y: [-.17, 1.17] }, draw(g, s) {
      const { f, dir } = M.F[s.f], { n } = s, one = few(s), k = one ? s.k : 0, w = 1 / n, both = s.mode === 'both', st = stacked(s), thin = n > 25 ? .8 : n > 12 ? 1.2 : 1.8;
      const xk = side => M.node(n, k, side), main = both ? 'right' : s.mode;
      const xt = [[1, '1']], add = (v, t) => { if (v > 1e-9 && !xt.some(q => Math.abs(q[0] - v) * g.kx < g.fs * 2.4)) xt.push([v, t]); };
      if (one) { add(xk(main), main === 'left' ? '\\frac{k-1}{n}' : '\\frac{k}{n}'); if (both) add(xk('left'), '\\frac{k-1}{n}'); }
      g.axes({ xticks: xt, yticks: false });
      for (let i = 1; i <= n; i++) {
        const x = (i - 1) / n, on = i === k;
        if (!both) { g.rect(x, 0, w, f(M.node(n, i, s.mode)), { fill: SC[s.mode], fop: on ? .5 : one ? .15 : .25, color: SC[s.mode], w: thin }); continue; }
        const R = f(M.node(n, i, 'right')), L = f(M.node(n, i, 'left')), lo = Math.min(R, L), hi = Math.max(R, L), c = R > L ? C.max : C.min;
        g.rect(x, 0, w, lo, { fill: C.gray, fop: on ? .4 : .14, color: C.gray, w: thin });
        if (hi - lo > 1e-9) g.rect(x, lo, w, hi - lo, { fill: c, fop: st ? .12 : on ? .75 : .4, color: c, w: thin, ...(st ? { dash: n <= 12 } : {}) });
      }
      if (st) { // 差の部分を1列に積む
        const c = M.column(s.f, n), col = dir > 0 ? C.max : C.min;
        for (let i = 1; i <= n; i++) { const a = f((i - 1) / n), b = f(i / n), y = Math.min(a, b), h = Math.abs(a - b); g.rect(c.x, y, w, h, { fill: col, fop: i === k ? .85 : .42, color: col, w: thin });
          if (i === k) { g.rect((k - 1) / n, y, w, h, { color: C.ink, w: 3 }).rect(c.x, y, w, h, { color: C.ink, w: 3 }); const p = dir > 0 ? (k - 1) / n : k / n, e = dir > 0 ? c.x + w : c.x; if (k !== (dir > 0 ? 1 : n)) g.arrow([p, y + h / 2], [e, y + h / 2], { color: C.ink, w: 2.4 }); } }
        g.text(c.x + w / 2, c.hi, '差の合計', { fixed: true, anchor: dir > 0 ? 'l' : 'm', color: col, bold: true, dx: dir > 0 ? Math.max(10 - w * g.kx / 2, -20) : 0, dy: -g.fs * .85 });
      }
      g.fn(f, { from: 0, to: 1, w: 4.5, n: 240 });
      g.text(...(dir ? [1, f(1)] : [1.02, .42]), T[s.f].y, { color: C.main, bold: true, fixed: true, anchor: 'l', ...(dir ? { dx: 26 * g.u } : {}) });
      if (!one) return;
      const bx = (k - 1) / n; // 注目する長方形：横は底の辺、縦は高さの辺そのものを太くする
      if (!st) sides(s).forEach(d => { const x = xk(d); if (f(x) > 1e-9) g.seg([x, 0], [x, f(x)], { color: SC[d], w: 6 }); });
      g.seg([bx, 0], [bx + w, 0], { color: C.gold, w: 7 });
      const wp = w * g.kx, low = s.mode !== 'left' && f(k / n) * g.ky < g.fs * 2.6; if (wp > g.fs * (low ? 5 : 1.25)) g.text(bx + w / 2, 0, '\\frac{1}{n}', { fixed: true, color: C.gold, bold: true, dy: -g.fs * 1.15 });
      sides(s).forEach(d => { const x = xk(d), y = f(x), i = d === 'left' ? k - 1 : k; g.pt(x, y, { color: SC[d], r: 8 }); if (st || both && d === 'left' && Math.hypot(w * g.kx, (f(xk('right')) - y) * g.ky) < g.fs * 3.3) return;
        const t = `f(${i === 0 ? '0' : i === n ? '1' : d === 'left' ? '\\frac{k-1}{n}' : '\\frac{k}{n}'})`, op = { color: SC[d], bold: true };
        if (i === 0) return void g.text(x, y, t, { ...op, fixed: true, anchor: 'r', dx: -14 * g.u, dy: -g.fs * .6 });
        const e = 1e-3, m = (f(Math.min(1, x + e)) - f(x - e)) / (Math.min(1, x + e) - x + e); g.side([x - .1, y - .1 * m], [x + .1, y + .1 * m], t, { ...op, from: [x, y - 1], gap: (d === (s.mode === 'left' ? 'left' : 'right') ? 19 : 11) * g.u + g.fs * .3 }); }); // 曲線の上側に、曲線と垂直な向きで
    },
    handles: s => { if (!few(s)) return []; const d = s.mode === 'left' ? 'left' : 'right', x = M.node(s.n, s.k, d); return [{ x, y: M.F[s.f].f(x), name: '強調する長方形を選ぶ', move: x => ({ k: MA.clamp(Math.round(x * s.n) + (d === 'left' ? 1 : 0), 1, s.n) }) }]; } }
  ],
  table: (s, on) => {
    const { I } = M.F[s.f], n = s.n, ks = [...sides(s), 'I'], cs = { left: C.min, right: C.max, I: C.main };
    return { title: `$n=${n}$ のとき`, rows: ks.map(d => [`<b style="color:${cs[d]}">${d === 'I' ? '定積分' : `${JP[d]}の和`}</b>`, d === 'I' ? { calc: d, label: '$\\displaystyle\\int_0^1 f(x)\\,dx$', value: `$${T[s.f].I}${exact(I) ? '' : `=${val(I)}`}$` } : { calc: d, label: `$\\displaystyle\\frac{1}{${n}}\\sum_{k=1}^{${n}}f\\Bigl(${d === 'left' ? `\\frac{k-1}{${n}}` : `\\frac{k}{${n}}`}\\Bigr)$`, value: `$${val(M.sum(s.f, n, d))}$` }]),
      note: ks.every(on) ? `$n$ を大きくすると、${s.mode === 'both' ? '左端の和も右端の和も' : '和が'}定積分の値に近づく。` : '' };
  },
  points: [
    '$\\displaystyle\\lim_{n\\to\\infty}\\frac1n\\sum_{k=1}^{n}f\\!\\left(\\frac kn\\right)=\\int_0^1f(x)\\,dx$',
    '$\\dfrac1n$ は長方形の横、$f\\!\\left(\\dfrac kn\\right)$ は縦。$\\dfrac1n$ を外に出し、残りを $\\dfrac kn$ の式に直す。',
    '積分の範囲は、$\\dfrac kn$ の最初と最後の値の極限で決まる。'
  ],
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
