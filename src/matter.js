// 구체 내부에서 여러 층의 가는 유선이 서로 다른 속도로 회전합니다.
function fluid({ctx,t,e,p,line,dot,rgb,glow,rand,mini,mode,motion=1,phase:q=t}) {
  const {sin,cos,PI,sqrt} = Math, tau = PI*2;
  const m=mini?0:3*['idle','listening','thinking','speaking','writing'].indexOf(mode)+motion;
  const R = 91, v = t*.22;
  ctx.save();
  ctx.beginPath(); ctx.arc(0,0,R,0,tau); ctx.clip();
  glow([-22,-22],130,.25,.12);
  glow([30,36],87,.39,-.22);
  for(let k=0;k<9;k++){
    const side=k%2?1:-1, flow=(q*.63+k*.29)%1;
    let twist=k*1.76, rv=1.15*sin(twist+v*.7), size=1, dx=0,dy=0;
    switch(m){
      case 1:size=.91+.1*sin(q*1.63+k*.4);break;
      case 2:dx=side*35;size=.59;twist+=side*q*.85;break;
      case 3:rv=1.44+.13*sin(q);dy=(k-4)*9;break;
      case 4:size=1.15-.99*flow;twist+=q*1.25;break;
      case 5:dy=flow*122-64;size=.22+.7*flow;rv=1.28;break;
      case 6:dx=side*45*(1-flow);size=.44+.38*flow;rv=side*.4;twist+=side*q;break;
      case 7:twist+=1.13*q;rv=q*.86+k*.47;break;
      case 8:twist+=side*q*2;rv=side*.84;dy=side*18;size=.76;break;
      case 9:rv=1.5+.08*cos(q*4+k);dy=(k-4)*13;size=.75+.21*sin(k+q*3);break;
      case 10:size=.53+.55*e+.08*cos(q*10-k);break;
      case 11:size=.16+flow;rv=.5;twist=0;break;
      case 12:size=.95+.1*sin(q*9+k);rv+=.42*sin(q*7+k);break;
      case 13:rv=.35;twist=q*2;break;
      case 14:rv=.1;break;
      case 15:dy=(k%3-1)*41+7*sin(q*4+k);dx=(Math.floor(k/3)-1)*42;size=.14+.12*flow;break;
    }
    const c=cos(rv), s=sin(rv);
    const cursor=(q*.47+k*.038)%1;
    for(let j=0; j<21; j+=mini?3:1) {
      const path=[], phi=j*.019+k*.77;
      for (let i=0;i<=120;i++) {
        const a=i/120*tau;
        const d=sin(a*3+phi*2+v)+.38*cos(5*a-v+phi*6)+.12*sin(a*11+phi*11+t*.2);
        const b=.46*d+.3*sin(2*a+v)+.29*cos(phi*2+a+v*2)+.01*j;
        const r=64+13*sin(2*phi+2*a+v*.44)+9*cos(a*3+phi+v)+2*e;
        let x=cos(a+twist+v)*r*cos(b), y=sin(a+twist+v)*r*cos(b), z=sin(b)*r;
        if(m===7){x*=.62+.48*cos(3*a+q*2);y*=.62+.48*cos(3*a+q*2)}
        if(m===11){x=76*cos(a);y=76*sin(a);z=8*sin(4*a+phi+q)}
        if(m===12){const foam=1+(.08+.15*e)*sin(23*a+q*14+k);x*=foam;y*=foam}
        if(m===13){const rad=10+64*i/120+4*sin(phi*2);x=rad*cos(a*2+twist);y=rad*sin(a*2+twist);z*=.4}
        if(m===14){x=150*i/120-75;y=(k-4)*13+7*sin(7*a+phi+q);z*=.33}
        if(m===15){y+=26*sin(q*6+k);x*=.84}
        x=x*size+dx; y=y*size+dy*c;z=z*size-dy*s;
        path.push(p(x,y*c-z*s,z*c+y*s));
      }
      if(m>=13){
        const end=Math.floor(cursor*120);
        if(j===9){dot(path[end],1.35,.93,.9);glow(path[end],8,.6);line(path.slice(Math.max(0,end-14),end+1),.8,.8,.52)}
        path.length=end+1;
      }
      line(path,j%5===0?1.8:.54,j%5===0?.036:.081,.04+.2*cos(phi));
      if (j===9) line(path,5,.045,.07);
    }
  }
  for(let j=0;j<920;j++){
    const a=rand()*tau+t*.074,f=rand(),r=m===4||m===6?R*(1-(q*.48+f)%1):m===10||m===11?R*((q*.66+f)%1):sqrt(f)*R;
    const y=m===5?R*(2*((q*.57+f)%1)-1):sin(a)*r;
    dot([cos(a)*r,y],.12+rand()**5*.65,rand()*.63,.55);
  }
  ctx.restore();
  for(let j=0;j<14;j++) {
    ctx.strokeStyle=rgb(.25);ctx.lineWidth=j===0?.58:1;
    ctx.globalAlpha=j===0?.75:.17*Math.exp(-.35*j);
    ctx.beginPath();ctx.arc(0,0,R-j,0,tau);ctx.stroke();
  }
  ctx.globalAlpha=1;
  glow([0,0],42,.52); glow([0,0],13,.78,.65);
  coreHighlight();
  function coreHighlight(){
    for(let i=0;i<74;i++){
      const a=i*2.4+t,r=2+rand()*19;
      dot([r*cos(a),r*sin(a)],.26+rand()*.78,.97,.7);
    }
  }
}

