export const pace={Paseo:209,Llanero:224,'Cimarrón':238};
export function newPlayer(y){return {x:0,y,vy:0,speed:0,on:true,grace:.1,buffer:0,held:0,boost:0,charge:1,stun:0,land:0,slide:0,surface:'tierra',support:null,jumped:false};}
export function movePlayer(p,input,dt,course){
  const {base,floor,platforms,muddy,wind,danger,events,roofWalk=0}=course;
  if(input.press)p.buffer=.14;
  if(input.boost&&p.charge>=.999&&p.stun===0){p.boost=.8;p.charge=0;events.push('boost');}
  p.boost=Math.max(0,p.boost-dt);p.stun=Math.max(0,p.stun-dt);p.land=Math.max(0,p.land-dt);
  if(!p.stun&&!p.boost)p.charge=Math.min(1,p.charge+dt/4.4);
  p.slide=input.down&&p.on?.22:Math.max(0,p.slide-dt*(muddy?.55:1));
  const fastLane=p.support?.fork&&!['n','bank'].includes(p.support.fork);
  p.running=!!input.run&&!p.stun;
  const target=p.stun?base*.42:(roofWalk||base)+(p.running?38:0)+(p.boost?90:0)+(fastLane?42:0)+(muddy?-26:0)+wind;
  p.speed+=(target-p.speed)*Math.min(1,dt*(muddy?3:9));
  if(p.buffer>0&&p.grace>0&&!p.stun){p.vy=-500;p.held=0;p.on=false;p.support=null;p.slide=0;p.grace=0;p.buffer=0;p.jumped=true;events.push('jump');}
  const oldY=p.y,oldX=p.x,oldSupport=p.support;
  p.x+=p.speed*dt;p.held+=dt;
  p.vy+=(input.jump&&p.vy<0&&p.held<.27?960:1840)*dt;p.y+=p.vy*dt;
  const bottom=floor(p.x);
  let top=(!danger(p.x)&&p.y>=bottom-2&&(oldY<=bottom+5||p.on))?bottom:Infinity,support=null;
  for(const pf of platforms){
    if(p.x+11<pf.left||p.x-11>pf.left+pf.o.w)continue;
    if(p.vy>=0&&(oldY<=pf.top+4||oldSupport===pf.o)&&p.y>=pf.top-2&&pf.top<top){top=pf.top;support=pf.o;}
  }
  const wasOn=p.on;p.on=Number.isFinite(top);
  if(p.on){if(!wasOn){events.push('land');p.land=.11;}p.y=top;p.vy=0;p.grace=.1;p.support=support;p.jumped=false;}
  else {p.support=null;p.grace=Math.max(0,p.grace-dt);}
  p.buffer=Math.max(0,p.buffer-dt);
  p.surface=p.support?'madera':muddy?'barro':'tierra';
  return {oldX,oldY,support};
}
