/* 二次不等式とグラフ：計算だけ。表示は view.js。関数は f(x)=a x^2-2a x+c（a=1 または -1、軸はいつも x=1） */
MA.math['m1-quadratic-ineq'] = (() => {
  /** 正の整数 N について √N = k√n（n は平方因子なし） */
  const root = N => { let k = 1, n = N; for (let i = Math.floor(Math.sqrt(N)); i > 1; i--) if (n % (i * i) === 0) { k *= i; n /= i * i; } return { k, n }; };
  /** 解の型。row: 0 D>0 / 1 D=0 / 2 D<0、outer: 十分大きい x で不等式が成り立つか、strict: 等号なしか */
  const kindOf = (row, outer, strict) => row === 0 ? (outer ? 'two' : 'between') : row === 2 ? (outer ? 'all' : 'none') : outer ? (strict ? 'except' : 'all') : strict ? 'none' : 'point';
  const parts = op => ({ want: op[0] === 'g' ? 1 : -1, strict: op[1] === 't' });
  /** op: 'gt' >0, 'ge' ≧0, 'lt' <0, 'le' ≦0。sol は [左端, 右端, 左端を含むか, 右端を含むか] の列 */
  const solve = (a, c, op) => {
    const D = Math.round(4 - 4 * a * c), row = D > 0 ? 0 : D === 0 ? 1 : 2, { want, strict } = parts(op), outer = a * want > 0, kind = kindOf(row, outer, strict), e = !strict, I = Infinity;
    const h = row === 0 ? Math.sqrt(D) / 2 : 0, x = row === 0 ? [1 - h, 1 + h] : row === 1 ? [1] : [];
    const sol = { two: () => [[-I, x[0], false, e], [x[1], I, e, false]], between: () => [[x[0], x[1], e, e]], except: () => [[-I, 1, false, false], [1, I, false, false]], all: () => [[-I, I, false, false]], point: () => [[1, 1, true, true]], none: () => [] }[kind]();
    return { a, c, op, D, row, want, strict, outer, kind, x, sol, rt: row === 0 ? root(D) : null, f: t => a * t * t - 2 * a * t + c, top: c - a };
  };
  return { solve, kindOf, parts, root };
})();
