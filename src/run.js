import {chapters} from './story.js';
import {highTypes,bounceFromAwning} from './highRoutes.js';
import {signals,interact} from './encounters.js';
import {ground,levels,makeCourse,LENGTH} from './levels.js';
import {movePlayer,pace} from './player.js';
import {initialGap,moveBull} from './pursuer.js';
import {restore,saveCheckpoint} from './checkpoints.js';
import {trackCamera} from './camera.js';
export const platformTypes=new Set(['deck','canoe','sink',...highTypes]);
export function createRun(id=0,difficulty='Llanero',gap=initialGap[difficulty],start=0){
  const r={id,difficulty,course:makeCourse(id,difficulty),elapsed:0,clock:0,hit:new Set(),used:new Set(),visited:new Set(),events:[],lastSupport:null,
    stats:{chain:0,bestChain:0,tricks:0,high:0,first:false,gates:0,boosts:0,carts:0,boats:0,wet:0,branches:0,tailwind:false,moon:0,hits:0,downs:0,lowDown:0,market:false,finalTries:0}};
  restore(r,start,gap);r.snapshot={x:start,stats:{...r.stats},visited:[]};return r;
}
export function placement(r,o){
  const t=r.clock,deck=o.type==='deck',canoe=o.type==='canoe';
  const left=o.x+(canoe?o.amplitude*Math.sin(t*1.9+o.phase):o.type==='cart'?28*Math.sin(t*2.1+o.phase):0);
  let top=ground(r.id,o.x);
  if(highTypes.has(o.type))top=ground(r.id,o.baseX)-o.h;
  if(deck)top-=o.h;
  if(canoe||o.type==='sink')top+=4*Math.sin(t*2.3+o.phase)+(o.sag||0);
  return {o,left,top};
}
function once(r,key,fn){if(!r.visited.has(key)){r.visited.add(key);fn();}}
export function step(r,input={},dt=1/60){
  r.events=[];if(r.status!=='playing')return;
  const p=r.p,b=r.b,base=pace[r.difficulty],c=r.course;
  r.cruise=base;r.clock+=dt;r.elapsed+=dt;r.intro=Math.max(0,r.intro-dt);
  const water=c.hazards.find(h=>p.x>h.x-8&&p.x<h.end+8);
  const wet=!!water||c.mud.some(m=>p.x>m.x&&p.x<m.end);
  const nearby=c.objects.filter(o=>Math.abs(o.x-p.x)<1100);
  const platforms=nearby.filter(o=>platformTypes.has(o.type)).map(o=>placement(r,o));
  for(const {o} of platforms)if(o.type==='sink')o.sag=Math.min(19,Math.max(0,(o.sag||0)+(p.support===o?25:-12)*dt));
  const gust=nearby.find(o=>o.type==='gust'&&p.x>o.x&&p.x<o.x+o.w);
  r.wind=gust?27:0;r.windWarning=nearby.some(o=>o.type==="gust"&&o.x>p.x&&o.x-p.x<240);
  const descent=r.id===6?Math.max(0,ground(6,p.x+75)-ground(6,p.x))*2.3:0;
  movePlayer(p,input,dt,{base:base+descent,wind:r.wind,platforms,muddy:wet&&!p.support,
    floor:x=>ground(r.id,x)+(water&&!water.danger&&x>water.x&&x<water.end?30:0),
    danger:x=>water?.danger&&x>water.x&&x<water.end,events:r.events});
  if(p.on)p.rebounding=false;
  if(p.support?.type==='awning')bounceFromAwning(r,p.support);
  if(r.events.includes('boost')){r.stats.boosts++;if(gust)r.stats.tailwind=true;}
  if(water&&!p.support&&p.on&&p.y>ground(r.id,p.x)+15)once(r,'wet'+water.x,()=>{r.stats.wet++;r.events.push('water');});
  if(p.support){const o=p.support;once(r,'p'+o.x,()=>{
    if(o.type==='canoe')r.stats.boats++;if(o.fork==='outside')r.outside=true;
    if(o.fork){r.stats.high++;if(o.fork==='n')r.stats.moon++;if(o.fork==='d')r.stats.downs++;if(o.fork==='b'&&p.x>=LENGTH*.34)r.stats.market=true;if(o===c.objects.find(v=>v.fork))r.stats.first=true;}
  });}
  const finale=r.id===7&&p.x>=LENGTH-790;
  if(finale){
    // Alma toma la manga exterior mientras Lucero entra por el portón.
    if(p.x>LENGTH-103){p.x=LENGTH-103;p.speed=0;}
    if(r.outside&&input.gate&&p.x>=LENGTH-200&&b.x>LENGTH-111&&b.x<LENGTH+190){r.finalClosed=true;r.status='won';r.events.push('gate','win');}
    if(!r.finalClosed&&b.x>=LENGTH+190){r.status='lost';r.reason=r.outside?'Lucero pasó de largo':'Toma el atajo exterior para alcanzar el pestillo';}
  }
  for(const o of nearby){
    if(signals[o.type]){interact(r,o,input,ground(r.id,o.x));continue;}
    const {left,top}=placement(r,o),offset=p.x-left;
    if(o.type==='gate'&&input.gate&&Math.abs(offset)<100&&p.y>top-39&&!r.used.has(o.x)){
      r.used.add(o.x);b.detour=1.8;r.stats.gates++;if(o.fork==='d')r.stats.lowDown++;r.events.push('gate');
    }
    if(!['beam','zinc','cart','log','branch'].includes(o.type))continue;
    if(o.type==='cart'&&offset<0&&offset>-270)once(r,'cart'+o.x,()=>r.events.push('cart'));
    const overhead=o.type==='beam'||o.type==='zinc';
    const clearance=o.type==='zinc'?o.h+Math.max(0,Math.sin(r.clock*2+o.phase))*34:o.h;
    const bottom=overhead?top-clearance:top;
    if(offset>-10&&offset<o.w+10&&p.y>(overhead?bottom-12:top-o.h)+3&&p.y-(p.slide?25:56)<bottom&&!r.hit.has(o.x)){
      r.hit.add(o.x);p.stun=r.difficulty==='Paseo'?.56:.88;p.charge=0;p.boost=0;r.stats.hits++;if(o.type==='cart')r.stats.carts++;r.events.push('stumble');
    }
    if(o.type==='branch'&&offset>o.w+10&&!r.hit.has(o.x))once(r,'branch'+o.x,()=>r.stats.branches++);
  }
  const bank=r.id===3&&b.x>LENGTH*.35&&b.x<LENGTH*.94;
  if(r.events.includes('clean')){r.stats.chain++;r.stats.bestChain=Math.max(r.stats.bestChain,r.stats.chain);}
  if(r.events.includes('stumble'))r.stats.chain=0;
  moveBull(b,p,dt,{base,level:r.id,time:r.clock,descent,gust:!!gust,stumbled:r.events.includes('stumble'),difficulty:r.difficulty,wet:bank||c.mud.some(m=>b.x>m.x&&b.x<m.end)||(!bank&&c.hazards.some(h=>b.x>h.x&&b.x<h.end)),parallel:bank||p.support?.type==='deck',final:finale});
  if(r.id===5&&r.clock%4.2>=2.65&&(r.clock-dt)%4.2<2.65)r.events.push('wing');
  if(r.status==='playing'&&(p.y>555||(!b.parallel&&p.x-b.x<29))){r.status='lost';r.reason=p.y>555?'La creciente cubrió el paso':'Alma perdió terreno ante '+chapters[r.id][0].toLocaleLowerCase('es');r.events.push('fall');}
  if(r.id!==7&&p.x>=LENGTH){r.status='won';r.events.push('win');}
  if(r.status==='playing')saveCheckpoint(r);
  trackCamera(r.camera,p,r.id,dt,input.reduced);
}
export function medals(r){const s=r.stats;return [[s.first,s.gates>=2],[s.high>0,s.boosts>=3],[s.market,s.carts===0],[s.boats>=4,s.wet===0],[s.branches>=3,s.tailwind],[s.moon>=3,s.hits===0],[s.downs>=2,s.lowDown>0],[s.high>=2,s.finalTries===0]][r.id];}
export {levels};
