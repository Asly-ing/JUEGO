const FERRY_SPEED=266;
const BOARDING_MARGIN=18;

export function boardFerry(run,boat,groundY){
 const p=run.p;
 if(run.ferry||run.dockedFerries.has(boat.x)||p.x<boat.x+37||p.x>boat.x+boat.w-20)return;
 if(p.vy<0||Math.abs(p.y-groundY)>BOARDING_MARGIN)return;
 run.ferry={boat,offset:p.x-boat.x};
 run.stats.ferries++;
 p.y=groundY;p.on=true;p.support=boat;p.vy=0;p.slide=0;p.boost=0;p.buffer=0;p.speed=0;p.running=false;
 run.events.push('water');
}

export function moveFerry(run,dt,floor){
 const {boat,offset}=run.ferry,p=run.p;
 p.x=Math.min(boat.end+14,p.x+FERRY_SPEED*dt);
 p.y=floor(p.x);p.surface='madera';p.speed=0;
 if(p.x<boat.end+14)return;
 run.dockedFerries.set(boat.x,boat.end-offset);
 run.ferry=null;p.support=null;p.speed=run.cruise;p.grace=.1;
 run.stats.tricks++;
 run.events.push('clean');
}

export function ferryLeft(run,boat){
 return run.ferry?.boat===boat?run.p.x-run.ferry.offset:run.dockedFerries.get(boat.x)??boat.x;
}
