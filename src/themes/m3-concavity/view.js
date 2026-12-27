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
// 増減と凹凸の4つの矢印（曲がり方がそのまま形になる）
const ARW = [['M3 19C16 19 23 14 25 4', '25 1 20 8 29 8.5'], ['M3 20C5 10 12 5 25 5', '29 5 21.5 .5 21.5 9.5'], ['M3 3C5 13 12 18 25 18', '29 18 21.5 13.5 21.5 22.5'], ['M3 4C16 4 23 9 25 19', '25 22.5 20 15 29 14.5']];
const arw = i => `<svg viewBox="0 0 32 23" style="height:1.15em;width:1.6em;vertical-align:-.2em" aria-hidden="true"><path d="${ARW[i][0]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><polygon points="${ARW[i][1]}" fill="currentColor"/></svg>`;
const side = v => v > 0 ? '上側' : '下側', conv = v => v > 0 ? '下に凸' : '上に凸';
const near = r => r.infl ? `<b>またぐ</b>（左は${side(r.left)}、右は${side(r.right)}）` : `接線の<b>${side(r.left)}</b>`;
const edge = r => r.infl ? '変曲点' : r.ext ? `${r.ext === 'max' ? '極大' : '極小'}（${conv(r.left)}）` : '';
const split = k => M.pieces(k, ...V[k].x);
MA.define({
  id: 'm3-concavity', subject: '3', unit: '微分法の応用',
  title: '曲線の凹凸と変曲点',
  lead: '接点を動かして、曲線が接線の<b>どちら側</b>にあるか、接線の<b>傾きがどう変わっていくか</b>を見よう。',
  params: [
    { key: 'fn', type: 'choice', label: '関数', init: 'cubic', options: [['cubic', '$x^3-3x^2+2$'], ['xexp', '$xe^{-x}$'], ['gauss', '$e^{-x^2/2}$'], ['quartic', '$x^4$']] },
    { key: 'a', label: '接点 $x$', name: '接点のx', min: -1, max: 3, step: .1, init: .3, marks: [0, 1, 2], when: s => s.fn === 'cubic' },
    { key: 'b', label: '接点 $x$', name: '接点のx', min: .5, max: 5.5, step: .1, init: 1.4, marks: [1, 2], when: s => s.fn === 'xexp' },
    { key: 'c', label: '接点 $x$', name: '接点のx', min: -3, max: 3, step: .1, init: -1.6, marks: [-1, 0, 1], when: s => s.fn === 'gauss' },
    { key: 'e', label: '接点 $x$', name: '接点のx', min: -1.3, max: 1.3, step: .1, init: -.8, marks: [0], when: s => s.fn === 'quartic' },
    { key: 'd', type: 'choice', label: '下の図', init: 1, options: [[1, "$f'(x)$"], [2, "$f''(x)$"]] },
    { key: 'tr', type: 'toggle', label: '通ってきた接線を残す', init: false },
    { key: 'mk', type: 'toggle', label: '凹凸で色分けし、極値と変曲点を示す', init: false }
  ],
  layout: 'col',
  plots: [
    { ratio: .57, title: `曲線と接線。<b style="color:${UP}">緑</b>は曲線が接線の上、<b style="color:${DN}">橙</b>は下`, view: s => ({ x: V[s.fn].x, y: V[s.fn].y[0] }), draw(g, s) {
      const k = s.fn, F = M.F[k], r = S(s), t = r.t, { f } = F;
      g.grid().axes();
      if (s.mk) F.infl.forEach(x => g.vline(x, { color: C.sub, dash: true, w: 1.6 }));
      g.seg([t, g.y0], [t, g.y1], { color: C.gray, dash: true, w: 1.6 });
      const half = (m, px) => px / Math.hypot(g.kx, m * g.ky);
      if (s.tr) for (const x of MA.range(F.lo, F.hi, (F.hi - F.lo) / 20)) if (x < t - 1e-9) { const m = F.d1(x), h = half(m, 46 * g.u); g.seg([x - h, f(x) - m * h], [x + h, f(x) + m * h], { color: C.accent, w: 1.5, op: .5 }); }
      M.parts(k, t).forEach(([a, b, v]) => g.area(f, r.tan, a, b, { fill: col(v), fop: .42 }));
      if (s.mk) split(k).forEach(([a, b, v]) => g.fn(f, { from: a, to: b, color: col(v), w: 4.5 })); else g.fn(f, { w: 4 });
      g.line([t, r.y], [t + 1, r.tan(t + 1)], { color: C.accent, w: 1.6 });
      const h = half(r.m, 120 * g.u); g.seg([t - h, r.tan(t - h)], [t + h, r.tan(t + h)], { color: C.accent, w: 3.6 });
      const e = t > (g.x0 + g.x1) / 2 ? -1 : 1;
      g.pt(t, r.y, { color: C.accent, r: 8 });
      g.text(t + e * h * .9, r.tan(t + e * h * .9), `傾き ${num(r.m)}`, { color: C.accent, bold: true });
      if (s.mk) {
        F.ext.forEach(([x, w]) => g.pt(x, f(x), { color: C.ink, r: 5.5, label: w === 'max' ? '極大' : '極小', dir: w === 'max' ? 'n' : 's' }));
        F.infl.forEach(x => g.pt(x, f(x), { color: C.sub, r: 6.5, label: '変曲点', bold: true, dir: F.d1(x) > 0 ? 'nw' : 'ne' }));
        if (F.asy) g.text(g.x1 - (g.x1 - g.x0) * .16, 0, '漸近線 y=0', { color: C.gray, dir: 'n', size: .9, gap: 16 * g.u });
      }
    }, handles: s => { const r = S(s); return [{ x: r.t, y: r.y, name: '接点', move: x => ({ [KEY[s.fn]]: x }) }]; } },
    { ratio: .47, title: '導関数のグラフ。太線は通ってきた所', view: s => ({ x: V[s.fn].x, y: V[s.fn].y[s.d] }), draw(g, s) {
      const k = s.fn, F = M.F[k], r = S(s), t = r.t, f = s.d === 1 ? F.d1 : F.d2, v = f(t);
      g.grid().axes({ y: s.d === 1 ? "f '(x)" : "f ''(x)" });
      if (s.mk) F.infl.forEach(x => g.vline(x, { color: C.sub, dash: true, w: 1.6 }));
      g.seg([t, g.y0], [t, g.y1], { color: C.gray, dash: true, w: 1.6 });
      if (s.d === 2) split(k).forEach(([a, b, q]) => { const l = Math.max(a, F.lo), h = Math.min(b, t); g.area(f, null, l, h, { fill: col(q), fop: .3 }); });
      g.fn(f, { color: '#93a4c3', w: 2.2 });
      split(k).forEach(([a, b, q]) => g.fn(f, { from: Math.max(a, F.lo), to: Math.min(b, t), w: 5, color: col(q) }));
      if (s.d === 1 && !r.infl && r.s2) { const n = 62 * g.u / Math.hypot(g.kx, r.c * g.ky); g.arrow([t, v], [t + n, v + r.c * n], { color: col(r.s2), w: 3 }); }
      const dn = f(t + .01) < f(t - .01); // 曲線と矢印のない側に数値を置く
      g.pt(t, v, { color: C.accent, r: 8, label: num(v), bold: true, dir: v < 0 ? (dn ? 'sw' : 'se') : (dn ? 'ne' : 'nw') });
      if (s.mk) F.infl.forEach(x => Math.abs(x - t) > 1e-9 && g.pt(x, f(x), { color: C.sub, r: 6 }));
    } }
  ],
  formula: s => `$f(x)=${TEX[s.fn][0]}$　$${s.d === 1 ? "f'" : "f''"}(x)=${TEX[s.fn][s.d]}$`,
  readout: s => { const r = S(s); return [
    ['接点', `$x=${num(r.t)}$、$y=${num(r.y, 3)}$`, C.accent],
    ["傾き $f'(x)$", `$${num(r.m, 3)}$`, C.accent],
    ["$f''(x)$", `$${num(r.c, 3)}$`, r.s2 ? col(r.s2) : C.gray],
    ['接点の近くの曲線', near(r), r.infl ? C.sub : col(r.left)]]; },
  cases: s => { const r = S(s), L = [["f'>0,\\ f''>0", '増加で下に凸'], ["f'>0,\\ f''<0", '増加で上に凸'], ["f'<0,\\ f''>0", '減少で下に凸'], ["f'<0,\\ f''<0", '減少で上に凸']];
    return { groups: [{ title: '増減と凹凸の現在地', items: [...L.map(([w, t], i) => ({ when: `$${w}$`, then: `${arw(i)} ${t}`, on: r.pat === i })), { when: "$f'$ か $f''$ が $0$", then: r.pat === 4 ? edge(r) : '境目の点', on: r.pat === 4 }] }] }; },
  questions: [
    { q: '接点を左端から右端まで動かす。曲線が接線の上にあるか下にあるかは、<b>何回</b>入れかわるだろう。それは極大・極小の所だろうか。動かす前に予想しよう。', set: { fn: 'cubic', a: -1, d: 1, tr: false, mk: false },
      a: '1回だけ。極大 $x=0$、極小 $x=2$ では入れかわらず、その間の $x=1$ で下から上へかわる。$x=1$ の接線に対しては、曲線が接点の左で下側、右で上側にあり、接線が曲線を<b>またいでいる</b>。この点が変曲点。', show: { fn: 'cubic', a: 1, d: 1, mk: true } },
    { q: '山の形の曲線を左から登っていく。坂が<b>いちばん急</b>になるのはどこだろう。その点の前と後で、接線と曲線の位置はどうなっているだろう。', set: { fn: 'gauss', c: -3, d: 1, tr: true, mk: false },
      a: "$x=-1$。そこまでは傾き $f'(x)$ が増え続けて曲線は接線の上側（下に凸）、そこからは傾きが減り始めて接線の下側（上に凸）になる。傾きの増減が切りかわる点、つまり $f'(x)$ が極値をとる点が変曲点になっている。", show: { fn: 'gauss', c: -1, d: 1, tr: true, mk: true } },
    { q: 'この曲線は頂上を過ぎると下り続け、$x$ 軸に近づくが $x$ 軸には届かない。頂上のあと、<b>ずっと上に凸のまま</b>でそうなることはできるだろうか。', set: { fn: 'xexp', b: 1.4, d: 1, tr: true, mk: false },
      a: '上に凸のまま下ると、接線の傾きは負の向きにどんどん急になり、いつか $x$ 軸を突き抜ける。軸に近づくだけで終わるには、坂がゆるくなる側、つまり下に凸に切りかわらなければならない。この曲線では $x=2$ で切りかわる。', show: { fn: 'xexp', b: 2, d: 1, tr: true, mk: true } },
    { q: "$f(x)=x^4$ では $f''(0)=0$ である。では $x=0$ の点は変曲点だろうか。下の図を $f''(x)$ にして、$0$ の<b>前と後</b>を比べて判断しよう。", set: { fn: 'quartic', e: -.8, d: 2, tr: false, mk: false },
      a: "変曲点ではない。$f''(x)=12x^2$ は $x=0$ で $0$ になるが、前後とも正で符号が変わらない。接線 $y=0$ も曲線をまたがず、曲線はずっと接線の上側にある。$f''(x)=0$ は変曲点の候補を見つけるだけで、<b>符号の変化</b>まで確かめて決まる。", show: { fn: 'quartic', e: 0, d: 2, mk: true } }
  ],
  explain: `<h3>凹凸は「傾きの増え方」で決まる</h3><p>$x$ が増えるにつれて接線の傾き $f'(x)$ が<b>増えていく</b>区間では、曲線は接線から上へそれていく。これが<b>下に凸</b>。傾きが<b>減っていく</b>区間では下へそれていき、<b>上に凸</b>になる。$f'(x)$ の増減は、もう一度微分した $f''(x)$ の符号で分かる。</p>
<table><tr><th></th><th>傾き $f'(x)$</th><th>曲線の形</th><th>接線に対して曲線は</th></tr><tr><td>$f''(x)>0$</td><td>増加</td><td>下に凸</td><td>上側</td></tr><tr><td>$f''(x)<0$</td><td>減少</td><td>上に凸</td><td>下側</td></tr></table>
<h3>増減と組み合わせると4通り</h3><table><tr><th></th><th>$f''(x)>0$</th><th>$f''(x)<0$</th></tr><tr><td>$f'(x)>0$</td><td>${arw(0)} だんだん急に上る</td><td>${arw(1)} だんだんゆるく上る</td></tr><tr><td>$f'(x)<0$</td><td>${arw(2)} だんだんゆるく下る</td><td>${arw(3)} だんだん急に下る</td></tr></table>
<h3>変曲点</h3><p>凹凸が入れかわる点を<b>変曲点</b>という。$f''(x)$ をもつ関数なら、変曲点では $f''(x)=0$ で、その前後で $f''(x)$ の<b>符号が変わる</b>。変曲点での接線は、接点で曲線をまたぐ。</p>
<h3>つまずきやすい所</h3><ul><li>$f''(a)=0$ だけで変曲点と決めない。$y=x^4$ の $x=0$ のように、符号が変わらなければ変曲点ではない。</li><li>「接線の上側・下側」は<b>接点の近く</b>の話。3次関数の接線は離れた所でもう一度曲線と交わる。接点を変曲点に近づけると、その交点も近づいてきて、変曲点で接点に重なる。</li><li>増減と凹凸は別のこと。減少していても下に凸のことがある。増減表には $y'$ の行と $y''$ の行を分けて書く。</li></ul>`,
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
