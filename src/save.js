const key='arauca.talanquera.sprint.v2';
const newProfile=name=>({name,unlocked:0,complete:false,records:{},trial:{}});
export function readSave(){
 let data={};try{
   const current=localStorage.getItem(key);
   if(current)data=JSON.parse(current);
   else{
     const old=JSON.parse(localStorage.getItem('arauca.talanquera.v1')||'{}');
     const first=newProfile('Jugador 1');
     first.unlocked=old.unlocked||0;first.complete=!!old.complete;
     data={...old,profiles:[first]};
   }
 }catch{}
 const save={difficulty:'Llanero',volume:.6,mute:false,reduced:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false,active:0,...data};
 if(!save.profiles?.length)save.profiles=[newProfile('Jugador 1')];
 if(!save.profiles[save.active])save.active=0;
 for(const field of ['unlocked','complete','records','trial']){
   Object.defineProperty(save,field,{enumerable:false,get(){return this.profiles[this.active][field];},set(value){this.profiles[this.active][field]=value;}});
 }
 return save;
}
export function selectPlayer(save,name){
 const clean=name.trim().slice(0,24);
 if(!clean)return false;
 let index=save.profiles.findIndex(p=>p.name.toLocaleLowerCase('es')===clean.toLocaleLowerCase('es'));
 if(index<0){index=save.profiles.length;save.profiles.push(newProfile(clean));}
 save.active=index;persist(save);return true;
}
export function persist(data){try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false;}}
export function record(save,r,mode){
 if(mode==='practice')return;
 const key=r.difficulty+'-'+r.id;save.records[key]=Math.min(save.records[key]??Infinity,r.elapsed);
 save.unlocked=Math.max(save.unlocked,Math.min(7,r.id+1));if(r.id===7)save.complete=true;
 persist(save);
}
export function format(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor(t*10)%10;}
