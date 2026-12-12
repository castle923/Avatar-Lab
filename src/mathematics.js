// 네 번째 축으로 회전한 초입방체의 32개 모서리를 두 차례 원근 투영합니다.
function tesseract({t,e,p,dot,line,glow,rand,mini,mode='idle',motion=1,phase:h=t}) {
  const {cos,sin} = Math;
  const m=mini?0:({idle:0,listening:3,thinking:6,speaking:9,writing:12}[mode]+motion-1);
  const beat=.5+.5*sin(5*h), sweep=(h*.34+.06)%1, breath=.5+.5*cos(h*1.3);
  const a=m===1?h*.66:m===6?h*1.65:.31*sin(t*.68-1.55), b=m===6?h*.72:.16*sin(t*.49-1);
  const tilt=m===8?.16:.36+.17*sin(t*.51), spin=m===7?-.72+.15*sin(h):.25+t*.175;
  const vertices=[];
  for(let i=0;i<16;i++) {
    const x=(i&1)?1:-1, y=(i&2)?1:-1, z=(i&4)?1:-1, w=(i&8)?1:-1;
    let x1=x*cos(a)-w*sin(a), w1=w*cos(a)+x*sin(a);
    let y1=y*cos(b)-w1*sin(b), w2=w1*cos(b)+y*sin(b);
    let scale=(108+3*e)/(3-w2);
    if(m===2)y1+=w*.33*sin(h*1.5+.94);
    if(m===4)scale*=w>0?.6+.4*breath:1.45-.42*breath;
    if(m===5){x1*=.73+.41*breath;y1*=1.07-.41*breath;}
    if(m===8){x1*=.74;y1=y1*.5+w*.62*(.48+breath);}
    if(m===9)scale*=.61+.28*e+.24*beat;
    if(m===10)x1*=.75+.45*sin(7*h-y-z)*(.4+e);
    if(m===11)scale*=w>0?.77+.26*beat:.8+1.18*beat;
    if(m===14)scale*=.54+.46*Math.min(1,Math.max(0,17*sweep-i));
    scale=Math.min(scale,98/Math.hypot(x1,y1,z));
    const z1=z*cos(spin)-x1*sin(spin);
    vertices.push(p(scale*(x1*cos(spin)+z*sin(spin)),scale*(y1*cos(tilt)-z1*sin(tilt)),scale*(y1*sin(tilt)+z1*cos(tilt))));
  }
  const mix=(v,u,k)=>[v[0]+(u[0]-v[0])*k,v[1]+(u[1]-v[1])*k];
  for(let i=0;i<16;i++) {
    const v=vertices[i];
    for(let bit=1;bit<=8;bit*=2) {
      if(i&bit) continue;
      const u=vertices[i|bit];
      const progress=32*sweep-(i%(bit)+Math.floor(i/(2*bit))*bit+8*Math.log2(bit));
      const light=(.63+(u[2]+v[2])*.0021)*(m===12&&progress<0?.13:1);
      const f=m===3?1-(h*.81)%1:m===11?(h*.9)%1:m===12?Math.min(1,Math.max(0,progress)):(t*.47+i*.313+bit*.12)%1;
      if(m===3 && bit===8 || m===11&&bit===8 || m===12&&progress>=0){
        const end=mix(v,u,f);line([v,end],1.6,.9,.7);glow(end,13,.86);dot(end,2,.96,1);
      }
      line([v,u],3,light*.1,-.18);
      line([v,u],bit===8?.46:.8,light,.23);
      for(let j=1;j<(mini?9:21);j++){
        const k=j/(mini?9:21);
        dot(mix(v,u,k),j%4===0?.73:.37,.65,.32);
        if(j%4===0 && (m!==13 || k<sweep)) {
          for(let h=bit*2;h<=4;h*=2) if(!(i&h))
            line([mix(v,u,k),mix(vertices[i|h],vertices[i|bit|h],k)],m===13?1.2:.25,m===13?.84:.23,-.08);
        }
      }
      line([mix(v,u,Math.max(0,f-.15)),mix(v,u,f)],1,.89,.48);
      dot(mix(v,u,f),1,.94,.99);glow(mix(v,u,f),6+4*e,.48);
    }
    const flare=(.5+.5*cos(i*1.82-2.8*t))**6;
    if(m===7&&i<8){
      const f=(h*.54+i*.125)%1,opp=vertices[15-i];
      line([v,opp],.68,.72,.25);
      const q=mix(v,opp,f);dot(q,2,.97,1);glow(q,17,.82);
    }
    if(m===10 && (i&2)===2)line([v,vertices[i^2]],2.8,.26+.55*beat,.68);
    if(m===14&&i<=17*sweep){glow(v,15,1,.55);dot(v,3.6,.97,.89);}
    glow(v,9+6*flare,.58+.3*flare);
    dot(v,1.6+.52*flare,1,.92);
    const size=3.1+flare;
    line([[v[0]-size,v[1]],[v[0],v[1]+size],[v[0]+size,v[1]],[v[0],v[1]-size]],.45,.75,.36,true);
    for(let j=0;j<(mini?10:27);j++){
      const r=rand()**2*(m===3?32*(1-(h*.81)%1):19), phi=rand()*6.283+t*.47;
      dot([v[0]+r*cos(phi),v[1]+r*sin(phi)],.2+.45*rand(),.4*rand(),.28);
    }
  }
  const mid=vertices.slice(0,8).reduce((q,v)=>[q[0]+v[0]/8,q[1]+v[1]/8],[0,0]);
  for(let i=0;i<(mini?115:448);i++) {
    const a=rand()*6.283+t*.17, r=rand()**.78*44, y=rand()*2-1;
    const v=p(r*cos(a),r*y,r*sin(a));
    dot(v,.16+rand()**5*.61,.07+.44*rand(),.28);
    if(i%34===0) line([v,mid],.26,.19,.18);
  }
  glow(mid,29,.28);glow(mid,10,.74,.4);dot(mid,1.5,1,1);
}

