import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,step,placement} from '../src/run.js';
import {highTypes} from '../src/highRoutes.js';

for(const difficulty of ['Paseo','Llanero','Cimarrón'])test(difficulty+' · cada toldo conecta con la ruta alta sin gastar impulso',()=>{
 for(let id=0;id<8;id++){
   for(const entry of createRun(id).course.objects.filter(o=>o.type==='awning')){
     const r=createRun(id,difficulty,250,entry.x-200);
     const landed=new Set();let bounced=false,jumped=false;
     while(r.status==='playing'&&r.p.x<entry.x+875){
       const p=r.p,s=p.support,d=entry.x-p.x;
       const leap=p.on&&((!bounced&&d>46&&d<63)||
         (!jumped&&s?.baseX===entry.x&&s.x===entry.x+156&&p.x>s.x+s.w-40));
       if(leap&&s?.baseX===entry.x)jumped=true;
       step(r,{press:leap,jump:true,gate:true});
       if(r.events.includes('bounce'))bounced=true;
       if(p.support?.baseX===entry.x){
         landed.add(p.support.x-entry.x);
         assert.equal(p.y,placement(r,p.support).top);
       }
     }
     assert.ok(bounced&&landed.has(156)&&landed.has(418)&&landed.has(710),
       JSON.stringify({id,entry:entry.x,bounced,landed:[...landed],status:r.status}));
   }
 }
});
test('Alma puede pasar bajo el toldo y el balcón de la plaza',()=>{
 const r=createRun(2,'Paseo',400,1360);
 while(r.p.x<1870&&r.status==='playing'){
   step(r,{run:true,gate:true});
   assert.ok(!highTypes.has(r.p.support?.type)&&!r.events.includes('bounce'));
 }
 assert.equal(r.status,'playing');
});
