(() => {
const { C, num, prog, clamp } = MA, M = MA.math['mA-conditional'];
const S = s => M.solve(s.p, s.q, s.r, s.neg), LAST = 5;
const cut = v => num(v / 10000, 4), hd = v => num(v / 100), nm = s => s.neg ? '陰性' : '陽性';
const SICK = C.max, WELL = C.min;
const STEPS = s => { const z = S(s), k = nm(s), who = (w, v, vs, c, wide, a) => `${w}の $${v}\\%$ が陽性${s.neg ? `、$${vs}\\%$ が陰性` : ''}。${c}は 横 $${hd(wide)}$、縦 $${hd(vs)}$ で、面積 $${cut(a)}$`;
  return ['全体（全員）を、1辺が $1$ の正方形で表す。面積が確率になる。',
    `病気の人は $${s.p}\\%$。横を $${hd(s.p)}$ と $${hd(100 - s.p)}$ に分ける。`,
    who('病気の人', s.q, z.qs, '赤', s.p, z.a), who('病気でない人', s.r, z.rs, '緑', 100 - s.p, z.b),
    `「${k}の人が」とあるので、考える全体は<b>${k}の人だけ</b>。色のついた2つだけを残す。`,
    `${k}の人全部（赤と緑）を分母に、そのうち病気の人（赤）を分子に置く。`]; };
MA.define({
  id: 'mA-conditional', subject: 'A', unit: '場合の数と確率',
  title: '条件付き確率（検査の面積図）',
  lead: '検査で「陽性」と出た人のうち、本当に病気の人はどれくらいか。面積図の<b>どの部分を、どの部分で割るか</b>を順に見る。',
  problem: s => '全体の $p\\%$ が病気である。検査で、病気の人の $q\\%$、病気でない人の $r\\%$ が陽性になる。' + nm(s) + 'の人が病気である確率を求めよ。',
  vary: '$p$（病気の人の割合）、$q,\\ r$（病気の人、病気でない人が陽性になる割合）',
  params: [
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS },
    { key: 'p', label: '$p$', name: '病気の人の割合', min: 1, max: 99, step: 1, init: 20, marks: [[50, '50']], show: v => v + '\\%' },
    { key: 'q', label: '$q$', name: '病気の人が陽性になる割合', min: 1, max: 100, step: 1, init: 90, marks: [[50, '50']], show: v => v + '\\%' },
    { key: 'r', label: '$r$', name: '病気でない人が陽性になる割合', min: 0, max: 99, step: 1, init: 10, marks: [[50, '50']], show: v => v + '\\%' },
    { key: 'neg', type: 'choice', pick: true, label: '検査の結果', init: false, options: [[false, '陽性'], [true, '陰性']] }
  ],
  plots: [
    { ratio: .74, view: (s, w, h) => ({ x: [0, w], y: [0, h], pad: [0, 0, 0, 0] }), draw(g, s) {
      const f = g.fs, W = g.w, H = g.h, z = M.pieces(s.p, s.q, s.r, s.neg), v = S(s), P = (i, a, b) => prog(s.st, i, a, b), p = s.p / 100, still = s.st === Math.round(s.st);
      const L = Math.min(H - f * 3.8, W * .47), x0 = f * 2.9, y0 = (H - L) / 2 - f * .1, X = u => x0 + u * L, Y = u => y0 + u * L;   // 正方形（px）
      const box = (o, st) => { if (o.w > 0 && o.h > 0) g.rect(X(o.x), Y(o.y), o.w * L, o.h * L, st); }, T = (x, y, t, o) => g.text(x, y, t, { fixed: true, bold: true, ...o });
      const lone = P(4), gone = 1 - .93 * lone, fly = P(5, .05, .8);
      box({ x: 0, y: 0, w: 1, h: 1 }, { fill: '#f8fafc', fop: 1, color: 'none' });
      // 柱を下から陽性・陰性に分ける。選んだ側に色をつける
      const column = (i, x, w, hp, col, on) => { const e = P(i); if (e <= 0 || w <= 0) return; const pos = { x, y: 0, w, h: hp * e }, neg = { x, y: hp, w, h: (1 - hp) * e }, sel = s.neg ? neg : pos, oth = s.neg ? pos : neg;
        box(oth, { fill: col, fop: .08 * gone, color: 'none' }); box(sel, { fill: col, fop: (w < .05 ? .95 : .55) * (1 - .55 * fly), color: 'none' });
        if (e === 1) { g.seg([X(x), Y(hp)], [X(x + w), Y(hp)], { color: col, w: 3, op: 1 }); [[pos, '陽性', !s.neg], [neg, '陰性', s.neg]].forEach(([c, t, m]) => { if ((m || lone < .5) && c.h * L > f * 1.15 && c.w * L > f * 2.5) T(X(c.x + c.w / 2), Y(c.y + c.h / 2), t, { color: m ? C.ink : C.gray, bold: m, size: m ? 1.05 : .9 }); }); } };
      column(2, 0, p, s.q / 100, SICK); column(3, p, 1 - p, s.r / 100, WELL);
      const thin = Math.min(p, 1 - p) < .05, b = P(1), edge = lone > .5 ? '#94a3b8' : C.ink;
      box({ x: 0, y: 0, w: 1, h: 1 }, { color: edge, w: thin && s.st >= 1 ? 1.2 : 2.4 });
      if (b > 0) g.seg([X(p), Y(0)], [X(p), Y(b)], { color: edge, w: thin ? 1 : 2.4 });
      if (lone > 0) for (const k of ['sick', 'well']) box(z[k], { color: k === 'sick' ? SICK : WELL, w: thin ? 2 : 4, op: lone, dash: fly > .5 });
      // 辺の長さ：横は正方形の下、縦は左右の外
      if (s.st < 1) { if (s.st === 0) { T(X(.5), Y(0), '1', { dy: f * .9 }); T(X(0), Y(.5), '1', { anchor: 'r', dx: -f * .4 }); T(X(.5), Y(.5), '全体', { color: C.gray }); } }
      else { const m = 1.35 * f / L; T(X(Math.max(p / 2, m * .2)), Y(0), hd(s.p), { dy: f * .9, color: SICK }); T(X(Math.min((1 + p) / 2, 1 - m * .2)), Y(0), hd(100 - s.p), { dy: f * .9, color: WELL });
        T(Math.min(X(p / 2), X(1) - f * 4.6), Y(1), '病気', { dy: -f * .8, color: SICK }); T(Math.max(X((1 + p) / 2), X(0) + f * 3.8), Y(1), '病気でない', { dy: -f * .8, color: WELL }); }
      const tall = (i, o, x, an, dx, val, col) => { if (P(i) < 1) return; g.seg([X(x), Y(o.y)], [X(x), Y(o.y + o.h)], { color: col, w: thin ? 4 : 6 }); T(X(x), Y(o.y + o.h / 2), val, { anchor: an, dx, color: col }); };
      tall(2, z.sick, 0, 'r', -f * .4, hd(v.qs), SICK); tall(3, z.well, 1, 'l', f * .4, hd(v.rs), WELL);
      // 分数：同じ長方形を、2つとも同じ割合で縮めて置く
      if (fly <= 0) return; const left = X(1) + f * 2.6, room = W - left - f * .5, gap = f * 1.7, row = f * 1.5, k = Math.min((room - gap) / L, (H - f * 6.2) / 2 / L, .6), F = M.fraction(z, k * L, gap, row), ox = left + (room - F.W) / 2, oy = H / 2 + f * .3;
      const go = (from, to, col) => { const a = { x: X(from.x), y: Y(from.y), w: from.w * L, h: from.h * L }, t = { x: ox + to.x, y: oy + to.y, w: to.w, h: to.h }, m = Object.fromEntries('xywh'.split('').map(c => [c, a[c] + (t[c] - a[c]) * fly])); if (m.w > 0 && m.h > 0) g.rect(m.x, m.y, m.w, m.h, { fill: '#fff', fop: 1, color: 'none' }).rect(m.x, m.y, m.w, m.h, { fill: col, fop: m.w < 6 || m.h < 6 ? 1 : .6, color: col, w: m.w < 6 || m.h < 6 ? 1 : 2.4 }); };
      const e = P(5, .7, 1); if (e > 0) g.seg([ox + F.W / 2 - (F.W / 2 + f * .5) * e, oy], [ox + F.W / 2 + (F.W / 2 + f * .5) * e, oy], { color: C.ink, w: 3.4 });
      go(z.sick, F.sick, SICK); go(z.well, F.well, WELL); go(z.sick, F.num, SICK); if (s.st < LAST) return;
      const lab = (o, val, col) => T(ox + o.x + o.w / 2, oy + o.y, val, { dy: f * .72, color: col, size: .95 });
      lab(F.num, cut(v.a), SICK); lab(F.sick, cut(v.a), SICK); lab(F.well, cut(v.b), WELL); T(ox + F.sick.w + gap / 2, oy + F.sick.y, '+', { dy: -k * L * .5 > -f ? -f * .4 : -Math.min(k * L * .5, f * 1.4), size: 1.2 });
      T(ox + F.W / 2, oy + F.num.y + F.num.h, `${nm(s)}で病気`, { dy: -f * .7, size: .95 }); T(ox + F.W / 2, oy + F.sick.y - f * 1.55, `${nm(s)}の人全部`, { dy: f * .6, size: .95 });
    } }
  ],
  table: (s, on) => { if (s.st < LAST) return null;
    const row = neg => { const z = M.solve(s.p, s.q, s.r, neg), k = neg ? '陰性' : '陽性', e = Math.abs(z.rate * 1000 - Math.round(z.rate * 1000)) < 1e-9 ? '' : '約 '; return [k, `$${cut(z.a)}$`, `$${cut(z.b)}$`, { calc: neg ? 'neg' : 'pos', label: `$\\dfrac{${cut(z.a)}}{${cut(z.sel)}}$`, value: `${e}$${num(z.rate, z.rate > 0 && z.rate < .01 || z.rate > .99 && z.rate < 1 ? 4 : 3)}$` }]; };
    return { head: ['', `<span style="color:${SICK}">病気</span>`, `<span style="color:${WELL}">病気でない</span>`, '病気の割合'], rows: [['全体', `$${num(s.p / 100)}$`, `$${num(1 - s.p / 100)}$`, `$p=${num(s.p / 100)}$`], row(false), row(true)],
      note: on('pos') && on('neg') && s.q === s.r ? '3つとも同じ。検査の結果と病気は<b>独立</b>。' : '' }; },
  cases: s => { if (s.st < LAST) return { groups: [] }; const k = S(s).kind, T = ['$p\\%$ より高い', '$p\\%$ のまま（独立）', '$p\\%$ より低い'], K = ['up', 'same', 'down'], o = s.neg ? [2, 1, 0] : [0, 1, 2];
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
      a: '<p>1万人で考える。陽性は病気の人が190人、病気でない人が980人。陰性は病気の人が10人、病気でない人が8820人。</p><p>(1) $\\dfrac{190}{190+980}=\\dfrac{19}{117}$（約16%）</p><p>(2) $\\dfrac{10}{10+8820}=\\dfrac{1}{883}$（約0.11%）</p>', show: { p: 2, q: 95, r: 10, neg: true, st: 5 } },
    { level: '発展', q: '病気の人が1%の集団で、病気の人の90%、病気でない人の10%が陽性になる検査を、同じ人に2回行う。病気の人どうし、病気でない人どうしでは、1回目と2回目の結果は独立とする。2回とも陽性だった人が病気である確率を求め、1回だけ検査して陽性だったときの確率と比べよ。', hint: '2回とも陽性になる確率は、病気の人で $0.9^2$、病気でない人で $0.1^2$。図の縦の長さがこれに変わる。',
      a: '<p>1回：$\\dfrac{0.01\\times0.9}{0.01\\times0.9+0.99\\times0.1}=\\dfrac{9}{108}=\\dfrac{1}{12}$（約8.3%）</p><p>2回とも：$\\dfrac{0.01\\times0.81}{0.01\\times0.81+0.99\\times0.01}=\\dfrac{81}{180}=\\dfrac{9}{20}$（45%）</p>', show: { p: 1, q: 81, r: 1, neg: false, st: 5 } }
  ]
});
})();
