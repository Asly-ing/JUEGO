import {drawMarketGroup,drawChaser} from './chaseArt.js';

// Hazard coordinates use the ground under the obstacle as their origin.
// Each animal's approach is driven by distance, so every retry has the same tell.
export const regionalTypes = {
  canopySeeds:{w:50,h:33,action:'jump',label:'Semillas rodantes',success:'¡Saltaste sobre las semillas!'},
  forestThorns:{w:66,h:22,action:'jump',label:'Espinas del monte',success:'¡Espinas superadas!'},
  hangingBranch:{w:88,h:25,action:'slide',label:'Rama baja',success:'¡Debajo de la rama!'},
  chargeBull: {w:58,h:47,action:'jump',label:'Toro bravo',hint:'Al bajar los cuernos, salta sobre el toro',success:'¡Por encima de los cuernos!'},
  looseHorse: {w:66,h:54,action:'jump',label:'Caballo suelto',hint:'Salta cuando el caballo cruce el camino',success:'¡Caballo sorteado!'},
  divingBird: {w:49,h:25,action:'slide',label:'Gavilán en picada',hint:'Sigue su sombra y deslízate bajo el ala',success:'¡Bajo las alas!'},
  breakBridge: {w:108,h:10,action:'run',label:'Puente quebradizo',hint:'Corre sobre las tablas que empiezan a ceder',success:'¡Cruzaste antes de que cediera!'},
  whirlpool: {w:76,h:16,action:'jump',label:'Remolino',hint:'Salta antes del anillo de espuma',success:'¡Al otro lado del remolino!'},
  fallingTree: {w:86,h:32,action:'jump',label:'Árbol que cae',hint:'Mira cómo se inclina y salta el tronco',success:'¡Tronco superado!'},
  flourSacks: {w:51,h:37,action:'jump',label:'Costales de yuca',hint:'Salta los costales que caen de la carreta',success:'¡Pasaste los costales!'},
  marshReeds: {w:68,h:12,action:'run',label:'Juncal anegado',hint:'Mantén la carrera al entrar en los juncos',success:'¡Atravesaste el juncal!'},
  lowWire: {w:72,h:28,action:'jump',label:'Alambre caído',hint:'Salta el alambre entre los postes marcados',success:'¡Alambre superado!'},
  stormStrike: {w:62,h:26,action:'jump',label:'Descarga en el charco',hint:'Salta el charco cuando aparezca el aviso amarillo',success:'¡Charco esquivado!'},
  lowVines: {w:63,h:24,action:'slide',label:'Lianas del morichal',hint:'Deslízate bajo las lianas',success:'¡Bajo las lianas!'},
  looseStones: {w:65,h:29,action:'jump',label:'Piedras sueltas',hint:'Salta cuando las piedras lleguen al sendero',success:'¡Pedregal superado!'},
  hangingRoots: {w:70,h:28,action:'slide',label:'Raíces de la barranca',hint:'Agáchate bajo las raíces',success:'¡Bajo las raíces!'},
  floodWave: {w:62,h:31,action:'jump',label:'Ola de la creciente',hint:'Salta por encima de la espuma',success:'¡Ola superada!'},
  fallenPosts: {w:85,h:24,action:'slide',label:'Postes del terraplén',hint:'Deslízate bajo los postes inclinados',success:'¡Postes superados!'},
  marketCrowd: {w:138,h:63,action:'crowd',label:'Multitud del mercado',success:'¡Por encima del gentío!'},
  stormVortex: {w:258,h:32,action:'run',label:'Remolino del estero',success:'¡Fuera de la corriente!'},
  crossingHerd: {w:102,h:47,action:'jump',label:'Ganado en cruce',success:'¡Ganado esquivado!'}
};
export const isRegional = o => Object.hasOwn(regionalTypes,o.type);
const WARNING_DISTANCE=340;
const RUN_SPEED_BONUS=16;
const clamp = v => Math.max(0,Math.min(1,v));
const ease = v => {const u=clamp(v);return u*u*(3-2*u);};

