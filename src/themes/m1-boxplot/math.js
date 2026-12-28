/* 箱ひげ図と分布：計算だけ。表示は view.js */
MA.math['m1-boxplot'] = (() => {
  const N = 40, LO = 5, HI = 75, r1 = v => Math.round(v * 10) / 10;
  /** m個並んだ真ん中の席（1番目から数える）。偶数個なら2つ */
  const middle = m => m % 2 ? [(m + 1) / 2] : [m / 2, m / 2 + 1];
  /** 教科書の定義：中央値で下位と上位に分け、奇数個なら真ん中の1個はどちらにも入れない */
  const seats = n => { const h = Math.floor(n / 2), lo = middle(h); return { h, q1: lo, q2: middle(n), q3: lo.map(i => i + n - h) }; };
  /** a は小さい順 */
  const summary = a => { const n = a.length, st = seats(n), at = k => st[k].reduce((u, i) => u + a[i - 1], 0) / st[k].length, q1 = at('q1'), q2 = at('q2'), q3 = at('q3'); return { n, seats: st, min: a[0], q1, q2, q3, max: a[n - 1], iqr: q3 - q1 }; };
  /** 小さい順の40人の「下から何割の所か」。各組10人で、両端の間がちょうど4等分になる並べ方 */
  const H = 1 / 80, LEVEL = [...Array(N)].map((_, i) => { const k = i % 10, g = Math.floor(i / 10); return g === 0 ? k * (.25 - H) / 9 : g === 3 ? .75 + H + k * (.25 - H) / 9 : g * .25 + H + 2 * H * k; });
  /** 山が m（0〜1）にあり、c が大きいほど山に集まる分布の、下から u の割合にあたる値。c=1 は一様 */
  const level = (m, c, u) => u <= m ? m * (u / m) ** (1 / c) : 1 - (1 - m) * ((1 - u) / (1 - m)) ** (1 / c);
  /** 40人の時間（0.1分単位）。山の位置 p 分、集まり具合 c。最小値と最大値はいつも同じ */
  const people = (p, c) => LEVEL.map(u => r1(LO + (HI - LO) * level((p - LO) / (HI - LO), c, u)));
  /** 五数が 5, 30, 40, 50, 75 のままの40人。t=0 は山が1つ、t=10 は山が2つ。左右対称 */
  const run = (a, b, f) => [...Array(10)].map((_, k) => r1(a + (b - a) * f(k / 9))), mirror = h => [...h, ...h.map(v => 80 - v).reverse()];
  /** まばらな所から混んだ所へ、密度が一定の割合で上がる並び。c：はじめの密度÷平均の密度 */
  const ramp = c => u => (Math.sqrt(c * c + 4 * (1 - c) * u) - c) / (2 * (1 - c)), pow = e => u => u ** e;
  const ONE = mirror([...run(5, 29.3, ramp(.4)), ...run(30.7, 39.6, ramp(.7))]), TWO = mirror([...run(5, 29.7, pow(.4)), ...run(30.3, 34, pow(1.2))]);
  const same = t => ONE.map((v, i) => v + (TWO[i] - v) * t / 10);
  const count = (a, l, h) => a.filter(v => v >= l && v <= h).length;
  /** 4つの区間の長さと、そこに入る個数 */
  const parts = a => { const s = summary(a), e = [s.min, s.q1, s.q2, s.q3, s.max]; return [0, 1, 2, 3].map(i => ({ from: e[i], to: e[i + 1], len: e[i + 1] - e[i], n: count(a, e[i], e[i + 1]) })); };
  /** 求め方で使う自作データ（小さい順）。はじめの n 個を使う */
  const LIST = [3, 5, 8, 10, 14, 16, 19, 23, 25, 28, 31, 34];
  return { N, LO, HI, LIST, seats, summary, level, people, same, count, parts };
})();
