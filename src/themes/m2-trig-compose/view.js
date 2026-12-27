(() => {
const { C, num } = MA, M = MA.math['m2-trig-compose'], { U } = M, PI = Math.PI;
const CA = C.sub, CB = C.min, CR = C.max;
/** 角を π の分数で。きれいな角でなければ null */
const ang = (v, p = '\\pi') => { const n = Math.round(v / U); if (Math.abs(v - n * U) > 1e-7) return null; if (!n) return '0'; let q = 12, k = Math.abs(n); for (const d of [2, 2, 3]) if (q % d === 0 && k % d === 0) { q /= d; k /= d; } const s = (n < 0 ? '-' : ''), t = (k === 1 ? '' : k) + p; return s + (q === 1 ? t : `\\frac{${t}}{${q}}`); };
const deg = v => `${num(v * 180 / PI, 1)}^\\circ`;
const angT = v => { const e = ang(v); return e ? `$${e}$` : `約 $${num(v, 2)}$（$${deg(v)}$）`; };
const rt = r => { const { k, m } = M.root(r); if (m === 1) return num(k / 2); const e = k % 2 ? k : k / 2, t = `${e === 1 ? '' : e}\\sqrt{${m}}`; return k % 2 ? `\\frac{${t}}{2}` : t; };
const vt = v => (v < 0 ? '-' : '') + rt(Math.abs(v));
const co = v => Math.abs(v) === 1 ? (v < 0 ? '-' : '') : vt(v);
const lhs = (a, b) => { if (!a && !b) return '0'; const p = a ? `${co(a)}\\sin\\theta` : '', q = b ? `${co(b)}\\cos\\theta` : ''; return p + (a && b > 0 ? '+' : '') + q; };
const rhs = z => { if (z.al === null) return '0'; const e = ang(z.al), c = co(z.r); return e === '0' ? `${c}\\sin\\theta` : `${c}\\sin\\left(\\theta${e ? (z.al > 0 ? '+' + e : e) : '+\\alpha'}\\right)`; };
const where = m => m.at === null ? '$\\theta$ によらない' : '$\\theta=$ ' + m.at.map(angT).join('、');

function drawP(g, s) {
  const z = M.solve(s), { a, b, r, al, th } = z, px = 1 / g.kx, on = s.mode !== 'hide';
  g.grid({ step: [1, 1] }).axes({ x: 'x', y: 'y', xticks: false, yticks: false });
  if (al === null) { g.pt(0, 0, { color: CR, r: 9 }); g.text(0, 2.6, 'P が原点に重なる（r=0）', { color: CR, bold: true }).text(0, -2.6, 'α は決まらない', { color: C.accent, bold: true }); return; }
  const Q = [r * Math.cos(al + th), r * Math.sin(al + th)], dir = t => (Math.sin(t) < -.38 ? 's' : Math.sin(t) > .38 ? 'n' : '') + (Math.cos(t) < -.38 ? 'w' : Math.cos(t) > .38 ? 'e' : '');
  if (on) g.circle([0, 0], r, { color: '#94a3b8', w: 1.8 });
  if (on && s.mode === 'rng') g.arc([0, 0], r, al, al + PI, { color: C.gold, w: 7 });
  g.seg([0, 0], [a, 0], { color: CA, w: 6 }).seg([a, 0], [a, b], { color: CB, w: 6 });
  if (on) {
    if (s.n) { g.arc([0, 0], Math.max(r * .56, .6), al, al + th, { color: C.gold, w: 2.6 }); const t = al + th * (s.n > 12 ? .7 : .5), h = Math.max(r * .56, .6) + 14 * px; g.text(h * Math.cos(t), h * Math.sin(t), 'θ', { fixed: true, color: C.gold, bold: true }); }
    if (s.n) g.seg([0, 0], Q, { color: CR, w: 2.4, dash: true }).seg([Q[0], 0], Q, { color: CR, w: 6, op: .75 });
  }
  g.seg([0, 0], [a, b], { color: CR, w: 4.5 });
  if (on && Math.abs(al) > 1e-9) { const q = Math.min(.95, r * .4); g.arc([0, 0], q, 0, al, { color: C.accent, w: 3 }); g.text((q + 13 * px) * Math.cos(al / 2), (q + 13 * px) * Math.sin(al / 2), 'α', { fixed: true, color: C.accent, bold: true }); }
  if (on && s.n) g.pt(...Q, { color: CR, r: 7, label: 'Q', bold: true, dir: dir(al + th) });
  g.pt(a, b, { color: C.main, r: 9, label: `P(${vt(a)}, ${vt(b)})`, bold: true, dir: dir(al) || 'e' });
  if (on && s.mode === 'rng') { g.pt(-a, -b, { color: C.gold, r: 6 }); }
  if (on) g.text(a / 2, b / 2, `r=${rt(r)}`, { color: CR, bold: true, dir: (b >= 0 ? 'n' : 's') + (a >= 0 ? 'w' : 'e') });
}

function drawW(g, s) {
  const z = M.solve(s), { a, b, r, al, th, A, B } = z, px = 1 / g.kx, tick = [], on = s.mode !== 'hide', R = s.mode === 'rng';
  for (let m = -2; m <= 4; m++) if (m) tick.push([m * PI / 2, ang(m * PI / 2, 'π')]);
  if (R) g.vband(0, PI, { fop: .35 });
  g.grid({ step: [PI / 2, 1] }).axes({ x: 'θ', y: '', xticks: tick, yticks: [-4, -2, 2, 4].map(v => [v, v]) });
  g.fn(t => a * Math.sin(t), { color: CA, w: 2.4, n: 500 }).fn(t => b * Math.cos(t), { color: CB, w: 2.4, dash: true, n: 500 });
  if (on) { if (R) g.fn(z.f, { color: CR, w: 2.4, op: .45, n: 500 }).fn(z.f, { from: 0, to: PI, color: CR, w: 6, n: 400 }); else g.fn(z.f, { color: CR, w: 5.5, n: 700 }); }
  if (al === null) { g.text(PI / 2, 2.6, '波が消える（いつも 0）', { color: CR, bold: true }); return; }
  // θ での縦の足し算
  const d = 4 * px * g.u;
  if (A) g.arrow([th - d, 0], [th - d, A], { color: CA, w: 4.5, head: 3 });
  if (B) g.arrow([th + d, A], [th + d, A + B], { color: CB, w: 4.5, head: 3 });
  if (on && !R) {
    if (Math.abs(al) > 1e-9) { g.arrow([0, 0], [-al, 0], { color: C.accent, w: 5, head: 3.2 }).pt(-al, 0, { color: C.accent, r: 6 }); g.text(-al / 2, 0, `${al > 0 ? '左' : '右'}へ ${ang(Math.abs(al), 'π') || (al > 0 ? 'α' : '|α|')}`, { color: C.accent, bold: true, dir: al > 0 ? 's' : 'n' }); }
    let t = 3 * PI / 2 - al; if (t > 2 * PI - .15) t -= 2 * PI; g.arrow([t, 0], [t, -r], { color: C.ink, w: 2.6 }).text(t, -r / 2, `r=${rt(r)}`, { bold: true, dir: 'e', gap: 7 });
  }
  if (on && R) {
    const same = Math.abs(z.max.v - z.min.v) < 1e-9;
    if (!same) g.secret(() => { for (const t of z.max.at) g.pt(t, z.max.v, { color: C.main, r: 9, label: `最大 ${vt(z.max.v)}`, bold: true, dir: 'n' }); for (const t of z.min.at) g.pt(t, z.min.v, { color: C.main, r: 9, open: true, label: `最小 ${vt(z.min.v)}`, bold: true, dir: 's' }); });
  }
  g.pt(th, 0, { color: C.gold, r: 6 }); if (on) g.pt(th, A + B, { color: CR, r: 7 });
}
const snap = v => MA.clamp(Math.round(v * 2) / 2, -3, 3), free = s => s.form === 'free';
MA.define({
  id: 'm2-trig-compose', subject: '2', unit: '三角関数',
  title: '三角関数の合成',
  lead: '$\\sin$ の波と $\\cos$ の波を足すと、どんな波になるだろう。点 $\\mathrm{P}(a,\\ b)$ を動かして確かめよう。',
  params: [
    { key: 'form', type: 'choice', label: '$a,\\,b$', init: 'free', options: [['free', '自由'], ['p', '$\\sqrt3,\\,1$'], ['q', '$1,\\,\\sqrt3$'], ['u', '$-1,\\,\\sqrt3$'], ['w', '$\\sqrt3,\\,-1$']] },
    { key: 'a', label: '$a$', name: 'a', min: -3, max: 3, step: .5, init: 2, marks: [-3, 0, 3], when: free },
    { key: 'b', label: '$b$', name: 'b', min: -3, max: 3, step: .5, init: 1.5, marks: [-3, 0, 3], when: free },
    { key: 'n', label: '$\\theta$', name: 'θ', min: 0, max: 24, step: 1, init: 2, marks: [[0, '0'], [6, 'π/2'], [12, 'π'], [18, '3π/2'], [24, '2π']], show: v => ang(v * U) },
    { key: 'mode', type: 'choice', label: '見せ方', init: 'all', options: [['all', '1周'], ['rng', '$0\\leqq\\theta\\leqq\\pi$ に限る'], ['hide', '和をかくす']] }
  ],
  layout: 'row',
  plots: [
    { ratio: .72, title: '点 $\\mathrm{P}(a,\\ b)$ と、$\\mathrm{P}$ を $\\theta$ だけ回した点 $\\mathrm{Q}$', view: { x: [-4.7, 4.7], y: [-4.7, 4.7], equal: true }, draw: drawP,
      handles: s => { const [a, b] = M.ab(s); return [{ x: a, y: b, name: '点Pを動かす', move: (x, y) => ({ form: 'free', a: snap(x), b: snap(y) }) }]; } },
    { ratio: .72, title: `<b style="color:${CA}">$a\\sin\\theta$（実線）</b>＋<b style="color:${CB}">$b\\cos\\theta$（破線）</b>＝<b style="color:${CR}">太い波</b>`, view: { x: [-PI - .2, 2 * PI + .45], y: [-4.8, 4.8] }, draw: drawW,
      handles: s => [{ x: s.n * U, y: 0, name: 'θを動かす', move: x => ({ n: MA.clamp(Math.round(x / U), 0, 24) }) }] }
  ],
  formula: s => { const z = M.solve(s), l = lhs(z.a, z.b); return `$${z.al === null ? '0\\sin\\theta+0\\cos\\theta' : l}${s.mode === 'hide' ? '' : '=' + rhs(z)}$`; },
  readout: s => {
    const z = M.solve(s), q = '（かくしている）';
    return [['$r=\\sqrt{a^2+b^2}$', s.mode === 'hide' ? q : `$${rt(z.r)}$${M.root(z.r).m > 1 ? `（約 $${num(z.r, 2)}$）` : ''}`, CR], ['$\\alpha$（$\\mathrm{OP}$ の向き）', s.mode === 'hide' ? q : z.al === null ? '決まらない' : angT(z.al), C.accent],
      ['最大値', s.mode === 'hide' ? q : `$${vt(z.max.v)}$（${where(z.max)}）`, C.main], ['最小値', s.mode === 'hide' ? q : `$${vt(z.min.v)}$（${where(z.min)}）`, C.main]];
  },
  cases: s => {
    const k = M.kind(...M.ab(s)), w = ['$a>0$（$\\mathrm{P}$ が右側）', '$a=0,\\ b\\neq0$', '$a<0$（$\\mathrm{P}$ が左側）', '$a=b=0$（原点）'];
    const h = ['最大 $r$、最小 $-|b|$（端）', '最大 $r$、最小 $-r$（両方とも端）', '最大 $|b|$（端）、最小 $-r$', 'いつも $0$'];
    const f = ['$|\\alpha|<\\pi/2$', '$\\alpha=\\pi/2$ か $-\\pi/2$', '$|\\alpha|>\\pi/2$', '$\\alpha$ は決まらない'];
    return w.map((x, i) => ({ when: x, then: (s.mode === 'rng' ? h : f)[i], on: i === k })).filter((c, i) => i < 3 || k === 3);
  },
  questions: [
    { q: '高さ $2$ の $\\sin$ の波と、高さ $1.5$ の $\\cos$ の波を縦に足す。できる形は、でこぼこした波か、きれいな1つの波か。山の高さは $3.5$ になるか。ノートに形をかいて予想しよう。', set: { form: 'free', a: 2, b: 1.5, n: 2, mode: 'hide' },
      a: '周期が $2\\pi$ のままの、きれいな<b>1つの波</b>になる。山の高さは $3.5$ ではなく $2.5$。2つの波は山になる $\\theta$ がずれているので、山どうしがそのまま重なることはない。$2.5$ は点 $(2,\\ 1.5)$ と原点の距離 $\\sqrt{2^2+1.5^2}$ である。', show: { form: 'free', a: 2, b: 1.5, n: 2, mode: 'all' } },
    { q: '$a=2$ のまま、$b$ を $2$ から $-2$ まで減らしていく。波の高さ $r$ と、波の左右の位置は、それぞれどう変わるだろう。左の図の $\\mathrm{P}$ の動きから予想しよう。', set: { form: 'free', a: 2, b: 2, n: 2, mode: 'all' },
      a: '$\\mathrm{P}$ は縦の直線の上を下りる。$\\mathrm{OP}$ は $2\\sqrt2$ から縮み、$b=0$ で最短の $2$ になり、また $2\\sqrt2$ まで伸びる。だから $r$ は<b>減ってから増える</b>。一方 $\\mathrm{OP}$ の向き $\\alpha$ は $\\dfrac{\\pi}{4}$ から $-\\dfrac{\\pi}{4}$ まで減り続けるので、波は<b>右へ動き続ける</b>。', show: { form: 'free', a: 2, b: -2, n: 2, mode: 'all' } },
    { q: '$\\mathrm{P}$ が $(2,\\ 2)$ のときも $(-2,\\ -2)$ のときも $\\dfrac{b}{a}=1$ である。では、2つの波は同じだろうか。', set: { form: 'free', a: 2, b: 2, n: 2, mode: 'all' },
      a: '同じではない。$\\alpha$ は $\\dfrac{\\pi}{4}$ と $-\\dfrac{3\\pi}{4}$ で、$\\pi$ だけちがう。高さは等しいが、山と谷が入れかわった波になる。$\\tan\\alpha=\\dfrac{b}{a}$ だけでは $\\alpha$ は決まらず、$\\mathrm{P}$ がどの象限にあるかを見る必要がある。', show: { form: 'free', a: -2, b: -2, n: 2, mode: 'all' } },
    { q: '$\\theta$ を $0\\leqq\\theta\\leqq\\pi$ に限ると、最大値が $r$ に届くときと届かないときがある。$\\mathrm{P}$ がどこにあれば届くだろう。「結果をかくす」を押してから考えよう。', set: { form: 'free', a: 2, b: 1.5, n: 2, mode: 'rng' },
      a: '$\\mathrm{P}$ が $y$ 軸より右か、$y$ 軸の上（$a\\geqq0$）のとき届く。$\\mathrm{Q}$ は $\\mathrm{P}$ から左回りに<b>半周</b>だけ動く。右側から出発すれば円のいちばん上を通るが、左側から出発すると通らない。このとき最大になるのは範囲の端で、最大値は $|b|$ になる。', show: { form: 'free', a: -2, b: 1.5, n: 2, mode: 'rng' } }
  ],
  explain: `<h3>足した波は、回る点の高さ</h3><p>点 $\\mathrm{P}(a,\\ b)$ を、原点のまわりに $\\theta$ だけ回した点を $\\mathrm{Q}$ とする。$\\mathrm{OP}=r$、$\\mathrm{OP}$ の向きの角を $\\alpha$ とすると、$\\mathrm{Q}$ の向きは $\\theta+\\alpha$ なので、高さは $r\\sin(\\theta+\\alpha)$。加法定理で開くと</p>
<p>$r\\sin(\\theta+\\alpha)=r\\cos\\alpha\\cdot\\sin\\theta+r\\sin\\alpha\\cdot\\cos\\theta$</p><p>ここで $r\\cos\\alpha=a,\\ r\\sin\\alpha=b$ だから、</p>
<p>$a\\sin\\theta+b\\cos\\theta=\\sqrt{a^2+b^2}\\,\\sin(\\theta+\\alpha)$</p><p>つまり、周期の同じ2つの波の和は、いつも1つの波になる。高さは $r$、位置は $r\\sin\\theta$ の波を左へ $\\alpha$ だけ動かしたもの（$\\alpha<0$ なら右へ動く）。</p>
<h3>手順</h3><ul><li><b>$\\sin$ の係数を $x$ 座標、$\\cos$ の係数を $y$ 座標</b>にして点 $\\mathrm{P}$ をとる。</li><li>$\\mathrm{OP}$ の長さが $r$、向きが $\\alpha$。</li><li>最大・最小、方程式、不等式では、$\\theta$ の範囲を <b>$\\theta+\\alpha$ の範囲</b>に直してから考える。</li></ul>
<h3>$0\\leqq\\theta\\leqq\\pi$ での最大・最小</h3>
<table><tr><th>場合</th><th>最大値</th><th>最小値</th></tr><tr><td>$a>0$</td><td>$r$</td><td>$-|b|$（端）</td></tr><tr><td>$a=0$</td><td>$|b|=r$（端）</td><td>$-|b|=-r$（端）</td></tr><tr><td>$a<0$</td><td>$|b|$（端）</td><td>$-r$</td></tr></table>
<p>端の値は、$\\theta=0$ で $b$、$\\theta=\\pi$ で $-b$。公式として覚えるより、$\\mathrm{Q}$ が動く半円を図で見るのがよい。</p>
<h3>つまずきやすい所</h3><ul><li>$\\sin\\theta$ の係数が $a$（横）。式の順番が $b\\cos\\theta+a\\sin\\theta$ でも、横は $\\sin$ の係数。</li><li>$\\tan\\alpha=\\dfrac ba$ だけで決めない。$a<0$ のとき、$\\mathrm{P}$ は左側にある。</li><li>「最大値は $r$」と言えるのは、$\\theta+\\alpha$ が $\\dfrac{\\pi}{2}$（に $2\\pi$ の整数倍を足した角）を通るときだけ。</li></ul>`,
  exercises: [
    { level: '基本', q: '次の式を $r\\sin(\\theta+\\alpha)$ の形に直せ。ただし $r>0,\\ -\\pi<\\alpha\\leqq\\pi$ とする。<br>(1) $3\\sin\\theta-\\sqrt3\\cos\\theta$　(2) $-\\sin\\theta+\\cos\\theta$', hint: '点 $(3,\\ -\\sqrt3)$ と点 $(-1,\\ 1)$ をかく。',
      a: '<p>(1) 点 $(3,\\ -\\sqrt3)$ は右下。$r=\\sqrt{9+3}=2\\sqrt3$、向きは $-\\dfrac{\\pi}{6}$。よって $2\\sqrt3\\sin\\left(\\theta-\\dfrac{\\pi}{6}\\right)$。</p><p>(2) 点 $(-1,\\ 1)$ は左上。$r=\\sqrt2$、向きは $\\dfrac{3\\pi}{4}$。よって $\\sqrt2\\sin\\left(\\theta+\\dfrac{3\\pi}{4}\\right)$。</p>', show: { form: 'free', a: -1, b: 1, n: 2, mode: 'all' } },
    { level: '基本', q: '$0\\leqq\\theta<2\\pi$ のとき、$y=2\\sin\\theta-\\sqrt5\\cos\\theta+1$ の最大値と最小値を求めよ。', hint: '$\\alpha$ がきれいな角でなくても、最大値・最小値は求められる。',
      a: '<p>$r=\\sqrt{4+5}=3$ なので $y=3\\sin(\\theta+\\alpha)+1$（$\\alpha$ は点 $(2,\\ -\\sqrt5)$ の向きの角）。</p><p>$\\theta$ が1周すると $\\theta+\\alpha$ も1周するので、$\\sin(\\theta+\\alpha)$ は $-1$ から $1$ までのすべての値をとる。最大値 $4$、最小値 $-2$。</p>' },
    { level: '標準', q: '$0\\leqq\\theta\\leqq\\pi$ のとき、$y=-\\sqrt3\\sin\\theta+3\\cos\\theta$ の最大値と最小値、およびそのときの $\\theta$ を求めよ。', hint: '$\\theta+\\alpha$ の範囲を求め、その範囲に $\\dfrac{\\pi}{2}$ が入るかを確かめる。',
      a: '<p>点 $(-\\sqrt3,\\ 3)$ は左上で、$r=2\\sqrt3$、$\\alpha=\\dfrac{2\\pi}{3}$。よって $y=2\\sqrt3\\sin\\left(\\theta+\\dfrac{2\\pi}{3}\\right)$。</p><p>$\\dfrac{2\\pi}{3}\\leqq\\theta+\\dfrac{2\\pi}{3}\\leqq\\dfrac{5\\pi}{3}$ で、この範囲に $\\dfrac{\\pi}{2}$ は入らず、$\\dfrac{3\\pi}{2}$ は入る。</p><p>最大値は $3$（$\\theta=0$）、最小値は $-2\\sqrt3$（$\\theta=\\dfrac{5\\pi}{6}$）。</p><p>（図は、式を $\\sqrt3$ で割った $-\\sin\\theta+\\sqrt3\\cos\\theta$。高さは $\\sqrt3$ 分の1になるが、$\\theta$ の値は同じ。）</p>', show: { form: 'u', n: 0, mode: 'rng' } },
    { level: '標準', q: '$0\\leqq\\theta<2\\pi$ のとき、次の方程式と不等式を解け。<br>(1) $\\sin\\theta-\\sqrt3\\cos\\theta=\\sqrt2$　(2) $\\sin\\theta-\\sqrt3\\cos\\theta\\leqq\\sqrt2$', hint: '合成すると $2\\sin\\left(\\theta-\\dfrac{\\pi}{3}\\right)$。$\\theta-\\dfrac{\\pi}{3}$ の範囲に注意する。',
      a: '<p>(1) $\\sin\\left(\\theta-\\dfrac{\\pi}{3}\\right)=\\dfrac{1}{\\sqrt2}$。</p><p>$-\\dfrac{\\pi}{3}\\leqq\\theta-\\dfrac{\\pi}{3}<\\dfrac{5\\pi}{3}$ なので、$\\theta-\\dfrac{\\pi}{3}=\\dfrac{\\pi}{4},\\ \\dfrac{3\\pi}{4}$。よって $\\theta=\\dfrac{7\\pi}{12},\\ \\dfrac{13\\pi}{12}$。</p><p>(2) (1)の2つの角の間では左辺が $\\sqrt2$ より大きい。よって $0\\leqq\\theta\\leqq\\dfrac{7\\pi}{12},\\ \\dfrac{13\\pi}{12}\\leqq\\theta<2\\pi$。</p>' },
    { level: '発展', q: '$k$ は定数とする。$y=k\\sin\\theta+2\\cos\\theta\\ (0\\leqq\\theta\\leqq\\pi)$ の最大値を $k$ で表せ。また、最大値が $3$ となる $k$ の値を求めよ。', hint: '点 $(k,\\ 2)$ から左回りに半周する点が、円のいちばん上を通るかどうか。',
      a: '<p>点 $(k,\\ 2)$ の向きの角を $\\alpha$ とすると $0<\\alpha<\\pi$ で、$\\theta+\\alpha$ は $\\alpha$ から $\\alpha+\\pi$ まで動く。</p><p>$k\\geqq0$ のとき：$0<\\alpha\\leqq\\dfrac{\\pi}{2}$ なので $\\dfrac{\\pi}{2}$ を通り、最大値は $\\sqrt{k^2+4}$。</p><p>$k<0$ のとき：$\\dfrac{\\pi}{2}<\\alpha<\\pi$ なので $\\dfrac{\\pi}{2}$ を通らない。$\\theta=0$ で最大になり、最大値は $2$。</p><p>最大値が $3$ になるのは $k\\geqq0$ のときだけで、$\\sqrt{k^2+4}=3$ から $k=\\sqrt5$。</p>', show: { form: 'free', a: -2, b: 2, n: 0, mode: 'rng' } }
  ]
});
})();
