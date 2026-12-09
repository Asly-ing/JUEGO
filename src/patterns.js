import {regionalTypes} from './regional.js';
import {BUS_RIDE_DISTANCE} from './marketTraffic.js';

export const rhythm={
  startSeconds:2,endSeconds:.8,stageAdvance:.24,referenceSpeed:238,
  peakSpeed:415,reactionSeconds:.48,jumpRecoverySeconds:.72,restSeconds:1.35,
  firstCue:280,finishReserve:1050
};
// Orden reproducible para que dos marcas de la misma etapa sean comparables.
const patterns=[
 [['chargeBull','gate']],
 [['looseHorse','lowWire'],['marshReeds','lowWire']],
 [['flourSacks']],
 [['whirlpool','breakBridge']],
 [['fallingTree','stormStrike'],['stormStrike','fallingTree']],
 [['divingBird','lowVines']],
 [['looseStones','hangingRoots']],
 [['floodWave','fallenPosts'],['crossingHerd','floodWave']]
];
export function addPatterns(id,objects,hazards,mud,length){
 if(id===0)for(const x of [638,940])objects.push({type:'gate',x,w:34,h:62,herd:x===940});
 const config=rhythm,sequence=patterns[id],avoid=new Set(['deck','balcony','rooftop','wagonTop','lantern','gust','ribbon']);
 const dense=[1,2,4,6,7].includes(id);
 const reserved=objects.filter(o=>!avoid.has(o.type)).map(o=>({x:o.x,end:o.x+o.w+(o.type==='marketBus'?BUS_RIDE_DISTANCE:0)}));
 for(const o of objects)if(o.fork)reserved.push({x:o.x-35,end:o.x+10});
 reserved.push(...hazards,...mud,...[3050,6200,8320].map(x=>({x:x-15,end:x+65})));
 const margin=Math.ceil(config.peakSpeed*config.reactionSeconds);
 const blocks=reserved.sort((a,b)=>a.x-b.x);
 let target=config.firstCue,group=0,beat=0;
 while(target<length-config.finishReserve){
   const pattern=sequence[group%sequence.length],type=pattern[beat];
   const def=regionalTypes[type]||{w:34,h:62};
   const gap=def.action==='jump'?Math.ceil(config.jumpRecoverySeconds*config.peakSpeed):margin;
   const busy=blocks.find(b=>target+def.w+gap>b.x&&target<b.end+margin);
   if(busy){target=busy.end+margin;continue;}
   objects.push({type,x:target,w:def.w,h:def.h,phase:group+beat,herd:type==='gate'&&(id+group)%2===0});
   const progress=Math.min(1,target/length+id/7*config.stageAdvance);
   const seconds=config.startSeconds+(config.endSeconds-config.startSeconds)*progress;
   target+=def.w+Math.max(gap,config.referenceSpeed*seconds*(dense?.86:1));
   if(++beat===pattern.length){group++;beat=0;target+=config.restSeconds*config.referenceSpeed*(dense?.78:1);}
 }
}
