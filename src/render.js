import {drawCrowd,drawChaser} from './chaseArt.js';
import {canCloseGate} from './gates.js';
import {isRegional,drawRegional} from './regional.js';
import {tracks,speedLines,gateFeedback,latchRope,corralHerd} from './trackEffects.js';
import {drawArchitecture,drawHighPlatform,drawRoutePiece,drawMarketBus} from './architecture.js';
import {busLeft,busExitProgress} from './marketTraffic.js';
import {specialPlatforms,crumbleAge,supportsPlayer} from './setPieces.js';
import {canopyPlatforms} from './canopy.js';
import {drawCanopyBackdrop,drawRavine,drawBough,drawVine} from './canopyArt.js';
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
function marketBus(c,r,o,cam,reduced,exit=0){
 const {left,top}=placement(r,o);
 c.save();
 c.globalAlpha*=1-exit;
 drawMarketBus(c,left-cam,top+Math.sin(exit*Math.PI/2)*84,{
   ...o,time:r.clock,moving:!reduced&&left>busLeft(r,o,r.clock-.05)
 });
 c.restore();
}
function stormRain(c,r){
 const strength=Math.min(1,r.p.x/5600);
 const count=Math.floor(24+strength*96);
 c.save();c.strokeStyle='rgba(215,230,216,'+(.12+strength*.28)+')';c.lineWidth=1.1;c.beginPath();
 for(let i=0;i<count;i++){
   const x=((i*193-r.clock*265)%1020+1020)%1020-25;
   const y=(i*71+r.clock*540)%550-12;
   c.moveTo(x,y);c.lineTo(x-9-strength*13,y+13+strength*17);
 }
 c.stroke();c.restore();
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
 if(m.ravine){drawRavine(c,x,x+w,y,r.clock,r.reducedMotion);continue;}
 c.fillStyle=m.water?'#52898c':'#926c4e';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.5,y+11,x+w,y);c.lineTo(x+w+2,y+38);c.quadraticCurveTo(x+w*.5,y+60,x-2,y+38);c.closePath();c.fill();
 c.lineWidth=1.4;for(let j=0;j<14;j++){const sx=x+8+(j*47)%(w-40),sy=y+10+(j*29)%28;path(c,[[sx,sy],[sx+12+Math.sin(r.clock+j)*4,sy]],m.water?'#b8d7c0':'#d2a67b');}
 if(m.danger){for(const edge of [x,x+w]){path(c,[[edge,y],[edge,y+31]],'#513e32');c.fillStyle='#efbc49';c.fillRect(edge-3,y-8,6,10);}}
 }
}
export function drawFrame(c,r,reduced=false,ready=false){
 const cam=r.camera.x,t=r.clock,p=r.p,b=r.b,id=r.id;
 drawScenery(c,{level:id,zone:zoneAt(id,p.x),x:cam,time:t,width:960,height:540,progress:p.x/LENGTH,reduced});
 if(id===1)drawCanopyBackdrop(c,reduced?0:cam);
 c.save();c.translate(0,-r.camera.y);terrain(c,r,cam);
 if(id!==1)drawArchitecture(c,{id,cam,time:t,reduced,ground:worldX=>ground(id,worldX),wet:[...r.course.hazards,...r.course.mud]});
 const objects=r.course.objects.filter(o=>{
   if(o.type==='marketBus'&&busExitProgress(r,o)===1)return false;
   const left=['ferry','marketBus'].includes(o.type)?placement(r,o).left:o.x;
   return left+o.w+70>cam&&left<cam+1040;
 });
 const gates=objects.filter(o=>o.type==='gate'||o.type==='finalgate');
 if(id!==1)drawCrowd(c,{id,cam,time:t,playerX:p.x,stumble:p.stun,reduced,gates,water:r.course.hazards,ground:worldX=>ground(id,worldX)});
 for(const o of gates)if(o.herd)corralHerd(c,o.x-cam,ground(id,o.x)-4,t,(p.x-o.x+390)/260,r.used.has(o.x),reduced);
 if(id===0&&p.x<670){const x=120-cam,y=ground(id,120);c.save();c.translate(x,y-3);c.rotate(-1.23+Math.min(1,r.clock/.7)*1.18);drawObject(c,{type:'plank',w:82,h:5},0,0,t);c.restore();}
 const final=id===7&&p.x>LENGTH-1200;
 if(final){const a=LENGTH-790-cam;c.fillStyle='#dcb57f';c.beginPath();c.moveTo(a,399);c.lineTo(a+810,349);c.lineTo(a+810,368);c.lineTo(a,407);c.fill();for(let i=0;i<9;i++)drawObject(c,{type:'gate',w:54,used:true},a+i*108,365,t);}
 const ox=b.x-cam,by=ground(id,b.x)+(final?-40:id===3&&b.parallel?-52:b.parallel?7:0);
 if(ox>-100&&ox<1060){
   if(!reduced&&!ready&&id!==5)tracks(c,ox,by,t,{speed:b.speed,surface:b.pose==='slip'?'barro':id===3?'agua':'tierra',night:id===5});
   drawChaser(c,ox,by,{pose:ready||r.intro>.28?'look':b.pose,speed:b.speed,reduced},t,id);
 }
 for(const o of objects)if(o.type==='marketBus'){
   const exit=busExitProgress(r,o);
   if(exit!==null)marketBus(c,r,o,cam,reduced,exit);
 }
 for(const o of objects){
   if(canopyPlatforms.has(o.type)){const {top}=placement(r,o);drawBough(c,o.x-cam,top,o);continue;}
   if(o.type==='swingVine'){drawVine(c,o,cam,r);continue;}
   if(o.type==='marketBus')continue;
   if(specialPlatforms.has(o.type)){
     const {left,top}=placement(r,o);
     drawRoutePiece(c,o,left-cam,top,ground(id,o.x+o.w*.5),crumbleAge(r,o));
     continue;
   }
   if(isRegional(o)){
     const baseY=ground(id,o.x);
     drawRegional(c,r,o,o.x-cam,baseY,dx=>ground(id,o.x+dx)-baseY);
     continue;
   }
   if(o.type==='ferry'){
     const {left,top}=placement(r,o);
     drawHighPlatform(c,{...o,sailing:r.ferry?.boat===o},left-cam,top,t);
     continue;
   }
   if(highTypes.has(o.type)||['moonBridge','rockShelf','levee','corralWalk'].includes(o.type)){
     const {left,top}=placement(r,o);
     const age=r.lastAwning?.x===o.x?t-r.lastAwning.time:1;
     drawHighPlatform(c,{...o,pulse:age>=0&&age<.28?Math.sin(Math.PI*age/.28):0},left-cam,top,t);
     if(o.type==='moonBridge')for(let i=0;i<9;i++){
       c.fillStyle='#e2dc86';c.beginPath();
       c.arc(left-cam-64+i*12,top-13-Math.sin(i*Math.PI/9)*26,1.6,0,7);c.fill();
     }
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
   const closing=used&&r.lastGate?.x===o.x&&!reduced?t-r.lastGate.time:1;
   const swing=closing>=0&&closing<.2?.42+.58*Math.sin(closing/.2*Math.PI/2):1;
   drawObject(c,{...o,w:o.w*swing,used},x,y,t);
   if(o.type==='cart'&&o.x-p.x<320&&p.x<o.x){
     const tagX=x+o.w/2;
     c.save();c.fillStyle='#ffcf51';c.beginPath();c.arc(tagX,y-75,9,0,Math.PI*2);c.fill();
     c.fillStyle='#433b28';c.font='bold 12px system-ui';c.textAlign='center';
     c.fillText('!',tagX,y-71);c.restore();
   }
 }
 for(const o of objects)if(o.type==='marketBus'&&busExitProgress(r,o)===null)marketBus(c,r,o,cam,reduced);
 const px=p.x-cam;
 let surface=ground(id,p.x);
 for(const o of objects){
   if(!platformTypes.has(o.type)||!supportsPlayer(r,o))continue;
   if(o.type==='marketBus'&&busExitProgress(r,o)!==null)continue;
   const pf=placement(r,o);
   if(p.x>=pf.left-8&&p.x<=pf.left+o.w+8&&pf.top>=p.y-3)surface=Math.min(surface,pf.top);
 }
 const height=Math.max(0,surface-p.y);
 contactShadow(c,px,surface+1,Math.max(8,21-height*.06),3.8,.38/(1+height/75));
 const gateAge=r.lastGate?t-r.lastGate.time:Infinity;
 if(gateAge>=0&&gateAge<.32){
   const latch=gates.find(o=>o.x===r.lastGate.x);
   if(latch)latchRope(c,px,p.y,latch.x-cam+latch.w*.85,ground(id,latch.x)-(latch.type==='finalgate'?34:25),gateAge,reduced);
 }
 if(!reduced&&!ready){
   const wet=!p.support&&r.course.hazards.some(h=>h.water&&p.x>=h.x&&p.x<h.end);
   if(p.on)tracks(c,px,p.y,t,{speed:p.speed,surface:wet?'agua':p.surface,slide:p.slide,land:p.land,night:id===5});
   if(p.boost>0)speedLines(c,px,p.y,t,p.boost);
 }
 const pose=r.swing?'swing':r.ferry?'ferry':p.stun?'stumble':gateAge>=0&&gateAge<.43?'gate':p.slide?'slide':!p.on?(p.rebounding?'bounce':'jump'):p.land?'land':'run';
 drawAlma(c,px,p.y,{pose,gateAge,land:p.land,stun:p.stun,airTime:p.held,boost:p.boost,running:p.running,travelled:p.x,vy:p.vy,speed:p.speed,wind:r.windWarning?100:r.wind||0,reduced},t);
 for(const o of gates){
   const age=r.lastGate?.x===o.x?gateAge:-1,available=!ready&&canCloseGate(r,o);
   if(available||age>=0&&age<.66)gateFeedback(c,o.x-cam,ground(id,o.x),o.w,age,available,reduced,o.type==='finalgate');
 }
 if(r.finalClosed){c.fillStyle='rgba(92,145,152,.65)';c.fillRect(0,425,px-24,22);}
 c.restore();
 if(id===4&&!reduced)stormRain(c,r);
}
export function hint(r){
 const activeGate=r.course.objects.find(o=>(o.type==='gate'||o.type==='finalgate')&&canCloseGate(r,o));
 if(activeGate)return ['E',activeGate.type==='finalgate'?'¡Cierra el portón!':'Cierra la talanquera antes de pasar'];
 if(r.feedback?.until>r.clock)return ['',r.feedback.text+(r.stats.chain>1?' · ×'+r.stats.chain:'')];
 if(r.ferry)return ['','En la barca'];
 if(r.course.objects.some(o=>o.type==='ferry'&&o.x>r.p.x&&o.x-r.p.x<240))return ['','La barca sale desde el embarcadero'];
 if(r.id===7&&r.p.x>LENGTH-790)return ['','Deja entrar a Lucero y espera la señal del pestillo'];
 return null;
}
