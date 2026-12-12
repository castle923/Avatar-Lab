import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import * as icons from 'lucide';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read = name=>readFileSync(name,'utf8');
const write = (name,data)=>writeFileSync(name,data,'utf8');
const src = name=>read('src/'+name);
const modes=['idle','listening','thinking','speaking','writing'];
const names=['대기','듣기','생각','말하기','글 작성'];
const library={};
for(const group of ['core','organic','biolight','astral']){
  for(const [slug,rows] of Object.entries(JSON.parse(src('motions-'+group+'.json')))){
    if(library[slug] || rows.length!==5 || rows.some(row=>row.length!==3 || new Set(row).size!==3 ||
       row.some(label=>!label.trim() || label.length>7)))throw new Error('모션 목록 확인 필요 '+slug);
    library[slug]=Object.fromEntries(modes.map((key,j)=>[key,rows[j]]));
  }
}
const code='const motionLabels='+JSON.stringify(library)+';\n'+['engine','microphone','player','geometry','layers','kara','matter','organic','structure','biolight','mathematics','astral','portraits','catalog','export'].map(k=>src(k+'.js')).join('\n\n');
const {catalog,renderSource,defaults}=runInNewContext(code+'\n;({catalog,renderSource,defaults})');
if(catalog.length!==30 || new Set(catalog.map(m=>m.slug)).size!==30) throw Error('30개의 고유 모델이 필요합니다.');
if(Object.keys(library).length!==catalog.length || catalog.some(m=>!m.motions))throw Error('모션과 모델 간 연결 오류');
const guide=['# 모델별 모션 목록','','[캡슐 실험실](index.html)에서 모델을 고르고 반응 상태를 선택하세요. 각 칸의 동작은 왼쪽부터 `motion` 1, 2, 3에 해당합니다. 모델을 바꿔도 선택한 상태가 유지됩니다.','',
  '| 모델 | '+names.map((n,i)=>n+' `'+modes[i]+'`').join(' | ')+' |','|---|---|---|---|---|---|'];
for(const model of catalog) guide.push('| ['+model.id+' '+model.name+'](models/'+model.slug+'.html) | '+modes.map(k=>model.motions[k].join(' · ')).join(' | ')+' |');
write('MOTIONS.md',guide.join('\n')+'\n');
mkdirSync('models',{recursive:true});
for(const model of catalog){
  for (const type of ['html','js']) write('models/'+model.slug+(type==='html'?'.html':'.mjs'),renderSource(model,defaults(model),type));
}
const iconSet = new Set([...src('shell.html').matchAll(/data-i="(\w+)"/g)].map(m=>m[1]));
for(const i of ['Minimize','Play','Pause','Radio','Rows3','Check','Star','LayoutGrid','MicOff','X','AudioLines'])iconSet.add(i);
const symbols = Array.from(iconSet,k=>'<symbol id="i'+k+'" viewBox="0 0 24 24">'+icons[k].map(([tag,attributes])=>'<'+tag+' '+Object.entries(attributes).map(([a,v])=>a+'="'+v+'"').join(' ')+'/>').join('')+'</symbol>').join('');
// 내보낼 한 모델용 작업 영역도 같은 템플릿과 스타일을 사용합니다.
const workspace=src('shell.html').split('<section class="workspace">')[1].split('<section class="library">')[0]
  .split('<div class="actions">')[0]
  .replace(/^.*id="(?:prev|next|favorite)".*$/gm,'')
  .replace('id="hero"','id="avatar"').replace('class="settings"','id="settings" class="settings"');
const skin={
  html:'<svg xmlns="http://www.w3.org/2000/svg" class="sprite" aria-hidden="true"><defs>'+symbols+'</defs></svg>'+
    '<main id="workspace" class="workspace">'+workspace+'<p id="feedback" role="status"></p></section></main>',
  css:src('style.css').replace(/^@font-face.*$/gm,'')
    .replace(/\.library\{margin-top:clamp\(24px,[\s\S]*?(?=@media\(min-width:1580px\))/,'')
    .replace('url(assets/chamber-export.webp)','url(data:image/webp;base64,'+readFileSync('assets/chamber-export.webp').toString('base64')+')')
    .replaceAll(':root',':host').replaceAll('Pre,sans-serif','"Malgun Gothic",system-ui,sans-serif')
    .replaceAll('Orb,sans-serif','"Segoe UI",system-ui,sans-serif').replaceAll('Man,sans-serif','system-ui,sans-serif')
    .replaceAll('14px Man}', '14px system-ui}')+'\n'+src('player.css'),
  license:read('assets/lucide-LICENSE.txt').replaceAll('--','—')
};
const source=src('shell.html').replace('<!--icons-->',()=>symbols).replace('/*JS*/',()=>"'use strict';\n"+code+'\nconst capsuleSkin='+JSON.stringify(skin)+';\n'+src('app.js')).replace('/*CSS*/',()=>src('style.css'));
const licenses = ['pretendard','manrope','orbitron','lucide'].map(id=>read('assets/'+id+'-LICENSE.txt')).join('\n').replaceAll('--','—');
const result=source.replace(/url\(assets\/([a-z-]+)\.(woff2|png|webp)\)/g,(_,name,ext)=>'url(data:'+(ext==='woff2'?'font/woff2':'image/'+ext)+';base64,'+readFileSync('assets/'+name+'.'+ext).toString('base64')+')');
write('index.html',result+'\n<!--\n'+licenses+'\n-->\n');
// 저장소에서 생성하는 것과 같은 단독 파일 및 모듈 사용 예제입니다.
mkdirSync('examples',{recursive:true});
const exampleModel=catalog.find(m=>m.slug==='fennec');
const exampleSettings={...defaults(exampleModel),mode:'listening',motion:2,motions:{listening:2,writing:3},
  time:6.185,phase:1.24,yaw:-.28,pitch:.12,energy:.26,boost:0,autoplay:false,autoMic:false,capsule:true};
const exampleRenderer=runInNewContext(code+'\n;renderSource',{capsuleSkin:skin});
for(const [format,file] of [['html','fennec.html'],['js','fennec.mjs'],['use','fennec-example.html']]){
  write('examples/'+file,exampleRenderer(exampleModel,exampleSettings,format));
}
console.log(catalog.length+' avatars · '+Math.round(Buffer.byteLength(result)/1024)+' KB · index.html');
