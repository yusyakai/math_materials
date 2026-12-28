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
const P = (s, i, a, b) => MA.prog(s.st, i, a, b), NS = [10, 100, 1000], NK = 12;
/** 図に出す分ける数。段階5では、はじめの n から 100 までふやす */
const shown = s => s.st > 4 ? Math.round(s.n * (100 / s.n) ** P(s, 5, 0, .8)) : s.n;
/** k は n をこえない */
const K = s => Math.min(s.k, s.n), many = s => s.n > NK;
const AT = s => s.mode === 'left' ? '\\frac{k-1}{n}' : '\\frac{k}{n}';
const lim = s => `\\frac1n\\sum_{k=1}^{n}${T[s.f].at(AT(s))}`;
const STEPS = s => { const at = AT(s), w = JP[s.mode], fx = `f\\Bigl(${at}\\Bigr)`, dir = M.F[s.f].dir;
  return [`和の $k$ 番目の項は $\\dfrac1n\\times${T[s.f].at(at)}$。これを、図のどこかの面積とみる。`,
    `$0$ から $1$ までを $n$ 等分する。1つの幅は $\\dfrac1n$ で、$k$ 番目の${w}は $x=${at}$`,
    `${w}での曲線の高さは $${fx}$。横 $\\dfrac1n$、縦 $${fx}$ の長方形の面積が、和の $k$ 番目の項。`,
    '$k=1$ から $n$ まで全部の長方形をかく。面積の合計が、問題の和になる。',
    dir ? `曲線とのずれは、紫の部分より小さい。横へずらして積むと、横 $\\dfrac1n$ の長方形1本。` : 'ずれは、横 $\\dfrac1n$ の細い部分の中だけ。$n$ を大きくすると、どれも細くなる。',
    `$n\\to\\infty$ でずれは $0$ になり、和は曲線の下の面積に近づく。極限は $\\displaystyle\\int_0^1 f(x)\\,dx=${T[s.f].I}$`]; };
