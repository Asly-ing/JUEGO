const CRUMBLE_SECONDS=.52;
const CUT_RAMP=114;

// Cada secuencia usa coordenadas del recorrido. Las plataformas son de un solo sentido.
const sections={
  2:{
    objects:[['marketCrowd',1715],['marketCrowd',3920],['marketCrowd',6580]],
    buses:[2490,5670,7780],
    platforms:[['marketLanding',2935,225,106],['marketLanding',6115,210,106],['marketLanding',8225,205,106]]
  },
  4:{
    mud:[[1360,1550],[3840,4040],[7430,7660]],
    objects:[['stormStrike',1520],['stormStrike',4055],['stormVortex',5370],['stormStrike',6420],['stormStrike',7680]],
    platforms:[['stormBank',5215,475,53]]
  },
  6:{
    cuts:[[1620,2110,76],[4000,4520,101],[7020,7590,98]],
    platforms:[
      ['rootStep',1500,145,42],['crumbleLedge',1700,178,87],['rootStep',1930,164,65],
      ['rootStep',3865,148,40],['crumbleLedge',4070,188,88],['rootStep',4320,170,62],
      ['rootStep',6870,154,40],['crumbleLedge',7080,176,86],['rootStep',7310,180,63]
    ]
  },
  7:{
    objects:[['crossingHerd',1980],['crossingHerd',4255],['crossingHerd',6750]],
    floods:[[1200,1282],[2680,2762],[3950,4032],[5810,5892],[7920,8002]]
  }
};

export const specialPlatforms=new Set(['treeStand','stormBank','rootStep','crumbleLedge','marketLanding']);

export function addSetPieces(id,objects,hazards,mud,regional){
 const layout=sections[id];
 if(!layout)return;
 for(const [type,x,w,h] of layout.platforms||[])objects.push({type,x,w,h,fork:type==='stormBank'?'bank':'special'});
 for(const [type,x] of layout.objects||[]){
   const {w,h}=regional[type];
   objects.push({type,x,w,h});
 }
 for(const x of layout.buses||[]){
   objects.push({type:'marketBus',x,w:157,h:65});
 }
 for(const [x,end] of layout.mud||[])mud.push(id===4?{x,end,water:true}:{x,end});
 for(const [x,end] of layout.floods||[])hazards.push({x,end,danger:true,water:true,breach:true});
}

export function cutDepth(id,x){
 const cuts=sections[id]?.cuts;
 if(!cuts)return 0;
 for(const [start,end,depth] of cuts){
   if(x<=start||x>=end)continue;
   const fade=Math.min(1,(x-start)/CUT_RAMP,(end-x)/CUT_RAMP);
   return depth*fade*fade*(3-2*fade);
 }
 return 0;
}

export function crumbleAge(run,o){
 return o.type==='crumbleLedge'?run.clock-(run.crumbleStarts.get(o.x)??Infinity):-Infinity;
}

export function supportsPlayer(run,o){
 return crumbleAge(run,o)<CRUMBLE_SECONDS;
}

export function touchCrumble(run,o){
 if(o.type==='crumbleLedge'&&!run.crumbleStarts.has(o.x)){
   run.crumbleStarts.set(o.x,run.clock);
   run.events.push('rustle');
 }
}
