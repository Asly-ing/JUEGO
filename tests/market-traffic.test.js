import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,placement,step} from '../src/run.js';
import {busExitProgress} from '../src/marketTraffic.js';

for(const difficulty of ['Paseo','Llanero','Cimarrón']){
 test(difficulty+' · la buseta permite viajar y sigue recto tras el salto',()=>{
   const buses=createRun(2,difficulty).course.objects.filter(o=>o.type==='marketBus');
   assert.equal(buses.length,3);
   for(const {x:start} of buses){
     const r=createRun(2,difficulty,450,start-160);
     const bus=r.course.objects.find(o=>o.type==='marketBus'&&o.x===start);
     const landing=r.course.objects.find(o=>o.type==='marketLanding'&&o.x>start);
     assert.ok(!r.course.objects.some(o=>o!==bus&&o.x+o.w>bus.x&&o.x<landing.x),
       'El tramo de la buseta queda libre hasta el puesto');
     let boarded=false,travelled=0,landed=false,pressed=false,previousExit;
     for(let i=0;i<620&&r.status==='playing'&&r.p.x<start+750;i++){
       const p=r.p,left=placement(r,bus).left;
       const boarding=!boarded&&!pressed&&left-p.x>=47&&left-p.x<=60;
       const dismount=p.support===bus&&p.x>landing.x-116&&p.x<landing.x-72;
       const jump=p.on&&(boarding||dismount);
       pressed||=jump;
       const wasOnBus=p.support===bus;
       step(r,{press:jump,jump:true});
       if(wasOnBus&&p.support!==bus){
         assert.equal(busExitProgress(r,bus),0,'Sale en el propio salto');
         previousExit=placement(r,bus).left;
       }else if(previousExit!==undefined){
         assert.ok(placement(r,bus).left-previousExit>10,'Acelera desde el primer paso tras bajar');
         previousExit=undefined;
       }
       boarded||=p.support===bus;
       if(p.support===landing&&!landed){
         landed=true;
         assert.equal(busExitProgress(r,bus),1,'Ya se despejó la llegada');
       }
       if(p.support===bus)travelled+=placement(r,bus).left-left;
     }
     assert.equal(r.status,'playing');
     assert.ok(boarded&&travelled>100&&landed,'Buseta '+start);
     assert.ok(!r.hit.has(bus.x));
   }
 });
}

test('Un salto esquiva el ganado del primer cruce y correr a ras de suelo provoca un tropiezo',()=>{
 for(const jump of [false,true]){
   const herdX=1980,r=createRun(7,'Llanero',400,herdX-235);
   while(r.status==='playing'&&r.p.x<herdX+170){
     const distance=herdX-r.p.x;
     step(r,{press:jump&&r.p.on&&distance>45&&distance<63,jump:true});
   }
   assert.equal(r.status,'playing');
   assert.equal(r.hit.has(herdX),!jump);
 }
});
