(() => {
const { C, num, poly, frac } = MA, M = MA.math['m1-quadratic-ineq'];
const cv = s => s.a > 0 ? s.c : s.d, S = s => M.solve(s.a, cv(s), s.op);
const OP = { gt: '>', ge: '\\geqq', lt: '<', le: '\\leqq' }, FL = { gt: 'lt', ge: 'le', lt: 'gt', le: 'ge' }, PL = { gt: '>', ge: '≧', lt: '<', le: '≦' }, OPS = ['gt', 'ge', 'lt', 'le'];
/** x=1±(k√n)/2 の正確な値（TeX） */
const exact = (r, i) => { if (r.row === 1) return '1'; const { k, n } = r.rt, g = i ? '+' : '-', q = m => (m === 1 ? '' : m) + `\\sqrt{${n}}`; return n === 1 ? frac(1 + (i ? k : -k) / 2) : k % 2 === 0 ? `1${g}${q(k / 2)}` : `\\frac{2${g}${q(k)}}{2}`; };
const both = r => { const { k, n } = r.rt; return n === 1 ? `${exact(r, 0)},\\ ${exact(r, 1)}` : k % 2 === 0 ? `1\\pm${k === 2 ? '' : k / 2}\\sqrt{${n}}` : `\\frac{2\\pm${k === 1 ? '' : k}\\sqrt{${n}}}{2}`; };
/** 解の書き方。A,B は小さいほう・大きいほうの解 */
const say = (kind, strict, A, B, one) => { const l = strict ? '<' : '\\leqq '; return { two: `$x${l}${A},\\ ${B}${l}x$`, between: `$${A}${l}x${l}${B}$`, except: `$x=${one}$ 以外のすべての実数`, all: 'すべての実数', point: `$x=${one}$ だけ`, none: '解なし' }[kind]; };
const ans = r => r.row === 0 ? say(r.kind, r.strict, exact(r, 0), exact(r, 1)) : say(r.kind, r.strict, '', '', '1');
const sh = v => { const z = Math.abs(v); return v === 0 ? 'x' : `(x${v > 0 ? '-' : '+'}${frac(z)})`; };
const col = r => r.want > 0 ? C.max : C.min;
MA.define({
  id: 'm1-quadratic-ineq', subject: '1', unit: '二次関数',
  title: '二次不等式とグラフ',
  lead: '放物線を上下に動かして、不等式の解が<b>どんな形に変わるか</b>、いつ変わるかを見つけよう。',
  params: [
    { key: 'c', label: '$c$', name: 'c', min: -5, max: 4, step: .25, init: -3, marks: [-3, 0, 1], when: s => s.a > 0 },
    { key: 'd', label: '$c$', name: 'c', min: -4, max: 5, step: .25, init: 3, marks: [-1, 0, 3], when: s => s.a < 0 },
    { key: 'op', type: 'choice', label: '不等号', init: 'gt', options: OPS.map(o => [o, `$${OP[o]}0$`]) },
    { key: 'a', type: 'choice', label: 'グラフ', init: 1, options: [[1, '下に凸'], [-1, '上に凸']], onset: (v, s) => v > 0 ? { c: -s.d } : { d: -s.c } },
    { key: 'g', type: 'toggle', label: '12通りの解を表で見る', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .84, view: { x: [-3, 5], y: [-7.4, 7.4] }, draw(g, s) {
      const r = S(s), { f, x, sol, a, want } = r, c = col(r), L = g.x0, R = g.x1, cl = v => MA.clamp(v, L, R);
      g.secret(() => sol.forEach(([l, h]) => g.area(f, null, cl(l), cl(h), { fill: c, fop: .1 })));
      // 共有点の値と目盛の数字が重ならないよう、近い目盛の数字は省く
      const near = a > 0 && r.row === 0 && x[1] - x[0] < 3.9, tk = [-2, -1, 1, 2, 3, 4].filter(v => !x.some((q, i) => near ? (i ? v > q - .3 && v < q + 1.3 : v < q + .3 && v > q - 1.3) : Math.abs(v - q) < .3));
      g.grid({ step: [1, 1] }).axes({ yticks: false, origin: !x.some(q => q > -.9 && q < .3), xticks: tk.map(v => [v, String(v)]) });
      g.fn(f, { color: '#7c8fb5', w: 2.5 });
      // ここから下の「解」を表すもの（太い曲線・矢印・帯・○●・読み方）は「結果をかくす」で消え、放物線と共有点だけが残る
      g.secret(() => { sol.forEach(([l, h]) => { if (h > l) g.fn(f, { from: cl(l), to: cl(h), color: c, w: 7 }); });
      // 曲線から x 軸へ「高さの条件をみたす x」を写す
      for (let t = L + .25; t < R; t += .5) if (sol.some(([l, h]) => t > l && t < h)) { const y = MA.clamp(f(t), g.y0, g.y1), e = .32 * want; if (Math.abs(y) > 1.3) g.arrow([t, y], [t, e], { color: C.gold, w: 1.6, op: .75, head: 6 }); }
      const bar = { color: C.gold, w: 8, head: 3 };
      sol.forEach(([l, h]) => { if (h === l) return; const p = cl(l), q = cl(h), m = (p + q) / 2; Number.isFinite(l) ? g.seg([p, 0], [m, 0], bar) : g.arrow([m, 0], [L, 0], bar); Number.isFinite(h) ? g.seg([m, 0], [q, 0], bar) : g.arrow([m, 0], [R - .2, 0], bar); }); });
      x.forEach((v, i) => g.pt(v, 0, { color: C.ink, r: 6 }).secret(() => g.pt(v, 0, { color: C.gold, r: 9, open: r.strict })).text(v, 0, exact(r, i), { color: C.gold, bold: true, gap: 15 * g.u, dir: r.row === 1 ? (a > 0 ? 's' : 'n') : a < 0 ? (i ? 'ne' : 'nw') : near ? (i ? 'se' : 'sw') : i ? 'nw' : 'ne' }));
      if (Math.abs(r.top) > .6) g.pt(1, r.top, { color: C.accent, r: 6 }); // 共有点の ○● を隠さない
      // 曲線が来ない側のすみに読み方を書く
      const y = a > 0 ? g.y0 : g.y1, k = a > 0 ? -1 : 1, T = [[`太い曲線：x軸より${want > 0 ? '上' : '下'}`, c], [{ all: '軸上の帯：すべての実数', none: r.row === 1 ? '軸に触れるだけ → 解なし' : '太い部分がない → 解なし', point: '軸上の点：1点だけ' }[r.kind] || '軸上の帯：解の範囲', C.gold]];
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
  formula: s => { const v = cv(s), e = `${poly([s.a, -2 * s.a, v])}${OP[s.op]}0`; return s.a > 0 ? `$${e}$` : `$${e}$<br>$\\Leftrightarrow\\ ${poly([1, -2, -v])}${OP[FL[s.op]]}0$`; },
  readout: s => {
    const r = S(s), p = -r.top * r.a, d = num(-p);
    const eq = r.row === 0 ? (r.rt.n === 1 ? `$${sh(r.x[0])}${sh(r.x[1])}=0$ → $x=${both(r)}$` : `解の公式 $x=${both(r)}$（$${num(r.x[0])},\\ ${num(r.x[1])}$）`) : r.row === 1 ? '$(x-1)^2=0$ → $x=1$（重解）' : `$(x-1)^2+${d}=0$ → 実数解なし`;
    return [['判別式', `$D=4${r.a > 0 ? '-' : '+'}4c=${r.D}$（共有点 ${[2, 1, 0][r.row]} 個）`, C.main], ['$=0$ の解', eq, C.accent], ['不等式の解', `<b>${ans(r)}</b>`, C.gold]];
  },
  cases: s => { const r = S(s), n = [2, 1, 0]; return { groups: [{ title: `「$${OP[s.op]}0$・${s.a > 0 ? '下' : '上'}に凸」の場合分け（$=0$ の解を $\\alpha,\\ \\beta$ とする）`, items: ['D>0', 'D=0', 'D<0'].map((w, i) => ({ when: `$${w}$（${n[i]}個）`, then: say(M.kindOf(i, r.outer, r.strict), r.strict, '\\alpha', '\\beta', '\\alpha'), on: i === r.row })) }] }; },
  questions: [
    { q: '「$>0$」のまま、$c$ を $-5$ から $4$ まで大きくする。$x$ 軸の上で<b>解にならない部分</b>は、どのように変わっていくだろう。「結果をかくす」を押し、動かす前に予想しよう。', set: { a: 1, op: 'gt', c: -5 },
      a: 'はじめは2つの交点にはさまれた区間。放物線が上がるにつれて両側から縮み、$c=1$ で $x=1$ の<b>1点だけ</b>になり、それより上では消えて、すべての実数が解になる。', show: { c: 1 } },
    { q: '放物線が $x$ 軸に触れている図で、不等号を4つとも試す前に、解がどうなるかをそれぞれ言ってみよう。等号「$=$」があるかないかの差は、図のどこに現れるだろう。（「結果をかくす」を押すと、解の帯も消える）', set: { a: 1, op: 'gt', c: 1 },
      a: '「$>0$」は $x=1$ 以外のすべて、「$\\geqq 0$」はすべての実数、「$<0$」は解なし、「$\\leqq 0$」は $x=1$ だけ。差が出るのは<b>高さがちょうど $0$ の点</b>、つまり接点を入れるか入れないかだけ。その1点で「解なし」と「解あり」が分かれる。', show: { c: 1, op: 'le' } },
    { q: '上に凸の $-x^2+2x+3>0$ と解が同じになるのは、下に凸の $x^2-2x-3$ にどの不等号をつけたものだろう。2つの図を見比べて理由を説明しよう。', set: { a: -1, d: 3, op: 'gt' },
      a: '$x^2-2x-3<0$。両辺に $-1$ をかけると、グラフは $x$ 軸で<b>折り返され</b>、交点は動かずに上と下が入れかわる。だから不等号の向きも変わる。どちらも $-1<x<3$。', show: { a: 1, c: -3, op: 'lt' } },
    { q: '「$<0$」で $c=-3$ のとき、解の区間の幅は $4$ である。幅を半分の $2$ にするには、$c$ をいくつにすればよいだろう。幅が $0$ になる $c=1$ との真ん中（$c=-1$）でよいだろうか。', set: { a: 1, c: -3, op: 'lt' },
      a: '$c=-1$ ではなく $c=0$。交点は $x=1\\pm\\sqrt{1-c}$ なので、幅は $2\\sqrt{1-c}$。幅を $\\frac12$ にするには $1-c$（頂点の深さ）を $4$ から $1$ へ、$\\frac14$ 倍にする。放物線は頂点の近くほど横に速く広がるので、比例しない。', show: { c: 0, op: 'lt' } }
  ],
  explain: `<h3>解は「$x$ の範囲」、読むのは「高さの符号」</h3><p>$ax^2+bx+c>0$ を解くとは、放物線 $y=ax^2+bx+c$ の<b>高さ $y$ が正</b>になる $x$ をすべて集めること。手順は3つ。</p>
<ul><li>$=0$ の解を求め、$x$ 軸との共有点をとる（因数分解か解の公式）。</li><li>グラフの、$x$ 軸より上（$<0$ なら下）の部分に印をつける。</li><li>印の部分を $x$ 軸に<b>まっすぐ下ろした範囲</b>が解。共有点は、等号があれば含み（●）、なければ含まない（○）。</li></ul>
<h3>$x^2$ の係数が正のときのまとめ</h3>
<table><tr><th></th><th>$D>0$</th><th>$D=0$</th><th>$D<0$</th></tr><tr><th>$>0$</th><td>$x<\\alpha,\\ \\beta<x$</td><td>$x=\\alpha$ 以外のすべての実数</td><td>すべての実数</td></tr><tr><th>$\\geqq 0$</th><td>$x\\leqq\\alpha,\\ \\beta\\leqq x$</td><td>すべての実数</td><td>すべての実数</td></tr><tr><th>$<0$</th><td>$\\alpha<x<\\beta$</td><td>解なし</td><td>解なし</td></tr><tr><th>$\\leqq 0$</th><td>$\\alpha\\leqq x\\leqq\\beta$</td><td>$x=\\alpha$ だけ</td><td>解なし</td></tr></table>
<p>覚えるより、そのつど図をかいて読むほうが確実。$x^2$ の係数が負なら、両辺に $-1$ をかけて（<b>不等号の向きを変えて</b>）この表にもどす。</p>
<h3>つまずきやすい所</h3><ul><li>「$D<0$ だから解なし」とは限らない。ないのは<b>方程式</b>の解。不等式 $>0$ なら、グラフ全体が軸より上にあるので「すべての実数」になる。</li><li>$(x+1)(x-3)>0$ を「$x>-1,\\ x>3$」としない。符号は左から ＋・−・＋ と変わる。</li><li>$x<-1,\\ 3<x$ を $3<x<-1$ とつなげて書かない。そのような $x$ は1つもない。</li></ul>`,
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
