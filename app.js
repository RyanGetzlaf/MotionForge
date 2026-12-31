(function(){
'use strict';
const M=window.MotionForge,I=window.MotionForgeI18n,$=id=>document.getElementById(id),canvas=$('preview'),ctx=canvas.getContext('2d');
const duration=4,prefersReduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let settings=M.config({id:'neon'}), time=0, playing=!prefersReduced.matches, busy=false, last=performance.now(), raf=0,lastMain=0,lastThumb=0,hoverCard=null,hoverStart=0,lastPointer=0;
const stage=$('stage'),rail=$('presets');
const fieldIds=['speed','intensity','seed','color'];
let language='en',statusKey='ready',statusDetail='';
try{if(localStorage.getItem('motionforge.language')==='ru')language='ru'}catch(_){}
const tr=(key,detail='')=>I.text(language,key,detail);
function status(key,detail=''){statusKey=key;statusDetail=detail;$('status').textContent=tr(key,detail);}
function applyLanguage(locale){
 language=locale==='ru'?'ru':'en';document.documentElement.lang=language;document.title=tr('title');
 try{localStorage.setItem('motionforge.language',language)}catch(_){}
 for(const el of document.querySelectorAll('[data-i18n]'))el.textContent=tr(el.dataset.i18n);
 for(const el of document.querySelectorAll('[data-aria]'))el.setAttribute('aria-label',tr(el.dataset.aria));
 for(const el of document.querySelectorAll('[data-placeholder]'))el.placeholder=tr(el.dataset.placeholder);
 for(const b of document.querySelectorAll('[data-lang]'))b.setAttribute('aria-pressed',String(b.dataset.lang===language));
 for(const b of document.querySelectorAll('[data-preset]')){const p=M.PRESETS.find(x=>x.id===b.dataset.preset);b.querySelector('small').textContent=language==='ru'?p.ru:I.presetCategory(language,p);}
 status(statusKey,statusDetail);sync();playbackState();
}
function view(){M.render(ctx,settings,time);$('timeline').value=String(time);$('timecode').textContent='00:'+String(Math.floor(time)).padStart(2,'0')+' / 00:04';}
function playbackState(){$('play').dataset.playing=String(playing);$('play').setAttribute('aria-label',tr(playing?'pause':'play'));}
function sync(){
 const p=M.PRESETS.find(x=>x.id===settings.id);$('preset-name').textContent=p.name;$('preset-desc').textContent=I.presetDesc(language,p);$('scene-index').textContent=String(M.PRESETS.indexOf(p)+1).padStart(2,'0');
 for(const id of fieldIds)$(id).value=String(settings[id]);$('labels').checked=settings.labels;
 $('speed-value').textContent=settings.speed.toFixed(2)+'×';$('intensity-value').textContent=Math.round(settings.intensity*100)+'%';$('color-value').textContent=settings.color.toUpperCase();
 for(const b of document.querySelectorAll('[data-format]'))b.setAttribute('aria-pressed',String(b.dataset.format===settings.format));
 for(const b of document.querySelectorAll('[data-preset]')){let distance=M.PRESETS.findIndex(x=>x.id===b.dataset.preset)-M.PRESETS.indexOf(p);b.setAttribute('aria-pressed',String(distance===0));b.style.setProperty('--angle',Math.max(-16,Math.min(16,distance*4))+'deg');}
 stage.dataset.format=settings.format;stage.style.setProperty('--scene-light',settings.color);syncWings(p);
 const [w,h]=M.dimensions(settings.format);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 $('res-label').textContent=w+' × '+h;canvas.setAttribute('aria-label',p.name+' — '+I.presetDesc(language,p)+' — '+w+' × '+h);view();
}
function tick(now){const elapsed=Math.min((now-last)/1000,.15);last=now;
 if(playing&&!busy){time=(time+elapsed)%duration;if(now-lastMain>=31){view();lastMain=now}}
 if(hoverCard&&!busy&&!prefersReduced.matches&&now-lastThumb>=84){renderThumbnail(hoverCard,1.3+((now-hoverStart)/1000)%duration);lastThumb=now}
 raf=requestAnimationFrame(tick);
}
function play(v){playing=v;playbackState();last=performance.now();}
function positionSelected(animate=true){
 const selected=rail.querySelector('[aria-pressed="true"]');if(!selected||selected.hidden)return;
 const a=rail.getBoundingClientRect(),b=selected.getBoundingClientRect();
 rail.scrollTo({left:Math.max(0,rail.scrollLeft+b.left-a.left+(b.width-a.width)/2),behavior:animate&&!prefersReduced.matches?'smooth':'auto'});
}
function select(id){
 if(busy)return;stopHover();settings=M.config({id,format:settings.format,seed:settings.seed,labels:settings.labels});time=0;status('ready');sync();positionSelected();
 if(!prefersReduced.matches&&typeof canvas.animate==='function'){
  canvas.getAnimations().forEach(a=>a.cancel());canvas.animate([{opacity:.78,transform:'scale(.987)'},{opacity:1,transform:'scale(1)'}],{duration:230,easing:'cubic-bezier(.15,.85,.3,1)'});
 }
}
function thumbnailPreset(el){return el.dataset.preset||el.dataset.scene}
function renderThumbnail(el,seconds=1.9){const id=thumbnailPreset(el);if(!id)return;const thumb=el.querySelector('canvas');if(thumb)M.render(thumb,M.config({id,format:'9:16',labels:false}),seconds)}
function stopHover(){if(hoverCard){renderThumbnail(hoverCard);hoverCard=null}}
function hoverBindings(el){
 const start=e=>{if(prefersReduced.matches||busy||e.pointerType==='touch')return;if(hoverCard!==el)stopHover();hoverCard=el;hoverStart=performance.now();lastThumb=0};
 const end=()=>{if(hoverCard===el)stopHover()};
 el.addEventListener('pointerenter',start);el.addEventListener('pointerleave',end);el.addEventListener('focus',start);el.addEventListener('blur',end);
}
function syncWings(p){
 const i=M.PRESETS.indexOf(p);
 for(const [dir,offset] of [['prev',-1],['next',1]]){
  const b=document.querySelector('[data-wing="'+dir+'"]'),neighbor=M.PRESETS[(i+offset+M.PRESETS.length)%M.PRESETS.length];
  const changed=b.dataset.scene!==neighbor.id;b.dataset.scene=neighbor.id;b.querySelector('.wing-name').textContent=neighbor.name;b.setAttribute('aria-label',tr(dir==='prev'?'previous':'next')+': '+neighbor.name);
  if(changed)renderThumbnail(b);
 }
}
function buildCatalog(){
 const container=rail;M.PRESETS.forEach((p,i)=>{
 const b=document.createElement('button');b.className='preset';b.dataset.preset=p.id;b.type='button';b.setAttribute('aria-pressed',String(p.id===settings.id));b.dataset.search=(p.name+' '+p.ru+' '+p.category+' '+p.desc).toLowerCase();
 const thumb=document.createElement('canvas');thumb.width=132;thumb.height=176;thumb.setAttribute('aria-hidden','true');
 const preview=document.createElement('div');preview.className='preset-image';const index=document.createElement('span');index.className='preset-index';index.textContent=String(i+1).padStart(2,'0');index.setAttribute('aria-hidden','true');preview.append(thumb,index);
 const label=document.createElement('div'),strong=document.createElement('strong'),small=document.createElement('small');label.className='preset-label';strong.textContent=p.name;small.textContent=language==='ru'?p.ru:I.presetCategory(language,p);label.append(strong,small);b.append(preview,label);b.addEventListener('click',()=>select(p.id));container.append(b);renderThumbnail(b,p.id==='sparks'?2.0:1.9);hoverBindings(b)
 });
}
function filter(){let q=$('search').value.trim().toLowerCase(),found=0;for(const b of document.querySelectorAll('[data-preset]')){let visible=b.dataset.search.includes(q);b.hidden=!visible;if(visible)found++}$('empty').hidden=found>0;$('match-count').textContent=String(found);if(q)rail.scrollLeft=0;else positionSelected(false)}
function download(blob,name){if(!blob)throw new Error(tr('noData'));const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);}
function fileName(ext){return 'motionforge-'+settings.id+'-'+settings.format.replace(':','x')+'.'+ext;}
function pngBlob(target){return new Promise((resolve,reject)=>target.toBlob(b=>b?resolve(b):reject(new Error('Canvas export failed')),'image/png'))}
async function exportPNG(){try{view();download(await pngBlob(canvas),fileName('png'));status('pngSaved')}catch(e){status('pngError',e.message)}}
function exportJSON(){download(new Blob([JSON.stringify(settings,null,2)+'\n'],{type:'application/json'}),fileName('json'));status('jsonSaved');}
function supportedType(){if(!window.MediaRecorder||typeof canvas.captureStream!=='function')return null;for(const t of ['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm']){if(MediaRecorder.isTypeSupported(t))return t}return null;}
function setBusy(v){if(v)stopHover();busy=v;for(const el of document.querySelectorAll('button,input')){el.disabled=v}document.body.setAttribute('aria-busy',String(v));}
async function exportVideo(){
 if(busy)return;
 const type=supportedType();
 if(!type){await exportPNG();status('webmUnsupported');return}
 const snapshot=M.config(settings),name=fileName('webm'),previousTime=time,previousPlaying=playing;
 setBusy(true);play(false);time=0;view();let stream,recorder,frameTimer;
 try{
  stream=canvas.captureStream(30);
  recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:3400000});
  const chunks=[];const completed=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data.size>0)chunks.push(e.data)};recorder.onstop=()=>resolve(new Blob(chunks,{type:'video/webm'}));recorder.onerror=e=>reject(e.error||new Error('MediaRecorder error'))});
  recorder.start(250);
  const begin=performance.now();let lastFrame=-1;
  await new Promise(resolve=>{const pump=()=>{const passed=(performance.now()-begin)/1000;let frame=Math.min(119,Math.floor(passed*30));if(frame!==lastFrame){lastFrame=frame;M.render(ctx,snapshot,frame/30);$('timeline').value=String(frame/30);$('timecode').textContent='00:'+String(Math.floor(frame/30)).padStart(2,'0')+' / 00:04';status('videoProgress',Math.min(99,Math.floor(frame/120*100)));}if(passed>=duration){resolve();return}frameTimer=requestAnimationFrame(pump)};pump()});
  recorder.stop();const blob=await completed;if(blob.size<1000)throw new Error(tr('emptyRecording'));download(blob,name);status('webmSaved');
 }catch(e){if(recorder&&recorder.state!=='inactive')try{recorder.stop()}catch(_){};try{download(await pngBlob(canvas),fileName('png'));status('webmFallback',e.message)}catch(f){status('exportError',f.message)}}
 finally{if(frameTimer)cancelAnimationFrame(frameTimer);if(stream)stream.getTracks().forEach(t=>t.stop());setBusy(false);time=previousTime;play(previousPlaying);sync()}
}
async function importJSON(file){
 if(!file)return;try{if(file.size>100000)throw new Error(tr('tooLarge'));const data=JSON.parse(await file.text());if(data?.version!==1||!M.PRESETS.some(p=>p.id===data.id))throw new Error(tr('badPreset'));settings=M.config(data);time=0;sync();status('imported')}catch(e){status('importError',e.message)}finally{$('import').value=''}
}
buildCatalog();applyLanguage(language);positionSelected(false);
for(const b of document.querySelectorAll('[data-wing]')){hoverBindings(b);b.addEventListener('click',()=>select(b.dataset.scene))}
for(const [id,dir] of [['rail-prev',-1],['rail-next',1]])$(id).addEventListener('click',()=>rail.scrollBy({left:dir*rail.clientWidth*.72,behavior:prefersReduced.matches?'auto':'smooth'}));
stage.addEventListener('pointermove',e=>{if(prefersReduced.matches||busy||e.pointerType==='touch'||performance.now()-lastPointer<32)return;lastPointer=performance.now();let r=stage.getBoundingClientRect();stage.style.setProperty('--mx',Math.round((e.clientX-r.left)/r.width*100)+'%');stage.style.setProperty('--my',Math.round((e.clientY-r.top)/r.height*100)+'%')});
stage.addEventListener('pointerleave',()=>{stage.style.setProperty('--mx','50%');stage.style.setProperty('--my','27%')});
prefersReduced.addEventListener('change',e=>{if(e.matches){stopHover();play(false)}});

for(const b of document.querySelectorAll('[data-lang]'))b.addEventListener('click',()=>applyLanguage(b.dataset.lang));
$('search').addEventListener('input',filter);
$('labels').addEventListener('change',()=>{settings=M.config({...settings,labels:$('labels').checked});sync()});
for(const id of fieldIds)$(id).addEventListener('input',()=>{if(busy)return;settings=M.config({...settings,[id]:$(id).value});sync()});
for(const b of document.querySelectorAll('[data-format]'))b.addEventListener('click',()=>{settings=M.config({...settings,format:b.dataset.format});sync()});
$('play').addEventListener('click',()=>play(!playing));
$('restart').addEventListener('click',()=>{time=0;view()});
$('timeline').addEventListener('input',()=>{play(false);time=Number($('timeline').value);view()});
$('reset').addEventListener('click',()=>{settings=M.config({id:settings.id,format:settings.format});time=0;sync();status('resetDone')});
$('webm').addEventListener('click',exportVideo);$('png').addEventListener('click',exportPNG);$('json').addEventListener('click',exportJSON);
$('import').addEventListener('change',e=>importJSON(e.target.files[0]));
window.addEventListener('pagehide',()=>cancelAnimationFrame(raf));
raf=requestAnimationFrame(tick);
})();
