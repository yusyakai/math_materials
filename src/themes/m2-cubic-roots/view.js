(() => {
const { C, num, poly } = MA, M = MA.math['m2-cubic-roots'];
const isP = s => s.mode === 'p', KEY = { A: 'a', B: 'b', C: 'c' };
const A = s => s[KEY[s.f]], Q = s => isP(s) ? M.byP(s.p) : M.F[s.f];
const VX = s => isP(s) ? [-3.3, 3.3] : { A: [-3.3, 3.3], B: [-1.3, 5.3], C: [-2.3, 4.3] }[s.f];
const VY = s => isP(s) ? [-7.8, 7.8] : { A: [-4.7, 4.9], B: [-2.7, 6.9], C: [-2.7, 6.9] }[s.f];
const NAME = ['α', 'β', 'γ'], TN = ['\\alpha', '\\beta', '\\gamma'];
const XT = g => MA.range(Math.ceil(g.x0), Math.floor(g.x1)).filter(v => v).map(v => [v, num(v)]);
const colX = x => x > 0 ? C.max : x < 0 ? C.min : C.sub;
const eq = v => Math.abs(v - Math.round(v * 100) / 100) < 1e-9 ? '=' + num(v) : '\\fallingdotseq ' + num(v);
/** f'(x) の符号で区切った区間 [左, 右, 符号] */
const signs = (q, x0, x1) => {
  const e = M.ext(q); if (!e) return [[x0, x1, q.s]];
  const [l, r] = [e.max.x, e.min.x].sort((a, b) => a - b); return [[x0, l, q.s], [l, r, -q.s], [r, x1, q.s]];
};
const colS = k => k > 0 ? C.max : C.min;
const drawF = (g, s) => {
  const q = Q(s), f = x => M.val(q, x), e = M.ext(q), a = isP(s) ? 0 : A(s), split = isP(s) || s.d;
  g.grid({ step: [1, 1] }).axes({ xticks: XT(g) });
  if (e && split) for (const k of ['max', 'min']) g.vline(e[k].x, { color: C.gray, dash: true, w: 1.6 });
  if (split) signs(q, g.x0, g.x1).forEach(([l, r, k]) => g.fn(f, { from: l, to: r, color: colS(k), w: 5 })); else g.fn(f, { w: 4.5 });
  if (e) for (const [k, t] of [['max', '極大'], ['min', '極小']]) g.pt(e[k].x, e[k].y, { r: 6, open: true, color: C.ink, label: t, dir: k === 'max' ? (split ? 'ne' : 'n') : !isP(s) && s.f === 'B' ? 'n' : !isP(s) && s.f === 'C' ? 'se' : split ? 'sw' : 's' });
  else g.pt(0, 0, { r: 6, open: true, color: C.ink });
  if (isP(s)) return;
  g.hline(a, { color: C.sub, w: 3.5 });
  // 直線の名前：a<0 では x 軸の目盛の文字を避けて下に置く（下に余地がなければ上）
  const Y = g.Y(a), down = Math.max(Y + g.fs * .8, g.Y(0) + g.fs * 2.3), low = a < 0 && down < g.h - g.pad[2] - g.fs * .5;
  g.text(g.x1, a, 'y=a', { color: C.sub, bold: true, fixed: true, anchor: 'r', dx: -4, dy: low ? down - Y : -g.fs * .8 });
  const rs = M.roots(q, a);
  rs.forEach((r, i) => {
    const c = colX(r.x), big = r.m > 1;
    if (Math.abs(a) > 1e-9) g.seg([r.x, a], [r.x, 0], { color: c, dash: true, w: 2.6 });
    g.pt(r.x, a, { color: c, r: big ? 10 : 7.5 });
    g.pt(r.x, 0, { color: c, r: big ? 10 : 7.5, label: NAME[i] + (big ? '（重解）' : ''), bold: true, size: 1.1, dir: a > 0 ? 's' : 'n' });
  });
};
const drawD = (g, s) => {
  const q = Q(s), d = x => M.der(q, x), e = M.ext(q), sg = signs(q, g.x0, g.x1);
  g.grid({ step: [1, 3] }).axes({ y: '', xticks: XT(g) });
  sg.forEach(([l, r, k]) => g.area(d, null, l, r, { fill: colS(k), fop: .2 }));
  if (e) for (const k of ['max', 'min']) g.vline(e[k].x, { color: C.gray, dash: true, w: 1.6 });
  sg.forEach(([l, r, k]) => g.fn(d, { from: l, to: r, color: colS(k), w: 4 }));
  // 上の帯：f'(x) の符号と f(x) の増減
  const top = g.pad[0], H = g.fs * 1.75, y1 = g.uy(top - 6), y0 = g.uy(top + H), ym = g.uy(top + H / 2 - 2), px = v => v / g.kx, py = v => v / g.ky;
  sg.forEach(([l, r, k]) => {
    const L = Math.max(l, g.x0), R = Math.min(r, g.x1), c = (L + R) / 2, w = (R - L) * g.kx;
    g.rect(L, y0, R - L, y1 - y0, { fill: '#ffffff', fop: 1, color: 'none' }).rect(L, y0, R - L, y1 - y0, { fill: colS(k), fop: .22, color: colS(k), w: 1.5 });
    const n = g.fs, wide = w > n * 3.6, off = wide ? n * .9 : 0;
    if (w > n * 1.2) g.text(c, ym, k > 0 ? '＋' : '−', { fixed: true, dx: -off, color: colS(k), bold: true, size: 1.15 });
    if (wide) { const o = c + px(off), a = px(n * .5), b = py(n * .42) * k; g.arrow([o - a, ym - b], [o + a, ym + b], { color: colS(k), w: 3 }); }
  });
  if (e) for (const k of ['max', 'min']) g.pt(e[k].x, 0, { r: 7, open: true, color: C.ink });
  else if (Math.abs(q.P) < 1e-9) g.pt(0, 0, { r: 7, open: true, color: C.ink });
};
MA.define({
  id: 'm2-cubic-roots', subject: '2', unit: '微分法と積分法',
  title: '3次関数のグラフと実数解の個数',
  lead: '直線 $y=a$ を上下に動かして、方程式 $f(x)=a$ の解が<b>いつ重なり、いつ消えるか</b>を見よう。',
  params: [
    { key: 'mode', type: 'choice', label: '動かすもの', init: 'a', options: [['a', '直線 $y=a$'], ['p', '曲線 $y=x^3-3px$']] },
    { key: 'f', type: 'choice', label: '$f(x)$', init: 'A', when: s => !isP(s), options: [['A', '$x^3-3x$'], ['B', '$x^3-6x^2+9x$'], ['C', '$-x^3+3x^2$']] },
    { key: 'a', label: '$a$', name: 'a', min: -4, max: 4, step: .1, init: 1, marks: [-2, 0, 2], when: s => !isP(s) && s.f === 'A' },
    { key: 'b', label: '$a$', name: 'a', min: -2, max: 6, step: .1, init: 1, marks: [0, 4], when: s => !isP(s) && s.f === 'B' },
    { key: 'c', label: '$a$', name: 'a', min: -2, max: 6, step: .1, init: 1, marks: [0, 4], when: s => !isP(s) && s.f === 'C' },
    { key: 'p', label: '$p$', name: 'p', min: -2, max: 2, step: .1, init: 1.2, marks: [0, 1], when: isP },
    { key: 'd', type: 'toggle', label: "$f'(x)$ のグラフを下に並べる", init: false, when: s => !isP(s) }
  ],
  layout: 'col',
  plots: [
    { ratio: .84, view: s => ({ x: VX(s), y: VY(s) }), draw: drawF,
      handles: (s, g) => isP(s) ? [{ x: Math.sqrt(Math.max(0, s.p)), y: M.val(Q(s), Math.sqrt(Math.max(0, s.p))), name: '極小の点を動かす', move: x => ({ p: Math.max(0, x) ** 2 }) }]
        : [{ x: g.ux(g.pad[3] + 22), y: A(s), name: '直線を上下に動かす', move: (x, y) => ({ [KEY[s.f]]: y }) }] },
    { ratio: .52, when: s => isP(s) || s.d, title: "$f'(x)$ のグラフと符号（帯の矢印は $f(x)$ の増減）",
      view: s => ({ x: VX(s), y: isP(s) ? [-7.5, 15] : s.f === 'C' ? [-9, 8] : [-4.5, 12.5] }), draw: drawD }
  ],
  formula: s => isP(s) ? `$f(x)=x^3-3px=${poly([1, 0, -3 * s.p, 0])}$` : `$${poly(M.F[s.f].cs)}=a$`,
  readout: s => {
    const q = Q(s), e = M.ext(q);
    if (isP(s)) { const r = Math.sqrt(Math.max(0, s.p)), n = M.roots(q, 0).length; return [
      ["$f'(x)=0$ の解", s.p < 0 ? '実数解なし' : s.p === 0 ? '$x=0$（重解）' : `$x=\\pm\\sqrt{p}${eq(r).replace(/ /, ' \\pm').replace(/^=/, '=\\pm')}$`],
      ['極大値', e ? `$2p\\sqrt{p}${eq(e.max.y)}$` : 'なし', C.max], ['極小値', e ? `$-2p\\sqrt{p}${eq(e.min.y)}$` : 'なし', C.min],
      ['$x$ 軸との共有点', `$${n}$ 個`]]; }
    const rs = M.roots(q, A(s)), c = M.count(rs);
    return [['実数解', rs.map((r, i) => `$${TN[i]}${eq(r.x)}$${r.m > 1 ? '（重解）' : ''}`).join('、')],
      ['異なる実数解', `$${c.n}$ 個`], ['正の解', `$${c.pos}$ 個`, C.max], ['負の解', `$${c.neg}$ 個${c.zero ? '（ほかに $x=0$）' : ''}`, C.min]];
  },
  cases: s => {
    if (isP(s)) return { groups: [{ title: '極値があるかないか', items: [
      { when: '$p<0$', then: "つねに $f'(x)>0$。極値なし", on: s.p < 0 }, { when: '$p=0$', then: "$f'(0)=0$ だが符号は変わらない。極値なし", on: s.p === 0 },
      { when: '$p>0$', then: "$f'(x)$ の符号が2回変わる。極大・極小が1つずつ", on: s.p > 0 }] }] };
    const { max, min } = M.ext(Q(s)), L = Math.round(min.y), H = Math.round(max.y), a = A(s);
    return { groups: [{ title: '異なる実数解の個数', items: [
      { when: `$a>${H}$`, then: '1個（極大より上）', on: a > H }, { when: `$a=${H}$`, then: '2個（極大の点で接する）', on: a === H },
      { when: `$${L}<a<${H}$`, then: '3個（極小と極大の間）', on: a > L && a < H }, { when: `$a=${L}$`, then: '2個（極小の点で接する）', on: a === L },
      { when: `$a<${L}$`, then: '1個（極小より下）', on: a < L }] }] };
  },
  questions: [
    { q: '$x^3-3x=a$ で、$a$ を $-4$ から $4$ まで大きくしていく。異なる実数解の個数はどのように変わっていくだろう。「結果をかくす」を押してから、変わり目の $a$ の値も予想しよう。', set: { mode: 'a', f: 'A', a: -4, d: false },
      a: '$1\\to2\\to3\\to2\\to1$ 個と変わる。変わり目は $a=-2$ と $a=2$、つまり直線 $y=a$ が<b>極小・極大の点の高さ</b>に来たとき。ちょうど $2$ 個になるのはこの瞬間だけ。', show: { mode: 'a', f: 'A', a: -2 } },
    { q: '$a=1$ から $a$ を大きくしていくと、$x$ 軸上の3つの解はそれぞれどちらへ動くだろう。なくなってしまう解はどれで、なくなる直前に何が起こるだろう。', set: { mode: 'a', f: 'A', a: 1, d: false },
      a: '右の正の解 $\\gamma$ は右へ動き続ける。$\\alpha$ は右へ、$\\beta$ は左へ動いて近づき、$a=2$ のとき $x=-1$ で<b>重なって重解</b>になり、その後2つとも消える。$a=2$ では $x^3-3x-2=(x+1)^2(x-2)=0$ となり、式からも重解と分かる。', show: { mode: 'a', f: 'A', a: 2 } },
    { q: '$x^3-6x^2+9x=a$ が異なる3つの実数解をもつとき、その中に負の解が入ることはあるだろうか。方程式を解かずに、グラフの形から説明しよう。', set: { mode: 'a', f: 'B', b: -1, d: false },
      a: 'ない。3つの解をもつのは $0<a<4$ のとき。グラフは原点を通り、$x<0$ の部分はすべて $x$ 軸より下にあるので、$x$ 軸より上にある直線 $y=a$ とは $x<0$ で交わらない。3つとも正の解になる。<b>$y$ 軸との交点の高さ $f(0)$</b> が、解の正負を分ける目印になる。', show: { mode: 'a', f: 'B', b: 2 } },
    { q: '曲線 $y=x^3-3px$ の $p$ を $2$ から小さくしていくと、山と谷はどうなるだろう。$p=0$ のとき $f\'(0)=0$ だが、そこは極値といえるだろうか。「結果をかくす」を押してから考えよう。', set: { mode: 'p', p: 2 },
      a: '山と谷は近づきながら低く浅くなり、$p=0$ で原点に集まって消える。$p=0$ では $f\'(x)=3x^2$ で、$x=0$ の前後とも正。増加から減少に変わらないので<b>極値ではない</b>。極値になるには $f\'(x)=0$ だけでなく、<b>符号が変わる</b>ことが必要。', show: { mode: 'p', p: 0 } }
  ],
  explain: `<h3>方程式の解を、グラフの共有点と見る</h3><p>$f(x)=a$ の実数解は、曲線 $y=f(x)$ と直線 $y=a$ の<b>共有点の $x$ 座標</b>。曲線は動かず、直線だけが上下に動くので、極大・極小の高さと比べれば個数が分かる。</p>
<ol><li>定数 $a$ だけを右辺に移し、$f(x)=a$ の形にする。</li><li>$f'(x)$ の符号から増減表を作り、極大値と極小値を求める。</li><li>$y=f(x)$ のグラフに、直線 $y=a$ を重ねて数える。</li></ol>
<h3>$f(x)=x^3-3x$ の増減表</h3><p>$f'(x)=3x^2-3=3(x+1)(x-1)$</p>
<table><tr><th>$x$</th><td>$\\cdots$</td><td>$-1$</td><td>$\\cdots$</td><td>$1$</td><td>$\\cdots$</td></tr><tr><th>$f'(x)$</th><td>$+$</td><td>$0$</td><td>$-$</td><td>$0$</td><td>$+$</td></tr><tr><th>$f(x)$</th><td>$\\nearrow$</td><td>極大 $2$</td><td>$\\searrow$</td><td>極小 $-2$</td><td>$\\nearrow$</td></tr></table>
<p>$-2<a<2$ で3個、$a=\\pm2$ で2個、$a<-2,\\ 2<a$ で1個。</p>
<h3>3次関数に極値があるかどうか</h3><p>$f'(x)$ は2次式だから、$f'(x)=0$ が<b>異なる2つの実数解</b>をもつときだけ符号が変わり、極大と極小が1つずつ現れる。重解や実数解なしのときは、$f(x)$ はつねに増加（またはつねに減少）で、$f(x)=a$ の実数解はいつも1個。</p>
<h3>つまずきやすい所</h3><ul><li>「2個」は<b>異なる</b>実数解の数。片方は重解になっている。</li><li>解の正負まで問われたら、極値のほかに $f(0)$ の高さも境目になる。</li><li>$f'(c)=0$ でも、前後で符号が変わらなければ極値ではない。</li><li>答える値は $y$ の値（極値）の範囲。極値をとる $x$ の値と取りちがえない。</li></ul>`,
  exercises: [
    { level: '基本', q: '方程式 $x^3-12x=a$ の異なる実数解の個数を、定数 $a$ の値で場合分けして求めよ。', hint: '$y=x^3-12x$ の極大値と極小値を求める。',
      a: "$f'(x)=3(x+2)(x-2)$ から、極大値 $f(-2)=16$、極小値 $f(2)=-16$。<br>$-16<a<16$ のとき $3$ 個<br>$a=\\pm16$ のとき $2$ 個<br>$a<-16,\\ 16<a$ のとき $1$ 個" },
    { level: '基本', q: '方程式 $x^3-3x^2-9x+5=0$ の異なる実数解の個数を求めよ。', hint: '直線は $x$ 軸（$y=0$）。極大値と極小値の符号を見る。',
      a: "$f'(x)=3(x+1)(x-3)$ から、極大値 $f(-1)=10>0$、極小値 $f(3)=-22<0$。$x$ 軸は極小と極大の間を通るので $3$ 個。" },
    { level: '標準', q: '方程式 $2x^3+3x^2-12x=a$ が、異なる2つの正の解と1つの負の解をもつような定数 $a$ の値の範囲を求めよ。', hint: '極値の高さと、$f(0)$ の高さを調べる。',
      a: "$f'(x)=6(x+2)(x-1)$ から、極大値 $f(-2)=20$、極小値 $f(1)=-7$、また $f(0)=0$。<br>$x>0$ で2回交わるのは、直線 $y=a$ が極小値 $-7$ より上で $f(0)=0$ より下のとき。このとき $x<0$ では1回だけ交わる。よって $-7<a<0$。" },
    { level: '標準', q: '関数 $y=x^3+kx^2+3x+1$ が極値をもたないような定数 $k$ の値の範囲を求めよ。', hint: "$y'$ の符号が変わらない条件を考える。",
      a: "$y'=3x^2+2kx+3$。$y'=0$ が異なる2つの実数解をもたなければよいから、$\\dfrac{D}{4}=k^2-9\\leqq0$。よって $-3\\leqq k\\leqq3$。<br>$k=\\pm3$ では $y'=0$ が重解をもつが、符号は変わらないので極値はない。" },
    { level: '発展', q: '$a>0$ とする。方程式 $x^3-3a^2x+16=0$ の異なる実数解の個数を、$a$ の値で場合分けして求めよ。', hint: '定数項だけを移せないので、曲線のほうが動くと考える。極大値と極小値の符号を調べる。',
      a: "$f(x)=x^3-3a^2x+16$ とすると $f'(x)=3(x+a)(x-a)$。極大値 $f(-a)=16+2a^3$ はつねに正。極小値 $f(a)=16-2a^3$ の符号で決まる。<br>$0<a<2$ のとき（極小値が正） $1$ 個<br>$a=2$ のとき（極小値が $0$） $2$ 個<br>$a>2$ のとき（極小値が負） $3$ 個" }
  ],
  thumb: { mode: 'a', f: 'A', a: 1 }
});
})();
