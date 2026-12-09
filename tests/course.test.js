import {regionalTypes} from '../src/regional.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,step,placement} from '../src/run.js';
import {restart,markers} from '../src/checkpoints.js';
import {LENGTH} from '../src/levels.js';

const routeTypes=['deck','moonBridge','rockShelf','levee','corralWalk'];
test('Las etapas usan tipos de obstáculos distintos en cada dificultad',()=>{
 for(const difficulty of ['Paseo','Llanero','Cimarrón']){
   const stages=new Map();
   for(let id=0;id<8;id++){
     const types=new Set(createRun(id,difficulty).course.objects.map(o=>o.type));
     assert.ok(types.size>=4);
     for(const type of types){
       assert.ok(!stages.has(type),type+' repetido en '+stages.get(type)+' y '+id);
       stages.set(type,id);
     }
   }
 }
});
function pilot(r,upper=true){
  const p=r.p, near=r.course.objects.filter(o=>o.x>=p.x-140&&o.x<p.x+240);
  const hazard=r.course.hazards.find(h=>!h.ferry&&p.x<h.end&&p.x>h.x-90);
  const wantJump=near.some(o=>{
    const d=placement(r,o).left-p.x;
    return (((['cart','log','branch'].includes(o.type)||regionalTypes[o.type]?.action==='jump')&&d>29&&d<(o.type==='cart'?64:84))||(upper&&routeTypes.includes(o.type)&&d>25&&d<70));
  });
  const gap=hazard&&((p.x<hazard.x&&p.x>hazard.x-54)||(p.support&&p.x>placement(r,p.support).left+p.support.w-45));
  const run=near.some(o=>(['grid','ruts'].includes(o.type)||regionalTypes[o.type]?.action==='run'))||(!hazard&&p.x-r.b.x<150);
  return {run,press:p.on&&!!(wantJump||gap),jump:true,down:near.some(o=>(['beam','zinc','net','sail','basket'].includes(o.type)||regionalTypes[o.type]?.action==='slide')&&o.x-p.x<115&&o.x+o.w>p.x-64),gate:true};
}
for(const id of [0,3,5,1,2,4,6,7]){
  test('Llanero • etapa '+(id+1)+' sin impulso',()=>{
    const r=createRun(id);
    while(r.status==='playing'&&r.elapsed<58)step(r,pilot(r));
    assert.equal(r.status,'won',JSON.stringify([r.reason,r.p.x,r.p.y,r.b.x,r.stats]));
    assert.ok(r.elapsed>=30&&r.elapsed<=58);
    if(id===1)assert.equal(r.stats.vines,9);
    if(id===3)assert.ok(r.stats.ferries===2);
    if(id===5)assert.ok(r.stats.moon>=3);
    if(id===7)assert.ok(r.finalClosed);
  });
}
test('Todos los cruces admiten la vía baja y la alta con Lucero en movimiento continuo',()=>{
  for(let id=0;id<8;id++)for(const fork of createRun(id).course.forks)for(const upper of [true,false]){
    const r=createRun(id,'Llanero',190,Math.max(0,fork.x-155));
    let climbed=false;
    while(r.p.x<fork.end+40&&r.status==='playing'){
      const old=r.b.x;step(r,pilot(r,upper));assert.ok(r.b.x>=old&&r.b.x-old<6);climbed||=r.p.support?.x===fork.x;
    }
    assert.equal(r.status,'playing');if(upper)assert.ok(climbed,'ruta alta en '+id+' desde '+fork.x);
  }
});
test('Los puntos de control permiten continuar y el último cierre admite reintento',()=>{
 for(let id=0;id<8;id++)for(const start of markers){
   const r=createRun(id,'Llanero',190,start);restart(r);
   while(r.status==='playing'&&r.p.x<start+900)step(r,pilot(r));
   assert.equal(r.status,'playing','etapa '+id+' inicio '+start);
 }
 const r=createRun(7,'Llanero',180,8320);
 while(r.status==='playing')step(r,{...pilot(r),gate:false});
 assert.equal(r.status,'lost');restart(r);assert.equal(r.p.x,8320);
 while(r.status==='playing')step(r,pilot(r));
 assert.equal(r.status,'won');assert.equal(r.stats.finalTries,1);
});
test('Conserva la distancia de Lucero al cambiar de etapa',()=>{
 const r=createRun();while(r.status==='playing')step(r,pilot(r));
 const gap=r.p.x-r.b.x;const next=createRun(1,'Llanero',gap);assert.equal(next.p.x-next.b.x,gap);
});

for(const difficulty of ['Paseo','Cimarrón']){
 test(difficulty+' admite todos los recorridos obligatorios sin impulso',()=>{
   for(let id=0;id<8;id++){
     const r=createRun(id,difficulty);
     while(r.status==='playing'&&r.elapsed<58)step(r,pilot(r));
     assert.equal(r.status,'won',JSON.stringify([difficulty,id,r.reason,r.p.x]));
     if(id===1)assert.equal(r.stats.vines,9);
     assert.ok(r.elapsed>=30&&r.elapsed<58);
   }
 });
}
test('Mantener salto gana altura y el impulso vuelve a estar disponible',()=>{
 const apex=hold=>{const r=createRun();let y=r.p.y;for(let i=0;i<45;i++){step(r,{press:i===0,jump:i<hold});y=Math.min(y,r.p.y);}return y;};
 assert.ok(apex(24)<apex(1)-35);
 const r=createRun();step(r,{boost:true});assert.ok(r.p.boost>0&&r.p.charge===0);
 for(let i=0;i<360;i++)step(r,pilot(r));assert.equal(r.p.charge,1);
});

test('Se puede usar una rama para entrar a la liana y soltarla antes de tiempo',()=>{
 const r=createRun(1,'Llanero',360,365);
 const entry=r.course.objects.find(o=>o.type==='canopyEntry');
 let reachedBranch=false,releasedEarly=false,reachedLanding=false;
 for(let i=0;i<400&&r.status==='playing'&&r.p.x<1180;i++){
   const p=r.p,d=entry.x-p.x;
   const jump=!reachedBranch&&p.on&&d>4&&d<42||
     p.support===entry&&entry.x+entry.w-p.x<70||
     r.swing?.phase>=.8;
   const release=r.swing?.phase>=.8&&r.swing.phase<.95;
   step(r,{press:jump,jump:true});
   reachedBranch||=p.support===entry;
   releasedEarly||=release&&!r.swing;
   reachedLanding||=p.support?.type==='canopyLanding';
 }
 assert.equal(r.status,'playing');
 assert.ok(reachedBranch&&releasedEarly&&reachedLanding);
});

test('Caminar fuera de una rama no activa la liana aunque Alma pase a su alcance',()=>{
 const r=createRun(1,'Llanero',360);
 const branch=r.course.objects.find(o=>o.type==='canopyEntry');
 const vine=r.course.objects.find(o=>o.type==='swingVine');
 Object.assign(r.p,{x:branch.x+branch.w-6,y:placement(r,branch).top,speed:224,support:branch});
 r.b.x=r.p.x-360;
 let passedGrip=false;
 for(let i=0;i<80&&r.status==='playing';i++){
   step(r,{});
   passedGrip||=!r.p.on&&r.p.x>vine.x-32&&r.p.x<vine.x+12&&r.p.y<370;
   assert.equal(r.swing,null);
 }
 assert.ok(passedGrip);
 assert.equal(r.stats.vines,0);
});
