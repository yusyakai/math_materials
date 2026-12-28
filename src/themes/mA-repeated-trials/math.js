/* 反復試行の確率と、○×の並び：計算だけ。確率は「分子/分母」の整数で正確に扱う。表示は view.js */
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
  /** ○が k 回の並びを全部。先頭は○を前につめた並び */
  const list = (n, k) => Array.from({ length: comb(n, k) }, (_, i) => path(n, k, i + 1));
  /** 並び a の i 番目を、並び b の何番目へ移すか（○は○へ、×は×へ、左から順に） */
  const order = (a, b) => { const at = v => b.flatMap((x, i) => x === v ? [i] : []), q = { true: at(true), false: at(false) }; return a.map(v => q[v].shift()); };
  /** 例として見せる2つ目の並びの番号（真ん中あたり。1通りしかなければ 1） */
  const second = (n, k) => { const c = comb(n, k); return c > 1 ? Math.floor(c / 2) + 1 : 1; };
  /** 枚数 c のカードを、横 W・縦 H に並べる列の数。1枚は 横 n マス＋side、縦は1マスと low の大きいほう。マスの1辺を最大にする */
  const grid = (c, n, W, H, side, low) => { let best = null; for (let cols = 1; cols <= Math.min(c, 6); cols++) { const rows = Math.ceil(c / cols), b = Math.min((W / cols - side) / n, H / rows / 1.3); if (rows * low <= H && b > 0 && (!best || b > best.b + 1e-9)) best = { cols, rows, b }; } return best; };
  /** カードの横に確率を書く場所があるか（せまい画面で枚数が多いときは書かない） */
  const roomy = (c, W) => W > 500 || c <= 10;
  return { comb, red, path, solve, list, order, second, grid, roomy };
})();
