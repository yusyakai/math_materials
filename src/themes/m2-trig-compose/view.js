(() => {
const { C, num } = MA, M = MA.math['m2-trig-compose'], { U } = M, PI = Math.PI;
const CA = C.sub, CB = C.min, CR = C.max;
/** 角を π の分数で。きれいな角でなければ null */
const ang = (v, p = '\\pi') => { const n = Math.round(v / U); if (Math.abs(v - n * U) > 1e-7) return null; if (!n) return '0'; let q = 12, k = Math.abs(n); for (const d of [2, 2, 3]) if (q % d === 0 && k % d === 0) { q /= d; k /= d; } const s = (n < 0 ? '-' : ''), t = (k === 1 ? '' : k) + p; return s + (q === 1 ? t : `\\frac{${t}}{${q}}`); };
const rt = r => { const { k, m } = M.root(r); if (m === 1) return num(k / 2); const e = k % 2 ? k : k / 2, t = `${e === 1 ? '' : e}\\sqrt{${m}}`; return k % 2 ? `\\frac{${t}}{2}` : t; };
const vt = v => (v < 0 ? '-' : '') + rt(Math.abs(v));
const co = v => Math.abs(v) === 1 ? (v < 0 ? '-' : '') : vt(v);
const rhs = z => { if (z.al === null) return '0'; const e = ang(z.al), c = co(z.r); return e === '0' ? `${c}\\sin\\theta` : `${c}\\sin\\left(\\theta${e ? (z.al > 0 ? '+' + e : e) : '+\\alpha'}\\right)`; };
/** 最大・最小をとる θ。きれいな角でなければ α で表す */
const where = (m, al) => m.at === null ? '$\\theta$ によらない' : '$\\theta=' + m.at.map(v => ang(v) ?? ang(v + al) + (al < 0 ? '+|\\alpha|' : '-\\alpha')).join(',\\ ') + '$';

function drawP(g, s) {
  const z = M.solve(s), { a, b, r, al, th } = z, px = 1 / g.kx;
  g.axes({ x: 'x', y: 'y', xticks: false, yticks: false });
  if (al === null) { g.pt(0, 0, { color: CR, r: 9 }); g.text(0, 2.6, 'P が原点に重なる（r=0）', { color: CR, bold: true }).text(0, -2.6, 'α は決まらない', { color: C.accent, bold: true }); return; }
  const Q = [r * Math.cos(al + th), r * Math.sin(al + th)], dir = t => (Math.sin(t) < -.38 ? 's' : Math.sin(t) > .38 ? 'n' : '') + (Math.cos(t) < -.38 ? 'w' : Math.cos(t) > .38 ? 'e' : '');
  g.circle([0, 0], r, { color: '#94a3b8', w: 1.8 });
  if (s.mode === 'rng') g.arc([0, 0], r, al, al + PI, { color: C.gold, w: 7 });
  g.seg([0, 0], [a, 0], { color: CA, w: 6 }).seg([a, 0], [a, b], { color: CB, w: 6 });
  {
    if (s.n) { g.arc([0, 0], Math.max(r * .56, .6), al, al + th, { color: C.gold, w: 2.6 }); const t = al + th * (s.n > 12 ? .7 : .5), h = Math.max(r * .56, .6) + 14 * px; g.text(h * Math.cos(t), h * Math.sin(t), 'θ', { fixed: true, color: C.gold, bold: true }); }
    if (s.n) g.seg([0, 0], Q, { color: CR, w: 2.4, dash: true }).seg([Q[0], 0], Q, { color: CR, w: 6, op: .75 });
  }
  g.seg([0, 0], [a, b], { color: CR, w: 4.5 });
  if (Math.abs(al) > 1e-9) { const q = Math.min(.95, r * .4); g.arc([0, 0], q, 0, al, { color: C.accent, w: 3 }); g.text((q + 13 * px) * Math.cos(al / 2), (q + 13 * px) * Math.sin(al / 2), 'α', { fixed: true, color: C.accent, bold: true }); }
  if (s.n) g.pt(...Q, { color: CR, r: 7, label: 'Q', bold: true, dir: dir(al + th) });
  g.pt(a, b, { color: C.main, r: 9, label: 'P(a, b)', bold: true, dir: dir(al) || 'e' });
  if (s.mode === 'rng') { g.pt(-a, -b, { color: C.gold, r: 6 }); }
  g.text(a / 2, b / 2, 'r', { color: CR, bold: true, dir: (b >= 0 ? 'n' : 's') + (a >= 0 ? 'w' : 'e') });
}

function drawW(g, s) {
  const z = M.solve(s), { a, b, r, al, th, A, B } = z, px = 1 / g.kx, R = s.mode === 'rng';
  if (R) g.vband(0, PI, { fop: .35 });
  g.axes({ x: 'θ', y: '', xticks: false, yticks: false }).pt(PI, 0, { r: 3, color: C.ink, label: 'π', dir: 'n' }).pt(2 * PI, 0, { r: 3, color: C.ink, label: '2π', dir: 'n' });
  g.fn(t => a * Math.sin(t), { color: CA, w: 2.4, n: 500 }).fn(t => b * Math.cos(t), { color: CB, w: 2.4, dash: true, n: 500 });
  g.secret(() => { if (R) g.fn(z.f, { color: CR, w: 2.4, op: .45, n: 500 }).fn(z.f, { from: 0, to: PI, color: CR, w: 6, n: 400 }); else g.fn(z.f, { color: CR, w: 5.5, n: 700 }); });
  if (al === null) { g.text(PI / 2, 2.6, '波が消える（いつも 0）', { color: CR, bold: true }); return; }
  // θ での縦の足し算
  const d = 4 * px * g.u;
  if (A) g.arrow([th - d, 0], [th - d, A], { color: CA, w: 4.5, head: 3 });
  if (B) g.arrow([th + d, A], [th + d, A + B], { color: CB, w: 4.5, head: 3 });
  if (!R) g.secret(() => {
    if (Math.abs(al) > 1e-9) { g.arrow([0, 0], [-al, 0], { color: C.accent, w: 5, head: 3.2 }).pt(-al, 0, { color: C.accent, r: 6 }); g.text(-al / 2, 0, al > 0 ? '左へ α' : '右へ |α|', { color: C.accent, bold: true, dir: al > 0 ? 's' : 'n' }); }
    let t = 3 * PI / 2 - al; if (t > 2 * PI - .15) t -= 2 * PI; g.arrow([t, 0], [t, -r], { color: C.ink, w: 2.6 }).text(t, -r / 2, 'r', { bold: true, dir: 'e', gap: 7 });
  });
  if (R) {
    const same = Math.abs(z.max.v - z.min.v) < 1e-9;
    if (!same) g.secret(() => { for (const t of z.max.at) g.pt(t, z.max.v, { color: C.main, r: 9, label: '最大', bold: true, dir: 'n' }); for (const t of z.min.at) g.pt(t, z.min.v, { color: C.main, r: 9, open: true, label: '最小', bold: true, dir: 's' }); });
  }
  g.pt(th, 0, { color: C.gold, r: 6 }).secret(() => g.pt(th, A + B, { color: CR, r: 7 }));
}
const snap = v => MA.clamp(Math.round(v * 2) / 2, -3, 3), free = s => s.form === 'free';
MA.define({
  id: 'm2-trig-compose', subject: '2', unit: '三角関数',
  title: '三角関数の合成',
  lead: '$\\sin$ の波と $\\cos$ の波を足すと、どんな波になるだろう。点 $\\mathrm{P}(a,\\ b)$ を動かして確かめよう。',
  problem: s => `$a,\\ b$ は定数とする。$${s.mode === 'rng' ? '{0\\leqq\\theta\\leqq\\pi}' : '{0\\leqq\\theta<2\\pi}'}$ のとき、$y=a\\sin\\theta+b\\cos\\theta$ を $r\\sin(\\theta+\\alpha)$ の形に直し、最大値と最小値を求めよ。`,
  vary: '$a,\\ b$（点 $\\mathrm{P}(a,b)$ の座標。$-3$ から $3$ まで）と、$\\theta$',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '$\\theta$ の範囲', init: 'all', options: [['all', '$0\\leqq\\theta<2\\pi$'], ['rng', '$0\\leqq\\theta\\leqq\\pi$']] },
    { key: 'form', type: 'choice', label: '$a,\\,b$', init: 'free', options: [['free', '自由'], ['p', '$\\sqrt3,\\,1$'], ['u', '$-1,\\,\\sqrt3$']] },
    { key: 'a', label: '$a$', name: 'a', min: -3, max: 3, step: .5, init: 2, marks: [-3, 0, 3], when: free },
    { key: 'b', label: '$b$', name: 'b', min: -3, max: 3, step: .5, init: 1.5, marks: [-3, 0, 3], when: free },
    { key: 'n', label: '$\\theta$', name: 'θ', min: 0, max: 24, step: 1, init: 2, marks: [[0, '0'], [6, 'π/2'], [12, 'π'], [18, '3π/2'], [24, '2π']], show: v => ang(v * U) }
  ],
  normalize: s => s.mode === 'rng' && s.n > 12 ? { n: 12 } : {},
  layout: 'row',
  plots: [
    { ratio: .56, title: '点 $\\mathrm{P}(a,\\ b)$ と、$\\mathrm{P}$ を $\\theta$ だけ回した点 $\\mathrm{Q}$', view: { x: [-4.7, 4.7], y: [-4.7, 4.7], equal: true }, draw: drawP,
      handles: s => { const [a, b] = M.ab(s); return [{ x: a, y: b, name: '点Pを動かす', move: (x, y) => ({ form: 'free', a: snap(x), b: snap(y) }) }]; } },
    { ratio: .42, title: `<b style="color:${CA}">$a\\sin\\theta$（実線）</b>＋<b style="color:${CB}">$b\\cos\\theta$（破線）</b>＝<b style="color:${CR}">太い波</b>`, view: { x: [-PI - .2, 2 * PI + .45], y: [-4.8, 4.8] }, draw: drawW,
      handles: s => [{ x: s.n * U, y: 0, name: 'θを動かす', move: x => ({ n: MA.clamp(Math.round(x / U), 0, 24) }) }] }
  ],
  readout: s => { const z = M.solve(s); return [['合成', `$y=${rhs(z)}$`, CR], ['最大値', `$${vt(z.max.v)}$（${where(z.max, z.al)}）`, C.main], ['最小値', `$${vt(z.min.v)}$（${where(z.min, z.al)}）`, C.main]]; },
  cases: s => {
    const T = s.mode === 'rng' ? '最大値と最小値' : '点 $\\mathrm{P}$ の位置と $\\alpha$', k = M.kind(...M.ab(s)), w = ['$a>0$', '$a=0,\\ b\\neq0$', '$a<0$', '$a=b=0$'];
    const h = ['最大 $r$、最小 $-|b|$（端）', '最大 $r$、最小 $-r$（両方とも端）', '最大 $|b|$（端）、最小 $-r$', 'いつも $0$'];
    const f = ['$\\mathrm{P}$ は右側。$|\\alpha|<\\frac{\\pi}{2}$', '$\\mathrm{P}$ は $y$ 軸上。$\\alpha=\\pm\\frac{\\pi}{2}$', '$\\mathrm{P}$ は左側。$|\\alpha|>\\frac{\\pi}{2}$', '$\\alpha$ は決まらない'];
    return { groups: [{ title: T, items: w.map((x, i) => ({ when: x, then: (s.mode === 'rng' ? h : f)[i], on: i === k })).filter((c, i) => i < 3 || k === 3) }] };
  },
  points: [
    '点 $\\mathrm{P}(a,b)$ をとる。$\\mathrm{OP}$ の長さが $r=\\sqrt{a^2+b^2}$、向きの角が $\\alpha$。',
    '$a\\sin\\theta+b\\cos\\theta=r\\sin(\\theta+\\alpha)$',
    '$\\alpha$ は $\\mathrm{P}$ の<b>象限</b>を見て決める（$\\tan\\alpha=\\dfrac{b}{a}$ だけでは決まらない）。',
    '最大・最小は、<b>$\\theta+\\alpha$ の範囲</b>に直してから考える。'
  ],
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
