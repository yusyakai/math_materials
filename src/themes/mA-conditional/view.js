(() => {
const { C, num } = MA, M = MA.math['mA-conditional'];
const S = s => M.solve(s.p, s.q, s.r, s.neg);
const cut = v => num(v / 10000, 4), nm = s => s.neg ? '陰性' : '陽性';
const SICK = C.max, WELL = C.min;
MA.define({
  id: 'mA-conditional', subject: 'A', unit: '場合の数と確率',
  title: '条件付き確率（検査の面積図）',
  lead: '検査で「陽性」と出た人のうち、<b>本当に病気の人</b>はどれくらいいるだろう。',
  problem: s => '全体の $p\\%$ が病気である。検査で、病気の人の $q\\%$、病気でない人の $r\\%$ が陽性になる。' + nm(s) + 'の人が病気である確率を求めよ。',
  vary: '$p$（左の柱の幅）、$q,\\ r$（左右の陽性の高さ）',
  params: [
    { key: 'p', label: '$p$', name: '病気の人の割合', min: 1, max: 99, step: 1, init: 20, marks: [[50, '50']], show: v => v + '\\%' },
    { key: 'q', label: '$q$', name: '病気の人が陽性になる割合', min: 1, max: 100, step: 1, init: 90, marks: [[50, '50']], show: v => v + '\\%' },
    { key: 'r', label: '$r$', name: '病気でない人が陽性になる割合', min: 0, max: 99, step: 1, init: 10, marks: [[50, '50']], show: v => v + '\\%' },
    { key: 'neg', type: 'choice', pick: true, label: '検査の結果', init: false, options: [[false, '陽性'], [true, '陰性']] }
  ],
  layout: 'row',
  plots: [
    { ratio: .6, title: '1辺が1の正方形（面積＝確率）', view: { x: [-.14, 1.14], y: [-.05, 1.13], equal: true, pad: [4, 4, 6, 4] }, draw(g, s) {
      const p = s.p / 100, q = s.q / 100, r = s.r / 100, f = g.fs;
      const cell = (x, y, w, h, col, on, name) => {
        if (w <= 0 || h <= 0) return; g.rect(x, y, w, h, { fill: col, fop: on ? (w < .05 ? .95 : .5) : .07, color: 'none' });
        if (h * g.ky > f * 1.1 && w * g.kx - 8 > f * 2.4) g.text(x + w / 2, y + h / 2, name, { fixed: true, anchor: 'm', color: on ? C.ink : C.gray, bold: on, size: on ? 1.1 : .9 });
      };
      cell(0, 0, p, q, SICK, !s.neg, '陽性'); cell(0, q, p, 1 - q, SICK, s.neg, '陰性');
      cell(p, 0, 1 - p, r, WELL, !s.neg, '陽性'); cell(p, r, 1 - p, 1 - r, WELL, s.neg, '陰性');
      const thin = Math.min(p, 1 - p) < .05;                          // 細い柱は、線で隠れないように枠を細くする
      g.rect(0, 0, 1, 1, { color: C.ink, w: thin ? .8 : 2 });
      g.seg([p, 0], [p, 1], { color: C.ink, w: thin ? .8 : 2.5 });
      if (p > 0) g.seg([0, q], [p, q], { color: SICK, w: 4 }); if (p < 1) g.seg([p, r], [1, r], { color: WELL, w: 4 });
      if (p > 0) { g.seg([0, 0], [0, q], { color: SICK, w: thin ? 2.5 : 5 }); g.text(-.008, MA.clamp(q / 2, .05, 1), 'q%', { fixed: true, anchor: 'r', dx: -6, color: SICK, bold: true }); }
      if (p < 1) { g.seg([1, 0], [1, r], { color: WELL, w: thin ? 2.5 : 5 }); g.text(1.008, MA.clamp(r / 2, .05, 1), 'r%', { fixed: true, anchor: 'l', dx: 6, color: WELL, bold: true }); }
      if (p > 0) g.text(Math.min(p / 2, .81), 1.065, '病気 p%', { fixed: true, anchor: 'm', color: SICK, bold: true });
      if (p < 1) g.text(Math.max((1 + p) / 2, .3), 1.065, '病気でない', { fixed: true, anchor: 'm', color: WELL, bold: true });
      g.pt(p, 0, { color: C.accent, r: 6 }); if (p > 0) g.pt(p * .14, q, { color: SICK, r: 6 }); if (p < 1) g.pt(p + (1 - p) * .86, r, { color: WELL, r: 6 });
    }, handles: s => { const p = s.p / 100, k = v => Math.round(MA.clamp(v, 0, 1) * 100); return [
      { x: p, y: 0, name: '病気の人の割合', move: x => ({ p: k(x) }) }, { x: p * .14, y: s.q / 100, name: '病気の人が陽性になる割合', move: (x, y) => ({ q: k(y) }) },
      { x: p + (1 - p) * .86, y: s.r / 100, name: '病気でない人が陽性になる割合', move: (x, y) => ({ r: k(y) }) }]; } },
    { ratio: .4, title: '色のこい部分だけを取り出して引きのばす', view: { x: [0, 1], y: [0, 1], pad: [6, 16, 6, 16] }, draw(g, s) {
      const z = S(s), a = z.a / 10000, w = z.sel / 10000, f = g.fs, h1 = [.76, .88], h2 = [.24, .46], P = s.p / 100;
      const bar = (x0, x1, [y0, y1], col, fop) => { if (x1 > x0) g.rect(x0, y0, x1 - x0, y1 - y0, { fill: col, fop, color: 'none' }); };
      const T = (x, y, t, o) => g.text(x, y, t, { fixed: true, bold: true, ...o });
      const top = (x, half, t, o, y = .945) => T(MA.clamp(x, half * f / g.kx, 1 - half * f / g.kx), y, t, { anchor: 'm', ...o }), other = s.neg ? '陽性' : '陰性';
      if (w < .9) top(Math.max((1 + w) / 2, 4 * f / g.kx), 1.2, other, { color: C.gray, bold: false }); top(Math.min(w / 2, 1 - 4 * f / g.kx), 1.2, nm(s));
      bar(0, a, h1, SICK, .5); bar(a, w, h1, WELL, .5); bar(w, 1, h1, C.gray, .1); g.rect(0, h1[0], 1, h1[1] - h1[0], { color: C.gray, w: 1.5 });
      g.seg([w, h1[0]], [w, h1[1]], { color: C.ink, w: 3 }).rect(0, h1[0], w, h1[1] - h1[0], { color: C.ink, w: 2.5 });
      const t = z.rate;
      g.poly([[0, h1[0]], [w, h1[0]], [1, h2[1]], [0, h2[1]]], { fill: C.band, fop: .4, color: 'none' }).seg([w, h1[0]], [1, h2[1]], { color: C.gold, w: 2, dash: true }).seg([0, h1[0]], [0, h2[1]], { color: C.gold, w: 2, dash: true });
      bar(0, t, h2, SICK, .5); bar(t, 1, h2, WELL, .5); g.rect(0, h2[0], 1, h2[1] - h2[0], { color: C.ink, w: 2.5 });
      if (t > 0 && t < 1) g.seg([t, h2[0]], [t, h2[1]], { color: C.ink, w: 3 });
      const wide = (v, n) => v * g.kx > f * (n * 1.1 + .6), my = (h2[0] + h2[1]) / 2;
      if (wide(t, 2)) T(t / 2, my, '病気', { anchor: 'm', size: 1.1 }); else if (t > 0) T(0, .05, '病気', { anchor: 'l', color: SICK });
      if (wide(1 - t, 5)) T((1 + t) / 2, my, '病気でない', { anchor: 'm', size: 1.1 }); else if (t < 1) T(1, .05, '病気でない', { anchor: 'r', color: WELL });
      g.seg([P, h2[0] - .03], [P, h2[1] + .03], { color: C.sub, w: 3, dash: true }); top(P, 4.1, '全体での割合 p%', { color: C.sub }, .155);
    } }
  ],
  table: (s, on) => {
    const row = neg => { const z = M.solve(s.p, s.q, s.r, neg), k = neg ? '陰性' : '陽性', e = Math.abs(z.rate * 1000 - Math.round(z.rate * 1000)) < 1e-9 ? '' : '約 '; return [k, `$${cut(z.a)}$`, `$${cut(z.b)}$`, { calc: neg ? 'neg' : 'pos', label: `$\\dfrac{${cut(z.a)}}{${cut(z.sel)}}$`, value: `${e}$${num(z.rate, z.rate > 0 && z.rate < .01 || z.rate > .99 && z.rate < 1 ? 4 : 3)}$` }]; };
    return { head: ['', `<span style="color:${SICK}">病気</span>`, `<span style="color:${WELL}">病気でない</span>`, '病気の割合'], rows: [['全体', `$${num(s.p / 100)}$`, `$${num(1 - s.p / 100)}$`, `$p=${num(s.p / 100)}$`], row(false), row(true)],
      note: on('pos') && on('neg') && s.q === s.r ? '3つとも同じ。検査の結果と病気は<b>独立</b>。' : '' }; },
  cases: s => { const k = S(s).kind, T = ['$p\\%$ より高い', '$p\\%$ のまま（独立）', '$p\\%$ より低い'], K = ['up', 'same', 'down'], o = s.neg ? [2, 1, 0] : [0, 1, 2];
    return { groups: [{ title: nm(s) + 'の人の中での病気の割合', items: ['q>r', 'q=r', 'q<r'].map((w, i) => ({ when: '$' + w + '$', then: T[o[i]], on: k === K[o[i]] })) }] }; },
  points: [
    '条件付き確率 $P_B(A)=\\dfrac{P(A\\cap B)}{P(B)}$：$B$ の部分だけを全体とみたときの $A$ の割合。',
    '乗法定理 $P(A\\cap B)=P(A)P_A(B)$：長方形の面積（横×縦）。',
    '$P_A(B)$ と $P_B(A)$ は別のもの。<b>だれの中での割合か</b>を先に決める。'
  ],
  exercises: [
    { level: '基本', q: '40人のクラスで、犬を飼っている人は16人、そのうち猫も飼っている人は6人である。犬を飼っていない24人のうち、猫を飼っている人は3人である。クラスから1人を選んだところ、猫を飼っている人だった。この人が犬も飼っている確率を求めよ。', hint: '「猫を飼っている人」だけを新しい全体とみる。',
      a: '<p>猫を飼っている人は $6+3=9$ 人。そのうち犬も飼っている人は6人だから $\\dfrac{6}{9}=\\dfrac{2}{3}$。</p>' },
    { level: '基本', q: 'ある工場では、製品の70%を機械X、30%を機械Yで作る。不良品の割合は、Xの製品で2%、Yの製品で4%である。製品を1個取り出したら不良品だった。それがYの製品である確率を求めよ。', hint: '横を70%と30%、縦を2%と4%とする面積図をかく。',
      a: '<p>Xの不良品は $0.7\\times0.02=0.014$、Yの不良品は $0.3\\times0.04=0.012$。</p><p>$\\dfrac{0.012}{0.014+0.012}=\\dfrac{12}{26}=\\dfrac{6}{13}$。</p>' },
    { level: '標準', q: '10本のうち当たりが3本のくじを、1人目、2人目の順に1本ずつ引く。引いたくじは戻さない。2人目が当たりだったとき、1人目も当たりだった確率を求めよ。', hint: '1人目が当たり・はずれで縦に分ける。それぞれで2人目が当たる確率は $\\dfrac{2}{9},\\ \\dfrac{3}{9}$。',
      a: '<p>1人目も2人目も当たり：$\\dfrac{3}{10}\\times\\dfrac{2}{9}=\\dfrac{6}{90}$、1人目がはずれで2人目が当たり：$\\dfrac{7}{10}\\times\\dfrac{3}{9}=\\dfrac{21}{90}$。</p><p>$\\dfrac{6}{6+21}=\\dfrac{2}{9}$。</p>' },
    { level: '標準', q: 'ある病気にかかっている人は全体の2%である。検査で、病気の人の95%が陽性、病気でない人の10%が陽性になる。<br>(1) 陽性の人が病気である確率　(2) 陰性の人が病気である確率　をそれぞれ求めよ。', hint: '1万人に直すと、病気の人は200人、病気でない人は9800人。(2)は陰性の部分だけを取り出す。',
      a: '<p>1万人で考える。陽性は病気の人が190人、病気でない人が980人。陰性は病気の人が10人、病気でない人が8820人。</p><p>(1) $\\dfrac{190}{190+980}=\\dfrac{19}{117}$（約16%）</p><p>(2) $\\dfrac{10}{10+8820}=\\dfrac{1}{883}$（約0.11%）</p>', show: { p: 2, q: 95, r: 10, neg: true } },
    { level: '発展', q: '病気の人が1%の集団で、病気の人の90%、病気でない人の10%が陽性になる検査を、同じ人に2回行う。病気の人どうし、病気でない人どうしでは、1回目と2回目の結果は独立とする。2回とも陽性だった人が病気である確率を求め、1回だけ検査して陽性だったときの確率と比べよ。', hint: '2回とも陽性になる確率は、病気の人で $0.9^2$、病気でない人で $0.1^2$。図の縦の長さがこれに変わる。',
      a: '<p>1回：$\\dfrac{0.01\\times0.9}{0.01\\times0.9+0.99\\times0.1}=\\dfrac{9}{108}=\\dfrac{1}{12}$（約8.3%）</p><p>2回とも：$\\dfrac{0.01\\times0.81}{0.01\\times0.81+0.99\\times0.01}=\\dfrac{81}{180}=\\dfrac{9}{20}$（45%）</p>', show: { p: 1, q: 81, r: 1, neg: false } }
  ]
});
})();
