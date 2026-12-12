// 바깥 신경망에서 생성된 신호가 다섯 겹의 구면을 통과한다.
function shells(g) {
  const {t,e,p,rand,dot,line,glow,core,mini,mode,motion:m,phase:f} = g;
  const {sin,cos,PI,sqrt,pow} = Math;
  const tau=2*PI, layers=[];
  const listen=mode==='listening', speak=mode==='speaking', write=mode==='writing';
  const pulse = 5*((.48*t)%1);
  const cycle=(x)=>pow(.5+.5*cos(x*tau/5),10);
  const step=f*(listen?2.7:speak?-3.85:1.16);
  const ink=f*1.34;
  for(let s=0;s<5;s++){
    const base=96-17*s, odd=s%2?1:-1;
    let radius=base+e*1.8*cos(s+4*t), spin=odd*(.13+.025*s)*t+s*1.8,
        angle=.43+.26*sin(.36*t+1.7*s), bright=cycle(pulse-s), dx=0, dy=0;
    switch(mode){
      case 'idle':
        if(m===1) radius+=4.5*sin(f*1.3-s*.67);
        if(m===2) {spin+=odd*f*.4;angle+=.52*sin(s+f*.65);dx=(s-2)*3*sin(f)}
        if(m===3) {dy=(s-2)*4*cos(f);bright=cycle(f*1.2+s)}
        break;
      case 'listening':
        bright=cycle(step-s);
        if(m===1) radius-=bright*(8+6*e);
        if(m===2) {dx=(s-2)*(5+4*sin(f*1.6));angle*=.13;radius-=3*e}
        if(m===3) {dy=odd*(5+5*e)*cos(f*2.2);radius+=odd*4;angle+=f*.55}
        break;
      case 'thinking':
        if(m===1) {angle+=odd*f*1.12;spin=odd*f;bright=cycle(2*s-step)}
        if(m===2) {dx=9*sin(f*1.7+s*1.26);dy=9*cos(f*1.7+s*1.26)}
        if(m===3) {bright=cycle(2*step-2*s);radius-=12*bright;spin=0}
        break;
      case 'speaking':
        bright=cycle(step-s);
        if(m===1) radius+=bright*(6+10*e);
        if(m===2) {radius+=e*10*odd;dy=(2-s)*4*e;bright=odd*sin(6*f)*.5+.5}
        if(m===3) {dx=(s-2)*6*sin(5*f)*(.5+e);radius+=3*e}
        break;
      case 'writing':
        bright=m===1?(Math.floor(ink)%5===s?1:.08):cycle(s-ink);
        angle=m===2?0:.42+.21*odd;spin=m===3?odd*f*.38:0;
        radius+=4*bright;
        break;
    }
    const point = (a,h,dr=0) => {
      const r=radius+dr, b=sqrt(Math.max(0,1-h*h)), x=cos(a+spin)*b, z=sin(a+spin)*b;
      return p(dx+r*x,dy+r*(h*cos(angle)-z*sin(angle)),r*(z*cos(angle)+h*sin(angle)));
    };
    layers.push(point);
    const count = Math.floor((mini?4.6:9.8)*base);
    const mesh = [];
    for(let i=0;i<count;i++){
      const h=1-2*(i+.5)/count;
      const a=point(i*2.399963,h);
      mesh.push(a);
      const side=.45+.55*(1-Math.abs(a[2])/radius);
      dot(a,.24+rand()*.46,side*(.45+.23*bright),.22);
      if(i%11===0) {
        dot(a,.82,side*.81,.57);
        glow(a,5,side*.21);
      }
      if(i>=34){
        line([mesh[i-21],a,mesh[i-34]],.27,side*(.2+.15*bright),-.16);
      }
    }
    const center=p(dx,dy);
    const edge=radius*540/Math.sqrt((540-center[2])**2-radius**2);
    for(let j=0;j<6;j++){
      const path=[];
      for(let i=0;i<140;i++){
        const a=tau*i/140, r=edge-.25*j*j;
        path.push([center[0]+r*cos(a),center[1]+r*sin(a)]);
      }
      const hit=(listen||speak)?bright:0;
      line(path,j===0 ? .53+hit*1.62 : 1+.32*j,(.29+.26*bright+hit*.52)/(1+j*1.9),j===0 ? .15+.61*hit : -.33,true);
    }
    if(write) {
      const hand=(ink+(m===1?0:s*.17))%1;
      const length=m===1 && bright<1?.04:hand;
      const trail=[];
      for(let i=0;i<=90;i++) {
        const u=i/90*length, a=u*tau-PI/2;
        if(m===1) trail.push([edge*cos(a),edge*sin(a)]);
        if(m===2) trail.push(point(-PI/2+u*2.6*PI,u*1.86-.93,1));
        if(m===3) trail.push(point(-PI*.5+a*odd,.6*sin(4*a)));
      }
      line(trail,1.6,.55+.43*bright,.65);
      glow(trail.at(-1),11,.85);dot(trail.at(-1),2,1,1);
    }
    for(let i=0;i<13;i++){
      const a=rand()*tau,h=rand()*1.72-.86,w=(6+5*rand())/radius;
      const v=w*sqrt(1-h*h)*.6;
      const frame=[point(a,h),point(a+w,h),point(a+w,h+v),point(a,h+v)];
      line(frame,.37,.39+.19*bright,.16,true);
    }
    for(let j=-1;j<=1;j++){
      const lat=[];
      for(let i=0;i<100;i++) lat.push(point(tau*i/100,j*.56));
      const cross=mode==='thinking' && j===0;
      line(lat,cross?1.53:.35,cross?.88:.29+.11*bright,cross?.58:.1,true);
      if(cross) {
        const pivot=point(odd*f*2,0);
        glow(pivot,12,.83,.18);dot(pivot,1.9,1,1);
      }
    }
  }
  for(let k=0;k<27;k++){
    const a=k*2.399963, h=1-2*(k+.5)/27;
    const path=layers.map(fn=>fn(a,h));
    path.push([0,0,0]);
    if(listen || speak) {
      // 교차하는 구면 사이로 신호가 들어오거나 퍼져 나가도록 반지름 방향으로 정렬합니다.
      const start=path[0];
      for(let i=1;i<5;i++) path[i]=start.map(v=>v*(96-i*17)/96);
    }
    line(path,.3,.3,.06);
    const travel=listen||speak?(Math.abs(step)+k*(m===1?.03:.43))%5:(pulse+k*.809)%5;
    const flight=speak?5-travel:travel, j=Math.min(4,Math.floor(flight));
    const q=path[j].map((v,i)=>v+(path[j+1][i]-v)*(flight-j));
    if(listen||speak){
      const tail=path[0].map(v=>v*(speak?Math.max(0,.86-flight*.2):Math.min(1.18,1.15-flight*.2)));
      line([tail,q],1.4,.85,.55);
    }
    dot(q,listen||speak?1.25+e:.9,.91,.84);
    glow(q,6,.29);
    if(k%3===0) glow(path[0],7,.25);
  }
  core(10.5+e*(speak?10:4));
}

