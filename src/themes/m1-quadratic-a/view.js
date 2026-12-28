(() => {
const { C, num, prog } = MA, M = MA.math['m1-quadratic-a'];
const A = s => ({ axis: s.a, right: s.b, slide: s.c })[s.mode];
const S = s => M.solve(s.mode, s.up, A(s));
const dom = s => ({ axis: '0\\leqq x\\leqq 2', right: '0\\leqq x\\leqq a', slide: 'a\\leqq x\\leqq a+2' })[s.mode];
const ENDS = { axis: ['0', '2'], right: ['0', 'a'], slide: ['a', 'a+2'] };
const xs = r => r.x.map(v => num(v)).join(',\\ ');
/** 段階の説明。軸の位置（定義域の左・中・右）で理由が変わる */
const STEPS = s => {
  const r = S(s), { p, lo, hi } = r, [n, f] = s.up ? ['最大', '最小'] : ['最小', '最大'], e = ENDS[s.mode], far = s.up ? '低' : '高', E = M.EDGE[s.mode];
  const side = p < lo + 1e-9 ? '右' : p > hi - 1e-9 ? '左' : '', nx = [`左端 $x=${e[0]}$`, `頂点`, `右端 $x=${e[1]}$`][r.near.c];
  return ['定義域（黄色）の中で、いちばん高い点と、いちばん低い点はどこか。',
    `放物線は軸で左右対称。軸から同じだけ離れた2点は高さが同じで、離れるほど${far}くなる。`,
    r.near.c === 1 ? `軸が定義域の中にある。軸から離れるほど${far}くなるので、${n}は${nx}。` : `軸は定義域の外。軸にいちばん近い${nx} で${n}。`,
    s.mode === 'right' ? `${n}の場所が変わる境目は、軸が定義域の右端に来るとき。$a=2$` : `${n}の場所が変わる境目は、軸が定義域の端に来るとき。$a=${E.near.join(',\\ ')}$`,
    side ? `両端はどちらも軸の${side}側。軸からの長さをそのままくらべられる。` : '左端までの長さを、軸の反対側へ移す。左端と同じ高さの点に来るので、右端とくらべられる。',
    r.far.c === 1 ? `両端は、軸からの長さも高さも等しい。両端で${f}。` : `軸から遠いのは${r.far.c ? '左' : '右'}端。遠いほうが${far}いので、${f}は${r.far.c ? '左' : '右'}端 $x=${e[r.far.c ? 0 : 1]}$。`,
    `${f}の場所が変わる境目は、両端までの長さが等しいとき。軸が定義域の中央に来る $a=${E.far}$`];
};
MA.define({
  id: 'm1-quadratic-a', subject: '1', unit: '二次関数',
  title: '二次関数の最大・最小（文字 a を含む）',
  lead: '$a$ を動かして、最大・最小をとる場所が<b>いつ入れかわるか</b>を見つけよう。',
  problem: s => `${s.mode === 'right' ? '$a>0$ とする。' : '$a$ は定数とする。'}関数 $y=${s.up ? '-' : ''}(x-${s.mode === 'axis' ? 'a' : 2})^2+${s.up ? 9 : 2}\\ ({${dom(s)}})$ の最大値と最小値を求めよ。`,
  vary: s => ({ axis: '$a$（グラフの軸 $x=a$ の位置）を $-1$ から $3$ まで', right: '$a$（定義域の右端）を $0.2$ から $5$ まで', slide: '$a$（定義域の左端。幅は $2$ のまま）を $-1$ から $3$ まで' })[s.mode],
  params: [
    { key: 'st', type: 'step', init: 0, ms: 1500, steps: STEPS },
    { key: 'mode', type: 'choice', pick: true, label: '文字 $a$ の場所', init: 'axis', options: [['axis', '軸'], ['right', '定義域の右端'], ['slide', '定義域の両端']] },
    { key: 'a', label: '$a$', name: 'a', min: -1, max: 3, step: 0.1, init: 0.6, marks: [0, 1, 2], when: s => s.mode === 'axis' },
    { key: 'b', label: '$a$', name: 'a', min: 0.2, max: 5, step: 0.1, init: 1.2, marks: [2, 4], when: s => s.mode === 'right' },
    { key: 'c', label: '$a$', name: 'a', min: -1, max: 3, step: 0.1, init: -0.5, marks: [0, 1, 2], when: s => s.mode === 'slide' },
    { key: 'up', type: 'choice', label: 'グラフの向き', init: false, options: [[false, '下に凸'], [true, '上に凸']] },
    { key: 'g', type: 'toggle', label: '最大値・最小値を $a$ のグラフにする', init: false, when: s => s.st >= 6 }
  ],
  layout: 'row',
  plots: [
    { ratio: .84, view: s => ({ x: s.mode === 'axis' ? [-2.1, 4.6] : [-2.4, 5.9], y: [-1.5, 12.2] }), draw(g, s) {
      const r = S(s), { f, lo, hi, p, mid } = r, st = s.st, P = (i, a, b) => prog(st, i, a, b), n = Math.ceil(st - 1e-6), F = g.fs, ends = [s.mode === 'slide' ? 'a' : '', ENDS[s.mode][1]], E = M.EDGE[s.mode];
      const cn = s.up ? C.max : C.min, cf = s.up ? C.min : C.max, dn = s.up ? 1 : -1, ghost = n === 3 ? E.near : n === 6 ? [E.far] : [], cg = n === 3 ? cn : cf, eq = { fixed: true, bold: true, color: cg };
      g.vband(lo, hi).axes({ xticks: false, yticks: false, origin: !(s.mode === 'slide' && (Math.abs(lo) < .45 || (n > 5 && Math.abs(mid) < .45))) });
      g.fn(f, { color: '#93a4c3', w: 2, dash: true }).vline(p, { color: C.sub, dash: true, w: 2 });
      // 境目の図：軸が動くときは境目の放物線、定義域が動くときは境目の定義域を、枠で重ねる
      ghost.forEach((a, i) => {
        const q = M.setup(s.mode, s.up, a), u = P(n), o = { color: cg, w: 2.6, dash: true, op: u };
        if (s.mode === 'axis') { g.fn(q.f, { ...o, from: a - 1.75, to: a + 1.75 }).seg([a, q.f(a)], [a, 0], o); }
        else g.rect(q.lo, 0, q.hi - q.lo, 10.4, { ...o, fill: cg, fop: .05 * u });
        if (u < .6) return;
        if (n === 6) { g.seg([q.lo, q.f(q.lo)], [q.hi, q.f(q.hi)], { color: cg, w: 3 }).pt(q.lo, q.f(q.lo), { color: cg, r: 6, open: true }).pt(q.hi, q.f(q.hi), { color: cg, r: 6, open: true }); } else g.pt(q.p, q.f(q.p), { color: cg, r: 6, open: true });
        if (s.mode !== 'axis') g.text((q.lo + q.hi) / 2, s.up ? .9 : 9.75, `a=${a}`, { ...eq, dx: n > 5 ? 1.7 * F : 0 }); else if (n < 6) g.text(a, 0, `a=${a}`, { ...eq, anchor: i ? 'l' : 'r', dx: (i ? .35 : -.35) * F, dy: -.8 * F });
      });
      g.fn(f, { from: lo, to: hi, w: 5 }).seg([lo, 0], [hi, 0], { color: C.gold, w: 6 });
      // 左右対称：軸から同じだけ離れた2点が、いっしょに高さを変える
      if (n === 1 && st > 0) { const d = 2.2 * P(1), y = f(p + d); g.seg([p, y], [p - d, y], { color: C.accent, w: 4 }).seg([p, y], [p + d, y], { color: C.accent, w: 4 }); [-1, 1].forEach(k => { g.pt(p + k * d, y, { color: C.accent, r: 8 }); if (d > 1.2) g.text(p + k * d / 2, y, '同じ長さ', { fixed: true, color: C.accent, bold: true, size: .85, dy: dn * .8 * F * -1 }); }); }
      // 軸にいちばん近い点から、離れるほど高く（低く）なる
      if (n === 2 && P(2) < 1) [lo, hi].forEach(e => { const x = r.near.x[0] + (e - r.near.x[0]) * P(2); g.pt(x, f(x), { color: C.accent, r: 8 }); });
      // 両端までの長さ。左端の分を、同じ長さ・同じ高さのまま反対側へ移す
      if (n === 4 || n === 5) {
        const q = M.fold(s.mode, A(s), n > 4 ? 1 : P(4, .3, 1)), yl = f(lo), cl = C.accent, cr = C.ink;
        g.seg([lo, yl], [p, yl], { color: cl, w: q.on ? 2.4 : 4.5, dash: q.on }).seg([p, f(hi)], [hi, f(hi)], { color: cr, w: 4.5 });
        if (q.on) { g.seg([q.x0, yl], [q.x1, yl], { color: cl, w: 4.5 }); if (n > 4 || P(4) > .98) g.pt(q.to, yl, { color: cl, r: 7, open: true }); }
        g.pt(lo, yl, { color: cl, r: 7 }).pt(hi, f(hi), { color: cr, r: 7 });
      }
      // 文字は曲線の外側：軸に近い点は「左端・頂点・右端」、遠い点は「左端・右端」で置く向きを決めておく
      const near = s.up ? ['ne', 'ne', 'se'] : ['se', 'se', 'ne'], far = s.up ? ['nw', 'ne'] : ['sw', 'se'];
      const mark = (k, x, dir) => g.drop(x, r[k].v, { color: C[k], y: false }).pt(x, r[k].v, { color: C[k], r: 9, label: k === 'max' ? '最大' : '最小', bold: true, dir, keep: true });
      if (n > 4 && P(5) > .5) r.far.x.forEach(x => mark(s.up ? 'min' : 'max', x, far[x > mid ? 1 : 0]));
      if (n > 1) mark(s.up ? 'max' : 'min', r.near.x[0], near[r.near.c]);
      if (n > 5 && hi - lo > .8) g.seg([mid, -.3], [mid, .3], { color: C.gold, w: 3 }).text(mid, 0, s.mode === 'axis' ? '中央 a=1' : '中央', { color: C.gold, fixed: true, dy: 1.75 * F, size: .85 });
      g.pt(lo, 0, { color: C.gold, r: 5, label: ends[0], bold: true, dir: 's', keep: true }); g.pt(hi, 0, { color: C.gold, r: 5, label: ends[1], bold: true, dir: 's', keep: true });
      g.text(p, s.up && s.mode !== 'axis' ? 11.6 : 11, `軸 x=${s.mode === 'axis' ? 'a' : 2}`, { color: C.sub, fixed: true, anchor: p < -.05 ? 'r' : 'l', dx: (p < -.05 ? -.4 : .4) * F });
    } },
    { ratio: .6, when: s => s.g && s.st >= 6, title: '横軸は $a$：<b style="color:#d9480f">最大値</b>と<b style="color:#0b7a75">最小値</b>',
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
    // 段階で理由を見たものから順に出す
    return { groups: [s.st > 2 && a, s.st > 5 && b].filter(Boolean) };
  },
  points: [
    '軸と定義域の<b>位置関係</b>で場合分けする。最大と最小は<b>別々に</b>分ける。',
    '下に凸の最小：軸に<b>いちばん近い点</b>。境目は軸が定義域の<b>両端</b>に来るとき。',
    '下に凸の最大：軸から<b>いちばん遠い端</b>。境目は軸が定義域の<b>中央</b>に来るとき。',
    '上に凸では、最大と最小の役割が入れかわる。'
  ],
  thumb: { st: 5 },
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
