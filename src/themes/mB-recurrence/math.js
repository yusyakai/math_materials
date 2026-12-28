/* 漸化式 a_{n+1}=p a_n+q：計算だけ。表示は view.js */
MA.math['mB-recurrence'] = (() => {
  const EPS = 1e-9, R = v => MA.round(v, 9);
  /** p の値による分類。0:p>1 1:p=1 2:0<p<1 3:p=0 4:-1<p<0 5:p=-1 6:p<-1 */
  const kind = p => p > 1 + EPS ? 0 : p > 1 - EPS ? 1 : p > EPS ? 2 : p > -EPS ? 3 : p > -1 + EPS ? 4 : p > -1 - EPS ? 5 : 6;
  /** α=pα+q の解。p=1 のときは交点なし（q=0 なら2直線が重なる）で null */
  const alpha = (p, q) => kind(p) === 1 ? null : q / (1 - p);
  /** 漸化式を1項ずつ使って a_1〜a_N */
  const terms = (p, q, a1, N) => { const r = [a1]; while (r.length < N) r.push(p * r[r.length - 1] + q); return r; };
  /** 一般項（n の式に代入） */
  const term = (p, q, a1, n) => { const k = kind(p); if (n === 1) return a1; if (k === 1) return a1 + (n - 1) * q; if (k === 3) return q; const al = alpha(p, q); return al + (a1 - al) * p ** (n - 1); };
  /** ずっと同じ値になるか */
  const still = (p, q, a1) => Math.abs(p * a1 + q - a1) < EPS;
  /** 折れ線の頂点：横軸 → 直線 y=px+q → 直線 y=x → … → (a_N, a_N) */
  const web = (p, q, a1, N) => { const a = terms(p, q, a1, N), r = [[a1, 0]]; for (let i = 1; i < N; i++) r.push([a[i - 1], a[i]], [a[i], a[i]]); return r; };
  /** α との差 a_k−α を1項ずつ求めた値から出す。p=1 のときは null */
  const gaps = (p, q, a1, N) => { const al = alpha(p, q); return al === null ? null : terms(p, q, a1, N).map(v => Math.abs(v - al) < EPS ? 0 : v - al); };
  /** 刻み 0.5 の p のうち、同じ場合（p と 1, 0, -1 の大小）に入る値 */
  const half = p => [Math.max(1.5, Math.round(p * 2) / 2), 1, .5, 0, -.5, -1, -1.5][kind(p)];
  return { kind, alpha, terms, term, still, web, gaps, half, R };
})();
