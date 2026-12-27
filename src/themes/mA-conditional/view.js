(() => {
const { C, num } = MA, M = MA.math['mA-conditional'];
const S = s => M.solve(s.p, s.q, s.r, s.neg);
const pc = v => num(v * 100, v > 0 && v < 1 && (v < .01 || v > .99) ? 2 : 1);      // 割合→%
const B = s => s.neg ? '\\overline{B}' : 'B', nm = s => s.neg ? '陰性' : '陽性';
const cut = v => num(v / 10000, 4);
const SICK = C.max, WELL = C.min;
MA.define({
  id: 'mA-conditional', subject: 'A', unit: '場合の数と確率',
  title: '条件付き確率（検査の面積図）',
  lead: '検査で「陽性」と出た人のうち、<b>本当に病気の人</b>はどれくらいいるだろう。（$A$：病気である、$B$：陽性になる）',
  params: [
    { key: 'p', label: '病気の割合 $P(A)$', name: '病気の人の割合', min: 0, max: 100, step: 1, init: 20, marks: [[0, '0'], [50, '50'], [100, '100']], show: v => `${v}\\%` },
    { key: 'q', label: '正しく陽性 $P_A(B)$', name: '病気の人が陽性になる割合', min: 0, max: 100, step: 1, init: 90, marks: [[0, '0'], [50, '50'], [100, '100']], show: v => `${v}\\%` },
    { key: 'r', label: '誤って陽性 $P_{\\overline{A}}(B)$', name: '病気でない人が陽性になる割合', min: 0, max: 100, step: 1, init: 10, marks: [[0, '0'], [50, '50'], [100, '100']], show: v => `${v}\\%` },
    { key: 'neg', type: 'choice', label: '取り出す人', init: false, options: [[false, '陽性の人'], [true, '陰性の人']] }
  ],
  layout: 'row',
  plots: [
    { ratio: .66, title: '全体を1辺1の正方形で表す（面積＝確率）', view: { x: [-.14, 1.14], y: [-.05, 1.13], equal: true, pad: [4, 4, 6, 4] }, draw(g, s) {
      const p = s.p / 100, q = s.q / 100, r = s.r / 100, z = S(s), f = g.fs;
      const cell = (x, y, w, h, col, on, n, name) => {
        if (w <= 0 || h <= 0) return; g.rect(x, y, w, h, { fill: col, fop: on ? (w < .05 ? .95 : .5) : .07, color: 'none' });
        const W = w * g.kx - 8, H = h * g.ky, t = `${n}人`, L = f * (t.length * .55 + .6), o = { fixed: true, anchor: 'm', color: on ? C.ink : C.gray, bold: on, size: on ? 1 : .85 };
        if (H > f * 1.3 && W > L + f * 2.6) g.text(x + w / 2, y + h / 2, `${name} ${t}`, o);
        else if (H > f * 2.8 && W > L) { g.text(x + w / 2, y + h / 2, name, { ...o, dy: -f * .62 }); g.text(x + w / 2, y + h / 2, t, { ...o, dy: f * .62 }); }
      };
      cell(0, 0, p, q, SICK, !s.neg, s.p * s.q, '陽性'); cell(0, q, p, 1 - q, SICK, s.neg, s.p * (100 - s.q), '陰性');
      cell(p, 0, 1 - p, r, WELL, !s.neg, (100 - s.p) * s.r, '陽性'); cell(p, r, 1 - p, 1 - r, WELL, s.neg, (100 - s.p) * (100 - s.r), '陰性');
      const thin = Math.min(p, 1 - p) < .05;                          // 細い柱は、線で隠れないように枠を細くする
      g.rect(0, 0, 1, 1, { color: C.ink, w: thin ? .8 : 2 });
      g.seg([p, 0], [p, 1], { color: C.ink, w: thin ? .8 : 2.5 });
      if (p > 0) g.seg([0, q], [p, q], { color: SICK, w: 4 }); if (p < 1) g.seg([p, r], [1, r], { color: WELL, w: 4 });
      if (p > 0) { g.seg([-.018, 0], [-.018, q], { color: SICK, w: 5 }); g.text(-.018, MA.clamp(q / 2, .05, 1), `${s.q}%`, { fixed: true, anchor: 'r', dx: -6, color: SICK, bold: true }); }
      if (p < 1) { g.seg([1.018, 0], [1.018, r], { color: WELL, w: 5 }); g.text(1.018, MA.clamp(r / 2, .05, 1), `${s.r}%`, { fixed: true, anchor: 'l', dx: 6, color: WELL, bold: true }); }
      if (p > 0) g.text(Math.min(p / 2, .81), 1.065, `病気 ${s.p}%`, { fixed: true, anchor: 'm', color: SICK, bold: true });
      if (p < 1) g.text(Math.max((1 + p) / 2, .3), 1.065, `病気でない ${100 - s.p}%`, { fixed: true, anchor: 'm', color: WELL, bold: true });
      g.pt(p, 0, { color: C.accent, r: 6 }); if (p > 0) g.pt(p / 2, q, { color: SICK, r: 6 }); if (p < 1) g.pt(p + (1 - p) * .86, r, { color: WELL, r: 6 });
    }, handles: s => { const p = s.p / 100, k = v => Math.round(MA.clamp(v, 0, 1) * 100); return [
      { x: p, y: 0, name: '病気の人の割合', move: x => ({ p: k(x) }) }, { x: p / 2, y: s.q / 100, name: '病気の人が陽性になる割合', move: (x, y) => ({ q: k(y) }) },
      { x: p + (1 - p) * .86, y: s.r / 100, name: '病気でない人が陽性になる割合', move: (x, y) => ({ r: k(y) }) }]; } },
    { ratio: .46, title: '1万人から「取り出す人」だけを引きのばす', view: { x: [0, 1], y: [0, 1], pad: [6, 16, 6, 16] }, draw(g, s) {
      const z = S(s), a = z.a / 10000, w = z.sel / 10000, f = g.fs, h1 = [.76, .88], h2 = [.24, .46], P = s.p / 100;
      const bar = (x0, x1, [y0, y1], col, fop) => { if (x1 > x0) g.rect(x0, y0, x1 - x0, y1 - y0, { fill: col, fop, color: 'none' }); };
      const T = (x, y, t, o) => g.text(x, y, t, { fixed: true, bold: true, ...o });
      T(0, .945, `${nm(s)} ${z.sel}人`, { anchor: 'l' }); T(1, .945, `${s.neg ? '陽性' : '陰性'} ${z.rest}人`, { anchor: 'r', color: C.gray, bold: false });
      bar(0, a, h1, SICK, .5); bar(a, w, h1, WELL, .5); bar(w, 1, h1, C.gray, .1); g.rect(0, h1[0], 1, h1[1] - h1[0], { color: C.gray, w: 1.5 });
      if (w > 0) { g.seg([w, h1[0]], [w, h1[1]], { color: C.ink, w: 3 }); g.rect(0, h1[0], w, h1[1] - h1[0], { color: C.ink, w: 2.5 }); }
      if (!z.sel) { g.rect(0, h2[0], 1, h2[1] - h2[0], { color: C.gray, dash: true, w: 2 }); T(.5, (h2[0] + h2[1]) / 2, `${nm(s)}の人が0人：割合は決まらない`, { anchor: 'm', color: C.ink }); return; }
      const t = z.rate;
      g.poly([[0, h1[0]], [w, h1[0]], [1, h2[1]], [0, h2[1]]], { fill: C.band, fop: .4, color: 'none' }).seg([w, h1[0]], [1, h2[1]], { color: C.gold, w: 2, dash: true }).seg([0, h1[0]], [0, h2[1]], { color: C.gold, w: 2, dash: true });
      bar(0, t, h2, SICK, .5); bar(t, 1, h2, WELL, .5); g.rect(0, h2[0], 1, h2[1] - h2[0], { color: C.ink, w: 2.5 });
      if (t > 0 && t < 1) g.seg([t, h2[0]], [t, h2[1]], { color: C.ink, w: 3 });
      const wide = v => v * g.kx > f * 4.2, my = (h2[0] + h2[1]) / 2;
      if (wide(t)) T(t / 2, my, `${pc(t)}%`, { size: 1.3, secret: true }); if (wide(1 - t)) T((1 + t) / 2, my, `${pc(1 - t)}%`, { size: 1.3, secret: true });
      g.seg([P, h2[0] - .03], [P, h2[1] + .05], { color: C.sub, w: 3, dash: true }); T(P, h2[1] + .1, `全体では ${s.p}%`, { color: C.sub, anchor: P < .2 ? 'l' : P > .8 ? 'r' : 'm' });
      T(0, .15, `病気 ${z.a}人`, { anchor: 'l', color: SICK }); T(1, .15, `病気でない ${z.b}人`, { anchor: 'r', color: WELL });
      if (!wide(t)) T(0, .15, `${pc(t)}%`, { dy: f * 1.45, anchor: 'l', color: SICK, size: 1.15, secret: true }); if (!wide(1 - t)) T(1, .15, `${pc(1 - t)}%`, { dy: f * 1.45, anchor: 'r', color: WELL, size: 1.15, secret: true });
    } }
  ],
  formula: s => `$P_{${B(s)}}(A)=P(A\\cap ${B(s)})\\div P(${B(s)})$`,
  readout: s => { const z = S(s), p = num(s.p / 100), p2 = num(1 - s.p / 100), b = B(s); return [
    [`病気で${nm(s)}`, `$P(A\\cap ${b})=${p}\\times ${num(z.qs / 100)}=${cut(z.a)}$`, SICK],
    [`病気でなく${nm(s)}`, `$P(\\overline{A}\\cap ${b})=${p2}\\times ${num(z.rs / 100)}=${cut(z.b)}$`, WELL],
    [`${nm(s)}のうち病気`, z.rate === null ? `$P(${b})=0$ なので決まらない` : `$${cut(z.a)}\\div ${cut(z.sel)}${Math.abs(z.rate * 1000 - Math.round(z.rate * 1000)) < 1e-9 ? '=' : '\\fallingdotseq '}${num(z.rate, z.rate > 0 && z.rate < .01 || z.rate > .99 ? 4 : 3)}$（$${pc(z.rate)}\\%$）`, C.ink]]; },
  cases: s => { const k = S(s).kind, b = B(s), l = `P_A(${b})`, r = `P_{\\overline{A}}(${b})`, t = `P_{${b}}(A)`; return [
    { when: `$${l}>${r}$`, then: `$${t}>P(A)$（割合が上がる）`, on: k === 'up' },
    { when: `$${l}=${r}$`, then: `$${t}=P(A)$（独立）`, on: k === 'same' },
    { when: `$${l}<${r}$`, then: `$${t}<P(A)$（割合が下がる）`, on: k === 'down' },
    { when: '$P(A)=0$ または $1$', then: `$${t}$ も同じ値`, on: k === 'edge' },
    { when: `$P(${b})=0$`, then: '分母が0で決まらない', on: k === 'none' }]; },
  questions: [
    { q: '病気の人の90%が陽性、病気でない人の90%が陰性になる検査がある。病気の人が50%の集団では、陽性の人の90%が病気である。では、病気の人が<b>1%</b>の集団ではどうだろう。90%くらい、50%くらい、10%くらいのどれに近いか、理由をつけて予想してから動かそう。', set: { p: 50, q: 90, r: 10, neg: false },
      a: '10%くらい（約8.3%）。1万人のうち病気の人は100人で、陽性はそのうち90人。一方、病気でない9900人からも990人が陽性になる。陽性1080人のうち病気の人は90人しかいない。「90%正しい検査」と「陽性なら90%病気」は別のことである。', show: { p: 1, q: 90, r: 10, neg: false } },
    { q: '検査の性能（90%と10%）はそのままで、病気の人の割合だけを小さくしていく。陽性の中の病気の割合が変わるのはなぜか。正方形の図の「縦」と「横」という言葉を使って説明しよう。', set: { p: 30, q: 90, r: 10, neg: false },
      a: '性能は長方形の<b>縦</b>の長さなので変わらない。変わるのは<b>横</b>の長さ。病気の柱は細くなって面積が減り、病気でない側は低いまま横に広がって面積が増える。だから、陽性の部分だけを集めたときの病気の取り分が小さくなる。', show: { p: 5, q: 90, r: 10, neg: false } },
    { q: '陽性の人のうち病気の人がちょうど半分になるとき、正方形の中の2つの陽性の長方形はどんな関係だろう。性能が90%と10%のとき、それは病気の人が何%のときか、計算してから確かめよう。', set: { p: 20, q: 90, r: 10, neg: false },
      a: '2つの長方形の<b>面積が等しい</b>とき。病気の割合を $x$ とすると $0.9x=0.1(1-x)$ から $x=0.1$、つまり10%。横の長さが $1:9$、縦の長さが $9:1$ でつり合っている。', show: { p: 10, q: 90, r: 10, neg: false } },
    { q: '病気の人が1%のとき、陽性の結果をもっと信用できるようにしたい。「病気の人の見落としをなくす（90%→100%）」と「病気でない人の誤った陽性を減らす（10%→1%）」では、どちらが効くだろう。', set: { p: 1, q: 90, r: 10, neg: false },
      a: '誤った陽性を減らすほう。見落としをなくしても $\\dfrac{100}{100+990}$ で約9.2%にしかならないが、誤った陽性を1%にすると $\\dfrac{90}{90+99}$ で約47.6%になる。陽性の人の大部分は、人数の多い「病気でない人」から出ているからである。', show: { p: 1, q: 90, r: 1, neg: false } }
  ],
  explain: `<h3>条件付き確率は「取り出した部分の中での割合」</h3>
<p>$P(A)$ は正方形<b>全体</b>の中の $A$ の割合。$P_B(A)$ は、$B$ の部分<b>だけ</b>を新しい全体とみたときの、その中の $A$ の割合である。（$P_B(A)$ は $P(A|B)$ とも書く。）</p>
<h3>面積を式にする</h3>
<p>左の柱は横 $P(A)$、縦 $P_A(B)$ の長方形なので、面積は $P(A\\cap B)=P(A)P_A(B)$（乗法定理）。右側も同じように考えて</p>
<p>$$P_B(A)=\\frac{P(A)P_A(B)}{P(A)P_A(B)+P(\\overline{A})P_{\\overline{A}}(B)}$$</p>
<p>分母は $B$ の部分の面積の合計、分子はそのうち $A$ の側の面積である。</p>
<h3>同じ「9割」でも意味が違う</h3>
<table><tr><th>記号</th><th>何を全体とみるか</th><th>その中の何の割合か</th></tr><tr><td>$P_A(B)$</td><td>病気の人</td><td>陽性の人</td></tr><tr><td>$P_B(A)$</td><td>陽性の人</td><td>病気の人</td></tr><tr><td>$P(A\\cap B)$</td><td>全員</td><td>病気で、しかも陽性の人</td></tr></table>
<h3>つまずきやすい所</h3>
<ul><li>$P_A(B)$ と $P_B(A)$ を取りちがえやすい。「だれの中での割合か」を先に言葉にする。</li>
<li>確率のまま考えにくいときは、1万人などの<b>人数</b>に直す。比は同じなので答えは変わらない。</li>
<li>左右の高さが等しいとき（$P_A(B)=P_{\\overline{A}}(B)$）は、$B$ を取り出しても割合は変わらない。このとき $A$ と $B$ は独立である。</li>
<li>陽性の人が1人もいないときは $P(B)=0$ で、割る数が0になるので $P_B(A)$ は考えない。同じ理由で、$P(A)=0$ のときは $P_A(B)$ も考えない。</li></ul>`,
  exercises: [
    { level: '基本', q: '40人のクラスで、犬を飼っている人は16人、そのうち猫も飼っている人は6人である。犬を飼っていない24人のうち、猫を飼っている人は3人である。クラスから1人を選んだところ、猫を飼っている人だった。この人が犬も飼っている確率を求めよ。', hint: '「猫を飼っている人」だけを新しい全体とみる。',
      a: '<p>猫を飼っている人は $6+3=9$ 人。そのうち犬も飼っている人は6人だから $\\dfrac{6}{9}=\\dfrac{2}{3}$。</p><p>（$\\dfrac{6}{16}$ は「犬を飼っている人の中で猫も飼っている割合」で、別のもの。）</p>' },
    { level: '基本', q: 'ある工場では、製品の70%を機械X、30%を機械Yで作る。不良品の割合は、Xの製品で2%、Yの製品で4%である。製品を1個取り出したら不良品だった。それがYの製品である確率を求めよ。', hint: '横を70%と30%、縦を2%と4%とする面積図をかく。',
      a: '<p>Xの不良品は $0.7\\times0.02=0.014$、Yの不良品は $0.3\\times0.04=0.012$。</p><p>$\\dfrac{0.012}{0.014+0.012}=\\dfrac{12}{26}=\\dfrac{6}{13}$。</p><p>Yは不良品を出しやすいが、作る数が少ないので半分には届かない。</p>' },
    { level: '標準', q: '10本のうち当たりが3本のくじを、1人目、2人目の順に1本ずつ引く。引いたくじは戻さない。2人目が当たりだったとき、1人目も当たりだった確率を求めよ。', hint: '1人目が当たり・はずれで縦に分ける。それぞれで2人目が当たる確率は $\\dfrac{2}{9},\\ \\dfrac{3}{9}$。',
      a: '<p>1人目も2人目も当たり：$\\dfrac{3}{10}\\times\\dfrac{2}{9}=\\dfrac{6}{90}$、1人目がはずれで2人目が当たり：$\\dfrac{7}{10}\\times\\dfrac{3}{9}=\\dfrac{21}{90}$。</p><p>$\\dfrac{6}{6+21}=\\dfrac{2}{9}$。</p><p>あとの結果から前の結果の確率を考えてもよい。</p>' },
    { level: '標準', q: 'ある病気にかかっている人は全体の2%である。検査で、病気の人の95%が陽性、病気でない人の10%が陽性になる。<br>(1) 陽性の人が病気である確率　(2) 陰性の人が病気である確率　をそれぞれ求めよ。', hint: '1万人に直すと、病気の人は200人、病気でない人は9800人。(2)は陰性の部分だけを取り出す。',
      a: '<p>1万人で考える。陽性は病気の人が190人、病気でない人が980人。陰性は病気の人が10人、病気でない人が8820人。</p><p>(1) $\\dfrac{190}{190+980}=\\dfrac{19}{117}$（約16%）</p><p>(2) $\\dfrac{10}{10+8820}=\\dfrac{1}{883}$（約0.11%）</p><p>この検査は、陽性の人に病気があると言い切るには弱いが、陰性の人をほぼ病気でないとみるには役に立つ。</p>', show: { p: 2, q: 95, r: 10, neg: true } },
    { level: '発展', q: '病気の人が1%の集団で、病気の人の90%、病気でない人の10%が陽性になる検査を、同じ人に2回行う。病気の人どうし、病気でない人どうしでは、1回目と2回目の結果は独立とする。2回とも陽性だった人が病気である確率を求め、1回だけ検査して陽性だったときの確率と比べよ。', hint: '2回とも陽性になる確率は、病気の人で $0.9^2$、病気でない人で $0.1^2$。図の縦の長さがこれに変わる。',
      a: '<p>1回：$\\dfrac{0.01\\times0.9}{0.01\\times0.9+0.99\\times0.1}=\\dfrac{9}{108}=\\dfrac{1}{12}$（約8.3%）</p><p>2回とも：$\\dfrac{0.01\\times0.81}{0.01\\times0.81+0.99\\times0.01}=\\dfrac{81}{180}=\\dfrac{9}{20}$（45%）</p><p>1回目の陽性で病気の割合が $\\dfrac{1}{12}$ に上がった集団に、もう一度検査をしたと考えても同じ値になる。</p>', show: { p: 1, q: 81, r: 1, neg: false } }
  ]
});
})();
