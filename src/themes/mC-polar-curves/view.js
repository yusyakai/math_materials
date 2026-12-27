(() => {
const { C, num } = MA, M = MA.math['mC-polar-curves'], RAD = Math.PI / 180, POS = C.main, NEG = C.max, RIM = 4.5;
const rad = deg => { const f = MA.frac(deg / 180); return f === '0' ? '0' : f === '1' ? '\\pi' : f.replace(/^\\d?frac\{(\d+)\}/, (_, n) => `\\frac{${n === '1' ? '' : n}\\pi}`).replace(/^(\d+)$/, '$1\\pi'); };
const pol = (r, deg) => [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)];
const FX = { fixed: true, anchor: 'm' };
/** 曲線：r>0 は青の実線、r<0 はだいだいの破線（重なっても両方見えるように後から描く） */
const trace = (g, s, to, at, thin) => { const A = M.arcs(s.k, s.n, to);
  [1, -1].forEach(q => A.filter(c => c.sg === q).forEach(c => g.param(at, { from: c.from, to: c.to, n: 160, ...(thin ? { w: 1.8, op: .4, color: C.gray } : q > 0 ? { w: 6, color: POS } : { w: 4.5, color: NEG, dash: true }) }))); };
function plane(g, s) {
  const p = M.point(s.k, s.n, s.th), f = g.fs, col = p.sg < 0 ? NEG : POS, end = pol(RIM, s.th);
  for (let r = 1; r <= 4; r++) g.circle([0, 0], r, { color: C.light, w: r % 2 ? 1 : 1.6 });
  for (let a = 0; a < 360; a += 30) g.seg([0, 0], pol(4, a), { color: C.light, w: 1 });
  g.arrow([0, 0], [g.x1, 0], { color: C.ink, w: 2, head: 9 });
  g.text(g.x1, 0, '始線', { fixed: true, anchor: 'r', dy: (s.th > 335 ? -.85 : .95) * f, size: .9 });
  [2, 4].forEach(r => g.text(r, 0, String(r), { ...FX, dx: -.45 * f, dy: .75 * f, size: .85, color: C.gray }));
  [[90, '\\frac{π}{2}'], [180, 'π'], [270, '\\frac{3π}{2}']].forEach(([a, l]) => { if (Math.abs(s.th - a) > 14) g.text(...pol(5, a), l, { ...FX, color: C.gray, size: .9 }); });
  const at = t => M.point(s.k, s.n, t).P;
  if (s.all) trace(g, s, 360, at, true);
  trace(g, s, s.th, at);
  if (s.th > 0) g.arc([0, 0], RIM, 0, s.th * RAD, { color: C.accent, w: 3 });
  g.seg([0, 0], end, { color: C.accent, w: 2.5 });
  if (p.sg) g.seg([0, 0], p.P, { color: col, w: 5 });
  g.pt(...end, { r: 7, color: C.accent }).text(...pol(5.2, s.th), 'θ', { ...FX, dy: s.th < 12 || s.th > 348 ? (s.th < 12 ? -.6 : .6) * f : 0, bold: true, color: C.accent });
  g.pt(0, 0, { r: 4, color: C.ink });
  g.pt(...p.P, { r: 10, color: p.sg ? col : C.sub, label: 'P', bold: true });
  const t = p.sg > 0 ? ['r>0', 'θ の側'] : p.sg ? ['r<0', 'θ の反対側'] : ['r=0', 'P は極 O'];
  g.secret(g => g.text(g.x0, g.y0, t[0], { fixed: true, anchor: 'l', dx: .2 * f, dy: -2 * f, bold: true, color: p.sg ? col : C.sub }).text(g.x0, g.y0, t[1], { fixed: true, anchor: 'l', dx: .2 * f, dy: -.7 * f, bold: true, color: p.sg ? col : C.sub }));
}
function graph(g, s) {
  const p = M.point(s.k, s.n, s.th), at = t => [t, M.rOf(s.k, s.n, t)], col = p.sg < 0 ? NEG : p.sg ? POS : C.sub;
  g.grid({ step: [30, 1] }).axes({ x: 'θ', y: 'r', xticks: [[90, '\\frac{π}{2}'], [180, 'π'], [270, '\\frac{3π}{2}'], [360, '2π']], yticks: [[-4, '-4'], [-2, '-2'], [2, '2'], [4, '4']] });
  if (s.all) trace(g, s, 360, at, true);
  trace(g, s, s.th, at);
  g.seg([s.th, 0], [s.th, p.r], { color: col, w: 5 }).pt(s.th, 0, { r: 6, color: C.accent });
  g.pt(s.th, p.r, { r: 9, color: col, label: `r=${num(p.r)}`, bold: true, dir: p.r < 0 ? 's' : 'n' });
}
const rose = (n, o) => ({ k: 'rose', n, all: true, ...o });
MA.define({
  id: 'mC-polar-curves', subject: 'C', unit: '式と曲線',
  title: '極方程式の曲線',
  lead: '偏角 $\\theta$ を $0$ から動かして曲線を描こう。<b>$r<0$ の点</b>はどこにとられるだろう。',
  params: [
    { key: 'k', type: 'choice', label: '曲線', init: 'rose', options: [['rose', '正葉曲線'], ['circle', '円'], ['card', 'カージオイド']] },
    { key: 'n', type: 'choice', label: '$n$ の値', init: 3, options: [[2, '2'], [3, '3'], [4, '4'], [5, '5']], when: s => s.k === 'rose' },
    { key: 'th', label: '偏角 $\\theta$', name: 'θ', min: 0, max: 360, step: 3, init: 105, marks: [[0, '0'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']], show: v => `${v}^\\circ` },
    { key: 'all', type: 'toggle', label: 'まだ描いていない部分もうすく見せる', init: true }
  ],
  layout: 'row', thumb: { k: 'rose', n: 3, th: 360 },
  plots: [
    { ratio: .98, title: '極座標の平面', view: { x: [-5.6, 5.6], y: [-5.6, 5.6], equal: true }, draw: plane,
      handles: s => { const e = pol(RIM, s.th); return [{ x: e[0], y: e[1], name: 'θ の向き', move: (x, y) => ({ th: (Math.atan2(y, x) / RAD + 360) % 360 }) }]; } },
    { ratio: .6, title: '横軸 $\\theta$、縦軸 $r$', view: { x: [-24, 388], y: [-5.6, 5.6] }, draw: graph,
      handles: s => [{ x: s.th, y: M.rOf(s.k, s.n, s.th), name: 'グラフ上の点', move: x => ({ th: x }) }] }
  ],
  formula: s => s.k === 'rose' ? `$r=4\\sin ${s.n}\\theta$` : s.k === 'circle' ? '$r=4\\cos\\theta$' : '$r=2(1+\\cos\\theta)$',
  readout: s => { const p = M.point(s.k, s.n, s.th), q = M.petals(s.n, s.th), out = [
    ['$\\theta$', `$${s.th}^\\circ=${rad(s.th)}$`, C.accent], ['$r$', `$${num(p.r)}$`, p.sg < 0 ? NEG : POS],
    ['点 $\\mathrm P$', p.sg ? `$${p.dir}^\\circ$ の向きに $${num(Math.abs(p.r))}$` : '極 $\\mathrm O$', p.sg < 0 ? NEG : p.sg ? POS : C.sub]];
    if (s.k === 'rose') out.push(['できた葉', `$${q.count}$ 枚（$${q.times}$ 回なぞった）`, C.gold]); return out; },
  cases: s => { const q = M.point(s.k, s.n, s.th).sg; return [{ when: '$r>0$', then: '$\\theta$ の向きに $r$ 進む', on: q > 0 }, { when: '$r=0$', then: '極 $\\mathrm O$', on: q === 0 }, { when: '$r<0$', then: '$\\theta$ と反対の向きに $|r|$ 進む', on: q < 0 }]; },
  questions: [
    { q: '$r=4\\sin2\\theta$ と $r=4\\sin3\\theta$ で、$\\theta$ を $0^\\circ$ から $360^\\circ$ まで動かす。葉はそれぞれ何枚できるだろう。「結果をかくす」を押し、動かす前に予想しよう。', set: rose(2, { th: 0, all: false }),
      a: '$n=2$ では <b>4枚</b>、$n=3$ では <b>3枚</b>。$n$ を大きくしたのに、葉は減る。$n=4$ なら8枚、$n=5$ なら5枚になる。', show: rose(3, { th: 360 }) },
    { q: '$r=4\\sin3\\theta$ で $\\theta=90^\\circ$（真上の向き）のとき、点 $\\mathrm P$ は図のどこにあるだろう。右の（スマホでは下の）グラフで $r$ の符号を考え、予想してから動かそう。', set: rose(3, { th: 60, all: false }),
      a: '$r=4\\sin270^\\circ=-4$ なので、真上と反対の<b>真下へ $4$</b> 進んだ点。$60^\\circ<\\theta<120^\\circ$ では $r<0$ で、$\\theta$ の向きは上でも、葉は下にできる。', show: rose(3, { th: 90 }) },
    { q: '$n=3$ のとき、$\\theta$ が $180^\\circ$ をこえると葉は増えない。何が起きているのだろう。「結果をかくす」を押してから動かして調べよう。$n=2$ ではどう違うか、式でも説明しよう。', set: rose(3, { th: 180 }),
      a: '<b>同じ葉をもう一度なぞっている</b>。$\\sin3(\\theta+\\pi)=-\\sin3\\theta$ なので、半回転すると $r$ の符号が変わる。向きも符号も逆だから、点は元の場所に戻る。$n=2$ では $\\sin2(\\theta+\\pi)=\\sin2\\theta$ で符号が変わらず、点は極の反対側に移って新しい葉ができる。', show: rose(3, { th: 231 }) },
    { q: '円 $r=4\\cos\\theta$ は、$\\theta$ を $0^\\circ$ から何度まで動かすと完成するだろう。また、円が左半分の平面に出てこないのはなぜだろう。', set: { k: 'circle', th: 45, all: false },
      a: '<b>$180^\\circ$</b> で完成する。$90^\\circ<\\theta\\leqq180^\\circ$ では $\\theta$ は左を向くが、$r<0$ なので点は右側にとられ、円の下半分を描く。$x=r\\cos\\theta=4\\cos^2\\theta\\geqq0$ なので、左側には出ない。', show: { k: 'circle', th: 135, all: true } }
  ],
  explain: `<h3>$r<0$ の点の決め方</h3><p>極座標 $(r,\\ \\theta)$ で $r<0$ のときは、$\\theta$ と反対の向きに $|r|$ 進んだ点とする。つまり $(r,\\ \\theta)$ と $(-r,\\ \\theta+\\pi)$ は同じ点を表す。直交座標の $x=r\\cos\\theta,\\ y=r\\sin\\theta$ は、$r<0$ でもそのまま使える。</p>
<h3>正葉曲線 $r=a\\sin n\\theta$ の葉の数</h3><p>$\\theta$ が $\\dfrac{\\pi}{n}$ 進むごとに $r$ は $0$ に戻り、葉を1回なぞる。$0\\leqq\\theta\\leqq2\\pi$ では $2n$ 回なぞる。半回転後の $r$ は</p>
<p>$a\\sin n(\\theta+\\pi)=(-1)^n\\,a\\sin n\\theta$</p>
<table><tr><th>$n$</th><th>半回転後の $r$</th><th>点の位置</th><th>葉の数</th></tr><tr><td>奇数</td><td>符号が変わる</td><td>同じ点に重なる</td><td>$n$ 枚</td></tr><tr><td>偶数</td><td>変わらない</td><td>極の反対側</td><td>$2n$ 枚</td></tr></table>
<h3>ほかの2つの曲線</h3><ul><li>円 $r=2a\\cos\\theta$：両辺に $r$ をかけて $x^2+y^2=2ax$。中心 $(a,\\ 0)$、半径 $a$ で、極を通る。（図は $a=2$）</li><li>カージオイド $r=a(1+\\cos\\theta)$：いつも $r\\geqq0$ なので、反対側にとる点はない。$\\theta=\\pi$ で極に戻り、とがる。（図は $a=2$）</li></ul>
<h3>つまずきやすい所</h3><ul><li>グラフの山と谷の数（$2n$ 個）が、そのまま葉の数になるとは限らない。谷の葉は反対側にできるので、別の葉と重なるかを調べる。</li><li>極は $r=0$ であれば $\\theta$ が何でも同じ点。2曲線の共有点を求めるときは、<b>極だけ別に</b>確かめる。</li></ul>`,
  exercises: [
    { level: '基本', q: '(1) 極座標が $\\left(4,\\ \\dfrac56\\pi\\right)$ である点の直交座標を求めよ。<p>(2) 極座標が $\\left(-2,\\ \\dfrac{\\pi}{3}\\right)$ である点の直交座標を求めよ。また、この点を $r>0,\\ 0\\leqq\\theta<2\\pi$ の極座標で表せ。</p>', hint: '$x=r\\cos\\theta,\\ y=r\\sin\\theta$ は $r<0$ でも使える。',
      a: '(1) $x=4\\cos\\dfrac56\\pi=-2\\sqrt3,\\ y=4\\sin\\dfrac56\\pi=2$ から $(-2\\sqrt3,\\ 2)$<p>(2) $x=-2\\cos\\dfrac{\\pi}{3}=-1,\\ y=-2\\sin\\dfrac{\\pi}{3}=-\\sqrt3$ から $(-1,\\ -\\sqrt3)$</p><p>$\\dfrac{\\pi}{3}$ と反対の向きは $\\dfrac{\\pi}{3}+\\pi=\\dfrac43\\pi$ なので、極座標は $\\left(2,\\ \\dfrac43\\pi\\right)$</p>' },
    { level: '基本', q: '(1) 極方程式 $r=6\\cos\\theta$ を直交座標の方程式で表し、円の中心と半径を求めよ。<br>(2) 円 $x^2+(y-2)^2=4$ を極方程式で表せ。', hint: '(1) 両辺に $r$ をかける。(2) 展開して $x^2+y^2=r^2,\\ y=r\\sin\\theta$ を代入する。',
      a: '(1) $r^2=6r\\cos\\theta$ から $x^2+y^2=6x$、$(x-3)^2+y^2=9$。中心 $(3,\\ 0)$、半径 $3$。<br>（$r=0$ の点は $\\theta=\\dfrac{\\pi}{2}$ のときに含まれるので、両辺に $r$ をかけても曲線は変わらない。）<p>(2) $x^2+y^2=4y$ から $r^2=4r\\sin\\theta$。$r=0$ または $r=4\\sin\\theta$ で、極は後の式に含まれるから $r=4\\sin\\theta$。</p>' },
    { level: '標準', q: '曲線 $r=3\\sin6\\theta$ と $r=3\\sin7\\theta$ の葉の数を、それぞれ理由をつけて答えよ。', hint: '$\\theta$ を $\\theta+\\pi$ にかえたとき、$r$ の符号がどうなるか。',
      a: '$0\\leqq\\theta\\leqq2\\pi$ で葉をなぞる回数は、それぞれ $12$ 回と $14$ 回。<br>$\\sin6(\\theta+\\pi)=\\sin6\\theta$ なので、後半の点は前半の点の反対側にあり、重ならない。葉は <b>12枚</b>。<br>$\\sin7(\\theta+\\pi)=-\\sin7\\theta$ なので、後半は前半と同じ葉をなぞる。葉は <b>7枚</b>。' },
    { level: '標準', q: '次のことを示せ。<br>(1) 曲線 $r=3(1+\\cos\\theta)$ は始線（を延長した直線）に関して対称である。<br>(2) 曲線 $r=3\\sin2\\theta$ は極に関して対称である。', hint: '(1) は $\\theta$ を $-\\theta$ に、(2) は $\\theta+\\pi$ にかえてみる。',
      a: '(1) $\\cos(-\\theta)=\\cos\\theta$ なので、点 $(r,\\ \\theta)$ が曲線上にあれば $(r,\\ -\\theta)$ も曲線上にある。この2点は始線に関して対称である。<br>(2) $\\sin2(\\theta+\\pi)=\\sin2\\theta$ なので、点 $(r,\\ \\theta)$ が曲線上にあれば $(r,\\ \\theta+\\pi)$ も曲線上にある。この2点は極に関して対称である。' },
    { level: '発展', q: '円 $r=3\\cos\\theta$ とカージオイド $r=1+\\cos\\theta$ の共有点を、極座標ですべて求めよ。', hint: '連立方程式の解のほかに、極を別に調べる。',
      a: '$3\\cos\\theta=1+\\cos\\theta$ から $\\cos\\theta=\\dfrac12$。$\\theta=\\pm\\dfrac{\\pi}{3}$ で、$r=\\dfrac32$。<p>また、円は $\\theta=\\dfrac{\\pi}{2}$ で、カージオイドは $\\theta=\\pi$ で $r=0$ となり、どちらも極を通る。</p><p>$(-r,\\ \\theta+\\pi)$ と表した点も調べると、$3\\cos\\theta=-(1-\\cos\\theta)$ から $\\cos\\theta=-\\dfrac12$、$r=-\\dfrac32$ となり、上の2点と同じ点である。</p><p>よって共有点は $\\left(\\dfrac32,\\ \\dfrac{\\pi}{3}\\right),\\ \\left(\\dfrac32,\\ -\\dfrac{\\pi}{3}\\right)$ と極の <b>3個</b>。</p>' }
  ]
});
})();
