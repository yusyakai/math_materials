(() => {
const { C, num } = MA, M = MA.math['m1-boxplot'];
const INK = '#22304d', GREY = '#5b6780', PC = [C.main, C.max, C.min, C.sub], NAME = ['左のひげ', '箱の左', '箱の右', '右のひげ'];
const BASE = 4.85, BOX = [2.5, 3.9], MID = 3.2, AX = .8;      // ドットの台、箱の下と上、箱の中心、目盛りの高さ
const q = m => s => s.m === m, data = s => s.m === 'dist' ? M.people(s.p, s.c) : s.m === 'same' ? M.same(s.t) : M.LIST.slice(0, s.n);
const mean = a => a.length > 1 ? `\\dfrac{${a.join('+')}}{2}=` : '';
/** 重ならないように下から積む。[値, 段] の列。値の位置は動かさない */
const stack = (g, a, d) => { const last = []; return a.map(v => { const x = g.X(v); let k = 0; while (last[k] !== undefined && x - last[k] < d) k++; last[k] = x; return [v, k]; }); };
const ruler = (g, a, b, ticks) => { const z = g.fs / 18; g.seg([a, AX], [b, AX], { color: C.gray, w: 2 }); ticks.forEach(v => g.seg([v, AX - .1], [v, AX + .1], { color: C.gray, w: 2 }).text(v, AX, num(v), { fixed: true, dy: 15 * z, size: .85, color: GREY })); };
/** 箱ひげ図。cols：4つの部分の色（なければ1色） */
function box(g, r, cols) {
  const e = [r.min, r.q1, r.q2, r.q3, r.max], cap = .38, wh = i => cols ? { color: cols[i], w: 6 } : { color: INK, w: 3 };
  g.seg([e[0], MID], [e[1], MID], wh(0)).seg([e[3], MID], [e[4], MID], wh(3));
  [e[0], e[4]].forEach(v => g.seg([v, MID - cap], [v, MID + cap], { color: INK, w: 3 }));
  [1, 2].forEach(i => g.rect(e[i], BOX[0], e[i + 1] - e[i], BOX[1] - BOX[0], { fill: cols ? cols[i] : C.main, fop: cols ? .45 : .12, color: INK, w: 3 }));
  g.seg([r.q2, BOX[0]], [r.q2, BOX[1]], { color: INK, w: 5 });
}
const names = (g, r) => { const z = g.fs / 18, o = { fixed: true, dy: 14 * z, color: INK, bold: true }; g.text(r.q1, BOX[0], 'Q_{1}', { ...o, anchor: 'r', dx: 5 * z }).text(r.q3, BOX[0], 'Q_{3}', { ...o, anchor: 'l', dx: -5 * z }).text(r.q2, BOX[0], '中央値', { ...o, dy: 33 * z, size: .9 }); };
function drawPeople(g, s) {
  const a = data(s), r = M.summary(a), rad = MA.clamp(g.kx * 1.08, 4.4, 12), top = 9.1, same = s.m === 'same';
  if (same) g.poly([[35, BASE], [45, BASE], [45, top], [35, top]], { fill: C.band, fop: .55, color: 'none' }).text(40, top, '35〜45分', { fixed: true, dy: -g.fs * .7, color: C.gold, bold: true, size: .9 });
  [r.q1, r.q2, r.q3].forEach(v => g.seg([v, BOX[1]], [v, same ? top : 9.6], { color: C.gray, w: 1.8, dash: true }));
  g.seg([1, BASE], [79, BASE], { color: INK, w: 2 }); ruler(g, 1, 79, same ? [5, 30, 40, 50, 75] : [20, 40, 60]); if (!same) g.text(79, AX, '分', { fixed: true, dy: 15 * g.fs / 18, size: .85, color: GREY });
  box(g, r, PC); names(g, r);
  stack(g, a, rad * 2 + .6).forEach(([v, k], i) => g.pt(v, g.uy(g.Y(BASE) - rad - 1.5 - k * (rad * 2 + .6)), { color: PC[Math.floor(i / 10)], r: rad / g.u }));
}
function drawList(g, s) {
  const a = data(s), r = M.summary(a), z = g.fs / 18, n = s.n, h = r.seats.h, y = g.uy(g.Y(6) - 9 * z), Y = 6, br = 7.75;
  const col = i => i < h ? C.main : i >= n - h ? C.min : C.max, dot = 9 * g.u;
  g.seg([1, Y], [36, Y], { color: INK, w: 2 }); ruler(g, 1, 36, [10, 20, 30]);
  if (s.box) {
    box(g, r); names(g, r);
    [['q1', C.main], ['q2', C.max], ['q3', C.min]].forEach(([k, c]) => { const v = r[k], e = r.seats[k].map(i => a[i - 1]); g.seg([v, BOX[0]], [v, Y], { color: c, w: 2.4, dash: true }).seg([v, BOX[0]], [v, BOX[1]], { color: c, w: 6 }); if (e.length > 1) g.seg([e[0], Y], [e[1], Y], { color: c, w: 7 }); });
  }
  [[0, h - 1, '下位', C.main], [n - h, n - 1, '上位', C.min]].forEach(([i, j, t, c]) => { const l = a[i] - .7, u = a[j] + .7; g.seg([l, br], [u, br], { color: c, w: 3 }).seg([l, br], [l, br - .3], { color: c, w: 3 }).seg([u, br], [u, br - .3], { color: c, w: 3 }).text((l + u) / 2, br, `${t} ${h}個`, { fixed: true, dy: -14 * z, color: c, bold: true }); });
  if (n % 2) g.text(a[h], br, '除く', { fixed: true, dy: -14 * z, color: C.max, bold: true });
  a.forEach((v, i) => g.pt(v, Y, { color: col(i), r: dot / g.u }).text(v, Y, num(v), { fixed: true, dy: -21 * z, color: col(i), bold: true, size: .95 }));
}
const list = s => M.LIST.slice(0, s.n).map(v => `$${v}$`).join(', ');
MA.define({
  id: 'm1-boxplot', subject: '1', unit: 'データの分析',
  title: '箱ひげ図と分布',
  lead: '箱やひげの長さは人数ではなく散らばりを表す。40人の分布を動かして、区間の長さと人数を比べる。',
  problem: s => s.m === 'dist' ? '40人の通学時間（同じ時間の人はいない）の箱ひげ図で、左右のひげと、箱の左・右の4つの区間の長さと、入る人数を比べよ。'
    : s.m === 'same' ? '40人の通学時間（分、同じ値はない）の最小値は $5$、$Q_1$ は $30$、中央値は $40$、$Q_3$ は $50$、最大値は $75$ である。$30$〜$50$ 分の人数、$35$〜$45$ 分の人数は決まるか。'
    : `次の $${s.n}$ 個のデータの中央値、第1四分位数 $Q_1$、第3四分位数 $Q_3$、四分位範囲を求めよ。<br>${list(s)}`,
  vary: s => s.m === 'dist' ? '分布の山の位置（分）と、山への集まり具合' : s.m === 'same' ? '40人の時間（箱ひげ図の5つの値は変えない）' : 'データの個数 $n$ を $9$ から $12$ まで',
  params: [
    { key: 'm', type: 'choice', pick: true, label: '問い', init: 'dist', options: [['dist', '長さと人数'], ['same', '同じ箱ひげ図'], ['calc', '四分位数の求め方']] },
    { key: 'p', label: '山の位置', name: '山の位置', min: 15, max: 65, step: 1, init: 24, marks: [15, 40, 65], when: q('dist') },
    { key: 'c', label: '集まり具合', name: '集まり具合', min: 1, max: 5, step: .1, init: 2.4, marks: [[1, '一様'], [5, '集中']], when: q('dist') },
    { key: 't', label: '山の分かれ方', name: '山の分かれ方', min: 0, max: 10, step: .5, init: 0, marks: [[0, '1つ'], [10, '2つ']], when: q('same') },
    { key: 'n', label: '$n$', name: '個数n', min: 9, max: 12, step: 1, init: 11, marks: [9, 10, 11, 12], when: q('calc') },
    { key: 'box', type: 'toggle', label: '箱ひげ図をかく', init: false, when: q('calc') }
  ],
  plots: [
    { ratio: .84, when: s => s.m !== 'calc', view: { x: [0, 80], y: [0, 10], pad: [6, 12, 6, 12] }, draw: drawPeople },
    { ratio: .84, when: q('calc'), view: { x: [0, 37], y: [0, 10], pad: [6, 12, 6, 12] }, draw: drawList }
  ],
  table: (s, on) => {
    const a = data(s);
    if (s.m === 'dist') { const P = M.parts(a); return { head: ['区間', '長さ（分）', '入る人数'], rows: P.map((e, i) => [`<span style="color:${PC[i]}">■ ${NAME[i]}</span>`, `$${num(e.len, 1)}$`, { calc: 'n' + i, label: '人数', ask: 'を数える', value: `$${e.n}$ 人` }]), note: [0, 1, 2, 3].every(i => on('n' + i)) ? '長さが変わっても、人数はどこも全体の $25\\,\\%$。' : '' }; }
    if (s.m === 'same') return { head: ['範囲', '人数'], rows: [['$30$〜$50$ 分（箱の中）', { calc: 'in', label: '人数', ask: 'を数える', value: `$${M.count(a, 30, 50)}$ 人` }], ['$35$〜$45$ 分', { calc: 'mid', label: '人数', ask: 'を数える', value: `$${M.count(a, 35, 45)}$ 人` }]], note: on('in') && on('mid') ? '箱の中の人数は決まる。その内側の人数は決まらない。' : '' };
    const r = M.summary(a), f = k => `$${mean(r.seats[k].map(i => a[i - 1]))}${num(r[k])}$`, h = r.seats.h;
    return { head: ['使うデータ', '求める値'], rows: [[`全体 $${s.n}$ 個`, { calc: 'q2', label: '中央値', value: f('q2') }], [`下位 $${h}$ 個`, { calc: 'q1', label: '$Q_1$', value: f('q1') }], [`上位 $${h}$ 個`, { calc: 'q3', label: '$Q_3$', value: f('q3') }], ['四分位範囲', { calc: 'iqr', label: '$Q_3-Q_1$', value: `$${num(r.iqr)}$` }]] };
  },
  points: [
    '4つの区間（左右のひげ、箱の左と右）には、どれも全体の約 $25\\,\\%$ のデータが入る。',
    '区間が長い所は、データが多いのではなく、散らばりが大きい。',
    '分布の山の数や、箱の中の細かい散らばり方は、箱ひげ図からは分からない。',
    '$Q_1$ は下位の中央値、$Q_3$ は上位の中央値。個数が奇数なら真ん中の1個を除いて分ける。'
  ],
  exercises: [
    { level: '基本', q: '次の9個のデータの最小値、$Q_1$、中央値、$Q_3$、最大値を求め、四分位範囲を答えよ。<br>$7,\\ 3,\\ 12,\\ 5,\\ 9,\\ 15,\\ 4,\\ 8,\\ 10$', hint: 'まず小さい順に並べる。真ん中の1個は下位にも上位にも入れない。',
      a: '小さい順に $3,\\ 4,\\ 5,\\ 7,\\ 8,\\ 9,\\ 10,\\ 12,\\ 15$。中央値は5番目の $8$。<br>下位 $3,4,5,7$ から $Q_1=\\dfrac{4+5}{2}=4.5$、上位 $9,10,12,15$ から $Q_3=\\dfrac{10+12}{2}=11$。<br>最小値 $3$、最大値 $15$、四分位範囲は $11-4.5=6.5$。' },
    { level: '基本', q: '40人のテスト（得点は整数）の最小値は $20$、$Q_1=45$、中央値は $60$、$Q_3=70$、最大値は $95$ だった。次の①〜④のうち、必ず正しいといえるものをすべて選べ。<br>① 平均値は $60$ 点である。<br>② $60$ 点以上の人は20人以上いる。<br>③ $45$ 点以上 $70$ 点以下の人は20人以上いる。<br>④ $45$ 点以上 $60$ 点未満の人は、$60$ 点以上 $70$ 点未満の人より多い。', hint: '小さい順に並べると、中央値は20番目と21番目の平均、$Q_1$ は10番目と11番目の平均、$Q_3$ は30番目と31番目の平均。',
      a: '必ず正しいのは<b>②と③</b>。<br>① 箱の中の線は中央値で、平均値は箱ひげ図からは分からない。<br>② 21番目は $60$ 以上だから、21番目から40番目までの20人が $60$ 点以上。<br>③ 11番目は $45$ 以上、30番目は $70$ 以下。11番目から30番目までの20人がこの間に入る。<br>④ 箱の左が長いのは散らばりが大きいからで、人数が多いからではない。' },
    { level: '標準', q: '次の表は、40人の1日の読書時間（分）をまとめたものである。<table style="margin:.4em 0;border-collapse:collapse">' + [['時間', '$0$〜$10$', '$10$〜$20$', '$20$〜$30$', '$30$〜$40$', '$40$〜$50$', '$50$〜$60$'], ['人数', '$3$', '$9$', '$12$', '$8$', '$5$', '$3$']].map(r => `<tr>${r.map((c, i) => `<t${i ? 'd' : 'h'} style="padding:.2em .5em;border:1px solid #c9d2e6;text-align:center">${c}</t${i ? 'd' : 'h'}>`).join('')}</tr>`).join('') + '</table>（各階級は左の値以上、右の値未満）<br>このデータの箱ひげ図の $Q_1$、中央値、$Q_3$ の組として考えられるものを、ア〜エから選べ。<br>ア　$16,\\ 26,\\ 37$　　イ　$22,\\ 27,\\ 36$<br>ウ　$14,\\ 24,\\ 43$　　エ　$17,\\ 33,\\ 38$', hint: '人数を左から足して、10・11番目、20・21番目、30・31番目の人がどの階級にいるかを調べる。',
      a: '左から足した人数は $3,\\ 12,\\ 24,\\ 32,\\ 37,\\ 40$。<br>10・11番目は $10$〜$20$、20・21番目は $20$〜$30$、30・31番目は $30$〜$40$ の階級にいる。<br>$Q_1$、中央値、$Q_3$ がこの順にこの階級に入るのは<b>ア</b>だけ。' },
    { level: '標準', q: '次の10個のデータについて、$Q_1-1.5\\times$（四分位範囲）より小さい値と、$Q_3+1.5\\times$（四分位範囲）より大きい値を外れ値とする。外れ値をすべて求めよ。<br>$6,\\ 18,\\ 20,\\ 21,\\ 23,\\ 24,\\ 25,\\ 26,\\ 28,\\ 38$', hint: '下位5個、上位5個の中央値を求める。',
      a: '$Q_1=20,\\ Q_3=26$ で、四分位範囲は $6$。<br>境目は $20-9=11$ と $26+9=35$ だから、外れ値は $6$ と $38$。' },
    { level: '発展', q: '8個のデータ $3,\\ 6,\\ 8,\\ 11,\\ 13,\\ 16,\\ 20,\\ a$ の四分位範囲が $9$ になるような整数 $a$ をすべて求めよ。', hint: '$a\\leqq 11$ なら $a$ は下位、$a\\geqq 11$ なら上位に入る。',
      a: '<p>$a\\leqq11$ のとき、上位は $11,13,16,20$ で $Q_3=14.5$。よって $Q_1=5.5$。<br>下位は $3,6,8,a$ で、真ん中の2つの和が $11$ になるのは $6$ と $a$ が並ぶときだから $a=5$。</p><p>$a\\geqq11$ のとき、下位は $3,6,8,11$ で $Q_1=7$。よって $Q_3=16$。<br>上位は $13,16,20,a$ で、真ん中の2つの和が $32$ になるのは $16$ と $a$ が並ぶときだから $a=16$。</p><p>どちらも条件に合うので $a=5,\\ 16$。</p>' }
  ]
});
})();
