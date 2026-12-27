/* 区分求積法：区間 [0,1] を n 等分した長方形の和。計算だけ。表示は view.js */
MA.math['m3-riemann'] = (() => {
  /** f 関数 / I 定積分の値 / dir: 1 増加, -1 減少, 0 増減する */
  const F = {
    sq: { f: x => x * x, I: 1 / 3, dir: 1 },
    root: { f: x => Math.sqrt(Math.max(0, x)), I: 2 / 3, dir: 1 },
    inv: { f: x => 1 / (1 + x), I: Math.LN2, dir: -1 },
    sin: { f: x => x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x), I: 2 / Math.PI, dir: 0 }
  };
  /** 左から k 番目の長方形：高さを決める x。side: 'right' 右端 / 'left' 左端 */
  const node = (n, k, side) => (side === 'left' ? k - 1 : k) / n;
  const sum = (key, n, side) => { const { f } = F[key]; let s = 0; for (let k = 1; k <= n; k++) s += f(node(n, k, side)); return s / n; };
  /** 右端の和−左端の和。間の項が打ち消し合って両端だけが残る */
  const gap = (key, n) => (F[key].f(1) - F[key].f(0)) / n;
  /** 差の長方形を横にずらして積む柱の位置（増加なら左端の列、減少なら右端の列） */
  const column = (key, n) => { const { f, dir } = F[key]; return dir === 0 ? null : { x: dir > 0 ? 0 : (n - 1) / n, w: 1 / n, lo: Math.min(f(0), f(1)), hi: Math.max(f(0), f(1)) }; };
  return { F, node, sum, gap, column };
})();
