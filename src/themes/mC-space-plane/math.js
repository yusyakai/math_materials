/* 点が平面ABC上にある条件：計算だけ。A(6,0,0), B(0,3,0), C(0,0,3) で、O から平面までの距離は 2 */
MA.math['mC-space-plane'] = (() => {
  const A = [6, 0, 0], B = [0, 3, 0], C = [0, 0, 3], O = [0, 0, 0], LO = -.5, HI = 1, D = 2;
  const r = v => Math.round(v * 1e9) / 1e9 + 0;
  const at = (s, t, u) => [0, 1, 2].map(i => r(s * A[i] + t * B[i] + u * C[i]));
  /** 平面の中の向き e1 と、平面に垂直な向き n（O のない側が正） */
  const n = [1 / 3, 2 / 3, 2 / 3], e1 = [2 / 3, 1 / 3, -2 / 3], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** 真横から見た図の座標 [横, 平面からの高さ] */
  const side = p => [r(dot(p, e1)), r(dot(p, n) - D)];
  const solve = (s, t, u) => {
    const k = r(s + t + u), P = at(s, t, u), d = r(D * (k - 1)), H = P.map((v, i) => v - d * n[i]);
    const zero = s === 0 && t === 0 && u === 0, line = zero ? 'none' : k === 0 ? 'par' : 'cross', q = line === 'cross' ? [s / k, t / k, u / k] : null, mn = Math.min(s, t, u);
    return { k, P, d, H, line, q, Q: q && at(...q), pos: k < 1 ? 0 : k > 1 ? 2 : 1, tri: k !== 1 ? 3 : mn > 0 ? 0 : mn === 0 ? 1 : 2 };
  };
  /** 線分を平面で2つに分ける。[始点, 終点, 平面のどちら側か] */
  const split = (a, b) => { const x = side(a)[1], y = side(b)[1]; if (x * y >= -1e-12) return [[a, b, Math.abs(x) > Math.abs(y) ? x : y]]; const w = x / (x - y), m = a.map((v, i) => v + (b[i] - v) * w); return [[a, m, x], [m, b, y]]; };
  /** O からの高さ（平面 ABC に垂直な向き。平面の高さ h を 1 とする）が、sOA・tOB・uOC と進むたびにどこからどこへ変わるか */
  const ruler = (s, t, u) => [[0, s], [s, s + t], [s + t, s + t + u]].map(p => p.map(r));
  /** P の動く箱と平面の交わり（平面の一部として描く六角形） */
  const PATCH = [[6, -1.5, 1.5], [6, 1.5, -1.5], [3, 3, -1.5], [-3, 3, 1.5], [-3, 1.5, 3], [3, -1.5, 3]];
  const BOX = [LO, HI].flatMap(s => [LO, HI].flatMap(t => [LO, HI].map(u => at(s, t, u))));
  return { A, B, C, O, LO, HI, D, at, side, solve, split, ruler, n, e1, PATCH, BOX, EL: Math.asin(1 / 3) };
})();
