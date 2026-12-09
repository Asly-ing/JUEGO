const APPROACH=105;
const DRIVE_SPEED=108;
const EXIT_SPEED=840;
const EXIT_DURATION=.27;
export const BUS_RIDE_DISTANCE=346;
export const ROOF_WALK=65;

export function updateTraffic(run,objects){
 for(const o of objects){
   if(o.type!=='marketBus')continue;
   const trip=run.busDepartures.get(o.x);
   if(!trip&&run.p.x>=o.x-APPROACH){
     run.busDepartures.set(o.x,{started:run.clock,exit:null});
     run.events.push('cart');
   }else if(trip&&!trip.exit&&run.p.support!==o&&busLeft(run,o)>=o.x+BUS_RIDE_DISTANCE){
     leaveBusRoute(run,o);
   }
 }
}

export function busLeft(run,o,time=run.clock){
 const trip=run.busDepartures.get(o.x);
 if(!trip)return o.x;
 if(trip.exit&&time>=trip.exit.time)return trip.exit.left+(time-trip.exit.time)*EXIT_SPEED;
 return o.x+Math.max(0,time-trip.started)*DRIVE_SPEED;
}

export function leaveBusRoute(run,o){
 const trip=run.busDepartures.get(o.x);
 if(!trip||trip.exit)return;
 trip.exit={time:run.clock,left:busLeft(run,o)};
}

export function busExitProgress(run,o){
 const exit=run.busDepartures.get(o.x)?.exit;
 return exit?Math.min(1,Math.max(0,(run.clock-exit.time)/EXIT_DURATION)):null;
}

export function busContact(run,o,left,top){
 const p=run.p;
 if(busExitProgress(run,o)!==null||p.support===o||p.x<left-5||p.x>left+o.w-7||p.y<=top+8||run.hit.has(o.x))return;
 run.hit.add(o.x);run.stats.hits++;run.p.stun=Math.max(run.p.stun,.32);
 run.events.push('stumble');
}
