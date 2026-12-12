// 회전 원반의 앞쪽은 직접 투영하고 뒤쪽은 그림자 위아래의 두 광로로 분리합니다.
function eclipse({ctx,t,e,p,dot,line,glow,rand,rgb,mini,mode='idle',motion=1,phase:s=t}) {
  const {sin,cos,PI,sqrt,hypot,atan2,exp}=Math, tau=2*PI;
  const m=mini?0:({idle:0,listening:3,thinking:6,speaking:9,writing:12}[mode]+motion-1);
  const q=(s*.45+.17)%1, beat=.5+.5*sin(s*6),breath=.5+.5*sin(s*1.4);
  const tilt=m===2?.12+.63*breath:m===6?1.12+.37*sin(s*2):m===13?1.3:.165+.039*sin(.46*t)+.026*e;
  const roll=m===1?.8*sin(.7*s):m===8?s*1.7:m===12?0:-.23+.07*sin(.31*t);
  const ca=cos(roll),sa=sin(roll),ct=cos(tilt),st=sin(tilt);
  const project=(x,y,z)=>{
    const h=y*st+z*ct;
    return p(ca*x-sa*h,sa*x+ca*h,y*ct-z*st);
  };
  const u=project(1,0,0), v=project(0,1,0);
  const phase=atan2(-u[2],v[2]), axis=project(cos(phase),sin(phase),0);
  const nx=-axis[1], ny=axis[0];
  const side=project(-sin(phase),cos(phase),0);
  const slope=side[0]*nx+side[1]*ny;
  const radius=m===4?22+22*q:m===10?24+19*beat:38+1.1*sin(1.7*t)+e*1.4;
  const bend=hypot(u[2],v[2]);
  function ray(a,r,h,second=false) {
    const q=project(r*cos(a+phase),r*sin(a+phase),h);
    if(q[2]<0 || second){
      const x=q[0]*axis[0]+q[1]*axis[1],y=q[0]*nx+q[1]*ny;
      const lens=radius*(.93+.0035*r)*bend*exp(-x*x/7500);
      const sign=-slope/sqrt(slope*slope+.00012);
      const target=second ? -sign*sqrt((.92*lens)**2+y*y*.14) : sign*sqrt(lens*lens+y*y);
      const blend=Math.max(0,-sin(a))**1.44;
      q[0]+=nx*(target-y)*blend;
      q[1]+=ny*(target-y)*blend;
    }
    return q;
  }
  glow([0,0],116,.44,-.35);
  for(let i=0;i<(mini?145:500);i++){
    const a=rand()*tau+t*.045,r=m===3?106-62*((s*.73+rand())%1):50+rand()*65,z=rand()*2-1;
    const d=sqrt(1-z*z)*r;
    const q=p(d*cos(a),d*sin(a),z*r);
    dot(q,.18+rand()**6*.57,.18+.44*sin(i+2*t)**2,rand()*.81);
  }
  ctx.save();
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle='#010205';ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.fill();
  ctx.restore();
  for(const [dr,width,opacity,tint] of [[6,14,.048,-.23],[3,5,.1,0],[.4,2,.32,.1],[0,.72,.92,.66],[-1,.19,.48,.4]]){
    ctx.beginPath();ctx.arc(0,0,radius+dr,0,tau);
    ctx.strokeStyle=rgb(tint);ctx.lineWidth=width;ctx.globalAlpha=opacity;ctx.stroke();
  }
  ctx.globalAlpha=1;
  ctx.save();
  ctx.rotate(atan2(axis[1],axis[0]));
  ctx.scale(1,.11+.46*Math.abs(slope));
  const anchor=54*slope;
  glow([0,anchor/(.11+.46*Math.abs(slope))],94,.32,-.18);
  ctx.restore();
  const layers=mini?20:42, steps=mini?48:96;
  for(let j=0;j<layers;j++){
    const f=j/layers, spin=t*(.51+1.53*(1-f)**2);
    let r=43+63*f;
    if(m===4)r=radius+5+(55-30*q)*f;
    if(m===7)r=44+29*f+(j%2?26:0);
    if(m===9)r=42+60*((f+s*.68)%1);
    if(m===10)r=radius+4+(92-radius)*f;
    if(m===13&&f>q)continue;
    const height=(rand()-.5)*(3.2+f*6);
    const h0=rand()*tau;
    const light=(1-f)**1.47;
    const profile=(a)=>height+(.65+e)*sin(3*a+spin+h0)+.42*sin(a*7-spin)
      +(m===7?(j%2?1:-1)*r*.27*cos(a+s):m===11?(7+8*e)*sin(5*a-s*7):0);
    for(let k=0;k<3;k++){
      const second=k===2;
      if(second && (j%2 || f>.82)) continue;
      const path=[];
      for(let i=0;i<=steps;i++){
        const a=(k===0?1:-1)*PI*i/steps;
        path.push(ray(a,r+.75*sin(5*a+spin+h0),profile(a),second));
      }
      const strength=light*(second ? .18*bend : .28)*(mini?1.38:1);
      line(path,second?.32:.45,strength,.28-.51*f);
      if(j%4===0)line(path,5.4,strength*.44,-.22);
    }
    for(let k=0;k<6;k++){
      const a=rand()*tau+spin,span=.05+rand()*.51, trail=[];
      for(let i=0;i<=9;i++){
        const b=a+i*span/9;
        trail.push(ray(b,r,profile(b)));
      }
      const gain=(.18+.78*rand())*(.16+.84*light);
      line(trail,.22+rand()*.54,gain,.62-f);
      dot(trail[9],.28+.42*rand(),gain,.76);
    }
  }
  for(let i=0;i<(mini?475:1750);i++){
    const f=rand(),r=43+61*f,a=rand()*tau+t*(.53+1.48*(1-f)**2);
    const q=ray(a,r,(rand()-.5)*(7+f*9));
    const hot=rand()**5;
    dot(q,.11+hot*.6,.15+rand()*.61,.09+hot*.8);
    if(hot>.94)glow(q,3+rand()*4,.27,.16);
  }
  if(m===3||m===5||m===6||m===9||m===13){
    for(let arm=0;arm<(m===13?1:m===5?2:5);arm++){
      const path=[];
      for(let j=0;j<=54;j++){
        const f=j/54;
        const angle=arm*tau/(m===5?2:5)+(m===5?.2*f:m===13?5*tau*f*q:s*1.7+f*3);
        const r=m===13?42+60*f*q:m===9?42+62*f:103-58*f;
        path.push(ray(angle,r,m===3?sin(angle)*22*(1-f):m===5?22*(1-f):0));
      }
      line(path,m===13?1.8:1.1,.74,.5);
      const spot=path[m===13?54:Math.floor(q*54)];dot(spot,2.2,1,.9);glow(spot,16,.81,.5);
    }
  }
  if(m===8||m===10||m===14){
    for(let i=0;i<48;i++){
      const a=i*tau/48+(m===8?-s*2:0), tip=m===14?i<q*48:1;
      const r=m===10?radius+60*q:radius+4;
      const at=d=>[d*cos(a),d*sin(a)];
      if(tip)line([at(r),at(r+(m===8?10:m===14?3+4*(i%2):5))],1.3,m===10?1-q:.92,.6);
    }
  }
  if(m===12){
    const path=Array.from({length:70},(_,i)=>ray(PI*(1-i*q/69),82,3*sin(i*.5)));
    line(path,1.8,.85,.63);glow(path.at(-1),16,.92,.66);dot(path.at(-1),2.4,1,1);
  }
}

