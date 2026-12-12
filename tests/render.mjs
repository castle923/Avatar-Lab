// 모델별 독립 실행 코드, 애니메이션, 상태 변경 및 이벤트 정리를 실제 Canvas에서 검증합니다.
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const {createCanvas,GlobalFonts}=createRequire(import.meta.url)('@napi-rs/canvas');
const catalog=readFileSync('src/catalog.js','utf8');
const names=[...catalog.matchAll(/^  \[(\w+),/gm)].map(m=>m[1]);
assert.equal(names.length,30);
assert.equal(readdirSync('models').filter(name=>/\.(html|mjs)$/.test(name)).length,names.length*2);
const atlas=createCanvas(1440,264*Math.ceil(names.length/6));
const brush=atlas.getContext('2d');
GlobalFonts.registerFromPath('assets/manrope.woff2','Manrope');
brush.fillStyle='#060b11';brush.fillRect(0,0,atlas.width,atlas.height);
const modes=['idle','listening','thinking','speaking','writing'];
GlobalFonts.registerFromPath('assets/pretendard.woff2','Preview');
const ko=['대기','듣기','생각','말하기','글 작성'];
const groups=Array.from({length:5},()=>createCanvas(1100,1380));
const motionSheet=createCanvas(1200,792);
const sheet=motionSheet.getContext('2d');
sheet.fillStyle='#070c12';sheet.fillRect(0,0,1200,792);
const fps=new Map();
let id=0;
const environment={
  window:{devicePixelRatio:1},ResizeObserver:class{observe(){} disconnect(){}},
  requestAnimationFrame(fn){fps.set(++id,fn);return id;},
  cancelAnimationFrame(key){fps.delete(key)}
};
Object.assign(globalThis,environment);
const step=time=>{const tasks=[...fps.values()];fps.clear();tasks.forEach(f=>f(time));};
const hashes=new Set();
const digest=c=>createHash('sha256').update(c.toBuffer('image/png')).digest('hex');
for(const [i,name] of names.entries()){
  const module=await import('../models/'+name+'.mjs');
  assert.deepEqual(Object.keys(module.motionLabels),modes);
  for(const labels of Object.values(module.motionLabels))assert.equal(new Set(labels).size,3);
  const html=readFileSync('models/'+name+'.html','utf8');
  const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  assert.ok(js.includes('function '+name+'('));
  assert.ok(!/\b(?:fetch|import)\s*\(/.test(js));
  const c=createCanvas(460,460);
  const events=new Map();
  Object.assign(c,{clientWidth:460,clientHeight:460,addEventListener(k,v){events.set(k,v)},removeEventListener(k){events.delete(k)},setPointerCapture(){}});
  const el=runInNewContext(js+'\n;avatar',{...environment,document:{getElementById(){return c;}}});
  step(100);const first=digest(c);step(146);assert.notEqual(first,digest(c),name+' must animate');
  el.destroy();assert.equal(fps.size,0);assert.equal(events.size,0);
  const widget=module.mountAvatar(c,{autoplay:false});
  assert.equal(digest(c),first,name+' HTML and module output mismatch');
  hashes.add(first);
  widget.destroy();
  const demo=module.mountAvatar(c,{time:2.4,autoplay:false});
  const x=i%6*240,y=Math.floor(i/6)*264;
  brush.fillStyle='#0e1621';brush.beginPath();brush.roundRect(x+5,y+5,230,254,15);brush.fill();
  brush.drawImage(c,x+5,y+1,230,230);
  brush.font='bold 16px Manrope, sans-serif';
  brush.fillStyle='#8eabbf';brush.textAlign='left';brush.fillText(String(i+1).padStart(2,'0'),x+20,y+32);
  brush.font='bold 18px Manrope, sans-serif';brush.fillStyle='#e7f1fc';brush.textAlign='center';
  brush.fillText(name==='kara'?'K.A.R.A':name.toUpperCase(),x+120,y+239);
  const base=digest(c);
  demo.set({color:'#27caff',mode:'speaking',level:.84,labels:true,layers:{inputs:0,outputs:1}});
  const speaking=digest(c);
  assert.notEqual(base,speaking);
  events.get('pointerdown')({button:0,pointerId:1,clientX:70,clientY:25});
  events.get('pointermove')({pointerId:1,clientX:130,clientY:60});
  assert.notEqual(speaking,digest(c));
  demo.resetView(); assert.equal(digest(c),speaking);
  demo.play();step(500);demo.pause();demo.destroy();
  assert.equal(fps.size,0);assert.equal(events.size,0);
  const sample=createCanvas(248,248);
  Object.assign(sample,{clientWidth:248,clientHeight:248,addEventListener(){},removeEventListener(){}});
  const variants=new Set();
  for (const [k,mode] of modes.entries()) {
    for(const motion of [1,2,3]){
      const animation=module.mountAvatar(sample,{mode,motion,autoplay:false,time:2.4,level:.55,speed:4});
      const sig=()=>createHash('sha256').update(sample.getContext('2d').getImageData(0,0,248,248).data).digest('hex');
      const staticFrame=sig();
      animation.play();step(1000);step(1070);step(1140);
      const next=sig();
      assert.notEqual(staticFrame,next,name+' '+mode+' '+motion+' must move');
      variants.add(next);
      const label=ko[k]+'  ·  '+module.motionLabels[mode][motion-1];
      if(motion===1){
        const panel=groups[Math.floor(i/6)].getContext('2d'),x=k*220,y=i%6*230;
        panel.fillStyle='#070c12';panel.fillRect(x,y,220,230);
        panel.fillStyle='#0f1822';panel.beginPath();panel.roundRect(x+4,y+4,212,222,14);panel.fill();
        panel.drawImage(sample,x+12,y+1,196,196);
        panel.textAlign='left';panel.font='bold 12px Manrope, sans-serif';
        panel.fillStyle='#91a7be';panel.fillText(name==='kara'?'K.A.R.A':name.toUpperCase(),x+14,y+24);
        panel.textAlign='center';panel.fillStyle='#e4efff';
        panel.font='bold 15px Preview, "Malgun Gothic", sans-serif';panel.fillText(label,x+110,y+208);
      }
      if(name==='ribbon'){
        const x=k*240,y=(motion-1)*264;
        sheet.fillStyle='#0f1822';sheet.beginPath();sheet.roundRect(x+5,y+5,230,254,14);sheet.fill();
        sheet.drawImage(sample,x+5,y+1,230,230);
        sheet.font='bold 16px Preview, "Malgun Gothic", sans-serif';sheet.fillStyle='#deedfa';sheet.textAlign='center';
        sheet.fillText(label,x+120,y+239);
      }
      animation.destroy();
    }
  }
  assert.equal(variants.size,15,name+' needs 15 distinct motions');
  assert.equal(fps.size,0);
  console.log(name+'  HTML / module / motion / input / drag / destroy  OK');
}
assert.equal(hashes.size,names.length);
writeFileSync('models-preview.png',atlas.toBuffer('image/png'));
const added=createCanvas(1440,528);
added.getContext('2d').drawImage(atlas,0,792,1440,528,0,0,1440,528);
writeFileSync('new-models.png',added.toBuffer('image/png'));
writeFileSync('motions-preview.png',motionSheet.toBuffer('image/png'));
groups.forEach((group,i)=>writeFileSync('states-'+(i+1)+'.png',group.toBuffer('image/png')));
console.log('PASS · '+names.length+' unique renders, '+names.length*2+' runnable implementations, '+names.length*15+' motion checks');
