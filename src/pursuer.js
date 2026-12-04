export const initialGap={Paseo:285,Llanero:195,'Cimarrón':155};
export function newBull(x){return {x,speed:0,detour:0,pose:'look',shake:0,wasWet:false};}
export function moveBull(b,p,dt,{base,difficulty,wet,parallel,final,level=0,time=0,stumbled=false,gust=false,descent=0}){
  const gap=p.x-b.x;
  // El toro corre todo el recorrido, incluso cuando queda fuera del encuadre.
  b.charge=stumbled&&level===2?1.15:Math.max(0,(b.charge||0)-dt);
  const wingbeat=time%4.2;
  const variations=[0,p.running?18:-5,b.charge?28:-3,wet?20:-7,gust?28:-3,wingbeat>3.35?28:-6,Math.min(38,descent*2)-4,0];
  b.warning=level===5&&wingbeat>2.65&&wingbeat<=3.35?'¡Aleteo arriba!':b.charge?'¡Embestida!':'';
  const target=final?base*1.28:base+variations[level]+Math.max(-24,Math.min(60,(gap-initialGap[difficulty])*(gap>initialGap[difficulty]?0.21:.085)))-(b.detour>0?base*.54:0)-(wet?14:0);
  b.speed+=(target-b.speed)*Math.min(1,dt*4);b.x+=b.speed*dt;
  b.detour=Math.max(0,b.detour-dt);b.shake=Math.max(0,b.shake-dt);
  if(b.wasWet&&!wet)b.shake=.65;
  b.wasWet=wet;b.pose=b.detour>0||wet?'slip':b.shake?'shake':'run';
  b.parallel=parallel||b.detour>0||final;
}