function geometry(r,o) {
  const distance=r.p.x-o.x, def=regionalTypes[o.type];
  const approach=ease((distance+300)/225);
  const cross=ease((distance+115)/175);
  const dx=o.type==='chargeBull'?51-67*cross:o.type==='looseHorse'?39-52*cross:
    o.type==='divingBird'?28-42*cross:o.type==='canopySeeds'?24-38*cross:0;
  const clearance=o.type==='divingBird'?34+102*(1-approach):def.action==='slide'?34:0;
  return {distance,approach,cross,dx,clearance,w:o.w||def.w,h:o.h||def.h};
}

const HERD_SPACING=76;
function herdHead(distance){return Math.max(-360,Math.min(375,-1.42*distance));}

export function interactRegional(r,o,input,groundY,floor=()=>groundY) {
  const key='regional/'+o.type+'/'+o.x;
  if(r.visited.has(key))return;
  const {distance,dx,w,h,clearance}=geometry(r,o),def=regionalTypes[o.type];
  if(distance < -WARNING_DISTANCE || distance > w+105)return;
  if(distance < -115 && !r.visited.has('alert/'+key)){
    r.visited.add('alert/'+key);
    r.events.push(({divingBird:'wing',whirlpool:'water',breakBridge:'cart',stormStrike:'thunder',floodWave:'water',
      crossingHerd:'whistle',stormVortex:'water'})[o.type]||'rustle');
  }
  let left=distance-dx, altitude=groundY-r.p.y;
  if(o.type==='crossingHerd'){
    const head=herdHead(distance);
    const contact=[0,1,2].map(i=>head+i*HERD_SPACING).find(x=>Math.abs(distance-x)<27);
    if(contact===undefined&&distance<head+2*HERD_SPACING+27)return;
    if(contact!==undefined){left=10;altitude=floor(o.x+contact)-r.p.y;}
    else left=w+8;
  }
  // Small inset keeps tails, feathers, splinters and branches decorative.
  const front=def.action==='run'?w*.32:2, back=w-3;
  if(left < front-7)return;
  if(left <= back+7){
    const body=r.p.slide?23:50;
    let hit;
    if(def.action==='crowd'){
      if(altitude>=42||r.visited.has('crowd/'+key))return;
      r.visited.add('crowd/'+key);r.visited.add(key);
      r.p.stun=Math.max(r.p.stun,.26);r.p.speed*=.78;
      r.feedback={text:'Alma se abre paso entre los puestos',until:r.clock+.8};
      return;
    }
    if(def.action==='slide')hit=altitude+body>clearance+2 && altitude<clearance+h-4;
    else if(o.type==='breakBridge')hit=altitude<h-2&&r.p.speed<r.cruise+RUN_SPEED_BONUS;
    else if(def.action==='run')hit=altitude<h-2 && !(input.run||r.p.boost>0);
    else hit=altitude<h-4 && altitude+body>3;
    if(hit){
      r.visited.add(key);r.hit.add(o.x);r.stats.hits++;
      r.p.stun=Math.max(r.p.stun,r.difficulty==='Paseo'?.40:.58);
      r.p.charge=Math.max(0,r.p.charge-.27);r.p.boost=0;
      r.events.push('stumble');
      r.feedback={text:def.label+' · tropiezo',until:r.clock+1};
      return;
    }
  }
  if(left>=back+7){
    r.visited.add(key);r.stats.tricks++;r.events.push('clean');
    if(o.type==='chargeBull')r.stats.bulls++;
    if(o.type==='looseStones')r.stats.stones++;
    r.feedback={text:def.success,until:r.clock+1.1};
  }
}

