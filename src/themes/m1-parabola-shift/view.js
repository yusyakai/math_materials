(() => {
const { C, frac, poly } = MA, M = MA.math['m1-parabola-shift'];
const co = s => s.mode === 'pq' ? M.expand(s.a, s.p, s.q) : [s.a, s.b, s.c];
const V = s => s.mode === 'pq' ? { p: s.p, q: s.q } : M.vertex(s.a, s.b, s.c);
const cf = a => a === 1 ? '' : a === -1 ? '-' : frac(a), sg = v => v < 0 ? `-${frac(-v)}` : `+${frac(v)}`;
const vf = (a, p, q) => `${cf(a)}${p === 0 ? 'x^2' : `(x${sg(-p)})^2`}${q === 0 ? '' : sg(q)}`;
const P = (x, y) => `(${frac(x)},\\ ${frac(y)})`, ex = s => poly(co(s), 'x', frac);
const pq = s => s.mode === 'pq', bc = s => s.mode === 'bc';
MA.define({
  id: 'm1-parabola-shift', subject: '1', unit: '二次関数',
  title: '放物線の平行移動と頂点',
  lead: 'もとの放物線と移した放物線を<b>点と点で</b>比べて、式の数がグラフのどこに現れるかを見つけよう。',
  problem: s => pq(s) ? '放物線 $y=ax^2$ を、$x$ 軸方向に $p$、$y$ 軸方向に $q$ だけ平行移動した放物線の方程式と、その頂点を求めよ。' : '二次関数 $y=ax^2+bx+c$ のグラフの軸と頂点を求めよ。',
  vary: s => pq(s) ? '$p$（横の移動）を $-4$ から $4$、$q$（縦の移動）を $-3$ から $3$ まで' : '$b$ と $c$ を、それぞれ $-3$ から $3$ まで',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '動かす文字', init: 'pq', options: [['pq', '$p,\\ q$'], ['bc', '$b,\\ c$']] },
    { key: 'a', type: 'choice', label: '$a$', init: 1, options: [[-2, '$-2$'], [-1, '$-1$'], [-.5, '$-\\frac12$'], [.5, '$\\frac12$'], [1, '$1$'], [2, '$2$']] },
    { key: 'p', label: '$p$', name: 'p', min: -4, max: 4, step: .5, init: 3, marks: [0], when: pq },
    { key: 'q', label: '$q$', name: 'q', min: -3, max: 3, step: .5, init: 2, marks: [0], when: pq },
    { key: 'b', label: '$b$', name: 'b', min: -3, max: 3, step: .5, init: 2, marks: [0], when: bc },
    { key: 'c', label: '$c$', name: 'c', min: -3, max: 3, step: .5, init: 1, marks: [0], when: bc },
    { key: 'path', type: 'toggle', label: '$b$ を動かしたときの頂点の跡', init: false, when: bc }
  ],
  plots: [{ ratio: 1, view: { x: [-6.6, 6.6], y: [-7.6, 7.6], equal: true },
    handles: s => { const v = V(s); return [{ x: v.p, y: v.q, name: '頂点', move: (x, y, t) => pq(t) ? { p: x, q: y } : { b: -2 * t.a * x, c: y + t.a * x * x } }];
    },
    draw(g, s) {
      const { a } = s, v = V(s), up = a > 0;
      g.axes({ xticks: false, yticks: false });
      if (pq(s)) {
        g.fn(x => a * x * x, { color: '#93a4c3', w: 2.5 });
        const moved = s.p !== 0 || s.q !== 0;
        if (moved) for (const x of M.marks(a)) { const k = M.move(a, s.p, s.q, x); if (x) g.arrow(k.from, k.to, { color: '#7fb5b1', w: 2 }); }
        g.vline(s.p, { color: C.sub, dash: true, w: 2 });
        g.fn(x => M.value(a, s.p, s.q, x), { w: 5 });
        // 頂点の動き：原点から横に p、縦に q
        if (s.p) g.seg([0, 0], [s.p, 0], { color: C.gold, w: 5 }).text(s.p / 2, 0, 'p', { color: C.gold, bold: true, dir: s.q > 0 ? 's' : 'n' });
        if (s.q) g.seg([s.p, 0], [s.p, s.q], { color: C.gold, w: 5 }).text(s.p, s.q / 2, 'q', { color: C.gold, bold: true, dir: s.p >= 0 ? 'e' : 'w' });
        if (moved) g.arrow([0, 0], [s.p, s.q], { color: C.min, w: 4 }).pt(0, 0, { color: C.min, r: 6, open: true });
      } else {
        g.fn(x => a * x * x + s.c, { color: '#93a4c3', w: 2.5 });
        if (s.path) { g.fn(M.path(a, s.c), { color: C.max, w: 2.5, dash: true }); for (let b = -3; b <= 3; b++) { const w = M.vertex(a, b, s.c); g.pt(w.p, w.q, { color: C.max, r: 4, open: true }); } }
        g.vline(v.p, { color: C.sub, dash: true, w: 2 });
        g.fn(x => a * x * x + s.b * x + s.c, { w: 5 });
      }
      g.pt(v.p, v.q, { color: C.accent, r: 9, label: pq(s) ? '頂点 (p, q)' : '頂点', bold: true, dir: up ? 's' : 'n' });
      g.text(v.p, up ? -6.9 : 6.9, pq(s) ? '軸 x=p' : '軸', { color: C.sub, dir: v.p > 2 ? 'w' : 'e' });
      if (pq(s) && (s.p || s.q) || bc(s) && s.b) { const e = pq(s) ? 0 : s.c, side = v.p > 0 ? -1 : 1, Y = Math.sign(a) * 5.6, r = Math.sqrt(Math.max(0, (Y - e) / a)); g.text(side * r, Y, pq(s) ? 'y=ax^{2}' : 'b=0 のとき', { color: '#5b6f94', dir: side < 0 ? 'w' : 'e', size: .85 }); }
    } }],
  readout: s => { const v = V(s); return [
    pq(s) ? ['移した放物線', `$y=${vf(s.a, s.p, s.q)}$`, C.main] : ['平方完成', `$y=${ex(s)}=${vf(s.a, v.p, v.q)}$`, C.main],
    ['頂点', `$${P(v.p, v.q)}$`, C.accent], ['軸', `直線 $x=${frac(v.p)}$`, C.sub]]; },
  points: [
    '$y=ax^2$ を横に $p$、縦に $q$ 動かすと $y=a(x-p)^2+q$。頂点 $(p,\\ q)$、軸 $x=p$。',
    '$y=(x+3)^2$ は $x-(-3)$ と見て、<b>左へ</b> $3$。符号に注意。',
    '$y=ax^2+bx+c$ は<b>平方完成</b>して頂点を求める。軸は $x=-\\dfrac{b}{2a}$。',
    '平行移動しても $a$ は変わらない。$a$ は放物線の開き方と向きを決める。'
  ],
  exercises: [
    { level: '基本', q: '放物線 $y=2x^2$ を、$x$ 軸方向に <span style="white-space:nowrap">$-3$、</span>$y$ 軸方向に $1$ だけ平行移動した放物線の方程式を求め、展開した形でも表せ。', hint: '$x-p$ の $p$ に $-3$ を入れる。', a: '$y=2\\{x-(-3)\\}^2+1=2(x+3)^2+1$<br>展開すると $y=2x^2+12x+19$' },
    { level: '基本', q: '二次関数 $y=-x^2+6x-5$ のグラフの軸と頂点を求めよ。', hint: '$-(x^2-6x)-5$ として平方完成する。', a: '$y=-(x^2-6x)-5=-(x-3)^2+9-5=-(x-3)^2+4$<br>軸は直線 $x=3$、頂点は点 $(3,\\ 4)$' },
    { level: '標準', q: '放物線 ${y=x^2-4x+1}$ をどのように平行移動すると、放物線 ${y=x^2+2x+5}$ に重なるか。', hint: '頂点がどこからどこへ動くかを見る。', a: '$y=(x-2)^2-3$ の頂点は $(2,\\ -3)$、$y=(x+1)^2+4$ の頂点は $(-1,\\ 4)$。<br>$-1-2=-3$、$4-(-3)=7$ より、$x$ 軸方向に $-3$、$y$ 軸方向に $7$ だけ平行移動すればよい。' },
    { level: '標準', q: '放物線 $y=x^2+2x$ を、$x$ 軸方向に $1$、$y$ 軸方向に $-3$ だけ平行移動した放物線の方程式を求めよ。', hint: '$x$ を $x-1$ に置きかえてから、$-3$ をたす。頂点で考えてもよい。', a: '$y=(x-1)^2+2(x-1)-3=x^2-4$<br>別の考え方：もとの頂点 $(-1,\\ -1)$ は $(0,\\ -4)$ に移るので $y=x^2-4$。' },
    { level: '発展', q: '$k$ を定数とする。放物線 ${y=x^2+2kx+3}$ について、次の問いに答えよ。<br>(1) $k$ の値が変わるとき、頂点はどんな曲線の上を動くか。<br>(2) 頂点が直線 $y=2x$ の上にあるとき、$k$ の値を求めよ。', hint: '$y=(x+k)^2-k^2+3$。頂点の座標を $k$ で表す。', a: '(1) 頂点は $(-k,\\ 3-k^2)$。$x=-k$ とおくと $k=-x$ だから $y=3-x^2$。放物線 $y=-x^2+3$ の上を動く。<br>(2) $3-k^2=-2k$ より $k^2-2k-3=0$、$(k-3)(k+1)=0$ だから $k=3,\\ -1$' }
  ]
});
})();
