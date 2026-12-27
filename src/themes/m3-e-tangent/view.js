(() => {
const { C, num } = MA, M = MA.math['m3-e-tangent'];
const base = s => s.mode === 'seq' ? M.base(s.n) : s.pick === 'e' ? M.E : s.a;
const aT = s => s.pick === 'e' ? 'e' : num(s.a), n3 = v => num(v, 3), n4 = v => num(v, 4);
const eq = (v, d = 3) => (Math.abs(v - MA.round(v, d)) < 1e-10 ? '=' : '\\fallingdotseq ') + num(v, d);
const lin = s => s.mode === 'line' || s.mode === 'seq', isBase = s => s.mode === 'line' || s.mode === 'rate';
const V = { line: { x: [-2.3, 3.2], y: [-1.05, 4.5] }, rate: { x: [-2.1, 2.1], y: [-1.1, 4.9] }, touch: { x: [-3.4, 2.4], y: [-.75, 4.85], equal: true }, seq: { x: [-.9, 1.35], y: [-.18, 2.4] } };
/** 点(px,py)を通る傾き k の直線の、枠の上端か右端に近い点（名前を置く所） */
const end = (v, px, py, k, r = .1) => { const Y = v.y[1] - (v.y[1] - v.y[0]) * r, X = v.x[1] - (v.x[1] - v.x[0]) * r, x = Math.min(X, px + (Y - py) / k); return [x, py + k * (x - px)]; };
MA.define({
  id: 'm3-e-tangent', subject: '3', unit: '微分法',
  title: '指数関数の接線と e',
  lead: '底 $a$ を動かして、曲線 $y=a^x$ が直線 $y=x+1$ と<b>交わらずに触れるだけ</b>になる瞬間をさがそう。',
  params: [
    { key: 'mode', type: 'choice', label: '調べ方', init: 'line', options: [['line', '底 $a$ を動かす'], ['rate', '平均変化率'], ['touch', '接点を動かす'], ['seq', '$n$ で底を作る']] },
    { key: 'a', label: '$a$', name: 'a', min: 1.7, max: 4.5, step: .02, init: 2, marks: [2, 3, 4], when: s => isBase(s) && s.pick === 'free' },
    { key: 'h', label: '$h$', name: 'h', min: -1, max: 1, step: .05, init: .8, marks: [-1, 0, 1], when: s => s.mode === 'rate' },
    { key: 'pick', type: 'choice', label: '底', init: 'free', options: [['free', 'スライダーの $a$'], ['e', 'ちょうど $e$']], when: isBase },
    { key: 't', label: '$t$（接点の $x$ 座標）', name: 't', min: -2, max: 1.5, step: .05, init: .5, marks: [-1, 0, 1], when: s => s.mode === 'touch' },
    { key: 'tri', type: 'toggle', label: '接線・$x$ 軸・縦線の三角形をかく', init: false, when: s => s.mode === 'touch' },
    { key: 'n', label: '$n$', name: 'n', min: 1, max: 20, step: 1, init: 2, marks: [1, 5, 10, 20], when: s => s.mode === 'seq' }
  ],
  layout: 'row',
  plots: [
    { ratio: .54, view: s => V[s.mode], draw(g, s) {
      const v = V[s.mode];
      if (s.mode === 'touch') {
        const r = M.touch(s.t), k = s.t, P = [k, r.y], T = [r.foot, 0], F = [k, 0];
        g.grid({ step: [1, 1] }).axes();
        if (s.tri) g.poly([T, F, P], { fill: C.gold, fop: .22, close: true, color: C.gold, w: 2 }).angle(F, T, P, { right: true, color: C.gold });
        g.fn(x => Math.exp(x), { w: 5 }).fn(x => r.m * x + r.b, { color: C.max, w: 3.5 });
        g.seg(F, P, { color: s.tri ? C.gold : C.gray, w: s.tri ? 5 : 2, dash: !s.tri });
        if (s.tri) { g.seg(T, F, { color: C.gold, w: 5 }); g.text(k, r.y / 2, `高さ ${n3(r.y)}`, { color: C.gold, bold: true, dir: 'e', gap: 8 }); g.text(k - .5, 0, '1', { color: C.gold, bold: true, dir: 's', gap: 6 }); }
        g.text(-2.75, Math.exp(-2.75), 'y=e^{x}', { color: C.main, bold: true, dir: 'n', gap: 8 });
        g.pt(...F, { color: C.gray, r: 5, label: 'H', dir: 'se' }).pt(...T, { color: C.max, r: 7, label: 'T', bold: true, dir: 'nw' }).pt(...P, { color: C.accent, r: 9, label: 'P', bold: true, dir: 'nw' });
        return;
      }
      const a = base(s), k = M.slope(a), f = x => M.f(a, x), name = s.mode === 'seq' ? `y=${n3(a)}^{x}` : `y=${aT(s)}^{x}`;
      g.grid({ step: s.mode === 'seq' ? [.5, .5] : [1, 1] }).axes(s.mode === 'seq' ? { xticks: [[-.5, '-0.5'], [.5, '0.5'], [1, '1']], yticks: [[.5, '0.5'], [1, '1'], [1.5, '1.5'], [2, '2']] } : { xticks: [-2, -1, 1, 2, 3].filter(i => i > v.x[0] && i < v.x[1]).map(i => [i, String(i)]), yticks: [-1, 1, 2, 3, 4].map(i => [i, String(i)]) });
      if (lin(s)) {
        const q = M.other(a); if (q !== null) g.area(f, x => x + 1, Math.min(0, q), Math.max(0, q), { fill: C.min, fop: .3 });
        if (s.mode === 'line') g.fn(x => k * x + 1, { color: C.max, w: s.pick === 'e' ? 8 : 3 });
        g.fn(f, { w: 5, n: 400 }).fn(x => x + 1, { color: C.sub, w: 3, dash: true });
        s.mode === 'line' ? g.text(-1.55, -.55, 'y=x+1', { color: C.sub, bold: true, dir: 'se', gap: 6 }) : g.text(-.6, .4, 'y=x+1', { color: C.sub, bold: true, dir: 'se', gap: 6 });
        if (s.mode === 'line') { const p = end(v, 0, 1, k); g.text(...p, '接線', { color: C.max, bold: true, dir: k < 1 ? 'se' : 'nw', gap: 8 }); }
        if (q !== null) g.pt(q, q + 1, { color: C.min, r: 8, label: Math.abs(q) > (s.mode === 'seq' ? .04 : .12) ? 'Q' : undefined, bold: true, dir: q > 0 ? 'se' : 'nw' });
      } else {
        const r = M.rate(a, s.h), p = end(v, 0, 1, k);
        g.fn(f, { w: 5, n: 400 }).fn(x => k * x + 1, { color: C.max, w: 3 }); s.h >= 0 ? g.text(...p, '接線', { color: C.max, bold: true, dir: 'se', gap: 8 }) : g.text(Math.max(-1.55, -1.55 / k), 1 + k * Math.max(-1.55, -1.55 / k), '接線', { color: C.max, bold: true, dir: 'se', gap: 8 });
        if (r !== null) { const B = [s.h, f(s.h)]; g.fn(x => r * x + 1, { color: C.gold, w: 3, dash: true }); if (Math.abs(s.h) > .3) g.seg([0, 1], [s.h, 1], { color: C.gold, w: 3 }).seg([s.h, 1], B, { color: C.gold, w: 3 }).text(s.h / 2, 1, 'h', { color: C.gold, bold: true, dir: s.h > 0 ? 's' : 'n', gap: 6 }); g.pt(...B, { color: C.gold, r: 8, label: Math.abs(s.h) > .12 ? 'B' : undefined, bold: true, dir: s.h > 0 ? 'se' : 'nw' }); }
      }
      const x = v.x[0] + (s.mode === 'seq' ? .17 : .14) * (v.x[1] - v.x[0]); g.text(x, f(x), name, { color: C.main, bold: true, dir: 'n', gap: 8 });
      g.pt(0, 1, { color: C.accent, r: 9, label: 'A', bold: true, dir: 'nw' });
    }, handles: s => s.mode === 'touch' ? [{ x: s.t, y: Math.exp(s.t), name: '接点P', move: x => ({ t: MA.clamp(MA.round(Math.round(x * 20) / 20, 2), -2, 1.5) }) }] : [] },
    { ratio: .46, when: s => s.mode === 'line', title: '曲線の高さから直線の高さをひいた差（拡大）', view: { x: [-1.6, 2.6], y: [-.36, .66] }, draw(g, s) {
      const a = base(s), q = M.other(a), d = x => M.f(a, x) - x - 1;
      g.grid({ step: [1, .2] }).axes({ x: 'x', y: '差', xticks: [[-1, '-1'], [1, '1'], [2, '2']], yticks: [[-.2, '-0.2'], [.2, '0.2'], [.4, '0.4'], [.6, '0.6']] });
      if (q !== null) g.area(d, () => 0, Math.min(0, q), Math.max(0, q), { fill: C.min, fop: .35 });
      g.fn(d, { w: 5, n: 400 });
      if (q !== null) { g.secret(() => g.text(q / 2, d(q / 2), '曲線が下', { color: C.min, bold: true, dir: 's', gap: 10 })); g.pt(q, 0, { color: C.min, r: 8, label: Math.abs(q) > .1 ? 'Q' : undefined, bold: true, dir: q > 0 ? 'ne' : 'nw' }); }
      g.pt(0, 0, { color: C.accent, r: 9, label: 'A', bold: true, dir: 'ne' });
    } },
    { ratio: .6, when: s => s.mode === 'rate', title: '横軸 $h$：<b style="color:#8a6100">直線ABの傾き</b>', view: { x: [-1.2, 1.2], y: [-.4, 3.9] }, draw(g, s) {
      const a = base(s), k = M.slope(a), r = M.rate(a, s.h);
      g.grid({ step: [.5, 1] }).axes({ x: 'h', y: '', xticks: [[-1, '-1'], [-.5, '-0.5'], [.5, '0.5'], [1, '1']], yticks: [[1, '1'], [2, '2'], [3, '3']] }).hline(1, { color: C.sub, dash: true, w: 2.5 }).fn(h => M.rate(a, h) ?? k, { from: -1, to: 1, w: 4 });
      g.text(-1, 1, '傾き 1', { color: C.sub, bold: true, dir: k > 1.35 ? 's' : 'n', gap: 6 });
      g.pt(0, k, { color: C.max, r: 8, open: true, label: n3(k), bold: true, dir: 'nw' });
      if (r !== null) g.drop(s.h, r, { color: C.gold, y: false }).pt(s.h, r, { color: C.gold, r: 8, label: Math.abs(s.h) > .12 ? n3(r) : undefined, bold: true, dir: s.h > 0 ? 'se' : 's' });
    } },
    { ratio: .6, when: s => s.mode === 'seq', title: '横軸 $n$：底 $\\left(1+\\frac1n\\right)^n$', view: { x: [-1.6, 21.5], y: [1.82, 2.88] }, draw(g, s) {
      g.grid({ step: [5, .2] }).axes({ x: 'n', y: '', origin: [0, 1.9], xticks: [[1, '1'], [5, '5'], [10, '10'], [15, '15'], [20, '20']], yticks: [[2, '2'], [2.2, '2.2'], [2.4, '2.4'], [2.6, '2.6'], [2.8, '2.8']] });
      g.secret(() => g.hline(M.E, { color: C.max, dash: true, w: 3 }).text(3, M.E, 'e', { color: C.max, bold: true, dir: 'n', gap: 6, size: 1.2 }));
      for (let n = 1; n <= 20; n++) g.pt(n, M.base(n), { color: n <= s.n ? C.main : '#a9b4c9', r: 4.5 });
      g.seg([s.n, 1.9], [s.n, M.base(s.n)], { color: C.gray, dash: true, w: 2 }).pt(s.n, M.base(s.n), { color: C.accent, r: 9, label: n3(M.base(s.n)), bold: true, dir: 'se' });
    } }
  ],
  formula: s => {
    if (s.mode === 'touch') { return `$y=e^x$ の点 $\\mathrm{P}(${num(s.t)},\\ ${s.t === 0 ? '1' : s.t === 1 ? 'e' : `e^{${num(s.t)}}`})$ での接線`; }
    if (s.mode === 'seq') return s.n === 1 ? '$a=\\left(1+\\dfrac11\\right)^1=2$' : `$a=\\left(1+\\dfrac{1}{${s.n}}\\right)^{${s.n}}${eq(M.base(s.n))}$`;
    return s.mode === 'line' ? `$y=${aT(s)}^x$ と $y=x+1$` : `$y=${aT(s)}^x$、$\\dfrac{${aT(s)}^h-1}{h}$`;
  },
  readout: s => {
    if (s.mode === 'touch') { const r = M.touch(s.t); return [['接点 P の高さ', `$${n3(r.y)}$`, C.accent], ['接線の傾き', `$${n3(r.m)}$`, C.max], ['接点 P の $x$ 座標', `$${num(s.t)}$`, C.gray], ['接線と $x$ 軸の交点 T', `$x=${num(r.foot)}$`, C.max]]; }
    const a = base(s), k = M.slope(a), q = M.other(a), K = ['A での接線の傾き', `$${k === 1 ? '1' : n4(k)}$`, C.max];
    if (s.mode === 'rate') { const r = M.rate(a, s.h), w = h => `$${n4(M.rate(a, h))}$`; return [...(s.pick === 'e' ? [['底', '$e=2.71828\\cdots$', C.main]] : []), [`直線ABの傾き（$h=${num(s.h)}$）`, r === null ? '$\\dfrac00$ となり定まらない' : `$${n4(r)}$`, C.gold], ['$h=0.1$ / $-0.1$', `${w(.1)} / ${w(-.1)}`], ['$h=0.001$ / $-0.001$', `${w(.001)} / ${w(-.001)}`], K]; }
    const Q = ['A 以外の共有点 Q', q === null ? 'ない（A で接する）' : `$(${n3(q)},\\ ${n3(q + 1)})$`, C.min];
    return s.mode === 'seq' ? [Q, K, ['$n=100$ なら', `$a\\fallingdotseq ${n4(M.base(100))}$`], ['$n=10000$ なら', `$a\\fallingdotseq ${n4(M.base(1e4))}$`]] : [...(s.pick === 'e' ? [['底', '$e=2.71828\\cdots$', C.main]] : []), K, Q];
  },
  cases: s => {
    const W = ['傾き $<1$', '傾き $=1$', '傾き $>1$'];
    if (s.mode === 'touch') { const c = Math.abs(s.t) < 1e-9 ? 1 : s.t < 0 ? 0 : 2; return { groups: [{ title: '場合分けの現在地：接線の傾き', items: ['P は点 $(0,1)$ より左', 'P は点 $(0,1)$', 'P は点 $(0,1)$ より右'].map((x, i) => ({ when: W[i], then: x, on: i === c })) }] }; }
    const c = M.side(base(s)) + 1, T = s.mode === 'rate' ? ['$a<e$', '$a=e$', '$a>e$'] : ['$a<e$：A の右でもう1度交わる', '$a=e$：A で接するだけ', '$a>e$：A の左でもう1度交わる'];
    return { groups: [{ title: '場合分けの現在地：A での接線の傾き', items: T.map((x, i) => ({ when: W[i], then: x, on: i === c })) }] };
  },
  questions: [
    { q: '$y=2^x$ と $y=3^x$ の、点 $\\mathrm{A}(0,1)$ での接線は、直線 $y=x+1$ より急だろうか、ゆるやかだろうか。予想してから確かめ、傾きがちょうど $1$ になる底を小数第2位の幅まではさみこもう。そのような底が<b>1つしかない</b>といえるのはなぜか。', set: { mode: 'line', pick: 'free', a: 2 },
      a: '$a=2$ ではゆるやか（傾き約 $0.693$）、$a=3$ では急（約 $1.099$）。$a=2.70$ で約 $0.993$、$a=2.72$ で約 $1.0006$ なので、求める底は $2.70$ と $2.72$ の間にある。<br>底を大きくすると、曲線は A の右で高く、左で低くなり、A での傾きは増え続ける。だから $1$ を通るのは1回だけ。この底が $e=2.71828\\cdots$。', show: { mode: 'line', pick: 'e' } },
    { q: '$a$ を $2$ から $4$ まで大きくすると、直線 $y=x+1$ との共有点 Q はどう動くだろう。Q が A に重なるとき、直線と曲線の関係はどうなっているか。「結果をかくす」を押し、2枚目の図の色のついた部分にも注目して考えよう。', set: { mode: 'line', pick: 'free', a: 2 },
      a: 'Q は $(1,2)$ から左へ進み、$a=e$ で A に重なり、A の左側へぬけて $a=4$ で $\\left(-\\frac12,\\frac12\\right)$ に来る。<br>$a\\ne e$ では、A と Q の間で曲線が直線の<b>下</b>へもぐる。重なった瞬間はもぐる部分が消え、直線は曲線に接する。このとき $e^x\\geqq x+1$ がすべての $x$ で成り立つ。', show: { mode: 'line', pick: 'e' } },
    { q: '$y=e^x$ の接点 P を右へ $1$ 動かすと、接線と $x$ 軸の交点 T はどれだけ動くだろう。P を動かして、P と T の位置に<b>いつも</b>成り立つ関係を見つけ、三角形をかいて理由を考えよう。', set: { mode: 'touch', t: -1, tri: false },
      a: 'T もちょうど $1$ 動く。T はいつも P の真下 H の $1$ つ左にある。<br>接線の傾きは $\\dfrac{\\mathrm{PH}}{\\mathrm{TH}}$。$y=e^x$ では「傾き＝高さ PH」だから $\\mathrm{TH}=1$。逆にいうと、$1$ つ左の点と結ぶだけで接線がひける。', show: { mode: 'touch', t: 1, tri: true } },
    { q: '底を $a=\\left(1+\\frac1n\\right)^n$ にすると、曲線 $y=a^x$ は直線 $y=x+1$ 上のどの点を通るだろう。$n$ を大きくしたときの点 Q の行き先から、$a$ が近づく値を説明しよう。$n=-2$ とした底なら $e$ より大きいか、小さいか。「結果をかくす」を押してから考えよう。', set: { mode: 'seq', n: 1 },
      a: '$x=\\frac1n$ を代入すると $a^{\\frac1n}=1+\\frac1n$ なので、$\\mathrm{Q}\\left(\\frac1n,\\ 1+\\frac1n\\right)$ を通る。$n\\to\\infty$ で Q は A に近づき、交わる直線は接線に変わるから、$a$ は $e$ に近づく。Q が A の右にある間は $a<e$。<br>$n=-2$ なら $a=\\left(\\frac12\\right)^{-2}=4$ で、Q は A の左の $\\left(-\\frac12,\\frac12\\right)$。だから $e$ より大きい。', show: { mode: 'seq', n: 20 } }
  ],
  explain: `<h3>$e$ は「A での傾きが1になる底」</h3><p>$y=a^x$ の点 $(0,1)$ での接線の傾きは、2点を結ぶ直線の傾きの極限 $\\displaystyle\\lim_{h\\to0}\\frac{a^h-1}{h}$。この値は底で決まり、$a$ が大きいほど大きい。ちょうど $1$ になる底を $e$ と定めるので、</p><p>$$\\lim_{h\\to0}\\frac{e^h-1}{h}=1$$</p>
<h3>1点の傾きから、すべての点の傾きへ</h3><p>$x=t$ での傾きは $\\displaystyle\\lim_{h\\to0}\\frac{e^{t+h}-e^t}{h}=e^t\\cdot\\lim_{h\\to0}\\frac{e^h-1}{h}=e^t$。だから $(e^x)'=e^x$、つまり<b>傾きはその点の高さに等しい</b>。接線 $y-e^t=e^t(x-t)$ で $y=0$ とすると $x=t-1$ となり、いつも接点の1つ左で $x$ 軸と交わる。</p>
<h3>$\\left(1+\\frac1n\\right)^n$ とのつながり</h3><p>$y=a^x$ が直線 $y=x+1$ 上の点 $(h,\\ 1+h)$ を通る条件は $a^h=1+h$、すなわち $a=(1+h)^{\\frac1h}$。$h\\to0$ とすると、交点が $(0,1)$ に重なって直線は接線になるから $\\displaystyle\\lim_{h\\to0}(1+h)^{\\frac1h}=e$。$h=\\frac1n$ とおけば $\\displaystyle\\lim_{n\\to\\infty}\\left(1+\\frac1n\\right)^n=e$。</p>
<table><tr><th>底</th><th>A での傾き $\\log a$</th><th>$y=x+1$ との共有点</th></tr><tr><td>$1<a<e$</td><td>$1$ より小</td><td>A と、その右の点</td></tr><tr><td>$a=e$</td><td>$1$</td><td>A だけ（接する）</td></tr><tr><td>$a>e$</td><td>$1$ より大</td><td>A と、その左の点</td></tr></table>
<h3>つまずきやすい所</h3><ul><li>「$1+\\frac1n$ は $1$ に近づくから、何乗しても $1$」は誤り。底が $1$ に近づくのと同時に指数が限りなく大きくなる。</li><li>「傾き＝高さ」は底が $e$ のときだけ。$y=a^x$ では $(a^x)'=a^x\\log a$ で、高さの $\\log a$ 倍になる。</li><li>$x$ 軸は漸近線。接線は $x$ 軸と交わるが、曲線は交わらない。</li></ul>`,
  exercises: [
    { level: '基本', q: '曲線 $y=e^x$ 上の $x=2$ の点における接線の方程式と、その接線が $x$ 軸と交わる点の座標を求めよ。', hint: '傾きは接点の高さと同じ。',
      a: '接点は $(2,\\ e^2)$、傾きは $e^2$。$y-e^2=e^2(x-2)$ より $y=e^2x-e^2$。$y=0$ とすると $x=1$ なので、交点は $(1,0)$。接点の1つ左になっている。', show: { mode: 'touch', t: 1.5, tri: true } },
    { level: '基本', q: '次の極限を求めよ。<br>(1) $\\displaystyle\\lim_{h\\to0}\\frac{e^{3h}-1}{h}$　(2) $\\displaystyle\\lim_{n\\to\\infty}\\left(1+\\frac2n\\right)^n$', hint: '(1) $3h=k$、(2) $\\dfrac2n=k$ とおき、知っている形を作る。',
      a: '(1) $3h=k$ とおくと $\\displaystyle 3\\cdot\\lim_{k\\to0}\\frac{e^k-1}{k}=3$。<br>(2) $\\dfrac2n=k$ とおくと $n=\\dfrac2k$ で、$\\displaystyle\\lim_{k\\to+0}\\left\\{(1+k)^{\\frac1k}\\right\\}^2=e^2$。' },
    { level: '標準', q: '原点から曲線 $y=e^x$ にひいた接線の方程式と、接点の座標を求めよ。', hint: '接点の $x$ 座標を $t$ とおく。$x$ 軸との交点が原点になるのはいつか。',
      a: '接線 $y-e^t=e^t(x-t)$ が $(0,0)$ を通るので $-e^t=-te^t$。$e^t\\ne0$ だから $t=1$。接線は $y=ex$、接点は $(1,\\ e)$。', show: { mode: 'touch', t: 1, tri: true } },
    { level: '標準', q: '曲線 $y=2^x$ 上の $x=t$ の点における接線が、$x$ 軸と交わる点の $x$ 座標を $s$ とする。$t-s$ は $t$ によらず一定であることを示し、その値を求めよ。', hint: '$(2^x)\'=2^x\\log2$。',
      a: '接線は $y-2^t=2^t\\log2\\,(x-t)$。$y=0$ とし、$2^t\\ne0$ で割ると $-1=\\log2\\,(s-t)$。よって $t-s=\\dfrac{1}{\\log2}$（約 $1.44$）で一定。底が $e$ なら $\\log e=1$ なので、この差が $1$ になる。' },
    { level: '発展', q: 'すべての実数 $x$ について $e^x\\geqq kx$ が成り立つような、定数 $k$ の値の範囲を求めよ。', hint: '$y=kx$ は原点を通る直線。曲線に接するときの傾きと比べる。$k<0$ のときも調べる。',
      a: '$k<0$ のとき：$x=\\dfrac1k<0$ とすると、$e^x<1=kx$ となり成り立たない。<br>$k=0$ のとき：$e^x>0$ で成り立つ。<br>$k>0$ のとき：$f(x)=e^x-kx$ は $f\'(x)=e^x-k$ より $x=\\log k$ で最小値 $k(1-\\log k)$ をとる。これが $0$ 以上になるのは $\\log k\\leqq1$、すなわち $0<k\\leqq e$。<br>まとめて $0\\leqq k\\leqq e$。$k=e$ が、原点を通る接線 $y=ex$ の場合。' }
  ],
  thumb: { mode: 'line', pick: 'free', a: 2 }
});
})();
