MA.math['m2-am-gm'] = (() => {
  // 直径 a+b の半円。左端が原点、直径が横軸。
  function section(a, b) {
    const radius = (a+b)/2, offset = a-radius;
    const height = Math.sqrt(Math.max(0, radius*radius - offset*offset));
    return { radius, height, offset, equal:a===b, angle:Math.atan2(height, offset) };
  }
  function endpoint(r, angle, u) {
    return [r*(1+Math.cos(u*angle)), r*Math.sin(u*angle)];
  }
  return { section, endpoint };
})();
