/* 信頼区間：計算だけ。表示は view.js
   標本は種を固定した疑似乱数で作るので、いつ・どの端末で開いても同じ値になる */
MA.math['mB-confidence'] = (() => {
  const m = 50, sd = 10, L = 40, SETS = 50, NMIN = 16, NMAX = 100, Z = { 95: 1.96, 99: 2.58 };
  /** 0以上1未満の疑似乱数列（32ビット整数の足し算とかけ算でかき混ぜる） */
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  /** N(0,1) に従う値の列（ボックス・ミュラー法） */
  const normals = seed => { const r = rng(seed); return () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); };
  /** k回目・i本目の標本の値（NMAX個）。n を変えるときは先頭の n 個を使う */
  const obs = (k, i) => { const g = normals(7000003 * k + 104729 * i + SEED); return Array.from({ length: NMAX }, () => m + sd * g()); };
  const SEED = 33, memo = {};
  /** k回目の40本について、先頭 n 個の和を表にしておく */
  const sums = k => memo[k] || (memo[k] = Array.from({ length: L }, (_, i) => { let s = 0; return [0, ...obs(k, i)].map(v => (s += v)); }));
  const half = (n, z) => z * sd / Math.sqrt(n);
  /** 区間が m を含むか。端がちょうど m のときは含むと数える */
  const covers = (lo, hi) => lo <= m && m <= hi;
  /** k回目の40本の区間 */
  const set = (k, n, lv) => { const h = half(n, Z[lv]), rows = sums(k).map(S => { const x = S[n] / n; return { x, lo: x - h, hi: x + h, hit: covers(x - h, x + h) }; }); return { rows, h, hits: rows.filter(r => r.hit).length }; };
  /** 1回目からk回目までの、含む本数の合計の列 */
  const total = (k, n, lv) => { let c = 0; return Array.from({ length: k }, (_, j) => (c += set(j + 1, n, lv).hits)); };
  const pdf = (x, n) => { const s = sd / Math.sqrt(n); return Math.exp(-(((x - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI)); };
  /** 母比率の信頼区間 */
  const ratio = (p, n, z) => { const h = z * Math.sqrt(p * (1 - p) / n); return [p - h, p + h]; };
  /** 段階で使う2つの例。hit：帯の中に入った標本（中心から少し離れたもの）、miss：k 回目から順に探して、帯の外へはっきり（d の 1.15 倍以上）出た標本。なければいちばん外の標本 */
  const pick = (k, n, lv) => { const { rows, h } = set(k, n, lv), g = q => Math.abs(Math.abs(q.x - m) / h - .6), hit = rows.filter(q => q.hit).reduce((a, q) => g(q) < g(a) ? q : a); let miss = null; for (let j = 0; j < SETS; j++) { const q = set((k - 1 + j) % SETS + 1, n, lv).rows.reduce((a, r) => Math.abs(r.x - m) > Math.abs(a.x - m) ? r : a); if (!miss || Math.abs(q.x - m) > Math.abs(miss.x - m)) miss = q; if (Math.abs(q.x - m) > 1.15 * h) break; } return { hit, miss, h }; };
  return { pick, m, sd, L, SETS, NMIN, NMAX, Z, rng, normals, obs, half, covers, set, total, pdf, ratio };
})();
