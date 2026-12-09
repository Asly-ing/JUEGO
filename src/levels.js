// Cada frase ocupa 3 200 unidades. Las letras se sitúan en diez compases.
import {addEncounters} from './encounters.js';
import {addHighRoutes} from './highRoutes.js';
import {addPatterns} from './patterns.js';
import {addSetPieces,cutDepth} from './setPieces.js';
import {regionalTypes} from './regional.js';
import {addCanopy} from './canopy.js';
export const LENGTH = 9600;
export const levels = [
  ['El portón abierto','Amanecer',['Patio de la finca','Corrales del hato','Manga de ganado'],
   ['laf...l...','..f..a....','l...f.....'],['Esquiva los toros del corral','Cierra dos talanqueras']],
  ['La sabana partida','Mañana',['Primeras copas','Barrancos del bosque','Salida del dosel'],
   ['..........','..........','..........'],['Cruza cinco lianas','Cruza las nueve lianas']],
  ['Fiesta en la plaza','Mediodía',['Calle de tierra','Plaza del mercado','Patios traseros'],
   ['.....c....','b....c....','..........'],['Cruza el tablado de la plaza','Esquiva todas las carretas']],
  ['El paso del río','Tarde',['Orilla de las canoas','Embarcadero inundado','Playón de regreso'],
   ['..v....s..','..q....v..','q....s....'],['Viaja en las dos barcas','Cruza sin caer al paso inferior']],
  ['La tormenta del estero','Atardecer',['Estero en calma','Palmar bajo la lluvia','Cobertizo de zinc'],
   ['.....t....','g...t...z.','..t...g...'],['Pasa tres ramas sin tropezar','Usa el impulso con viento a favor']],
  ['El camino de los faroles','Noche',['Caserío iluminado','Pasarela de la luna','Laguna de luciérnagas'],
   ['.....n....','n....n....','..n.......'],['Sigue tres pasarelas bajo la luna','Termina sin tropiezos']],
  ['La barranca','Madrugada',['Alto de la bruma','Bajada de los troncos','Fondo de la barranca'],
   ['..........','..........','..........'],['Aterriza arriba en dos bajadas','Esquiva dos pedregales']],
  ['Tierra alta','Nuevo amanecer',['El terraplén','La última bifurcación','Entrada al potrero'],
   ['..........','p....p....','..p.......'],['Toma dos rutas altas','Cierra el portón al primer intento']]
].map(([name,light,zones,score,challenges],id)=>({id,name,light,zones,score,challenges,length:LENGTH}));
export function zoneAt(level,x) {
  const t=x/LENGTH;
  if(level===7)return t<.5?0:t<.9?1:2;
  return t<.34?0:t<.74?1:2;
}
export function ground(level,x){
  const cut=cutDepth(level,x);
  if(level===6||level===7&&x<LENGTH*.80)return 399+28*Math.sin(x/540)+16*Math.sin(x/265)+cut;
  return 402+4*Math.sin(x/480)+cut;
}
export function makeCourse(id,difficulty='Llanero'){
  const objects=[],hazards=[],mud=[], forks=[];
  const add=(type,x,w,h,extra={})=>objects.push({type,x,w,h,...extra});
  for(const [bar,phrase] of levels[id].score.entries()){
    for(const [beat,code] of [...phrase].entries()){
      const x=bar*3200+beat*320+ (id===0&&bar===0?450:220);
      if(code==='.')continue;
      if(code==='f'){
        add('gate',x+210,42,65,{herd:bar!==1});
      }else if('bdp'.includes(code)){
        const w=code==='b'?940:code==='d'?670:550;
        add({b:'deck',d:'rockShelf',p:'levee'}[code],x,w,code==='d'?81:67,{fork:code});
        forks.push({x,end:x+w,code});
      }else if(code==='q'){
        const end=x+740;
        add('ferry',x-82,225,0,{end});
        hazards.push({x,end,danger:true,water:true,ferry:true});
      }else if('vrs'.includes(code)){
        const danger=code==='r';const span=320;
        add(code==='s'?'sink':'canoe',x+52,205,18,{amplitude:code==='s'?0:27,phase:bar+beat});
        if(danger)add('canoe',x+304,200,18,{amplitude:18,phase:bar+beat+.65});
        hazards.push({x,end:x+(danger?536:span),danger,water:true});
      }else if(code==='n'){
        add('moonBridge',x,620,42,{fork:'n'});for(let j=0;j<4;j++)add('lantern',x+j*170,18,65,{bridge:x});
      }else if(code==='g')add('gust',x,330,0);
      else{
        const type={l:'log',a:'beam',c:'cart',t:'branch',z:'zinc'}[code];
        add(type,x,type==='cart'?52:type==='beam'?75:42,type==='beam'||type==='zinc'?38:28,{phase:beat});
        if(id===0&&difficulty==='Cimarrón'&&beat<8&&phrase[beat+1]==='.'&&bar%2===1)add('log',x+202,34,24);
      }
    }
  }
  addEncounters(objects,id);
  addHighRoutes(objects,id);
  addSetPieces(id,objects,hazards,mud,regionalTypes);
  if(id===1)addCanopy(objects,hazards,regionalTypes);
  else addPatterns(id,objects,hazards,mud,LENGTH);
  if(id===7){add('corralWalk',LENGTH-850,680,54,{fork:'outside'});add('finalgate',LENGTH-120,60,90);}
  return {objects:objects.sort((a,b)=>a.x-b.x),hazards,mud,forks};
}