// 각 원판의 신호가 수직 경로를 따라 다음 층으로 내려간다.
function strata(g) {
  const {t,e,p,rand,dot,line,glow,mini,mode,motion:m,phase:f} = g;
  const {sin,cos,PI,sqrt,pow} = Math;
  const tau=2*PI, layers=11, paths=[];
  const speak=mode==='speaking', listen=mode==='listening', think=mode==='thinking', write=mode==='writing';
  const tilt=write?.33:think&&m===3?.54+.19*sin(f*.98):.23+.12*sin(t*.37);
  const gap=18+.65*e, speed=listen?4.7:speak?-6.3:3, scan=f*speed;
  const pen=(f*(m===1?2.1:1.6))%layers;
  const project=(x,y,z)=>p(x,y*cos(tilt)-z*sin(tilt),z*cos(tilt)+y*sin(tilt));
  for(let j=0;j<layers;j++){
    const offset=j-5, odd=j%2?1:-1;
    let y=offset*gap, x=0,z=0, bank=0;
    let r=sqrt(94*94-(offset*18.46)**2)*(1+.025*sin(t*2.7-j*.68));
    let flash=pow(.5+.5*cos((j-scan)*tau/layers),14);
    let spin=t*(.15+.03*j)*odd+.92*j;
    if(listen){
      if(m===1) {y+=6*flash; r*=1-flash*(.14+.22*e)}
      if(m===2) {flash=pow(.5+.5*cos((Math.abs(offset)+scan)*.93),10);y-=offset*(1+flash*1.5);r*=1-.25*flash}
      if(m===3) {bank=.17*cos(f*1.7);x=offset*4*sin(1.8*f);r*=1-.16*e}
    }else if(think){
      if(m===1) {x=odd*17*cos(2.1*f);bank=odd*.09*sin(2.1*f);spin+=odd*.85*f}
      if(m===2) {x=18*cos(j*.85+f*2);z=18*sin(j*.85+f*2);r*=.9}
      if(m===3) {bank=.18*sin(f*2+offset*.5);flash=pow(.5+.5*cos(j*2.85+scan),6);r*=1-.24*flash}
    }else if(speak){
      if(m===1) {r*=1+(.06+.14*e)*flash;y-=4*flash}
      if(m===2) {r*=.85+.32*e*(.55+.45*sin(7*f+j*1.8));y+=odd*4*e;flash=pow(r/112,2)}
      if(m===3) {x=sin(6*f-j*.72)*(5+14*e);bank=.1*sin(f*5-j);r*=.96}
    }else if(write){
      flash=m===3?(j%3===Math.floor(pen)%3?1:0):(j===Math.floor(pen)?1:0);
      x=m===1?flash*5:m===3?odd*8:0;
      spin=m===1?0:odd*.3*f;
      r*=.9+flash*.12;
    }else{
      if(m===1)y*=1+.067*sin(f*1.5);
      if(m===2)bank=.13*cos(f+j*.38);
      if(m===3){r*=1-.14*flash;y+=5*flash}
    }
    const disc=(angle,u=1,dy=0)=>project(x+r*u*cos(angle+spin),y+dy+bank*r*u*cos(angle+spin),z+r*u*sin(angle+spin));
    const slice=[];
    for(let k=0;k<11;k++){
      const contour=[],rim=k===0;
      for(let i=0;i<94;i++){
        contour.push(disc(i*tau/94,rim?1:1-k*.085,rim?-1.5:0));
      }
      line(contour,rim ? .58 : .34,rim ? .53+.26*flash : .14+.12*flash,rim ? .13 : -.35,true);
    }
    for(let k=0;k<60;k++){
      const a=tau*k/60, top=disc(a,1,-1.5), bottom=disc(a,1,1.5);
      line([top,bottom],.39,.4+.21*flash,.04);
      slice.push(bottom);
      if(k%5===0) line([top,disc(a,.08)],.3,.37,-.02);
    }
    line(slice,.42,.26+.31*flash,-.23,true);
    if(mode!=='idle' && flash>.05){
      line(slice,1.8,.9*flash,.75,true);
      const anchor=disc(f*3,1);
      if(listen||speak) {
        for(let i=0;i<6;i++){
          const aside=disc(f*.84+i*tau/6,.95);
          line([aside,disc(0,0)],1,.77*flash,.31);
          dot(aside,1.75,flash,.86);
        }
      }
      glow(anchor,14,flash*.85);dot(anchor,2.3,flash,1);
    }
    for(let i=0;i<(mini?95:260);i++){
      const a=tau*rand(), u=sqrt(rand()), h=(rand()-.5)*4;
      const q=disc(a,u,h), k=.37+.46*rand();
      dot(q,.22+.41*rand(),k*(.76+.23*flash),.13);
      if(i%32===0) {
        glow(q,7,.09+.28*flash);
        dot(q,.86,.8,.54);
      }
    }
    if(write && flash){
      const trail=[];
      for(let k=0;k<=64;k++){
        const u=(pen%1)*k/64;
        if(m===1)trail.push(project(x+r*(u*1.94-.97),y-2,5*sin(19*u)));
        if(m===2)trail.push(disc(u*tau*2-PI/2,.04+.96*u,-2));
        if(m===3)trail.push(disc(odd*PI*u+PI,.98,-2));
      }
      line(trail,1.95,.86,.71);
      glow(trail.at(-1),13,.94,.12);dot(trail.at(-1),2.65,1,1);
    }
    const nodes=[];
    for(let i=0;i<18;i++){
      const q=disc(i*2.4-spin+.23*t,(i%3+2)*.238);
      if(j) {
        line([paths[j-1][i],q],.38,.53,.08);
        line([paths[j-1][(i+5)%18],q],.31,.39,.08);
      }
      dot(q,.74,.69,.46);
      nodes.push(q);
    }
    paths.push(nodes);
    const center=disc(0,0);
    glow(center,21,.12+.46*flash);
    dot(center,.74+flash,.94,.8);
  }
  for(let i=0;i<18;i++){
    const advance=(Math.abs(scan)+i*(listen||speak?.076:3.789))%10;
    const u=speak?10-advance:advance, j=Math.min(9,Math.floor(u));
    const q=paths[j][i].map((v,k)=>v+(paths[j+1][i][k]-v)*(u-j));
    dot(q,.83,.92,.7);
    glow(q,7,.31);
  }
  const output=paths[speak?0:10].reduce((a,b)=>a.map((v,i)=>v+b[i]/18),[0,0]);
  glow(output,44,.56+.21*e);
  glow(output,19,.88,.26);
  glow(output,9,.99,.69);
  dot(output,2.8,1,1);
}