// 자기 쌍극자의 곡선을 따라 플라스마가 이동하고 두 극에서 가는 제트가 뻗습니다.
function pulsar({t,e,p,dot,line,glow,rand,core,mini,mode='idle',motion=1,phase:h=t}) {
  const {sin,cos,PI,sqrt}=Math, tau=2*PI;
  const m=mini?0:({idle:0,listening:3,thinking:6,speaking:9,writing:12}[mode]+motion-1);
  const sweep=(h*.48+.17)%1, beat=.5+.5*sin(6*h), breath=.5+.5*sin(h*1.4);
  const tilt=m===1?.9*sin(h*.7):m===6?h*1.45+.78:m===12?PI/2:.32+.14*sin(t*.75);
  const depth=m===7?1.15+.32*sin(h*2):.29*cos(.73*t);
  const ca=cos(tilt),sa=sin(tilt),ct=cos(depth),st=sin(depth);
  const axis=(x,y,z)=>{
    const h=y*ct-z*st;
    return p(x*ca-h*sa,x*sa+h*ca,z*ct+y*st);
  };
  const period=sin(4.3*t)**6;
  glow([0,0],105,.28,-.34);
  for(let i=0;i<(mini?200:490);i++){
    const r=28+rand()*70, v=rand()*2-1, d=r*sqrt(1-v*v), a=rand()*tau+t*.12;
    const q=axis(d*cos(a),r*v,d*sin(a));
    dot(q,.1+.55*rand()**3,.17+.49*rand(),.3);
  }
  const groups=mini?20:34, samples=mini?44:70;
  for(let i=0;i<groups;i++){
    const a=t*.34+i*2.39996323, d=rand();
    let r=46+43*d;
    if(m===2)r*=.65+.37*breath;
    if(m===4)r*=1-.46*sweep;
    if(m===10)r*=.51+.54*beat+.05*e;
    if(m===13)r=38+49*d*sweep;
    const field=(f,offset)=>{
      const theta=.36+(PI-.72)*f, s=sin(theta), c=cos(theta);
      const w=a+.22*c+.035*sin(f*9+2*t+i)+offset+(m===8?c*3*sin(1.7*h):0);
      const radius=(r+2.2*sin(t*1.8+i))*s*s;
      return axis(radius*s*cos(w),1.55*radius*c,radius*s*sin(w));
    };
    const flash=(.5+.5*sin(i+3*t))**5;
    const front=.5+.5*sin(a);
    const alpha=.11+.33*front+.2*flash;
    const curve=[];
    for(let j=0;j<=samples;j++){
      const f=j/samples;
      const q=field(f,0);
      curve.push(q);
      if(j%3===0)dot(q,.32+.17*flash,alpha+.1,.3);
      if(!mini && j%2===0)dot(field(f,(rand()-.5)*.16),.28,alpha*.68,.36);
    }
    line(curve,.36,alpha,.13);
    if(m===4||m===8||m===13){
      const end=Math.floor(samples*(m===13?sweep:1-sweep));
      if(i%4===0)line(curve.slice(0,end+1),1.5,.92,.63);
      dot(curve[end],1.4,.83,.74);glow(curve[end],7,.54);
    }
    if(i%3===0)line(curve,2,.043+.07*flash,-.3);
    const u=(t*(.31+.34*d)+i*.367)%1;
    const hot=field(i%2===0?u:1-u,0);
    dot(hot,.74+flash*.57,.91,.78);
    glow(hot,5.7,.42+.2*flash,.12);
  }
  const plume=mini?7:13;
  for(const sign of [-1,1]){
    const extent=m===3?1-.59*sweep:m===5?.45+.5*(.5+.5*sign*sin(h*4))
      :m===9?.43+.52*beat:m===12?(sign===1?sweep:1-sweep):m===14?.36+.64*sweep:1;
    const jet=(x,y,z)=>axis(x+(m===11?sin(14*y/100-h*7)*y*.19*(.5+e):0),y*extent,z);
    for(let k=0;k<14;k++){
      const f=k/14, a=sign*(15+f*91);
      const streak=[jet(0,a,0),jet(0,a+sign*6.5,0)];
      line(streak,1.05,(1-f)*.8,.55);
      line(streak,4,(1-f)*.31,.16);
      glow(streak[0],13+6*f,.22*(1-f)+.06*period,.06);
    }
    for(let j=0;j<plume;j++){
      const angle=j*tau/plume+t*2.17;
      const trail=[];
      for(let i=0;i<=40;i++){
        const f=i/40, a=angle+9*f, w=(2+7*f*f)*(j%3===0?.38:1);
        const radius=w*(1+.3*sin(19*f-5*t)+.4*e);
        const q=jet(radius*cos(a),sign*(10+f*93),radius*sin(a));
        trail.push(q);
        if(i%10===0 && i>0){
          line(trail,.45,(.3+.26*period+.18*e)*(1.18-f),.35);
          trail.splice(0,trail.length-1);
        }
      }
    }
    for(let j=0;j<(mini?145:390);j++){
      const f=(rand()+t*.64)%1, a=rand()*tau+f*11+t;
      const w=rand()**2*(5+10*f*f)*(1+e*.48);
      const q=jet(w*cos(a),sign*(9+(m===3||m===5?1-f:f)*100),w*sin(a));
      dot(q,.14+.51*rand(),(.95-.68*f)*(.54+.52*rand()),.26+.68*rand());
    }
    const tip=axis(0,sign*18,0);
    glow(tip,21,.67+.28*period,.5);
    glow(tip,7,.84,.8);
    if([3,5,7,9,12,14].includes(m)){
      for(let i=0;i<(m===12?18:7);i++){
        const f=m===14||m===12?i/(m===12?18:7):(i/7+h*.56)%1;
        if(m===14&&f>sweep)continue;
        const v=sign*(14+86*(m===3||m===5?1-f:f));
        const r=m===12?3+6*sin(i*4)**2:m===7?18+45*f:m===14?14+6*(i%2):8+16*f;
        const ring=Array.from({length:32},(_,k)=>axis(r*cos(k*tau/32),v,r*sin(k*tau/32)));
        if(m===12&&sign*(f-.1)>2*sweep-1)continue;
        line(ring,1.14,.86,.38,true);glow(axis(0,v,0),6,.75,.2);
      }
    }
  }
  core(18+period*1.2+e*2);
}