// (2, 3) 토러스 매듭의 각 점에서 접선에 수직인 단면을 만들고 광섬유를 감습니다.
function knot({t,e,p,dot,line,glow,rand,mini,mode='idle',motion=1,phase:s=t}) {
  const {sin,cos,hypot,PI}=Math, tau=PI*2;
  const m=mini?0:({idle:0,listening:3,thinking:6,speaking:9,writing:12}[mode]+motion-1);
  const sweep=(s*.32+.12)%1, breath=.5+.5*sin(s*1.5), beat=.5+.5*cos(6*s);
  const segments=mini?128:252, fibres=mini?10:18;
  const roll=m===6?s*.47:.07+t*.11, tilt=m===6?s*.9:.19*sin(.7*t);
  const paths=Array.from({length:fibres},()=>[]);
  for(let i=0;i<=segments;i++) {
    const u=tau*i/segments, a=2*u+roll-PI/2+(m===9?.12*sin(12*u-s*8)*(.35+e):0);
    const ca=cos(a),sa=sin(a),cb=cos(3*u),sb=sin(3*u);
    let orbit=52+30*cb;
    if(m===1)orbit=47+27*cb+7*breath;
    if(m===2)orbit=54+(5+24*breath)*cb;
    if(m===4)orbit*=.68+.32*(.5+.5*cos(3*u-s*3));
    if(m===10)orbit+=9*cos(3*u-7*s)*(.27+.72*e);
    const h=hypot(2*orbit,90);
    let width=11.6+1.8*sin(6*u-t*1.9)+1.45*e;
    if(m===3)width=4+13*(1-(s*.64)%1);
    if(m===5)width=3+15*(.5+.5*cos(3*u+s*4))**5;
    if(m===8)width=14+4*sin(3*u+s*3);
    if(m===11)width=4+(8+e*10)*(.5+.5*cos(9*u-s*5))**2;
    if(m===13)width=(i/segments<sweep?14:4)*(.77+.36*cos(18*u));
    if(m===14)width=14;
    const point=(phi,r)=>{
      const d=r*cos(phi), q=r*sin(phi);
      const rho=orbit+d*cb+q*sb*2*orbit/h, az=q*90/h;
      const x=rho*ca-az*sa, y=rho*sa+az*ca, z=(30+d)*sb-q*cb*2*orbit/h;
      return p(x,y*cos(tilt)-z*sin(tilt),y*sin(tilt)+z*cos(tilt));
    };
    const f=m===2?2*u+s*.32:m===14?19*u:7*u-t*1.38;
    for(let k=0;k<fibres;k++){
      const phi=m===8?(k%2?0:PI)+.24*sin(k)+s*2+2*u:f+k*tau/fibres;
      const v=point(phi,width*(k%3===0?.82:1));
      paths[k].push(v);
      const shimmer=.5+.5*sin(i*.72+k*1.68-t*2);
      if(k%2===0) dot(v,.16+.37*shimmer,.21+.52*shimmer,.37);
      if(k===0 && i%4===0)glow(v,11,mini?.29:.16,-.24);
    }
    if((m===3||m===4||m===5)&&i%7===0){
      const inward=1-(s*.7+i*.27)%1;
      const q=m===3?point(f,inward*18):m===4?point(0,1):point(PI/2,2);
      const target=m===4?[q[0]*inward,q[1]*inward]:q;
      line([q,target],.42,.45,.3);glow(target,8,.65);dot(target,1.6,.9,.8);
    }
    if((m===11||m===13)&&i%14===0){
      const stamp=Array.from({length:21},(_,j)=>point(tau*j/20,width+1+beat*1.6));
      line(stamp,1.4,m===11?beat+.25:i/segments<sweep?.9:.09,.56);
    }
    if(i%4===0) {
      const ring=Array.from({length:14},(_,k)=>point(tau*k/14,width));
      line(ring,.27,.18,.22,true);
    }
    for(let j=0;j<(mini?2:5);j++){
      const v=point(f+rand()*tau,width*(.87+rand()**3*1.31));
      dot(v,.18+rand()**3*.61,rand()*.72,.43);
    }
  }
  for(const [k,path] of paths.entries()) {
    for(let i=0;i<segments;i+=7) {
      let depth=.63+path[i][2]*.0081;
      if(m===12)depth*=i/segments<sweep?1.42:.11;
      if(m===14)depth*=k/fibres<sweep?1.52:.08;
      if(m===7)depth*=.24+.9*(.5+.5*sin(i/segments*tau*3+(k%2?1:-1)*s*5));
      const band=path.slice(i,i+8);
      if(k%3===0)line(band,mini?3:2,depth*(mini?.23:.16),-.19);
      line(band,k%4===0?.88:.43,depth*(k%4===0?1:.72),k%4===0?.34:-.18);
    }
    if(k%3===0) {
      const f=(m===12?sweep:m===7?(k%2?s*.49+k*.21:1-(s*.49+k*.21)%1)%1:(t*.13+k*.237)%1)*segments;
      const i=Math.floor(f), a=path[i], b=path[i+1];
      const tip=[a[0]+(b[0]-a[0])*(f-i),a[1]+(b[1]-a[1])*(f-i)];
      glow(tip,14,.55+.28*e,.16);dot(tip,1.35,1,1);
    }
  }
}

