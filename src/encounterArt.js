import {geometry} from './encounters.js';
function line(c,color,width,...coords){
 c.beginPath();c.moveTo(coords[0],coords[1]);
 for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
 c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function shape(c,color,...coords){
 c.beginPath();c.moveTo(coords[0],coords[1]);
 for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
 c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#594132';c.lineWidth=1.3;c.stroke();
}
function ellipse(c,x,y,a,b,color){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill();}
function mast(c,x,h){shape(c,'#996741',x-4,1,x-3,-h,x+3,-h-2,x+5,1);line(c,'#e3b374',1.4,x-1,-h+4,x,0);}
export function drawEncounter(c,r,o,x,y){
 const {shift,clearance}=geometry(r,o),w=o.w,used=r.used.has(o.x);
 c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
 switch(o.type){
 case 'rollers':{
   shape(c,'#986339',0,0,w,-1,w+3,8,-2,9);
   for(let i=6;i<w;i+=12){
     ellipse(c,i,-3,7,6,'#dfac68');const a=r.clock*7+i;
     line(c,'#845638',1.6,i,-3,i+5*Math.cos(a),-3+4*Math.sin(a));
   }
   break;
 }
 case 'hammock':{
   mast(c,0,30);mast(c,w,30);
   const used=r.visited.has('enc'+o.x),dip=used?8:15;
   c.beginPath();c.moveTo(0,-27);c.quadraticCurveTo(w/2,dip,w,-27);
   c.quadraticCurveTo(w/2,dip-14,0,-27);c.fillStyle='#da9462';c.fill();c.strokeStyle='#784d40';c.stroke();
   for(let i=1;i<12;i++){const f=i/12,y=-27+2*f*(1-f)*(dip+27);line(c,i%2?'#ffce82':'#914c43',2,w*f,y-5,w*f+3,y+1);}
   break;
 }
 case 'bale':{
   c.translate(shift+19,-19);c.rotate(-shift/19);
   ellipse(c,0,0,20,19,'#714b2d');ellipse(c,0,-1,18,17,'#d7a343');
   c.beginPath();for(let i=0;i<85;i++){const a=i*.18,rad=1+i*.18;c.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);}c.strokeStyle='#9c662b';c.lineWidth=2;c.stroke();
   for(let i=0;i<15;i++){const a=i*2.4;line(c,'#f5ce75',1.3,15*Math.cos(a),15*Math.sin(a),20*Math.cos(a+.09),20*Math.sin(a+.09));}break;
 }
 case 'ruts':case 'grid':{
   const mud=o.type==='ruts';shape(c,mud?'#684930':'#353c37',-3,0,w,-2,w+6,9,0,12);
   for(let i=2;i<w;i+=mud?19:11)line(c,mud?'#ac865a':'#a4aaa0',mud?4:5,i,1,i+4,9);
   if(mud)for(let i=0;i<6;i++)ellipse(c,i*24+9,5,8,2,'#c5b291');
   else{line(c,'#725437',3,-4,0,w,-2);line(c,'#bc9260',3,0,11,w+6,9);}break;
 }
 case 'basket':{
   mast(c,-36,133);line(c,'#774935',6,-36,-132,32,-132);
   const bx=shift+20,by=-clearance-11;
   line(c,'#ceb57e',2,20,-130,bx-18,by-13);line(c,'#c4a46e',2,20,-130,bx+18,by-13);
   for(let i=0;i<6;i++)ellipse(c,bx-14+i*5,by-14+Math.sin(i)*3,5,5,i%2?'#e4a634':'#7f9740');
   shape(c,'#bc8748',bx-22,by-11,bx+22,by-11,bx+14,by+11,bx-14,by+11);
   for(let i=-12;i<=12;i+=6)line(c,'#e2bb7c',1.5,bx+i,by+9,bx+1.4*i,by-9);break;
 }
 case 'net':{
   mast(c,-4,103);mast(c,w+3,103);
   const bottom=used?-91:-clearance;line(c,'#c19a62',3,-6,-99,w+4,-99);
   for(let i=0;i<=w;i+=10){line(c,'#ddcaa4',1.5,i,-98,Math.min(w,i+18),bottom);line(c,'#aa9675',1.2,i,-98,Math.max(0,i-18),bottom);}
   line(c,'#a48156',3,0,bottom,w,bottom);ellipse(c,-5,-47,8,8,'#bd9457');line(c,'#edbf64',3,-5,-47,-16,-54);break;
 }
 case 'sail':{
   mast(c,-4,98);mast(c,w+3,98);const y=-clearance;
   shape(c,'#ad634c',-3,-97,w+5,-96,w,y-8,w*.57,y,w*.27,y-4,0,y-3);
   for(let i=10;i<w-10;i+=25)shape(c,'#e0aa77',i,-96,i+9,-96,i+12,y-5,i+4,y-5);break;
 }
 case 'beacon':{
   mast(c,3,80);line(c,'#926a43',5,2,-77,20,-77);
   if(used){const g=c.createRadialGradient(17,-58,1,17,-58,48);g.addColorStop(0,'#ffcf6399');g.addColorStop(1,'#ffcf6300');ellipse(c,17,-58,48,48,g);}
   shape(c,used?'#ffce63':'#879793',9,-68,25,-68,23,-51,12,-51);line(c,'#4b4c40',4,9,-68,24,-68);line(c,'#4b4c40',4,12,-50,23,-50);
   line(c,'#ddbd76',2,17,-50,17,-31);ellipse(c,17,-30,4,4,'#e6ac41');break;
 }
 case 'spring':{
   const lifted=r.visited.has('enc'+o.x);shape(c,'#7c5437',w*.38,0,w*.51,-13,w*.68,0);
   shape(c,'#cf945a',0,-3,w,lifted?-24:-11,w+2,lifted?-19:-6,0,1);
   for(let i=1;i<4;i++)line(c,'#ffca61',2,w-8*i,-10+i,w-8*i+4,-10+i);break;
 }
 case 'ribbon':{
   if(used)break;c.translate(11,-93+Math.sin(r.clock*3+o.phase)*2);
   c.strokeStyle='#f2c55c';c.lineWidth=4;c.beginPath();c.arc(0,0,10,0,Math.PI*2);c.stroke();
   shape(c,'#e88454',-5,8,-1,9,-4,24,-7,19,-11,22);
   shape(c,'#f6d967',2,10,7,7,12,19,7,16,4,21);break;
 }
 }
 c.restore();
}
