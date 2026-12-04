import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,step} from '../src/run.js';
import {interact,geometry,signals} from '../src/encounters.js';

test('La flecha derecha acelera mientras se mantiene y al soltarla vuelve el trote',()=>{
 const r=createRun();r.course.objects=[];
 for(let i=0;i<90;i++)step(r,{run:true});
 assert.ok(r.p.speed>258&&r.p.running&&r.p.charge===1);
 for(let i=0;i<90;i++)step(r,{});
 assert.ok(r.p.speed<225&&!r.p.running);
});

test('Cada encuentro tiene una respuesta limpia y aparece en la campaña',()=>{
 const seen=new Set();
 for(let id=0;id<8;id++){
  const r=createRun(id);r.cruise=224;
  for(const o of r.course.objects.filter(o=>signals[o.type])){
   const h=400;r.p.x=o.x+o.w;r.p.speed=262;r.p.slide=0;r.p.y=h;
   if(o.type==='basket')r.p.x+=geometry(r,o).shift;
   if(['basket','net','sail'].includes(o.type))r.p.slide=.2;
   if(o.type==='bale'){r.p.x=o.x+8;r.p.y-=66;}
   if(o.type==='ribbon')r.p.y-=75;
   r.p.on=o.type!=='hammock';if(o.type==='hammock'){r.p.y-=15;r.p.vy=120;}
   r.events=o.type==='spring'?['jump']:[];
   interact(r,o,{gate:true,run:true},h);
   assert.ok(r.visited.has('enc'+o.x),o.type);
   assert.ok(!r.hit.has(o.x),o.type);
   if(o.type==='spring')assert.equal(r.p.vy,-650);
   seen.add(o.type);
  }
 }
 assert.equal(seen.size,Object.keys(signals).length);
});

test('Un toque de salto en el balancín de la barranca alcanza la cinta siguiente',()=>{
 const r=createRun(6,'Llanero',195,887);
 const spring=r.course.objects.find(o=>o.type==='spring');
 const ribbon=r.course.objects.find(o=>o.type==='ribbon'&&o.x>spring.x);
 let jumped=false;
 while(r.status==='playing'&&r.p.x<ribbon.x+42){
   const tap=!jumped&&r.p.x>spring.x+48;
   step(r,{run:true,press:tap,jump:tap});
   jumped||=tap;
 }
 assert.equal(r.status,'playing');assert.ok(r.used.has(ribbon.x));assert.equal(r.stats.tricks,2);
});
