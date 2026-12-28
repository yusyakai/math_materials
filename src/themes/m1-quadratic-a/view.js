(() => {
const { C, num } = MA, M = MA.math['m1-quadratic-a'];
const A = s => ({ axis: s.a, right: s.b, slide: s.c })[s.mode];
const S = s => M.solve(s.mode, s.up, A(s));
const dom = s => ({ axis: '0\\leqq x\\leqq 2', right: '0\\leqq x\\leqq a', slide: 'a\\leqq x\\leqq a+2' })[s.mode];
const xs = r => r.x.map(v => num(v)).join(',\\ ');
MA.define({
  id: 'm1-quadratic-a', subject: '1', unit: '二次関数',
  title: '二次関数の最大・最小（文字 a を含む）',
  lead: '$a$ を動かして、最大・最小をとる場所が<b>いつ入れかわるか</b>を見つけよう。',
  problem: s => `${s.mode === 'right' ? '$a>0$ とする。' : '$a$ は定数とする。'}関数 $y=${s.up ? '-' : ''}(x-${s.mode === 'axis' ? 'a' : 2})^2+${s.up ? 9 : 2}\\ ({${dom(s)}})$ の最大値と最小値を求めよ。`,
  vary: s => ({ axis: '$a$（グラフの軸 $x=a$ の位置）を $-1$ から $3$ まで', right: '$a$（定義域の右端）を $0.2$ から $5$ まで', slide: '$a$（定義域の左端。幅は $2$ のまま）を $-1$ から $3$ まで' })[s.mode],
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '文字 $a$ の場所', init: 'axis', options: [['axis', '軸'], ['right', '定義域の右端'], ['slide', '定義域の両端']] },
    { key: 'a', label: '$a$', name: 'a', min: -1, max: 3, step: 0.1, init: 0.5, marks: [0, 1, 2], when: s => s.mode === 'axis' },
    { key: 'b', label: '$a$', name: 'a', min: 0.2, max: 5, step: 0.1, init: 1.2, marks: [2, 4], when: s => s.mode === 'right' },
    { key: 'c', label: '$a$', name: 'a', min: -1, max: 3, step: 0.1, init: -0.5, marks: [0, 1, 2], when: s => s.mode === 'slide' },
    { key: 'up', type: 'choice', label: 'グラフの向き', init: false, options: [[false, '下に凸'], [true, '上に凸']] },
    { key: 'g', type: 'toggle', label: '最大値・最小値を $a$ のグラフにする', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .84, view: { x: [-2.4, 5.9], y: [-1.5, 12.2] }, draw(g, s) {
      const r = S(s), { f, lo, hi, p, mid } = r, ends = { axis: ['', '2'], right: ['', 'a'], slide: ['a', 'a+2'] }[s.mode];
      g.vband(lo, hi).axes({ xticks: false, yticks: false, origin: !(s.mode === 'slide' && (Math.abs(lo) < .45 || Math.abs(mid) < .45)) });
      g.fn(f, { color: '#93a4c3', w: 2, dash: true });
      g.vline(p, { color: C.sub, dash: true, w: 2 });
      g.fn(f, { from: lo, to: hi, w: 5 });
      g.seg([lo, 0], [hi, 0], { color: C.gold, w: 6 });
      g.secret(() => {
        // 文字は曲線の外側：軸に近い点は「左端・頂点・右端」、遠い点は「左端・右端」で置く向きを決めておく
        const near = s.up ? ['ne', 'ne', 'se'] : ['se', 'se', 'ne'], far = s.up ? ['nw', 'ne'] : ['sw', 'se'];
        const mark = (k, x, dir) => g.drop(x, r[k].v, { color: C[k], y: false }).pt(x, r[k].v, { color: C[k], r: 9, label: k === 'max' ? '最大' : '最小', bold: true, dir, keep: true });
        const N = s.up ? 'max' : 'min', F = s.up ? 'min' : 'max';
        r.far.x.forEach(x => mark(F, x, far[x > mid ? 1 : 0])); mark(N, r.near.x[0], near[r.near.c]);
        if (hi - lo > .8) g.seg([mid, -.3], [mid, .3], { color: C.gold, w: 3 }).text(mid, 0, '中央', { color: C.gold, fixed: true, dy: 1.75 * g.fs, size: .85 });
      });
      g.pt(lo, 0, { color: C.gold, r: 5, label: ends[0], bold: true, dir: 's', keep: true }); g.pt(hi, 0, { color: C.gold, r: 5, label: ends[1], bold: true, dir: 's', keep: true });
      g.text(p, 11, `軸 x=${s.mode === 'axis' ? 'a' : 2}`, { color: C.sub, fixed: true, anchor: p < -.05 ? 'r' : 'l', dx: (p < -.05 ? -.4 : .4) * g.fs });
    } },
    { ratio: .6, when: s => s.g, title: '横軸は $a$：<b style="color:#d9480f">最大値</b>と<b style="color:#0b7a75">最小値</b>',
      view: s => ({ x: s.mode === 'right' ? [-.6, 5.4] : [-1.4, 3.4], y: [-1.5, 12.2] }), draw(g, s) {
      const [l, h] = s.mode === 'right' ? [0.0001, 5] : [-1, 3], v = k => a => M.solve(s.mode, s.up, a)[k].v, a = A(s), r = S(s);
      g.axes({ x: 'a', y: '', xticks: (s.mode === 'right' ? [2, 4] : [1, 2]).map(v => [v, String(v)]), yticks: false }).fn(v('max'), { from: l, to: h, color: C.max, w: 4, n: 400 }).fn(v('min'), { from: l, to: h, color: C.min, w: 4, n: 400 });
      g.seg([a, 0], [a, r.max.v], { dash: true, color: C.gray, w: 2 }).pt(a, r.max.v, { color: C.max, r: 8 }).pt(a, r.min.v, { color: C.min, r: 8 });
    } }
  ],
  // 両端と頂点の高さくらべ：軸からの距離が等しいときに、両端の y の値がそろう
  table: (s, on) => {
    const P = M.places(s.mode, s.up, A(s)), r = S(s), [l, h] = { axis: ['0', '2'], right: ['0', 'a'], slide: ['a', 'a+2'] }[s.mode], p = s.mode === 'axis' ? 'a' : '2', key = ['l', 'v', 'r'];
    const done = P.every((q, i) => !q.inside || on(key[i])), at = k => `$${num(r[k].v)}$（$x=${xs(r[k])}$）`;
    return { head: ['', '軸からの距離', ''],
      rows: P.map((q, i) => [[`左端 $x=${l}$`, `頂点 $x=${p}$`, `右端 $x=${h}$`][i], q.inside ? `$${num(q.d)}$` : '定義域の外', q.inside ? { calc: key[i], label: '$y$ の値', value: `$${num(q.v)}$` } : '―']),
      note: done ? `<b style="color:${C.max}">最大値</b> ${at('max')}、<b style="color:${C.min}">最小値</b> ${at('min')}` : '' };
  },
  cases: s => {
    const r = S(s), N = { axis: ['a<0', '0\\leqq a\\leqq 2', 'a>2'], right: [null, 'a\\geqq 2', '0<a<2'], slide: ['a>2', '0\\leqq a\\leqq 2', 'a<0'] }[s.mode], F = { axis: ['a<1', 'a=1', 'a>1'], right: ['a>4', 'a=4', '0<a<4'], slide: ['a>1', 'a=1', 'a<1'] }[s.mode];
    const e = { axis: ['0', '2'], right: ['0', 'a'], slide: ['a', 'a+2'] }[s.mode], p = s.mode === 'axis' ? 'a' : '2';
    const near = [`左端 $x=${e[0]}$`, `頂点 $x=${p}$`, `右端 $x=${e[1]}$`], far = [`右端 $x=${e[1]}$`, `両端 $x=${e[0]},\\ ${e[1]}$`, `左端 $x=${e[0]}$`];
    const mk = (W, T, c) => { const l = W.map((w, i) => w && { when: `$${w}$`, then: T[i], on: c === i }).filter(Boolean); return s.mode === 'axis' ? l : l.reverse(); };
    const a = { title: `${s.up ? '最大' : '最小'}をとる所（軸が定義域の中か外か）`, items: mk(N, near, r.near.c) }, b = { title: `${s.up ? '最小' : '最大'}をとる所（軸が中央の左か右か）`, items: mk(F, far, r.far.c) };
    return { groups: s.up ? [b, a] : [a, b] };
  },
  points: [
    '軸と定義域の<b>位置関係</b>で場合分けする。最大と最小は<b>別々に</b>分ける。',
    '下に凸の最小：軸に<b>いちばん近い点</b>。境目は軸が定義域の<b>両端</b>に来るとき。',
    '下に凸の最大：軸から<b>いちばん遠い端</b>。境目は軸が定義域の<b>中央</b>に来るとき。',
    '上に凸では、最大と最小の役割が入れかわる。'
  ],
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
