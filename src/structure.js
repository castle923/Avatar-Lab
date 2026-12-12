function shards(g) {
  const {ctx,t,e,mini,rand,p,dot,line,glow,rgb,core}=g;
  const {PI,sin,cos,sqrt}=Math, tau=PI*2;
  const q=g.phase??t,m=mini?0:Math.max(0,['idle','listening','thinking','speaking','writing'].indexOf(g.mode))*3+(g.motion??1)-1;
  const beat=.5+.5*cos(q*5), scan=(q*.36)%1;
  const radius=72+1.5*sin(1.7*t)+3*e-(m===1?11*(.5+.5*sin(q)):m===9?18*beat:m>=12?14:0);
  // Two spherical glass surfaces. The highlights stay in camera space.
  function glass(r,strength,turn) {
    const edge=r/sqrt(1-(r/540)**2);
    const lens=ctx.createRadialGradient(0,0,edge*.45,0,0,edge*1.13);
    for (const [s,a,c] of [[0,0,0],[.42,.034,-.5],[.68,.12,-.3],[.77,.31,0],
      [.805,.64,.28],[.816,.19,0],[.87,.05,-.18],[1,0,0]]) {
      lens.addColorStop(s,rgb(c).replace('rgb(','rgba(').replace(')',','+a+')'));
    }
    ctx.globalAlpha=strength;
    ctx.fillStyle=lens;
    ctx.fillRect(-edge*1.13,-edge*1.13,edge*2.26,edge*2.26);
    ctx.globalAlpha=1;
    function arc(a,len,d,w,alpha,tint) {
      ctx.beginPath();
      ctx.arc(0,0,edge*d,a,a+len);
      ctx.strokeStyle=rgb(tint);
      ctx.globalAlpha=alpha*strength;
      ctx.lineWidth=w;
      ctx.stroke();
      ctx.globalAlpha=1;
    }
    arc(0,tau,1,.45,.7,.3);
    for(let j=0;j<3;j++) {
      const a=turn+j*2.38+.09*sin(t+j);
      arc(a-.41,.82,.987,1.5,.20,.44);
      arc(a-.25,.48,.998,.83,.82,.96);
      arc(a-.09,.29,.961,.6,.48,.55);
      glow([cos(a)*edge,sin(a)*edge],r*.28,.40*strength,.27);
    }
  }
  glow([0,0],111,.25,-.45);
  const aperture=[.73,.66,.54,.48+.27*scan,.79,.58,.64,.45+.14*sin(q*2),.77,.54,.5+.4*beat,.57,.69,.84,.57][m];
  glass(radius,1,3.91+(m===4?.76*q:m===5?.53*sin(q*2):0));
  glass(radius*aperture,.77,2.34+(m===2?q:m===6?-q:0));
  if(m===6||m===7||m===8)glass(radius*(.86+.05*sin(q*2)),.49,-q);
  core(24);
  for(let shell=0;shell<2;shell++) {
    const n=shell?67:45, pts=[];
    for(let i=0;i<n;i++) {
      const h=1-(i+.5)*2/n, a=i*2.399963+t*(shell?.21:-.29);
      const d=sqrt(1-h*h), r=radius*(shell?.979:aperture-.04)+1.7*sin(i*7+t);
      const v=p(r*d*cos(a),r*h,r*d*sin(a)), depth=.59+v[2]/173;
      pts.push(v);
      for(const k of [5,8,13]) {
        if(i<k || (i+k)%7===0) continue;
        const u=pts[i-k], pulse=.5+.5*sin(.77*i-3*t+k);
        line([u,v],.34,depth*(.18+.4*pulse),.12);
        if((i+k)%8===1) {
          const s=(.47*t+.13*i)%1;
          dot([u[0]+(v[0]-u[0])*s,u[1]+(v[1]-u[1])*s],.64,.85,.92);
        }
      }
      dot(v,.57+.54*depth,depth,.69);
      if(i%3===0) glow(v,4.8,depth*.55);
    }
  }
  // Orbital planes carry flat rectangular splinters that tumble about two axes.
  for(let i=0;i<36;i++) {
    const lane=i%3, unit=i/36;
    let a=tau*(unit+.025*rand())+t*(lane===1?-.25:.23);
    let tilt=lane*.99-.89+.19*sin(t*.36+i);
    let d=85+18*rand()+3*sin(t+i)+e*4, h=(rand()-.5)*29;
    let spin=t*.76+rand()*tau, wheel=t*.56+i;
    const trace=m===12?unit:m===13?(i%18)/18:lane/3;
    const active=m>=12&&trace<=scan;
    switch(m){
      case 1:d=85+10*sin(q+5*unit);tilt=.3;h=12*sin(a*3);break;
      case 2:tilt=q*.46+lane*1.04;d=92;break;
      case 3:d=102-68*((q*.49+unit)%1);tilt*=.3;break;
      case 4:a=(unit-.5)*2.9+q*.76;tilt*=.22;spin=a;break;
      case 5:a=(i%2)*PI+.53*sin(q*2)+unit*1.58-.79;tilt*=.51;break;
      case 6:a+=q*(lane-1);tilt=lane*.8-.78;d=65+lane*14;break;
      case 7:a=unit*tau+q*.5;d=87;tilt=.15;spin=a;wheel=q*2+lane;break;
      case 8:d=76+19*cos(3*a-q*2);tilt=sin(q+lane);break;
      case 9:d=45+55*((unit+q*.71)%1);spin+=q*2;break;
      case 10:d=72+26*beat;tilt=.25;spin=a;wheel=.22;break;
      case 11:d=80+16*sin(6*a+5*q);tilt*=.4;spin+=sin(q*7);break;
      case 12:a=unit*tau-PI/2;d=81;tilt=.12;h=0;spin=a;wheel=0;break;
      case 13:a=(i%18)*PI/18+(i<18?0:PI);d=87;tilt=.36;h=18*cos(a*2);spin=a;wheel=0;break;
      case 14:a=unit*tau+q*.23;d=67+lane*15;tilt=0;h=0;spin=a;wheel=0;break;
    }
    if(m>=12&&!active)d*=.59;
    const c=cos(tilt),s=sin(tilt),u=cos(a),v=sin(a);
    function corner(x,y) {
      const l=x*cos(spin)-y*sin(spin), m=y*cos(spin)+x*sin(spin);
      const z=d+l*sin(wheel), w=l*cos(wheel);
      const X=u*z-v*w, Y=v*z+u*w;
      return p(X,c*Y-s*(h+m),s*Y+c*(h+m));
    }
    const w=(1.4+rand()*4.9)*(m>=12?active?1.32:.29:m===0?1:1.42), b=w*(.45+.86*rand());
    const quad=[corner(-w,-b),corner(w,-b),corner(w,b),corner(-w,b)];
    const front=(.62+quad[0][2]/250)*(m>=12&&!active?.38:1), flash=(.5+.5*cos(spin*2+i))**4;
    const grad=ctx.createLinearGradient(...quad[0].slice(0,2),...quad[2].slice(0,2));
    grad.addColorStop(0,rgb(.68));
    grad.addColorStop(.39,rgb(-.11));
    grad.addColorStop(.4,rgb(-1));
    grad.addColorStop(1,rgb(.12));
    line(quad,.55,front*.95,.38,true);
    ctx.fillStyle=grad;
    ctx.globalAlpha=front*(.27+.37*flash);
    ctx.fill();
    ctx.globalAlpha=1;
    line([quad[3],quad[0],quad[1]],.68,front,.81);
    dot(quad[0],.69,front,.97);
    glow(quad[0],7,front*(.12+.51*flash));
    if(active&&scan-trace<.06)glow(quad[0],16,.86,.57);
    if(!mini) {
      for(let j=1;j<=9;j++) {
        const k=a-j*.021*(lane===1?-1:1), r=d+rand()*1.9;
        dot(p(cos(k)*r,sin(k)*r*c-s*h,sin(k)*r*s+c*h),.36,.55-j*.05,.38);
      }
    }
  }
  for(let i=0;i<(mini?380:1560);i++) {
    const a=rand()*tau+t*.19, h=2*rand()-1, r=radius*(i%3?1:aperture)*(1+.015*sin(i+t));
    const d=sqrt(1-h*h)*r;
    dot(p(d*cos(a),r*h,d*sin(a)),.17+.29*rand(),.11+.51*rand(),.33);
  }
}