// 서로 독립된 일곱 개의 궤적을 간섭색으로 표현합니다.
function aura({ctx,t,e,p,rgb,glow,dot,rand,mini,mode,motion=1,phase:q=t}) {
  const {cos,sin,PI} = Math, tau=2*PI, R=93;
  const m=mini?0:3*['idle','listening','thinking','speaking','writing'].indexOf(mode)+motion;
  const glass=ctx.createRadialGradient(0,0,0,0,0,R);
  for (const [stop,alpha] of [[0,.12],[.6,.02],[.85,.075],[.96,.21],[.994,.48],[1,.93]])
    glass.addColorStop(stop,rgb(.38).replace('rgb(','rgba(').replace(')',','+alpha+')'));
  ctx.fillStyle=glass;ctx.beginPath();ctx.arc(0,0,R,0,tau);ctx.fill();
  const colors=[rgb(), '#ff6abc','#7b87ff','#ffbd54',rgb(.28),'#4ffbff','#e698ff'];
  for(let k=0;k<7;k++) {
    const phase=k*.898, pulse=(q*.56+k/7)%1, side=k%2?1:-1;
    let spin=t*.21+phase, angle=phase, tilt=1.3+sin(phase*2+t*.32)*.61;
    let scale=1, dy=0;
    switch(m){
      case 1:scale=.92+.14*sin(q*1.4+phase);break;
      case 2:angle+=.45*q;tilt=1.39;break;
      case 3:tilt=.42;angle+=q*.32;scale=.35+k*.14;break;
      case 4:scale=1.27-pulse;angle-=q*.55;break;
      case 5:tilt=1.3;angle=.2*sin(q*1.8);dy=31-k*10;scale=.34+.14*k;break;
      case 6:tilt=1.52;angle=.31*cos(q*2+k*.5);dy=(k-3)*15;break;
      case 7:tilt=.42;angle+=q*.93;break;
      case 8:tilt=side*q*1.7;angle+=side*q;scale=.84;break;
      case 9:angle=phase+.82*sin(2*q+phase);tilt=1.48;break;
      case 10:tilt=1.5;angle+=.31*q;scale=.62+.67*e;break;
      case 11:tilt=.24+e*.46;scale=.84+.31*cos(k*1.5-7*q)+.14*e;break;
      case 12:tilt=.64;scale=.3+1.03*pulse;angle=.32*sin(q);break;
      case 13:scale=.5+.12*k;angle=.25*sin(q);tilt=.37;break;
      case 14:tilt=.25;angle=phase*.5;break;
      case 15:tilt=.22;angle=0;dy=(k-3)*16;break;
    }
    const trail=[];
    for(let j=0;j<=180;j++){
      const u=j/180*tau, a=u+spin;
      const r=52+7*sin(3*u+phase+t*.53)+5*cos(2*u+phase+t*.32)+5*e;
      let x=r*cos(a), y=r*sin(a), z=12*sin(2*u+spin);
      if(m===2||m===10){x=(m===2?33:38)*(1+cos(u));y=sin(u)*(m===2?60:32);z=5*sin(2*u+q)}
      if(m===6){x=62*cos(u);y=12*sin(u);z=(2+e*14)*sin(8*u+q*6+phase)}
      if(m===7){x=58*sin(u);y=43*sin(2*u+q*2+.13*k);z=21*cos(3*u+q)}
      if(m===8){x=(46+21*cos(3*u))*cos(2*a);y=(46+21*cos(3*u))*sin(2*a);z=28*sin(3*u)}
      if(m===14){x=66*sin(3*u);y=45*sin(4*u+q*.57);z=19*cos(2*u)}
      if(m===15){x=132*j/180-66;y=7*sin(9*u+phase)+2*sin(17*u);z=7*cos(u*7)}
      x*=scale;y*=scale;z*=scale;
      const y1=y*cos(tilt)-z*sin(tilt);
      trail.push(p(x*cos(angle)-y1*sin(angle),dy+x*sin(angle)+y1*cos(angle),y*sin(tilt)+z*cos(tilt)));
    }
    if(m>=13)trail.length=2+Math.floor(((q*.57+.12*k)%1)*178);
    ctx.strokeStyle=colors[k];
    ctx.beginPath();for (const a of trail)ctx.lineTo(a[0],a[1]);
    for(const [width,alpha] of [[11,.055],[5,.14],[2,.42],[.94,.93]]) {
      ctx.lineWidth=width;ctx.globalAlpha=alpha;ctx.stroke();
    }
    ctx.globalAlpha=1;
    const v=m>=13?trail.at(-1):trail[Math.floor(((t*.23+k*.23)%1)*180)];
    glow(v,m>=13?11:7,.6,.15);dot(v,m>=13?1.9:1.14,.92,.87);
    ctx.lineWidth=2.1;ctx.globalAlpha=.37;
    ctx.beginPath();ctx.arc(0,0,R-1,spin,spin+.82);ctx.stroke();ctx.globalAlpha=1;
  }
  for(let i=0;i<450;i++){
    const r=91*rand(),a=rand()*tau+t*.08;
    dot([r*cos(a),r*sin(a)],rand()*.55,rand()*.78,.62);
  }
  glow([-37,-66],22,.22,.67); glow([0,0],53,.44,.26);
  glow([0,0],24,.9,.8);glow([0,0],12,1,1);
}

