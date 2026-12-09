import test from 'node:test';
import assert from 'node:assert/strict';
import {moveBull,newBull} from '../src/pursuer.js';
import {createRun,step} from '../src/run.js';

function speedAfter(level,condition,player={}){
 const b=newBull(-195);
 moveBull(b,{x:0,...player},.1,{base:224,difficulty:'Llanero',time:0,descent:0,level,...condition});
 return b.speed;
}
test('Los cambios de perseguidor alteran la carrera con señales propias',()=>{
 assert.ok(speedAfter(1,{}, {running:true})>speedAfter(1,{}));
 assert.ok(speedAfter(2,{stumbled:true})>speedAfter(2,{}));
 assert.ok(speedAfter(3,{wet:true})>speedAfter(3,{}));
 assert.ok(speedAfter(4,{gust:true})>speedAfter(4,{}));
 assert.ok(speedAfter(5,{time:3.7})>speedAfter(5,{time:2.8}));
 assert.ok(speedAfter(6,{descent:15})>speedAfter(6,{}));
});
test('Un empujón encadena maniobras y un choque conserva la mejor racha',()=>{
 const r=createRun(2,'Llanero',220,2690);
 r.course.objects=[{type:'rollers',x:2700,w:76},{type:'rollers',x:2910,w:76},{type:'log',x:3120,w:45,h:28}];
 while(r.p.x<3150&&r.status==='playing')step(r,{run:true});
 assert.equal(r.stats.bestChain,2);assert.equal(r.stats.chain,0);assert.equal(r.stats.hits,1);
});