function circuit(g) {
  const {ctx,t,e,mini,rand,p,dot,line,glow,rgb}=g;
  const {PI,sin,cos,sqrt,abs,floor}=Math, tau=PI*2;
  const q=g.phase??t,m=mini?0:Math.max(0,['idle','listening','thinking','speaking','writing'].indexOf(g.mode))*3+(g.motion??1)-1;
  const scan=(q*.33)%1;
  const R=86+2*e, lean=.24+.08*sin(.5*t)+(m===2?.57*sin(q*.88+.94):m===5?.66:m===11?-.45:0), turn=.14*t;
  // Map stepped copper traces to longitude and latitude before tilting the board.
  function project(a,b,r=R,tilt=lean) {
    const loc=sin(b);
    if(r===R) switch(m){
      case 1:r*=.91+.07*cos(q*1.4+4*loc);break;
      case 2:a+=loc*.3*sin(q);break;
      case 3:a+=.4*loc*cos(1.72*q);break;
      case 4:r-=18*(.5+.5*sin(7*abs(b)-q*4));break;
      case 5:b*=.63+.17*sin(q*2);break;
      case 6:a+=q*(b>0?1:-1);break;
      case 7:a+=1.8*sin(3*b+q*2);r=71+15*cos(b*5);break;
      case 8:r=72+18*cos(a*4+q*2);break;
      case 9:r=75+17*sin(10*abs(b)-q*7);break;
      case 10:r=83+10*sin(9*a-q*6);break;
      case 11:b*=.79+.21*cos(q*5);a+=.41*sin(2*b+q*5);break;
      case 12:a-=.13*q;break;
      case 13:a+=b*.6;break;
      case 14:b*=.86;break;
    }
    const x=cos(a+turn)*cos(b)*r, y=sin(b)*r, z=sin(a+turn)*cos(b)*r;
    const v=.28*y+.96*z, h=.96*y-.28*z;
    return p(x*cos(tilt)-h*sin(tilt),x*sin(tilt)+h*cos(tilt),v);
  }
  glow([0,0],115,.31,-.32);
  glow([0,0],65,.32);
  glow([0,0],22,.41+e*.36,.22);
  const tracks=mini?4:5;
  for(let side=-1;side<=1;side+=2) for(let row=0;row<5;row++) {
    const sectors=8-row, length=tau/sectors, lat=.18+.262*row;
    for(let cell=0;cell<sectors;cell++) {
      const x=length*(cell+.29*row+.13*side);
      const drift=rand()>.5?1:-1, first=.22+.19*rand(), last=.62+.15*rand();
      const phase=rand(), hot=(cell*3+row)%4===1;
      const coord=m===12?(row+.5)/10*side+.5:m===13?cell/sectors:m===14?row/5:0;
      let signal=1;
      switch(m){
        case 3:signal=.21+1.6*(.5+.5*cos(x-.93*q))**6;break;
        case 4:signal=.32+1.4*(.5+.5*sin(row*1.6+q*4))**4;break;
        case 5:signal=.64+.54*side*sin(q*3);break;
        case 6:signal=.53+.71*((cell+row)%2);break;
        case 7:signal=.28+1.22*((cell+row+floor(q*6))%3===0);break;
        case 8:signal=.29+1.32*(.5+.5*cos(4*x+q*2))**3;break;
        case 9:signal=.25+1.65*(.5+.5*cos(row*1.23-6*q))**3;break;
        case 10:signal=.38+1.54*(.5+.5*cos(8*x-6*q))**3;break;
        case 11:signal=.74+.62*sin(q*5+x*2);break;
        case 12:case 13:case 14:signal=coord>scan?.09:scan-coord<.12?1.95:.9;break;
      }
      for(let i=0;i<tracks;i++) {
        const lane=(i+.5)/tracks-.5, u=x+.02+.054*rand(), v=x+length-.018-.081*rand();
        const a=x+length*(first-lane*drift*.18), b=x+length*(last+lane*drift*.18);
        const y=side*(lat+.164*lane), y2=y+side*drift*.074;
        const corners=[[u,y],[a,y],[a,y2],[b,y2],[b,y],[v,y]];
        const path=[];
        for(let j=0;j<5;j++) {
          const A=corners[j], B=corners[j+1], samples=j%2?1:3;
          for(let k=0;k<samples;k++) path.push(project(A[0]+(B[0]-A[0])*k/samples,A[1]));
        }
        path.push(project(v,y));
        const z=path[6][2]/R, front=.49+.42*z;
        const bright=hot && i===1 || i===0 && row%2===0;
        const width=bright?.79:.39, alpha=front*(bright?1.09:.50+.39*rand())*signal;
        line(path,width,alpha,bright?.28:-.18);
        if(bright) line(path,2.4,front*.13*signal);
        for(const q of [path[0],path.at(-1)]) {
          if(bright && z>-.1) {
            ctx.beginPath();
            ctx.arc(q[0],q[1],1.1,0,tau);
            ctx.lineWidth=.48;
            ctx.strokeStyle=rgb(.46);
            ctx.globalAlpha=Math.min(1,front*signal);
            ctx.stroke();
            ctx.globalAlpha=1;
          } else dot(q,.57,alpha,.26);
        }
        // A packet moves segment by segment without cutting across a bend.
        if(((cell+i+row)%4===0&&signal>.33)||signal>1.8) {
          const speed=m===1?.18:m===6?1.12:.36+phase*.25;
          const f0=m>=12?(q*1.84+i*.03)%1:(t*speed+phase+.073*i)%1;
          const s=(m===3 || (m===6&&side===1)?.999999*(1-f0):f0)*(path.length-1);
          const k=floor(s), f=s-k, A=path[k], B=path[k+1];
          const head=[A[0]+f*(B[0]-A[0]),A[1]+f*(B[1]-A[1])];
          line([...path.slice(Math.max(0,k-2),k+1),head],.97,front,.7);
          glow(head,signal>1.8?8:5,front*.62*signal,.1);
          dot(head,1.04,front*1.15,.94);
        }
      }
    }
  }
  // Two counter-rotating bands and the inclined relay beam.
  for(let belt=0;belt<3;belt++) {
    const count=belt===2?38:76, angle=belt===2?(m===3?q*.93:m===7?-q*1.4:-.95):0;
    function orbital(a,r) {
      return project(a,belt===2?0:belt?.032:-.032,r,lean+angle);
    }
    for(let i=0;i<count;i++) {
      const a=i*tau/count+(belt===1?-.38:.24)*t;
      const r=belt===2?103:91.5;
      const A=orbital(a,r), B=orbital(a+tau/count*(belt===2?1:.85),r);
      const light=.54+A[2]/233, signal=(.5+.5*cos(a*4-3*t))**5;
      line([A,B],belt===2?.48:1.48,light*(.63+.4*signal),.3);
      line([A,B],belt===2?2.5:5,.13*light);
      if(i%9===0 || signal>.9) {
        glow(A,7,light*.43);
        dot(A,.92,light,.89);
      }
    }
  }
  for(let i=0;i<(mini?390:1830);i++) {
    const a=rand()*tau, b=Math.asin(2*rand()-1);
    const r=i%9===0?94+rand()*16:70+rand()*9;
    const q=project(a-.33*t,b,r), f=.51+q[2]/228;
    dot(q,.2+.33*rand(),f*(.27+.55*rand()),abs(sin(a*8)));
    if(i%52===0) line([q,project(a-.075,b,r)],.37,.45*f,.39);
  }
}

