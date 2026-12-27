(() => {
const { C, num, poly } = MA, M = MA.math['m2-area'];
const P = C.max, N = C.min, sum = s => s.mode === 'sum', lin = s => s.mode === 'line', L = s => M.line(s.k, s.m, s.n);
const exact = v => /\\|^-?\d+$/.test(MA.frac(v)) || Math.abs(v - MA.round(v, 3)) < 1e-9;
const eq = v => (exact(v) ? '=' : '\\fallingdotseq ') + (exact(v) ? MA.frac(v) : num(v, 2));
const sg = v => Math.abs(v) < .005 ? '0' : (v > 0 ? '+' : '−') + num(Math.abs(v), 2);
const kx = k => `${k === 1 ? '' : k === -1 ? '-' : k}x^2`;
const flip = s => ({ m: -s.m || 0, n: -s.n || 0 });
MA.define({
  id: 'm2-area', subject: '2', unit: '微分法と積分法',
  title: '定積分と面積',
  lead: '色を塗り進めて、<b>積み上がる量がいつ増え、いつ減るか</b>を見つけよう。',
  params: [
    { key: 'mode', type: 'choice', label: '見方', init: 'sum', options: [['sum', '積み上がり'], ['line', '放物線と直線']] },
    { key: 'x', label: '塗る右端 $x$', name: 'x', min: 0, max: 4, step: .1, init: 2.4, marks: [0, 1, 2, 3, 4], when: sum },
    { key: 'a', type: 'choice', label: '塗り始め $a$', init: 0, options: [[0, '0'], [1, '1'], [2, '2']], when: sum },
    { key: 'abs', type: 'toggle', label: '面積の合計も重ねる', init: false, when: sum },
    { key: 'm', label: '直線の傾き $m$', name: 'm', min: -2, max: 2, step: .5, init: 1, marks: [-2, -1, 0, 1, 2], when: lin },
    { key: 'n', label: '直線の切片 $n$', name: 'n', min: -4, max: 4, step: .25, init: 2, marks: [-4, -1, 0, 1, 4], when: lin },
    { key: 'k', type: 'choice', label: '放物線', init: 1, options: [[1, '$y=x^2$'], [2, '$y=2x^2$'], [-1, '$y=-x^2$']], onset: (v, s) => v * s.k < 0 ? flip(s) : {}, when: lin }
  ],
  normalize: s => s.x < s.a ? { x: s.a } : {},
  layout: 'col',
  plots: [
    { ratio: .6, when: sum, title: '$y=f(x)$ と $x$ 軸の間を塗る', view: { x: [-.55, 4.6], y: [-4.6, 10.4] }, draw(g, s) {
      const { x, a } = s, v = M.f(x), q = M.sign(x), c = q > 0 ? P : q < 0 ? N : C.gray;
      g.grid({ step: [1, 1] }).axes({ yticks: [[9, '9']], xticks: [[1, '1'], [3, '3'], [4, '4']] });
      const ps = M.parts(a, x);
      ps.forEach(p => g.area(M.f, null, p.from, p.to, { fill: p.pos ? P : N, fop: .4 }));
      g.fn(M.f, { w: 4 });
      if (q) g.seg([x, 0], [x, v], { color: c, w: 7 });
      g.seg([a, 0], [x, 0], { color: C.gold, w: 5 }).pt(a, 0, { color: C.gold, r: 6 }).pt(x, 0, { color: C.gold, r: 6 });
      g.pt(x, v, { color: C.accent, r: 8 });
      g.text(x, v, `f(x)=${num(v, 2)}`, { color: C.accent, bold: true, dir: x < 1.5 ? 'e' : x < 3.1 ? (v < 0 ? 's' : 'n') : 'w', gap: 12 });
      ps.forEach(p => { const h = p.pos; if (p.to - p.from < (h ? .55 : .95)) return; const mid = h ? (p.from < 1 ? p.from + .3 * (p.to - p.from) : p.to - .27 * (p.to - p.from)) : (p.from + p.to) / 2; g.text(mid, M.f(mid) * (h ? .42 : .55), sg(p.v), { color: h ? P : N, bold: true, size: 1.15, fixed: true, anchor: 'm' }); });
    } },
    { ratio: .55, when: sum, title: '塗った量を高さにした $S(x)$（<b style="color:#d9480f">増える</b>・<b style="color:#0b7a75">減る</b>）', view: s => ({ x: [-.55, 4.6], y: s.abs ? [-5, 13.6] : [-5, 6] }), draw(g, s) {
      const { x, a } = s, S = t => M.S(a, t), v = S(x), q = M.sign(x), k = M.f(x);
      g.grid({ step: [1, s.abs ? 2 : 1] }).axes({ y: 'S', yticks: s.abs ? [[-4, '-4'], [4, '4'], [8, '8'], [12, '12']] : [[-4, '-4'], [4, '4']], xticks: [[1, '1'], [2, '2'], [3, '3'], [4, '4']] });
      if (s.abs && x > a) { g.fn(t => M.area(a, t), { from: a, to: x, color: C.sub, w: 3, dash: true }); g.pt(x, M.area(a, x), { color: C.sub, r: 7, label: `面積 ${num(M.area(a, x), 2)}`, bold: true, dir: x > 2.6 ? 'w' : 'e' }); }
      M.parts(a, x).forEach(p => g.fn(S, { from: p.from, to: p.to, color: p.pos ? P : N, w: 5 }));
      g.seg([x, 0], [x, v], { color: C.gray, w: 2, dash: true });
      const d = Math.min(.55, 2.2 / Math.max(1, Math.abs(k))); g.secret(g => g.seg([x - d, v - k * d], [x + d, v + k * d], { color: C.accent, w: 3 }));
      g.pt(a, 0, { color: C.gold, r: 6 }).pt(x, v, { color: C.accent, r: 8 });
      g.text(x, v, `S=${num(v, 2)}`, { color: C.ink, bold: true, dir: x < 1.6 ? 'e' : x < 3.1 ? 'ne' : 'w', gap: 14 });
      g.text(x + (k < 0 ? -d : d), v + Math.abs(k) * d, `傾き ${num(k, 2)}`, { color: C.accent, bold: true, dir: k < 0 ? 'e' : x > 3.2 ? 'w' : 'e', gap: 10, secret: true });
    } },
    { ratio: .78, when: lin, title: '放物線と直線で囲まれた部分', view: s => ({ x: [-4, 4], y: s.k > 0 ? [-4.4, 11.4] : [-11.4, 4.4] }), draw(g, s) {
      const r = L(s), up = s.k > 0;
      g.grid({ step: [1, 1] }).axes({ xticks: [[-2, '-2'], [2, '2']], yticks: [[up ? 5 : -5, up ? '5' : '-5'], [up ? 10 : -10, up ? '10' : '-10']] });
      if (r.count === 2) g.area(r.lin, r.par, r.al, r.be, { fill: C.gold, fop: .38 });
      g.fn(r.par, { w: 4 }).fn(r.lin, { color: C.sub, w: 4 });
      { const e = (s.m >= 0 ? -1 : 1) * Math.sqrt(6.5 / Math.abs(s.k)); g.text(e, r.par(e), ({ 1: 'y=x^{2}', 2: 'y=2x^{2}', '-1': 'y=-x^{2}' })[s.k], { color: C.main, bold: true, dir: s.m >= 0 ? 'w' : 'e', gap: 12 }); }
      if (r.count === 2) {
        const c = (r.al + r.be) / 2;
        for (const e of [r.al, r.be]) g.seg([e, 0], [e, r.par(e)], { color: C.gray, dash: true, w: 2 });
        g.seg([r.al, 0], [r.be, 0], { color: C.max, w: 7 });
        g.pt(r.al, r.par(r.al), { r: 8, color: C.max, label: 'α', bold: true, dir: 'w' }).pt(r.be, r.par(r.be), { r: 8, color: C.max, label: 'β', bold: true, dir: 'e' });
        g.text(c, 0, `幅 ${num(r.width, 2)}`, { color: C.max, bold: true, dir: up ? 's' : 'n', gap: 12 });
      } else if (r.count === 1) g.pt(r.al, r.par(r.al), { r: 9, color: C.max, label: '接点', bold: true, dir: up ? 'n' : 's' });
    }, handles: s => [{ x: 0, y: s.n, name: '切片', move: (x, y) => ({ n: y }) }] },
    { ratio: .5, when: lin, title: '横軸は幅 $w=\\beta-\\alpha$、縦軸は<b>面積</b>', view: s => ({ x: [-.45, 5.3], y: [-2, 17] }), draw(g, s) {
      const r = L(s), k = Math.abs(s.k), w = r.width;
      g.grid({ step: [1, 2] }).axes({ x: 'w', y: '面積', xticks: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], yticks: [[4, '4'], [8, '8'], [12, '12'], [16, '16']] });
      g.secret(g => g.fn(t => k * t ** 3 / 6, { from: 0, to: 5.3, color: C.gold, w: 3 }));
      if (r.count === 2) g.seg([0, 0], [w, 0], { color: C.max, w: 7 }).seg([w, 0], [w, r.S], { color: C.gold, w: 6 }).seg([0, r.S], [w, r.S], { color: C.gray, w: 2, dash: true });
      if (r.count) g.pt(w, r.S, { r: 9, color: C.max, label: r.count === 2 ? num(r.S, 2) : '面積 0', bold: true, dir: 'nw' });
      else g.text(2.6, 13, '囲まれた部分がない', { bold: true, color: C.gray, fixed: true, anchor: 'm' });
    } }
  ],
  formula: s => sum(s) ? `$f(x)=3(x-1)(x-3)$<br>$S(x)=\\displaystyle\\int_{${s.a}}^{x}f(t)\\,dt$` : `$y=${kx(s.k)},\\quad y=${poly([s.m, s.n])}$`,
  readout: s => {
    if (sum(s)) { const x = num(s.x), A = M.area(s.a, s.x), v = M.S(s.a, s.x); return [
      ['グラフの高さ', `$f(${x})=${num(M.f(s.x), 2)}$`, C.accent], ['定積分', `$S(${x})=${num(v, 3)}$`, C.main], ['塗った面積の合計', `$${num(A, 3)}$`, C.sub]]; }
    const r = L(s); return [
      ['共有点', r.count === 2 ? `$\\alpha${eq(r.al)},\\ \\beta${eq(r.be)}$` : r.count ? `$x${eq(r.al)}$ で接する` : 'なし', C.max],
      ['幅 $w$', r.count === 2 ? `$\\beta-\\alpha${eq(r.width)}$` : '―', C.max], ['面積', r.count === 2 ? `$S${eq(r.S)}$` : '囲まれた部分がない', C.gold]];
  },
  cases: s => sum(s)
    ? [1, 0, -1].map((q, i) => ({ when: ['$f(x)>0$', '$f(x)=0$', '$f(x)<0$'][i], then: ['$S(x)$ は増えている', '$S(x)$ のグラフの接線が水平', '$S(x)$ は減っている'][i], on: M.sign(s.x) === q }))
    : [2, 1, 0].map((c, i) => ({ when: ['共有点が2個', '共有点が1個（接する）', '共有点がない'][i], then: ['囲まれた部分がある', 'つぶれて面積 $0$', '囲まれた部分がない'][i], on: L(s).count === c })),
  questions: [
    { q: '$x$ を $0$ から $4$ まで動かして塗り進める。曲線 $y=f(x)$ は $x=0$ からすぐに下がっていく。では、2枚目の $S(x)$ も下がるだろうか。「結果をかくす」を押してから、動かす前に $S(x)$ のグラフの形をノートにかこう。', set: { mode: 'sum', a: 0, x: 0, abs: false },
      a: '下がらない。$0\\leqq x\\leqq1$ では $S(x)$ は<b>増える</b>。増え方を決めるのは $f(x)$ の「上がり下がり」ではなく「高さの符号」だから。$f(x)>0$ の間は増え、$f(x)$ が小さくなるほど増え方がゆるやかになり、$x=1$ で止まる。$1<x<3$ では減り、$x=3$ から再び増える。', show: { mode: 'sum', a: 0, x: 1, abs: false } },
    { q: '$x=3$ まで塗ると、色のついた部分はたくさんあるのに $S$ の点は $x$ 軸の上に戻る。なぜだろう。「塗った面積」を知りたいときは、どう計算すればよいだろう。', set: { mode: 'sum', a: 0, x: 3, abs: false },
      a: '$x$ 軸より下の部分は、定積分では<b>マイナス</b>として加わる。$0$ から $1$ までの $+4$ と、$1$ から $3$ までの $-4$ が打ち消し合って $0$。面積は $x=1$ で区切り、負の部分の符号を変えて $4+4=8$ とする。', show: { mode: 'sum', a: 0, x: 3, abs: true } },
    { q: '放物線 $y=x^2$ と直線 $y=1$ の幅は $2$。直線を $y=4$ まで上げると幅は $4$ で、ちょうど2倍になる。囲まれた面積は何倍になるだろう。「結果をかくす」を押してから、予想を手で挙げよう。', set: { mode: 'line', k: 1, m: 0, n: 1 },
      a: '8倍。$\\dfrac43$ から $\\dfrac{32}{3}$ になる。横の幅が2倍になると、縦の厚み（いちばん厚い所）は $1$ から $4$ へ4倍になる。$2\\times4=8$。幅の<b>3乗</b>に比例している。', show: { mode: 'line', k: 1, m: 0, n: 4 } },
    { q: '直線 $y=1$ と同じ面積を $y=x^2$ から切り取る、<b>傾いた</b>直線はあるだろうか。$m=2$ にして $n$ を動かし、探そう。見つけたら、2つの図形で等しいものを挙げよう。', set: { mode: 'line', k: 1, m: 2, n: 2 },
      a: 'ある。$y=2x$（$n=0$）では交点が $x=0,\\ 2$ で、幅はやはり $2$。どちらも縦の厚みは「両端で $0$、中央で最大 $1$」と同じように変わるので、縦に細く切った帯の長さが1本ずつ等しい。だから、傾きが違っても幅が同じなら面積も同じ。', show: { mode: 'line', k: 1, m: 2, n: 0 } }
  ],
  explain: `<h3>塗り進める速さは「その場所の高さ」</h3><p>$S(x)=\\displaystyle\\int_a^x f(t)\\,dt$ とする。右端を $x$ から $h$ だけ進めると、増えるのは幅 $h$、高さがほぼ $f(x)$ の細い帯。だから $\\dfrac{S(x+h)-S(x)}{h}$ は $f(x)$ に近づき、<b>$S'(x)=f(x)$</b> になる。1枚目の<b>高さ</b>が、2枚目の<b>接線の傾き</b>として現れている。</p>
<ul><li>塗り始め $a$ を変えても、2枚目の曲線は上下にずれるだけで形は同じ。このずれが積分定数にあたる。</li><li>$S(a)=0$ なので、$F'(x)=f(x)$ となる $F$ を1つ見つければ $S(x)=F(x)-F(a)$ と計算できる。</li></ul>
<h3>定積分と面積の違い</h3><table><tr><th></th><th>$x$ 軸より上</th><th>$x$ 軸より下</th></tr><tr><td>定積分 $\\int f(x)\\,dx$</td><td>そのまま加える</td><td>引く</td></tr><tr><td>面積 $\\int |f(x)|\\,dx$</td><td>そのまま加える</td><td>符号を変えて加える</td></tr></table>
<h3>放物線と直線で囲まれた面積</h3><p>放物線の $x^2$ の係数を $a$、交点の $x$ 座標を $\\alpha,\\ \\beta\\ (\\alpha<\\beta)$ とすると、（上の式）$-$（下の式）は両端で $0$ になる2次式なので $|a|(x-\\alpha)(\\beta-x)$ と書ける。これを積分して</p><p>$$S=\\int_\\alpha^\\beta |a|(x-\\alpha)(\\beta-x)\\,dx=\\frac{|a|}{6}(\\beta-\\alpha)^3$$</p><p>面積を決めるのは $x^2$ の係数と幅だけで、直線の傾きや位置は幅を通してしか効かない。</p>
<h3>つまずきやすい所</h3><ul><li>「面積を求めよ」では、先にグラフと $x$ 軸の交点を調べ、上下が入れかわる所で区切る。</li><li>2つのグラフの間の面積は「上 $-$ 下」。$x$ 軸をまたいでいても区切らなくてよい。</li><li>上の公式が使えるのは、両端がどちらも<b>交点</b>のときだけ。</li></ul>`,
  exercises: [
    { level: '基本', q: '$f(x)=x^2-2x$ について、(1) $\\displaystyle\\int_0^3 f(x)\\,dx$ を求めよ。(2) $0\\leqq x\\leqq3$ で、曲線 $y=f(x)$ と $x$ 軸、直線 $x=3$ で囲まれた2つの部分の面積の和を求めよ。', hint: '$f(x)=x(x-2)$ の符号は $x=2$ で変わる。',
      a: '(1) $\\Bigl[\\dfrac{x^3}{3}-x^2\\Bigr]_0^3=9-9=0$<br>(2) $0\\leqq x\\leqq2$ では $f(x)\\leqq0$ なので $-\\displaystyle\\int_0^2 f(x)\\,dx=\\dfrac43$、$2\\leqq x\\leqq3$ では $\\displaystyle\\int_2^3 f(x)\\,dx=\\dfrac43$。和は $\\dfrac83$。' },
    { level: '基本', q: '放物線 $y=2x^2-3x$ と直線 $y=x+6$ で囲まれた部分の面積を求めよ。', hint: '交点の $x$ 座標を求め、$x^2$ の係数に注意して幅の公式を使う。',
      a: '$2x^2-3x=x+6$ から $2(x+1)(x-3)=0$、$x=-1,\\ 3$。直線が上にあるので<br>$S=\\displaystyle\\int_{-1}^{3}\\{-2(x+1)(x-3)\\}\\,dx=\\dfrac26\\{3-(-1)\\}^3=\\dfrac{64}{3}$' },
    { level: '標準', q: '$x\\geqq0$ で $S(x)=\\displaystyle\\int_0^x(t^2-4)\\,dt$ とする。(1) $S(x)$ が最小となる $x$ と最小値を求めよ。(2) $S(x)=0$ となる正の $x$ を求めよ。', hint: '$S\'(x)=x^2-4$。(2)は、負の部分と正の部分が打ち消し合う所。',
      a: '(1) $S\'(x)=(x+2)(x-2)$ なので、$0<x<2$ で減り $x>2$ で増える。$x=2$ のとき最小値 $\\dfrac83-8=-\\dfrac{16}{3}$。<br>(2) $\\dfrac{x^3}{3}-4x=\\dfrac{x}{3}(x^2-12)=0$、$x>0$ から $x=2\\sqrt3$。' },
    { level: '標準', q: '$k>0$ とする。放物線 $y=x^2$ と直線 $y=kx$ で囲まれた部分の面積が $36$ のとき、$k$ の値を求めよ。', hint: '交点は $x=0$ と $x=k$。',
      a: '$S=\\displaystyle\\int_0^k(kx-x^2)\\,dx=\\dfrac{k^3}{6}$。$\\dfrac{k^3}{6}=36$ から $k^3=216$、$k=6$。' },
    { level: '発展', q: '点 $(1,\\ 2)$ を通る傾き $m$ の直線と放物線 $y=x^2$ で囲まれた部分の面積が最小になる $m$ の値と、その最小値を求めよ。', hint: '面積が最小になるのは幅 $\\beta-\\alpha$ が最小のとき。$(\\beta-\\alpha)^2$ を $m$ で表す。',
      a: '直線は $y=m(x-1)+2$。交点は $x^2-mx+m-2=0$ の2つの解 $\\alpha,\\ \\beta$ で、<br>$(\\beta-\\alpha)^2=m^2-4(m-2)=(m-2)^2+4$。これは正なので必ず2点で交わり、$m=2$ のとき最小で、幅は $2$。<br>面積の最小値は $\\dfrac{2^3}{6}=\\dfrac43$（$m=2$、直線 $y=2x$）。', show: { mode: 'line', k: 1, m: 2, n: 0 } }
  ],
  thumb: { mode: 'sum', a: 0, x: 3.6 }, thumbPlot: 0
});
})();