// 구면에서 시작한 신호가 방사형 신경 기둥을 따라 코어로 들어간다.
function columns(g) {
  const {t,e,p,rand,dot,line,glow,core,mini,mode,motion:m,phase:f} = g;
  const {sin,cos,PI,sqrt,pow} = Math;
  const tau=2*PI, spin=.19*t, tilt=.42*sin(.32*t);
  const listen=mode==='listening', talk=mode==='speaking', think=mode==='thinking', write=mode==='writing';
  const bell=(x,k=6)=>pow(.5+.5*cos(x),k);
  const strokes=[[],[],[],[]];
  const count=mini?112:164;
  const ends=[];
  for(let j=0;j<count;j++){
    const h=1-2*(j+.5)/count, w=sqrt(1-h*h);
    const a=j*2.399963+spin, ca=cos(a), sa=sin(a);
    const phase=rand()*tau, width=1.2+rand()*2.75;
    let level=bell(3.2*t+phase,4), extent=92+3.4*sin(phase+t)+3.5*e;
    let curl=0, bend=0, flow=(t*(.48+.16*sin(phase))+phase/tau)%1;
    if(listen){
      level=m===1?bell(h*3+f*3):m===2?bell(a+.5*sin(f*2)):bell(2*a-f);
      extent+=level*(12+e*6)-8;flow=(f*1.3+(m===1?h*.38+1:j*.14))%1;
      if(m===2)curl=13*sin(a+.5*sin(f*2));
      if(m===3)bend=16*sin(h*2+f);
    }else if(talk){
      level=m===1?bell(f*7+h*4,2):m===2?bell(5*a-f*5,2):bell(phase+f*5,3);
      extent=75+(18+20*e)*level+5*e;
      flow=1-((f*1.25+(m===1?0:m===2?j*.05:phase))%1);
      if(m===2)curl=15*level;
    }else if(think){
      level=m===1?bell(3*a+h*4-f*3):m===2?bell(h*11-f*4):bell(phase+f*3.4);
      if(m===1)curl=19*sin(h*3+f*2);
      if(m===2)bend=14*cos(h*6-f*2);
      if(m===3)flow=.5+.43*sin(phase+f*3);
      extent+=26*level-12;
    }else if(write){
      const lanes=[1,2,4][m-1], lane=j%lanes;
      const ix=Math.floor(j/lanes), n=Math.ceil((count-lane)/lanes);
      const order=m===1?ix:m===2?(lane?n-1-ix:ix):(ix*13)%n;
      const pos=(f*(m===1?28:16)+lane*3)%n;
      const age=(pos-order+n)%n;
      level=Math.max(0,1-age/10);
      extent=73+32*level+3*sin(phase+t);
      if(m===3)curl=12*sin(3*a+f);
      flow=1-level;
      if(level>0) strokes[lane].push([age,j]);
    }else{
      if(m===1)extent+=5*cos(1.5*f+h*2);
      if(m===2)curl=16*sin(h*4+f*.8);
      if(m===3){level=bell(2*a-f*1.3);extent+=16*level-6}
    }
    const ray=(r,u=0,v=0)=>{
      u+=curl*(r/extent);v+=bend*(r/extent);
      const x=(w*r-h*v)*ca-sa*u;
      const y=h*r+w*v, z=(w*r-h*v)*sa+ca*u;
      return p(x,y*cos(tilt)-z*sin(tilt),y*sin(tilt)+z*cos(tilt));
    };
    const end=ray(extent);
    ends.push(end);
    const bright=.31+.84*level;
    if(level>.22)line([ray(23),end],1.24,(talk?.61:.33)*level,.44);
    line([end,ray(12)],.47,.53*bright,.12);
    if(j>=21) line([ends[j-13],end,ends[j-21]],.31,.18,-.26);
    const rim=[];
    for(let k=0;k<12;k++){
      const u=width*cos(k*tau/12), v=width*sin(k*tau/12);
      const q=ray(extent,u,v);
      rim.push(q);
      if(k%3===0) line([q,ray(14,u*.55,v*.55)],.26,.2*bright,-.18);
    }
    line(rim,.37,.45*bright,.05,true);
    dot(end,.64+.6*level,.87,.49);
    glow(end,7,.34*bright);
    const r=extent-(extent-12)*flow;
    const leading=ray(r);
    const tail=i=>ray(Math.max(12,Math.min(extent,r+(talk?-5:5)*i)));
    for(let k=0;k<4;k++){
      line([tail(k),tail(k+1)],.75-k*.09,(1-k*.22)*bright,.3-k*.1);
    }
    dot(leading,.64+.42*level,.94,.72);
    glow(leading,6,.25*bright);
    for(let i=0;i<(mini?8:19);i++){
      const b=rand()*tau, v=rand()*width;
      const d=extent-(extent-14)*((flow+rand())%1);
      const pt=ray(d,v*cos(b),v*sin(b));
      dot(pt,.18+.36*rand(),.21+rand()*.43,.22);
    }
  }
  if(write) for(const stroke of strokes)if(stroke.length){
    stroke.sort((a,b)=>a[0]-b[0]);
    const path=stroke.map(pair=>ends[pair[1]]);
    for(let i=1;i<path.length;i++)line([path[i-1],path[i]],1.5,.99-i*.09,.66);
    dot(path[0],2.3,1,1);glow(path[0],12,.88);
  }
  core(12+e*(talk?11:4));
  glow([0,0],52,.28+.19*e);
}

