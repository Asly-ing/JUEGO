import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,step,placement} from '../src/run.js';
import {interactRegional} from '../src/regional.js';
import {supportsPlayer,crumbleAge} from '../src/setPieces.js';

for(const [id,start] of [[6,1500],[6,3865],[6,6870]]){
 test('La ruta alta y el fondo se pueden recorrer en '+id+'/'+start,()=>{
   for(const upper of [true,false]){
     const r=createRun(id,'Llanero',320,start-150),landed=new Set();
     for(let i=0;i<480&&r.p.x<start+660&&r.status==='playing';i++){
       const {p}=r,s=p.support;
       const atEntrance=p.x>start-58&&p.x<start-30;
       const atEdge=s?.fork==='special'&&p.x>=s.x+s.w-42&&p.x<s.x+s.w-26;
       step(r,{press:upper&&p.on&&(atEntrance||atEdge),jump:true,down:!upper});
       if(p.support?.fork==='special')landed.add(p.support.x);
     }
     assert.equal(r.status,'playing');
     assert.ok(r.p.x>=start+660);
     assert.equal(landed.size,upper?3:0);
   }
 });
}

test('La cornisa se rompe después de pisarla y antes permanece firme',()=>{
  const r=createRun(6),rock=r.course.objects.find(o=>o.type==='crumbleLedge');
  assert.ok(supportsPlayer(r,rock));
  r.crumbleStarts.set(rock.x,0);r.clock=.3;
  assert.ok(supportsPlayer(r,rock));
  r.clock=.54;assert.ok(!supportsPlayer(r,rock));assert.equal(crumbleAge(r,rock),.54);
});

test('El borde seco evita el remolino y la corriente puede tomarse a carrera',()=>{
 for(const upper of [true,false]){
   const r=createRun(4,'Llanero',360,5050);
   let bank=false,fast=false;
   while(r.status==='playing'&&r.p.x<5670){
     const jump=upper&&r.p.on&&r.p.x>5158&&r.p.x<5180;
     step(r,{press:jump,jump:true,run:!upper});
     bank||=r.p.support?.type==='stormBank';
     fast||=r.p.x>5400&&r.p.x<5600&&r.p.speed>290;
   }
   assert.equal(r.status,'playing');
   assert.equal(bank,upper);
   assert.equal(fast,!upper);
   assert.ok(!r.hit.has(5370));
 }
});

test('La multitud ralentiza al nivel de la calle y deja libre el balcón',()=>{
 for(const upper of [true,false]){
   const r=createRun(2),balcony=r.course.objects.find(o=>o.type==='balcony');
   const crowd=r.course.objects.find(o=>o.type==='marketCrowd'&&o.x>balcony.x&&o.x+26<balcony.x+balcony.w);
   r.p.x=crowd.x+26;r.p.y=upper?placement(r,balcony).top:placement(r,crowd).top;
   r.p.speed=224;interactRegional(r,crowd,{},placement(r,crowd).top);
   assert.equal(r.p.speed<224,!upper);
   assert.equal(r.stats.hits,0);
 }
});
