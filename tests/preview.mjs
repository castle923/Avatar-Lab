// 선택한 다섯 반응을 실제 모델의 프레임으로 렌더링합니다. GIF 인코딩에는 FFmpeg가 필요합니다.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const {createCanvas,GlobalFonts}=createRequire(import.meta.url)('@napi-rs/canvas');
GlobalFonts.registerFromPath('assets/pretendard.woff2','Preview');
const models=[
  ['morpho','idle',1,'대기'],
  ['fennec','listening',2,'듣기'],
  ['ribbon','thinking',1,'생각'],
  ['companion','speaking',2,'말하기'],
  ['medusa','writing',1,'글 작성']
];
const jobs=new Map();
let key=0;
Object.assign(globalThis,{
  window:{devicePixelRatio:1},ResizeObserver:class{observe(){} disconnect(){}},
  requestAnimationFrame(fn){jobs.set(++key,fn);return key;},
  cancelAnimationFrame(id){jobs.delete(id)}
});
const tiles=[];
for(const [slug,mode,motion] of models) {
  const c=createCanvas(200,200);
  Object.assign(c,{clientWidth:200,clientHeight:200,addEventListener(){},removeEventListener(){}});
  const {mountAvatar,motionLabels}=await import('../models/'+slug+'.mjs');
  tiles.push([c,mountAvatar(c,{mode,motion,time:2.4}),motionLabels[mode][motion-1]]);
}
const canvas=createCanvas(1000,246), ctx=canvas.getContext('2d');
const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-video_size','1000x246','-framerate','15','-i','pipe:0','-filter_complex','[0:v]split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4','-loop','0','motion-demo.gif'],{windowsHide:true,stdio:['pipe','ignore','inherit']});
const closed=once(encoder,'close');
for(let frame=0;frame<90;frame++){
  const callbacks=Array.from(jobs.values());jobs.clear();
  callbacks.forEach(fn=>fn(100+frame*1000/15));
  ctx.fillStyle='#070c12';ctx.fillRect(0,0,1000,246);
  for(const [i,[c,,label]] of tiles.entries()){
    const x=i*200;
    ctx.fillStyle='#0f1822';ctx.beginPath();ctx.roundRect(x+4,4,192,238,12);ctx.fill();
    ctx.drawImage(c,x+4,5,192,192);
    ctx.textAlign='center';
    ctx.font='bold 19px Preview, "Malgun Gothic", sans-serif';ctx.fillStyle='#ecf6ff';
    ctx.fillText(models[i][3],x+100,207);
    ctx.font='14px Preview, "Malgun Gothic", sans-serif';ctx.fillStyle='#7edfe7';
    ctx.fillText(label,x+100,229);
  }
  if(frame===20 && process.argv.includes('--sample')) {
    const {writeFileSync}=await import('node:fs');
    writeFileSync('tests/preview-sample.png',canvas.toBuffer('image/png'));
  }
  if(!encoder.stdin.write(Buffer.from(canvas.data())))await once(encoder.stdin,'drain');
}
tiles.forEach(([,a])=>a.destroy());
encoder.stdin.end();
const [status]=await closed;
if(status!==0)throw Error('FFmpeg '+status);
console.log('motion-demo.gif · 90 frames');
