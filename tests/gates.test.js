import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,step} from '../src/run.js';
import {ground} from '../src/levels.js';
import {canCloseGate} from '../src/gates.js';

for(const height of [0,85,155])test('Cerrar con E a '+height+' unidades de altura',()=>{
 for(const press of [false,true]){
   const r=createRun(),o=r.course.objects.find(o=>o.type==='gate');
   r.p.x=o.x-12;r.p.y=ground(0,o.x)-height;r.p.speed=225;r.p.on=!height;r.b.x=r.p.x-200;
   assert.ok(canCloseGate(r,o));step(r,{gate:press});
   for(let i=0;i<18;i++)step(r,{});
   assert.equal(r.status,press?'playing':'lost');assert.equal(r.used.has(o.x),press);
   if(press){assert.equal(r.stats.gates,1);assert.equal(r.lastGate.x,o.x);assert.ok(r.b.detour>0);}
 }
});
