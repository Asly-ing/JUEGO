import test from 'node:test';
import assert from 'node:assert/strict';
import {readSave,selectPlayer,record} from '../src/save.js';

test('Cada jugador conserva su mejor tiempo por dificultad en los trazados cortos',()=>{
 const store=new Map([['arauca.talanquera.v1',JSON.stringify({unlocked:5,records:{'Llanero-0':130}})]]);
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
 try{
   const save=readSave();
   assert.equal(save.unlocked,5);assert.deepEqual(save.records,{});
   selectPlayer(save,'Alma');
   const run={id:0,difficulty:'Llanero',elapsed:42};
   record(save,run,'campaign');record(save,{...run,elapsed:45},'campaign');
   assert.equal(save.records['Llanero-0'],42);
   record(save,{...run,elapsed:38},'campaign');record(save,{...run,elapsed:12},'practice');
   record(save,{...run,difficulty:'Paseo',elapsed:40},'campaign');
   selectPlayer(save,'Mar');assert.deepEqual(save.records,{});
   record(save,{...run,elapsed:43},'campaign');
   const loaded=readSave();assert.equal(loaded.records['Llanero-0'],43);
   selectPlayer(loaded,'alma');assert.deepEqual(loaded.records,{'Llanero-0':38,'Paseo-0':40});
 }finally{if(original)Object.defineProperty(globalThis,'localStorage',original);else delete globalThis.localStorage;}
});
