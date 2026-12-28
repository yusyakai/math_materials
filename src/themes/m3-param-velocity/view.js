(() => {
  const { C,prog,num }=MA, M=MA.math['m3-param-velocity'];
  function steps(s) {
    return [
      '橙色の点が $\\mathrm{P}$。青い部分が時刻 $-1$ から今までに通った道すじ。',
      '座標を時刻で微分する。横の速度は $x^{\\prime}=3(1-t^2)$、縦の速度は $y^{\\prime}=6t$。図では両方とも長さを3分の1にして示す。',
      '矢印は速度の3分の1。三平方の定理より、速さは $\\sqrt{(x^{\\prime})^2+(y^{\\prime})^2}=3\\sqrt{(1-t^2)^2+4t^2}$。',
      '根号の中は $(1+t^2)^2$。$1+t^2>0$ なので、速さは $3(1+t^2)$。',
      s.t===-1 ? '今は始点にいるので道のりは $0$。時刻を進めると、始点と今の点を結ぶ線分と道すじを比べられる。'
        : '始点と今の点を直線で結ぶ。時刻を4等分して途中の点も結ぶと、折れ線は曲線に近づく。',
      'さらに細かく区切る。短い時間 $\\Delta u$ に進む長さは、ほぼ速さと $\\Delta u$ の積。和の極限は $\\displaystyle\\int_{-1}^t 3(1+u^2)\\,du$。',
      '時刻 $-1$ からの道のりは $[3u+u^3]_{-1}^t=3t+t^3+4$。青い曲線に沿った長さになる。'
    ];
  }
  function draw(g,s) {
    const {t,st}=s, A=M.point(-1), P=M.point(t), [x,y]=P;
    const [vx,vy]=M.velocity(t), B=[x+vx/3,y], V=[B[0],y+vy/3];
    g.axes({xticks:false,yticks:false,origin:false});
    g.param(M.point,{from:-1,to:1,color:C.gray,dash:true,w:2.6});
    if (t>-1) g.param(M.point,{from:-1,to:t,color:C.main,w:5});
    if (st>0 && st<=3) {
      const a=prog(st,1,0,.5), b=prog(st,1,.5,1), v=prog(st,2);
      const dashed={w:3,dash:true,color:C.sub};
      g.seg(P,[x+a*vx/3,y],dashed);
      if (b>0) g.seg(B,[B[0],y+b*vy/3],{...dashed,color:C.min});
      if (v>0) g.arrow(P,[x+vx*v/3,y+vy*v/3],{w:4.5,color:C.max});
      const clear=vx!==0 && vy!==0 && Math.min(Math.abs(g.X(x)-g.X(B[0])),Math.abs(g.Y(y)-g.Y(V[1])))>22;
      if (v===1 && clear) g.angle(B,P,V,{right:true,r:15,color:C.gray});
      if (b===1 && clear) {
        g.text((x+B[0])/2,y,'横',{fixed:true,dy:Math.sign(vy)*g.fs*.85,size:.8,color:C.sub,bold:true});
        g.text(B[0],y+vy/6,'縦',{fixed:true,anchor:'l',dx:8,size:.8,color:C.min,bold:true});
      }
    }
    if (st>3 && st<6 && t>-1) {
      const n=2**Math.floor(2*prog(st,4,.15,1)+4*prog(st,5));
      const {points}=M.chords(t,n);
      g.poly(points,{close:false,color:C.min,w:3});
      if (n<=16 && t+1>=n*.045)
        for (const q of points.slice(1,-1)) g.pt(...q,{color:C.min,r:4});
    }
    g.pt(...A,{color:C.ink,open:true,label:'始点',keep:true,dir:'n'});
    g.pt(...P,{color:C.max,r:8});
  }
  MA.define({
    id:'m3-param-velocity',subject:'3',unit:'積分法の応用',title:'平面上の点の速度と道のり',
    lead:'速度の向きと速さを読み、時刻で等分した折れ線の長さから道のりの積分へ進む。',
    problem:'点 $\\mathrm{P}(3t-t^3,3t^2)\\ ({-1\\leqq t\\leqq1})$ の時刻 $t$ での速度と速さ、時刻 $-1$ から $t$ までの道のりを求めよ。',
    vary:'$t$（点 $\\mathrm{P}$ の時刻）を $-1$ から $1$ まで',
    params:[
      {key:'t',label:'$t$',min:-1,max:1,step:.1,init:.6,marks:[-1,0,1]},
      {key:'st',type:'step',init:0,ms:i=>i===4?3200:1400,steps}
    ],
    plots:[{ratio:.82,view:({st})=>({
      x:[-2.55,2.85],y:[-.6,3.9+1.45*(prog(st,1)-prog(st,4))],equal:true
    }),draw}],
    thumb:{st:2},
    readout(s) {
      const rows=[], [dx,dy]=M.velocity(s.t);
      if (s.st>=1) rows.push(['速度',`$(${num(dx)},${num(dy)})$`,C.max]);
      if (s.st>=3) rows.push(['速さ',`$${num(M.speed(s.t))}$`,C.sub]);
      if (s.st>=6) rows.push(['道のり',`$${num(M.distance(s.t),3)}$`,C.main]);
      return rows;
    },
    table(s) {
      if (s.st<4) return;
      return {title:'時刻を等分して比べる（小数第4位まで）',head:['分割数','折れ線の長さ'],rows:[1,4,16,64].map(n=>
        [`$${n}$`,{calc:'chord'+n,label:'概算値',value:`$${num(M.chords(s.t,n).length,4)}$`}])};
    },
    points:[
      '速度は $(x^{\\prime}(t),y^{\\prime}(t))$。速さ $v(t)$ は速度の大きさ。',
      '$v(t)=\\sqrt{(x^{\\prime}(t))^2+(y^{\\prime}(t))^2}$。',
      '$a\\leqq b$ のとき、時刻 $a$ から $b$ までの道のりは $\\displaystyle\\int_a^b v(t)\\,dt$。'
    ],
    exercises:[
      {level:'基本',q:'$x=2t^2,y=3t+2$ のとき、時刻 $1$ での速度と速さを求めよ。',hint:'各座標を微分する。',
        a:'速度は $(4t,3)$ より $(4,3)$、速さは $\\sqrt{4^2+3^2}=5$。'},
      {level:'基本',q:'点 $(2\\cos t,2\\sin t)$ が時刻 $0$ から $\\dfrac{\\pi}{2}$ までに進む道のりを求めよ。',hint:'速さの2乗を計算する。',
        a:'$(-2\\sin t)^2+(2\\cos t)^2=4$ なので速さは $2$。道のりは $2\\times\\dfrac{\\pi}{2}=\\pi$。'},
      {level:'標準',q:'点 $(t^2-4t,0)$ が時刻 $0$ から $3$ までに進む道のりを求めよ。',hint:'$2t-4$ が符号を変える時刻で区切る。',
        a:'速さは $|2t-4|$。$x$ 座標が $0,-4,-3$ と変わるので、道のりは $4+1=5$。'},
      {level:'発展',q:'点 $\\left(t^2,\\dfrac23t^3\\right)$ が時刻 $0$ から $1$ までに進む道のりを求めよ。',
        hint:'速さの式で $1+t^2$ を置き換える。',
        a:'速さは $2t\\sqrt{1+t^2}$。$u=1+t^2$ とおくと、道のりは $\\displaystyle\\int_1^2\\sqrt u\\,du=\\dfrac23(2\\sqrt2-1)$。'}
    ]
  });
})();