function membrane(g) {
  const {ctx,t,e,mini,rand,p,dot,line,glow,rgb,core}=g;
  const {sin,cos,sqrt,PI,abs}=Math, tau=PI*2;
  const q=g.phase??t,m=mini?0:Math.max(0,['idle','listening','thinking','speaking','writing'].indexOf(g.mode))*3+(g.motion??1)-1;
  const scan=(q*.27)%1;
  const phase=t*.52, spin=t*.2, c=cos(spin), s=sin(spin);
  // Distort the whole shell in object space so folds remain continuous at the poles.
  function surface(a,b,layer,scale=1) {
    if(m===6)a+=Math.cos(layer*PI)*q*.86;
    if(m===7)a+=1.25*sin(b*3+q*2);
    if(m===13)a+=b*2.3;
    const x=cos(a)*cos(b), z=sin(a)*cos(b), y=sin(b);
    const u=sin(3.2*y+phase+1.8*z+layer*.39);
    const v=cos(3.4*x-2.2*z-phase*.86+layer*.53);
    const f=sin(x*5.4+2.1*y-1.5*z+phase*1.3);
    let d=81-layer*7+u*8+v*6+f*(3.7+e*4)+e*4.3;
    switch(m){
      case 1:d*=.89+.1*cos(q*1.4+layer);break;
      case 2:d+=8*sin(y*5+q);break;
      case 3:d-=28*(.5+.5*cos(3*x-q*2))**3;break;
      case 4:d=68+17*cos(12*y+4*q)+u*6-layer*4;break;
      case 5:d*=.93-.25*(x*cos(q)+z*sin(q))**4;break;
      case 6:d-=7*layer;break;
      case 7:d*=.84+.15*sin(4*y+q*2);break;
      case 8:d=71+16*sin(x*7+q)*sin(z*6-q)+9*cos(y*7)-layer*4;break;
      case 9:d=66+21*sin(9*y-q*6)+u*8-layer*3;break;
      case 10:d*=.78+.21*cos(5*q-layer*1.7);break;
      case 11:d=70+(12+7*e)*sin(7*a+q*6)*cos(b)**2+6*f-layer*4;break;
      case 12:d-=12*Math.exp(-((y+1-2*scan)**2)*30);break;
      case 13:d-=8*layer;break;
      case 14:d*=.86+.12*cos(layer*2-q);break;
    }
    const r=scale*Math.min(99,d);
    const X=r*(x+.134*u*z), Y=r*(y+.13*v*x+.078*f*z), Z=r*(z+.16*v*y);
    return p(c*X+s*Z,.935*Y+.355*(c*Z-s*X),.935*(c*Z-s*X)-.355*Y);
  }
  glow([0,0],111,.4,-.27);
  core(17);
  for(let i=0;i<(mini?23:55);i++) {
    const a=rand()*tau+phase*.2, b=Math.asin(2*rand()-1), l=rand()*2;
    const strand=[], bend=(rand()-.5)*1.15, seed=rand()*tau;
    for(let j=0;j<=14;j++) {
      const d=.105+.895*j/14;
      strand.push(surface(a+bend*(1-d)+.034*sin(d*12+seed+t),b+.11*sin(8*d+seed+t),l,d));
    }
    const strength=(.36+rand()*.44)*(.73+strand[14][2]/308);
    line(strand,.31,strength,.23);
    if(i%5===0) line(strand,1.7,.15*strength);
    const pos=(t*.34+seed)%1;
    const tip=strand[1+Math.floor(13*(m>=3&&m<=5?1-pos:pos))];
    dot(tip,.64,strength,.9);
    glow(tip,4,.47*strength);
  }
  // Catch grazing light where adjacent projected patches turn away from the viewer.
  for(let layer=2;layer>=0;layer--) {
    const rows=mini?20-layer*4:34-layer*11, columns=mini?32:54-layer*12;
    let previous, previousSide;
    for(let j=0;j<=rows;j++) {
      const latitude=(j/rows-.5)*PI, path=[], side=[];
      for(let k=0;k<=columns;k++) {
        const a=tau*k/columns;
        const b=latitude+.13*cos(latitude)*sin(3*a+.7*layer+phase+2*latitude);
        path.push(surface(a,b,layer));
      }
      const density=.88+.12*cos(latitude*17+phase*3);
      const coord=m===12?j/rows:m===14?(2-layer)/3:0;
      const factor=m===12||m===14?(coord<scan?1.2:.12):1;
      const light=(layer===0?.46:.24)*density*sqrt(abs(cos(latitude)))*factor;
      if(m===13){
        const k=Math.floor(scan*columns);
        line(path.slice(0,k+1),.78,light*1.45,.38);
        line(path.slice(k),.3,light*.35);
        dot(path[k],1.2,.95,.92);glow(path[k],6,.41);
      } else {
        line(path,mini?.6:.46,light,layer===1?-.29:.04);
        if(m===12&&Math.abs(coord-scan)<.018)line(path,1.91,.92,.87);
        if(m===14&&coord<=scan&&scan-coord<1/3)line(path,1.09,.62,.67);
      }
      if(previous) {
        ctx.beginPath();
        ctx.moveTo(path[0][0],path[0][1]);
        for(let k=1;k<=columns;k++) ctx.lineTo(path[k][0],path[k][1]);
        for(let k=columns;k>=0;k--) ctx.lineTo(previous[k][0],previous[k][1]);
        ctx.fillStyle=rgb(-.3);
        ctx.globalAlpha=(.027+.014*cos(17*latitude+phase*3))*factor;
        ctx.fill('evenodd');
        ctx.globalAlpha=1;
        const meridian=[];
        for(let k=0;k<columns;k++) {
          const A=path[k], B=path[k+1], C=previous[k];
          const normal=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
          side.push(normal);
          if(j>1 && j<rows && (normal*previousSide[k]<0 || k>0 && normal*side[k-1]<0)) {
            const q=normal*previousSide[k]<0?C:B;
            const highlight=layer===0?.67:.38;
            dot(q,.57,highlight,.38);
            if(k%2===0) glow(q,5.3,.37*highlight);
          }
          if(layer===0 && k%4===0 && j%2===0) meridian.push([A,C]);
        }
        for(const segment of meridian) line(segment,.25,.16,.35);
      }
      previous=path;
      previousSide=side;
    }
  }
  for(let i=0;i<(mini?630:1780);i++) {
    const a=rand()*tau, b=Math.asin(2*rand()-1), layer=rand()*2;
    const q=surface(a,b,layer,i%7?1+.012*rand():.17+.94*rand());
    const f=(.61+q[2]/245)*(.62+.38*sin(t*2.2+137*i));
    dot(q,.22+rand()*.44,f,.35);
    if(i%47===0) {
      glow(q,5.7,f*.66,.2);
      dot(q,.96,f+.24,.92);
    }
  }
}

