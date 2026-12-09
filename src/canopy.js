const SWING_TIME=.83;
const START_ANGLE=-.92;
const END_ANGLE=1.02;
const HAND_HEIGHT=57;
const GRAB_WINDOW=60;

// Los puntos de control quedan entre barrancos, sobre suelo firme.
const crossings=[710,1620,2500,3480,4390,5320,6480,7440,8670];
export const canopyPlatforms=new Set(['canopyEntry','canopyLanding','canopyBough']);

const forestObstacles=[
 [230,'canopySeeds'],[1230,'forestThorns'],[2120,'hangingBranch'],
 [2980,'canopySeeds'],[3940,'forestThorns'],[4830,'hangingBranch'],
 [5860,'canopySeeds'],[6990,'hangingBranch'],[7960,'forestThorns'],[9170,'canopySeeds']
];

export function addCanopy(objects,hazards,regionalTypes){
 for(const [index,x] of crossings.entries()){
   const radius=151+index%3*9;
   objects.push(
     {type:'canopyBough',x:x-505,w:156,h:38,baseX:x},
     {type:'canopyEntry',x:x-320,w:272,h:67+index%2*5,baseX:x},
     {type:'swingVine',x,w:245,h:0,pivotX:x+71,pivotY:142-index%2*8,radius},
     {type:'canopyLanding',x:x+209,w:240,h:72-index%3*6,baseX:x}
   );
   hazards.push({x:x+12,end:x+219,danger:true,ravine:true,vineX:x});
 }
 for(const [x,type] of forestObstacles){
   const {w,h}=regionalTypes[type];
   objects.push({x,type,w,h});
 }
}

export function vineTip(vine,phase){
 const angle=START_ANGLE+(END_ANGLE-START_ANGLE)*phase;
 return {x:vine.pivotX+Math.sin(angle)*vine.radius,y:vine.pivotY+Math.cos(angle)*vine.radius,angle};
}

export function catchVine(run,objects,floor){
 const p=run.p;
 if(!p.jumped||p.on||p.stun||run.swing||p.y>floor(p.x)-25)return;
 for(const vine of objects){
   if(vine.type!=='swingVine'||run.visited.has('vine/'+vine.x))continue;
   const tip=vineTip(vine,0);
   if(p.x<tip.x-38||p.x>tip.x+GRAB_WINDOW||Math.abs(p.y-tip.y-HAND_HEIGHT)>66)continue;
   const offset=Math.max(-1,Math.min(1,(p.x-vine.pivotX)/vine.radius));
   const phase=Math.max(0,(Math.asin(offset)-START_ANGLE)/(END_ANGLE-START_ANGLE));
   run.swing={vine,phase};
   run.visited.add('vine/'+vine.x);
   const grip=vineTip(vine,phase);
   p.x=grip.x;p.y=grip.y+HAND_HEIGHT;p.vy=0;
   p.support=null;p.buffer=0;p.grace=0;p.slide=0;p.boost=0;p.running=false;p.jumped=false;
   run.events.push('rustle');
   break;
 }
}

export function moveSwing(run,input,dt){
 const {p,swing}=run;
 const phase=Math.min(1,swing.phase+dt/SWING_TIME);
 const tip=vineTip(swing.vine,phase);
 // La tolerancia de agarre nunca arrastra al personaje hacia atrás.
 p.x=Math.max(p.x,tip.x);p.y=tip.y+HAND_HEIGHT;
 p.speed=phase<.8?300:268;p.on=false;swing.phase=phase;
 if(phase<1&&!(input.press&&phase>=.79))return;
 p.vy=-285;p.held=.27;p.buffer=0;
 run.vineDrops.set(swing.vine.x,{phase,time:run.clock});
 run.stats.vines++;run.stats.tricks++;run.events.push('clean','jump');
 run.swing=null;
}
