import {chapters,storyFrame} from './story.js';
import {drawCinematic} from './cinematic.js';
import {attachViewport} from './viewport.js';
import {loadPaintings} from './scenery.js';
import Phaser from 'phaser';
import './style.css';
import {createRun,step,levels,medals} from './run.js';
import {LENGTH,zoneAt} from './levels.js';
import {restart,markers} from './checkpoints.js';
import {drawFrame,hint} from './render.js';
import {Sound} from './audio.js';
import {readSave,persist,record,format,selectPlayer} from './save.js';

const $=id=>document.getElementById(id),save=readSave(),music=new Sound();
const art=['finca','sabana','plaza','rio','estero','faroles','barranca','potrero'];
let run=createRun(0,save.difficulty),ready=true,panel='',mode='campaign',total=0,carry=0,uiClock=0;
let storyTime=0,lastBeat=-1;
let held=new Set(),edges={};let displayCue='',dirty=true;
music.configure(save);
const keyActs={ArrowRight:'run',Space:'jump',ArrowUp:'jump',KeyW:'jump',ArrowDown:'down',KeyS:'down',ShiftLeft:'boost',ShiftRight:'boost',KeyE:'gate'};
function clear(){held.clear();edges={};}
function close(){panel='';$('field').classList.remove('cinematic');$('overlay').hidden=true;clear();dirty=true;}
function show(kind,html){clear();dirty=true;panel=kind;$('field').classList.toggle('cinematic',kind==='story');$('overlay').hidden=false;$('dialog').innerHTML=html;$('dialog').scrollTop=0;music.update({paused:true});$('dialog').querySelector('button,select')?.focus({preventScroll:true});}
function btn(id,label,gold=false){return '<button data-cmd="'+id+'" class="'+(gold?'gold':'')+'">'+label+'</button>';}
function title(s,k='La creciente'){return '<small class="panel-kicker">'+k+'</small><h2 id="dialogTitle">'+s+'</h2>';}
function actions(...buttons){return '<div class="actions">'+buttons.join('')+'</div>';}
function prefs(){persist(save);music.configure(save);$('sound').textContent=save.mute?'♩̸':'♫';$('sound').setAttribute('aria-label',save.mute?'Activar sonido':'Silenciar sonido');dirty=true;}
function pause(){if(run.status!=='playing')return;if(panel==='pause'){close();return;}show('pause',title('Carrera en pausa',levels[run.id].name)+actions(btn('resume','Seguir corriendo',true),btn('map','Mapa'),btn('players','Récords'),btn('settings','Ajustes')));}
function escaped(name){return name.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');}
function ranking(key){
 const rows=save.profiles.filter(p=>Number.isFinite(p.records[key])).sort((a,b)=>a.records[key]-b.records[key]);
 return rows.length?'<ol class="times">'+rows.map(p=>'<li>'+escaped(p.name)+' <b>'+format(p.records[key])+'</b></li>').join('')+'</ol>':'<p>Todavía no hay tiempos para esta etapa.</p>';
}
function players(){
 show('players',title('Jugadores y récords','EN ESTE NAVEGADOR')+
 '<label class="row">Elegir jugador <select id="playerList">'+save.profiles.map((p,i)=>'<option value="'+i+'" '+(i===save.active?'selected':'')+'>'+escaped(p.name)+'</option>').join('')+'</select></label>'+
 '<label class="row">Nuevo jugador <input id="playerName" maxlength="24" placeholder="Tu nombre" autocomplete="off"></label>'+
 '<p>Al cambiar de jugador, empezarás en la finca.</p>'+
 actions(btn('choose','Jugar con este perfil',true),btn('resume','Volver'))+
 '<h3>'+levels[run.id].name+' · '+run.difficulty+'</h3>'+ranking(run.difficulty+'-'+run.id));
}
function choose(){
 const name=$('playerName').value.trim()||save.profiles[Number($('playerList').value)].name;
 selectPlayer(save,name);mode='campaign';total=0;start(0);
}
function settings(){show('settings',title('Ajustes de la carrera')+
 '<label class="row">Dificultad <select id="difficulty">'+['Paseo','Llanero','Cimarrón'].map(x=>'<option '+(x===save.difficulty?'selected':'')+'>'+x+'</option>').join('')+'</select></label><small>La dificultad se aplica al iniciar una etapa.</small>'+
 '<label class="row">Volumen <input id="volume" type="range" min="0" max="1" step=".05" value="'+save.volume+'"></label>'+
 '<label class="row">Silencio <input id="mute" type="checkbox" '+(save.mute?'checked':'')+'></label>'+
 '<label class="row">Movimiento reducido <input id="reduced" type="checkbox" '+(save.reduced?'checked':'')+'></label>'+
 actions(btn('resume','Volver',true)));}
function routeMap(){
 const pts=[[25,65],[101,38],[173,49],[248,72],[324,53],[407,31],[489,45],[570,20]];
 const trace=pts.map(([x,y])=>x+','+y).join(' ');
 return '<svg class="route-map" viewBox="0 0 600 94" role="img" aria-label="Ocho etapas desde la finca hasta el potrero de tierra alta"><path d="M0 9 Q90 95 165 70 T308 60 Q361 60 389 86 T503 67 T600 62" fill="none" stroke="#67929b" opacity=".65" stroke-width="8"/><polyline points="'+trace+'" fill="none" stroke="#b3a078" stroke-width="2.5" stroke-dasharray="5 4"/>'+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="10" fill="'+(i<=save.unlocked?'#efc370':'#48604b')+'"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="12" fill="'+(i<=save.unlocked?'#283329':'#e1dfc3')+'">'+(i+1)+'</text>').join('')+'</svg>';
}
function map(){show('map',title('De la finca a tierra alta','MAPA DE CAMPAÑA')+routeMap()+'<div class="route">'+levels.map((l,i)=>'<button data-cmd="stage'+i+'" '+(i>save.unlocked?'disabled':'')+'><img alt="" src="/art/'+art[i]+'.webp"><span><b>'+String(i+1).padStart(2,'0')+'</b> '+l.name+'</span></button>').join('')+'</div>'+actions(...(save.complete?[btn('trial','Contrarreloj completa'),btn('practice','Práctica')]:[]),btn('resume','Volver',true)));}
function start(id=0,gap=undefined,x=0,diff=save.difficulty,intro=true){close();run=createRun(id,diff,gap,x);carry=0;ready=false;$('welcome').hidden=true;dirty=true;displayCue='';music.unlock();
 $('shell').classList.add('in-level');
 // La viñeta y la carrera comparten las mismas dos pinturas.
 void loadPaintings(id).catch(()=>{ /* El paisaje vectorial sigue disponible. */ });
 if(intro&&mode!=='practice'){
   storyTime=0;lastBeat=-1;
   show('story',title(chapters[id][1],levels[id].name)+'<p id="speech" aria-live="polite"></p>'+actions(btn('skip','Saltar',true)));
 }
}
function practice(){show('practice',title('Práctica por tramos')+'<label class="row">Etapa <select id="pickLevel">'+levels.map(l=>'<option value="'+l.id+'">'+l.name+'</option>').join('')+'</select></label><label class="row">Punto de control <select id="pickPoint">'+markers.map((m,i)=>'<option value="'+m+'">'+(i?'Punto '+i:'Inicio')+'</option>').join('')+'</select></label>'+actions(btn('train','Empezar',true),btn('map','Volver al mapa')));}
function finish(){
 if(run.status==='lost'){show('lost',title(run.reason,levels[run.id].name)+'<p>Vuelve al último punto de control.</p>'+actions(btn('retry','Reintentar',true),btn('repeat','Repetir etapa'),btn('map','Mapa')));return;}
 const key=run.difficulty+'-'+run.id;
 if(!run.resultSaved){run.previousBest=save.records[key];record(save,run,mode);
 if(mode==='trial'){total+=run.elapsed;if(run.id===7){save.trial[run.difficulty]=Math.min(total,save.trial[run.difficulty]??Infinity);persist(save);}}run.resultSaved=true;}
 const final=run.id===7, flags=medals(run);
 show('won',title(final?'Lucero está a salvo':'Etapa completada',levels[run.id].name)+(final?'<p>El agua alcanza el camino. Alma y Lucero ya están en tierra alta.</p>':'')+
 '<div class="split"><div><small>Tiempo</small><strong>'+format(run.elapsed)+'</strong></div><div><small>Récord · '+run.difficulty+'</small><strong>'+(save.records[key]?format(save.records[key]):'—')+'</strong></div></div>'+
 (mode==='practice'?'':('<h3>'+escaped(save.profiles[save.active].name)+' · '+(run.previousBest==null?'Primera marca':run.elapsed<run.previousBest?'Nuevo récord personal':'Mejor marca conservada')+'</h3>'+ranking(key)))+
 '<p>Maniobras limpias · '+run.stats.tricks+' · Mejor racha '+run.stats.bestChain+'</p><ul class="medals">'+levels[run.id].challenges.map((s,i)=>'<li>'+(flags[i]?'✦':'◇')+' '+s+'</li>').join('')+'</ul>'+
 (mode==='trial'?'<p>Contrarreloj · '+format(total)+(final?' · Récord '+format(save.trial[run.difficulty]):'')+'</p>':'')+
 (final?'<p>Práctica y contrarreloj disponibles en el mapa.</p>':'')+actions(final?btn('map','Abrir mapa',true):btn('next','Siguiente etapa',true),btn('repeat','Repetir etapa')));
}
function command(cmd){music.unlock();
 if(cmd==='skip'){close();return;}
 if(cmd==='resume'){if(run.status!=='playing'){finish();return;}close();return;}
 if(cmd==='retry'){restart(run);close();return;}
 if(cmd==='next'){start(run.id+1,run.p.x-run.b.x,0,run.difficulty);return;}
 if(cmd==='repeat'){if(mode==='trial'&&run.resultSaved)total-=run.elapsed;start(run.id,undefined,0,run.difficulty,false);return;}
 if(cmd.startsWith('stage')){mode='campaign';start(+cmd.slice(5));return;}
 if(cmd==='trial'){total=0;mode='trial';start();return;}
 if(cmd==='train'){mode='practice';start(+$('pickLevel').value,undefined,+$('pickPoint').value);return;}
 ({settings,map,practice,choose,players})[cmd]?.();
}
$('dialog').onclick=e=>{const b=e.target.closest('button');if(b)command(b.dataset.cmd);};
$('dialog').oninput=e=>{const {id,value,checked}=e.target;if(id==='difficulty')save.difficulty=value;else if(id==='volume')save.volume=+value;else if(['reduced','mute'].includes(id))save[id]=checked;else return;prefs();};
$('players').onclick=players;$('map').onclick=map;$('settings').onclick=settings;$('pause').onclick=pause;$('sound').onclick=()=>{music.unlock();save.mute=!save.mute;prefs();};
$('levelPause').onclick=pause;
function begin(){if(ready)start(run.id);}
$('start').onclick=begin;
function down(act,source){music.unlock();if(panel)return;if(ready){begin();if(panel)return;}if(held.has(source))return;held.add(source);edges[act]=true;}
window.addEventListener('keydown',e=>{
 if(e.target.matches('input,select'))return;
 if(e.code==='Escape'){e.preventDefault();if(e.repeat)return;if(panel&&run.status==='playing')close();else pause();return;}
 if(panel==='story'&&['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)close();return;}
 if(panel){if(panel==='lost'&&['Space','Enter','KeyR'].includes(e.code)){e.preventDefault();if(!e.repeat)command('retry');}return;}
 const act=keyActs[e.code];if(act){e.preventDefault();if(!e.repeat)down(act,e.code);}
});
window.addEventListener('keyup',e=>held.delete(e.code));
const pointers=new Map();
for(const b of document.querySelectorAll('[data-act]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);const source='p'+e.pointerId;pointers.set(source,b.dataset.act);down(b.dataset.act,source);};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{const s='p'+e.pointerId;held.delete(s);pointers.delete(s);};
}
function isHeld(act){for(const code of held)if((keyActs[code]||pointers.get(code))===act)return true;return false;}
window.addEventListener('blur',clear);
function hud(){
 const l=levels[run.id],p=run.p,d=p.x-run.b.x;
 $('num').textContent='ETAPA '+String(l.id+1).padStart(2,'0')+' / 08  ·  '+l.light.toUpperCase();
 $('name').textContent=l.name;$('area').textContent=l.zones[zoneAt(l.id,p.x)];
 $('players').textContent='Récords · '+save.profiles[save.active].name;
 const best=save.records[run.difficulty+'-'+run.id];$('targetTime').textContent=best?'Tu récord · '+format(best):'Primera marca en juego';
 $('timer').textContent=format(run.elapsed);$('progress').value=Math.min(LENGTH,p.x);
 $('gap').textContent=run.finalClosed?'Lucero a salvo':run.b.warning?run.b.warning:d<90?'¡'+chapters[run.id][0]+' cerca!':chapters[run.id][0]+' · '+Math.round(Math.max(0,d)/10)+' m';
 $('gap').classList.toggle('danger',d<90);$('boost').textContent=p.charge>=.999?'ϟ Impulso listo':'ϟ Impulso · '+Math.floor(p.charge*100)+' %';
 const cue=ready?null:hint(run);const text=cue?.join('|')||'';$('cue').hidden=!cue||!!panel;
 if(text!==displayCue){displayCue=text;$('cue').innerHTML=cue?(cue[0]?'<b>'+cue[0]+'</b> ':'')+cue[1]:'';}
}
class Chase extends Phaser.Scene{
 create(){
   attachViewport(this,ctx=>{
     if(panel==='story')drawCinematic(ctx,run.id,storyTime,save.reduced);
     else drawFrame(ctx,run,save.reduced,ready);
   });
   this.registry.set('run',run);prefs();hud();
 }
 update(_time,delta){
   this.registry.set('run',run);
   if(panel==='story'){
     storyTime+=Math.min(delta/1000,.12);
     const frame=storyFrame(storyTime);
     if(frame.done){close();return;}
     if(frame.beat!==lastBeat){$('speech').textContent=chapters[run.id][2+frame.beat];lastBeat=frame.beat;}
     return;
   }
   if(!ready&&!panel&&!document.hidden){
     carry+=Math.min(delta/1000,.12);
     while(carry>=1/60&&!panel){carry-=1/60;step(run,{press:edges.jump,boost:edges.boost,gate:edges.gate,run:isHeld('run'),jump:isHeld('jump'),down:isHeld('down'),reduced:save.reduced});
       edges={};for(const name of run.events)music.effect(name);if(run.status!=='playing')finish();}
     music.update({level:run.id,time:run.clock,distance:run.p.x-run.b.x,surface:run.p.surface,speed:run.p.speed,grounded:run.p.on,paused:!!panel});
   }
   uiClock+=delta;if(uiClock>=100||dirty){hud();uiClock=0;dirty=false;}
 }
}
export const game=new Phaser.Game({type:Phaser.CANVAS,parent:'game',width:960,height:540,backgroundColor:'#263527',banner:false,audio:{noAudio:true},scene:Chase,input:{keyboard:false,touch:false,mouse:false},render:{antialias:true}});

