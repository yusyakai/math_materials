(() => {
const { C, num } = MA, M = MA.math['m1-correlation'];
const q = m => s => s.m === m, GREY = '#5b6780';
const P = s => s.m === 'one' ? M.withP(s.px, s.py) : s.m === 'times' ? M.times(s.k) : M.cloud(s.u), S = s => M.stats(P(s));
const col = v => v > 1e-9 ? C.max : v < -1e-9 ? C.min : C.gray, LO = .9, TOP = s => s.m === 'line' ? 10 - LO : s.m === 'times' ? 12.3 : 10.3;
function draw(g, s) {
  const pts = P(s), r = S(s), z = g.fs / 18, line = s.m === 'line', O = line ? LO : 0, R = line ? 10 - LO : 10.3, T = TOP(s), one = s.m === 'one';
  if (line) { // 偏差の積の符号で4つに分ける
    [[r.mx, r.my, R, T, C.max], [O, O, r.mx, r.my, C.max], [O, r.my, r.mx, T, C.min], [r.mx, O, R, r.my, C.min]].forEach(([a, b, c, d, f]) => g.rect(a, b, c - a, d - b, { fill: f, fop: .1, color: 'none' }));
    [[R, T, '＋', C.max, -1, 1], [O, O, '＋', C.max, 1, -1], [O, T, '−', C.min, 1, 1], [R, O, '−', C.min, -1, -1]].forEach(([x, y, t, c, i, j]) => g.text(x, y, t, { fixed: true, dx: 15 * i * z, dy: 15 * j * z, color: c, bold: true, size: 1.3 }));
  }
  g.seg([O, O], [R, O], { color: C.gray, w: 1.8 }).seg([O, O], [O, T], { color: C.gray, w: 1.8 });
  g.text(R, O, 'x', { fixed: true, dx: 12 * z }).text(O, T, 'y', { fixed: true, dy: -12 * z });
  if (!line) [5, 10].forEach(v => { g.seg([v, -.1], [v, .1], { color: C.gray, w: 1.8 }).seg([-.07, v], [.07, v], { color: C.gray, w: 1.8 }); if (!(one && s.py < .5 && Math.abs(s.px - v) < .8)) g.text(v, 0, num(v), { fixed: true, dy: 21 * z, size: .8, color: GREY }); if (!(one && s.px < .5 && Math.abs(s.py - v) < .8)) g.text(0, v, num(v), { fixed: true, dx: -15 * z, size: .8, color: GREY }); }); // P と重なる目盛りの数字は出さない
  if (one) { const v = r.prod[9]; if (Math.abs(v) > 1e-9) g.rect(r.mx, r.my, s.px - r.mx, s.py - r.my, { fill: col(v), fop: .22, color: col(v), w: 2.4, dash: v < 0 }); }
  g.seg([r.mx, O], [r.mx, T], { color: C.gold, w: 2.4 }).seg([O, r.my], [R, r.my], { color: C.gold, w: 2.4 });
  g.text(r.mx, T, '\\bar{x}', { fixed: true, dy: -12 * z, color: C.gold, bold: true }).text(R, r.my, '\\bar{y}', { fixed: true, dx: 13 * z, color: C.gold, bold: true });
  pts.forEach(([x, y], i) => { if (!one || i < 9) g.pt(x, y, { color: line ? col(r.prod[i]) : C.main, r: 7 }); });
  if (one) g.pt(s.px, s.py, { color: C.accent, r: 10 }).text(s.px, s.py, 'P', { fixed: true, dx: 17 * z, dy: -17 * z, color: C.accent, bold: true });
}
const rt = v => `$${num(v)}$`, ratio = (a, b, v) => `$\\dfrac{${num(a)}}{${num(b)}}${Math.abs(MA.round(a, 2) / MA.round(b, 2) - MA.round(v, 2)) < 1e-9 ? '=' : '\\fallingdotseq'} ${num(v)}$`;
MA.define({
  id: 'm1-correlation', subject: '1', unit: 'データの分析',
  title: '散布図と相関係数',
  lead: '点の並び方、外れた1点、$y$ の値の倍率を動かして、相関係数 $r$ が何を表すかを調べる。',
  problem: s => s.m === 'line' ? '散布図の20個の点を、$x,\\ y$ の平均と標準偏差（$s_x=2,\\ s_y=1.5$）は変えずに並べかえる。共分散 $s_{xy}$ と相関係数 $r$ はどうなるか。'
    : s.m === 'one' ? '散布図の10個の点のうち $\\mathrm{P}$ だけを動かす。$\\mathrm{P}$ を除いた9点の相関係数と、$\\mathrm{P}$ を入れた10点の相関係数を比べよ。'
    : '10組のデータ $(x,\\ y)$ がある。$y$ の値をすべて $k$ 倍（$k>0$）すると、共分散 $s_{xy}$ と相関係数 $r$ はそれぞれどうなるか。',
  vary: s => s.m === 'line' ? '点の並び方（負の相関から正の相関まで）' : s.m === 'one' ? '$\\mathrm{P}$ の $x$ 座標と $y$ 座標を $0$ から $10$ まで' : '$k$ を $0.2$ から $1.5$ まで（$k=1$ がもとのデータ）',
  params: [
    { key: 'm', type: 'choice', pick: true, label: '問い', init: 'line', options: [['line', '並び方'], ['one', '外れた1点'], ['times', '$y$ を $k$ 倍']] },
    { key: 'u', label: '並び方', name: '並び方', min: -10, max: 10, step: 1, init: 6, marks: [[-10, '負'], [0, 'なし'], [10, '正']], when: q('line') },
    { key: 'px', label: '$\\mathrm{P}$ の $x$', name: 'Pのx', min: 0, max: 10, step: .5, init: 9, marks: [0, 5, 10], when: q('one') },
    { key: 'py', label: '$\\mathrm{P}$ の $y$', name: 'Pのy', min: 0, max: 10, step: .5, init: 8, marks: [0, 5, 10], when: q('one') },
    { key: 'k', label: '$k$', name: 'k', min: .2, max: 1.5, step: .1, init: 1, marks: [.5, 1, 1.5], when: q('times') }
  ],
  plots: [{ ratio: .8, view: s => ({ x: s.m === 'line' ? [LO, 10 - LO] : [0, 10.3], y: [s.m === 'line' ? LO : 0, TOP(s)], pad: [26, 34, 32, 34] }), draw,
    handles: s => s.m === 'one' ? [{ x: s.px, y: s.py, name: '点P', move: (x, y) => ({ px: x, py: y }) }] : [] }],
  table: s => {
    const r = S(s), c = (k, label, value) => ({ calc: k, label, value });
    if (s.m === 'one') return { head: ['データ', '相関係数'], rows: [['$\\mathrm{P}$ を除く9点', c('r9', '$r$', rt(M.stats(M.nine).r))], ['$\\mathrm{P}$ を入れた10点', c('r10', '$r$', rt(r.r))]] };
    const last = ['相関係数 $r$', c('r', '$\\dfrac{s_{xy}}{s_xs_y}$', ratio(r.sxy, r.sx * r.sy, r.r))];
    if (s.m === 'line') return { head: ['偏差の積', ''], rows: [[`<span style="color:${C.max}">● 正の点</span>`, c('pos', '合計', `$${num(r.pos, 1)}$`)], [`<span style="color:${C.min}">● 負の点</span>`, c('neg', '合計', `$${num(r.neg, 1)}$`)], ['全部の平均', c('sxy', '$s_{xy}$', rt(r.sxy))], last] };
    return { head: ['', ''], rows: [['共分散', c('sxy', '$s_{xy}$', rt(r.sxy))], ['標準偏差の積', c('ss', '$s_xs_y$', rt(r.sx * r.sy))], last] };
  },
  points: [
    '共分散 $s_{xy}$ は、偏差の積 $(x-\\bar{x})(y-\\bar{y})$ の平均。',
    '相関係数 $r=\\dfrac{s_{xy}}{s_x s_y}$（$-1\\leqq r\\leqq 1$）。$r=\\pm1$ は、点が一直線に並ぶとき。',
    '$r$ が表すのは、点の並びがどれだけ<b>直線</b>に近いか。傾きの大きさではない。',
    '$r$ は外れた1点で大きく変わる。相関があっても、因果があるとは限らない。'
  ],
  exercises: [
    { level: '基本', q: '次の5組のデータの共分散 $s_{xy}$ と相関係数 $r$ を求めよ。<table style="margin:.4em 0;border-collapse:collapse"><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$x$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">4</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">6</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">8</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">10</td></tr><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$y$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">3</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">1</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">7</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">9</td></tr></table>', hint: '平均は $6$ と $5$。偏差の表を作る。',
      a: `偏差は $x$：$-4,-2,0,2,4$、$y$：$-2,-4,0,2,4$。<br>積の合計は $8+8+0+4+16=36$ なので $s_{xy}=\\dfrac{36}{5}=7.2$。<br>分散はどちらも $\\dfrac{40}{5}=8$ だから $r=\\dfrac{7.2}{\\sqrt8\\times\\sqrt8}=0.9$。` },
    { level: '基本', q: '$x$ の分散が $16$、$y$ の分散が $9$、共分散が $-6$ のとき、相関係数を求めよ。また、分散が同じままのとき、共分散がとりうる値の範囲を求めよ。', hint: '分散の正の平方根が標準偏差。',
      a: '$s_x=4,\\ s_y=3$ より $r=\\dfrac{-6}{4\\times3}=-0.5$。<br>$-1\\leqq r\\leqq1$ だから $-12\\leqq s_{xy}\\leqq12$。' },
    { level: '標準', q: '$x$ と $y$ の標準偏差は $2$ と $5$、共分散は $4$ である。$u=-2x+5,\\ v=3y-1$ とするとき、$u$ と $v$ の共分散と相関係数を求めよ。', hint: '偏差はそれぞれ何倍になるか。標準偏差は負にならない。',
      a: '$u$ の偏差は $x$ の偏差の $-2$ 倍、$v$ の偏差は $y$ の偏差の $3$ 倍。共分散は $-2\\times3\\times4=-24$。<br>標準偏差は $s_u=4,\\ s_v=15$ なので $r=\\dfrac{-24}{4\\times15}=-0.4$。もとの $r=\\dfrac{4}{2\\times5}=0.4$ と符号だけが変わる。' },
    { level: '標準', q: '次の5組のデータの相関係数を求めよ。また、$x$ と $y$ には関係がないといえるか。<table style="margin:.4em 0;border-collapse:collapse"><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$x$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">1</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">3</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">4</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td></tr><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$y$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">1</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td></tr></table>', hint: '平均はどちらも $3$。',
      a: '偏差は $x$：$-2,-1,0,1,2$、$y$：$2,-1,-2,-1,2$。積の合計は $-4+1+0-1+4=0$ なので、相関係数は $0$。<br>しかし $y=(x-3)^2+1$ という関係がある。相関係数が表すのは、<b>直線</b>の並びに近いかどうかだけである。' },
    { level: '発展', q: '4つの町で、自動販売機の台数 $x$（百台）と1年間の落とし物の件数 $y$（百件）を調べると、相関係数は約 $0.90$ だった。<table style="margin:.4em 0;border-collapse:collapse"><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">人口（万人）</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">1</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">4</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">5</td></tr><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$x$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">2</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">6</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">12</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">10</td></tr><tr><th style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">$y$</th><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">4</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">8</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">20</td><td style="padding:.2em .7em;border:1px solid #c9d2e6;text-align:center">25</td></tr></table>「自動販売機を減らせば、落とし物が減る」と言えるか。人口1万人あたりの値になおし、その相関係数を求めて考えよ。', hint: '$x,\\ y$ をそれぞれ人口で割る。',
      a: '1万人あたりは $x$：$2,3,3,2$、$y$：$4,4,5,5$。平均は $2.5$ と $4.5$ で、偏差の積は $0.25,-0.25,0.25,-0.25$。合計が $0$ なので相関係数は $0$。<br>人口が多い町ほど両方とも多い、というだけでも大きな $r$ は出る。この結果から、自動販売機が落とし物の原因だとは言えない。' }
  ]
});
})();
