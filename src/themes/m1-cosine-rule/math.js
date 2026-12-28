/* 余弦定理：3辺の上の正方形を取り出し、垂線で切った長方形の面積を直角三角形の三角比で求める。計算だけ。表示は view.js */
MA.math['m1-cosine-rule'] = (() => {
  const RAD = Math.PI / 180, EPS = 1e-9, B0 = 5, C0 = 6, GAP = 1.5;
  /** 60°・90°・120° は正確な値にする */
  const cosd = t => ({ 60: .5, 90: 0, 120: -.5 })[t] ?? Math.cos(t * RAD), sind = t => Math.sin(t * RAD);
  /** t=∠A（度）, b=CA, c=AB。∠B, ∠C が鋭角になる範囲（55°≦A≦125°, 4≦b,c≦6）で使う。D：A から BC へ下ろした垂線の足。
      AH, AK：C から AB へ、B から AC へ下ろした垂線の足までの長さ（鈍角なら負＝辺の延長の上） */
  const tri = (t, b = B0, c = C0) => {
    const k = cosd(t), a = Math.hypot(c - b * k, b * sind(t)), h = b * c * sind(t) / a, AH = b * k, AK = c * k, BH = c - AH, CK = b - AK, BD = c * BH / a, DC = b * CK / a;
    return { t, a, b, c, a2: a * a, S: b * b + c * c, d: 2 * b * c * k, r: b * c * k, h, hc: b * sind(t), hb: c * sind(t), AH, AK, BH, CK, BD, DC, kind: Math.abs(k) < EPS ? 'right' : k > 0 ? 'acute' : 'obtuse' };
  };
  /** 上の図：BC を x 軸、D を原点に置いた三角形と、3辺の外側の正方形 */
  const pos = r => ({ A: [0, r.h], B: [-r.BD, 0], C: [r.DC, 0] });
  const square = (r, k) => { const { A, B, C } = pos(r), [P, Q] = k === 'a' ? [C, B] : k === 'c' ? [B, A] : [A, C], n = [-(Q[1] - P[1]), Q[0] - P[0]]; return [P, Q, [Q[0] + n[0], Q[1] + n[1]], [P[0] + n[0], P[1] + n[1]]]; };
  /** 下の図：取り出した3つの正方形を c², a², b² の順に、上の辺を y=0 にそろえて並べる。左上の x 座標
      c²：左が A・右が B、a²：左が B・右が C、b²：左が C・右が A。同じ頂点の側どうしが隣り合う */
  const slot = r => ({ c: 0, a: r.c + GAP, b: r.c + r.a + 2 * GAP });
  /** 赤い長方形（面積 bc|cos A|）。鈍角のときは正方形の外につけ足す部分 */
  const red = (r, k) => { const X = slot(r), w = Math.abs(k === 'c' ? r.AH : r.AK), L = r[k]; return k === 'c' ? { x: r.AH < 0 ? -w : 0, w, h: L } : { x: r.AK < 0 ? X.b + L : X.b + L - w, w, h: L }; };
  /** 頂点 B（k='c'）・C（k='b'）の側の長方形を、面積を変えずに a² の中へ移す。u=0：もとの場所、u=1：a² の中。
      はじめは 縦 c × 横 a cos B、終わりは 縦 a × 横 c cos B。part：そのうち赤い部分（鈍角のときにつけ足した分）の割合 */
  const piece = (r, k, u) => {
    const X = slot(r), c = k === 'c', w0 = c ? r.BH : r.CK, w1 = c ? r.BD : r.DC, area = w0 * r[k], w = w0 ** (1 - u) * w1 ** u, x0 = c ? r.AH : X.b, x1 = c ? X.a : X.a + r.BD;
    return { x: x0 + (x1 - x0) * u, w, h: area / w, area, part: Math.max(0, -(c ? r.AH : r.AK)) / w0 };
  };
  /** ∠A だけを動かしたとき、上の図の3つの正方形が収まる枠 */
  let memo; const frame = () => memo ??= (() => { const x = [], y = []; for (let t = 55; t <= 125; t += 5) for (const k of 'abc') square(tri(t), k).forEach(p => { x.push(p[0]); y.push(p[1]); }); return { x: [Math.min(...x), Math.max(...x)], y: [Math.min(...y), Math.max(...y)] }; })();
  /** 上の図で A を直線 AD 上に動かしたときの ∠A（度） */
  const angleOf = (h, b = B0, c = C0) => { const k = v => Math.acos(Math.min(1, Math.max(0, v))) / RAD; return k(h / b) + k(h / c); };
  /** 下の図で見せる範囲（段階ごと） */
  const view = (r, i) => {
    const X = slot(r), lo = Math.min(0, r.AH), hi = Math.max(X.b + r.b, X.b + r.b - r.AK), one = (x0, x1, L, h) => ({ x: [x0 - 1.7, x1 + 1.7], y: [-L - 1, h + .9] });
    if (i === 0 || i === 7) return { x: [lo - .5, hi + .5], y: [-Math.max(r.a, r.c) - 1.3, .5] };
    if (i === 3) return one(X.b, hi, r.b, r.hb); if (i === 5) return { x: [lo - .5, X.a + r.a + 1], y: [-Math.max(r.a, r.c) - 1.2, Math.max(r.h, r.hc) + .8] };
    if (i === 6) return { x: [X.a - .6, hi + .5], y: [-Math.max(r.a, r.b) - 1.2, Math.max(r.h, r.hb) + .8] }; return one(lo, r.c, r.c, r.hc);
  };
  return { tri, pos, square, slot, red, piece, frame, angleOf, cosd, view, b: B0, c: C0 };
})();