// 적도와 극, 서로 다른 경사면을 지나는 일곱 개의 독립된 궤도.
function orbits(g) {
  const {t,e,p,rand,dot,line,glow,core,mini,mode,motion:m,phase:f} = g;
  const {sin,cos,PI,pow} = Math;
  const tau=2*PI;
  const listen=mode==='listening', talk=mode==='speaking', think=mode==='thinking', write=mode==='writing';
  const stars=[];
  const tracks=[
    [103,0,1.26,.43],[94,1.52,1.18,.56],[84,-.72,.98,.67],
    [71,.75,1.1,.83],[57,-.29,.52,1.03],[45,1.06,.88,1.21],[31,-.7,.43,1.49]
  ];
  tracks.forEach(([radius,axis,incline,speed],j)=>{
    let roll=axis+.16*sin(t*.22+.85*j), tilt=incline+.15*sin(j*2.14+.28*t);
    const odd=j%2?1:-1;
    let angle=t*speed+j*2.399963;
    if(listen){
      if(m===1) {angle=.41*sin(f*1.9)-roll*.82;tilt*=.57}
      if(m===2) {roll=.13*sin(f);tilt=.94+.079*j;angle=f*1.8+j*.46}
      if(m===3) {angle=PI*.5+odd*.32*sin(f);roll=f*.51+j*.87;tilt=1.32-.16*e}
    }else if(think){
      if(m===1) {roll+=odd*.56*f;angle*=odd*1.6}
      if(m===2) {tilt=f*.78+j*.37;roll=j*PI/7;angle=f*1.2}
      if(m===3) {roll=.61*j+f*.48;tilt=1.1;angle=f*2.4+j*.34}
    }else if(talk){
      if(m===1)radius+=e*12*cos(f*5+j*.84);
      if(m===2){roll=odd*.54;tilt=1.1+.33*e;angle=f*2.4*odd+j*.83}
      if(m===3){tilt*=.6;angle=f*2+j*.91;roll+=f*.44}
    }else if(write){
      if(m===1){roll=.24;tilt=.51;angle=f*2.4-j*.5}
      if(m===2){angle=f*1.95*odd;tilt=.81;roll=j*.42}
      if(m===3){roll=.48*j;tilt=.26;angle=2*PI*(f*.34+j/7)}
    }else{
      if(m===2) {angle=odd*angle;roll+=f*.25*odd}
      if(m===3) {roll=.42*j;tilt+=.45*sin(f+j*.64);angle=f*.7+j*.5}
    }
    const tint=.07+.83*(j/6)**3;
    const point=(a,dr=0,dz=0)=>{
      const r=radius+dr+(talk&&m===3?e*10*sin(8*a-7*f+j):1.6*e*sin(t*3+j));
      const x=r*cos(a), y=r*sin(a)*cos(tilt);
      return p(x*cos(roll)-y*sin(roll),y*cos(roll)+x*sin(roll),r*sin(a)*sin(tilt)+dz);
    };
    const count=Math.round(radius*1.54);
    for(let i=0;i<count;i++){
      const a=tau*i/count+angle*.16;
      const q=point(a);
      const lit=.58+.37*pow(.5+.5*cos(a-angle),5);
      line([q,point(a+tau*.48/count)],.63,lit,tint);
      dot(q,i%7===0 ? .92 : .49,lit,tint);
      if(i%7===0) glow(q,4.7,.17,tint);
    }
    for(let i=0;i<(mini?124:327);i++){
      const a=rand()*tau;
      const q=point(a+angle,(rand()-.5)*7,(rand()-.5)*6);
      const bright=pow(.5+.5*cos(a),16);
      dot(q,.19+.38*rand(),.22+.54*bright,tint);
    }
    for(let k=0;k<28;k++){
      const a=angle-k*.032;
      const strength=(1-k/28)**2;
      line([point(a),point(a-.033)],.66+1.74*strength,.72*strength,.45*strength+tint*.5);
      if(k%3===0) glow(point(a),6,.27*strength);
    }
    const star=point(angle);
    stars.push(star);
    if(listen || talk){
      const u=(f*1.42+j*.141)%1, gain=listen?1-u:u;
      const signal=star.map(v=>v*gain);
      line([[0,0],star],.66,.55,tint);
      glow(signal,10,.72);dot(signal,1.43+e,1,1);
    }
    if(write){
      const path=[];
      const sides=j+3, step=tau/sides;
      for(let i=0;i<=68;i++){
        const a=angle-i*.076*(m===2?odd:1);
        if(m===3){
          const start=Math.floor(a/step)*step;
          const A=point(start),B=point(start+step);
          path.push(A.map((v,d)=>v+(B[d]-v)*(a-start)/step));
        }else path.push(point(a,m===2?-i*.17:0));
      }
      for(let i=1;i<path.length;i++) {
        if(m===1 && i%8<2)continue;
        line([path[i-1],path[i]],1.84,(1-i/69)*.96,.6);
      }
      glow(path[0],13,.9);dot(path[0],2.3,1,1);
    }
    glow(star,17,.54);
    glow(star,6,.79,.16);
    dot(star,1.49+.7*e,.98,1);
    dot(point(angle+PI),1.23,.85,.74);
    glow(point(angle+PI),8,.35,.17);
  });
  if(think || (listen&&m===1)) {
    const path=think&&m===3?[0,3,6,2,5,1,4,0].map(j=>stars[j]):stars;
    line(path,1.1,.7,.56);
    const step=(f*3.2)%(path.length-1), k=Math.floor(step);
    const node=path[k].map((v,d)=>v+(path[k+1][d]-v)*(step-k));
    glow(node,14,.78);dot(node,2,1,1);
  }
  for(let i=0;i<(mini?220:810);i++){
    const a=rand()*tau-.23*t,r=14+rand()**2*62;
    dot(p(r*cos(a),r*sin(a),(rand()-.5)*35),.18+rand()*.44,.21+.44*rand(),.17);
  }
  core(14+e*(talk?12:4));
  glow([0,0],51,.32+.13*e);
}