// 반대 위상의 나선 두 줄과 두 가닥 사이를 건너는 신호를 그립니다.
function duplex({t,e,p,dot,line,glow,rand,mini,mode='idle',motion=1,phase:h=t}) {
  const {sin,cos,PI}=Math, tau=PI*2;
  const m=mini?0:({idle:0,listening:3,thinking:6,speaking:9,writing:12}[mode]+motion-1);
  const q=(h*.42+.12)%1, beat=.5+.5*cos(6*h), breath=.5+.5*sin(h*1.5);
  const tilt=m===1?.65*sin(.83*h):.25+.08*sin(.62*t), turn=t*.62-.77;
  function sample(u,s,v=0,dh=0) {
    let a=turn+u*1.68*tau;
    if(m===2)a=.4+u*(.45+1.4*breath)*tau;
    if(m===4)a=.23+u*1.8;
    if(m===6)a+=sin(4*PI*u+h*3)*.95;
    if(m===8)a=u*PI+sin(2*h+u*PI);
    if(m===10)a=.26+.84*sin(7*h+u*5)*(.48+e);
    let radius=43+2.5*cos(u*3*tau-3.4*t)+2*e;
    if(m===3)radius=29+19*Math.abs(2*u-1);
    if(m===4)radius=29+28*(.5+.5*sin(h*4+u*3));
    if(m===5)radius=43-23*Math.exp(-190*(Math.abs(u-.5)-.5*(1-q))**2);
    if(m===7)radius=23;
    if(m===9)radius=34+(10+10*e)*sin(u*15-h*7);
    if(m===11)radius=28+24*(.5+.5*sin(32*u-h*7))**2;
    if(m===13)radius=12+32*(u<q?1:0);
    if(m===14)a=(u<q?1.62:.15)*tau*u+turn;
    const r=radius*s;
    const x=r*cos(a)-v*sin(a)+(m===1?12*sin(u*tau+1.7*h):0), z=r*sin(a)+v*cos(a);
    const y=(u-.5)*(m===10?136+32*beat:168)+dh;
    return p(x*cos(tilt)-y*sin(tilt),y*cos(tilt)+x*sin(tilt),z);
  }
  const stages=28;
  for(let j=0;j<=stages;j++){
    const u=j/stages;
    if(m===12 && u>q || m===13&&u>q || m===14&&u>q&&j%2)continue;
    const pulse=(.5+.5*cos(3*tau*u-t*3.1))**8;
    const pos=m===4?0:((t*.84+j*.19)%1)*2-1;
    if(m===7){
      for(const shift of [-34,34]){
        const a=sample(u,-1), b=sample(u,1);
        line([[a[0]+shift,a[1]],[b[0]+shift,b[1]]],.65,.61,.34);
        for(const dir of [-1,1]){
          const path=Array.from({length:5},(_,k)=>sample(u+k/(4*stages),dir)).map(v=>[v[0]+shift,v[1]]);
          if(j<stages)line(path,1.3,.7,.11);
        }
      }
    }
    const hot=m===3||m===5?Math.abs(Math.abs(2*u-1)-(1-q))<.12
      :m===8?Math.abs(u-q)<.09:m===11?j%4===Math.floor(4*q):m>=12?Math.abs(u-q)<.04:false;
    if(hot) {line([sample(u,-1),sample(u,1)],3,.91,.55);glow(sample(u,0),16,.78,.4);}
    for(const side of [-1,1]) {
      const a=sample(u,side), b=sample(u,(m===4?.7*(1-q):.06)*side);
      if(m===4||m===6||m===8||m===14){
        const part=m===4?1-(h*.8+j*.05)%1:m===8?1:m===14?(h*.7)%1:Math.abs(pos);
        const entry=sample(u,side*part);glow(entry,8,.67);dot(entry,1.7,.92,.67);
      }
      line([a,b],2.5,.14+pulse*.13,-.12);
      line([a,b],.61,.67,.3);
      dot(b,.92,.74,.5);
      for(let i=1;i<9;i++) dot(sample(u,side*i/9),.54,.56,.28);
      const light=.69+a[2]*.006;
      dot(a,1.1+.6*pulse,light,.95);
      glow(a,8+pulse*5,light*(.32+.44*pulse),.09);
    }
    const v=sample(u,pos);
    glow(v,5+e*4,.58);dot(v,.92,1,.87);
  }
  for(const side of [-1,1]){
    const fibres=mini?5:11, n=mini?90:176;
    for(let j=0;j<fibres;j++){
      let path=[];
      for(let i=0;i<=n;i++) {
        const u=i/n,a=j*tau/fibres+u*tau*5-t*1.37;
        const v=sample(u,side+.12*cos(a),4*sin(a),2.8*sin(a));
        path.push(v);
        if((i+j)%3===0) dot(v,.25+.43*rand(),.34+rand()*.5,.36);
        if((i%10===0 && i>0) || i===n) {
          line(path,j===0?.95:.48,(.48+.007*v[2])*(j===0?1:.72),j===0?.56:-.12);
          path=[v];
        }
      }
    }
    for(let j=0;j<(mini?200:760);j++){
      const u=rand(), dist=rand()**2, a=rand()*tau+.6*t;
      const v=sample(u,side+dist*.48*cos(a),dist*12*sin(a),dist*13*sin(2*a));
      dot(v,.17+rand()**3*.58,.16+.5*rand(),.23);
    }
  }
}

