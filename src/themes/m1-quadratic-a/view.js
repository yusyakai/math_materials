(() => {
const { C, num, poly, shift } = MA, M = MA.math['m1-quadratic-a'];
const A = s => ({ axis: s.a, right: s.b, slide: s.c })[s.mode];
const S = s => M.solve(s.mode, s.up, A(s));
const dom = s => ({ axis: '0\\leqq x\\leqq 2', right: '0\\leqq x\\leqq a', slide: 'a\\leqq x\\leqq a+2' })[s.mode];
const xs = r => r.x.map(v => num(v)).join(',\\ ');
MA.define({
  id: 'm1-quadratic-a', subject: '1', unit: '二次関数',
  title: '二次関数の最大・最小（文字 a を含む）',
  lead: '$a$ を動かして、最大・最小をとる場所が<b>いつ入れかわるか</b>を見つけよう。',
  params: [
    { key: 'mode', type: 'choice', label: '動くもの', init: 'axis', options: [['axis', 'グラフの軸'], ['right', '定義域の右端'], ['slide', '定義域全体']] },
    { key: 'a', label: '$a$', name: 'a', min: -1, max: 3, step: 0.1, init: 0.5, marks: [0, 1, 2], when: s => s.mode === 'axis' },
    { key: 'b', label: '$a$', name: 'a', min: 0.2, max: 5, step: 0.1, init: 1.2, marks: [2, 4], when: s => s.mode === 'right' },
    { key: 'c', label: '$a$', name: 'a', min: -1, max: 3, step: 0.1, init: -0.5, marks: [0, 1, 2], when: s => s.mode === 'slide' },
    { key: 'up', type: 'choice', label: 'グラフの向き', init: false, options: [[false, '下に凸'], [true, '上に凸']] },
    { key: 'g', type: 'toggle', label: '最大値・最小値を $a$ のグラフにする', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .84, view: { x: [-1.9, 5.9], y: [-1.3, 11.2] }, draw(g, s) {
      const r = S(s), { f, lo, hi, p, mid } = r;
      g.vband(lo, hi).grid({ step: [1, 1] }).axes();
      g.fn(f, { color: '#93a4c3', w: 2, dash: true });
      g.vline(p, { color: C.sub, dash: true, w: 2 });
      g.fn(f, { from: lo, to: hi, w: 5 });
      g.seg([lo, 0], [hi, 0], { color: C.gold, w: 6 });
      g.seg([mid, -.28], [mid, .28], { color: C.gold, w: 3 });
      g.secret(() => { r.max.x.forEach(x => g.drop(x, r.max.v, { color: C.max })); r.min.x.forEach(x => g.drop(x, r.min.v, { color: C.min })); });
      g.pt(lo, 0, { color: C.gold, r: 5 }); g.pt(hi, 0, { color: C.gold, r: 5 });
      g.secret(() => {
      r.max.x.forEach(x => g.pt(x, r.max.v, { color: C.max, r: 9, label: '最大', bold: true, dir: 'n' }));
      r.min.x.forEach(x => g.pt(x, r.min.v, { color: C.min, r: 9, label: '最小', bold: true, dir: s.up ? 's' : 'n' }));
      });
      g.text(p, 10.6, `軸 x=${num(p)}`, { color: C.sub, dir: p > 3.4 ? 'w' : 'e' });
      g.text(mid, 0, '中央', { color: C.gold, dir: 's', size: .85, gap: 24 * g.u });
    } },
    { ratio: .6, when: s => s.g, title: '横軸は $a$：<b style="color:#d9480f">最大値</b>と<b style="color:#0b7a75">最小値</b>',
      view: s => ({ x: s.mode === 'right' ? [-.6, 5.4] : [-1.4, 3.4], y: [-1.3, 11.2] }), draw(g, s) {
      const [l, h] = s.mode === 'right' ? [0.0001, 5] : [-1, 3], v = k => a => M.solve(s.mode, s.up, a)[k].v, a = A(s), r = S(s);
      g.grid({ step: [1, 1] }).axes({ x: 'a', y: '' }).fn(v('max'), { from: l, to: h, color: C.max, w: 4, n: 400 }).fn(v('min'), { from: l, to: h, color: C.min, w: 4, n: 400 });
      g.seg([a, 0], [a, r.max.v], { dash: true, color: C.gray, w: 2 }).pt(a, r.max.v, { color: C.max, r: 8, label: num(r.max.v), bold: true }).pt(a, r.min.v, { color: C.min, r: 8, label: num(r.min.v), bold: true });
    } }
  ],
  formula: s => { const p = s.mode === 'axis' ? 'a' : '2'; return `$y=${s.up ? '-' : ''}(x-${p})^2+${s.up ? 9 : 1}\\quad(${dom(s)})$`; },
  readout: s => { const r = S(s), at = k => `$${num(r[k].v)}$（$x=${xs(r[k])}$）`; return [
    ['軸と定義域', `軸 $x=${num(r.p)}$、定義域 $${num(r.lo)}\\leqq x\\leqq ${num(r.hi)}$（中央 $${num(r.mid)}$）`, C.gold], ['最大値', at('max'), C.max], ['最小値', at('min'), C.min]]; },
  cases: s => {
    const r = S(s), N = { axis: ['a<0', '0\\leqq a\\leqq 2', 'a>2'], right: [null, 'a\\geqq 2', '0<a<2'], slide: ['a>2', '0\\leqq a\\leqq 2', 'a<0'] }[s.mode], F = { axis: ['a<1', 'a=1', 'a>1'], right: ['a>4', 'a=4', '0<a<4'], slide: ['a>1', 'a=1', 'a<1'] }[s.mode];
    const e = { axis: ['0', '2'], right: ['0', 'a'], slide: ['a', 'a+2'] }[s.mode], p = s.mode === 'axis' ? 'a' : '2';
    const near = [`左端 $x=${e[0]}$`, `頂点 $x=${p}$`, `右端 $x=${e[1]}$`], far = [`右端 $x=${e[1]}$`, `両端 $x=${e[0]},\\ ${e[1]}$`, `左端 $x=${e[0]}$`];
    const mk = (W, T, c) => { const l = W.map((w, i) => w && { when: `$${w}$`, then: T[i], on: c === i }).filter(Boolean); return s.mode === 'axis' ? l : l.reverse(); };
    const a = { title: `${s.up ? '最大' : '最小'}をとる所（軸が定義域の中か外か）`, items: mk(N, near, r.near.c) }, b = { title: `${s.up ? '最小' : '最大'}をとる所（軸が中央の左か右か）`, items: mk(F, far, r.far.c) };
    return { groups: s.up ? [b, a] : [a, b] };
  },
  questions: [
    { q: '「グラフの軸」を動かします。$a$ を $-1$ から $3$ まで大きくするとき、<b>最小</b>をとる点の動き方は何回変わるだろう。「結果をかくす」を押し、動かす前に予想しよう。', set: { mode: 'axis', a: -1 },
      a: '2回。軸が定義域の左にある間は左端 $x=0$ のまま動かず、軸が定義域に入ると頂点と一緒に動き、右へ出ると右端 $x=2$ で止まる。変わり目は軸が定義域の<b>端</b>を通る $a=0$ と $a=2$。', show: { mode: 'axis', a: 0 } },
    { q: '<b>最大</b>をとる点は、$a$ がいくつのときに、どこからどこへ移るだろう。結果をかくしたまま、図だけで見つけよう。そのとき図はどんな形になっているか、言葉で説明しよう。', set: { mode: 'axis', a: .5 },
      a: '$a=1$ のとき右端から左端へ<b>とび移る</b>。軸が定義域の中央にあり、図が左右対称になって両端の高さが等しい。放物線は軸から遠いほど高いので、中央より軸が左なら右端、右なら左端が最大になる。', show: { mode: 'axis', a: 1 } },
    { q: '「定義域の右端」を動かすとき、$a$ が大きくなっても最小値がずっと変わらない範囲がある。それはなぜだろう。', set: { mode: 'right', b: 1.2 },
      a: '$a\\geqq 2$ では定義域が頂点 $x=2$ を含み続けるから。定義域が広がっても、いちばん低い点は頂点のまま。', show: { mode: 'right', b: 3 } },
    { q: 'グラフを「上に凸」に変えると、場合分けの境目の値は変わるだろうか。変わらないものと、入れかわるものを挙げよう。', set: { mode: 'axis', a: .5, up: true },
      a: '境目（端を通る $a=0,2$ と中央を通る $a=1$）は変わらない。入れかわるのは役割で、頂点に近いほうが最大、遠いほうが最小になる。', show: { mode: 'axis', a: 1, up: true } }
  ],
  explain: `<h3>見るものは「軸と定義域の位置」だけ</h3><p>下に凸の放物線は、軸に近いほど低く、軸から遠いほど高い。だから、式を計算する前に次の2つを見れば場所が決まる。</p>
<ul><li><b>最小</b>：軸に<b>いちばん近い点</b>。軸が定義域の中なら頂点、外なら近いほうの端。境目は軸が定義域の<b>両端</b>に来るとき。</li><li><b>最大</b>：軸から<b>いちばん遠い端</b>。境目は軸が定義域の<b>中央</b>に来るとき。</li></ul>
<h3>$y=(x-a)^2+1\\ (0\\leqq x\\leqq 2)$ をまとめると</h3>
<table><tr><th>最小値</th><th>最大値</th></tr><tr><td>$a<0$：$a^2+1$（$x=0$）</td><td rowspan="1">$a<1$：$a^2-4a+5$（$x=2$）</td></tr><tr><td>$0\\leqq a\\leqq 2$：$1$（$x=a$）</td><td>$a=1$：$2$（$x=0,\\ 2$）</td></tr><tr><td>$a>2$：$a^2-4a+5$（$x=2$）</td><td>$a>1$：$a^2+1$（$x=0$）</td></tr></table>
<h3>つまずきやすい所</h3><ul><li>最大と最小を同時に分けようとすると混乱する。<b>別々に</b>場合分けする。</li><li>境目の値では、となりの場合の式に代入しても同じ値になる。答えの検算に使える。</li><li>定義域が動く問題も「軸と定義域の位置関係」に直せば同じ考え方で解ける。</li></ul>`,
  exercises: [
    { level: '基本', q: '$y=(x-a)^2+3\\ (0\\leqq x\\leqq 4)$ の最小値を、$a$ の値で場合分けして求めよ。', hint: '軸 $x=a$ が定義域の左・中・右のどこにあるか。',
      a: '$a<0$ のとき $a^2+3$（$x=0$）<br>$0\\leqq a\\leqq 4$ のとき $3$（$x=a$）<br>$a>4$ のとき $(4-a)^2+3=a^2-8a+19$（$x=4$）' },
    { level: '基本', q: '同じ関数 $y=(x-a)^2+3\\ (0\\leqq x\\leqq 4)$ の最大値を、$a$ の値で場合分けして求めよ。', hint: '定義域の中央は $x=2$。',
      a: '$a<2$ のとき $a^2-8a+19$（$x=4$）<br>$a=2$ のとき $7$（$x=0,\\ 4$）<br>$a>2$ のとき $a^2+3$（$x=0$）' },
    { level: '標準', q: '$a>0$ とする。$y=x^2-6x+10\\ (0\\leqq x\\leqq a)$ の最大値と最小値を求めよ。', hint: '$y=(x-3)^2+1$。最大の境目は、$x=0$ と高さが等しい点。',
      a: '最小値：$0<a<3$ のとき $a^2-6a+10$（$x=a$）、$a\\geqq 3$ のとき $1$（$x=3$）<br>最大値：$0<a<6$ のとき $10$（$x=0$）、$a=6$ のとき $10$（$x=0,\\ 6$）、$a>6$ のとき $a^2-6a+10$（$x=a$）' },
    { level: '標準', q: '$y=x^2-2ax+2\\ (0\\leqq x\\leqq 2)$ の最小値を $m(a)$ とする。$m(a)$ を求め、$m(a)=1$ となる $a$ の値を求めよ。', hint: '$y=(x-a)^2-a^2+2$。求めた $a$ が場合の条件に合うかを確かめる。',
      a: '$a<0$ のとき $m(a)=2$、$0\\leqq a\\leqq 2$ のとき $m(a)=2-a^2$、$a>2$ のとき $m(a)=6-4a$。<br>$2-a^2=1$ から $a=\\pm1$ で、$0\\leqq a\\leqq 2$ に合うのは $a=1$。$6-4a=1$ の解 $a=\\dfrac54$ は $a>2$ に合わない。$a<0$ では $m(a)=2$ なので $1$ にならない。よって $a=1$。' },
    { level: '発展', q: '$y=-x^2+4x+1\\ (a\\leqq x\\leqq a+1)$ の最大値を求めよ。', hint: '上に凸で軸は $x=2$。',
      a: '$y=-(x-2)^2+5$。<br>$a<1$ のとき $-a^2+2a+4$（$x=a+1$）<br>$1\\leqq a\\leqq 2$ のとき $5$（$x=2$）<br>$a>2$ のとき $-a^2+4a+1$（$x=a$）' }
  ]
});
})();
