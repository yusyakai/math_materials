(() => {
const { C, num } = MA, M = MA.math['m3-concavity'];
const KEY = { cubic: 'a', xexp: 'b', gauss: 'c', quartic: 'e' }, T = s => s[KEY[s.fn]], S = s => M.at(s.fn, T(s));
const UP = C.min, DN = C.max, col = v => v > 0 ? UP : DN;
// 表示する範囲：x は2枚の図で共通、y は f, f', f'' の順
const V = {
  cubic: { x: [-1.4, 3.4], y: [[-3.1, 4.3], [-4.4, 10], [-13.5, 13.5]] }, xexp: { x: [-.5, 6], y: [[-.13, .5], [-.24, .4], [-1, .22]] },
  gauss: { x: [-3.4, 3.4], y: [[-.35, 1.7], [-.85, .85], [-1.25, .75]] }, quartic: { x: [-1.6, 1.6], y: [[-.75, 3.4], [-10.5, 10.5], [-4, 23]] }
};
const TEX = {
  cubic: ['x^3-3x^2+2', '3x^2-6x', '6x-6'], xexp: ['xe^{-x}', '(1-x)e^{-x}', '(x-2)e^{-x}'],
  gauss: ['e^{-\\frac{x^2}{2}}', '-xe^{-\\frac{x^2}{2}}', '(x^2-1)e^{-\\frac{x^2}{2}}'], quartic: ['x^4', '4x^3', '12x^2']
};
const INF = { cubic: '0', xexp: '\\dfrac{2}{e^2}', gauss: '\\dfrac{1}{\\sqrt{e}}' }; // 変曲点の y 座標
const VAL = { cubic: { 0: '2', 1: INF.cubic, 2: '-2' }, xexp: { 1: '\\dfrac1e', 2: INF.xexp }, gauss: { '-1': INF.gauss, 0: '1', 1: INF.gauss }, quartic: { 0: '0' } }; // 増減表に書く f(x) の値
// 増減と凹凸の4つの矢印（曲がり方がそのまま形になる）
const ARW = [['M3 19C16 19 23 14 25 4', '25 1 20 8 29 8.5'], ['M3 20C5 10 12 5 25 5', '29 5 21.5 .5 21.5 9.5'], ['M3 3C5 13 12 18 25 18', '29 18 21.5 13.5 21.5 22.5'], ['M3 4C16 4 23 9 25 19', '25 22.5 20 15 29 14.5']];
const arw = i => `<svg viewBox="0 0 32 23" style="height:1.15em;width:1.6em;vertical-align:-.2em" aria-hidden="true"><path d="${ARW[i][0]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><polygon points="${ARW[i][1]}" fill="currentColor"/></svg>`;
/** 文字の中心を画面の位置（px）で決めて置く */
const put = (g, px, py, t, o) => g.text(g.ux(px), g.uy(py), t, { fixed: true, anchor: 'm', bold: true, color: C.accent, ...o });
/** 点から、曲線の傾き m に垂直な向き（up=1 上側 / -1 下側）へ離した場所。y軸に重なるときは横へよける */
const off = (g, x, y, m, up, w, gap = 8 * g.u) => { const k = -m * g.ky / g.kx, L = Math.hypot(k, 1), r = gap + g.fs * (.48 + .5 * w * Math.abs(k) / L); let X = g.X(x) + up * k / L * r; const ax = g.X(0), h = w * g.fs / 2 + 5 * g.u; if (Math.abs(X - ax) < h) X = ax + (x < 0 ? -h : h); return [X, g.Y(y) - up * r / L]; };
/** 増減表。いまの t がいる列に色をつける */
const chart = s => {
  const k = s.fn, L = M.cols(k), now = M.colAt(k, T(s)), sg = v => `$${v > 0 ? '+' : v < 0 ? '-' : '0'}$`;
  const row = (h, f) => [h, ...L.map((c, i) => i === now ? `<span style="display:block;background:#fde68a;border-radius:.3rem">${f(c)}</span>` : f(c))];
  const w = t => `<span style="font-size:.78em">${t}</span>`, c0 = (v, t) => `<span style="color:${v ? col(v) : C.ink}">${t}</span>`;
  const f0 = c => c.x === null ? c0(c.s2, arw(c.s1 > 0 ? (c.s2 > 0 ? 0 : 1) : (c.s2 > 0 ? 2 : 3))) : `${w(c.ext ? (c.ext === 'max' ? '極大' : '極小') : '変曲点')}<br>$${VAL[k][c.x]}$`;
  const c = L[now], note = c.infl ? `$x=${num(c.x)}$ の前後で $f''(x)$ の符号が<b>変わる</b> → 変曲点` : c.x !== null && !c.s2 ? `$f''(${num(c.x)})=0$ だが、前後の符号が<b>同じ</b> → 変曲点でない` : '';
  return { title: '増減表', head: ['$x$', ...L.map(c => c.x === null ? '$\\cdots$' : `$${num(c.x)}$`)], rows: [row("$f'(x)$", c => sg(c.s1)), row("$f''(x)$", c => c0(c.s2, sg(c.s2))), row('$f(x)$', f0)], note };
};
const split = k => M.pieces(k, ...V[k].x);
const P = (s, i, a, b) => MA.prog(s.st, i, a, b), OR = `<b style="color:${DN}">橙</b>`, GR = `<b style="color:${UP}">緑</b>`;
const PTS = { cubic: '$(1,\\ 0)$', xexp: '$\\left(2,\\ \\frac{2}{e^2}\\right)$', gauss: '$\\left(\\pm1,\\ \\frac{1}{\\sqrt e}\\right)$' };
const STEPS = s => { const q = s.fn === 'quartic';
  return ['曲線上の点 P で接線をひく。P を動かすと、接線の傾きが変わっていく。',
    "接線の傾きは、横に $1$ 進んだときの縦の変化 $f'(t)$。この値を高さにして、下の図に点をとる。",
    q ? `左から順に接線をひく。傾きはずっと増えていく（${GR}）。増えるのは $f''(x)\\geqq0$ の区間。` : `左から順に接線をひく。${OR}の区間は傾きが減り $f''(x)<0$、${GR}の区間は傾きが増えて $f''(x)>0$`,
    q ? '傾きが増えるので、P の右では曲線のほうが接線より急に上がる。曲線は接線の上側（下に凸）。' : `${OR}：P の右で曲線の傾きが接線より小さくなり、曲線は接線の下（上に凸）。${GR}：曲線は接線の上（下に凸）。`,
    q ? "$f''(0)=0$ だが、$x=0$ の前後で $f''(x)$ はどちらも正。凹凸が変わらないので、変曲点ではない。" : `$f''(x)$ の符号が変わる所で、凹凸が入れかわる。この点 ${PTS[s.fn]} が変曲点。`,
    "$f'(x)$ の符号で増減、$f''(x)$ の符号で凹凸が決まる。2つを1つの表にまとめる。"]; };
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
    { key: 'st', type: 'step', init: 0, ms: 2000, steps: STEPS }
  ],
  layout: 'col',
  plots: [
    { ratio: .57, title: '曲線と接線', view: s => ({ x: V[s.fn].x, y: V[s.fn].y[0] }), draw(g, s) {
      const k = s.fn, F = M.F[k], r = S(s), t = r.t, { f } = F, [p1, p2, p3, p4, p5] = [1, 2, 3, 4, 5].map(i => P(s, i)), fs = g.fs;
      g.axes({ xticks: false, yticks: false });
      if (p4) F.infl.forEach(x => { g.vline(x, { color: C.sub, dash: true, w: 1.6, op: p4 }); if (p4 > .6) g.text(x, g.y1, '変曲点', { fixed: true, anchor: x < 0 ? 'r' : 'l', dx: (x < 0 ? -6 : 6) * g.u, dy: fs * .7, color: C.sub, bold: true, size: .9 }); });
      if (s.st > 0) g.seg([t, Math.max(r.y, 0)], [t, g.y0 - 1], { color: C.gray, dash: true, w: 1.6 });
      // 段階2：左から順に接線をひいていく。色は傾きの増減
      if (p2) { const o = 1 - p3; if (o) for (const x of MA.range(F.lo, F.hi, (F.hi - F.lo) / 20)) if (x <= F.lo + (F.hi - F.lo) * p2 + 1e-9) { const m = F.d1(x), h = 70 * g.u / Math.hypot(g.kx, m * g.ky); g.seg([x - h, f(x) - m * h], [x + h, f(x) + m * h], { color: col(M.at(k, x).right), w: 2.8, op: .85 * o }); } }
      if (p3) M.parts(k, t).forEach(([a, b, v]) => g.area(f, r.tan, a, b, { fill: col(v), fop: .42 * p3 }));
      if (p3 > .5) split(k).forEach(([a, b, v]) => g.fn(f, { from: a, to: b, color: col(v), w: 4.5 })); else g.fn(f, { w: p2 ? 2.4 : 4 });
      if (!p2 || p2 === 1) g.line([t, r.y], [t + 1, r.tan(t + 1)], { color: C.accent, w: 3 });
      if (p1 && !p2) { const q = [t + 1, r.y]; g.seg([t, r.y], [t + p1, r.y], { color: C.gray, w: 3.5 }); if (p1 > .5) { g.seg(q, [t + 1, r.y + r.m * (p1 * 2 - 1)], { color: C.gold, w: 5 }); if (p1 === 1) { const up = r.m >= 0 ? 1 : -1, big = Math.abs(r.m) * g.ky; g.text(t + .5, r.y, '1', { fixed: true, anchor: 'm', dy: up * fs * .8, color: C.gray, bold: true }); g.text(t + 1, MA.clamp(r.y + r.m / 2, g.y0, g.y1), "f '(t)", { fixed: true, anchor: 'l', dx: fs * .4, dy: big < fs ? up * fs * .7 : 0, color: C.gold, bold: true }); } } }
      const near = x => Math.abs(g.X(x) - g.X(t)) < 3 * fs;
      if (p5) F.ext.forEach(([x, w]) => g.pt(x, f(x), { color: C.ink, r: 5.5, label: near(x) || p5 < .6 ? undefined : w === 'max' ? '極大' : '極小', dir: k === 'cubic' && w === 'min' ? 's' : 'ne', keep: true }));
      if (p4) F.infl.forEach(x => g.pt(x, f(x), { color: C.sub, r: 6.5 }));
      if (p2 && p2 < 1) return;
      g.pt(t, r.y, { color: C.accent, r: 8 }); put(g, ...off(g, t, r.y, r.m, 1, .7, 20), 'P'); // P はいつも接線の上側
      put(g, g.X(t) + fs * .5, g.Y(0) + (r.y < -1e-9 ? -.62 : .72) * fs, 't');
    }, handles: s => { const r = S(s); return [{ x: r.t, y: r.y, name: '接点', move: x => ({ [KEY[s.fn]]: x }) }]; } },
    ...[1, 2].map(n => ({ ratio: .47, title: n === 1 ? "接線の傾き $f'(x)$ のグラフ" : "$f''(x)$ のグラフ", when: s => n === 1 ? s.st > 0 && s.st <= 2 : s.st > 2, view: s => ({ x: V[s.fn].x, y: V[s.fn].y[n] }), draw(g, s) {
      const k = s.fn, F = M.F[k], r = S(s), t = r.t, f = n === 1 ? F.d1 : F.d2, v = f(t), [p2, p3, p4] = [2, 3, 4].map(i => P(s, i)), to = n === 1 ? F.lo + (F.hi - F.lo) * p2 : F.hi + 9, e = n === 1 ? p2 : p3;
      g.axes({ xticks: false, yticks: false, y: n === 1 ? "f '(x)" : "f ''(x)" });
      if (p4) F.infl.forEach(x => g.vline(x, { color: C.sub, dash: true, w: 1.6, op: p4 }));
      if (n === 2) split(k).forEach(([a, b, q]) => g.area(f, null, a, b, { fill: col(q), fop: .3 * e }));
            if (e) split(k).forEach(([a, b, q]) => g.fn(f, { from: n === 1 ? Math.max(a, F.lo) : a, to: Math.min(b, to), w: 5, color: col(q) }));
      if (n === 1 && p2 && p2 < 1) return void g.pt(to, f(to), { color: C.ink, r: 6 });
      const h = n === 1 && !p2 ? P(s, 1, .5, 1) : 1; g.seg([t, 0], [t, v * h], { color: n === 1 ? C.gold : C.accent, w: n === 1 ? 5 : 3 }).pt(t, v * h, { color: C.accent, r: 8 }); // 軸からの高さが f'(t)（f''(t)）
      if (h === 1) { const m = (f(t + 1e-4) - f(t - 1e-4)) / 2e-4; put(g, ...off(g, t, v, m, v < 0 ? -1 : 1, 2.1), n === 1 ? "f '(t)" : "f ''(t)", { color: n === 1 ? C.gold : C.accent }); }
      if (p4) F.infl.forEach(x => Math.abs(x - t) > 1e-9 && g.pt(x, f(x), { color: C.sub, r: 6 }));
    } }))
  ],
  readout: s => [...(s.st >= 1 ? [["$f'(x)$", `$${TEX[s.fn][1]}$`]] : []), ...(s.st >= 2 ? [["$f''(x)$", `$${TEX[s.fn][2]}$`]] : [])],
  table: s => s.st >= 5 ? chart(s) : null,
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
      a: "$y''=12x^2+6ax+12=6(2x^2+ax+2)$。変曲点をもたないのは、$y''$ の符号が変わらないとき、つまり $2x^2+ax+2=0$ が異なる2つの実数解をもたないとき。<br>$D=a^2-16\\leqq 0$ より $-4\\leqq a\\leqq 4$。<br>$a=\\pm4$ では $y''=12(x\\pm1)^2$（複号同順）で、$0$ になる点はあるが符号は変わらないので、範囲に含める。", show: { fn: 'quartic', e: 0, st: 4 } }
  ]
});
})();
