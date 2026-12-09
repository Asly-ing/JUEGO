import {ground,LENGTH} from './levels.js';
import {newPlayer} from './player.js';
import {newBull,initialGap} from './pursuer.js';
export const markers=[0,3050,6200,8320];
export function restore(run,x=0,gap=initialGap[run.difficulty]){
  run.p=newPlayer(ground(run.id,x));run.p.x=x;run.b=newBull(x-gap);run.check=x;
  run.lastAwning=null;
  run.lastGate=null;
  run.ferry=null;run.dockedFerries=new Map();
  run.crumbleStarts=new Map();
  run.swing=null;run.vineDrops=new Map();
  run.busDepartures=new Map();
  run.camera={x:x-235,y:0};run.status='playing';run.intro=x===0?.8:0;run.finalClosed=false;run.outside=false;run.feedback=null;for(const o of run.course.objects)if(o.type==="sink")o.sag=0;
}
export function saveCheckpoint(run){
  const marker=markers.findLast(m=>run.p.x>=m&&m>run.check);
  if(marker===undefined)return;
  run.check=marker;run.snapshot={x:marker,clock:run.clock,stats:{...run.stats},visited:[...run.visited]};
}
export function restart(run){
  const failedFinal=run.id===7&&run.p.x>=LENGTH*.9;
  const snap=run.snapshot;
  run.stats={...snap.stats};if(failedFinal)run.stats.finalTries++;
  run.snapshot.stats.finalTries=run.stats.finalTries;
  run.visited=new Set(snap.visited);restore(run,snap.x);run.clock=snap.clock||0;
  run.hit=new Set();run.used=new Set();run.lastSupport=null;
}
