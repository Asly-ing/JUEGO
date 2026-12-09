import {vineTip} from './canopy.js';

function line(c,color,width,...xy){
 c.beginPath();c.moveTo(xy[0],xy[1]);
 for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
 c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
function leaf(c,x,y,w,h,color,angle=0){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function polygon(c,color,points){
 c.beginPath();c.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
 c.closePath();c.fillStyle=color;c.fill();
}
const crownColors=['#243b33','#344b39','#475d40','#596e46','#748050'];
function crown(c,x,y,seed){
 for(let i=0;i<11;i++){
   const a=i*2.399+seed,span=16+i%4*12;
   const px=x+Math.cos(a)*span,py=y+Math.sin(a)*span*.48;
   c.save();c.translate(px,py);c.rotate(Math.sin(a)*.34);
   c.fillStyle=crownColors[(i+seed)%crownColors.length];
   c.beginPath();c.moveTo(-31,4);
   c.bezierCurveTo(-23,-10,-15,-15,-6,-10);
   c.quadraticCurveTo(6,-19,15,-9);c.quadraticCurveTo(26,-12,34,-2);
   c.quadraticCurveTo(22,9,8,7);c.quadraticCurveTo(-7,14,-31,4);
   c.fill();c.restore();
 }
}

export function drawCanopyBackdrop(c,cam){
 c.save();c.lineCap='round';
 const drift=cam*.51,first=Math.floor((drift-160)/280);
 for(let i=first;i<first+6;i++){
   const x=i*280-drift+86;
   c.save();c.translate(x,0);
   const bend=Math.sin(i*8)*23;
   const bark=c.createLinearGradient(-42,0,53,0);
   bark.addColorStop(0,'#293c34');bark.addColorStop(.53,'#51604a');bark.addColorStop(1,'#2e4035');
   c.fillStyle=bark;c.beginPath();c.moveTo(-50,418);
   c.bezierCurveTo(-1,396,-24,318,-13,253);
   c.bezierCurveTo(bend+1,146,bend-18,74,-42,17);c.lineTo(12,7);
   c.bezierCurveTo(bend+24,96,bend+44,160,24,250);
   c.bezierCurveTo(12,325,32,399,80,417);c.quadraticCurveTo(11,405,-8,420);c.closePath();c.fill();
   c.strokeStyle='#344737';c.lineWidth=23;c.beginPath();c.moveTo(6,237);
   c.bezierCurveTo(33,176,85,180,142,112);c.stroke();
   c.strokeStyle='#687257';c.lineWidth=4;c.beginPath();c.moveTo(10,227);
   c.bezierCurveTo(40,183,80,179,142,111);c.stroke();
   for(let j=0;j<7;j++){
     const yy=76+j*44,xx=Math.sin(i*3+j*2)*9;
     c.strokeStyle=j%2?'#78806466':'#28392d9a';c.lineWidth=1.8+j%3;
     c.beginPath();c.moveTo(xx-7,yy);c.quadraticCurveTo(xx+6,yy+17,xx+2,yy+42);c.stroke();
   }
   for(let j=0;j<5;j++){
     crown(c,-125+j*65,32+Math.sin(i*3+j*5)*29,Math.abs(i+j*2));
   }
   crown(c,145,104,Math.abs(i+5));
   c.restore();
 }
 c.restore();
}

export function drawRavine(c,left,right,top,time,reduced){
 const width=right-left;
 c.save();c.translate(left,top);
 const shade=c.createLinearGradient(0,0,0,154);
 shade.addColorStop(0,'#342d2e');shade.addColorStop(1,'#315052');
 polygon(c,shade,[0,0,width,0,width-16,49,width+3,155,-3,155,17,83]);
 polygon(c,'#745744',[0,0,15,48,22,84,6,139,-4,153,0,65]);
 polygon(c,'#604f43',[width,0,width-17,49,width-12,96,width-2,143,width+3,155,width+2,62]);
 for(let i=0;i<6;i++){
   line(c,'#9a7758',1.65,2,10+i*19,12+i%2*6,33+i*19);
   line(c,'#947254',1.45,width-2,14+i*18,width-13+i%2*6,32+i*17);
 }
 for(let i=1;i<8;i++){
   const dx=7*i,offset=reduced?0:Math.sin(time*2+i)*4;
   line(c,'#809c91',1,dx+offset,124+i*4,Math.min(width-4,dx+31+offset),124+i*4);
 }
 for(const x of [0,width]){
   line(c,'#cfb575',2,x,0,x+(x===0?-13:13),0);
   leaf(c,x+(x===0?-5:5),-2,8,3,'#777a47');
 }
 c.restore();
}

export function drawBough(c,x,y,o){
 const {w,type}=o;
 c.save();c.translate(x,y);c.lineCap='round';
 const trunk=type==='canopyEntry'?w*.23:w*.76;
 const fill=c.createLinearGradient(trunk-21,0,trunk+29,0);
 fill.addColorStop(0,'#574534');fill.addColorStop(.44,'#886b49');fill.addColorStop(1,'#493f33');
 c.fillStyle=fill;c.beginPath();c.moveTo(trunk-18,8);
 c.bezierCurveTo(trunk-5,43,trunk-5,100,trunk-29,124);c.quadraticCurveTo(trunk+1,111,trunk+41,126);
 c.bezierCurveTo(trunk+14,89,trunk+24,42,trunk+15,4);c.closePath();c.fill();
 for(let j=0;j<4;j++){
   c.strokeStyle=j%2?'#aa8c63':'#574732';c.lineWidth=1.7;
   c.beginPath();c.moveTo(trunk-9+j*6,17+j*7);
   c.bezierCurveTo(trunk+4+j*4,51,trunk-4+j*5,85,trunk-3+j*7,102+j*5);c.stroke();
 }
 polygon(c,'#725740',[0,1,w,0,w-8,10,w*.7,19,w*.43,10,10,10]);
 line(c,'#b19465',2,7,1,w-6,1);
 for(let i=0;i<6;i++){
   const px=13+i*(w-26)/5;
   leaf(c,px,-4,17,5,i%2?'#75874f':'#536b47',i%2?.17:-.2);
   if(i%2===0)leaf(c,px-6,-8,8,2.2,'#a0a063',-.38);
 }
 c.restore();
}

export function drawVine(c,vine,cam,run){
 const attached=run.swing?.vine===vine;
 const released=run.visited.has('vine/'+vine.x);
 const drop=run.vineDrops.get(vine.x);
 const elapsed=drop?Math.max(0,run.clock-drop.time):0;
 const recoil=drop&&!run.reducedMotion?.5+(drop.phase-.5)*Math.cos(elapsed*6)*Math.exp(-elapsed*2.2):.5;
 const tip=vineTip(vine,attached?run.swing.phase:released?recoil:0);
 const x=attached?run.p.x:tip.x;
 c.save();c.lineCap='round';
 const pivot=vine.pivotX-cam,end=x-cam;
 line(c,'#443f34',12,pivot-92,vine.pivotY-13,pivot,vine.pivotY,pivot+39,vine.pivotY-11);
 for(let i=0;i<5;i++)leaf(c,pivot-75+i*26,vine.pivotY-14-i%2*9,21,7,i%2?'#7a8b54':'#4a7447',.24);
 line(c,'#624b31',7,pivot,vine.pivotY,end,tip.y);
 line(c,'#d5ac5e',3,pivot-1,vine.pivotY,end-1,tip.y);
 leaf(c,end,tip.y,7,5,'#e1b166');
 if(!attached&&!released){
   c.beginPath();c.arc(end,tip.y,10,0,Math.PI*2);c.strokeStyle='#f2d487d6';c.lineWidth=1.4;c.stroke();
 }
 c.restore();
}