const ink='#403631', paths=new Map();
function paint(c,data,fill,edge=ink,width=1.25){
  if(!paths.has(data))paths.set(data,new Path2D(data));
  const p=paths.get(data);
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p);}
}
function oval(c,x,y,rx,ry,color,a=0){
  c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function line(c,color,width,...p){
  c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function limb(c,x,y,a,b,len,color){
  c.save();c.translate(x,y);c.rotate(a);
  line(c,ink,4.8,0,0,1,len*.52);line(c,color,3.4,0,0,1,len*.52);
  c.translate(1,len*.52);c.rotate(b);
  line(c,ink,3.5,0,0,-2,len*.43);line(c,color,2,0,0,-2,len*.43);
  oval(c,-2.9,len*.45,3,1.8,'#413d37');c.restore();
}
function dust(c,x,y,t,count,color){
  for(let i=0;i<count;i++){
    const f=(t*1.5+i/count)%1;
    c.save();c.globalAlpha*=.65*(1-f);
    oval(c,x+f*(14+i*2),y-Math.sin(f*Math.PI)*7,1.3+f*4,1+f*2,color);c.restore();
  }
}
function animal(c,g,t,horse){
  const {w,h,approach,cross}=g;
  const wave=Math.sin(t*(cross>.15?15:6));
  const coat=horse?'#b5784a':'#ad6040', shade=horse?'#78513d':'#794234';
  oval(c,w*.55,1,w*.52,4.3,'rgba(61,48,38,.28)');
  c.save();c.scale(w/68,h/53);
  c.translate(0,-Math.abs(wave)*(cross>.1?2:1));
  limb(c,18,-19,.2+wave*.6,-.3,21,shade);limb(c,51,-21,-wave*.82,.4,21,shade);
  if(horse){
    paint(c,'M52-32 Q61-43 70-34 Q74-31 77-36 Q78-26 71-23 Q65-22 61-30 L56-23Z','#654639');
    paint(c,'M12-33 Q16-40 25-39 Q36-35 43-38 Q55-42 59-35 Q64-28 56-19 Q50-17 46-21 Q35-17 22-21 Q13-15 11-23Z',coat);
    paint(c,'M16-27 Q9-30 5-39 L0-40 Q-4-39-4-43 Q-5-46 1-48 L7-51 6-57 11-54 13-58 15-52 Q24-49 26-36 L25-29Z',coat);
    paint(c,'M13-52 Q24-51 30-38 L26-37 29-32 23-35 22-39 19-38 17-46Z','#52413a');
    paint(c,'M2-49 L6-49 3-45-1-43-3-44Z','#f3d1a4',null);
    oval(c,6.4,-48.1,1.25,1.05,ink);oval(c,-2,-43.2,1.15,.78,ink);
    paint(c,'M18-29 Q26-21 36-24 Q44-24 52-28 Q49-21 38-20 L28-19 20-21Z','#986040',null);
    // Broken lead trails behind the animal, identifying a loose horse.
    line(c,'#cba779',1.6,0,-42,8,-45,10,-40,15,-38);
    line(c,'#cba779',1.35,11,-40,18,-39,27,-36,35,-38);
  } else {
    paint(c,'M50-31 Q64-37 68-28 Q74-22 77-30 Q79-19 72-20 Q66-21 65-25 Q61-31 51-25Z',shade);
    paint(c,'M8-31 Q7-42 16-47 Q24-51 31-43 Q34-38 42-39 Q55-41 60-33 Q65-24 54-19 Q46-15 40-21 Q28-16 19-19 L13-15 11-21 Q6-23 8-31Z',coat);
    paint(c,'M14-40 Q22-50 29-41 L33-37 28-38 28-35 24-37 19-32 20-38Z','#cc875b',null);
    c.save();c.translate(12,-32);c.rotate(-.16-approach*.30);
    paint(c,'M-1-6 Q-8-15-14-21 Q-14-11-6-4Z','#e6c999');
    paint(c,'M6-9 Q-3-15-10-10 Q-17-7-18-1 L-21 6 Q-18 12-10 10 L0 5 4 7 6 1 10-4Z',coat);
    paint(c,'M2-8 Q6-5 10-4 Q13-10 17-12 Q8-14 2-8Z',shade);
    paint(c,'M-4-9 Q-10-11-17-19 Q-18-11-11-7 L-7-5Z','#f1d8a4');
    paint(c,'M-17 0 Q-23 1-22 6 Q-21 12-13 10 L-9 8-10 3Z','#cc9b7c');
    oval(c,-18,4.6,1.5,.8,ink);line(c,'#4a342d',1.6,-11,-5,-6,-3);oval(c,-10,-3,1,.85,ink);
    c.restore();
  }
  limb(c,20,-20,-wave*.78,.14+Math.max(wave,0)*.61,22,coat);
  limb(c,52,-21,.15+wave*.72,-.37-Math.max(wave,0)*.49,24,coat);
  dust(c,horse?56:24,-1,t,horse?5:8,'#d9b47e');c.restore();
}
function bird(c,g,t){
  const w=g.w, flap=Math.sin(t*8);
  oval(c,w*.44,0,12+g.approach*13,2.4,'rgba(43,49,42,.37)');
  c.translate(w*.5,-g.clearance-10);
  c.save();c.rotate(-.22+flap*.24);
  paint(c,'M0 0 Q4-13 22-17 L33-18 27-14 33-15 26-10 31-11 20-5 15-6 7 1Z','#866749');
  c.restore();
  paint(c,'M-15-2 Q-16-9-10-10 Q-5-12 0-6 Q8-5 18-8 L26-11 23-5 15 0 7 3 Q-2 9-9 4 L-15 3Z','#9a724e');
  paint(c,'M-9 3 Q-3 4 1-1 L9-3 5 3 Q-2 9-9 4Z','#e7c894',null);
  paint(c,'M-15-6 L-21-4-19 0-18-2-13-2Z','#d5a245');
  oval(c,-12,-6,1,.85,ink);line(c,'#bc9044',1.7,0,4,0,8,-2,9);
  c.save();c.rotate(flap*.39+.20);
  paint(c,'M0-4 Q-5-13-13-23 L-22-30-19-20-24-22-18-15-22-16-14-8-9-9-6-3 0 0Z','#664e40');
  paint(c,'M-4-6 Q-8-14-16-20 L-13-14-15-15-9-8Z','#b18c68',null);c.restore();
}
function bridge(c,g,t){
  const {w,distance}=g;
  oval(c,w/2,6,w*.53,7,'#514d40');
  line(c,'#614930',3,-4,-2,w*.53,6,w+3,-1);
  const count=9;
  for(let j=0;j<count;j++){
    const x=j*w/count;
    const broken=ease((distance-x-6)/45);
    const tremor=ease((distance+110)/95)*(1-broken);
    c.save();c.translate(x+1,broken*15);c.rotate(broken*(j%2?.65:-.38)+Math.sin(t*13+j)*.026*tremor);
    const bw=w/count-1.3;
    c.fillStyle=j%3===0?'#9d714d':'#b78858';c.fillRect(0,-4,bw,7);
    line(c,'#e1b881',1.4,0,-4,bw,-4);line(c,'#705139',1.2,1,-1,bw*.6,-1.5);
    if(j===2||j===5||j===7)line(c,'#4b3f36',1.5,bw*.6,-4,bw*.35,-1,bw*.55,0,bw*.4,3);
    c.restore();
  }
}
function whirlpool(c,g,t){
  const w=g.w;
  oval(c,w*.5,1,w*.55,8.5,'#486c70');oval(c,w*.53,1,w*.36,5.5,'#405c65');
  for(let k=0;k<3;k++){
    c.beginPath();
    for(let i=0;i<=36;i++){
      const f=i/36,a=t*1.9+k*2.09+f*3.9,rad=6+(1-f)*w*.43;
      const x=w*.51+Math.cos(a)*rad,y=1+Math.sin(a)*rad*.235;
      if(i)c.lineTo(x,y);else c.moveTo(x,y);
    }
    c.strokeStyle=k===1?'#daecda':'#9fcac1';c.lineWidth=k===1?1.7:1.1;c.stroke();
  }
  const a=t*1.9;
  oval(c,w*.5+Math.cos(a)*w*.35,Math.sin(a)*5,4,1.7,'#dfae53',Math.sin(a)*.3);
}
function tree(c,g,t){
  const {w,distance}=g,angle=ease((distance+255)/187)*1.40;
  c.save();c.translate(w,-1);c.rotate(-angle);
  paint(c,'M-9 2 Q-4-5-5-16 L-4-47-8-65-7-82-4-76-3-63 0-54 2-68 6-73 5-64 4-48 10-57 13-60 12-55 5-41 3-19 5-7 10 1Z','#8b6648');
  paint(c,'M-3-8 L-1-25 0-50 3-55 1-43 1-19Z','#be9466',null);
  for(let i=0;i<18;i++){
    const a=i*2.4,s=4+i%5,x=Math.cos(a)*16,y=-65+Math.sin(a)*11;
    oval(c,x,y,s,s*.55,['#718154','#859359','#b3a76a'][i%3],a);
  }
  c.restore();
  for(let i=0;i<6;i++){
    const f=(t*.72+i*.14)%1;
    oval(c,w-29-i*4-f*15,-61+f*54,2.8,1.2,'#ba9d57',f*5+i);
  }
  paint(c,'M-4 0 L0-10 4-5 7-13 9-5 14 1Z','#9c7653',null);
}
function sacks(c,g,t){
  const f=ease((g.distance+206)/128);
  for(let i=0;i<3;i++){
    c.save();c.translate([11,33,24][i]+(1-f)*10,[-2,-3,-18][i]-(1-f)*(i+1)*7);
    c.rotate([-.17,.22,-.04][i]-(1-f)*.55);
    paint(c,'M-4-18 L-7-23-3-21 0-24 3-20 7-22 4-17 Q12-14 12-4 Q12 1 8 2 L-9 2 Q-14 0-11-7 Q-10-14-4-18Z',i===2?'#dbb87f':'#c9a676');
    line(c,'#856c52',1.5,-5,-17,4,-17);line(c,'#e9cb97',1,-7,-3,-6,-9,-3,-13);
    c.restore();
  }
  dust(c,38,0,t,5,'#e4cea6');
}
function reeds(c,g,t){
  const {w,distance}=g;
  oval(c,w/2,1,w*.55,5,'#6c7771');
  for(let j=0;j<21;j++){
    const x=(j*31)%w,h=9+(j*17)%19;
    const bend=4+Math.sin(t*2+x)*1.7+12*ease((distance-x+18)/32);
    c.beginPath();c.moveTo(x,1);c.quadraticCurveTo(x+1,-h*.6,x+bend,-h);
    c.quadraticCurveTo(x+2,-h*.27,x+2,1);c.fillStyle=['#73794d','#89905c','#a3a263'][j%3];c.fill();
    if(j%4===0)oval(c,x+bend,-h,1.4,3.7,'#765c43',.34);
  }
}
function wire(c,{w,h}){
  for(const x of [3,w-3]){
    paintPost(c,x,h+10);
    line(c,'#f6cb76',4,x-3,-h-5,x+4,-h-5);
  }
  for(const y of [-h,-h+10]){
    line(c,'#524e48',1.7,2,y,w*.5,y+5,w-2,y+1);
    for(let x=14;x<w-5;x+=16)line(c,'#6f7068',1.5,x-2,y+1,x+3,y+7);
  }
}
function paintPost(c,x,h){
  line(c,'#634638',6,x,0,x+2,-h);
  line(c,'#c09263',1.4,x-1,-2,x+1,-h+2);
}
function strike(c,{w,distance,approach}){
  const mid=w*.5;
  oval(c,mid,1,w*.52,8,'#61736a');
  c.strokeStyle='#f6d374';c.lineWidth=2.5;
  c.beginPath();c.ellipse(mid,0,w*.51,7,0,0,Math.PI*2);c.stroke();
  if(distance<-24){
    line(c,'#f2cc6c',2,mid,-32-approach*9,mid,-6);
    line(c,'#f2cc6c',2,mid-5,-13,mid,-6,mid+5,-13);
  }else if(distance<42){
    const alpha=Math.max(0,1-Math.abs(distance)/46);
    c.globalAlpha*=alpha;
    line(c,'#bfa168',7,mid+32,-131,mid-8,-72,mid+8,-57,mid,0);
    line(c,'#fff0b1',2.8,mid+32,-131,mid-8,-72,mid+8,-57,mid,0);
    line(c,'#fbde8b',1.7,mid,-1,mid-21,-5,mid-27,0);
  }
}
function vines(c,{w,clearance},t){
  paintPost(c,3,86);paintPost(c,w-2,86);
  line(c,'#463b32',5,0,-85,w,-86);
  for(let x=9;x<w-5;x+=9){
    const lean=Math.sin(t*2.4+x)*3;
    c.beginPath();c.moveTo(x,-83);c.quadraticCurveTo(x-7,-62,x+lean,-clearance);
    c.strokeStyle='#566049';c.lineWidth=3;c.stroke();
    for(let n=0;n<4;n++)oval(c,x+(n%2?4:-4)+lean*.5,-43-n*10,5,2.6,n%2?'#7c925c':'#9b9c5b',n%2?.5:-.7);
  }
}
function stones(c,{w,distance}){
  for(let i=0;i<4;i++){
    const rolling=ease((distance+245)/193);
    c.save();c.translate(8+i*(w-15)/3+(1-rolling)*(15+i*3),-(1-rolling)*(14+i*6));
    c.rotate(i*.14+(1-rolling)*3.1);
    paint(c,'M-12 0 L-13-7-7-19 4-23 11-16 13-6 9 1Z',i%2?'#827771':'#a49787');
    paint(c,'M-12-7 L-7-19 4-23 9-17 1-15-3-6Z','#c6b19a',null);
    c.restore();
  }
}
function wave(c,{w,approach},t){
  oval(c,w*.47,2,w*.59,6,'#809f9c');
  c.save();c.scale(1,.6+approach*.4);
  paint(c,'M-5 1 Q10 1 18-14 Q30-39 53-26 Q61-22 63-14 Q50-20 44-13 Q40-5 65 0 Q34 6-5 1Z','#739c9d','#3f676d');
  line(c,'#d7eee0',2,-2,0,15,-5,29,-22,43,-28,53,-24,60,-16);
  for(let i=0;i<4;i++)oval(c,51+i*4,-20-i*2+Math.sin(t*3+i)*2,2.6,1.4,'#d9e9d8',.6);
  c.restore();
}
function fallenPosts(c,{w,clearance}){
  paintPost(c,5,70);paintPost(c,w-3,60);
  paint(c,'M-5 '+(-clearance-19)+' L'+w+' '+(-clearance-16)+' L'+(w+1)+' '+(-clearance)+' L3 '+(-clearance-4)+'Z','#9f7147');
  line(c,'#e0b57b',2,0,-clearance-16,w-3,-clearance-13);
  for(const x of [14,w-19]){
    line(c,'#e5c393',2,x-3,-clearance-19,x+5,-clearance,x+9,-clearance-17);
  }
}
function roots(c,{w,clearance}){
  line(c,'#665446',13,-5,-clearance-35,19,-clearance-25,46,-clearance-30,w+4,-clearance-28);
  for(let x=5;x<w;x+=11){
    line(c,'#5e4a43',4,x,-clearance-27,x+5,-clearance-13,x-2,-clearance-2);
    line(c,'#9f8062',1.4,x+1,-clearance-23,x+4,-clearance-11,x-1,-clearance-4);
  }
}
function seedPods(c,{w},t){
  for(let i=0;i<3;i++){
    c.save();c.translate(9+i*(w-14)/2,-12+(i%2)*2);c.rotate(-t*5+i*.7);
    oval(c,0,0,10,11,i%2?'#bd9452':'#92704b');
    line(c,'#684d39',2,0,-9,-2,0,0,9);line(c,'#e3b875',1.5,4,-7,6,0,4,7);
    c.restore();
  }
}
function forestThorns(c,{w}){
  line(c,'#514b37',4,-2,0,19,-3,42,-2,w,0);
  for(let i=0;i<10;i++){
    const x=3+i*(w-6)/9,y=-10-(i%3)*4;
    line(c,'#736545',2.8,x,0,x+3,y,x+9,y-4);
    paint(c,'M'+(x+1)+' '+(y+7)+' l-5 -12 9 8Z','#b09059',null);
  }
}
function hangingBranch(c,{w,clearance},t){
  const y=-clearance;
  line(c,'#5b4434',8,-12,y-94,9,y-42,28,y-16,w+3,y-8);
  line(c,'#a27a51',2,-9,y-92,15,y-41,32,y-20,w+2,y-12);
  for(let i=0;i<8;i++){
    const x=21+i*(w-20)/8;
    oval(c,x,y-7-i%3*6+Math.sin(t*2+i),8,3.1,i%2?'#79904d':'#527343',i%2?.4:-.3);
  }
}
function giantVortex(c,{w,distance},t){
  const center=w*.5;
  oval(c,center,7,w*.56,32,'#477d84');oval(c,center,5,w*.47,25,'#396063');oval(c,center,4,24,12,'#263f4d');
  for(let arm=0;arm<4;arm++){
    c.beginPath();
    for(let i=0;i<=48;i++){
      const fraction=i/48,angle=t*1.9+arm*Math.PI/2+fraction*6;
      const radius=15+fraction*w*.49;
      const x=center+Math.cos(angle)*radius,y=4+Math.sin(angle)*radius*.26;
      if(i)c.lineTo(x,y);else c.moveTo(x,y);
    }
    c.lineWidth=2.5;c.strokeStyle=arm%2?'#8dc9c8':'#d2e4ca';c.stroke();
    const angle=t*1.9+arm*1.57,radius=20+(1-ease((distance+120)/300))*w*.4;
    oval(c,center+Math.cos(angle)*radius,3+Math.sin(angle)*radius*.23,9,2.3,'#94734f',angle);
  }
}
function herd(c,{distance},t,groundOffset){
  const head=herdHead(distance);
  if(distance<-190){
    line(c,'#c09750',4,13,1,14,-47);
    paint(c,'M6-45 L15-63 27-45Z','#ddaa50');
    line(c,'#62432b',2,16,-57,16,-51);oval(c,16,-48,1.1,1.1,'#62432b');
  }
  for(let i=0;i<3;i++){
    const offset=head+i*HERD_SPACING;
    c.save();c.translate(offset,groundOffset(offset));
    oval(c,0,1,34,5,'#46312870');
    dust(c,21,2,t+i*.16,6,'#d2a06d');
    const scale=[.98,1.12,.91][i];
    c.scale(-scale,scale);
    drawChaser(c,0,0,{speed:245},t+i*.19,i===1?0:2);c.restore();
  }
}
const painters={chargeBull:(c,g,t)=>animal(c,g,t,false),looseHorse:(c,g,t)=>animal(c,g,t,true),
  divingBird:bird,breakBridge:bridge,whirlpool,fallingTree:tree,flourSacks:sacks,marshReeds:reeds,
  lowWire:wire,stormStrike:strike,lowVines:vines,looseStones:stones,hangingRoots:roots,floodWave:wave,fallenPosts,
  marketCrowd:(c,g,t)=>drawMarketGroup(c,g.w,t,g.approach),stormVortex:giantVortex,crossingHerd:herd,
  canopySeeds:seedPods,forestThorns,hangingBranch};
export function drawRegional(c,r,o,x,y,groundOffset=()=>0){
  const g=geometry(r,o);
  c.save();c.translate(x+g.dx,y);c.lineJoin='round';c.lineCap='round';
  painters[o.type](c,g,r.reducedMotion?0:r.clock,groundOffset);c.restore();
}
