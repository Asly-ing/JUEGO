// Coordenadas de entrada de los atajos. La vía baja sigue el recorrido de cada etapa.
const entrances=[[2010],[5100],[1500,4750],[7400],[4450],[7940],[5350],[5510]];
export const highTypes=new Set(['awning','balcony','rooftop','wagonTop']);
export function addHighRoutes(objects,level){
 for(const start of entrances[level]){
   const platform=(type,dx,w,h)=>objects.push({type,x:start+dx,w,h,baseX:start});
   platform('awning',0,126,70);
   platform(level===2||level===5?'balcony':'wagonTop',156,205,148);
   platform('rooftop',418,235,178);
   platform('wagonTop',710,162,90);
 }
}
export function bounceFromAwning(r,o){
 const p=r.p;
 p.vy=-735;p.on=false;p.support=null;p.grace=0;p.buffer=0;p.held=.27;p.land=0;
 p.rebounding=true;r.lastAwning={x:o.x,time:r.clock};r.events.push('bounce');
}
