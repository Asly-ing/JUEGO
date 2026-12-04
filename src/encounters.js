// Tramos compuestos a mano. Las posiciones dejan sitio para leer la siguiente acción.
const scenes = [
  [[1770,'bale'],[2740,'grid'],[5170,'bale','ribbon'],[7520,'grid','bale'],[8970,'bale','ribbon']],
  [[2105,'ruts'],[2730,'rollers'],[3940,'ruts','ribbon'],[5550,'rollers','ruts'],[8850,'ruts','grid']],
  [[1067,'basket'],[2640,'rollers'],[4590,'basket','ribbon'],[5650,'rollers','basket'],[8280,'basket','ribbon']],
  [[1345,'net'],[2860,'net','ribbon'],[4690,'grid'],[7500,'net','grid'],[8700,'net','ribbon']],
  [[1170,'sail'],[2620,'ruts'],[5400,'sail','ribbon'],[7720,'ruts','sail'],[8700,'sail','grid']],
  [[1067,'beacon'],[2680,'hammock'],[4300,'beacon','ribbon'],[5740,'hammock','ribbon'],[8060,'beacon','basket']],
  [[1067,'spring','ribbon'],[2740,'bale'],[4340,'spring','ribbon'],[5700,'grid','spring'],[8000,'spring','ribbon']],
  [[1067,'grid','ribbon'],[2450,'sail','ruts'],[4380,'spring','ribbon'],[5800,'net','basket'],[7850,'bale','grid']]
];
export const signals={
 rollers:['→','Corre sobre los rodillos para salir disparada'],hammock:['↑','Cae sobre el chinchorro para rebotar'],
 bale:['↑','El fardo rueda hacia ti'],grid:['→ / ↑','Cruza el guardaganado a carrera o salta'],
 ruts:['→','Mantén la carrera entre los surcos'],basket:['↓','Lee el vaivén del canasto'],
 net:['E / ↓','Suelta el torno o deslízate bajo la red'],sail:['↓ / →','Espera que suba la lona o pasa por debajo'],
 beacon:['E','Enciende el farol al pasar'],spring:['↑','Salta desde la punta del balancín'],
 ribbon:['↑','Atrapa la cinta en el aire']
};
const widths={bale:38,grid:88,ruts:150,basket:44,net:78,sail:95,beacon:18,spring:82,ribbon:22,rollers:76,hammock:108};
export function addEncounters(objects,id){
 for(const [start,...types] of scenes[id]){
   types.forEach((type,i)=>objects.push({x:start+i*(types[0]==='spring'?170:262),type,w:widths[type],h:0,phase:start*.01}));
 }
}
export function geometry(r,o){
 const wave=Math.sin(r.clock*2.4+o.phase);
 const approach=Math.max(0,Math.min(1,(r.p.x-o.x+320)/370));
 return {shift:o.type==='bale'?48-90*approach:o.type==='basket'?48*wave:0,
   clearance:o.type==='basket'?32+17*wave*wave:o.type==='sail'?34+46*(.5+.5*wave):38};
}
function message(r,text){r.feedback={text,until:r.clock+1.05};}
export function interact(r,o,input,ground){
 const p=r.p,key='enc'+o.x;
 if(r.visited.has(key))return;
 const {shift,clearance}=geometry(r,o),dx=p.x-o.x-shift;
 if(dx < -100 || dx>o.w+30)return;
 const altitude=ground-p.y, body=p.slide?25:56;
 const complete=(label)=>{r.visited.add(key);r.stats.tricks++;r.events.push('clean');message(r,label);};
 if(o.type==='rollers'||o.type==='hammock'){
   if(dx<0||dx>o.w)return;
   if(o.type==='rollers'&&p.on&&input.run){
     p.boost=Math.max(p.boost,.65);complete('¡Empujón de los rodillos!');
   }else if(o.type==='hammock'&&!p.on&&p.vy>0&&altitude>=0&&altitude<=24){
     p.vy=-565;p.rebounding=true;p.held=.27;p.grace=0;complete('¡Rebote en el chinchorro!');r.events.push('jump');
   }
   return;
 }
 if(o.type==='net'||o.type==='beacon'){
   if(input.gate&&dx>=-92&&dx<o.w+12){r.used.add(o.x);r.events.push('gate');p.charge=1;complete(o.type==='net'?'¡Red izada!':'¡Farol encendido!');return;}
 }
 if(o.type==='spring'&&dx>=0&&dx<=o.w+5&&r.events.includes('jump')&&altitude<18){
   p.vy=-650;p.rebounding=true;complete('¡Salto de balancín!');return;
 }
 if(dx < -8 || dx>o.w+8)return;
 if(o.type==='ribbon'){
   if(altitude>32&&altitude<122){r.used.add(o.x);p.charge=1;r.events.push('chime');complete('¡Cinta! Impulso listo');}return;
 }
 if(o.type==='beacon'||o.type==='spring')return;
 const overhead=['sail','basket','net'].includes(o.type);
 const collision=overhead?altitude+body>clearance&&altitude<clearance+25:
   o.type==='bale'?altitude<34:altitude<12&&p.speed<r.cruise+17;
 if(collision){
   r.visited.add(key);r.hit.add(o.x);p.stun=o.type==='ruts'?.53:.44;p.boost=0;p.charge=Math.max(0,p.charge-.25);r.stats.hits++;r.events.push('stumble');
   message(r,o.type==='ruts'?'El barro frena':o.type==='grid'?'Paso en falso':'¡Tropiezo!');return;
 }
 if(dx>o.w-9)complete(({basket:'¡Bajo el canasto!',sail:'¡Lona superada!',net:'¡Bajo la red!',grid:'¡Paso limpio!',ruts:'¡Surcos superados!',bale:'¡Fardo superado!'})[o.type]);
}
