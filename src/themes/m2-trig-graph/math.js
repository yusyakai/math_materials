/* 単位円と三角関数のグラフ：計算だけ。角は n×(π/12) の整数 n で持つ（π/6, π/4, π/3 に正確に乗る） */
MA.math['m2-trig-graph'] = (() => {
  const U = Math.PI / 12, mod = (a, m) => ((a % m) + m) % m;
  const r2 = Math.SQRT2, r3 = Math.sqrt(3), r6 = Math.sqrt(6);
  /** 0〜π/2 の正確な値（TeX と、根号から計算した数）。添字は π/12 の何倍か */
  const SIN = [['0', 0], ['\\frac{\\sqrt{6}-\\sqrt{2}}{4}', (r6 - r2) / 4], ['\\frac{1}{2}', .5], ['\\frac{1}{\\sqrt{2}}', 1 / r2], ['\\frac{\\sqrt{3}}{2}', r3 / 2], ['\\frac{\\sqrt{6}+\\sqrt{2}}{4}', (r6 + r2) / 4], ['1', 1]];
  const TAN = [['0', 0], ['2-\\sqrt{3}', 2 - r3, '\\sqrt{3}-2'], ['\\frac{1}{\\sqrt{3}}', 1 / r3], ['1', 1], ['\\sqrt{3}', r3], ['2+\\sqrt{3}', 2 + r3, '-2-\\sqrt{3}']];
  const out = (e, neg) => ({ tex: neg && e[1] ? e[2] || '-' + e[0] : e[0], v: neg && e[1] ? -e[1] : e[1], plain: e[0].indexOf('\\sqrt{6}') < 0 });
  const sin = n => { const m = mod(n, 24), h = m % 12; return out(SIN[h > 6 ? 12 - h : h], m > 12); };
  const cos = n => sin(n + 6);
  /** 値がないとき（θ=π/2+mπ）は null */
  const tan = n => { const m = mod(n, 12); return m === 6 ? null : m < 6 ? out(TAN[m], false) : out(TAN[12 - m], true); };
  const value = (fn, n) => ({ sin, cos, tan })[fn](n);
  const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
  /** 円の上の点の向き（ラジアン）に合う n のうち、いまの n に最も近いもの */
  const unwrap = (ang, now, lo, hi) => { const b = Math.round(ang / U); let n = b + 24 * Math.round((now - b) / 24); while (n < lo) n += 24; while (n > hi) n -= 24; return n < lo ? lo : n; };
  /** y = a f(bθ − c)。c は π/12 の整数倍 cn。周期・平行移動は π/12 を単位にした数で返す */
  const wave = (fn, a, b, cn) => ({ f: x => a * F[fn](b * x - cn * U), g: x => a * F[fn](b * x), amp: fn === 'tan' ? null : a, period: (fn === 'tan' ? 12 : 24) / b, shift: cn / b });
  return { U, sin, cos, tan, value, F, unwrap, wave };
})();
