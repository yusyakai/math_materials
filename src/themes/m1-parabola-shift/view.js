(() => {
const { C, frac, poly, prog } = MA, M = MA.math['m1-parabola-shift'];
const co = s => s.mode === 'pq' ? M.expand(s.a, s.p, s.q) : [s.a, s.b, s.c];
const V = s => s.mode === 'pq' ? { p: s.p, q: s.q } : M.vertex(s.a, s.b, s.c);
const cf = a => a === 1 ? '' : a === -1 ? '-' : frac(a), sg = v => v < 0 ? `-${frac(-v)}` : `+${frac(v)}`;
const vf = (a, p, q) => `${cf(a)}${p === 0 ? 'x^2' : `(x${sg(-p)})^2`}${q === 0 ? '' : sg(q)}`;
const P = (x, y) => `(${frac(x)},\\ ${frac(y)})`, ex = s => poly(co(s), 'x', frac);
const pq = s => s.mode === 'pq', bc = s => s.mode === 'bc';
/** b, c を動かすときの枠。a が大きいほど曲線が細いので、頂点のまわりが見えるように枠もせまくする */
const WX = s => ({ 2: 2.7, 1: 4.3, .5: 7 })[Math.abs(s.a)], HY = s => ({ 2: 6.4, 1: 7.6, .5: 9.6 })[Math.abs(s.a)];
const LAST = s => pq(s) ? 5 : 3, PT = t => `\\mathrm{${t}}`;
const STEPS = s => pq(s) ? [
  '$y=ax^2$ のグラフを、右へ $p$、上へ $q$ だけ動かす（負なら左・下）。式はどう変わるか。',
  `グラフの上に点 $${PT('P')}$ をとる。右へ $p$、上へ $q$ だけ動かした点を $${PT('Q')}(x,\\ y)$ とする。`,
  `$${PT('P')}$ が曲線の上を動くと、$${PT('Q')}$ も同じように動く。$${PT('Q')}$ の通った跡が、移した放物線。`,
  `$${PT('Q')}$ から左へ $p$、下へ $q$ もどると $${PT('P')}$。だから $${PT('P')}$ の座標は $(x-p,\\ y-q)$`,
  `$${PT('P')}$ は $y=ax^2$ の上の点だから、$y-q=a(x-p)^2$。つまり $ {y=a(x-p)^2+q}$`,
  'もとの頂点 $(0,\\ 0)$ は $(p,\\ q)$ に移る。これが新しい頂点で、軸は $x=p$'
] : s.b ? [
  '$y=ax^2+bx+c$ のグラフの軸と頂点は、$a,\\ b,\\ c$ からどう決まるか。',
  '高さが $c$ の点をさがす。$ax^2+bx=x(ax+b)=0$ から、$x=0$ と ${x=-\\dfrac{b}{a}}$ の2つ。',
  '同じ高さの2点は、軸から同じだけ離れている。軸はその真ん中で ${x=-\\dfrac{b}{2a}}$',
  '頂点は軸の上にある。$x=-\\dfrac{b}{2a}$ のときの $y$ が頂点の高さ。平方完成しても同じ点になる。'
] : [
  '$y=ax^2+bx+c$ のグラフの軸と頂点は、$a,\\ b,\\ c$ からどう決まるか。',
  '$b=0$ なので、高さが $c$ の点は $x=0$ の1つだけ。',
  '左右対称なので、軸は $x=0$（$y$ 軸）。',
  '頂点は軸の上にあり、$(0,\\ c)$'
];
MA.define({
  id: 'm1-parabola-shift', subject: '1', unit: '二次関数',
  title: '放物線の平行移動と頂点',
  lead: 'もとの放物線と移した放物線を<b>点と点で</b>比べて、式の数がグラフのどこに現れるかを見つけよう。',
  problem: s => pq(s) ? '放物線 $y=ax^2$ を、$x$ 軸方向に $p$、$y$ 軸方向に $q$ だけ平行移動した放物線の方程式と、その頂点を求めよ。' : '二次関数 $y=ax^2+bx+c$ のグラフの軸と頂点を求めよ。',
  vary: s => pq(s) ? '$p$（横の移動）を $-4$ から $4$、$q$（縦の移動）を $-3$ から $3$ まで' : '$b$ と $c$ を、それぞれ $-3$ から $3$ まで',
  params: [
    { key: 'st', type: 'step', init: 0, ms: 2000, steps: STEPS },
    { key: 'mode', type: 'choice', pick: true, label: '動かす文字', init: 'pq', options: [['pq', '$p,\\ q$'], ['bc', '$b,\\ c$']] },
    { key: 'a', type: 'choice', label: '$a$', init: 1, options: [[-2, '$-2$'], [-1, '$-1$'], [-.5, '$-\\frac12$'], [.5, '$\\frac12$'], [1, '$1$'], [2, '$2$']] },
    { key: 'p', label: '$p$', name: 'p', min: -4, max: 4, step: .5, init: 3, marks: [0], when: pq },
    { key: 'q', label: '$q$', name: 'q', min: -3, max: 3, step: .5, init: 2, marks: [0], when: pq },
    { key: 'b', label: '$b$', name: 'b', min: -3, max: 3, step: .5, init: 2, marks: [0], when: bc },
    { key: 'c', label: '$c$', name: 'c', min: -3, max: 3, step: .5, init: 2, marks: [0], when: bc },
    { key: 'path', type: 'toggle', label: '$b$ を動かしたときの頂点の跡', init: false, when: s => bc(s) && s.st >= 3 }
  ],
  plots: [{ ratio: 1, view: s => pq(s) ? { x: [-6.6, 6.6], y: s.a > 0 ? [-5.4, 9.8] : [-9.8, 5.4], equal: true } : { x: [-WX(s), WX(s)], y: [-HY(s), HY(s)] },
    handles: s => { if (s.st < LAST(s)) return []; const v = V(s); return [{ x: v.p, y: v.q, name: '頂点', move: (x, y, t) => pq(t) ? { p: x, q: y } : { b: -2 * t.a * x, c: y + t.a * x * x } }];
    },
    draw(g, s) {
      const { a } = s, v = V(s), F = g.fs, U = a > 0 ? 1 : -1, R = v.p < 0 ? -1 : 1; // U: 開く向き、R: 頂点が y 軸の右か左か
      /** 点 (x,y) から (dx,dy)px ずらした所に置く。文字は曲線の外側・もとの放物線と反対の側にそろえる */
      const put = (x, y, t, dx, dy, o) => g.text(x, y, t, { fixed: true, anchor: dx > 0 ? 'l' : dx < 0 ? 'r' : 'm', dx, dy, bold: true, ...o });
      g.axes({ y: '', xticks: false, yticks: false, origin: false }).text(0, g.y1, 'y', { fixed: true, anchor: 'm', dx: -R * .8 * F, dy: .6 * F });
      const st = s.st, n = Math.ceil(st - 1e-6), fin = n >= LAST(s), P = (i, a0, b0) => prog(st, i, a0, b0);
      if (pq(s)) {
        const { p, q } = s, moved = p !== 0 || q !== 0, old = x => a * x * x, now = x => M.value(a, p, q, x), W = Math.sqrt(16 / Math.abs(a)), low = q < 0 ? -1 : 1; // low: Q が P より上にあるとき 1
        g.fn(old, n ? { color: '#93a4c3', w: 2.5 } : { w: 5 });
        if (n === 0) g.pt(0, 0, { color: C.main, r: 6 });
        // P が曲線の上を左から右へ動く間に、Q の跡がかけていく。そのあと、P はもとの位置へもどる
        const w = P(2, 0, .8), u0 = M.pick(a), u = n === 2 ? (w < 1 ? -W + 2 * W * w : W + (u0 - W) * P(2, .8, 1)) : u0, { P: A, Q, go, back } = M.trip(a, p, q, u);
        if (n >= 2) g.fn(now, { w: 5, to: n === 2 && w < 1 ? Q[0] : undefined });
        if (n && !fin) {
          const f1 = M.along(A, go, Q, n === 1 ? P(1) : 1), rt = P(3), col = n < 3 ? C.gold : C.max;
          if (n < 3) { // P → 横に p → 縦に q → Q
            const mid = n === 1 && P(1) < .5 ? f1 : go; g.seg(A, mid, { color: col, w: 5 }); if (n > 1 || P(1) >= .5) g.seg(go, f1, { color: col, w: 5 });
          } else { // Q → 横にもどす → 縦にもどす → P
            const e = M.along(Q, back, A, n === 3 ? rt : 1), mid = n === 3 && rt < .5 ? e : back; g.seg(Q, mid, { color: col, w: 5 }); if (n > 3 || rt >= .5) g.seg(back, e, { color: col, w: 5 });
            if (n === 3 && rt < 1) g.pt(...e, { color: col, r: 7 });
          }
          const still = st === n;
          if (still && Math.abs(p) * g.kx > 2.8 * F) n < 3 ? put(A[0] + p / 2, A[1], 'p', 0, low * .95 * F, { color: col }) : put(A[0] + p / 2, Q[1], '-p', 0, low * .95 * F, { color: col });
          if (still && Math.abs(q) * g.ky > 1.6 * F) n < 3 ? put(Q[0], A[1] + q / 2, 'q', (p < 0 ? -1 : 1) * .5 * F, 0, { color: col }) : put(A[0], A[1] + q / 2, '-q', (p < 0 ? 1 : -1) * .5 * F, 0, { color: col });
          g.pt(...A, { color: C.min, r: 8 }).pt(...f1, { color: C.accent, r: 8 });
          const full = n > 3 || (n === 3 && rt === 1), near = moved && Math.abs(q) < 1 ? 2.1 : 1.05;
          if (still || n === 1) put(...A, full ? 'P(x-p, y-q)' : 'P', full ? .3 * F : -.6 * F, full ? low * near * F : n < 3 && p < 0 ? low * .95 * F : 0, { color: C.min });
          if (still && moved) put(...Q, 'Q(x, y)', -.4 * F, -low * 1.05 * F, { color: C.accent });
        }
        if (fin) {
          g.vline(p, { color: C.sub, dash: true, w: 2 });
          // 頂点の動き：原点から横に p、縦に q
          const down = q > 0 ? 1 : -1;
          if (p) { g.seg([0, 0], [p, 0], { color: C.gold, w: 5 }); if (Math.abs(p) >= 1) put(p / 2, 0, 'p', 0, down * .95 * F, { color: C.gold }); }
          if (q) { g.seg([p, 0], [p, q], { color: C.gold, w: 5 }); if (Math.abs(q) >= 1) put(p, q / 2, 'q', -R * .5 * F, 0, { color: C.gold }); }
          if (moved) g.pt(0, 0, { color: C.min, r: 6, open: true });
        }
      } else {
        const f = x => a * x * x + s.b * x + s.c, far = M.level(a, s.b)[1], pathOn = s.path && fin;
        if (pathOn) { g.fn(x => a * x * x + s.c, { color: '#93a4c3', w: 2.5 }).fn(M.path(a, s.c), { color: C.max, w: 2.5, dash: true }); for (let b = -3; b <= 3; b++) { const w = M.vertex(a, b, s.c); g.pt(w.p, w.q, { color: C.max, r: 4, open: true }); } }
        if (n > 1) g.vline(v.p, { color: C.sub, dash: true, w: 2, op: P(2, .7, 1) });
        g.fn(f, { w: 5 });
        // 高さ c の2点と、その真ん中（軸）
        if (n && s.b && !pathOn) {
          g.seg([0, s.c], [far * P(1), s.c], { color: C.gold, w: 2.4, dash: true });
          if (n > 1) [0, far].forEach(x => g.seg([x, s.c], [x + (v.p - x) * P(2, 0, .7), s.c], { color: C.gold, w: 5.5 }));
          if (n > 1 && P(2) === 1 && Math.abs(far) * g.kx > 4 * F) [far * .25, far * .75].forEach(x => { const k = .32 * F / g.kx, h = .3 * F / g.ky; g.seg([x - k * .3, s.c - h], [x - k * .3, s.c + h], { color: C.gold, w: 2.6 }).seg([x + k * .3, s.c - h], [x + k * .3, s.c + h], { color: C.gold, w: 2.6 }); }); // 等しい長さの印
          if (P(1) === 1) { g.pt(far, s.c, { color: C.main, r: 7 }); if (n < 3 && Math.abs(far) * g.kx > 1.6 * F) put(far, s.c, 'x=-\\frac{b}{a}', (far < 0 ? -1 : 1) * .5 * F * (Math.abs(far) > .7 * WX(s) ? -1 : 1), (Math.abs(far) > .7 * WX(s) ? -U : U) * 1.3 * F, { color: C.main }); }
        }
        if (n && (s.b || !fin)) { g.pt(0, s.c, { color: C.main, r: 7 }); put(0, s.c, 'c', -R * .55 * F, U * .85 * F, { color: C.main }); } // b を変えても動かない点
      }
      // 原点の文字：曲線・p, q・頂点の文字とぶつかる側をさけ、置けないときは消す
      const oy = pq(s) && a < 0 && !(s.q > 0) ? -1 : 1, hit = pq(s) ? s.q && Math.abs(s.p) < 1 && Math.sign(s.q) === -oy : Math.abs(v.p) * g.kx < 3 * F && Math.abs(v.q) * g.ky < 3 * F || Math.abs(s.c) * g.ky < 1.7 * F;
      const nearO = pq(s) && n && !fin && Math.hypot(M.pick(a) + s.p, a * M.pick(a) ** 2 + s.q) * g.kx < 2.6 * F; // Q が原点の近くにあるとき
      if (!hit && !nearO) g.text(0, 0, 'O', { fixed: true, anchor: 'm', dx: (pq(s) ? -R : R) * .75 * F, dy: oy * .75 * F });
      if (fin) { g.pt(v.p, v.q, { color: C.accent, r: 9 }); put(v.p, v.q, pq(s) ? '頂点 (p, q)' : '頂点', R * .7 * F, U * .95 * F, { color: C.accent }); }
      if (fin || bc(s) && n > 1) put(v.p, U * (pq(s) ? -4.85 : -.94 * HY(s)), pq(s) ? '軸 x=p' : '軸', R * .45 * F, 0, { color: C.sub, bold: false });
      if (pq(s) && (!n || s.p || s.q) || bc(s) && s.b && s.path && fin) { const e = pq(s) ? 0 : s.c, Y = U * (pq(s) ? 5.6 : .62 * HY(s)), r = Math.sqrt(Math.max(0, (Y - e) / a)); put(-R * r, Y, pq(s) ? 'y=ax^{2}' : 'b=0 のとき', -R * .5 * F, U * .3 * F, { color: '#5b6f94', size: .85, bold: false }); }
    } }],
  readout: s => { const v = V(s); return s.st < (pq(s) ? 4 : 3) ? [] : [
    pq(s) ? ['移した放物線', `$y=${vf(s.a, s.p, s.q)}$`, C.main] : ['平方完成', `$y=${ex(s)}=${vf(s.a, v.p, v.q)}$`, C.main],
    ['頂点', `$${P(v.p, v.q)}$`, C.accent], ['軸', `直線 $x=${frac(v.p)}$`, C.sub]].slice(0, s.st < LAST(s) ? 1 : 3); },
  thumb: { st: 5 },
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
