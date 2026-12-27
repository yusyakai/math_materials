(() => {
const { C, frac } = MA, M = MA.math['m1-quadratic-ineq'];
const cv = s => s.a > 0 ? s.c : s.d, S = s => M.solve(s.a, cv(s), s.op);
const OP = { gt: '>', ge: '\\geqq', lt: '<', le: '\\leqq' }, PL = { gt: '>', ge: '≧', lt: '<', le: '≦' }, OPS = ['gt', 'ge', 'lt', 'le'];
/** x=1±(k√n)/2 の正確な値（TeX） */
const exact = (r, i) => { if (r.row === 1) return '1'; const { k, n } = r.rt, g = i ? '+' : '-', q = m => (m === 1 ? '' : m) + `\\sqrt{${n}}`; return n === 1 ? frac(1 + (i ? k : -k) / 2) : k % 2 === 0 ? `1${g}${q(k / 2)}` : `\\frac{2${g}${q(k)}}{2}`; };
const both = r => { const { k, n } = r.rt; return n === 1 ? `${exact(r, 0)},\\ ${exact(r, 1)}` : k % 2 === 0 ? `1\\pm${k === 2 ? '' : k / 2}\\sqrt{${n}}` : `\\frac{2\\pm${k === 1 ? '' : k}\\sqrt{${n}}}{2}`; };
/** 解の書き方。A,B は小さいほう・大きいほうの解 */
const say = (kind, strict, A, B, one) => { const l = strict ? '<' : '\\leqq '; return { two: `$x${l}${A},\\ ${B}${l}x$`, between: `$${A}${l}x${l}${B}$`, except: `$x=${one}$ 以外のすべての実数`, all: 'すべての実数', point: `$x=${one}$ だけ`, none: '解なし' }[kind]; };
const ans = r => r.row === 0 ? say(r.kind, r.strict, exact(r, 0), exact(r, 1)) : say(r.kind, r.strict, '', '', '1');
const col = r => r.want > 0 ? C.max : C.min;
MA.define({
  id: 'm1-quadratic-ineq', subject: '1', unit: '二次関数',
  title: '二次不等式とグラフ',
  lead: '放物線を上下に動かして、不等式の解が<b>どんな形に変わるか</b>、いつ変わるかを見つけよう。',
  problem: s => `$c$ は定数とする。二次不等式 $${s.a > 0 ? 'x^2-2x+c' : '-x^2+2x+c'}${OP[s.op]}0$ を解け。`,
  vary: s => `$c$（$y$ 軸との交点の高さ）を ${s.a > 0 ? '$-5$ から $4$' : '$-4$ から $5$'} まで`,
  params: [
    { key: 'c', label: '$c$', name: 'c', min: -5, max: 4, step: .25, init: -3, marks: [-3, 0, 1], when: s => s.a > 0 },
    { key: 'd', label: '$c$', name: 'c', min: -4, max: 5, step: .25, init: 3, marks: [-1, 0, 3], when: s => s.a < 0 },
    { key: 'op', type: 'choice', pick: true, label: '不等号', init: 'gt', options: OPS.map(o => [o, `$${OP[o]}0$`]) },
    { key: 'a', type: 'choice', label: 'グラフ', init: 1, options: [[1, '下に凸'], [-1, '上に凸']], onset: (v, s) => v > 0 ? { c: -s.d } : { d: -s.c } },
    { key: 'g', type: 'toggle', label: '不等号4つの解を表で見る', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .84, view: { x: [-3, 5], y: [-7.4, 7.4] }, draw(g, s) {
      const r = S(s), { f, x, sol, a, want } = r, c = col(r), L = g.x0, R = g.x1, cl = v => MA.clamp(v, L, R);
      g.secret(() => sol.forEach(([l, h]) => g.area(f, null, cl(l), cl(h), { fill: c, fop: .1 })));
      const near = a > 0 && r.row === 0 && x[1] - x[0] < 3.9;
      g.axes({ xticks: false, yticks: false, origin: !x.some(q => q > -.9 && q < .3) });
      g.fn(f, { color: '#7c8fb5', w: 2.5 });
      // ここから下の「解」を表すもの（太い曲線・矢印・帯・○●・読み方）は「結果をかくす」で消え、放物線と共有点だけが残る
      g.secret(() => { sol.forEach(([l, h]) => { if (h > l) g.fn(f, { from: cl(l), to: cl(h), color: c, w: 7 }); });
      // 曲線から x 軸へ「高さの条件をみたす x」を写す
      for (let t = L + .25; t < R; t += .5) if (sol.some(([l, h]) => t > l && t < h)) { const y = MA.clamp(f(t), g.y0, g.y1), e = .32 * want; if (Math.abs(y) > 1.3) g.arrow([t, y], [t, e], { color: C.gold, w: 1.6, op: .75, head: 6 }); }
      const bar = { color: C.gold, w: 8, head: 3 };
      sol.forEach(([l, h]) => { if (h === l) return; const p = cl(l), q = cl(h), m = (p + q) / 2; Number.isFinite(l) ? g.seg([p, 0], [m, 0], bar) : g.arrow([m, 0], [L, 0], bar); Number.isFinite(h) ? g.seg([m, 0], [q, 0], bar) : g.arrow([m, 0], [R - .2, 0], bar); }); });
      x.forEach((v, i) => g.pt(v, 0, { color: C.ink, r: 6 }).secret(() => g.pt(v, 0, { color: C.gold, r: 9, open: r.strict })).text(v, 0, 'αβ'[i], { color: C.gold, bold: true, gap: 15 * g.u, dir: r.row === 1 ? (a > 0 ? 's' : 'n') : a < 0 ? (i ? 'ne' : 'nw') : near ? (i ? 'se' : 'sw') : i ? 'nw' : 'ne' }));
      if (Math.abs(r.top) > .6) g.pt(1, r.top, { color: C.accent, r: 6 }); // 共有点の ○● を隠さない
      if (Math.abs(r.c) > .6) g.pt(0, r.c, { color: C.main, r: 5, label: 'c', bold: true, dir: a > 0 ? 'sw' : 'nw' });
      // 曲線が来ない側のすみに読み方を書く
      const y = a > 0 ? g.y0 : g.y1, k = a > 0 ? -1 : 1, T = [[`y${PL[s.op]}0 の部分`, c], [{ none: '解なし', point: '解は1点だけ' }[r.kind] || '解の範囲', C.gold]];
      if (r.kind === 'none') T.shift(); if (r.kind === 'point') T.shift();
      T.forEach(([t, q], i) => g.text(R, y, t, { secret: true, fixed: true, anchor: 'r', dx: -4, dy: k * g.fs * (.8 + 1.4 * (a > 0 ? T.length - 1 - i : i)), color: q, bold: true }));
    }, handles: s => [{ x: 1, y: S(s).top, name: '頂点', move: (x, y) => s.a > 0 ? { c: y + 1 } : { d: y - 1 } }] },
    { ratio: .66, when: s => s.g, title: '縦は共有点の数、横は不等号。色の枠が現在地', view: { x: [-1.75, 8.05], y: [-.03, 3.5], pad: [6, 6, 6, 6] }, draw(g, s) {
      const r = S(s), j0 = OPS.indexOf(s.op);
      g.rect(-1.75, 2 - r.row, 9.75, 1, { fill: C.band, fop: .28, color: 'none' }).rect(2 * j0, 0, 2, 3.5, { fill: C.band, fop: .28, color: 'none' });
      [0, 1, 2, 3].forEach(k => g.seg([-1.75, k], [8, k], { color: C.light, w: 1.5 })); [0, 2, 4, 6, 8].forEach(k => g.seg([k, 0], [k, 3.5], { color: C.light, w: 1.5 }));
      OPS.forEach((o, j) => g.text(2 * j + 1, 3.25, `${PL[o]} 0`, { fixed: true, bold: true, size: 1.05, color: M.parts(o).want > 0 ? C.max : C.min }));
      ['D>0', 'D=0', 'D<0'].forEach((t, i) => {
        const y = 2 - i, m = y + (s.a > 0 ? .42 : .58), v = [-.16, 0, .14][i] * s.a;
        g.seg([-1.6, m], [-.15, m], { color: C.ink, w: 1.5 }).param(u => [-.875 + .6 * u, m + v + .3 * s.a * u * u], { from: -1, to: 1, color: C.main, w: 3 });
        g.text(-.875, y + (s.a > 0 ? .13 : .87), t, { fixed: true, size: .85, bold: true });
        g.secret(() => OPS.forEach((o, j) => {
          const { want, strict } = M.parts(o), k = M.kindOf(i, s.a * want > 0, strict), X = 2 * j + 1, Y = y + .62, on = i === r.row && j === j0, q = { color: C.gold, w: 6, head: 3 }, l = strict ? '<' : '≦', z = .36;
          g.seg([X - .85, Y], [X + .85, Y], { color: C.gray, w: 1.5 });
          if (k === 'two' || k === 'except') { const e = k === 'two' ? z : 0; g.arrow([X - e, Y], [X - .88, Y], q).arrow([X + e, Y], [X + .88, Y], q); }
          if (k === 'all') g.arrow([X, Y], [X - .88, Y], q).arrow([X, Y], [X + .88, Y], q); if (k === 'between') g.seg([X - z, Y], [X + z, Y], q);
          if (i === 0) [-z, z].forEach(e => g.pt(X + e, Y, { color: C.gold, r: 6, open: strict })); if (k === 'except' || k === 'point') g.pt(X, Y, { color: C.gold, r: 6, open: strict });
          g.text(X, y + .24, { two: `x${l}α, β${l}x`, between: `α${l}x${l}β`, except: 'α以外', all: 'すべて', point: 'αだけ', none: '解なし' }[k], { fixed: true, size: .86, bold: on });
          if (on) g.rect(2 * j, y, 2, 1, { color: '#b45309', w: 5 });
        }));
      });
    } }
  ],
  readout: s => {
    const r = S(s);
    return [['判別式', `$D=4${r.a > 0 ? '-' : '+'}4c=${r.D}$`, C.main], ['$=0$ の解', r.row === 0 ? `$x=${both(r)}$` : r.row === 1 ? '$x=1$（重解）' : '実数解なし', C.accent], ['不等式の解', `<b>${ans(r)}</b>`, C.gold]];
  },
  cases: s => { const r = S(s), n = [2, 1, 0]; return { groups: [{ title: `「$${OP[s.op]}0$・${s.a > 0 ? '下' : '上'}に凸」の場合分け（$=0$ の解を $\\alpha,\\ \\beta$ とする）`, items: ['D>0', 'D=0', 'D<0'].map((w, i) => ({ when: `$${w}$（${n[i]}個）`, then: say(M.kindOf(i, r.outer, r.strict), r.strict, '\\alpha', '\\beta', '\\alpha'), on: i === r.row })) }] }; },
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
