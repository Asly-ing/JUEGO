import {drawCrowd,drawChaser} from './chaseArt.js';
import {drawArchitecture,drawHighPlatform} from './architecture.js';
import {highTypes} from './highRoutes.js';
import {signals} from './encounters.js';
import {drawEncounter} from './encounterArt.js';
import {ground,zoneAt,LENGTH} from './levels.js';
import {drawScenery,roadTexture} from './scenery.js';
import {drawAlma,drawObject} from './art.js';
import {placement,platformTypes} from './run.js';

function path(c,points,color){c.beginPath();for(const [i,[x,y]] of points.entries())i?c.lineTo(x,y):c.moveTo(x,y);c.strokeStyle=color;c.stroke();}
function contactShadow(c,x,y,width,depth,opacity){
 c.save();c.translate(x,y);c.scale(width,depth);
 const shade=c.createRadialGradient(0,0,0,0,0,1);
 shade.addColorStop(0,'rgba(40,30,37,'+opacity+')');shade.addColorStop(1,'rgba(40,30,37,0)');
 c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
}
function terrain(c,r,cam){
 const night=r.id===5, wet=r.id===3;
 const line=[];for(let x=-8;x<=976;x+=12)line.push([x,ground(r.id,x+cam)]);
 roadTexture(c,r.id,cam,line);
 c.beginPath();for(const [i,[x,y]] of line.entries())i?c.lineTo(x,y):c.moveTo(x,y);c.lineTo(978,555);c.lineTo(-8,555);c.closePath();
 const grad=c.createLinearGradient(0,395,0,540);grad.addColorStop(0,night?'#596750cc':wet?'#a88655aa':'#cb9a57c9');grad.addColorStop(.58,night?'#253a42a0':'#ad815b33');grad.addColorStop(1,'#66412e05');c.fillStyle=grad;c.fill();c.lineWidth=2;path(c,line,night?'#94a796':'#e1b574');
 for(let i=Math.floor(cam/13);i<(cam+972)/13;i++){const seed=Math.abs(Math.sin(i*713.5)),x=i*13-cam,y=ground(r.id,x+cam)+4+(seed*122)%60;c.fillStyle=night?'#a9b9ac66':'#76533766';c.fillRect(x,y,2+seed*5,1.4);}
 for(const m of [...r.course.mud,...r.course.hazards]){if(m.end<cam||m.x>cam+965)continue;
 const x=m.x-cam,w=m.end-m.x,y=ground(r.id,m.x)-1;
 c.fillStyle=m.water?'#52898c':'#926c4e';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.5,y+11,x+w,y);c.lineTo(x+w+2,y+38);c.quadraticCurveTo(x+w*.5,y+60,x-2,y+38);c.closePath();c.fill();
 c.lineWidth=1.4;for(let j=0;j<14;j++){const sx=x+8+(j*47)%(w-40),sy=y+10+(j*29)%28;path(c,[[sx,sy],[sx+12+Math.sin(r.clock+j)*4,sy]],m.water?'#b8d7c0':'#d2a67b');}
 if(m.danger){for(const edge of [x,x+w]){path(c,[[edge,y],[edge,y+31]],'#513e32');c.fillStyle='#efbc49';c.fillRect(edge-3,y-8,6,10);}}
 }
}
function dust(c,x,y,t,night,reduced){if(reduced)return;for(let i=0;i<7;i++){const f=(t*1.6+i/7)%1;c.fillStyle=night?'rgba(180,193,165,'+(.24*(1-f))+')':'rgba(231,186,122,'+(.57*(1-f))+')';c.beginPath();c.ellipse(x-14-f*44,y-2-Math.sin(f*2.7)*8,2+f*6,2+f*3,0,0,7);c.fill();}}
export function drawFrame(c,r,reduced=false,ready=false){
 const cam=r.camera.x,t=r.clock,p=r.p,b=r.b,id=r.id;
 drawScenery(c,{level:id,zone:zoneAt(id,p.x),x:cam,time:t,width:960,height:540,progress:p.x/LENGTH,reduced});
 drawArchitecture(c,{id,cam,time:t,reduced});
 c.save();c.translate(0,-r.camera.y);terrain(c,r,cam);
 drawCrowd(c,{id,cam,time:t,playerX:p.x,stumble:p.stun,reduced,ground:worldX=>ground(id,worldX)});
 if(id===0&&p.x<670){const x=120-cam,y=ground(id,120);c.save();c.translate(x,y-3);c.rotate(-1.23+Math.min(1,r.clock/.7)*1.18);drawObject(c,{type:'plank',w:82,h:5},0,0,t);c.restore();}
 const final=id===7&&p.x>LENGTH-1200;
 if(final){const a=LENGTH-790-cam;c.fillStyle='#dcb57f';c.beginPath();c.moveTo(a,399);c.lineTo(a+810,349);c.lineTo(a+810,368);c.lineTo(a,407);c.fill();for(let i=0;i<9;i++)drawObject(c,{type:'gate',w:54,used:true},a+i*108,365,t);}
 const objects=r.course.objects.filter(o=>o.x+o.w+70>cam&&o.x<cam+1040);
 const ox=b.x-cam,by=ground(id,b.x)+(final?-40:id===3&&b.parallel?-52:b.parallel?7:0);
 if(ox>-100&&ox<1060){dust(c,ox,by,t,id===5,reduced||ready);drawChaser(c,ox,by,{pose:ready||r.intro>.28?'look':b.pose,speed:b.speed,reduced},t,id);}
 for(const o of objects){
   if(highTypes.has(o.type)){
     const {left,top}=placement(r,o);
     const age=r.lastAwning?.x===o.x?t-r.lastAwning.time:1;
     drawHighPlatform(c,{...o,pulse:age>=0&&age<.28?Math.sin(Math.PI*age/.28):0},left-cam,top,t);
     continue;
   }
   if(['cart','log','gate','basket','bale','rollers'].includes(o.type)){
     const {left}=placement(r,o);
     contactShadow(c,left-cam+o.w*.5,ground(id,o.x)+2,o.w*.7,5,.3);
   }
   if(signals[o.type]){drawEncounter(c,r,o,o.x-cam,ground(id,o.x));continue;}
   if(o.type==='gust')continue;
   const pf=placement(r,o),x=pf.left-cam;let y=pf.top;
   const used=r.used.has(o.x)||(o.type==='lantern'&&p.x>o.x+4)||(o.type==='finalgate'&&r.finalClosed);
   if(o.type==='zinc')y-=Math.max(0,Math.sin(t*2+o.phase))*34;
   if(o.type==='branch')y-=Math.min(1,Math.max(0,(o.x-p.x-90)/170))*33;
   if(o.type==='lantern')y-=42;
   if(o.type==='deck'&&o.fork==='d'){c.save();c.translate(x+o.w-30,y+5);c.rotate(.22);drawObject(c,{type:'log',w:85,h:12},0,0,t);c.restore();}
   drawObject(c,{...o,used},x,y,t);
   if(o.type==='cart'&&o.x-p.x<340&&p.x<o.x){c.fillStyle='#ffcf51';c.beginPath();c.moveTo(x+15,y-64);c.lineTo(x+24,y-48);c.lineTo(x+6,y-48);c.fill();c.fillStyle='#433b28';c.fillText('!',x+13,y-51);}
   if(id===5&&o.fork==='n')for(let i=0;i<9;i++){c.fillStyle='#e2dc86';c.beginPath();c.arc(x-64+i*12,y-13-Math.sin(i*Math.PI/9)*26,1.6,0,7);c.fill();}
 }
 const px=p.x-cam;
 let surface=ground(id,p.x);
 for(const o of objects){
   if(!platformTypes.has(o.type))continue;
   const pf=placement(r,o);
   if(p.x>=pf.left-8&&p.x<=pf.left+o.w+8&&pf.top>=p.y-3)surface=Math.min(surface,pf.top);
 }
 const height=Math.max(0,surface-p.y);
 contactShadow(c,px,surface+1,Math.max(8,21-height*.06),3.8,.38/(1+height/75));
 if(p.on)dust(c,px,p.y,t,id===5,reduced||ready);
 drawAlma(c,px,p.y,{pose:p.stun?'stumble':p.slide?'slide':!p.on?(p.rebounding?'bounce':'jump'):p.land?'land':'run',vy:p.vy,speed:p.speed,wind:r.windWarning?100:r.wind||0,reduced},t);
 if(r.finalClosed){c.fillStyle='rgba(92,145,152,.65)';c.fillRect(0,425,px-24,22);}
 c.restore();
}
export function hint(r){
 if(r.feedback?.until>r.clock)return ['',r.feedback.text+(r.stats.chain>1?' · ×'+r.stats.chain:'')];
 if(r.id===0&&r.p.x<110)return ['→','Mantén para correr'];
 const p=r.p,near=r.course.objects.find(o=>o.x>p.x-16&&o.x-p.x<360&&!platformTypes.has(o.type)&&o.type!=='lantern');
 if(r.id===7&&p.x>LENGTH-1250&&p.x<LENGTH-820)return ['↑','Salta al atajo por fuera del corral'];
 if(r.id===7&&p.x>LENGTH-850)return r.b.x>LENGTH-111?['E','¡Cierra el portón!']:['','Manga exterior · deja pasar a Lucero'];
 if(r.course.objects.some(o=>o.type==='awning'&&o.x-p.x>0&&o.x-p.x<285))return ['↑','Cae sobre el toldo rojo para subir'];
 if(['balcony','wagonTop'].includes(p.support?.type)&&p.x>p.support.x+p.support.w-135)return ['↑','Salta desde el borde al siguiente tejado'];
 if(r.id===3&&r.course.hazards.some(h=>h.x>p.x&&h.x-p.x<330))return ['↑','Salta hacia la proa'];
 if(r.id===1&&p.x<1250)return ['Shift','Impulso en la recta'];
 if(r.course.forks.some(f=>f.x>p.x&&f.x-p.x<310))return ['↑ / E','Tablado arriba · talanquera abajo'];
 if(!near)return null;
 if(signals[near.type])return signals[near.type];
 return ({log:['↑','Salta el tronco'],beam:['↓','Pasa por debajo'],gate:['E','Cierra la talanquera'],cart:['↑','Carreta en movimiento'],branch:['↑','Atención a la rama'],zinc:['↓','Cruza bajo el zinc'],gust:['Shift','Viento a favor']})[near.type]||null;
}