function lattice(g) {
  const {ctx,t,e,mini,rand,p,dot,line,glow,rgb,core}=g;
  const {sin,cos,PI,sqrt,hypot}=Math, tau=2*PI;
  const q=g.phase??t,m=mini?0:Math.max(0,['idle','listening','thinking','speaking','writing'].indexOf(g.mode))*3+(g.motion??1)-1;
  const scan=(q*.32)%1;
  const phase=t*.29, c=cos(phase), s=sin(phase);
  const top=[0,-1,0], bottom=[0,1,0];
  const ring=(i,side)=>[2*cos(i*PI/5)/sqrt(5),side/sqrt(5),2*sin(i*PI/5)/sqrt(5)];
  const vertices=[], faces=[], edges=new Set(), lookup=new Map();
  // Barycentric subdivision of an icosahedron. Neighbouring facets share vertices.
  function facet(A,B,C) {
    const n=3;
    function vertex(u,v) {
      const V=A.map((x,j)=>x*(n-u-v)+B[j]*u+C[j]*v);
      const key=V.map(x=>Math.round(x*10000)).join(',');
      if(lookup.has(key)) return lookup.get(key);
      const id=vertices.length;
      lookup.set(key,id);
      const length=hypot(...V);
      const a=Math.atan2(V[2],V[0]), b=V[1]/length;
      let radius=85+3.3*sin(id*37+t)+e*4, twist=0;
      switch(m){
        case 1:radius*=.9+.09*cos(q*1.1);break;
        case 2:twist=b*.54*sin(q*.8+1.57);break;
        case 3:radius-=24*(.5+.5*cos(a-q*1.75))**5*(1-b*b);break;
        case 4:radius-=19*(.5+.5*cos(b*9+q*4));break;
        case 5:twist=.56*b*cos(q*2.1);radius*=.85+.13*Math.abs(b);break;
        case 6:twist=1.04*sin(3*b-q*1.9);break;
        case 7:radius=74+15*cos(4*a+q*2)*(1-b*b);break;
        case 8:radius=75+14*sin(q*3+id*3);twist=.12*cos(id+q*2);break;
        case 9:radius=76+14*sin(8*b-q*6);break;
        case 10:radius*=.84+.15*sin(q*5);break;
        case 11:radius=78+13*sin(6*a+q*6)*(1-b*b);break;
        case 12:twist=b*.3;break;
        case 13:twist=b*1.15;break;
        case 14:radius=79+7*cos(id*2.4);break;
      }
      const [x0,y,z0]=V.map(x=>radius*x/length);
      const x=x0*cos(twist)-z0*sin(twist),z=x0*sin(twist)+z0*cos(twist);
      vertices.push([x*c+z*s,.93*y+.367*(z*c-x*s),.93*(z*c-x*s)-.367*y]);
      return id;
    }
    for(let u=0;u<n;u++) for(let v=0;v<n-u;v++) {
      const a=vertex(u,v), b=vertex(u+1,v), d=vertex(u,v+1);
      faces.push([a,b,d]);
      if(u+v<n-1) faces.push([b,vertex(u+1,v+1),d]);
    }
  }
  for(let i=0;i<10;i+=2) {
    const a=ring(i,-1), b=ring(i+2,-1), c=ring(i+1,1), d=ring(i+3,1);
    facet(top,a,b);
    facet(a,b,c);
    facet(c,d,b);
    facet(c,d,bottom);
  }
  glow([0,0],118,.31,-.47);
  glow([0,0],61,.49+e*.2,.28);
  core(20);
  const nodes=vertices.map(v=>p(...v));
  for(let i=0;i<faces.length;i++) {
    const ids=faces[i], dice=rand(), shift=rand();
    if(dice<.14) continue;
    const face=ids.map(id=>nodes[id]);
    const depth=.6+(face[0][2]+face[1][2]+face[2][2])/637;
    const middle=ids.map(id=>vertices[id]);
    const x=middle[0][0]+middle[1][0]+middle[2][0],y=middle[0][1]+middle[1][1]+middle[2][1],z=middle[0][2]+middle[1][2]+middle[2][2];
    const azimuth=Math.atan2(z,x);
    const coord=m===12?.5+y/550:m===13?.5+azimuth/tau:i/faces.length;
    if(m>=12&&coord>scan) {
      line(face,.39,.18*depth,-.28,true);
      continue;
    }
    const hot=m>=12&&scan-coord<.065;
    if(hot){
      line(face,1.6,.91,.72,true);
      glow(face[1],10,.45,.19);
    }
    if(dice>.87) {
      const center=[0,1,2].map(k=>ids.reduce((sum,id)=>sum+vertices[id][k],0)/3);
      let expansion=1.109+shift*.064+.041*sin(1.36*t+i)+e*.009;
      if(m===3||m===5)expansion-=.57*((q*.46+shift)%1);
      if(m===4)expansion=1+.14*cos(q*4+y*.03);
      if(m===7)expansion=.87+.29*cos(azimuth*4+q*2);
      if(m===10)expansion=1.09+.32*(.5-.5*sin(q*5));
      if(m===11)expansion=.7+.45*((q*.94+shift)%1);
      if(m>=12)expansion=hot?1.16:1;
      const panel=ids.map((id,j)=>p(...center.map((v,k)=>
        v*(expansion+.074*sin(2*t+i+j*2.1))+(vertices[id][k]-v)*(.48+.29*shift))));
      line(panel,.6,.88*depth,.34,true);
      ctx.fillStyle=rgb(.08);
      ctx.globalAlpha=depth*(.09+.24*shift);
      ctx.fill();
      ctx.globalAlpha=1;
      line([panel[0],panel[1]],.85,depth,.8);
      glow(panel[0],6,.42*depth);
      continue;
    }
    if(dice>.78) {
      line(face,.28,.21*depth,-.11,true);
      ctx.fillStyle=rgb(-.07);
      ctx.globalAlpha=.12*depth;
      ctx.fill();
      ctx.globalAlpha=1;
    }
    for(let k=0;k<3;k++) {
      const a=ids[k], b=ids[(k+1)%3], key=a<b?a*128+b:b*128+a;
      if(edges.has(key)) continue;
      edges.add(key);
      if((key*17)%23<4) continue;
      const A=nodes[a], B=nodes[b], pulse=.5+.5*sin(2.6*t+key);
      const lum=.53+(A[2]+B[2])/382;
      line([A,B],1.04+.39*pulse,lum*(.68+.29*pulse),.01);
      line([A,B],.43,lum*.59,.62);
      if(key%7===0 || m===6&&key%3===0 || hot) {
        const h=(t*.51+key*.061)%1;
        const q=[A[0]+(B[0]-A[0])*h,A[1]+(B[1]-A[1])*h];
        dot(q,1.08,.93,.92);
        glow(q,5,.66);
      }
    }
  }
  for(let i=0;i<nodes.length;i++) {
    const v=nodes[i], light=.57+v[2]/201;
    dot(v,1.33,light,.87);
    glow(v,6.1,light*.55);
    if(i%4===0) line([v,nodes[(i+17)%nodes.length]],.31,.49*light,.23);
  }
  for(let i=0;i<(mini?310:1350);i++) {
    const a=rand()*tau+phase, h=rand()*2-1, r=i%6===0?92+rand()*21:rand()**.53*82;
    const d=r*sqrt(1-h*h), q=p(cos(a)*d,h*r,sin(a)*d);
    dot(q,.21+rand()*.36,.16+.5*rand(),.27);
    if(i%43===0) line([q,p(cos(a-.08)*d,h*r,sin(a-.08)*d)],.3,.4,.33);
  }
}
