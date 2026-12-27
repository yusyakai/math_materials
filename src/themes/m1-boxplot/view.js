(() => {
const { C, num } = MA, M = MA.math['m1-boxplot'];
const S = s => M.solve(+s.n, s.x), app = v => Math.abs(v - MA.round(v, 2)) < 1e-9 ? '=' : '\\fallingdotseq ';
const BASE = 5.5, BOX = [2.5, 4.1], MID = 3.3;            // ドットの台の高さ、箱の下と上、箱の中心
const rad = g => Math.min((g.X(1) - g.X(0)) * .6, 14);      // ドットの半径(px)
const nb = t => `<span style="white-space:nowrap">${t}</span>`;
const INK = '#22304d', DOT = '#7f9be0';
MA.define({
  id: 'm1-boxplot', subject: '1', unit: 'データの分析',
  title: '箱ひげ図とデータの動き',
  lead: '点 $\\mathrm{P}$ を<b>1つだけ</b>動かして、平均値と箱ひげ図の<b>どこが、いつ動くか</b>を見くらべよう。',
  problem: s => `データ $${M.BASE[s.n].join('$, $')}$, $x$（$x$ は整数）の平均値、中央値、四分位数は、$x$ の値でどう変わるか。`,
  vary: '$x$（点 $\\mathrm{P}$ の値）を $0$ から $32$ まで',
  params: [
    { key: 'x', label: '$x$', name: 'Pの値', min: 0, max: 32, step: 1, init: 24, marks: [2, 13, 16, 28] },
    { key: 'n', type: 'choice', pick: true, label: 'データの個数', init: 11, options: [[11, '11個'], [12, '12個']] },
    { key: 'out', type: 'toggle', label: '外れ値を分けてかく（○）', init: false },
    { key: 'g', type: 'toggle', label: '動き方をグラフにする', init: false }
  ],
  layout: 'row',
  plots: [
    { ratio: .84, title: '●はデータ1個。箱の線は<b style="color:#0b7a75">緑</b>と<b style="color:#d9480f">オレンジ</b>の点で決まる', view: { x: [-1.6, 33.6], y: [0, 10], pad: [6, 6, 6, 6] }, draw(g, s) {
      const r = S(s), z = g.fs / 18, rp = rad(g), dotY = k => g.uy(g.Y(BASE) - rp * (2 * k + 1) - 1), top = 9.35, grey = '#5b6780';
      // 目盛り
      for (let v = 0; v <= 32; v++) { const five = v % 5 === 0; g.seg([v, .95], [v, five ? 1.2 : 1.08], { color: C.gray, w: five ? 2 : 1 }); if (v % 10 === 0) { g.text(v, .95, num(v), { fixed: true, dy: 13 * z, size: .85, color: grey }); } }
      g.seg([-.8, .95], [32.8, .95], { color: C.gray, w: 2 });
      // 外れ値の境目
      if (s.out) [[-1.6, r.lo, r.lo, 'l'], [r.hi, 33.6, r.hi, 'r']].forEach(([a, b, v, an]) => { g.poly([[a, .95], [b, .95], [b, 8.7], [a, 8.7]], { close: true, fill: C.gold, fop: .14, color: 'none' }); g.seg([v, .95], [v, 8.7], { color: C.gold, w: 2.4, dash: true });
        g.text(v, top, '境目', { fixed: true, anchor: 'm', color: C.gold, bold: true, size: .9 }); });
      // 席から箱へおろす線
      const seats = [], line = (k, v, c, y1) => { const st = r.seats[k]; g.seg([v, y1], [v, BASE + .02], { color: c, w: 2.2, dash: true }); if (st.length === 2) { const [p, q] = st.map(i => r.items[i - 1].v); if (q > p) seats.push([p, q, c]); } };
      line('q1', r.q1, C.min, BOX[1]); line('q3', r.q3, C.min, BOX[1]); line('q2', r.q2, C.max, BOX[1]);
      // 平均（つり合いの位置）
      g.seg([r.mean, MID], [r.mean, 8.75], { color: C.sub, w: 2.4 });
      g.text(r.mean, top, '平均値', { fixed: true, color: C.sub, bold: true });
      g.seg([-.8, BASE], [32.8, BASE], { color: INK, w: 2.4 }); seats.forEach(([p, q, c]) => g.seg([p, BASE], [q, BASE], { color: c, w: 7 }));
      const h = 10 * z; g.poly([[r.mean, BASE], [g.ux(g.X(r.mean) - h * .8), g.uy(g.Y(BASE) + h * 1.3)], [g.ux(g.X(r.mean) + h * .8), g.uy(g.Y(BASE) + h * 1.3)]], { close: true, fill: C.sub, fop: 1, color: C.sub, w: 1 });
      // 箱ひげ図
      const L = s.out ? r.wl : r.min, R = s.out ? r.wr : r.max, cap = .42;
      g.seg([L, MID], [r.q1, MID], { color: INK, w: 3 }).seg([r.q3, MID], [R, MID], { color: INK, w: 3 }).seg([L, MID - cap], [L, MID + cap], { color: INK, w: 3 }).seg([R, MID - cap], [R, MID + cap], { color: INK, w: 3 });
      g.poly([[r.q1, BOX[0]], [r.q3, BOX[0]], [r.q3, BOX[1]], [r.q1, BOX[1]]], { close: true, fill: C.main, fop: .14, color: INK, w: 3 });
      g.seg([r.q1, BOX[0]], [r.q1, BOX[1]], { color: C.min, w: 6 }).seg([r.q3, BOX[0]], [r.q3, BOX[1]], { color: C.min, w: 6 }).seg([r.q2, BOX[0]], [r.q2, BOX[1]], { color: C.max, w: 6 });
      const c = 6 * z, mx = g.X(r.mean), my = g.Y(MID); g.seg([g.ux(mx - c), g.uy(my)], [g.ux(mx + c), g.uy(my)], { color: C.sub, w: 3.4 }).seg([g.ux(mx), g.uy(my - c)], [g.ux(mx), g.uy(my + c)], { color: C.sub, w: 3.4 });
      if (s.out) r.out.forEach(v => g.pt(v, MID, { open: true, r: 7, color: C.accent }));
      g.text(r.q1, BOX[0], 'Q_{1}', { fixed: true, dy: 13 * z, color: C.min, bold: true, anchor: 'r', dx: 6 * z }).text(r.q3, BOX[0], 'Q_{3}', { fixed: true, dy: 13 * z, color: C.min, bold: true, anchor: 'l', dx: -6 * z });
      g.text(r.q2, BOX[0], '中央値', { fixed: true, dy: 31 * z, color: C.max, bold: true, size: .92 });
      // ドット
      const seat = i => r.seats.q2.includes(i) ? C.max : r.seats.q1.includes(i) || r.seats.q3.includes(i) ? C.min : null;
      r.items.forEach((t, i) => { const col = seat(i + 1), y = dotY(t.k); if (t.p) { if (col) g.pt(t.v, y, { color: col, r: (rp + 4 * z) / g.u }); g.pt(t.v, y, { color: C.accent, r: rp / g.u }); g.text(t.v, y, 'P', { fixed: true, dy: -Math.max(rp + 14 * z, 18 + 9 * z), color: C.accent, bold: true }); } else g.pt(t.v, y, { color: col || DOT, r: rp / g.u }); });
    }, handles: (s, g) => { const r = S(s), t = r.items[r.rank - 1], rp = rad(g); return [{ x: s.x, y: g.uy(g.Y(BASE) - rp * (2 * t.k + 1) - 1), name: '点P', move: x => ({ x }) }]; } },
    { ratio: .62, when: s => s.g, title: '横軸は $x$：<b style="color:#7c3aed">平均値</b>・<b style="color:#d9480f">中央値</b>・<b style="color:#0b7a75">四分位数</b>',
      view: { x: [-3.2, 35], y: [9.2, 20.6] }, draw(g, s) {
      const n = +s.n, r = S(s), f = k => x => M.solve(n, x)[k], z = g.fs / 18, o = { from: 0, to: 32, n: 640 };
      for (const v of [10, 20]) { g.text(0, v, num(v), { fixed: true, anchor: 'r', dx: -6 * z, size: .82, color: '#5b6780' }); }
      for (let v = 0; v <= 30; v += 10) g.text(v, 10, num(v), { fixed: true, dy: 13 * z, size: .82, color: '#5b6780' });
      g.seg([0, 10], [32.6, 10], { color: C.gray, w: 2 }).seg([0, 10], [0, 20.2], { color: C.gray, w: 2 }).text(33.2, 10, 'x', { fixed: true });
      g.fn(f('q1'), { ...o, color: C.min, w: 2.6, dash: true }).fn(f('q3'), { ...o, color: C.min, w: 2.6, dash: true }).fn(f('mean'), { ...o, color: C.sub, w: 3.6 }).fn(f('q2'), { ...o, color: C.max, w: 5 });
      g.seg([s.x, 10], [s.x, 20.2], { color: C.accent, w: 2, dash: true });
      g.text(32, f('q1')(32), 'Q_{1}', { fixed: true, anchor: 'l', dx: 5 * z, color: C.min, bold: true }).text(32, f('q3')(32), 'Q_{3}', { fixed: true, anchor: 'l', dx: 5 * z, color: C.min, bold: true });
      for (const [k, c] of [['q1', C.min], ['q3', C.min], ['mean', C.sub], ['q2', C.max]]) g.pt(s.x, r[k], { color: c, r: 6.5 });
    } }
  ],
  readout: s => { const r = S(s), seat = r.seats.q2.map(i => `${i}番目`).join('と'); return [
    s.out ? null : ['平均値', `$\\dfrac{${r.base}+x}{${r.n}}${app(r.mean)}${num(r.mean)}$`, C.sub],
    ['中央値', `$${num(r.q2)}$（${seat}${r.seats.q2.length > 1 ? 'の平均' : ''}）`, C.max],
    ['四分位数', `$Q_1=${num(r.q1)},\\ Q_3=${num(r.q3)}$`, C.min],
    s.out ? ['外れ値', `$${num(r.lo)}$ より小さいか $${num(r.hi)}$ より大きい値：${r.out.length ? `<b>$${r.out.map(v => num(v)).join(',\\ ')}$</b>` : 'なし'}`, C.gold] : null].filter(Boolean); },
  points: [
    '平均値は「合計 ÷ 個数」。どの1個が動いても変わる。',
    '中央値・四分位数は、小さい順に並べたときの、決まった<b>順番</b>の値で決まる。',
    '$Q_1$ は下位、$Q_3$ は上位のデータの中央値。個数が奇数なら、真ん中の1個は除く。',
    '外れ値の目安：箱の両端から、四分位範囲 $Q_3-Q_1$ の $1.5$ 倍より遠い値。'
  ],
  exercises: [
    { level: '基本', q: '次の9個のデータの最小値、$Q_1$、中央値、$Q_3$、最大値を求め、四分位範囲を答えよ。<br>$7,\\ 3,\\ 12,\\ 5,\\ 9,\\ 15,\\ 4,\\ 8,\\ 10$', hint: 'まず小さい順に並べる。真ん中の1個は下位にも上位にも入れない。',
      a: '小さい順に $3,\\ 4,\\ 5,\\ 7,\\ 8,\\ 9,\\ 10,\\ 12,\\ 15$。中央値は5番目の $8$。<br>下位 $3,4,5,7$ から $Q_1=(4+5)\\div2=4.5$、上位 $9,10,12,15$ から $Q_3=(10+12)\\div2=11$。<br>最小値 $3$、最大値 $15$、四分位範囲は $11-4.5=6.5$。' },
    { level: '基本', q: '次の10個のデータについて、$Q_1-1.5\\times$（四分位範囲）より小さい値と、$Q_3+1.5\\times$（四分位範囲）より大きい値を外れ値とする。外れ値をすべて求めよ。また、外れ値を分けてかく箱ひげ図で、ひげの両端の値を答えよ。<br>$6,\\ 18,\\ 20,\\ 21,\\ 23,\\ 24,\\ 25,\\ 26,\\ 28,\\ 38$', hint: '下位5個、上位5個の中央値を求める。',
      a: '$Q_1=20,\\ Q_3=26$ で、四分位範囲は $6$。境目は $20-9=11$ と $26+9=35$。<br>外れ値は $6$ と $38$。ひげは、残りの最小値 $18$ と最大値 $28$ までのばす。' },
    { level: '標準', q: '10人のテストの得点は、' + nb('平均値 $62$、') + nb('中央値 $60$、') + nb('$Q_1=52$、') + nb('$Q_3=71$、') + nb('最小値 $41$、') + nb('最大値 $88$ で、') + '$88$ 点は1人だけだった。ところが、この $88$ 点は記入ミスで、正しくは $98$ 点だった。なおすと、平均値、中央値、四分位範囲、範囲はそれぞれいくつになるか。', hint: '合計はいくつ増えるか。並び順は変わるか。',
      a: '合計が $10$ 増えるので、平均値は $62+10\\div10=63$。<br>いちばん大きい値のままなので並び順は変わらず、中央値 $60$ と四分位範囲 $71-52=19$ は変わらない。<br>範囲は $88-41=47$ から $98-41=57$ になる。' },
    { level: '標準', q: '40人のテスト（得点は整数）の' + nb('最小値は $20$、') + nb('$Q_1=45$、') + nb('中央値は $60$、') + nb('$Q_3=70$、') + '最大値は $95$ だった。次の①〜④のうち、必ず正しいといえるものをすべて選べ。<br>① 平均値は $60$ 点である。<br>② $60$ 点以上の人は20人以上いる。<br>③ $45$ 点以上 $70$ 点以下の人は20人以上いる。<br>④ $45$ 点以上 $60$ 点未満の人は、$60$ 点以上 $70$ 点未満の人より多い。', hint: '小さい順に並べると、中央値は20番目と21番目の平均、$Q_1$ は10番目と11番目の平均、$Q_3$ は30番目と31番目の平均。',
      a: '必ず正しいのは<b>②と③</b>。<br>① 箱の中の線は中央値で、平均値は箱ひげ図からは分からない。<br>② 20番目と21番目の平均が $60$ だから、21番目は $60$ 以上。21番目から40番目までの20人が $60$ 点以上。<br>③ 11番目は $45$ 以上、30番目は $70$ 以下。11番目から30番目までの20人がこの間に入る。<br>④ 箱の左側が長いのは散らばりが大きいからで、人数が多いからではない。' },
    { level: '発展', q: '7個のデータ $4,\\ 6,\\ 9,\\ 11,\\ 13,\\ 17,\\ a$ がある（$a$ は整数）。<br>(1) 中央値を $a$ の値で場合分けして求めよ。<br>(2) 平均値と中央値が等しくなる $a$ の値をすべて求めよ。', hint: '中央値は4番目の値。$a$ が $9$ と $11$ の間にあるかどうかで分ける。',
      a: '<p>(1) $a$ 以外の真ん中の2つは $9$ と $11$。よって<br>$a\\leqq9$ のとき $9$<br>$9<a<11$ のとき $a$（整数なので $a=10$）<br>$a\\geqq11$ のとき $11$</p><p>(2) 平均値は $\\dfrac{60+a}{7}$。</p><p>$a\\leqq9$ のとき $60+a=63$ から $a=3$<br>$9<a<11$ のとき $60+a=7a$ から $a=10$<br>$a\\geqq11$ のとき $60+a=77$ から $a=17$</p><p>どれも場合の条件に合うので、$a=3,\\ 10,\\ 17$。</p>' }
  ]
});
})();
