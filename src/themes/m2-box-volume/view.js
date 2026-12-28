(() => {
const { C, num, prog } = MA, M = MA.math['m2-box-volume'];
const X = s => s.k === 'sq' ? s.x : s.y, S = s => M.at(s.k, X(s)), N1 = s => Math.ceil((s.st || 0) - 1e-6);
const p3 = MA.cam(-70 * Math.PI / 180, 32 * Math.PI / 180), P2 = v => p3(v).slice(0, 2);
/** 図1の置き方：横長の枠では横に、縦長の枠では縦に並べる。o は箱の底面の中心 */
const ext = (A, B) => { const [u] = P2([A / 2, B / 2, 0]), [, v] = P2([A / 2, -B / 2, 0]); return { u, v: -v, top: Math.max(-v, P2([(A - B) / 2, 0, B / 2])[1]) }; };
const place = (s, w, h) => {
  const { A, B } = M.P[s.k], e = ext(A, B), m = B / 12;
  if (w / h > 1.25) { const R = A + 3 * m + 2 * e.u; return { o: [A + 2.6 * m + e.u, B / 2 - (e.top - e.v) / 2 - .4 * m], x: [-2.6 * m, R + 1.8 * m], y: [-1.9 * m, B + 1.9 * m] }; }
  const y = -3.4 * m - e.top, c = A / 2; return { o: [c, y], x: [c - Math.max(e.u, A / 2 + m) - 1.4 * m, c + Math.max(e.u, A / 2 + m) + 1.4 * m], y: [y - e.v - 1.6 * m, B + 1.8 * m] };
};
const drawBox = (g, s) => {
  const r = S(s), { A, B, p, q } = r, x = X(s), n = N1(s), { o } = place(s, g.w, g.h);
  // 展開図
  g.rect(0, 0, A, B, { color: 'none', fill: '#fff', fop: 1 });
  if (x > 0) {
    const flap = { color: 'none', fill: C.min, fop: .2 };
    g.rect(x, 0, p, x, flap).rect(x, B - x, p, x, flap).rect(0, x, x, q, flap).rect(A - x, x, x, q, flap);
    for (const [a, b] of [[0, 0], [A - x, 0], [0, B - x], [A - x, B - x]]) {
      g.rect(a, b, x, x, { color: 'none', fill: C.gray, fop: .14 });
      const d = B / 20; for (let c = d; c < 2 * x - 1e-9; c += d) { const l = Math.max(0, c - x), h = Math.min(x, c); g.seg([a + l, b + c - l], [a + h, b + c - h], { color: C.gray, w: 1.1 }); }
      g.rect(a, b, x, x, { color: C.gray, w: 1.6 });
    }
  }
  if (!r.end) g.rect(x, x, p, q, { color: C.main, w: 2.6, dash: true, fill: C.main, fop: .22 });
  else if (x < 1e-9) g.rect(0, 0, A, B, { color: 'none', fill: C.main, fop: .22 });
  g.rect(0, 0, A, B, { color: C.ink, w: 2.2 });
  if (x > 0) g.seg([0, B], [x, B], { color: C.accent, w: 4 }).side([0, B], [x, B], 'x', { from: [x / 2, 0], color: C.accent, bold: true, size: 1.1 });
  if (n >= 1 && !r.end) { g.seg([x, B], [A - x, B], { color: C.main, w: 4, op: prog(s.st, 1, 0, .4) }).seg([A - x, B], [A, B], { color: C.accent, w: 4, op: prog(s.st, 1, 0, .4) }); const from = [A / 2, 0]; if (x * g.kx > 4) g.side([A - x, B], [A, B], 'x', { from, color: C.accent, bold: true, size: 1.1 }); if (p * g.kx > g.fs * 2.8) g.side([x, B], [A - x, B], `${A}-2x`, { from, color: C.main, bold: true }); }
  g.side([0, 0], [A, 0], `${A}`, { from: [A / 2, B / 2] }).side([0, 0], [0, B], `${B}`, { from: [A / 2, B / 2] });
  if (q > 3.2 * B / 12) g.text(A / 2, B / 2, '底面', { color: C.main, bold: true, fixed: true });
  // 組み立てた箱（展開図と同じ縮尺）
  const f = (a, b, z) => { const [u, v] = P2([a - p / 2, b - q / 2, z]); return [o[0] + u, o[1] + v]; };
  if (r.end) {
    if (x < 1e-9) g.poly([f(0, 0, 0), f(p, 0, 0), f(p, q, 0), f(0, q, 0)], { color: C.main, w: 2.2, fill: C.main, fop: .22 });
    else g.poly([f(0, 0, 0), f(p, 0, 0), f(p, 0, x), f(0, 0, x)], { color: C.min, w: 2.6, fill: C.min, fop: .25 });
    if (x < 1e-9) g.text(...o, '高さが 0', { bold: true, fixed: true }); else g.text(o[0], Math.min(f(p, 0, 0)[1], o[1]), '底面の幅が 0', { bold: true, dir: 's', gap: 8 });
    return;
  }
  // 段階1：側面を折り上げる
  const u = n === 1 ? prog(s.st, 1, .4, 1) : 1, e = { color: C.min, w: 2.4 }, W = M.flaps(s.k, x, u * Math.PI / 2), face = (i, fop, fill) => g.poly(W[i].map(z => f(...z)), { ...e, fill, fop });
  g.poly([f(0, 0, 0), f(p, 0, 0), f(p, q, 0), f(0, q, 0)], { color: C.main, w: 2, fill: '#c3d0f7', fop: 1 });
  face(0, .75, '#cfe6e3'); face(1, .75, '#dceeec'); face(2, .62, '#8fc9c3'); face(3, .62, '#74b8b1');
  if (n === 0 || u < 1) return;
  const mid = f(p / 2, q / 2, x / 2), L = (a, b, t, color) => g.side(f(...a), f(...b), t, { from: mid, color, bold: true });
  g.seg(f(p, q, 0), f(p, q, x), { color: C.accent, w: 4.5 });
  L([p, q, 0], [p, q, x], 'x', C.accent); L([0, 0, 0], [p, 0, 0], `${A}-2x`, C.main); if ((f(p, q / 2, 0)[0] - f(p / 2, 0, 0)[0]) * g.kx > g.fs * 3.3) L([p, 0, 0], [p, q, 0], `${B}-2x`, C.main); // 底面が小さくなったら1つだけ
};
const GV = { sq: { x: [-.55, 6.7], y: [-19, 152] }, re: { x: [-.68, 8.4], y: [-72, 575] } };
const nice = v => num(v, 3);
const TX = { sq: { e: '6', V: 'x(12-2x)^2', P: '4x^3-48x^2+144x', D: '12(x-2)(x-6)', m: 2 }, re: { e: '7.5', V: 'x(15-2x)(24-2x)', P: '4x^3-78x^2+360x', D: '12(x-3)(x-10)', m: 3 } };
const STEPS = s => { const t = TX[s.k], sq = s.k === 'sq'; return [
  '切り取る正方形が小さいと浅い箱、大きいと底面の小さい箱。容積がいちばん大きいのは、どのあたりか。',
  sq ? '厚紙の1辺 $12$ から、両端の $x$ を2つ引いて、底面の1辺は $12-2x$。折り上げた高さは $x$' : '縦 $15$、横 $24$ から、両端の $x$ を2つずつ引いて、底面は $15-2x$ と $24-2x$。高さは $x$',
  `$V=$（底面積）×（高さ）$=${t.V}$。どの長さも正だから $0<x<${t.e}$`,
  `展開すると $V=${t.P}$。微分すると $V'=${t.D}$。これがグラフの接線の傾き。`,
  `$0<x<${t.e}$ では、$x=${t.m}$ の前で $V'>0$（増加）、後で $V'<0$（減少）。だから $x=${t.m}$ で最大。`]; };
MA.define({
  id: 'm2-box-volume', subject: '2', unit: '微分法と積分法',
  title: '箱の容積の最大',
  lead: '厚紙の四隅を切り取って折り上げると、底面の1辺は $12-2x$、高さは $x$。容積の増減を微分で調べて、最大値を求める。',
  problem: s => `${s.k === 'sq' ? '1辺 $12$ cm の正方形' : '$15$ cm×$24$ cm の長方形'}の厚紙の四隅から1辺 $x$ cm の正方形を切り取り、ふたのない箱を作る。容積 $V$ の最大値を求めよ。`,
  vary: s => `$x$（切り取る正方形の1辺）を $0$ から $${s.k === 'sq' ? 6 : 7.5}$ まで`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '厚紙', init: 'sq', options: [['sq', '正方形'], ['re', '長方形']], onset: () => ({ st: 0 }) },
    { key: 'x', label: '$x$', name: 'x', min: 0, max: 6, step: .1, init: 1, marks: [0, 1, 2, 3, 4, 5, 6], when: s => s.k === 'sq' },
    { key: 'y', label: '$x$', name: 'x', min: 0, max: 7.5, step: .1, init: 1, marks: [0, 1, 2, 3, 4, 5, 6, 7], when: s => s.k === 're' },
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS }
  ],
  layout: 'row',
  plots: [
    { ratio: .5, title: '厚紙（<b>斜線</b>を切り取る）と、できる箱', view: (s, w, h) => { const q = place(s, w, h); return { x: q.x, y: q.y, equal: true, pad: [4, 4, 4, 4] }; }, draw: drawBox },
    { ratio: .5, when: s => N1(s) >= 2, title: '横軸は $x$、縦軸は容積 $V$', view: s => GV[s.k], draw(g, s) {
      const r = S(s), x = X(s), f = v => M.at(s.k, v).V, e = r.B / 2, n = N1(s), top = M.roots(s.k)[0], p3 = prog(s.st, 3), p4 = prog(s.st, 4);
      g.axes({ x: 'x', y: 'V', xticks: false, yticks: false });
      g.seg([0, 0], [e, 0], { color: C.gold, w: 5 });
      if (n >= 3) g.fn(f, { from: 0, to: e * p3, color: '#93a4c3', w: 2.6 });
      if (n < 4 && x > 0) g.fn(f, { from: 0, to: x, w: 5 });
      if (n === 4) { g.fn(f, { from: 0, to: Math.min(top, e * p4), color: C.max, w: 5 }); if (e * p4 > top) g.fn(f, { from: top, to: e * p4, color: C.min, w: 5 }); } // 増える所・減る所
      if (n >= 3 && !r.end && (n > 3 || p3 > .8)) {
        const L = r.B / 10, k = Math.min(L, .16 * (g.y1 - g.y0) / Math.max(1e-9, Math.abs(r.d))), l = Math.max(k, .35 * L);
        g.seg([x - l, r.V - l * r.d], [x + l, r.V + l * r.d], { color: C.accent, w: 3.6 });
      }
      g.seg([x, 0], [x, r.V], { dash: true, color: C.gray, w: 2 });
      g.pt(0, 0, { open: true, color: C.gold, r: 6 }).pt(e, 0, { open: true, color: C.gold, r: 6, label: s.k === 'sq' ? '6' : '7.5', dir: 's', keep: true });
      if (r.end) g.pt(x, 0, { color: C.gray, r: 5 });
      else { g.pt(x, r.V, { color: C.accent, r: 9 }); }
      if (p4 === 1) { g.seg([top, 0], [top, f(top)], { dash: true, color: C.gray, w: 2 }).pt(top, f(top), { color: C.max, r: x === top ? 9 : 7 }); g.text(top, f(top), '最大', { fixed: true, anchor: 'm', dy: -g.fs * 1.25, color: C.max, bold: true }).text(top, 0, `${top}`, { fixed: true, anchor: 'm', dy: g.fs * .9, color: C.max, bold: true }); const at = (z, t, a, color) => g.text(z, f(z), t, { fixed: true, anchor: a, dx: (a === 'r' ? -1 : 1) * g.fs * .7, color, bold: true, size: .95 }); at(e * .7, "V'<0", 'l', C.min); const lf = x > top * .55 && x < top * 1.05; g.text(lf ? x : Math.max(top * .5, x), f(top) * .3, "V'>0", { fixed: true, anchor: lf ? 'r' : 'l', dx: (lf ? -1 : 1) * g.fs * .4, color: C.max, bold: true, size: .95 }); }
    } }
  ],
  readout: s => { const r = S(s), n = N1(s); return n < 2 ? [] : [
    ['容積 $V$', r.end ? '箱にならない' : `$${nice(r.V)}$ cm³${r.c === 1 && n > 3 ? '（最大）' : ''}`, C.main],
    ...(n < 3 ? [] : [[`$V'$（接線の傾き）`, r.end ? '定義域の外' : `$${nice(r.d)}$`, C.accent]])]; },
  cases: s => { if (N1(s) < 4) return { groups: [] }; const c = S(s).c; return [
    { when: `$V'>0$`, then: '$V$ は増加', on: c === 0 }, { when: `$V'=0$`, then: '増加から減少に変わる', on: c === 1 },
    { when: `$V'<0$`, then: '$V$ は減少', on: c === 2 }, { when: '両端', then: '箱にならない（定義域の外）', on: c === 3 }]; },
  points: [
    '正方形：$V=x(12-2x)^2\\ ({0<x<6})$。長さが正であることから定義域を決める。',
    `$V'=12(x-2)(x-6)$。$x=2$ の前後で正から負に変わり、最大値 $128$ cm³。`,
    `長方形：$V=x(15-2x)(24-2x)$、$V'=12(x-3)(x-10)$。$x=3$ で最大値 $486$ cm³。`,
    `$V'=0$ の解は、定義域に入るか、前後で符号が変わるかを確かめる。`
  ],
  exercises: [
    { level: '基本', q: '1辺 $18$ cm の正方形の厚紙の四隅から、1辺 $x$ cm の正方形を切り取り、ふたのない箱を作る。容積が最大になる $x$ の値と、そのときの容積を求めよ。', hint: '定義域は $0<x<9$。',
      a: `<p>$V=x(18-2x)^2=4x^3-72x^2+324x$</p><p>$V'=12x^2-144x+324=12(x-3)(x-9)$</p><p>$0<x<9$ で $V'$ は $x=3$ の前後で正から負に変わる。$x=3$ のとき最大で、$V=3\\times12^2=432$（cm³）</p>` },
    { level: '基本', q: '関数 $y=x^3-6x^2+9x+1\\ (0\\leqq x\\leqq5)$ の最大値と最小値を求めよ。', hint: '極値だけでなく、両端の値とも比べる。',
      a: `<p>$y'=3x^2-12x+9=3(x-1)(x-3)$</p><p>$x=0$ で $1$、$x=1$ で極大値 $5$、$x=3$ で極小値 $1$、$x=5$ で $21$。</p><p>$x=5$ のとき最大値 $21$、$x=0,\\ 3$ のとき最小値 $1$。極大値が最大値になるとは限らない。</p>` },
    { level: '標準', q: '縦 $10$ cm、横 $16$ cm の長方形の厚紙の四隅から、1辺 $x$ cm の正方形を切り取り、ふたのない箱を作る。容積の最大値を求めよ。', hint: '短い辺から $0<x<5$。$V\'=0$ の解のうち、この範囲に入るものを選ぶ。',
      a: `<p>$V=x(10-2x)(16-2x)=4x^3-52x^2+160x$</p><p>$V'=12x^2-104x+160=4(x-2)(3x-20)$</p><p>$0<x<5$ に入る解は $x=2$ だけで、その前後で $V'$ は正から負に変わる。最大値は $V=2\\times6\\times12=144$（cm³）</p>` },
    { level: '標準', q: '底面の半径 $6$、高さ $9$ の直円錐に、底面をそろえて円柱を内接させる。円柱の体積の最大値と、そのときの円柱の半径と高さを求めよ。', hint: '円柱の半径を $r$、高さを $h$ として、断面の相似から $h$ を $r$ で表す。',
      a: `<p>円柱の上にできる小さい円錐と、もとの円錐は相似だから $\\dfrac{9-h}{9}=\\dfrac r6$</p><p>よって $h=9-\\dfrac32r\\ (0<r<6)$</p><p>$V=\\pi r^2h=\\pi\\Bigl(9r^2-\\dfrac32r^3\\Bigr)$</p><p>$V'=\\pi\\Bigl(18r-\\dfrac92r^2\\Bigr)=\\dfrac92\\pi r(4-r)$</p><p>$r=4$ の前後で $V'$ は正から負に変わる。$r=4,\\ h=3$ のとき最大値 $48\\pi$。</p>` },
    { level: '発展', q: '底面が正方形で、ふたのない直方体の箱を作る。底面と4つの側面の面積の和を $108$ cm² とするとき、容積が最大になる底面の1辺の長さと高さを求めよ。', hint: '底面の1辺を $x$、高さを $h$ とすると $x^2+4xh=108$。',
      a: `<p>$h=\\dfrac{108-x^2}{4x}$ で、$h>0$ から $0<x<6\\sqrt3$。</p><p>$V=x^2h=\\dfrac14(108x-x^3)$</p><p>$V'=\\dfrac34(36-x^2)=\\dfrac34(6+x)(6-x)$</p><p>$x=6$ の前後で $V'$ は正から負に変わるから、底面の1辺 $6$ cm、高さ $3$ cm のとき最大（容積 $108$ cm³）。</p>` }
  ],
  thumb: { x: 2, st: 4 }
});
})();
