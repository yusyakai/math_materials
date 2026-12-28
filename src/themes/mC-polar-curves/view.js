(() => {
const { C, num } = MA, M = MA.math['mC-polar-curves'], RAD = Math.PI / 180, POS = C.main, NEG = C.max, RIM = 5;
const pol = (r, deg) => [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)];
const FX = { fixed: true, anchor: 'm' };
/** 曲線：r>0 は青の実線、r<0 はだいだいの破線（重なっても両方見えるように後から描く） */
const trace = (g, s, to, at, thin) => { const A = M.arcs(s.k, s.n, to);
  [1, -1].forEach(q => A.filter(c => c.sg === q).forEach(c => g.param(at, { from: c.from, to: c.to, n: 160, ...(thin ? { w: 1.8, op: .4, color: C.gray } : q > 0 ? { w: 6, color: POS } : { w: 4.5, color: NEG, dash: true }) }))); };
/** P の文字の向き（度）。いつも、かいている曲線の外側（進む向きの右）。始線に重なるときは始線からそらす */
const outer = (s, p) => { const { k, n, th } = s; let a;
  if (k === 'circle') a = 2 * th % 360; else if (k === 'card') a = th <= 180 ? Math.min(1.5 * th, 215) : Math.max(1.5 * th - 180, 145);
  else { const t = th * RAD, r = 4 * Math.sin(n * t), d = 4 * n * Math.cos(n * t); a = (Math.atan2(d * Math.sin(t) + r * Math.cos(t), d * Math.cos(t) - r * Math.sin(t)) / RAD + 270) % 360; }
  return p.sg && Math.abs(p.P[1]) < .7 && p.P[0] > 1 ? (a > 180 || (th > 180 && a < 1) ? Math.min(a || 360, 310) : Math.max(a, 50)) : a; };
function plane(g, s) {
  const p = M.point(s.k, s.n, s.th), f = g.fs, col = p.sg < 0 ? NEG : p.sg ? POS : C.sub, end = pol(RIM, s.th), q = f / g.kx, low = s.th <= 180 ? 1 : -1, at = t => M.point(s.k, s.n, t).P;
  g.circle([0, 0], 4, { color: C.light, w: 1.6 });
  g.arrow([0, 0], [g.x1, 0], { color: C.ink, w: 2, head: 9 }).text(g.x1, 0, '始線', { fixed: true, anchor: 'r', dy: low * .95 * f, size: .9 }); // 始線の文字は θ の線と反対の側
  if (s.all) trace(g, s, 360, at, true);
  trace(g, s, s.th, at);
  if (s.th > 0) g.arc([0, 0], RIM, 0, s.th * RAD, { color: C.accent, w: 3 });
  g.seg([0, 0], end, { color: C.accent, w: 2.5 });
  if (p.sg) g.seg([0, 0], p.P, { color: col, w: 5 });
  const e = pol(RIM + 1.05 * q, s.th), lift = Math.max(0, .75 * q - Math.abs(e[1])); g.pt(...end, { r: 7, color: C.accent }).text(e[0], e[1] + low * lift * (e[0] > 0 ? 1 : 0), 'θ', { ...FX, bold: true, color: C.accent });
  g.pt(0, 0, { r: 4, color: C.ink }).pt(...p.P, { r: 10, color: col });
  const a = outer(s, p) * RAD; g.text(...p.P, 'P', { ...FX, dx: 1.2 * f * Math.cos(a), dy: -1.2 * f * Math.sin(a), bold: true, color: col });
}
function graph(g, s) {
  const p = M.point(s.k, s.n, s.th), at = t => [t, M.rOf(s.k, s.n, t)], col = p.sg < 0 ? NEG : p.sg ? POS : C.sub;
  g.axes({ x: 'θ', y: 'r', xticks: [[180, '180°'], [360, '360°']], yticks: [[-4, '-4'], [4, '4']] });
  trace(g, s, 360, at, true);
  trace(g, s, s.th, at);
  g.seg([s.th, 0], [s.th, p.r], { color: col, w: 5 }).pt(s.th, 0, { r: 6, color: C.accent });
  g.pt(s.th, p.r, { r: 9, color: col });
}
MA.define({
  id: 'mC-polar-curves', subject: 'C', unit: '式と曲線',
  title: '極方程式の曲線',
  lead: '偏角 $\\theta$ を $0$ から動かして曲線を描こう。<b>$r<0$ の点</b>はどこにとられるだろう。',
  problem: s => s.k === 'rose' ? '$n$ は $2$ 以上の整数とする。極方程式 $r=4\\sin n\\theta$ $({0^\\circ\\leqq\\theta\\leqq 360^\\circ})$ の曲線をかき、葉の枚数を求めよ。'
    : `極方程式 ${s.k === 'circle' ? '$r=4\\cos\\theta$' : '$ {r=2(1+\\cos\\theta)}$'} $({0^\\circ\\leqq\\theta\\leqq 360^\\circ})$ の曲線の概形をかけ。`,
  vary: s => `偏角 $\\theta$（$0^\\circ$〜$360^\\circ$）${s.k === 'rose' ? 'と $n$（$2$〜$5$）' : ''}`,
  params: [
    { key: 'k', type: 'choice', pick: true, label: '$r=$', init: 'rose', options: [['rose', '$4\\sin n\\theta$'], ['circle', '$4\\cos\\theta$'], ['card', '$2(1+\\cos\\theta)$']] },
    { key: 'th', label: '偏角 $\\theta$', name: 'θ', min: 0, max: 360, step: 3, init: 105, marks: [[0, '0'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']], show: v => `${v}^\\circ` },
    { key: 'n', type: 'choice', label: '$n$ の値', init: 3, options: [[2, '2'], [3, '3'], [4, '4'], [5, '5']], when: s => s.k === 'rose' },
    { key: 'all', type: 'toggle', label: '曲線全体をうすく見せる', init: false }
  ],
  layout: 'row', thumb: { k: 'rose', n: 3, th: 360 },
  plots: [
    { ratio: .8, view: { x: [-6.2, 6.3], y: [-6, 6], equal: true, pad: [4, 4, 4, 4] }, draw: plane,
      handles: s => { const e = pol(RIM, s.th); return [{ x: e[0], y: e[1], name: 'θ の向き', move: (x, y) => ({ th: (Math.atan2(y, x) / RAD + 360) % 360 }) }]; } },
    { ratio: .36, title: '横軸 $\\theta$、縦軸 $r$', view: { x: [-24, 388], y: [-5.2, 5.2] }, draw: graph,
      handles: s => [{ x: s.th, y: M.rOf(s.k, s.n, s.th), name: 'グラフ上の点', move: x => ({ th: x }) }] }
  ],
  table: s => s.k === 'rose' ? { rows: [2, 3, 4, 5].map(n => [`$n=${n}$`, { calc: 'n' + n, label: '葉の枚数', ask: 'を見る', value: `$${M.petals(n, 360).total}$ 枚` }]) }
    : { rows: [[{ calc: 'name', label: 'この曲線', ask: 'は何か', value: s.k === 'circle' ? '中心 $(2,\\ 0)$、半径 $2$ の円' : 'カージオイド' }]] },
  readout: s => { const p = M.point(s.k, s.n, s.th), o = [[`$\\theta=${s.th}^\\circ$ のとき`, `$r=${num(p.r)}$`, p.sg < 0 ? NEG : p.sg ? POS : C.sub]]; return s.k === 'rose' ? [['葉をなぞった回数', `$${M.petals(s.n, s.th).times}$ 回`, C.gold], ...o] : o; },
  cases: s => { const q = M.point(s.k, s.n, s.th).sg; return { groups: [{ title: '点 $\\mathrm P$ の位置', items: [{ when: '$r>0$', then: '$\\theta$ の向きに $r$ 進む', on: q > 0 }, { when: '$r=0$', then: '極 $\\mathrm O$', on: q === 0 }, { when: '$r<0$', then: '$\\theta$ と反対の向きに $|r|$ 進む', on: q < 0 }] }] }; },
  points: [
    '$r<0$ の点は、$\\theta$ と<b>反対の向き</b>に $|r|$ 進んだ所。',
    '$r=a\\sin n\\theta\\ (n\\geqq 2)$ の葉：$n$ が<b>奇数なら $n$ 枚、偶数なら $2n$ 枚</b>。',
    '$n$ が奇数のとき、半回転すると $r$ の符号が変わり、同じ葉をもう一度なぞる。',
    '$r=2a\\cos\\theta$：中心 $(a,\\ 0)$、半径 $a$ の円。$r=a(1+\\cos\\theta)$：カージオイド。'
  ],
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
