// 정이십면체의 면을 분할해 서로 다른 속도로 회전하는 신경망을 만듭니다.
function geodesic({t,e,p,dot,line,glow,core,mode,motion:m,phase:f}) {
  const {sin,cos,hypot,PI} = Math;
  const u=(1+Math.sqrt(5))/2;
  const vertices=[];
  for(const a of [-1,1]) for(const b of [-u,u]) vertices.push([0,a,b],[a,b,0],[b,0,a]);
  const adjacent=(v,w)=>hypot(v[0]-w[0],v[1]-w[1],v[2]-w[2])<2.01;
  const faces=[];
  for (const [i,a] of vertices.entries()) for (let j=i+1;j<12;j++) for(let k=j+1;k<12;k++) {
    const b=vertices[j], c=vertices[k];
    if(adjacent(a,b)&&adjacent(a,c)&&adjacent(b,c))faces.push([a,b,c]);
  }
  const listen=mode==='listening', talk=mode==='speaking', think=mode==='thinking', write=mode==='writing';
  const gate=a=>(.5+.5*cos(a))**7;
  function sphere(n,r,w,tilt){
    const band=n===5?0:n===3?1:2;
    if(think) {
      if(m===1)w+=(band===1?-1:1)*f*.83;
      if(m===2){tilt=band*PI/3+f*.8;w=.28*f}
      if(m===3){w=f*.61;tilt=.58; r+=9*cos(f*2+band*2)}
    }else if(mode==='idle'){
      if(m===1)r+=4*sin(f*1.46+band);
      if(m===2)tilt+=.53*sin(.8*f+band);
      if(m===3)w+=.25*sin(f*.68);
    }else if(write){w=.12*f;tilt=.31+band*.2}
    const c=cos(w), s=sin(w), ct=cos(tilt), st=sin(tilt);
    let lift=0, faceLight=0;
    function vertex(a,b,d,i,j){
      const q=a.map((x,k)=>((n-i-j)*x+i*b[k]+j*d[k])/n);
      const mag=hypot(...q);
      const planar=mode==='idle'&&m===3?.5+.5*cos(f*1.3):think&&m===3?.85:0;
      let radius=r+lift;
      if(listen && m===2)radius-=19*gate(q[0]*1.4+2.05+sin(f));
      if(talk && m===2)radius+=e*16*sin(q[1]*4-f*7);
      const [x,y,z]=q.map(v=>v*radius*((1-planar)/mag+planar/hypot(1,u)));
      const z1=z*c-x*s;
      return p(c*x+s*z,ct*y-st*z1,ct*z1+st*y);
    }
    for(const [index,[a,b,d]] of faces.entries()) {
      const longitude=Math.atan2(a[2]+b[2]+d[2],a[0]+b[0]+d[0]);
      const latitude=(a[1]+b[1]+d[1])*.28;
      const pen=f*(m===1?3.4:m===2?2.1:1.65);
      const lane=(index+(m===1?0:band*3))%(m===1?20:m===2?10:5);
      const age=(pen-lane+20)%(m===1?20:m===2?10:5);
      if(listen){
        faceLight=m===1?gate(band*2.1-f*3):m===2?gate(longitude-PI+.45*sin(f)):gate(3*latitude+f*3);
        lift=m===2?0:-faceLight*(9+e*10);
      }else if(talk){
        faceLight=m===1?gate(band*2.1+f*5):m===2?gate(latitude*5-f*7):gate(index*2.4+f*5);
        lift=m===2?0:faceLight*(7+13*e)+(m===1?7*e*cos(2*latitude+f*5):0);
      }else if(think){
        faceLight=m===1?gate(longitude*2-f*4):m===2?gate(latitude*3+longitude*2+f*3):gate(band*2+f*4);
        lift=m===2?faceLight*12:0;
      }else if(write){faceLight=Math.max(0,1-age*.42);lift=faceLight*8}
      else if(m===2){faceLight=gate(longitude+f);lift=faceLight*5}
      const grid=[];
      for(let i=0;i<=n;i++){
        grid.push([]);
        for(let j=0;j<=n-i;j++) {
          const v=vertex(a,b,d,i,j);
          grid[i].push(v);
          const k=.55+.42*v[2]/r;
          const pulse=.66*(.5+.5*sin(t*3.5+v[1]*.073))**7+faceLight;
          for (const edge of [grid[i][j-1],grid[i-1]?.[j],grid[i-1]?.[j+1]]) if(edge)
            line([v,edge],.38+.62*faceLight,.06+k*(.4+pulse*.33),.04+.45*faceLight);
          dot(v,.46+.48*k+.33*pulse,.31+.67*k,.58);
          if (pulse>.47) glow(v,4,pulse*k*.44);
        }
      }
      if((think || (talk && m!==2)) && faceLight>.16){
        const contour=[...grid[0],...grid.slice(1).map(row=>row.at(-1)),...grid.slice(0,-1).reverse().map(row=>row[0])];
        line(contour,1.6,.9*faceLight,.56);
        const target=contour[Math.floor((f*.8%1)*(contour.length-1))];
        glow(target,10,faceLight*.76);dot(target,1.85,faceLight,.8);
      }
      if(write && age<1.7){
        const route=m===1?[...grid[0],...grid.slice(1).map(row=>row.at(-1)),...grid.slice(0,-1).reverse().map(row=>row[0])]:
          m===2?grid.flatMap((row,i)=>i%2?row.slice().reverse():row):
          [grid[0][0],grid[n][0],grid[0][n],grid[0][0],grid[1][1]];
        const end=(route.length-1)*Math.min(.999,age), i=Math.floor(end);
        const q=route[i].map((x,k)=>x+(route[i+1][k]-x)*(end-i));
        line([...route.slice(0,i+1),q],1.7,Math.min(1,1.7-age),.76);
        dot(q,1.9,1,1);glow(q,8,.8);
      }
    }
  }
  sphere(5,93,t*.14,.42+.4*sin(t*.21));
  sphere(3,63,-t*.28,PI*.25+t*.2);
  sphere(2,38,t*.41,.82-t*.26);
  core(15+(talk?11:3)*e);
}