// 각 삼각 패널의 중심과 법선을 사용해 바깥쪽으로 들어 올립니다.
function swarm({ctx,p,t,e,rgb,glow,line,core,mini,mode,motion=1,phase:q=t}) {
  const {cos,sin,PI}=Math, tau=2*PI;
  const action=mini?0:3*['idle','listening','thinking','speaking','writing'].indexOf(mode)+motion;
  const sphere=(a,b)=>[cos(a)*cos(b),sin(b),sin(a)*cos(b)];
  const tiles=[];
  for(let k=0;k<2;k++) {
    const rows=13+2*k, cols=26+2*k;
    const yRot=(k?-.15:.21)*t;
    const xRot=action>=13||[5,7,11,12].includes(action)?.13:sin(t*.28+k)*.7+k;
    const grid=(i,j)=>sphere(tau*(i+.5*(j&1))/cols+yRot,j/rows*PI-PI*.5);
    for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
      const h=j%2===0?0:1;
      const a=grid(i,j), b=grid(i+1,j), c=grid(i+h,j+1), d=grid(i+h-1,j+1);
      for (const poly of [[a,b,c],[a,c,d]]) {
        const m=[0,1,2].map(n=>poly.reduce((v,w)=>v+w[n],0)/3);
        const lift=Math.max(0,sin(m[1]*9+t*1.55+3*m[0]+k*3))**8;
        let R=67+17*k+lift*(8+12*e), offset=0, gap=.91, light=0, y=0;
        const lon=tau*(i+j*.5%1)/cols, side=k?1:-1, lat=m[1];
        const band=(x,n=8)=>Math.max(0,cos(x))**n;
        const tick=q*.58%1;
        switch(action){
          case 1:gap=.8+.15*cos(q*1.52+lat*2);break;
          case 2:offset=q*.54*side;R+=8*side*cos(q);break;
          case 3:gap=.62+.24*sin(i*8+j*4+q);R+=9*sin(q+lon*3+lat*4);break;
          case 4:gap=1-.85*band(lon+q*.78,2);light=1-gap;R-=light*21;break;
          case 5:gap=1-.88*Math.abs(lat)**3;R-=16*Math.abs(lat);light=band(lat*6-q*3);break;
          case 6:light=band(lon+q*2,10);R-=23*light;gap=.88-.5*light;break;
          case 7:offset=(j%2?1:-1)*q*.64;gap=.78;light=band(j*.5+q*3);break;
          case 8:R=75+side*17*sin(lon*2+lat*4+q*3);gap=.68+.25*cos(lon*3+q*3+lat);break;
          case 9:offset=lat*2.4*sin(q*1.7);light=band(lon*2+lat*8-q*4);R+=light*12;break;
          case 10:light=band(i*22+j*9+q*7,3);R+=light*(8+18*e);gap=.85-.44*light;break;
          case 11:light=band(Math.abs(lat)*7-q*6,4);R+=light*(11+9*e);gap=.93-.42*light;break;
          case 12:light=Math.abs(lat)**4;y=lat*light*(10+17*e);gap=.96-.56*light;break;
          case 13:{const distance=(j+i/cols)/rows; gap=distance<tick?.96:.26;light=band((distance-tick)*tau,50);break}
          case 14:light=band(lon+q*3,7)*band(j*1.8+q,2);gap=.72+.28*light;R-=light*25;break;
          case 15:offset=lat*2.7;light=band(lon+q*3.7+lat*5,6);gap=.28+.72*light;R+=light*12;break;
        }
        R=Math.min(105-Math.abs(y),R);
        const ca=cos(offset),sa=sin(offset);
        const v=poly.map(pt=>{
          const [x,h,z]=pt.map((u,n)=>(u*gap+(1-gap)*m[n])*R);
          const d=z*ca+x*sa;
          return p(x*ca-z*sa,y+h*cos(xRot)-d*sin(xRot), h*sin(xRot)+d*cos(xRot));
        });
        const z=v[0][2]/R;
        tiles.push({v,z,k,light:(.28+.72*(.5+.5*cos(45*m[0]+18*m[2]+j*2)))*(.33+.67*Math.abs(z))+.43*lift+1.17*light});
      }
    }
  }
  for (const {v,z,k,light} of tiles.sort((a,b)=>a.z-b.z)){
    ctx.fillStyle=rgb(.38*light-.15);ctx.globalAlpha=(z>0?.36:.084)*light;
    ctx.beginPath();for(const q of v) ctx.lineTo(q[0],q[1]);ctx.closePath();ctx.fill();ctx.globalAlpha=1;
    line(v,.29,light*(k?.42:.16),.48,true);
  }
  glow([0,0],62,.23,.16);
  core(13);
}
