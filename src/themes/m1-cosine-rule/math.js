/* 余弦定理：3辺の上の正方形を垂線で切り、面積の等しい部分を a² へ移す。計算だけ。表示は view.js */
MA.math['m1-cosine-rule'] = (() => {
  const RAD = Math.PI / 180, EPS = 1e-9;
  /** 60°・90°・120° は正確な値にする */
  const cosd = t => ({ 60: .5, 90: 0, 120: -.5 })[t] ?? Math.cos(t * RAD), sind = t => Math.sin(t * RAD);
  const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], mul = (p, k) => [p[0] * k, p[1] * k];
  /** t=∠A（度）, b=CA, c=AB。A から BC へ下ろした垂線の足 D を原点、BC を x 軸に置く。
      E：B から直線 CA へ、F：C から直線 AB へ下ろした垂線の足。∠B, ∠C が鋭角になる範囲（55°≦A≦125°, 4≦b,c≦6）で使う */
  const tri = (t, b, c) => {
    const k = cosd(t), a = Math.hypot(c - b * k, b * sind(t)), a2 = a * a, h = b * c * sind(t) / a; // a は座標（A を原点、B(c,0)）の距離
    const BF = c - b * k, CE = b - c * k, BD = c * BF / a, DC = b * CE / a;
    const A = [0, h], B = [-BD, 0], C = [DC, 0], D = [0, 0], E = add(C, sub(A, C), CE / b), F = add(B, sub(A, B), BF / c);
    return { t, a, b, c, a2, S: b * b + c * c, d: 2 * b * c * k, r: b * c * k, h, BF, CE, BD, DC, A, B, C, D, E, F, kind: Math.abs(k) < EPS ? 'right' : k > 0 ? 'acute' : 'obtuse' };
  };
  /** 辺 c（頂点 B 側）か辺 b（頂点 C 側）の正方形を扱うための量。w：頂点からの幅、v：外向きの辺にそった割合 */
  const part = (r, side) => {
    const isC = side === 'c', L = isC ? r.c : r.b, V = isC ? r.B : r.C, O = isC ? r.C : r.B, foot = isC ? r.F : r.E, W = isC ? r.BF : r.CE, e = mul(sub(r.A, V), 1 / L), n = mul(isC ? [-e[1], e[0]] : [e[1], -e[0]], L);
    return { L, V, W, e, n, k: Math.min(L, W), slide: sub(O, foot), turn: isC ? -1 : 1, x: isC ? -r.BD : r.DC };
  };
  const at = (q, w, v) => add(add(q.V, q.n, v), q.e, w);
  const box = (q, w0, w1) => [at(q, w0, 0), at(q, w0, 1), at(q, w1, 1), at(q, w1, 0)];
  const square = (r, side) => { if (side === 'a') return [r.B, r.C, [r.DC, -r.a], [-r.BD, -r.a]]; const q = part(r, side); return box(q, 0, q.L); };
  /** 注目の長方形（面積 bc|cos A|）。鋭角：正方形の中の A 側。鈍角：a² の中の、うまらない部分。直角：なし */
  const rest = (r, side) => { const q = part(r, side); if (r.kind === 'right') return null; return r.kind === 'acute' ? box(q, q.W, q.L) : [[0, -r.a * q.k / q.W], [q.x, -r.a * q.k / q.W], [q.x, -r.a], [0, -r.a]]; };
  /** 移す部分の形。u=0：もとの正方形の中 → せん断 → 頂点のまわりに 90° 回転 → せん断 → u=1：a² の中の長方形 */
  const T1 = .34, T2 = .66, cl = v => Math.min(1, Math.max(0, v));
  const moved = (r, side, u) => {
    const q = part(r, side), s1 = cl(u / T1), s2 = cl((u - T1) / (T2 - T1)), s3 = cl((u - T2) / (1 - T2)), th = q.turn * s2 * Math.PI / 2, co = s2 === 1 ? 0 : Math.cos(th), si = Math.sin(th);
    const f = (w, v) => { const p = sub(add(at(q, w, v), q.slide, s1 * w / q.W), q.V); return add(add(q.V, [p[0] * co - p[1] * si, p[0] * si + p[1] * co]), [0, -r.h], s3 * v); };
    return [f(0, 0), f(0, 1), f(q.k, 1), f(q.k, 0)];
  };
  /** スライダー m（0〜2）：はじめに c² の側、次に b² の側を移す */
  const steps = m => ({ c: cl(m), b: cl(m - 1) });
  /** ∠A だけを動かしたとき、3つの正方形が収まる枠 */
  const memo = {}, frame = (b, c) => memo[`${b},${c}`] ??= (() => {
    const x = [], y = []; for (let t = 55; t <= 125; t += 5) for (const k of 'abc') square(tri(t, b, c), k).forEach(p => { x.push(p[0]); y.push(p[1]); });
    return { x: [Math.min(...x), Math.max(...x)], y: [Math.min(...y), Math.max(...y)] };
  })();
  /** A を直線 AD 上で動かしたときの ∠A（度） */
  const angleOf = (h, b, c) => { const k = v => Math.acos(Math.min(1, Math.max(0, v))) / RAD; return k(h / b) + k(h / c); };
  return { tri, part, square, rest, moved, steps, frame, angleOf, cosd };
})();
