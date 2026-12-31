/* MotionForge — original offline motion recipes. MIT. */
(function(root,factory) {
  const api=factory(); if(typeof module==='object'&&module.exports) module.exports=api; else root.MotionForge=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const PRESETS=Object.freeze([
 {id:'snow',name:'Polar drift',ru:'Снег и глубина',category:'Particles',desc:'Layered snowfall · depth of field',color:'#d0e8ee'},
 {id:'smoke',name:'Vapor chamber',ru:'Дым',category:'Atmosphere',desc:'Soft volumetric-inspired smoke',color:'#90a7b9'},
 {id:'sparks',name:'Ember burst',ru:'Искры',category:'Particles',desc:'Radiating sparks · trails',color:'#ff9b45'},
 {id:'neon',name:'Signal loop',ru:'Неоновый контур',category:'Light',desc:'Glowing animated orbit lines',color:'#65f1d4'},
 {id:'paper',name:'Paper assembly',ru:'Бумажный коллаж',category:'Editorial',desc:'Layered cut-paper shapes',color:'#dcb382'},
 {id:'type',name:'Type impact',ru:'Кинетический текст',category:'Typography',desc:'Animated type and tracking',color:'#ffb75b'},
 {id:'chart',name:'Data pulse',ru:'График',category:'Information',desc:'Animated comparison bars',color:'#72d5be'},
 {id:'highlight',name:'Contour reveal',ru:'Контур объекта',category:'Analysis',desc:'Tracked contour and scan accent',color:'#e6b45a'},
 {id:'orbit',name:'Mechanical orbit',ru:'Чертёж орбит',category:'Information',desc:'Blueprint lines · orbital nodes',color:'#8ed5e7'},
 {id:'ripple',name:'Surface resonance',ru:'Волны',category:'Abstract',desc:'Radial waves · interference',color:'#bb9de8'}
].map(Object.freeze));
const TAU=Math.PI*2, clamp=(n,min,max)=>Math.min(max,Math.max(min,n)), mod=(n,m)=>((n%m)+m)%m;
const number=(v,f)=>Number.isFinite(Number(v))?Number(v):f;
const hex=v=>typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v);
const rand=(seed,i)=>{let x=(seed^Math.imul(i+1,0x9e3779b1))>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296;};
function config(input={}){
  input=input&&typeof input==='object'?input:{};
  const p=PRESETS.find(x=>x.id===input.id)||PRESETS[0];
  return {version:1,id:p.id,seed:Math.floor(clamp(number(input.seed,42),0,4294967295)),color:hex(input.color)?input.color.toLowerCase():p.color.toLowerCase(),speed:clamp(number(input.speed,1),.25,2.5),intensity:clamp(number(input.intensity,.75),0,1),format:input.format==='16:9'?'16:9':'9:16',labels:input.labels!==false};
}
function dimensions(format){return format==='16:9'?[960,540]:[540,960];}
function rgb(hexColor){return [1,3,5].map(i=>parseInt(hexColor.slice(i,i+2),16))}
function rgba(col,a){let v=Array.isArray(col)?col:rgb(col);return 'rgba('+v.join(',')+','+clamp(a,0,1)+')'}
const circ=(c,x,y,r,fill)=>{c.beginPath();c.arc(x,y,Math.max(.01,r),0,TAU);if(fill){c.fillStyle=fill;c.fill();}};
const line=(c,x,y,x2,y2,color,width=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke();};
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
function rounded(c,x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();}
function glow(c,x,y,r,color,a){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(color,a));g.addColorStop(1,rgba(color,0));circ(c,x,y,r,g);}
function background(c,w,h,color,tone='#0d151e') {
 const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#0a111a');bg.addColorStop(1,tone);c.fillStyle=bg;c.fillRect(0,0,w,h);
 const g=c.createRadialGradient(w*.48,h*.48,0,w*.48,h*.48,.72*Math.max(w,h));g.addColorStop(0,rgba(color,.14));g.addColorStop(1,rgba(color,0));c.fillStyle=g;c.fillRect(0,0,w,h);
}
function grid(c,w,h,s,color,alpha=.07){
 c.strokeStyle=rgba(color,alpha);c.lineWidth=.003*s;
 for(let i=0;i<=w/s*10;i++)line(c,i*s/10,0,i*s/10,h,c.strokeStyle,.0015*s);
 for(let i=0;i<=h/s*10;i++)line(c,0,i*s/10,w,i*s/10,c.strokeStyle,.0015*s);
}
function caption(c,w,h,s,title,sub,color) {
 c.textAlign='left';c.textBaseline='top';
 c.fillStyle=rgba(color,.86);c.font='600 '+.026*s+'px system-ui,sans-serif';c.fillText(sub,w*.075,h*.072);
 c.fillStyle='#f4f2ed';c.font='800 '+.067*s+'px system-ui,sans-serif';c.fillText(title,w*.075,h*.102);
 c.fillStyle='rgba(255,255,255,.42)';c.font='500 '+.022*s+'px system-ui,sans-serif';c.fillText('MOTIONFORGE / ORIGINAL PRESET',w*.075,h*.923);
}
const scenes={
 snow(c,w,h,s,t,p,r) {
  background(c,w,h,p.color,'#182d3c');
  let mx=w*.72,my=h*.24;glow(c,mx,my,s*.33,p.color,.19);circ(c,mx,my,s*.108,rgba(p.color,.94));
  for(let j=0;j<3;j++){c.fillStyle=['#213846','#172a38','#101f2d'][j];c.beginPath();c.moveTo(0,h);
    for(let k=0;k<=10;k++){const y=h*(.66+j*.087)+s*(r(j*20+k)-.5)*.22;c.lineTo(k*w/10,y)}c.lineTo(w,h);c.fill()}
  for(let j=0;j<Math.floor(35+155*p.intensity);j++){
   const d=r(j+300),z=.3+d,x=mod(r(j)*w+t*s*(.035+.07*d)+Math.sin(t+d*22)*s*.045,w+20)-10,y=mod(r(j+100)*h+t*s*(.11+.22*d),h+20)-10;let rr=s*(.002+.006*z*z);
   if(d>.83){glow(c,x,y,rr*3,p.color,.18)}circ(c,x,y,rr,rgba(p.color,.25+.68*d));
  }
  if(p.labels)caption(c,w,h,s,'POLAR DRIFT','01 / DEPTH OF FIELD',p.color)
 },
 smoke(c,w,h,s,t,p,r) {
  background(c,w,h,p.color,'#151b23');
  c.save();c.globalCompositeOperation='screen';
  for(let i=0;i<Math.floor(28+48*p.intensity);i++){
   const age=mod(r(i+12)+t*.18,1),amp=s*(.042+age*.23);
   const helix=Math.sin(age*7+t*.37),x=w*.5+helix*s*.105+Math.sin(r(i)*TAU+age*5+t*.23)*s*(.045+age*.18),y=h*.80-age*h*.62+Math.cos(r(i+100)*TAU)*s*.032;
   const a=Math.sin(age*Math.PI)*(.045+.1*p.intensity);let g=c.createRadialGradient(x,y,0,x,y,amp);
   g.addColorStop(0,rgba(p.color,a*.85));g.addColorStop(.42,rgba(p.color,a*.55));g.addColorStop(.78,rgba(p.color,a*.14));g.addColorStop(1,rgba(p.color,0));
   circ(c,x,y,amp,g);
  }
  for(let i=0;i<18;i++){
   const age=mod(r(i+480)+t*.18,1),x=w*.5+Math.sin(age*7+t*.37)*s*.105+Math.sin(r(i)*TAU+age*4)*s*age*.14,y=h*.80-age*h*.62;
   c.beginPath();c.moveTo(x-s*.05,y+s*.07);c.bezierCurveTo(x+s*.11*Math.sin(age*5),y+s*.015,x-s*.11,y-s*.02,x+s*.055,y-s*.08);
   c.lineWidth=s*(.0014+age*.0025);c.strokeStyle=rgba(p.color,.035*Math.sin(age*Math.PI)*p.intensity);c.stroke()
  }
  c.restore();if(p.labels)caption(c,w,h,s,'VAPOR','02 / ATMOSPHERE',p.color)
 },
 sparks(c,w,h,s,t,p,r){
  background(c,w,h,p.color,'#20180f');const x=w*.5,y=h*.52;glow(c,x,y,s*.51,p.color,.16+.12*p.intensity);
  c.save();c.globalCompositeOperation='screen';
  const phase=mod(t*.46,1);
  for(let j=0;j<3;j++){let age=mod(phase+j*.33,1);c.beginPath();c.arc(x,y,s*(.035+.43*age),0,TAU);c.strokeStyle=rgba(p.color,.095*Math.sin(age*Math.PI)*p.intensity);c.lineWidth=s*.002;c.stroke()}
  for(let i=0;i<Math.floor(32+118*p.intensity);i++){
   const a=r(i)*TAU,life=mod(phase+r(i+60)*.86,1),v=.17+r(i+100)*.50;const dx=Math.cos(a)*s*v,dy=Math.sin(a)*s*v;
   const px=x+dx*life,py=y+dy*life+s*.17*life*life,tail=.035+r(i+170)*.13;
   const alpha=Math.sin(Math.PI*life)*(.95-.31*life);
   line(c,px-dx*tail,py-(dy+s*.34*life)*tail,px,py,rgba(p.color,alpha),s*(.001+.0035*r(i+200)));
   circ(c,px,py,s*(.0018+.002*r(i+390)),rgba('#fff4d2',alpha*.94));
   if(i%13===0)glow(c,px,py,s*.026,p.color,alpha*.26)
  }
  let pulse=.60+.4*Math.sin(phase*TAU)**2;
  glow(c,x,y,s*.115,p.color,pulse*.58);circ(c,x,y,s*.013,rgba('#fff4de',pulse));c.restore();
  if(p.labels)caption(c,w,h,s,'EMBER BURST','03 / PARTICLE TRAILS',p.color)
 },
 neon(c,w,h,s,t,p){
  background(c,w,h,p.color,'#0b1a20');grid(c,w,h,s,p.color,.065);
  const x=w*.5,y=h*.51;
  glow(c,x,y,s*.37,p.color,.09+.07*p.intensity);c.save();c.translate(x,y);c.rotate(t*.21);c.globalCompositeOperation='screen';
  for(let j=0;j<4;j++){
   const rr=s*(.21+j*.048),yr=rr*(.57+j*.055),tilt=j*.36,phase=t*(.69+j*.16)+j*1.2;
   c.beginPath();c.ellipse(0,0,rr,yr,tilt,0,TAU);c.strokeStyle=rgba(p.color,.12);c.lineWidth=s*.0012;c.stroke();
   c.beginPath();c.ellipse(0,0,rr,yr,tilt,phase,phase+4.6);c.lineWidth=s*.0055;c.strokeStyle=rgba(p.color,.55+.26*p.intensity);c.shadowColor=p.color;c.shadowBlur=s*(.015+.035*p.intensity);c.stroke();
   c.lineWidth=s*.0017;c.strokeStyle='#effff6';c.stroke();c.shadowBlur=0;
   const a=phase+4.6,nx=rr*Math.cos(a)*Math.cos(tilt)-yr*Math.sin(a)*Math.sin(tilt),ny=rr*Math.cos(a)*Math.sin(tilt)+yr*Math.sin(a)*Math.cos(tilt);
   glow(c,nx,ny,s*.04,p.color,.37);circ(c,nx,ny,s*.008,rgba('#eafff7',.97));
  }c.restore();
  c.beginPath();c.arc(x,y,s*(.059+.007*Math.sin(t*2.2)),0,TAU);c.strokeStyle=rgba(p.color,.28);c.lineWidth=s*.002;c.stroke();
  glow(c,x,y,s*.09,p.color,.27+.07*Math.sin(t*2.2));circ(c,x,y,s*.024,p.color);
  if(p.labels)caption(c,w,h,s,'SIGNAL LOOP','04 / LUMINOUS ORBIT',p.color)
 },
 paper(c,w,h,s,t,p,r){
  c.fillStyle='#d8d3c4';c.fillRect(0,0,w,h);for(let i=0;i<650;i++){let x=r(i)*w,y=r(i+900)*h;line(c,x,y,x+s*.006,y,rgba('#746656',.055),1)}
  const cols=['#263c40',p.color,'#f0e6d2','#a95e49','#658e87'];const x=w*.5,y=h*.51;
  for(let j=0;j<6;j++){const shift=smooth(mod(t*.29+j*.105,1)),angle=(j-2.5)*.22+Math.sin(t+j*.7)*.17*p.intensity;
   c.save();c.translate(x+s*(shift-.5)*.34,y+s*(j-2.5)*.056);c.rotate(angle);
   c.shadowBlur=s*.025;c.shadowOffsetY=s*.018;c.shadowColor='rgba(53,31,20,.32)';
   c.beginPath();c.moveTo(-s*.23,-s*.09);c.lineTo(s*.2,-s*.12);c.lineTo(s*.25,s*.065);c.lineTo(s*.10,s*.13);c.lineTo(-s*.24,s*.10);c.closePath();c.fillStyle=cols[j%5];c.fill();c.restore()
  }
  c.save();c.translate(x,y);c.rotate(-t*.13);c.shadowBlur=s*.02;c.shadowOffsetY=s*.025;c.shadowColor='rgba(60,30,13,.25)';circ(c,0,0,s*.104,'#f7f0dd');c.restore();
  if(p.labels){c.fillStyle='#243c40';c.font='800 '+s*.069+'px system-ui';c.textAlign='left';c.fillText('PAPER STUDY',w*.075,h*.15);c.font='600 '+s*.025+'px system-ui';c.fillStyle='#775d4d';c.fillText('05 / CUT LAYERS',w*.075,h*.10)}
 },
 type(c,w,h,s,t,p){
  background(c,w,h,p.color,'#201d19');const ph=mod(t*.47,1),q=smooth(ph*3.2),off=(1-q)*s*(.16+.36*p.intensity),margin=w*.08;
  grid(c,w,h,s,p.color,.065);
  c.save();c.beginPath();c.rect(margin,h*.26,w*.84,h*.5);c.clip();
  c.fillStyle=rgba(p.color,.07+.25*p.intensity);c.fillRect(margin,h*.29,smooth(ph*1.5)*w*.84,h*.43);
  c.font='900 '+s*.195+'px system-ui,sans-serif';c.textBaseline='middle';c.textAlign='left';c.fillStyle='#eeeee7';c.fillText('MOTION',margin+off,h*.47,w*.84);
  c.fillStyle=p.color;c.fillText('FORGE',margin-off,h*.61,w*.84);c.restore();
  c.fillStyle=p.color;c.fillRect(margin,h*.71,w*.84*ph,s*.008);
  if(p.labels){c.fillStyle='#c8d0d0';c.font='600 '+s*.026+'px system-ui';c.fillText('06 / KINETIC TYPE',margin,h*.11);
  c.fillStyle=rgba(p.color,.8);c.font='400 '+s*.026+'px monospace';c.fillText('TRACKING / IMPACT / REVEAL',margin,h*.88)}
 },
 chart(c,w,h,s,t,p){
  background(c,w,h,p.color,'#102625');const x=w*.11,y=h*.75,bw=w*.112,maxH=h*.39;
  for(let j=0;j<=4;j++){let gy=y-j*maxH/4;line(c,x,gy,w*.89,gy,rgba(p.color,.17),s*.0016);c.fillStyle=rgba(p.color,.56);c.font='500 '+s*.021+'px monospace';c.fillText(j*25,x-s*.061,gy+s*.006)}
  const v=[.36,.58,.45,.84,.96];for(let j=0;j<5;j++){
   let q=smooth(t*.75-j*.16),pulse=1+.045*Math.sin(t*2+j)*p.intensity,height=maxH*v[j]*q*pulse;let px=x+w*.035+j*w*.142;
   if(height>0.2){let g=c.createLinearGradient(px,y-height,px+bw,y);g.addColorStop(0,p.color);g.addColorStop(1,rgba(p.color,.28));rounded(c,px,y-height,bw,height,s*.008,g)}
   c.fillStyle='#c7d8d1';c.font='600 '+s*.022+'px system-ui';c.fillText(['A','B','C','D','E'][j],px+bw*.40,y+s*.038);c.fillStyle='#f6f6ec';c.font='700 '+s*.029+'px monospace';if(q>.04)c.fillText(Math.round(v[j]*q*100),px,y-height-s*.02)
  }
  if(p.labels)caption(c,w,h,s,'DATA PULSE','07 / ILLUSTRATIVE DATA',p.color)
 },
 highlight(c,w,h,s,t,p){
  background(c,w,h,p.color,'#15202a');grid(c,w,h,s,p.color,.07);
  const x=w*.5,y=h*.51,k=s*.36,phi=t*.45,verts=Array.from({length:6},(_,i)=>{let a=TAU*i/6+phi;return [x+Math.cos(a)*k,y+Math.sin(a)*k*.72]});
  const shape=()=>{c.beginPath();verts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath()};
  shape();c.fillStyle='#1b3343';c.fill();c.lineWidth=s*.006;c.strokeStyle='#47626d';c.stroke();c.save();shape();c.clip();
  for(let j=0;j<6;j++){let [a,b]=verts[j];line(c,x,y,a,b,rgba('#9bd5dc',.26),s*.002);circ(c,a,b,s*.045,'#2b4956')}
  let scan=mod(t*.31,1);let gx=x-k+2*k*scan;c.fillStyle=rgba(p.color,.12+.2*p.intensity);c.fillRect(x-k,y-k,k*2*scan,k*2);
  glow(c,gx,y,k*.48,p.color,.35);line(c,gx,y-k,gx,y+k,p.color,s*.006);c.restore();
  const seg=Math.floor(scan*6);for(let j=0;j<6;j++){const [a,b]=verts[j],[d,e]=verts[(j+1)%6];if(j<=seg){c.shadowBlur=s*.022;c.shadowColor=p.color;line(c,a,b,d,e,p.color,s*.006);c.shadowBlur=0;circ(c,a,b,s*.009,p.color)}}
  if(p.labels)caption(c,w,h,s,'CONTOUR','08 / OBJECT-BOUND MATTE',p.color)
 },
 orbit(c,w,h,s,t,p){
  background(c,w,h,p.color,'#142934');grid(c,w,h,s,p.color,.10);const x=w*.5,y=h*.51;
  for(let j=0;j<3;j++){let r=s*(.14+j*.108),a=t*(1.2-j*.21)+j*2.2;c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=rgba(p.color,.36);c.lineWidth=s*.002;c.stroke();
   for(let k=0;k<12;k++){let v=k*TAU/12;line(c,x+Math.cos(v)*(r-s*.009),y+Math.sin(v)*(r-s*.009),x+Math.cos(v)*(r+s*.009),y+Math.sin(v)*(r+s*.009),rgba(p.color,.4),s*.002)}
   const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;line(c,x,y,px,py,rgba(p.color,.2),s*.002);glow(c,px,py,s*.055,p.color,.3*p.intensity);circ(c,px,py,s*.018,p.color)}
  circ(c,x,y,s*.04,'#e7c688');if(p.labels)caption(c,w,h,s,'ORBITAL','09 / MECHANICAL BLUEPRINT',p.color)
 },
 ripple(c,w,h,s,t,p){
  background(c,w,h,p.color,'#1c192a');const x=w*.5,y=h*.51;
  for(let j=0;j<16;j++){let f=mod(j/16+t*.16,1),size=s*f*.60;c.beginPath();c.ellipse(x+Math.sin(t*.9+j)*s*.027,y,size,size*(.76+Math.sin(j)*.06),t*.1,0,TAU);c.strokeStyle=rgba(p.color,(1-f)*(.18+.55*p.intensity));c.lineWidth=s*(.002+.004*(1-f));c.stroke()}
  for(let i=0;i<3;i++)glow(c,x+Math.sin(t+i*2)*s*.16,y+Math.cos(t*.8+i*2)*s*.16,s*.18,p.color,.13*p.intensity);
  if(p.labels)caption(c,w,h,s,'RESONANCE','10 / RADIAL INTERFERENCE',p.color)
 }
};
function render(target,input,seconds=0){
 const canvas=target.canvas||target,c=target.canvas?target:target.getContext('2d');const w=canvas.width,h=canvas.height,s=Math.min(w,h),p=config(input),t=Math.max(0,number(seconds,0))*p.speed,r=i=>rand(p.seed,i);
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,w,h);scenes[p.id](c,w,h,s,t,p,r);c.restore();return canvas;
}
return Object.freeze({PRESETS,config,dimensions,random:rand,render});
});
