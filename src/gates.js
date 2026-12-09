export const GATE_REACH=145;
export const GATE_GRACE=18;
const FORK_DETOUR_SECONDS=1.8;
const GATE_DETOUR_SECONDS=.62;
export function canCloseGate(r,o){
 if(o.type==='finalgate')return !r.finalClosed&&r.outside&&r.p.x>=o.x-80&&r.b.x>o.x+9&&r.b.x<o.x+310;
 const distance=o.x-r.p.x;
 return o.type==='gate'&&!r.used.has(o.x)&&distance<=GATE_REACH&&distance>=-GATE_GRACE;
}
export function passGate(r,o,input,previousX){
 if(r.used.has(o.x))return;
 if(input.gate&&canCloseGate(r,o)){
   r.used.add(o.x);
   const delay=o.fork?FORK_DETOUR_SECONDS:GATE_DETOUR_SECONDS;
   r.b.detour=Math.max(r.b.detour,delay);
   r.lastGate={x:o.x,time:r.clock};
   r.stats.gates++;
   r.events.push('gate');
 }else if(previousX<=o.x+GATE_GRACE&&r.p.x>o.x+GATE_GRACE){
   r.status='lost';r.reason='Quedó abierta la talanquera';r.events.push('fall');
 }
}
