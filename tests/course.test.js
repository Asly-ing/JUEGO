import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,step,placement} from '../src/run.js';
import {restart,markers} from '../src/checkpoints.js';
import {LENGTH} from '../src/levels.js';

function pilot(r,upper=true){
  const p=r.p, near=r.course.objects.filter(o=>o.x>=p.x-140&&o.x<p.x+240);
  const hazard=r.course.hazards.find(h=>p.x<h.end&&p.x>h.x-90);
  const wantJump=near.some(o=>{
    const d=placement(r,o).left-p.x;
    return ((['cart','log','branch'].includes(o.type)&&d>30&&d<(o.type==='cart'?64:84))||(upper&&o.type==='deck'&&d>25&&d<70));
  });
  const gap=hazard&&((p.x<hazard.x&&p.x>hazard.x-54)||(p.support&&p.x>placement(r,p.support).left+p.support.w-45));
  const run=near.some(o=>['grid','ruts'].includes(o.type))||(!hazard&&p.x-r.b.x<150);
  return {run,press:p.on&&!!(wantJump||gap),jump:true,down:near.some(o=>['beam','zinc','net','sail','basket'].includes(o.type)&&o.x-p.x<115&&o.x+o.w>p.x-64),gate:true};
}
for(const id of [0,3,5,1,2,4,6,7]){
  test('Llanero • etapa '+(id+1)+' sin impulso',()=>{
    const r=createRun(id);
    while(r.status==='playing'&&r.elapsed<58)step(r,pilot(r));
    assert.equal(r.status,'won',JSON.stringify([r.reason,r.p.x,r.p.y,r.b.x,r.stats]));
    assert.ok(r.elapsed>=30&&r.elapsed<=58);
    if(id===3)assert.ok(r.stats.boats>=4);
    if(id===5)assert.ok(r.stats.moon>=3);
    if(id===7)assert.ok(r.finalClosed);
  });
}
test('Todos los cruces admiten la vía baja y la alta con Lucero en movimiento continuo',()=>{
  for(let id=0;id<8;id++)for(const fork of createRun(id).course.forks)for(const upper of [true,false]){
    const r=createRun(id,'Llanero',190,Math.max(0,fork.x-155));
    let climbed=false,closed=false;
    while(r.p.x<fork.end+40&&r.status==='playing'){
      const old=r.b.x;step(r,pilot(r,upper));assert.ok(r.b.x>=old&&r.b.x-old<6);climbed||=r.p.support?.x===fork.x;closed||=r.stats.gates>0;
    }
    assert.equal(r.status,'playing');assert.ok(upper?climbed:closed,'etapa '+id+' cruce '+fork.x+' superior '+upper);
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
