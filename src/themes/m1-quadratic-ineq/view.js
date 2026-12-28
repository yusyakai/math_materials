(() => {
const { C, frac, prog } = MA, M = MA.math['m1-quadratic-ineq'];
const cv = s => s.a > 0 ? s.c : s.d, S = s => M.solve(s.a, cv(s), s.op);
const OP = { gt: '>', ge: '\\geqq', lt: '<', le: '\\leqq' }, PL = { gt: '>', ge: '≧', lt: '<', le: '≦' }, OPS = ['gt', 'ge', 'lt', 'le'];
/** x=1±(k√n)/2 の正確な値（TeX） */
const exact = (r, i) => { if (r.row === 1) return '1'; const { k, n } = r.rt, g = i ? '+' : '-', q = m => (m === 1 ? '' : m) + `\\sqrt{${n}}`; return n === 1 ? frac(1 + (i ? k : -k) / 2) : k % 2 === 0 ? `1${g}${q(k / 2)}` : `\\frac{2${g}${q(k)}}{2}`; };
const both = r => { const { k, n } = r.rt; return n === 1 ? `${exact(r, 0)},\\ ${exact(r, 1)}` : k % 2 === 0 ? `1\\pm${k === 2 ? '' : k / 2}\\sqrt{${n}}` : `\\frac{2\\pm${k === 1 ? '' : k}\\sqrt{${n}}}{2}`; };
/** 解の書き方。A,B は小さいほう・大きいほうの解 */
const say = (kind, strict, A, B, one) => { const l = strict ? '<' : '\\leqq '; return { two: `$x${l}${A},\\ ${B}${l}x$`, between: `$${A}${l}x${l}${B}$`, except: `$x=${one}$ 以外のすべての実数`, all: 'すべての実数', point: `$x=${one}$ だけ`, none: '解なし' }[kind]; };
const ans = r => r.row === 0 ? say(r.kind, r.strict, exact(r, 0), exact(r, 1)) : say(r.kind, r.strict, '', '', '1');
const col = r => r.want > 0 ? C.max : C.min;
const FX = s => s.a > 0 ? 'x^2-2x+c' : '-x^2+2x+c';
/** 段階の説明。場合（解の型）で文も変わる */
const STEPS = s => {
  const r = S(s), up = r.want > 0, I = `$y${OP[s.op]}0$`, side = up ? '上' : '下', no = r.kind === 'none', pt = r.kind === 'point';
  return [`$y=${FX(s)}$ とおく。${I} となる $x$ を、グラフで探す。`,
    no ? `この曲線には、$x$ 軸より${side}の部分${r.strict ? 'は' : 'も、$x$ 軸上の点も'}ない。` : pt ? `$x$ 軸より${side}の部分はない。${I} となるのは、$x$ 軸にふれる1点だけ。` : `曲線のうち、${I} の部分、つまり $x$ 軸より${side}${r.strict ? '' : '（$x$ 軸上もふくむ）'}に色をつける。`,
    no ? '移す点がないので、不等式の解はない。' : pt ? 'その点の $x$ が解。' : `求めるのは $x$ の値。色のついた点を、$x$ 軸まで真${up ? '下' : '上'}に移す。移った所が解。`,
    r.row === 2 ? `$x$ 軸との共有点がないので、範囲に端はない。${r.outer ? 'どの $x$ も解。' : ''}` : `${r.row ? '$\\alpha$ は' : '端の $\\alpha,\\ \\beta$ は'} $y=0$ となる $x$、つまり $${FX(s)}=0$ の解。${r.strict ? '$y=0$ はふくまないので、白丸。' : '$y=0$ もふくむので、黒丸。'}`];
};
MA.define({
  id: 'm1-quadratic-ineq', subject: '1', unit: '二次関数',
  title: '二次不等式とグラフ',
  lead: '放物線を上下に動かして、不等式の解が<b>どんな形に変わるか</b>、いつ変わるかを見つけよう。',
  problem: s => `$c$ は定数とする。二次不等式 $${s.a > 0 ? 'x^2-2x+c' : '-x^2+2x+c'}${OP[s.op]}0$ を解け。`,
  vary: s => `$c$（$y$ 軸との交点の高さ）を ${s.a > 0 ? '$-5$ から $4$' : '$-4$ から $5$'} まで`,
  params: [
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS },
    { key: 'c', label: '$c$', name: 'c', min: -5, max: 4, step: .25, init: -3, marks: [-3, 0, 1], when: s => s.a > 0 },
    { key: 'd', label: '$c$', name: 'c', min: -4, max: 5, step: .25, init: 3, marks: [-1, 0, 3], when: s => s.a < 0 },
    { key: 'op', type: 'choice', pick: true, keep: true, label: '不等号', init: 'gt', options: OPS.map(o => [o, `$${OP[o]}0$`]) },
    { key: 'a', type: 'choice', label: 'グラフ', init: 1, options: [[1, '下に凸'], [-1, '上に凸']], onset: (v, s) => v > 0 ? { c: -s.d } : { d: -s.c } },
    { key: 'g', type: 'toggle', label: '不等号4つの解を表で見る', init: false, when: s => s.st >= 3 }
  ],
  layout: 'row',
  plots: [
    { ratio: .84, view: { x: [-3, 5], y: [-7.4, 7.4] }, draw(g, s) {
      const r = S(s), { f, x, sol, a, want } = r, c = col(r), L = g.x0, R = g.x1, cl = v => MA.clamp(v, L, R), n = Math.ceil(s.st - 1e-6), p1 = prog(s.st, 1), p2 = prog(s.st, 2, 0, .85), done = p2 === 1;
      g.axes({ xticks: false, yticks: false, origin: a > 0 ? !(n > 2 && x.some(q => q > -.75 && q < .75)) : Math.abs(r.c) > 1.2 });
      g.fn(f, { color: '#7c8fb5', w: 2.5 });
      // 条件に合う曲線の部分
      if (n > 0) sol.forEach(([l, h]) => { if (h > l) g.fn(f, { from: cl(l), to: cl(h), color: c, w: 7, op: p1 }); });
      const bar = { color: C.gold, w: 8, head: 3 };
      if (done) sol.forEach(([l, h]) => { if (h === l) return; const p = cl(l), q = cl(h), m = (p + q) / 2; Number.isFinite(l) ? g.seg([p, 0], [m, 0], bar) : g.arrow([m, 0], [L, 0], bar); Number.isFinite(h) ? g.seg([m, 0], [q, 0], bar) : g.arrow([m, 0], [R - .2, 0], bar); });
      // 曲線の上の点を、x を変えずに x 軸まで移す
      if (n > 1) for (let t = L + .25; t < R; t += .5) if (sol.some(([l, h]) => t > l && t < h)) { const y = MA.clamp(f(t), g.y0, g.y1), z = y * (1 - p2); if (Math.abs(y) > .5) g.seg([t, y], [t, z], { color: C.gold, w: 1.8, dash: true, op: .8 }); if (!done) g.pt(t, z, { color: C.gold, r: 5 }); }
      x.forEach((v, i) => { const on = n > 1 && r.kind === 'point' || n > 2; g.pt(v, 0, on ? { color: C.gold, r: 9, open: r.strict } : { color: C.ink, r: 6 }); if (n > 2) g.text(v, 0, 'αβ'[i], { color: C.gold, bold: true, gap: 14 * g.u, keep: true, dir: (a > 0 ? 's' : 'n') + (r.row === 1 ? '' : i ? 'e' : 'w') }); }); // 解の文字は、いつも放物線の外側
      if (n === 1 && r.kind === 'point') g.pt(1, 0, { color: c, r: 10 });
      if (Math.abs(r.top) > .6) g.pt(1, r.top, { color: C.accent, r: 6 }); // 共有点の ○● を隠さない
      if (Math.abs(r.c) > .6) g.pt(0, r.c, { color: C.main, r: 5, label: r.c * a < 0 || Math.abs(r.c) > 1.2 ? 'c' : '', bold: true, keep: true, dir: a > 0 ? 'sw' : 'nw' });
      // 曲線が来ない側のすみに読み方を書く
      const y = a > 0 ? g.y0 : g.y1, k = a > 0 ? -1 : 1, T = [n > 0 && [r.kind === 'none' ? `y${PL[s.op]}0 の部分はない` : r.kind === 'point' ? `y${PL[s.op]}0 は1点だけ` : `y${PL[s.op]}0 の部分`, c], n > 1 && [{ none: '解なし', point: '解は1つ' }[r.kind] || '解の範囲', C.gold]].filter(Boolean);
      T.forEach(([t, q], i) => g.text(R, y, t, { fixed: true, anchor: 'r', dx: -4, dy: k * g.fs * (.8 + 1.4 * (a > 0 ? T.length - 1 - i : i)), color: q, bold: true }));
    }, handles: s => [{ x: 1, y: S(s).top, name: '頂点', move: (x, y) => s.a > 0 ? { c: y + 1 } : { d: y - 1 } }] },
    { ratio: .66, when: s => s.g && s.st >= 3, title: '縦は共有点の数、横は不等号。色の枠が現在地', view: { x: [-1.75, 8.05], y: [-.03, 3.5], pad: [6, 6, 6, 6] }, draw(g, s) {
      const r = S(s), j0 = OPS.indexOf(s.op);
      g.rect(-1.75, 2 - r.row, 9.75, 1, { fill: C.band, fop: .28, color: 'none' }).rect(2 * j0, 0, 2, 3.5, { fill: C.band, fop: .28, color: 'none' });
      [0, 1, 2, 3].forEach(k => g.seg([-1.75, k], [8, k], { color: C.light, w: 1.5 })); [0, 2, 4, 6, 8].forEach(k => g.seg([k, 0], [k, 3.5], { color: C.light, w: 1.5 }));
      OPS.forEach((o, j) => g.text(2 * j + 1, 3.25, `${PL[o]} 0`, { fixed: true, bold: true, size: 1.05, color: M.parts(o).want > 0 ? C.max : C.min }));
      ['D>0', 'D=0', 'D<0'].forEach((t, i) => {
        const y = 2 - i, m = y + (s.a > 0 ? .42 : .58), v = [-.16, 0, .14][i] * s.a;
        g.seg([-1.6, m], [-.15, m], { color: C.ink, w: 1.5 }).param(u => [-.875 + .6 * u, m + v + .3 * s.a * u * u], { from: -1, to: 1, color: C.main, w: 3 });
        g.text(-.875, y + (s.a > 0 ? .13 : .87), t, { fixed: true, size: .85, bold: true });
        OPS.forEach((o, j) => {
          const { want, strict } = M.parts(o), k = M.kindOf(i, s.a * want > 0, strict), X = 2 * j + 1, Y = y + .62, on = i === r.row && j === j0, q = { color: C.gold, w: 6, head: 3 }, l = strict ? '<' : '≦', z = .36;
          g.seg([X - .85, Y], [X + .85, Y], { color: C.gray, w: 1.5 });
          if (k === 'two' || k === 'except') { const e = k === 'two' ? z : 0; g.arrow([X - e, Y], [X - .88, Y], q).arrow([X + e, Y], [X + .88, Y], q); }
          if (k === 'all') g.arrow([X, Y], [X - .88, Y], q).arrow([X, Y], [X + .88, Y], q); if (k === 'between') g.seg([X - z, Y], [X + z, Y], q);
          if (i === 0) [-z, z].forEach(e => g.pt(X + e, Y, { color: C.gold, r: 6, open: strict })); if (k === 'except' || k === 'point') g.pt(X, Y, { color: C.gold, r: 6, open: strict });
          g.text(X, y + .24, { two: `x${l}α, β${l}x`, between: `α${l}x${l}β`, except: 'α以外', all: 'すべて', point: 'αだけ', none: '解なし' }[k], { fixed: true, size: .86, bold: on });
          if (on) g.rect(2 * j, y, 2, 1, { color: '#b45309', w: 5 });
        });
      });
    } }
  ],
  readout: s => {
    if (s.st < 3) return [];
    const r = S(s);
    return [['判別式', `$D=4${r.a > 0 ? '-' : '+'}4c=${r.D}$`, C.main], ['$=0$ の解', r.row === 0 ? `$x=${both(r)}$` : r.row === 1 ? '$x=1$（重解）' : '実数解なし', C.accent], ['不等式の解', `<b>${ans(r)}</b>`, C.gold]];
  },
  cases: s => { if (s.st < 3) return { groups: [] }; const r = S(s), n = [2, 1, 0]; return { groups: [{ title: `「$${OP[s.op]}0$・${s.a > 0 ? '下' : '上'}に凸」の場合分け（$=0$ の解を $\\alpha,\\ \\beta$ とする）`, items: ['D>0', 'D=0', 'D<0'].map((w, i) => ({ when: `$${w}$（${n[i]}個）`, then: say(M.kindOf(i, r.outer, r.strict), r.strict, '\\alpha', '\\beta', '\\alpha'), on: i === r.row })) }] }; },
  thumb: { st: 3 },
  points: [
    '放物線が $x$ 軸より<b>上</b>（$>0$）または<b>下</b>（$<0$）にある $x$ の範囲が解。',
    '下に凸で $D>0$：$>0$ の解は $x<\\alpha,\\ \\beta<x$、$<0$ の解は $\\alpha<x<\\beta$。',
    '$D\\leqq0$ では、「すべての実数」「解なし」「1点だけ」「1点以外」のどれか。',
    '$x^2$ の係数が負なら、両辺に $-1$ をかけて<b>不等号の向きを変える</b>。'
  ],
  exercises: [
    { level: '基本', q: '次の不等式を解け。<br>(1) $x^2-5x+4\\leqq 0$　　(2) $x^2-x-6>0$', hint: '左辺を因数分解して、$x$ 軸との交点をとる。',
      a: '(1) $(x-1)(x-4)\\leqq 0$。軸より下（軸上も含む）は2つの交点の間なので $1\\leqq x\\leqq 4$<br>(2) $(x+2)(x-3)>0$。軸より上は交点の外側なので $x<-2,\\ 3<x$' },
    { level: '基本', q: '次の不等式を解け。<br>(1) $x^2-6x+9>0$　(2) $x^2-6x+9\\leqq 0$　(3) $x^2-6x+11>0$　(4) $x^2-6x+11<0$', hint: '$(x-3)^2$ と $(x-3)^2+2$。グラフと $x$ 軸の位置をかく。',
      a: '(1)(2) は $x=3$ で軸に触れる。(1) $x=3$ 以外のすべての実数　(2) $x=3$ だけ<br>(3)(4) は頂点の高さが $2$ で、全体が軸より上。(3) すべての実数　(4) 解なし' },
    { level: '標準', q: '不等式 $-x^2+4x-1>0$ を解け。', hint: '先に両辺に $-1$ をかける。', a: '$x^2-4x+1<0$ と同じ。$x^2-4x+1=0$ の解は $x=2\\pm\\sqrt3$ なので、$2-\\sqrt3<x<2+\\sqrt3$' },
    { level: '標準', q: 'すべての実数 $x$ について $x^2+2kx+k+6>0$ が成り立つような、定数 $k$ の値の範囲を求めよ。', hint: 'グラフ全体が $x$ 軸より上にあるのは、どんなときか。',
      a: '下に凸の放物線が $x$ 軸と共有点をもたなければよいので $D<0$。<br>$\\frac D4=k^2-(k+6)=(k+2)(k-3)<0$ から $-2<k<3$。<br>「すべての実数で正」なのに $D$ の条件は「負」になることに注意。' },
    { level: '発展', q: '$x$ の不等式 $x^2+ax+b<0$ の解が $-2<x<5$ であるとき、$a,\\ b$ の値を求めよ。また、そのときの $bx^2+ax+1>0$ を解け。', hint: '解の両端は $x^2+ax+b=0$ の2つの解。後半は $x^2$ の係数の符号に注意。',
      a: '$(x+2)(x-5)=x^2-3x-10$ から $a=-3,\\ b=-10$。<br>後半は $-10x^2-3x+1>0$、つまり $10x^2+3x-1<0$。$(2x+1)(5x-1)<0$ から $-\\frac12<x<\\frac15$' }
  ]
});
})();
