/* 箱ひげ図の読み取り：計算だけ。表示は view.js */
MA.math['m1-boxplot'] = (() => {
  const N = 40;
  /** m個並んだ真ん中の席（1番目から数える）。偶数個なら2つ */
  const middle = m => m % 2 ? [(m + 1) / 2] : [m / 2, m / 2 + 1];
  /** 教科書の定義：中央値で下位と上位に分け、奇数個なら真ん中の1個はどちらにも入れない */
  const seats = n => { const h = Math.floor(n / 2), lo = middle(h); return { h, q1: lo, q2: middle(n), q3: lo.map(i => i + n - h) }; };
  /** a は小さい順 */
  const summary = a => { const n = a.length, st = seats(n), at = k => st[k].reduce((u, i) => u + a[i - 1], 0) / st[k].length, q1 = at('q1'), q2 = at('q2'), q3 = at('q3'); return { n, seats: st, min: a[0], q1, q2, q3, max: a[n - 1], iqr: q3 - q1, range: a[n - 1] - a[0], five: [a[0], q1, q2, q3, a[n - 1]] }; };
  const mean = a => a.reduce((u, v) => u + v, 0) / a.length, count = (a, f) => a.filter(f).length;

  /* ---- 文の正誤：2つの組の箱ひげ図と、同じ箱ひげ図になる2つのデータ（40人、整数、小さい順） ---- */
  const FIVE = { A: [25, 40, 50, 80, 95], B: [10, 60, 65, 75, 90] };
  const EX = [
    { A: [25, 28, 30, 32, 33, 35, 36, 37, 38, 39, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 50, 52, 54, 57, 60, 63, 66, 70, 74, 78, 82, 83, 84, 85, 86, 87, 89, 91, 93, 95],
      B: [10, 18, 23, 28, 34, 40, 46, 52, 56, 59, 61, 61, 62, 62, 63, 63, 63, 64, 64, 64, 66, 66, 67, 68, 69, 70, 71, 72, 73, 74, 76, 77, 78, 78, 79, 80, 81, 83, 86, 90] },
    { A: [25, 33, 35, 36, 37, 38, 38, 39, 39, 40, 40, 43, 44, 45, 46, 46, 47, 47, 48, 48, 52, 62, 68, 71, 73, 75, 76, 77, 78, 79, 81, 84, 86, 88, 89, 90, 91, 92, 93, 95],
      B: [10, 11, 12, 14, 16, 18, 21, 25, 32, 60, 60, 60, 61, 61, 62, 62, 63, 63, 64, 65, 65, 65, 65, 66, 66, 66, 67, 67, 68, 74, 76, 76, 76, 77, 77, 78, 78, 79, 81, 90] }
  ];
  /** 例1（t=0）から例2（t=1）へ。順番を変えずに動かすので、途中でも箱ひげ図は変わらない */
  const blend = (k, t) => EX[0][k].map((v, i) => v + (EX[1][k][i] - v) * t);
  /** 文に出てくる条件（人を数える条件） */
  const COND = { 1: v => v >= 55, 3: v => v === 50, 4: v => v <= 50, 5: v => v >= 60 && v <= 65 };
  /** 文ごとの真偽（データ a, b で成り立つか）と判定。verdict: T 正しい / F 正しくない / U この図からは分からない */
  const CLAIMS = {
    1: { verdict: 'T', holds: (a, b) => count(b, COND[1]) > count(a, COND[1]) },
    2: { verdict: 'F', holds: (a, b) => { const x = summary(a), y = summary(b); return y.range > x.range && y.iqr > x.iqr; } },
    3: { verdict: 'U', holds: a => count(a, COND[3]) > 0 },
    4: { verdict: 'F', holds: (a, b) => count(b, COND[4]) >= 15 },
    5: { verdict: 'T', holds: (a, b) => count(b, COND[5]) >= 10 },
    6: { verdict: 'U', holds: (a, b) => mean(a) < mean(b) }
  };

  /* ---- ヒストグラムとの対応 ---- */
  const CLS = [20, 30, 40, 50, 60, 70, 80, 90];
  const HIST = { 1: [3, 9, 5, 10, 7, 4, 2], 2: [4, 11, 9, 5, 6, 3, 2], 3: [2, 5, 10, 12, 6, 3, 2] };
  const CAND = { ア: [23, 34, 46, 64, 88], イ: [22, 35, 54, 66, 87], ウ: [24, 44, 53, 63, 86] };
  /** 小さいほうから r 番目の人がいる階級（0から） */
  const classOf = (f, r) => { let c = 0; for (let i = 0; i < f.length; i++) { c += f[i]; if (r <= c) return i; } return -1; };
  /** Q1・中央値・Q3 が入る階級。2人が同じ階級にいるときだけ決まる */
  const quartClass = f => { const st = seats(f.reduce((u, v) => u + v, 0)); return ['q1', 'q2', 'q3'].map(k => { const c = st[k].map(r => classOf(f, r)); return c.every(x => x === c[0]) ? c[0] : null; }); };
  /** 候補の箱ひげ図が、k 番目（1:Q1, 2:中央値, 3:Q3）の階級に合うか */
  const fits = (box, f, k) => { const c = quartClass(f)[k - 1]; return box[k] >= CLS[c] && box[k] < CLS[c + 1]; };
  const answer = f => Object.keys(CAND).filter(n => [1, 2, 3].every(k => fits(CAND[n], f, k)));

  /** 作り方で使う自作データ（小さい順）。個数は 4n, 4n+1, 4n+2, 4n+3（n = PER） */
  const PER = 3, SETS = [
    [5, 12, 20, 24, 26, 27, 29, 35, 41, 43, 50, 58],
    [5, 12, 20, 24, 26, 27, 30, 33, 36, 41, 45, 50, 58],
    [5, 12, 18, 22, 24, 26, 27, 31, 35, 38, 42, 46, 50, 58],
    [5, 12, 18, 22, 24, 26, 27, 30, 33, 36, 39, 43, 46, 50, 58]
  ];
  /** 小さい順に n 個並べたとき、それぞれの行き先。四分位数そのものなら { line: 1〜3 }、ほかは { part: 0〜3 の区切り } */
  const place = n => {
    const st = seats(n), Q = [st.q1, st.q2, st.q3];
    return Array.from({ length: n }, (_, j) => { const i = j + 1, k = Q.findIndex(q => q.length === 1 && q[0] === i); return k >= 0 ? { line: k + 1 } : { part: Q.filter(q => i >= q[q.length - 1]).length }; });
  };
  return { N, FIVE, EX, COND, CLAIMS, CLS, HIST, CAND, PER, SETS, place, seats, summary, mean, count, blend, classOf, quartClass, fits, answer };
})();
