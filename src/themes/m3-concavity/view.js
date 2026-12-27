(() => {
const { C, num } = MA, M = MA.math['m3-concavity'];
const KEY = { cubic: 'a', xexp: 'b', gauss: 'c', quartic: 'e' }, T = s => s[KEY[s.fn]], S = s => M.at(s.fn, T(s));
const UP = C.min, DN = C.max, col = v => v > 0 ? UP : DN;
// 表示する範囲：x は2枚の図で共通、y は f, f', f'' の順
const V = {
  cubic: { x: [-1.4, 3.4], y: [[-3.1, 3.6], [-4.4, 10], [-13.5, 13.5]] }, xexp: { x: [-.5, 6], y: [[-.13, .5], [-.24, .4], [-1, .22]] },
  gauss: { x: [-3.4, 3.4], y: [[-.35, 1.35], [-.85, .85], [-1.25, .75]] }, quartic: { x: [-1.6, 1.6], y: [[-.75, 3.4], [-10.5, 10.5], [-4, 23]] }
};
const TEX = {
  cubic: ['x^3-3x^2+2', '3x^2-6x', '6x-6'], xexp: ['xe^{-x}', '(1-x)e^{-x}', '(x-2)e^{-x}'],
  gauss: ['e^{-\\frac{x^2}{2}}', '-xe^{-\\frac{x^2}{2}}', '(x^2-1)e^{-\\frac{x^2}{2}}'], quartic: ['x^4', '4x^3', '12x^2']
};
const INF = { cubic: '0', xexp: '\\frac{2}{e^2}', gauss: '\\frac{1}{\\sqrt{e}}' }; // 変曲点の y 座標
// 増減と凹凸の4つの矢印（曲がり方がそのまま形になる）
const ARW = [['M3 19C16 19 23 14 25 4', '25 1 20 8 29 8.5'], ['M3 20C5 10 12 5 25 5', '29 5 21.5 .5 21.5 9.5'], ['M3 3C5 13 12 18 25 18', '29 18 21.5 13.5 21.5 22.5'], ['M3 4C16 4 23 9 25 19', '25 22.5 20 15 29 14.5']];
const arw = i => `<svg viewBox="0 0 32 23" style="height:1.15em;width:1.6em;vertical-align:-.2em" aria-hidden="true"><path d="${ARW[i][0]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><polygon points="${ARW[i][1]}" fill="currentColor"/></svg>`;
const conv = v => v > 0 ? '下に凸' : '上に凸';
const edge = r => r.infl ? '変曲点' : r.ext ? `${r.ext === 'max' ? '極大' : '極小'}（${conv(r.left)}）` : '';
const split = k => M.pieces(k, ...V[k].x);
MA.define({
  id: 'm3-concavity', subject: '3', unit: '微分法の応用',
  title: '曲線の凹凸と変曲点',
  lead: '接点を動かして、曲線が接線の<b>どちら側</b>にあるか、接線の<b>傾きがどう変わっていくか</b>を見よう。',
  problem: s => `関数 $f(x)=${TEX[s.fn][0]}$ の増減と、曲線 $y=f(x)$ の凹凸を調べよ。変曲点があれば、その座標を求めよ。`,
  vary: s => `$t$（接点 $\\mathrm{P}$ の $x$ 座標）を $${num(M.F[s.fn].lo)}$ から $${num(M.F[s.fn].hi)}$ まで`,
  params: [
    { key: 'fn', type: 'choice', pick: true, label: '関数', init: 'cubic', options: [['cubic', '$x^3-3x^2+2$'], ['xexp', '$xe^{-x}$'], ['gauss', '$e^{-x^2/2}$'], ['quartic', '$x^4$']] },
    { key: 'a', label: '$t$', name: 't', min: -1, max: 3, step: .1, init: .3, marks: [0, 1, 2], when: s => s.fn === 'cubic' },
    { key: 'b', label: '$t$', name: 't', min: .5, max: 5.5, step: .1, init: 1.4, marks: [1, 2], when: s => s.fn === 'xexp' },
    { key: 'c', label: '$t$', name: 't', min: -3, max: 3, step: .1, init: -1.6, marks: [-1, 0, 1], when: s => s.fn === 'gauss' },
    { key: 'e', label: '$t$', name: 't', min: -1.3, max: 1.3, step: .1, init: -.8, marks: [0], when: s => s.fn === 'quartic' },
    { key: 'd', type: 'choice', label: '下の図', init: 1, options: [[1, "$f'(x)$"], [2, "$f''(x)$"]] },
    { key: 'tr', type: 'toggle', label: '通ってきた接線を残す', init: false },
    { key: 'mk', type: 'toggle', label: '凹凸で色分けし、極値と変曲点を示す', init: false }
  ],
  layout: 'col',
  plots: [
    { ratio: .57, title: `曲線と接線。<b style="color:${UP}">緑</b>は曲線が接線の上、<b style="color:${DN}">橙</b>は下`, view: s => ({ x: V[s.fn].x, y: V[s.fn].y[0] }), draw(g, s) {
      const k = s.fn, F = M.F[k], r = S(s), t = r.t, { f } = F;
      g.axes({ xticks: false, yticks: false });
      if (s.mk) F.infl.forEach(x => g.vline(x, { color: C.sub, dash: true, w: 1.6 }));
      g.seg([t, g.y0], [t, g.y1], { color: C.gray, dash: true, w: 1.6 });
      const half = (m, px) => px / Math.hypot(g.kx, m * g.ky);
      if (s.tr) for (const x of MA.range(F.lo, F.hi, (F.hi - F.lo) / 20)) if (x < t - 1e-9) { const m = F.d1(x), h = half(m, 46 * g.u); g.seg([x - h, f(x) - m * h], [x + h, f(x) + m * h], { color: C.accent, w: 1.5, op: .5 }); }
      M.parts(k, t).forEach(([a, b, v]) => g.area(f, r.tan, a, b, { fill: col(v), fop: .42 }));
      if (s.mk) split(k).forEach(([a, b, v]) => g.fn(f, { from: a, to: b, color: col(v), w: 4.5 })); else g.fn(f, { w: 4 });
      g.line([t, r.y], [t + 1, r.tan(t + 1)], { color: C.accent, w: 1.6 });
      const h = half(r.m, 120 * g.u); g.seg([t - h, r.tan(t - h)], [t + h, r.tan(t + h)], { color: C.accent, w: 3.6 });
      const e = t > (g.x0 + g.x1) / 2 ? -1 : 1;
      g.pt(t, r.y, { color: C.accent, r: 8, label: 'P', bold: true, dir: r.right > 0 ? 's' : 'n' }).text(t, 0, 't', { color: C.accent, bold: true, dir: r.y < 0 ? 'ne' : 'se' });
      g.text(t + e * h * .9, r.tan(t + e * h * .9), "傾き f '(t)", { color: C.accent, bold: true });
      if (s.mk) {
        F.ext.forEach(([x, w]) => g.pt(x, f(x), { color: C.ink, r: 5.5, label: Math.abs(x - t) < 1e-9 ? '' : w === 'max' ? '極大' : '極小', dir: w === 'max' ? 'n' : 's' }));
        F.infl.forEach(x => g.pt(x, f(x), { color: C.sub, r: 6.5, label: '変曲点', bold: true, dir: F.d1(x) > 0 ? 'nw' : 'ne' }));
        if (F.asy) g.text(g.x1 - (g.x1 - g.x0) * .16, 0, '漸近線', { color: C.gray, dir: 'n', size: .9, gap: 16 * g.u });
      }
    }, handles: s => { const r = S(s); return [{ x: r.t, y: r.y, name: '接点', move: x => ({ [KEY[s.fn]]: x }) }]; } },
    { ratio: .47, title: '導関数のグラフ（太線は通ってきた所）', view: s => ({ x: V[s.fn].x, y: V[s.fn].y[s.d] }), draw(g, s) {
      const k = s.fn, F = M.F[k], r = S(s), t = r.t, f = s.d === 1 ? F.d1 : F.d2, v = f(t);
      g.axes({ xticks: false, yticks: false, y: s.d === 1 ? "f '(x)" : "f ''(x)" });
      if (s.mk) F.infl.forEach(x => g.vline(x, { color: C.sub, dash: true, w: 1.6 }));
      g.seg([t, g.y0], [t, g.y1], { color: C.gray, dash: true, w: 1.6 });
      if (s.d === 2) split(k).forEach(([a, b, q]) => { const l = Math.max(a, F.lo), h = Math.min(b, t); g.area(f, null, l, h, { fill: col(q), fop: .3 }); });
      g.fn(f, { color: '#93a4c3', w: 2.2 });
      split(k).forEach(([a, b, q]) => g.fn(f, { from: Math.max(a, F.lo), to: Math.min(b, t), w: 5, color: col(q) }));
      if (s.d === 1 && !r.infl && r.s2) { const n = 62 * g.u / Math.hypot(g.kx, r.c * g.ky); g.arrow([t, v], [t + n, v + r.c * n], { color: col(r.s2), w: 3 }); }
      const dn = f(t + .01) < f(t - .01); // 曲線と矢印のない側に文字を置く
      g.pt(t, v, { color: C.accent, r: 8, label: `f ${s.d === 1 ? "'" : "''"}(t)`, bold: true, dir: v < 0 ? (dn ? 'sw' : 'se') : (dn ? 'ne' : 'nw') });
      if (s.mk) F.infl.forEach(x => Math.abs(x - t) > 1e-9 && g.pt(x, f(x), { color: C.sub, r: 6 }));
    } }
  ],
  formula: s => `$${s.d === 1 ? "f'" : "f''"}(x)=${TEX[s.fn][s.d]}$`,
  readout: s => { const r = S(s), L = M.F[s.fn].infl; return [
    ["$f'(t)$", `$${num(r.m, 3)}$（${['減少', '傾きが $0$', '増加'][r.s1 + 1]}）`, C.accent],
    ["$f''(t)$", `$${num(r.c, 3)}$（${r.s2 ? conv(r.s2) : r.infl ? '前後で符号が変わる' : '前後で符号が同じ'}）`, r.s2 ? col(r.s2) : C.gray],
    ...(s.mk ? [['変曲点', L.length ? L.map(x => `$\\left(${num(x)},\\ ${INF[s.fn]}\\right)$`).join('、') : 'なし', C.sub]] : [])]; },
  cases: s => { const r = S(s), L = [["f'>0,\\ f''>0", '増加で下に凸'], ["f'>0,\\ f''<0", '増加で上に凸'], ["f'<0,\\ f''>0", '減少で下に凸'], ["f'<0,\\ f''<0", '減少で上に凸']];
    return { groups: [{ title: '点 $\\mathrm{P}$ での増減と凹凸', items: [...L.map(([w, t], i) => ({ when: `$${w}$`, then: `${arw(i)} ${t}`, on: r.pat === i })), { when: "$f'$ か $f''$ が $0$", then: r.pat === 4 ? edge(r) : '境目の点', on: r.pat === 4 }] }] }; },
  points: [
    `$f''(x)>0$ の区間：接線の傾きが増加 → <b>下に凸</b>（曲線は接線の上側）`,
    `$f''(x)<0$ の区間：接線の傾きが減少 → <b>上に凸</b>（曲線は接線の下側）`,
    `変曲点は凹凸が入れかわる点。$f''(a)=0$ だけでなく、前後の<b>符号の変化</b>を確かめる。`,
    `増減は $f'(x)$ の符号、凹凸は $f''(x)$ の符号で決まり、組み合わせは4通り。`
  ],
  exercises: [
    { level: '基本', q: '曲線 $y=x^3-6x^2+9x-1$ の凹凸を調べ、変曲点の座標を求めよ。', hint: "$y''$ の符号が変わる所を探す。",
      a: "$y'=3x^2-12x+9$、$y''=6x-12=6(x-2)$。<br>$x<2$ で $y''<0$ だから上に凸、$x>2$ で $y''>0$ だから下に凸。<br>$x=2$ のとき $y=8-24+18-1=1$。変曲点は $(2,\\ 1)$。" },
    { level: '基本', q: '曲線 $y=x^4-6x^2+4$ の変曲点の座標をすべて求めよ。また、上に凸である $x$ の範囲を求めよ。', hint: "$y''$ を因数分解する。",
      a: "$y''=12x^2-12=12(x+1)(x-1)$。$x=\\pm1$ の前後で符号が変わる。<br>$x=\\pm1$ のとき $y=1-6+4=-1$ だから、変曲点は $(-1,\\ -1)$ と $(1,\\ -1)$。<br>$y''<0$ となる $-1<x<1$ で上に凸。" },
    { level: '標準', q: '$y=x^2e^{-x}$ の極値を求めよ。また、変曲点の $x$ 座標をすべて求めよ。', hint: '$e^{-x}>0$ なので、符号は2次式の部分だけで決まる。',
      a: "$y'=(2x-x^2)e^{-x}=-x(x-2)e^{-x}$ より、$x=0$ で極小値 $0$、$x=2$ で極大値 $\\dfrac{4}{e^2}$。<br>$y''=(x^2-4x+2)e^{-x}$。$x^2-4x+2=0$ の解は $x=2\\pm\\sqrt2$ で、どちらの前後でも $y''$ の符号が変わる。<br>変曲点の $x$ 座標は $2-\\sqrt2,\\ 2+\\sqrt2$。" },
    { level: '標準', q: '曲線 $y=\\log(x^2+4)$ の変曲点をすべて求め、それぞれの点での接線の傾きを答えよ。', hint: "$y'=\\dfrac{2x}{x^2+4}$ をもう一度微分する。",
      a: "$y''=\\dfrac{2(x^2+4)-2x\\cdot 2x}{(x^2+4)^2}=\\dfrac{2(4-x^2)}{(x^2+4)^2}$。$x=\\pm2$ の前後で符号が変わる。<br>$y=\\log 8=3\\log2$ だから、変曲点は $(-2,\\ 3\\log2)$ と $(2,\\ 3\\log2)$。<br>傾きは順に $-\\dfrac12,\\ \\dfrac12$。これは $y'$ の最小値と最大値でもある。" },
    { level: '発展', q: '曲線 $y=x^4+ax^3+6x^2$ が変曲点をもたないような定数 $a$ の値の範囲を求めよ。', hint: "$y''$ は2次式。「$0$ になる」と「符号が変わる」の違いに注意する。",
      a: "$y''=12x^2+6ax+12=6(2x^2+ax+2)$。変曲点をもたないのは、$y''$ の符号が変わらないとき、つまり $2x^2+ax+2=0$ が異なる2つの実数解をもたないとき。<br>$D=a^2-16\\leqq 0$ より $-4\\leqq a\\leqq 4$。<br>$a=\\pm4$ では $y''=12(x\\pm1)^2$（複号同順）で、$0$ になる点はあるが符号は変わらないので、範囲に含める。", show: { fn: 'quartic', e: 0, d: 2, mk: true } }
  ]
});
})();
