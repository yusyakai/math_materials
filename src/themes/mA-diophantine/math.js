MA.math['mA-diophantine'] = (() => {
  // 最初の5列で整数の高さに当たる列を探す。負の高さも捨てずに記録。
  function solve(n) {
    let x = 0;
    while (x < 5 && (n - 3*x) % 5 !== 0) x++;
    const y = (n - 3*x) / 5;
    const points = [];
    for (let k = 0; 3*k <= y; k++) points.push([x + 5*k, y - 3*k]);
    return { x, y, points };
  }
  const height = (n, x) => (n - 3*x) / 5;
  return { solve, height };
})();