// 각진 결정의 면을 삼각형으로 분할하고 기울기에 따라 반사광을 바꿉니다.
function prism({ctx,t,e,p,dot,line,glow,rand,rgb,mini,mode='idle',motion=1,phase:s=t}) {
  const {sin,cos,PI}=Math, tau=PI*2;
  const m=mini?0:({idle:0,listening:3,thinking:6,speaking:9,writing:12}[mode]+motion-1);
  const sweep=(.38*s+.13)%1, beat=.5+.5*sin(6*s);
  const tilt=m===2?.8*sin(s*.81):m===7?s*1.23:.09+.14*sin(t*.52), spin=t*.31;
  function crystal(cx,cy,cz,radius,height,phase,slant,main) {
    function vertex(a,r,h) {
      const x=radius*r*cos(a), y=height*h;
      return p(cx+x*cos(slant)-y*sin(slant),cy+x*sin(slant)+y*cos(slant),cz+radius*r*sin(a));
    }
    const top=vertex(0,0,-1), base=vertex(0,0,1);
    const n=main?7:5;
    const ring=(h,r,da)=>Array.from({length:n},(_,i)=>vertex(i*tau/n+phase+da,r,h));
    const a=ring(m===6?-.68:-.3,1,m===6?s:0), b=ring(m===6?.68:.37,.86,m===6?-s:.31);
    function facet(u,v,w,i){
      const front=(u[2]+v[2]+w[2])/3;
      const intensity=(.5+.5*cos(phase*2+i*2.57+slant))**5;
      const shine=(front>0?.26:.10)*intensity+(main&&(m===5||m===12)&&i%7===Math.floor(sweep*7)?.45:0);
      line([u,v,w],main?.54:.36,.26+shine*2,.26,true);
      const grad=ctx.createLinearGradient(u[0],u[1],v[0],v[1]);
      grad.addColorStop(0,rgb(-.85));grad.addColorStop(.84,rgb(-.18));grad.addColorStop(1,rgb(.58));
      ctx.fillStyle=grad;ctx.globalAlpha=.039+shine;ctx.fill();ctx.globalAlpha=1;
      if(main) {
        for(let k=0;k<(mini?5:18);k++) {
          const d=rand(), q=rand()*(1-d);
          const pt=[0,1].map(j=>u[j]*d+v[j]*q+w[j]*(1-d-q));
          dot(pt,.11+rand()**4*.57,.15+rand()*.53,.23);
        }
      }
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      facet(a[i],a[j],top,i); facet(a[i],b[i],a[j],i+2);
      facet(b[i],b[j],a[j],i+4);facet(b[i],b[j],base,i+6);
      if(main) {
        const v=a[i],u=b[i];
        if(m===5||m===8||m===11||m===12){
          const inbound=m===5, position=inbound?1-sweep:sweep;
          const end=vertex(i*tau/n+phase+sin(2*s)*.15,2.1,.43*sin(s+i));
          const q=v.map((x,k)=>x+(end[k]-x)*position);
          if(m===12) {
            if(i<=7*sweep)line([top,v,u,base],1.55,.91,.62);
          } else if(m!==8||i===Math.floor(7*sweep)){
            line([end,v,base],m===11?2*e+1:.75,.77,.34);
            dot(q,1.8,1,.89);glow(q,12,.89);
          }
        }
        const f=(.5+.5*sin(phase*4+i*2.4))**5;
        glow(v,12+9*f,.36+f*.64);dot(v,1,.99,.92);
        line([v,u],1.2,f,.82);
        const fraction=(t*.57+i*.21)%1;
        dot([v[0]*(1-fraction)+u[0]*fraction,v[1]*(1-fraction)+u[1]*fraction],.92,1,.87);
      }
    }
    for(const v of [top,base]) {glow(v,main?12:5,.63,.15);dot(v,main?1.32:.64,1,1);}
  }
  const height=m===10?57+40*beat:m===13?20+77*sweep:m===1?66:97;
  crystal(0,0,0,m===10?58-20*beat:m===14?24+23*sweep:48,height,spin,tilt,true);
  for(let i=0;i<7;i++){
    const a=(m===7?-s*1.3:t*.28)+i*tau/7;
    const r=m===3?87-61*((s*.52+i*.21)%1):m===9?32+51*((s*.86)%1):m===14?i/7<sweep?29:84:83;
    let x=r*cos(a), y=24*sin(a)+11*sin(i*3+t*.76), z=r*sin(a);
    if(m===1||m===9){y=r*sin(a);z=0;}
    if(m===4){x=(i-3)*24;y=74-136*sweep;z=5;}
    if(m===6){x=70*cos(a);y=61*sin(a);z=38*sin(a);}
    if(m===13){x=(i-3)*21;y=78-155*sweep;z=0;}
    const h=10+8*(.5+.5*sin(3*i));
    if(m===3||m===4||m===9||m===14)line([p(x,y,z),p(0,0,0)],.55,.59,.48);
    crystal(x,y,z,h*.39,h,t*.73+i,m===1||m===9?a+PI/2:.54*sin(a+i),false);
  }
  for(let j=0;j<(mini?320:1260);j++) {
    const a=tau*rand()+spin, r=66+30*rand(), s=rand();
    const v=p(r*cos(a),r*.29*sin(a)+(rand()-.5)*(6+55*s**4),r*sin(a));
    dot(v,.13+rand()**3*.65,.21+.6*rand(),s*.64);
  }
  glow([0,0],48,.38+.4*e);glow([0,0],13,.91,.57);
}
