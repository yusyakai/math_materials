(() => {
const { C, num, prog } = MA, M = MA.math['m1-abs-graph'];
const K = s => s.mode === 'whole' ? s.k : s.j;
const W = s => s.mode === 'whole';
const isInt = v => Math.abs(v - Math.round(v)) < 1e-9;
const list = xs => !xs.length ? 'なし' : `$x${xs.every(isInt) ? '=' : '\\fallingdotseq '}${xs.map(v => num(v, 2)).join(',\\ ')}$`;
const STEPS = s => [...(W(s) ? [
  '絶対値のない $y=x^2-4$ のグラフ。$y=|x^2-4|$ のグラフは、どこが変わるか。',
  '$x$ 軸より上の所は $x^2-4\\geqq0$ なので、${|x^2-4|=x^2-4}$。そのまま。',
  '$x$ 軸より下は $x^2-4<0$ なので、${|x^2-4|=-(x^2-4)}$。高さの符号が変わり、$x$ 軸で折り返す。'
] : [
  '絶対値のない $y=x^2-4x$ のグラフ。$y=x^2-4|x|$ のグラフは、どこが変わるか。',
  '$x\\geqq0$ では $|x|=x$ なので、$y=x^2-4x$ と同じ。右側はそのまま。',
  '$x$ と $-x$ は絶対値が同じなので、$y$ の値も同じ。左側は、右側を $y$ 軸で折り返した形。'
]), `$${W(s) ? '|x^2-4|' : 'x^2-4|x|'}=k$ の解は、グラフと直線 $y=k$ の共有点の $x$ 座標。共有点を数えればよい。`,
  W(s) ? '個数が変わるのは、直線がとがった点を通る ${k=0}$ と、山の頂点を通る ${k=4}$ のとき。' : '個数が変わるのは、直線が谷の頂点を通る ${k=-4}$ と、とがった点を通る ${k=0}$ のとき。'];
MA.define({
  id: 'm1-abs-graph', subject: '1', unit: '二次関数',
  title: '絶対値のグラフと方程式の解の個数',
  lead: '直線 $y=k$ を上下に動かして、グラフとの共有点の個数が<b>いつ変わるか</b>を見つけよう。',
  problem: s => `方程式 $${W(s) ? '|x^2-4|' : 'x^2-4|x|'}=k$ の異なる実数解の個数を、定数 $k$ の値で場合分けして求めよ。`,
  vary: s => `$k$（直線 $y=k$ の高さ）を ${W(s) ? '$-2$ から $7$' : '$-6$ から $4$'} まで`,
  params: [
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS },
    { key: 'mode', type: 'choice', pick: true, label: '左辺', init: 'whole', options: [['whole', '$|x^2-4|$'], ['inner', '$x^2-4|x|$']] },
    { key: 'k', label: '$k$', name: 'k', min: -2, max: 7, step: .5, init: 2, marks: [0, 4], when: s => W(s) && s.st >= 3 },
    { key: 'j', label: '$k$', name: 'k', min: -6, max: 4, step: .5, init: -2, marks: [-4, 0], when: s => !W(s) && s.st >= 3 }
  ],
  plots: [{ ratio: .95,
    view: s => W(s) ? { x: [-4.6, 4.6], y: [-4.9, 8] } : { x: [-6.4, 6.4], y: [-6.9, 5.6] },
    draw(g, s) {
      const k = K(s), f = M.f(s.mode), b = M.base(s.mode), xs = M.solve(s.mode, k), n = Math.ceil(s.st - 1e-6), u = prog(s.st, 2, .1, .95), w = W(s), GR = '#7388b0', F = g.fs;
      g.axes({ xticks: false, yticks: false, origin: w });
      const tick = (x, y, t, dx, dy) => g.text(x, y, t, { fixed: true, anchor: 'm', dx: dx * F, dy: dy * F, size: .9 });
      if (w) { tick(-2, 0, '-2', -.75, .85); tick(2, 0, '2', .65, .85); } else { if (u === 1) tick(-4, 0, '-4', .95, -.7); tick(4, 0, '4', -.65, -.7); tick(0, 0, 'O', .75, -.75); }
      // もとの曲線：折り返す部分だけ、折り返したあとは破線の跡にする。[残す部分の列], [変わる部分]
      const keep = w ? [[-9, -2], [2, 9]] : [[0, 9]], part = w ? [-2, 2] : [0, 9], old = w ? [-2, 2] : [-9, 0];
      g.fn(b, { from: old[0], to: old[1], color: n ? GR : C.main, w: n > 1 ? 2 : n ? 3 : 4.5, dash: n > 1 });
      keep.forEach(([l, h]) => g.fn(b, { from: l, to: h, w: n === 1 ? 4.5 + 2.5 * prog(s.st, 1) : 4.5 }));
      if (n > 1) {
        g.param(t => M.flip(s.mode, t, u), { from: part[0], to: Math.min(part[1], g.x1), color: C.max, w: 4.5 });
        if (n === 2) (w ? [-1, 1] : [2, 3.4]).forEach(t => { const p = M.flip(s.mode, t, 0), q = M.flip(s.mode, t, u), o = w ? [t, 0] : [0, p[1]]; g.seg(p, o, { color: GR, w: 2.4, dash: true }).seg(o, q, { color: C.max, w: 2.8 }).pt(...p, { color: GR, r: 5 }).pt(...q, { color: C.max, r: 6 }); }); // x 軸（y 軸）からの長さが同じ
        if (n < 4) w ? g.text(1.15, -2.9, '折り返す前', { color: '#5b6f96', dir: 'e', size: .9 }) : g.text(-1.02, 5.1, 'y=x^{2}-4x', { color: '#5b6f96', dir: 'w', size: .9 });
      }
      if (n > 3) { // 個数が変わる高さ
        const L = M.borders(s.mode), P = w ? [[[-2, 0], [2, 0]], [[0, 4]]] : [[[-2, -4], [2, -4]], [[0, 0]]];
        L.forEach((y, i) => { if (y) g.hline(y, { color: C.gold, dash: true, w: 2 }).text(g.x1, y, `k=${y}`, { fixed: true, anchor: 'r', dx: -.2 * F, dy: (y > 0 ? -.8 : .85) * F, color: C.gold, bold: true }); P[i].forEach(p => g.pt(...p, { color: C.gold, r: 8, open: true })); });
      }
      if (n > 2) {
        g.hline(k, { color: C.min, w: 3.5 });
        if (Math.abs(k) > 1e-9) xs.forEach(x => g.seg([x, k], [x, 0], { color: C.gray, dash: true, w: 2 }).pt(x, 0, { color: C.gold, r: 5 }));
        xs.forEach(x => g.pt(x, k, { color: C.accent, r: 8 }));
        g.text(w ? -4.5 : -6.3, k, `y=k`, { color: C.min, bold: true, fixed: true, anchor: 'l', dx: 2, dy: (k < 0 ? .95 : -.9) * F });
      }
    },
    handles: (s) => s.st < 3 ? [] : [{ x: W(s) ? 4 : 5.7, y: K(s), name: '直線 y=k', move: (x, y, s) => W(s) ? { k: y } : { j: y } }]
  }],
  // グラフの形を調べる段階：もとの式の値と、絶対値をつけた式の値をくらべる
  table: (s, on) => { if (s.st >= 3) return null; const R = W(s) ? [3, 1, 0] : [3, -3, 1, -1];
    return { head: ['$x$', W(s) ? '$x^2-4$' : '$|x|$', ''], rows: R.map((x, i) => [`$${x}$`, `$${W(s) ? M.base('whole')(x) : Math.abs(x)}$`, { calc: 'v' + i, label: W(s) ? '$|x^2-4|$' : '$x^2-4|x|$', value: `$${M.f(s.mode)(x)}$` }]) }; },
  readout: s => { if (s.st < 3) return []; const xs = M.solve(s.mode, K(s)); return [['異なる実数解', `$${xs.length}$ 個`, C.accent], ['解', list(xs), C.gold]]; },
  cases: s => { if (s.st < 4) return { groups: [] }; const [l, h] = M.borders(s.mode), z = M.zone(s.mode, K(s));
    return [`k<${l}`, `k=${l}`, `${l}<k<${h}`, `k=${h}`, `k>${h}`].map((w, i) => ({ when: `$${w}$`, then: `$${M.COUNT[i]}$ 個`, on: z === i })); },
  thumb: { st: 3 },
  points: [
    '実数解の個数は、左辺のグラフと直線 $y=k$ の<b>共有点の個数</b>。',
    '$y=|f(x)|$：$y=f(x)$ の $x$ 軸より下の部分を、$x$ 軸で上へ折り返す。',
    '$y=f(|x|)$：$y=f(x)$ の $x\\geqq0$ の部分を、$y$ 軸で左へも写す。',
    '個数の境目は、直線が<b>とがった点</b>か<b>山・谷の頂点</b>を通るとき。'
  ],
  exercises: [
    { level: '基本', q: '$y=|x^2-9|$ を、絶対値記号を使わずに表せ。また、グラフがとがる点と $y$ 軸との交点の座標を答えよ。', hint: '$x^2-9$ の符号が変わるのは $x=\\pm3$。',
      a: '$x\\leqq-3,\\ 3\\leqq x$ のとき $y=x^2-9$<br>$-3<x<3$ のとき $y=-x^2+9$<br>とがる点は $(-3,0)$ と $(3,0)$、$y$ 軸との交点は $(0,9)$。' },
    { level: '基本', q: '方程式 $|x^2-9|=5$ を解け。', hint: '絶対値が $5$ になるのは、中身が $5$ か $-5$ のとき。',
      a: '$x^2-9=5$ から $x=\\pm\\sqrt{14}$。<br>$x^2-9=-5$ から $x=\\pm2$。<br>よって $x=\\pm2,\\ \\pm\\sqrt{14}$。' },
    { level: '標準', q: '方程式 $|x^2-2x-3|-k=0$ の異なる実数解の個数を、$k$ の値で場合分けして求めよ。', hint: '$|x^2-2x-3|=k$ と直し、$y=|x^2-2x-3|$ と $y=k$ の共有点を数える。$x^2-2x-3=(x-1)^2-4$。',
      a: 'グラフは $(-1,0),\\ (3,0)$ でとがり、山の頂点は $(1,4)$。<br>$k<0$ のとき $0$ 個<br>$k=0,\\ k>4$ のとき $2$ 個<br>$k=4$ のとき $3$ 個<br>$0<k<4$ のとき $4$ 個' },
    { level: '標準', q: '方程式 $x^2-6|x|+5=k$ の異なる実数解の個数を、$k$ の値で場合分けして求めよ。', hint: '$x\\geqq0$ では $y=(x-3)^2-4$。これを $y$ 軸で左へ写す。',
      a: '谷の頂点は $(\\pm3,-4)$、とがった点は $(0,5)$。<br>$k<-4$ のとき $0$ 個<br>$k=-4,\\ k>5$ のとき $2$ 個<br>$k=5$ のとき $3$ 個<br>$-4<k<5$ のとき $4$ 個' },
    { level: '発展', q: '方程式 $|x^2-4x-5|=k$ が、異なる3つの正の解と1つの負の解をもつような $k$ の値の範囲を求めよ。', hint: '個数だけでなく、直線 $x=0$（$y$ 軸）のどちら側に共有点があるかも見る。$y$ 軸との交点の高さは？',
      a: '$x^2-4x-5=(x-2)^2-9$ から、グラフは $(-1,0),\\ (5,0)$ でとがり、山の頂点は $(2,9)$、$y$ 軸との交点は $(0,5)$。<br>解が4つになるのは $0<k<9$。このとき、いちばん左の解は $-1$ より小さく負、いちばん右の解は $5$ より大きく正。<br>左から3番目の解は $2$ より大きいので正。左から2番目の解は $-1$ と $2$ の間にあり、この間でグラフは右上がりだから、正になるのは $k>5$ のとき。<br>よって $5<k<9$。（$k=5$ では解の1つが $0$ になり、条件に合わない。）' }
  ]
});
})();
