(() => {
const { C, num } = MA, M = MA.math['m1-correlation'];
const XB = '\\bar{x}', YB = '\\bar{y}';
const P = s => M.points(s.d, s.px, s.py, s.tr), S = s => M.stats(P(s));
const rd = v => MA.round(v, 9), eq = (v, d = 2) => Math.abs(v - MA.round(v, d)) < 1e-9 ? '=' : '\\fallingdotseq ';
const par = v => v < -.004 ? `(${num(v)})` : num(v);
const col = v => v > 1e-9 ? C.max : v < -1e-9 ? C.min : C.gray;
const at = (d, px, py, more) => ({ d, px, py, tr: 'raw', all: true, ...more });
const home = (d, more) => { const i = M.init(d); return at(d, i.px, i.py, more); };
MA.define({
  id: 'm1-correlation', subject: '1', unit: 'データの分析',
  title: '散布図と相関係数',
  lead: '点 $\\mathrm{P}$ を<b>1つだけ</b>動かして、相関係数 $r$ がどこまで変わるかを調べよう。',
  params: [
    { key: 'd', type: 'choice', label: 'データ（押すと $\\mathrm{P}$ は元の位置へ）', init: 'pos', options: [['pos', 'A'], ['weak', 'B'], ['none', 'C'], ['neg', 'D'], ['curve', 'E']], onset: v => M.init(v) },
    { key: 'px', label: '$\\mathrm{P}$ の $x$', name: 'Pのx', min: 0, max: 10, step: .5, init: 9, marks: [0, 5, 10] },
    { key: 'py', label: '$\\mathrm{P}$ の $y$', name: 'Pのy', min: 0, max: 10, step: .5, init: 8, marks: [0, 5, 10] },
    { key: 'tr', type: 'choice', label: '横軸の値', init: 'raw', options: [['raw', 'もとの $x$'], ['lin', '全部 $2x+3$ に']] },
    { key: 'all', type: 'toggle', label: '全部の点の長方形と、棒の図を見せる', init: true }
  ],
  layout: 'row',
  plots: [
    { ratio: .78, title: '長方形の面積＝偏差の積（<b style="color:#d9480f">＋</b> と <b style="color:#0b7a75">−</b>）',
      view: s => { const [k, c] = M.TR[s.tr]; return { x: [-.9 * k + c, 11.2 * k + c], y: [-1, 11.3] }; }, draw(g, s) {
      const pts = P(s), q = S(s), [k, c] = M.TR[s.tr], X = v => k * v + c, last = pts.length - 1, [a0, a1, b0, b1] = [X(-.4), X(10.6), -.4, 10.6];
      g.grid({ step: [k, 1] });
      const tick = [0, 2, 4, 6, 8, 10];
      g.seg([a0, 0], [a1, 0], { color: C.gray, w: 1.6 }).seg([X(0), b0], [X(0), b1], { color: C.gray, w: 1.6 });
      // 点Pが軸の上に来たら、重なる目盛りの数字を外へずらす
      const onX = v => s.py === 0 && Math.abs(s.px - v) < .6, onY = v => s.px === 0 && Math.abs(s.py - v) < .6;
      tick.forEach(v => { g.text(X(v), 0, num(X(v)), { fixed: true, dy: (onX(v) ? 22 : 15) * g.fs / 18, size: .8, color: '#5b6780' }); if (v) g.text(X(0), v, num(v), { fixed: true, dx: (onY(v) ? -23 : -13) * g.fs / 18, size: .8, color: '#5b6780' }); });
      g.text(X(10.55), 0, 'x', { fixed: true, dy: -13 * g.fs / 18 }).text(X(0), 10.95, 'y', { fixed: true, dx: -13 * g.fs / 18 });
      const rect = (i, on) => { const [x, y] = pts[i], v = q.prod[i]; if (Math.abs(v) < 1e-9) return; const cl = col(v);
        g.poly([[q.mx, q.my], [x, q.my], [x, y], [q.mx, y]], { close: true, fill: cl, fop: on ? .42 : .13, color: cl, w: on ? 4 : 1.4, dash: v < 0 }); };
      if (s.all) for (let i = 0; i < last; i++) rect(i, false);
      rect(last, true);
      g.seg([q.mx, 0], [q.mx, b1], { color: C.gold, w: 3 }).seg([X(0), q.my], [a1, q.my], { color: C.gold, w: 3 });
      g.text(q.mx, 10.95, XB, { fixed: true, color: C.gold, bold: true }).text(X(10.65), q.my, YB, { fixed: true, color: C.gold, bold: true, dx: 6 * g.fs / 18, dy: -2 });
      pts.forEach(([x, y], i) => { if (i < last) g.pt(x, y, { color: C.main, r: 6.5 }); });
      g.pt(...pts[last], { color: C.accent, r: 10, label: 'P', bold: true });
    }, handles: s => { const [k, c] = M.TR[s.tr]; return [{ x: k * s.px + c, y: s.py, name: '点P', move: (x, y) => ({ px: (x - c) / k, py: y }) }]; } },
    { ratio: .47, when: s => s.all, title: '積を棒にする。平均した高さが<b>共分散</b>',
      view: s => { const L = M.SPAN[s.d] * M.TR[s.tr][0]; return { x: [-.6, 16.6], y: [-L, L] }; }, draw(g, s) {
      const q = S(s), k = M.TR[s.tr][0], z = g.fs / 18, last = q.n - 1, bar = (x, w, v, o) => { if (Math.abs(v) > 1e-9) g.poly([[x, 0], [x + w, 0], [x + w, v], [x, v]], { close: true, ...o }); };
      const top = s.d === 'none' ? 40 : 20;
      for (let v = -top; v <= top; v += 10) { g.seg([.6, v * k], [16.5, v * k], { color: v ? '#d9e0ee' : C.gray, w: v ? 1.2 : 2 }); g.text(.6, v * k, num(v * k), { fixed: true, anchor: 'r', dx: -5 * z, size: .8, color: '#5b6780' }); }
      q.prod.forEach((v, i) => { const on = i === last; bar(.8 + i, .8, v, { fill: col(v), fop: on ? .85 : .4, color: on ? C.accent : col(v), w: on ? 3 : 1.4 }); });
      g.text(last + 1.2, q.prod[last] < 0 ? q.prod[last] : 0, 'P', { fixed: true, dy: 15 * z, color: C.accent, bold: true });
      // 共分散と、その限界 ±s_x s_y
      const x0 = 12.5, w = 1.9;
      g.seg([.8, q.sxy], [x0 + w, q.sxy], { color: C.sub, w: 2.4, dash: true });
      bar(x0, w, q.sxy, { fill: C.sub, fop: .75, color: C.sub, w: 2 });
      g.poly([[x0, -q.lim], [x0 + w, -q.lim], [x0 + w, q.lim], [x0, q.lim]], { close: true, color: '#22304d', w: 2.6 });
      const m = x0 + w / 2;
      g.text(m, q.lim, 's_{x}s_{y}', { fixed: true, dy: -15 * z }).text(m, -q.lim, '-s_{x}s_{y}', { fixed: true, dy: 16 * z });
      g.text(m, -q.lim, '共分散', { fixed: true, dy: 38 * z, color: C.sub, bold: true });
    } }
  ],
  formula: s => { const q = S(s); return `$r=\\dfrac{s_{xy}}{s_x s_y}=\\dfrac{${num(q.sxy)}}{${num(q.sx)}\\times ${num(q.sy)}}${eq(q.r)}${num(q.r)}$`; },
  readout: s => { const q = S(s), p = P(s)[9]; return [
    ['平均の点', `$(${XB},\\ ${YB})=(${num(q.mx)},\\ ${num(q.my)})$`, C.gold],
    ['$\\mathrm{P}$ の偏差の積', `$${par(rd(p[0] - q.mx))}\\times ${par(rd(p[1] - q.my))}${eq(q.prod[9])}${num(q.prod[9])}$`, C.accent],
    ['共分散 $s_{xy}$', `積の合計 $${num(rd(q.sxy * 10))}\\div 10${eq(q.sxy)}${num(q.sxy)}$`, C.sub],
    ['標準偏差', `$s_x${eq(q.sx)}${num(q.sx)},\\quad s_y${eq(q.sy)}${num(q.sy)}$`],
    ['相関係数 $r$', `<b>$${num(q.r)}$</b>`, col(q.r)]]; },
  questions: [
    { q: 'データAで、点 $\\mathrm{P}$ を<b>1つだけ</b>動かして $r$ をできるだけ小さくしたい。どこへ動かせばよいだろう。残り9点はそのままで、$r$ は負にできるだろうか。', set: home('pos'),
      a: '右下のすみ $(10,\\ 0)$。$\\mathrm{P}$ の長方形が大きな「−」になり、9点の「＋」を打ち消して $r$ は 約 $0.92$ から約 $0.23$ まで下がる。負にまではできないが、10個のうち1個で「強い相関」が「弱い相関」に変わる。', show: at('pos', 10, 0) },
    { q: 'データCの9点は、ばらばらに散らばっている。$\\mathrm{P}$ を1つ動かすだけで、「強い正の相関がある」と言えそうな $r$ を作れるだろうか。それは9点の傾向を表しているだろうか。', set: home('none'),
      a: '$\\mathrm{P}$ を右上の $(10,\\ 10)$ に離すと $r\\fallingdotseq 0.70$ になる。平均の点が $\\mathrm{P}$ のほうへ引かれ、$\\mathrm{P}$ の長方形だけがとび抜けて大きい。9点の傾向は何も変わっていないので、$r$ の値だけで判断せず、必ず散布図で外れた点がないかを見る。', show: at('none', 10, 10) },
    { q: 'データEの点は、なめらかな曲線に沿って並んでいる。$r$ は $1$ に近いだろうか、$0$ に近いだろうか。「結果をかくす」を押し、平均の線で分けた4つの部分の「＋」と「−」を考えて予想しよう。', set: home('curve', { all: false }),
      a: 'ほぼ $0$。左右がほぼ対称なので、右上の「＋」と左上の「−」、左下の「＋」と右下の「−」が打ち消し合う。$r$ が測るのは<b>直線</b>にどれだけ近いかで、「$r$ が $0$ に近い＝関係がない」ではない。', show: home('curve') },
    { q: '$x$ の値を全部「2倍して3を足す」。長方形の面積、共分散、$r$ のうち、変わるものと変わらないものはどれだろう。理由も考えよう。', set: home('weak'),
      a: '面積と共分散は2倍になり、$r$ は変わらない。$3$ を足しても平均も一緒にずれるので偏差は同じ。2倍すると偏差も $s_x$ も2倍になり、割り算で打ち消される。目盛りの数が変わるだけで、点の並び方は同じ。', show: home('weak', { tr: 'lin' }) }
  ],
  explain: `<h3>共分散は「符号つきの面積の平均」</h3><p>平均の線 $x=${XB}$、$y=${YB}$ で散布図を4つに分ける。点の<b>偏差の積</b> $(x-${XB})(y-${YB})$ は、平均の点とその点を向かい合う頂点とする長方形の面積に、符号をつけたもの。</p>
<ul><li>右上と左下の点は「＋」、左上と右下の点は「−」。</li><li>全部の平均が<b>共分散</b> $s_{xy}$。右上がりに並ぶほど「＋」が勝つ。</li></ul>
<h3>標準偏差の積で割るのはなぜか</h3><p>共分散は、cm を mm に直すだけで10倍になり、強さを比べられない。ところが共分散は必ず $-s_xs_y$ から $s_xs_y$ までの間に収まる（棒の図の黒い枠）。その枠のどこまで届いているかを表す割合が</p><p>$$r=\\frac{s_{xy}}{s_xs_y}\\qquad(-1\\leqq r\\leqq 1)$$</p><p>$r=\\pm1$ になるのは、全部の点が傾きのある1本の直線の上に並ぶとき。どちらかの標準偏差が $0$（全部同じ値）のときは、$r$ は決まらない。</p>
<h3>つまずきやすい所</h3><ul><li><b>$r$ は傾きではない。</b>点が直線に近ければ、傾きがゆるくても $r$ は $1$ に近い。</li><li><b>外れ値に弱い。</b>平均の点から遠い点ほど長方形が大きく、1点で $r$ が大きく変わる。</li><li><b>曲線の関係は測れない。</b>$r$ が $0$ に近くても、関係があることはある。</li><li><b>相関があっても、因果があるとは限らない。</b>$x$ が $y$ の原因なのか、その逆か、両方に影響する別のもの（人口、気温、年齢など）があるのか、偶然なのかは、$r$ からは分からない。</li></ul>`,
  exercises: [
    { level: '基本', q: '次の5組のデータの共分散 $s_{xy}$ と相関係数 $r$ を求めよ。<table style="margin:.4em 0;border-collapse:collapse"><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$x$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">4</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">6</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">8</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">10</td></tr><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$y$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">3</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">1</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">7</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">9</td></tr></table>', hint: '平均は $6$ と $5$。偏差の表を作る。',
      a: `偏差は $x$：$-4,-2,0,2,4$、$y$：$-2,-4,0,2,4$。<br>積の合計は $8+8+0+4+16=36$ なので $s_{xy}=36\\div5=7.2$。<br>分散はどちらも $40\\div5=8$ だから $r=\\dfrac{7.2}{\\sqrt8\\times\\sqrt8}=0.9$。` },
    { level: '基本', q: '$x$ の分散が $16$、$y$ の分散が $9$、共分散が $-6$ のとき、相関係数を求めよ。また、分散が同じままのとき、共分散がとりうる値の範囲を求めよ。', hint: '分散の正の平方根が標準偏差。',
      a: '$s_x=4,\\ s_y=3$ より $r=\\dfrac{-6}{4\\times3}=-0.5$。<br>$-1\\leqq r\\leqq1$ だから $-12\\leqq s_{xy}\\leqq12$。' },
    { level: '標準', q: '$x$ と $y$ の標準偏差は $2$ と $5$、共分散は $4$ である。$u=-2x+5,\\ v=3y-1$ とするとき、$u$ と $v$ の共分散と相関係数を求めよ。', hint: '偏差はそれぞれ何倍になるか。標準偏差は負にならない。',
      a: '$u$ の偏差は $x$ の偏差の $-2$ 倍、$v$ の偏差は $y$ の偏差の $3$ 倍。共分散は $-2\\times3\\times4=-24$。<br>標準偏差は $s_u=4,\\ s_v=15$ なので $r=\\dfrac{-24}{4\\times15}=-0.4$。もとの $r=\\dfrac{4}{2\\times5}=0.4$ と符号だけが変わる。' },
    { level: '標準', q: '10組のデータの共分散が $3.3$、相関係数が $0.6$ である。ここに、$x$ も $y$ もちょうど平均に等しい1組を加えて11組にした。新しい共分散と相関係数を求めよ。', hint: '加えた点の長方形の面積はいくつか。平均の点は動くか。',
      a: '平均は変わらず、加えた点の偏差はどちらも $0$。偏差の積の合計は $3.3\\times10=33$ のままなので、共分散は $33\\div11=3$。<br>分散も2つとも $\\dfrac{10}{11}$ 倍になり、$s_xs_y$ も $\\dfrac{10}{11}$ 倍。よって $r$ は $0.6$ のまま。' },
    { level: '発展', q: '4つの町で、自動販売機の台数 $x$（百台）と1年間の落とし物の件数 $y$（百件）を調べると、相関係数は約 $0.90$ だった。<table style="margin:.4em 0;border-collapse:collapse"><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">人口（万人）</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">1</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">4</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td></tr><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$x$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">6</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">12</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">10</td></tr><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$y$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">4</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">8</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">20</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">25</td></tr></table>「自動販売機を減らせば、落とし物が減る」と言えるか。人口1万人あたりの値になおし、その相関係数を求めて考えよ。', hint: '$x,\\ y$ をそれぞれ人口で割る。',
      a: '1万人あたりは $x$：$2,3,3,2$、$y$：$4,4,5,5$。平均は $2.5$ と $4.5$ で、偏差の積は $0.25,-0.25,0.25,-0.25$。合計が $0$ なので相関係数は $0$。<br>人口が多い町ほど両方とも多い、というだけでも大きな $r$ は出る。この結果から、自動販売機が落とし物の原因だとは言えない。' }
  ]
});
})();