MA.define({
  id: 'm3-riemann', subject: '3', unit: '積分法の応用',
  title: '区分求積法',
  lead: '和の1つ1つの項を、細い長方形の面積とみる。$n$ をふやすと、和は曲線の下の<b>面積</b>に近づく。',
  problem: s => `$f(x)=${{ sq: 'x^2', root: '\\sqrt{x}', inv: '\\dfrac{1}{1+x}', sin: '\\sin\\pi x' }[s.f]}$ とする。極限 $\\displaystyle\\lim_{n\\to\\infty}${lim(s)}$ を、定積分を利用して求めよ。`,
  vary: s => `$n$（区間 $0\\leqq x\\leqq1$ を等分する数）と $k$（左から何番目の長方形か）。高さは${JP[s.mode]}の $f(x)$ の値`,
  params: [
    { key: 'f', type: 'choice', pick: true, label: '$f(x)$', init: 'sq', options: [['sq', '$x^2$'], ['root', '$\\sqrt{x}$'], ['inv', '$\\frac{1}{1+x}$'], ['sin', '$\\sin\\pi x$']] },
    { key: 'n', label: '分ける数 $n$', name: 'n', min: 1, max: 50, step: 1, init: 6, marks: [1, 10, 20, 30, 40, 50], when: s => s.st > 0 && s.st < 5 },
    { key: 'k', label: '長方形の番号 $k$', name: 'k', min: 1, max: NK, step: 1, init: 4, when: s => s.st > 0 && s.st < 4 && !many(s) },
    { key: 'mode', type: 'choice', label: '長方形の高さ', init: 'right', options: [['right', '右端'], ['left', '左端']] },
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS }
  ],
  normalize: s => s.k > s.n ? { k: s.n } : {},
  plots: [
    { ratio: .84, view: { x: [-.2, 1.3], y: [-.17, 1.17] }, draw(g, s) {
      const { f, dir } = M.F[s.f], n = shown(s), k = K(s), w = 1 / n, col = SC[s.mode], one = !many(s) && s.st < 4, thin = n > 40 ? .4 : n > 25 ? .8 : n > 12 ? 1.2 : 1.8;
      const [p1, p2, p3, p4, p5] = [1, 2, 3, 4, 5].map(i => P(s, i)), full = P(s, 5, .8, 1), xk = M.node(n, k, s.mode), y = f(xk), bx = (k - 1) / n, name = AT(s), xt = [];
      if (p1 > .6 && one && xk > 1e-9 && xk < 1 - 1e-9) xt.push([xk, name]); if (!xt.length || Math.abs(1 - xk) * g.kx > g.fs * 2.4) xt.push([1, '1']);
      g.axes({ xticks: xt, yticks: false });
      if (full) g.area(f, null, 0, 1, { fop: .4 * full });
      // 長方形：段階2で k 番目、段階3で全部
      for (let i = 1; i <= n; i++) { const on = one && i === k, h = f(M.node(n, i, s.mode)), show = on && p2 > 0 ? Math.max(p3 > 0 ? 1 : p2, 0) : p3 * n >= i - 1e-9 ? 1 : 0; if (!show) continue; g.rect((i - 1) / n, 0, w, h * show, { fill: col, fop: (on ? .5 - .3 * p4 : .2) * (1 - .6 * p4) * (1 - .8 * full), color: col, w: thin, op: 1 - .75 * full }); }
      // ずれの部分：もとの場所に枠を残し、横へずらして1列に積む
      if (p4 && !full) { const c = M.column(s.f, n), a = P(s, 4, 0, .35), m = P(s, 4, .4, 1);
        for (let i = 1; i <= n; i++) { const l = f((i - 1) / n), r = f(i / n), lo = Math.min(l, r), hi = !dir && (i - 1) / n < .5 && i / n > .5 ? 1 : Math.max(l, r), x = (i - 1) / n; if (hi - lo < 1e-9) continue;
          if (dir && m) g.rect(x, lo, w, hi - lo, { color: C.sub, w: thin, dash: n <= NK, op: .7 }); g.rect(dir ? x + (c.x - x) * m : x, lo, w, hi - lo, { fill: C.sub, fop: .55 * a, color: C.sub, w: thin }); }
        if (dir && m === 1 && s.st === 4) { const hd = c.hi - c.lo, mid = (c.lo + c.hi) / 2, L = dir > 0; g.rect(c.x, c.lo, w, hd, { color: C.sub, w: 4 });
          g.text(...(w * g.kx > g.fs * 4.5 || !L ? [c.x + w / 2, c.hi, '\\frac{1}{n}', { fixed: true, anchor: 'm', color: C.sub, bold: true, dy: -g.fs * 1.2 }] : [c.x + w, c.hi, '\\frac{1}{n}', { fixed: true, anchor: 'l', color: C.sub, bold: true, dx: g.fs * .4, dy: g.fs * .5 }])).text(L ? 0 : 1, L ? mid : c.hi, L ? 'f(1)-f(0)' : 'f(0)-f(1)', { fixed: true, anchor: L ? 'r' : 'l', color: C.sub, bold: true, dx: (L ? -1 : 1) * g.fs * .4, dy: L ? 0 : g.fs * .5, size: L ? .8 : 1 }); } }
      g.fn(f, { from: 0, to: 1, w: 4.5, n: 240 });
      g.text(...(dir ? [1, f(1)] : [1.02, .42]), T[s.f].y, { color: C.main, bold: true, fixed: true, anchor: 'l', ...(dir ? { dx: 26 * g.u } : {}) });
      if (full === 1) g.text(.62, 0, '面積', { fixed: true, anchor: 'm', dy: -g.fs * 1.6, color: C.main, bold: true, size: 1.2 });
      if (p1 && s.st < 3 && p3 === 0) { for (let i = 0; i <= n; i++) if (i <= n * p1 + 1e-9) g.seg([i / n, -7 / g.ky], [i / n, 7 / g.ky], { color: C.gold, w: n > 25 ? 1 : 2.4 }); }
      if (!one || s.st > 3) return;
      // k 番目の長方形の横と縦
      const f1 = g.fs, wp = w * g.kx, tall = y * g.ky > f1 * 2.6;
      if (p1 > .3) g.seg([bx, 0], [bx + w, 0], { color: C.gold, w: 7 }); if (p1 > .6 && wp > f1 * 1.25) g.text(bx + w / 2, 0, '\\frac{1}{n}', { fixed: true, color: C.gold, bold: true, dy: -f1 * (tall || p2 < .1 ? 1.15 : 1.2) - (tall || p2 < .1 ? 0 : y * g.ky) });
      if (p2 && y > 1e-9) g.seg([xk, 0], [xk, y * p2], { color: col, w: 6 }); if (p2 < .6) { if (p1 > .6) g.pt(xk, 0, { color: col, r: 6 }); return; }
      g.pt(xk, y, { color: col, r: 8 });
      const i = s.mode === 'left' ? k - 1 : k, lb = `f(${i === 0 ? '0' : i === n ? '1' : name})`, op = { color: col, bold: true }; if (i === 0) return void g.text(xk, y, lb, { ...op, fixed: true, anchor: 'r', dx: -14 * g.u, dy: -f1 * .6 });
      const e = 1e-3, m = (f(Math.min(1, xk + e)) - f(xk - e)) / (Math.min(1, xk + e) - xk + e); g.side([xk - .1, y - .1 * m], [xk + .1, y + .1 * m], lb, { ...op, from: [xk, y - 1], gap: 19 * g.u + f1 * .3 }); // 曲線の上側に、曲線と垂直な向きで
    },
    handles: s => { if (many(s) || s.st < 1 || s.st > 3) return []; const x = M.node(s.n, K(s), s.mode); return [{ x, y: s.st < 2 ? 0 : M.F[s.f].f(x), name: '長方形を選ぶ', move: x => ({ k: MA.clamp(Math.round(x * s.n) + (s.mode === 'left' ? 1 : 0), 1, Math.min(s.n, NK)) }) }]; } }
  ],
  table: (s, on) => { if (s.st < 3) return null;
    const { I } = M.F[s.f], end = s.st >= 5, ns = end ? NS : [s.n], q = n => s.mode === 'left' ? `\\frac{k-1}{${n}}` : `\\frac{k}{${n}}`, col = `<b style="color:${SC[s.mode]}">`;
    return { title: '面積の合計', rows: [...ns.map(n => [`${col}$n=${n}$</b>`, { calc: end ? 'n' + n : 'S', label: `$\\displaystyle\\frac{1}{${n}}\\sum_{k=1}^{${n}}f\\Bigl(${q(n)}\\Bigr)$`, value: `$${val(M.sum(s.f, n, s.mode))}$` }]), ...(end ? [[`<b style="color:${C.main}">面積</b>`, { calc: 'I', label: '$\\displaystyle\\int_0^1 f(x)\\,dx$', value: `$${T[s.f].I}${exact(I) ? '' : `=${val(I)}`}$` }]] : [])],
      note: end && [...NS.map(n => 'n' + n), 'I'].every(on) ? '$n$ を大きくすると、和は定積分の値に近づく。' : '' };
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
  thumb: { n: 8, k: 6, st: 3 }
});
})();
