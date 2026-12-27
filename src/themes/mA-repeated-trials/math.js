/* 反復試行の確率と道順：計算だけ。確率は「分子/分母」の整数で正確に扱う。表示は view.js */
MA.math['mA-repeated-trials'] = (() => {
  const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return k < 0 || k > n ? 0 : r; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  /** 約分した [分子, 分母] */
  const red = (a, b) => { const g = gcd(a, b) || 1; return [a / g, b / g]; };
  /** 成功k回・失敗n-k回の並びのうち、成功を先に並べる辞書式順で j 番目（1から）。true が成功 */
  const path = (n, k, j) => { const r = []; let a = k, m = n, t = j - 1; while (m > 0) { const c = comb(m - 1, a - 1); if (a > 0 && t < c) { r.push(true); a--; } else { r.push(false); t -= a > 0 ? c : 0; } m--; } return r; };
  /** p は '1/3' のような文字列 */
  const solve = ({ p, n, k, j = 1 }) => {
    const [a, b] = p.split('/').map(Number), q = b - a, den = b ** n, N = [];   // N[i]/den が i 回成功する確率
    for (let i = 0; i <= n; i++) N.push(comb(n, i) * a ** i * q ** (n - i));
    const top = Math.max(...N), modes = N.map((v, i) => v === top ? i : -1).filter(i => i >= 0);
    const seq = path(n, k, j), pts = [[0, 0]]; for (const s of seq) { const [x, y] = pts[pts.length - 1]; pts.push(s ? [x + 1, y] : [x, y + 1]); }
    return { a, b, q, n, k, den, N, P: N.map(v => v / den), top: top / den, modes, count: comb(n, k), one: a ** k * q ** (n - k), seq, pts, side: k < modes[0] ? 0 : k > modes[modes.length - 1] ? 2 : 1 };
  };
  return { comb, red, path, solve };
})();
