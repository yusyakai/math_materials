/* 最短経路の数え上げ：計算だけ。経路は true=右(→) false=上(↑) の列。表示は view.js */
MA.math['mA-shortest-path'] = (() => {
  const T = 70;                                                           // 道順スライダーの最大（4×4 の70本まで1本ずつ全部見られる）
  const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return k < 0 || k > n ? 0 : r; };
  /** スライダー t（1〜T）→ 経路の番号（1〜N）。N≦T なら1つずつ進んで先頭へ戻り、N>T なら等間隔に選ぶ。N=0 は 0 */
  const pick = (t, N) => N < 1 ? 0 : N <= T ? (t - 1) % N + 1 : 1 + Math.round((t - 1) * (N - 1) / (T - 1));
  /** mode: 'look' 制限なし / 'via' (a,b)を必ず通る / 'block' (a,b)を通れない */
  const solve = ({ m, n, mode, px: a, py: b, t = 1 }) => {
    const ok = (i, j) => mode === 'via' ? (i <= a && j <= b) || (i >= a && j >= b) : mode === 'block' ? i !== a || j !== b : true;
    const tab = () => Array.from({ length: m + 1 }, () => Array(n + 1).fill(0)), up = tab(), dn = tab();
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) if (ok(i, j)) up[i][j] = i + j ? (i ? up[i - 1][j] : 0) + (j ? up[i][j - 1] : 0) : 1;                 // 左＋下
    for (let i = m; i >= 0; i--) for (let j = n; j >= 0; j--) if (ok(i, j)) dn[i][j] = m - i + n - j ? (i < m ? dn[i + 1][j] : 0) + (j < n ? dn[i][j + 1] : 0) : 1;   // そこから G までの数
    const N = up[m][n], no = pick(t, N), seq = [], pts = [[0, 0]];
    if (no) for (let r = no - 1, i = 0, j = 0; i + j < m + n;) { const c = i < m ? dn[i + 1][j] : 0; if (r < c) { seq.push(true); i++; } else { r -= c; seq.push(false); j++; } pts.push([i, j]); }
    const toP = comb(a + b, a), fromP = comb(m - a + n - b, m - a);
    return { up, ok, N, no, seq, pts, total: comb(m + n, m), toP, fromP, via: toP * fromP, left: a ? up[a - 1][b] : 0, below: b ? up[a][b - 1] : 0 };
  };
  /** 隣りあう → と ↑ を1組入れかえた並び。i は入れかえる場所（真ん中に近い組） */
  const swap = seq => { let i = -1; const c = (seq.length - 2) / 2; seq.forEach((v, j) => { if (j + 1 < seq.length && v !== seq[j + 1] && (i < 0 || Math.abs(j - c) < Math.abs(i - c))) i = j; }); if (i < 0) return { i, seq: [...seq] }; const r = [...seq]; [r[i], r[i + 1]] = [r[i + 1], r[i]]; return { i, seq: r }; };
  /** → ↑ の並び → 通る交差点の列 */
  const walk = seq => { const p = [[0, 0]]; for (const v of seq) { const [x, y] = p[p.length - 1]; p.push(v ? [x + 1, y] : [x, y + 1]); } return p; };
  /** 「左から来るか、下から来るか」を見る交差点 Q */
  const spot = (m, n) => [Math.max(1, m - 1), Math.max(1, n - 1)];
  return { T, comb, pick, solve, swap, walk, spot };
})();