// 시선과 눈꺼풀이 개별 주기로 움직이는 동반자 모드
function companion({ctx,t,e,rgb,p,dot,line,glow,mode,motion:m,phase:f}) {
  const {sin,cos,PI,max,abs}=Math;
  ctx.save();
  ctx.beginPath();ctx.arc(0,0,92,0,2*PI);ctx.clip();
  ctx.globalCompositeOperation='source-over';
  const sphere=ctx.createRadialGradient(-13,-18,3,0,0,93);
  sphere.addColorStop(0,'#0e2c35');sphere.addColorStop(.58,'#08202a');
  sphere.addColorStop(.92,'#07161d');sphere.addColorStop(1,rgb(-.7));
  ctx.fillStyle=sphere;ctx.fillRect(-95,-95,190,190);
  ctx.globalCompositeOperation='lighter';
  const hues=[rgb(.05),'#384cf9','#ff795a',rgb(-.15),'#4283fb'];
  for(let j=0;j<5;j++){
    ctx.save();
    ctx.rotate(j*1.2566+.37*t+.42*sin(j+t*.38));
    ctx.translate(5,100-16*sin(t*.7+2*j)-e*8);
    ctx.scale(1,.55+.23*cos(j+.47*t));
    const grad=ctx.createRadialGradient(0,0,0,0,0,104);
    grad.addColorStop(0,hues[j]);grad.addColorStop(1,'transparent');
    ctx.fillStyle=grad;ctx.globalAlpha=.97;ctx.fillRect(-111,-111,222,222);
    ctx.restore();
  }
  const dir=p(0,0,48), blink=1-max(0,cos(1.85*t))**120;
  const gaze=a=>Math.tanh(sin(a)*3.1);
  let x=dir[0]*.55, y=dir[1]*.47-5, h=16, spacing=16, roll=0, smile=false;
  const page=f*(m===1?1.32:m===2?.64:.92), step=page%1, row=Math.floor(page)%3;
  const nod=max(0,cos(f*3.7))**5;
  if(mode==='idle'){
    if(m===1){x+=12*gaze(t*.86);y+=4*cos(t*1.21)}
    if(m===2){h=6+6*sin(f*1.7);y+=8+4*cos(f*1.7);roll=.16*cos(f*.95)}
    if(m===3){x+=9*cos(f*1.8);y+=6*sin(f*1.8);smile=true}
  }else if(mode==='listening'){
    h=20+5*e;spacing=18;
    if(m===1){roll=-.24+.07*sin(f*1.4);x-=14+6*e;y-=6}
    if(m===2){y+=11*nod-3;x+=3*gaze(f*.75);h-=9*nod}
    if(m===3){x+=22*gaze(f*1.79);roll=.2*gaze(f*1.79);h+=3*cos(f*3)}
  }else if(mode==='thinking'){
    if(m===1){x+=14*gaze(f*.91);y-=14+3*sin(f*2);roll=-.18}
    if(m===2){x+=13*cos(f*2.2);y+=12*sin(f*2.2);spacing=13}
    if(m===3){x-=7;y-=6;h=10+3*cos(f*2);roll=.27+.09*cos(f*2)}
    for(let j=0;j<3;j++){
      const a=f*2.2+j*PI*2/3;
      const q=m===2?[42*cos(a),42*sin(a)]:m===1?[15+j*13,-44-6*j-4*sin(f*4-j)]:[34+j*10,-33+6*cos(f*4-j)];
      const r=1.3+2.3*(.5+.5*cos(f*5-j*2));
      glow(q,10,.6);dot(q,r,1,.89);
    }
  }else if(mode==='speaking'){
    if(m===1){y-=6*e;spacing=16+e*2}
    if(m===2){smile=true;roll=.12*sin(f*4);y-=8*e}
    if(m===3){x+=9*gaze(f*1.8);y+=cos(f*6)*4;h+=e*6}
  }else{
    x+=(step-.5)*(m===1?31:46);
    y+=6+row*3+(m===1?2*abs(sin(page*PI*7)):sin(page*21)*2);
    h=12;roll=.13*(step-.5);spacing=14;
    // 시선과 같은 속도로 손글씨, 키 입력 또는 줄 단위 기록을 진행합니다.
    for(let j=0;j<=row;j++){
      const end=j===row?step:1, height=28+j*10;
      let tip;
      if(m===1){
        for(let i=0;i<=Math.min(8,Math.floor(end*9));i++){
          tip=[-34+i*8.5,height];
          line([tip,[tip[0]+4,height]],3,.8,.6);
        }
      }else{
        const points=Array.from({length:66},(_,i)=>{
          const u=end*i/65;
          return [-36+u*72+(m===2?3.1*sin(u*29):0),height+(m===2?3.3*sin(u*29+1)+sin(u*52):0)];
        });
        tip=points.at(-1);
        line(points,m===2?1.6:2.5,.8,.64);
      }
      if(j===row){
        glow(tip,10,.79);dot(tip,2,1,1);
        if(m===3)line([[tip[0],height-4],[tip[0],height+4]],1.4,.98,1);
      }
    }
  }
  ctx.rotate(roll);
  for (const side of [-1,1]) {
    const u=x+side*spacing;
    const wink=mode==='thinking' && m===3 && side===1;
    const height=max(1.7,h*blink*(wink?.32:1));
    if(smile) {
      line(Array.from({length:13},(_,i)=>[u+i-6,y-(1-((i-6)/6)**2)*height*.39]),4.5,1,1);
      glow([u,y+11],12,.45,.3);
    }else{
      ctx.fillStyle='white';
      ctx.beginPath();ctx.roundRect(u-3.4,y-height/2,6.8,height,3.4);ctx.fill();
    }
    glow([u,y],17,.23,.68);
  }
  if(mode==='speaking'){
    const cy=y+23, voice=.1+.9*e;
    if(m===3) {
      for(let j=-3;j<=3;j++){
        const dy=1+(2+voice*9)*(.5+.5*sin(j*1.55+f*14));
        line([[x+j*4,cy-dy],[x+j*4,cy+dy]],2.6,1,.93);
      }
    }else{
      const w=m===1?4+5*voice:11, open=1.5+voice*10;
      ctx.beginPath();ctx.moveTo(x-w,cy);
      ctx.quadraticCurveTo(x,cy+(m===1?-open:3),x+w,cy);
      ctx.quadraticCurveTo(x,cy+open*1.64,x-w,cy);ctx.fillStyle='#edffff';ctx.fill();
    }
    glow([x,cy],20,.21+.35*voice);
  }
  ctx.restore();
}
