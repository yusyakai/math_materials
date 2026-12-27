/* 箱ひげ図とデータの動き：計算だけ。表示は view.js */
MA.math['m1-boxplot'] = (() => {
  /** P以外の自作データ（小さい順）。11個用は10個、12個用は11個 */
  const BASE = { 11: [9, 11, 13, 13, 13, 16, 17, 17, 19, 22], 12: [9, 11, 13, 13, 13, 16, 17, 17, 19, 19, 22] };
  /** 並べる：Pは同じ値の中のいちばん後ろ（図ではいちばん上）に置く */
  const arrange = (n, x) => [...BASE[n].map(v => ({ v, p: false })), { v: x, p: true }].sort((a, b) => a.v - b.v || a.p - b.p);
  /** m個並んだ真ん中の席（1番目から数える）。偶数個なら2つ */
  const middle = m => m % 2 ? [(m + 1) / 2] : [m / 2, m / 2 + 1];
  /** 教科書の定義：中央値で下位と上位に分け、奇数個なら真ん中の1個はどちらにも入れない */
  const seats = n => { const h = Math.floor(n / 2), lo = middle(h); return { q1: lo, q2: middle(n), q3: lo.map(i => i + n - h) }; };
  const quart = a => { const st = seats(a.length), at = k => st[k].reduce((u, i) => u + a[i - 1], 0) / st[k].length; return { q1: at('q1'), q2: at('q2'), q3: at('q3'), seats: st }; };
  const summary = a => {
    const q = quart(a), n = a.length, iqr = q.q3 - q.q1, lo = q.q1 - 1.5 * iqr, hi = q.q3 + 1.5 * iqr, out = a.filter(v => v < lo || v > hi), inn = a.filter(v => v >= lo && v <= hi);
    return { ...q, n, iqr, lo, hi, out, min: a[0], max: a[n - 1], wl: inn[0], wr: inn[inn.length - 1], sum: a.reduce((u, v) => u + v, 0), mean: a.reduce((u, v) => u + v, 0) / n };
  };
  const solve = (n, x) => {
    const items = arrange(n, x), a = items.map(t => t.v), s = summary(a), same = a.filter(v => v === x).length, rank = items.findIndex(t => t.p) + 1;
    let k = 0; items.forEach((t, i) => { k = i && t.v === items[i - 1].v ? k + 1 : 0; t.k = k; });   // k：下から何段目に積むか
    return { ...s, items, same, rank, pOut: x < s.lo || x > s.hi, base: s.sum - x };
  };
  return { BASE, seats, summary, solve };
})();
