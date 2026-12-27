(() => {
const { C, num } = MA, M = MA.math['m2-box-volume'];
const X = s => s.k === 'sq' ? s.x : s.y, S = s => M.at(s.k, X(s));
const p3 = MA.cam(-70 * Math.PI / 180, 32 * Math.PI / 180), P2 = v => p3(v).slice(0, 2);
/** 図1の置き方：横長の枠では横に、縦長の枠では縦に並べる。o は箱の底面の中心 */
const ext = (A, B) => { const [u] = P2([A / 2, B / 2, 0]), [, v] = P2([A / 2, -B / 2, 0]); return { u, v: -v, top: Math.max(-v, P2([(A - B) / 2, 0, B / 2])[1]) }; };
const place = (s, w, h) => {
  const { A, B } = M.P[s.k], e = ext(A, B), m = B / 12;
  if (w / h > 1.25) { const R = A + 3 * m + 2 * e.u; return { o: [A + 2.6 * m + e.u, B / 2 - (e.top - e.v) / 2 - .4 * m], x: [-2.6 * m, R + 1.8 * m], y: [-1.9 * m, B + 1.9 * m] }; }
  const y = -3.4 * m - e.top, c = A / 2; return { o: [c, y], x: [c - Math.max(e.u, A / 2 + m) - 1.4 * m, c + Math.max(e.u, A / 2 + m) + 1.4 * m], y: [y - e.v - 1.6 * m, B + 1.8 * m] };
};
const drawBox = (g, s) => {
  const r = S(s), { A, B, p, q } = r, x = X(s), { o } = place(s, g.w, g.h);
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
  if (x > 0) g.text(x / 2, B, 'x', { color: C.accent, bold: true, dir: 'n', size: 1.1 });
  if (!r.end) g.text(A / 2, B, `${A}-2x`, { color: C.main, bold: true, dir: 'n' });
  g.text(A / 2, 0, `${A} cm`, { dir: 's' }); g.text(0, B / 2, `${B}`, { dir: 'w' });
  if (q > 3.2 * B / 12) g.text(A / 2, B / 2, '底面', { color: C.main, bold: true, fixed: true });
  // 組み立てた箱（展開図と同じ縮尺）
  const f = (a, b, z) => { const [u, v] = P2([a - p / 2, b - q / 2, z]); return [o[0] + u, o[1] + v]; };
  if (r.end) {
    if (x < 1e-9) g.poly([f(0, 0, 0), f(p, 0, 0), f(p, q, 0), f(0, q, 0)], { color: C.main, w: 2.2, fill: C.main, fop: .22 });
    else g.poly([f(0, 0, 0), f(p, 0, 0), f(p, 0, x), f(0, 0, x)], { color: C.min, w: 2.6, fill: C.min, fop: .25 });
    if (x < 1e-9) g.text(...o, '高さが 0', { bold: true, fixed: true }); else g.text(o[0], Math.min(f(p, 0, 0)[1], o[1]), '底面の幅が 0', { bold: true, dir: 's', gap: 8 });
    return;
  }
  const e = { color: C.min, w: 2.4 }, wall = (a, b, fop, fill) => g.poly([f(...a, 0), f(...b, 0), f(...b, x), f(...a, x)], { ...e, fill, fop });
  g.poly([f(0, 0, 0), f(p, 0, 0), f(p, q, 0), f(0, q, 0)], { color: C.main, w: 2, fill: '#c3d0f7', fop: 1 });
  wall([0, 0], [0, q], .75, '#cfe6e3'); wall([0, q], [p, q], .75, '#dceeec');
  wall([0, 0], [p, 0], .62, '#8fc9c3'); wall([p, 0], [p, q], .62, '#74b8b1');
  g.seg(f(p, 0, 0), f(p, 0, x), { color: C.accent, w: 4 });
  g.text(...f(p, q, x / 2), g.w / g.h > 1.25 ? 'x' : '高さ x', { color: C.accent, bold: true, dir: 'e', gap: 5 });
  g.text(...f(p / 2, 0, 0), `${A}-2x`, { color: C.main, bold: true, dir: 's', gap: 6 });
};
const GV = { sq: { x: [-.55, 6.7], y: [-19, 152], step: [1, 20] }, re: { x: [-.68, 8.4], y: [-72, 575], step: [1, 100] } };
const nice = v => num(v, 3);
MA.define({
  id: 'm2-box-volume', subject: '2', unit: '微分法と積分法',
  title: '箱の容積の最大',
  lead: '厚紙の四隅を切り取って、ふたのない箱を作る。<b>容積がいちばん大きくなる</b>切り方を、図とグラフでさがそう。',
  params: [
    { key: 'x', label: '$x$（切り取る幅）', name: 'x', min: 0, max: 6, step: .1, init: 1, marks: [0, 1, 2, 3, 4, 5, 6], when: s => s.k === 'sq' },
    { key: 'y', label: '$x$（切り取る幅）', name: 'x', min: 0, max: 7.5, step: .1, init: 1, marks: [0, 1, 2, 3, 4, 5, 6, 7], when: s => s.k === 're' },
    { key: 'k', type: 'choice', label: '厚紙（cm）', init: 'sq', options: [['sq', '12×12'], ['re', '15×24']] },
    { key: 'w', type: 'toggle', label: 'グラフ全体をかく', init: false },
    { key: 't', type: 'toggle', label: '接線をかく', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .56, title: '厚紙と、折って作った箱（<b>斜線</b>は切り取る部分）', view: (s, w, h) => { const q = place(s, w, h); return { x: q.x, y: q.y, equal: true, pad: [4, 4, 4, 4] }; }, draw: drawBox },
    { ratio: .66, title: '横軸は $x$、縦軸は容積 $V$（cm³）', view: s => GV[s.k], draw(g, s) {
      const r = S(s), x = X(s), f = v => M.at(s.k, v).V, e = r.B / 2;
      g.grid({ step: GV[s.k].step }).axes({ x: 'x', y: 'V', xticks: MA.range(1, s.k === 'sq' ? 6 : 7).map(v => [v, String(v)]) });
      g.seg([0, 0], [e, 0], { color: C.gold, w: 5 });
      if (s.w) g.fn(f, { from: 0, to: e, color: '#93a4c3', w: 2.4 });
      if (x > 0) g.fn(f, { from: 0, to: x, w: 5 });
      if (s.t && !r.end) {
        const L = r.B / 10, k = Math.min(L, .16 * (g.y1 - g.y0) / Math.max(1e-9, Math.abs(r.d))), l = Math.max(k, .35 * L);
        g.seg([x - l, r.V - l * r.d], [x + l, r.V + l * r.d], { color: C.max, w: 3.6 });
        g.secret(() => g.text(x + l, r.V + l * r.d, `傾き ${nice(r.d)}`, { color: C.max, bold: true, dir: 'e', gap: 6 }));
      }
      g.seg([x, 0], [x, r.V], { dash: true, color: C.gray, w: 2 });
      g.pt(0, 0, { open: true, color: C.gold, r: 6 }).pt(e, 0, { open: true, color: C.gold, r: 6 });
      if (r.end) g.pt(x, 0, { color: C.gray, r: 5 });
      else { g.pt(x, r.V, { color: C.accent, r: 9 }); if (r.c === 1) g.secret(() => g.text(x, r.V, `最大 ${nice(r.V)}`, { color: C.max, bold: true, dir: 'n', gap: 15 })); }
    } }
  ],
  formula: s => s.k === 'sq' ? '$V=x(12-2x)^2\\quad(0<x<6)$' : '$V=x(15-2x)(24-2x)\\quad\\Bigl(0<x<\\dfrac{15}{2}\\Bigr)$',
  readout: s => { const r = S(s); return [
    ['容積 $V$', r.end ? '箱にならない' : `$${nice(X(s))}\\times ${nice(r.q)}\\times ${nice(r.p)}=${nice(r.V)}$ cm³`, C.accent],
    ['底面積', `$${nice(r.base)}$ cm²`, C.main], ['側面積（4枚の和）', `$${nice(r.side)}$ cm²`, C.min],
    [`$V'$（接線の傾き）`, r.end ? '考えない（定義域の外）' : `$${nice(r.d)}$`, C.max]]; },
  cases: s => { const c = S(s).c; return [
    { when: `$V'>0$`, then: '$x$ を増やすと $V$ は増える', on: c === 0 }, { when: `$V'=0$`, then: '接線が水平。増加から減少に変わる', on: c === 1 },
    { when: `$V'<0$`, then: '$x$ を増やすと $V$ は減る', on: c === 2 }, { when: '両端', then: '箱にならない（定義域にふくめない）', on: c === 3 }]; },
  questions: [
    { q: '12cm 四方の厚紙で、$x$ を $0$ から $6$ に近づけていくと、容積はどう変わるだろう。最大になるのは $x$ の範囲のちょうど中央か、それより小さいか、大きいか。動かす前に予想しよう。', set: { k: 'sq', x: .5, w: false, t: false },
      a: '増えてから減る。最大は中央の $x=3$ より小さい $x=2$ のときで、$V=2\\times8\\times8=128$（cm³）。$x=3$ では $V=3\\times6\\times6=108$（cm³）で、すでに減り始めている。', show: { k: 'sq', x: 2, w: true, t: true } },
    { q: '高さ $x$ をほんの少しだけ増やすと、箱には「増える部分」と「けずられる部分」ができる。それぞれ、箱のどの面の広さで決まるだろう。容積が最大のとき、2つはどんな関係になっているだろう。「結果をかくす」を押してから考えよう。', set: { k: 'sq', x: 1, w: true, t: false },
      a: '高さがのびて増える分は<b>底面積</b>で、側面が内側に寄って失う分は<b>側面積</b>で決まる。$x$ が小さい間は底面が広いので増え、大きくなると側面のほうが広くなって減る。最大のときは2つがつり合う。$x=2$ では底面積も側面積も $64$ cm² で等しい。', show: { k: 'sq', x: 2, w: true, t: true } },
    { q: `$V'=0$ を解くと、解は2つ出る。箱として意味があるのは1つだけなのはなぜだろう。もう1つの解のとき、箱はどうなっているだろう。「結果をかくす」を押してから考えよう。`, set: { k: 'sq', x: 5, w: true, t: true },
      a: `$V'=12(x-2)(x-6)$ なので、解は $x=2,\\ 6$。$x=6$ では左右の切り口がつながって底面の幅が $0$ になり、箱ができない。箱になるのは $0<x<6$ のときだけなので、$x=2$ を選ぶ。`, show: { k: 'sq', x: 6, w: true, t: true } },
    { q: '15×24 の横長の厚紙に変える。容積が最大になる $x$ の、<b>短い辺に対する割合</b>は、正方形の厚紙のときと同じだろうか。横が長いことで何が変わるかも考えよう。', set: { k: 're', y: 1, w: false, t: false },
      a: `同じではない。正方形では $x=2$ で、1辺の $\\dfrac16$ だった。15×24 では、短い辺の $\\dfrac16$ の $x=2.5$ で $V=475$ cm³となり、まだ増えている途中。最大は $x=3$ のときの $V=486$ cm³で、$3$ は短い辺の $\\dfrac15$ にあたる。横が長い分だけ底面積に余裕があり、もう少し深く切るほうが得になる。`, show: { k: 're', y: 3, w: true, t: true } }
  ],
  explain: `<h3>式を立てる：先に定義域を決める</h3><p>高さは $x$、底面の1辺は $12-2x$ だから $V=x(12-2x)^2$。長さは正なので $x>0$ かつ $12-2x>0$、つまり $0<x<6$。</p>
<h3>微分して、増減表を書く</h3><p>$V=4x^3-48x^2+144x$ から</p><p>$V'=12x^2-96x+144=12(x-2)(x-6)$</p>
<table><tr><th>$x$</th><td>$0$</td><td>…</td><td>$2$</td><td>…</td><td>$6$</td></tr><tr><th>$V'$</th><td></td><td>$+$</td><td>$0$</td><td>$-$</td><td></td></tr><tr><th>$V$</th><td></td><td>↗</td><td>$128$</td><td>↘</td><td></td></tr></table>
<p>$x=2$ で最大値 $128$ をとる。両端は箱にならないので、表の両端は空らんにする。最小値はない（いくらでも $0$ に近づくが、$0$ にはならない）。</p>
<h3>$V'$ は「底面積 − 側面積」</h3><p>$(12-2x)^2-4x(12-2x)=(12-2x)(12-6x)=12(x-2)(x-6)=V'$</p><p>高さがのびて得をする広さと、側面が寄って損をする広さの差が $V'$ である。15×24 の厚紙でも同じ関係が成り立つ。</p>
<h3>つまずきやすい所</h3><ul><li>$V'=0$ の解が定義域に入るかを必ず確かめる。15×24 では $V'=12(x-3)(x-10)$ で、$x=10$ は $0<x<\\dfrac{15}{2}$ に入らない。</li><li>$V'=0$ となるだけでは最大とは言えない。その前後で $V'$ の符号が正から負に変わることを、増減表で示す。</li><li>切り取るのは両側なので、底面の1辺は $12-x$ ではなく $12-2x$。</li></ul>`,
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
  thumb: { x: 2, w: true, t: true }
});
})();
