// Pigments are shared between the painted facades and the playable carpentry.
const wood = ['#493634','#80573f','#b28153','#d6a568'];
const walls = [
  ['#3f9188','#7dc0a4','#286866','#285b67'],
  ['#cb705c','#ea9981','#985446','#37707a'],
  ['#ddb06e','#f8cd86','#a17b55','#497f71'],
  ['#729ea5','#abc3b2','#527880','#7a5146'],
];
const tau = 2 * Math.PI;

function poly(c,color,points) {
  c.fillStyle=color; c.beginPath(); c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath(); c.fill();
}
function line(c,color,width,...points) {
  c.strokeStyle=color; c.lineWidth=width; c.beginPath(); c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.stroke();
}
function rect(c,color,x,y,w,h) { c.fillStyle=color; c.fillRect(x,y,w,h); }
function oval(c,color,x,y,w,h,angle=0) {
  c.fillStyle=color; c.beginPath(); c.ellipse(x,y,w,h,angle,0,tau); c.fill();
}
function fade(c,y1,y2,first,last) {
  const g=c.createLinearGradient(0,y1,0,y2); g.addColorStop(0,first);g.addColorStop(1,last);return g;
}
function hash(seed) {
  const n=Math.sin(seed*37.13+8.7)*13177.3;
  return n-Math.floor(n);
}

function stripedShade(c,x,y,w) {
  const n=Math.ceil(w/14);
  for(let i=0;i<n;i++){
    const a=i*w/n,b=(i+1)*w/n;
    poly(c,i%2?'#e8cc9f':'#b06153',[x+a,y,x+b,y,x+b-6,y+12,x+a-6,y+12]);
    rect(c,i%2?'#c7a97d':'#8f4c45',x+a-6,y+12,b-a,3);
  }
}
function window(c,x,y,w,h,p,night) {
  rect(c,p[2],x-2,y-2,w+4,h+6);
  rect(c,'#473e39',x,y,w,h);
  rect(c,night?'#d4a465':'#69776d',x+3,y+3,w-6,h-6);
  rect(c,night?'#efc980':'#454d4a',x+3,y+3,w-6,h*.44);
  for(const side of [-1,1]){
    const bx=side<0?x-9:x+w;
    poly(c,p[3],[bx,y+1,bx+8,y,bx+8,y+h,bx,y+h+1]);
    for(let j=4;j<h-2;j+=5)line(c,p[2],.85,bx+1,y+j,bx+7,y+j-1);
  }
  for(let j=5;j<w;j+=7)rect(c,'#333f39',x+j,y,1.4,h);
  rect(c,p[3],x-4,y+h,w+8,3);rect(c,p[1],x-4,y+h,w+8,1);
}
function roofing(c,x,y,w,pitch=22,depth=16,rust=0) {
  const colors=rust?['#955b49','#ac7054','#c5946c','#ae7759']:
    ['#727c80','#8d9191','#abb1a2','#9c8270'];
  poly(c,wood[0],[x-4,y+pitch+1,x+w+3,y+pitch+1,x+w-3,y+pitch+7,x+2,y+pitch+7]);
  poly(c,colors[0],[x+depth,y,x+w+depth,y,x+w,y+pitch,x,y+pitch]);
  const count=Math.ceil(w/6);
  for(let j=0;j<count;j++){
    const a=x+j*w/count,b=x+(j+1)*w/count;
    poly(c,colors[Math.floor(hash(j+rust)*4)],[a+depth,y,b+depth,y,b,y+pitch,a,y+pitch]);
    line(c,'rgba(54,45,43,.46)',1,a+depth,y+1,a,y+pitch);
    line(c,'rgba(245,215,168,.47)',.75,a+depth+1.5,y+1,a+1.5,y+pitch);
  }
  line(c,'#d8b38b',1.5,x+depth,y,x+w+depth,y);
  line(c,'#463d38',1,x,y+pitch,x+w,y+pitch);
}
function house(c,variant,market,night) {
  const p=walls[variant%walls.length], tall=market&&variant%3===0;
  const w=market?134+variant%3*14:112,h=tall?95:64,base=152,top=base-h;
  oval(c,'rgba(57,52,46,.18)',w*.53+15,153,w*.63,6);
  poly(c,p[2],[w+2,top,w+23,top-11,w+23,base-8,w+2,base]);
  poly(c,fade(c,top,base,p[1],p[0]),[4,top,w+2,top,w+2,base,4,base]);
  poly(c,'rgba(65,44,35,.23)',[4,top,w+2,top,w+2,top+7,13,top+12]);
  rect(c,p[2],4,base-6,w-2,6);
  // Chips of lime plaster and a few courses of exposed brick.
  for(let j=0;j<27;j++){
    const x=7+hash(j+variant*3)*(w-10),y=top+10+hash(j*9+2)*(h-14);
    poly(c,j%4?'rgba(252,215,163,.28)':'rgba(107,68,46,.23)',[x,y,x+2+j%4,y-.6,x+3,y+1.5,x-1,y+2]);
  }
  for(let j=0;j<9;j++)rect(c,j%3?'#a47b62':'#be8869',8+Math.floor(j/3)*7+(j%2)*2,base-5-j%3*2.6,5.4,1.5);
  const doorX=w*.51;
  rect(c,p[2],doorX-2,base-38,24,38);
  rect(c,'#454947',doorX,base-36,19,36);
  rect(c,p[3],doorX+6,base-35,13,35);
  for(let j=0;j<3;j++)line(c,p[2],.7,doorX+9+j*4,base-34,doorX+9+j*4,base-2);
  oval(c,'#e1bd83',doorX+9,base-18,1.25,1.25);
  window(c,15,base-41,22,24,p,night);
  if(market)window(c,w-30,base-40,20,21,p,night);
  if(tall) {
    for(const wx of [18,w-45])window(c,wx,top+12,23,25,p,night);
    rect(c,'#604b43',9,top+44,w-16,4);
    for(let j=13;j<w-8;j+=8)rect(c,p[3],j,top+34,2,11);
    rect(c,'#d8b27a',9,top+32,w-16,2);
  }
  if(market && variant%2)stripedShade(c,doorX-7,base-43,38);
  if(market) {
    const boxX=w-22;
    rect(c,'#a0734a',boxX,base-9,23,9);
    for(let j=0;j<6;j++)oval(c,j%2?'#ddae50':'#bfa347',boxX+2+j*3.6,base-10-j%2*2,2.8,2);
    line(c,'#e0ad70',1,boxX,base-7,boxX+23,base-7);
  }
  roofing(c,-4,top-18,w+15,19,12,variant%2);
  if(!market){
    // Open porch beside the house; the diagonal braces read against the sky.
    roofing(c,w+5,base-42,42,10,7,1);
    line(c,'#70513f',2.4,w+8,base-32,w+8,base);
    line(c,'#70513f',2.4,w+46,base-32,w+46,base);
    line(c,'#936d4e',2,w+46,base-20,w+35,base-32);
  }
}
const facades=new Map();
function facade(c,x,bottom,scale,variant,market,night){
  const key=[variant,market,night].join('/');
  if(!facades.has(key) && typeof document!=='undefined'){
    const image=document.createElement('canvas');image.width=200;image.height=164;
    const ctx=image.getContext('2d');if(ctx){ctx.translate(5,0);house(ctx,variant,market,night);facades.set(key,image);}
  }
  c.save();c.translate(x,bottom-152*scale);c.scale(scale,scale);
  const image=facades.get(key);
  if(image)c.drawImage(image,-5,0);else house(c,variant,market,night);
  c.restore();
}
const settlements=[
  [[190,.91],[1550,.67],[3560,.65]],[[1450,.58],[2770,.48]],
  [[-50,1.04],[210,.94],[490,.87],[820,1.12],[1000,1.05],[1380,1.08],[1570,1.03],[1790,1.20],[2030,1.08],[2360,.98],[2540,1.06],[2900,.96],[3290,.86],[3680,.92]],
  [[660,.66],[1830,.81],[2690,.54]],[[840,.52],[2720,.75],[3610,.86]],
  [[75,.96],[320,.76],[630,.91],[910,.64],[1250,.75]],
  [[450,.58],[3150,.47]],[[360,.72],[2300,.54],[3460,.76]]
];
export function drawArchitecture(c,{id=0,cam=0,time=0,reduced=false,ground,wet=[]}={}){
  if(id===3||!ground)return;
  const market=id===2, night=id===5, distance=cam*.40;
  c.save();
  c.globalAlpha=market?.89:night?.63:.58;
  const landmarks=settlements[id]||[];
  for(const [i,[pos,scale]] of landmarks.entries()){
    const x=pos-distance;
    if(x < -250 || x>970)continue;
    const width=(market?171:161)*scale;
    const world=cam+x;
    if(wet.some(area=>world<area.end+14&&world+width>area.x-14))continue;
    const footing=[ground(world),ground(world+width/2),ground(world+width)];
    if(Math.max(...footing)-Math.min(...footing)>17)continue;
    const bottom=Math.min(...footing)-2;
    poly(c,market?'#967255':'#8c7759',[x,bottom,x+width,bottom,x+width,footing[2]+5,x+width/2,footing[1]+6,x,footing[0]+5]);
    facade(c,x,bottom,scale,i%4,market,night);
    if(market && (i===5||i===9)){
      c.save();c.translate(x+94,bottom-30);c.rotate(reduced?0:Math.sin(time*1.5+i)*.025);
      for(let j=0;j<6;j++)oval(c,j%2?'#dfad56':'#8e9b53',j*2.2,-5+j%3*2.7,2.1,4.8,-.3);
      c.restore();
    }
  }
  c.restore();
}

function board(c,x,y,w,depth=8) {
  rect(c,wood[0],x,y,w,depth);
  rect(c,fade(c,y,y+depth,wood[3],wood[1]),x,y+1,w,depth-2);
  line(c,'#f0c88a',1.6,x,y+.7,x+w,y+.7);
  for(let i=0;i<w;i+=24){
    line(c,'#77503c',.9,x+i+2,y+2,x+i+1,y+depth-2);
    oval(c,'#60483b',x+i+4,y+2.8,.8,.7);
    if(i+20<w)line(c,'rgba(95,60,41,.42)',.7,x+i+9,y+depth*.62,x+i+18,y+depth*.55);
  }
}
function post(c,x,y,h) {
  if(h<=0)return;
  poly(c,wood[0],[x,y,x+7,y,x+6,y+h,x+1,y+h]);
  poly(c,wood[2],[x+1,y,x+4,y,x+3,y+h,x+1,y+h]);
  if(h>35)line(c,'#694b39',.7,x+3,y+18,x+2.5,y+33);
}
function brace(c,x,y,dx,dy) {
  line(c,wood[0],5,x,y,x+dx,y+dy);line(c,wood[2],2,x,y-1,x+dx,y+dy-1);
}
function awning(c,w,h,pulse) {
  // Columns are deliberately thin so the lower path is always visible.
  for(const px of [4,w-10]){
    post(c,px,9,h-8);brace(c,px+3,22,px<w/2?13:-13,-13);
  }
  const n=Math.max(4,Math.round(w/15)), sag=3+Math.min(1,Math.max(0,pulse))*14;
  for(let j=0;j<n;j++){
    const a=j*w/n,b=(j+1)*w/n;
    const da=Math.sin(Math.PI*j/n)*sag, db=Math.sin(Math.PI*(j+1)/n)*sag;
    const light=j%2===0;
    poly(c,light?'#df6854':'#f8d9a2',[a,da,b,db,b-3,db+10,a-3,da+10]);
    c.beginPath();c.moveTo(a-3,da+10);c.lineTo(b-3,db+10);c.lineTo(b-3,db+14);
    c.quadraticCurveTo((a+b)/2-3,(da+db)/2+21,a-3,da+14);c.closePath();
    c.fillStyle=light?'#a7403f':'#d8ad79';c.fill();
    line(c,light?'#ff9c77':'#ffeac4',1.8,a,da,b,db);
    line(c,'rgba(101,55,48,.35)',.7,a,da+1,a-3,da+10);
  }
  line(c,'rgba(74,46,42,.4)',1,1,0,1,6,w*.14,10);
}
function balcony(c,w,h) {
  // Slender background balusters belong to the opposite edge of the balcony.
  for(let i=6;i<w-3;i+=15){
    rect(c,'#945e49',i,-12,2.6,13);
    oval(c,'#b27a58',i+1.3,-6,1.9,3.1);
  }
  board(c,3,-14,w-7,3.5);
  const ends=[7,w-15];
  for(const px of ends){post(c,px,8,h-8);brace(c,px+3,37,px<w/2?29:-29,-29);}
  board(c,0,0,w,10);rect(c,'#754b41',1,9,w-2,3);
  for(let i=11;i<w;i+=32){
    poly(c,'#9c6547',[i,11,i+10,11,i+5,16,i,16]);
    line(c,'#ddac70',1,i,11,i+8,11);
  }
}
function roofDeck(c,w,h){
  for(const px of [6,w-13]){post(c,px,23,h-23);brace(c,px+3,43,px<w/2?19:-19,-20);}
  const tiles=Math.max(6,Math.round(w/11));
  for(let i=0;i<tiles;i++){
    const left=i*w/tiles,right=(i+1)*w/tiles;
    poly(c,['#b66449','#b97550','#a65845','#be7954'][i%4],[left,0,right,0,right-4,14,left-4,14]);
    line(c,'#e2a374',1.4,left+1,1,left-3,14);
    c.fillStyle='#865041';c.beginPath();c.moveTo(left-4,14);c.lineTo(right-4,14);
    c.quadraticCurveTo(right-7,21,left-4,17);c.closePath();c.fill();
    line(c,'#ce8c62',.9,left-4,15,right-4,15);
  }
  rect(c,'#634736',-4,18,w,4);rect(c,'#bd9061',-4,18,w,1.5);
  board(c,0,0,w,3.2);
}
function wheel(c,x,y,r) {
  for(let i=0;i<8;i++){const a=i*tau/8;line(c,'#8d6145',1.9,x,y,x+Math.cos(a)*r,y+Math.sin(a)*r);}
  c.strokeStyle='#503e36';c.lineWidth=3;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();
  c.strokeStyle='#b78758';c.lineWidth=1.3;c.stroke();oval(c,'#5c493a',x,y,3,3);
}
function wagon(c,w,h) {
  const r=13;
  for(const px of [24,w-24])wheel(c,px,h-r,r);
  for(const px of [7,w-14]){post(c,px,8,h-30);brace(c,px+3,25,px<w/2?15:-15,-15);}
  board(c,2,h-29,w-4,8);
  // Painted, slatted bed with a gap above it for the lower runner.
  rect(c,'#9a5342',3,h-24,w-6,7);
  line(c,'#d68255',1,4,h-22,w-4,h-22);
  for(let px=10;px<w-5;px+=36)rect(c,'#58676a',px,h-29,3,12);
  board(c,-2,0,w+4,8);
  for(let px=0;px<w-3;px+=23)
    poly(c,px%2?'#d7ae75':'#bd6f50',[px,8,Math.min(w,px+22),8,Math.min(w,px+18),12,px+4,12]);
}

function ferry(c,w,sailing,time){
  if(sailing)for(let i=0;i<4;i++){
    const sway=Math.sin(time*7+i)*3;
    line(c,'#d1ede1a8',1.8,-13-i*7,14+i*3,-4+sway,12+i*3,18,15+i*3);
  }
  poly(c,'#503b36',[-5,-1,w+10,-4,w-10,18,15,18,5,11]);
  poly(c,'#9e6946',[2,3,w+3,0,w-13,14,15,14]);
  line(c,'#efc380',3,0,0,w-4,0,w+8,-4);
  for(const x of [25,w-50]){
    rect(c,'#785139',x,-7,5,7);board(c,x-5,-9,19,4);
  }
  const tilt=sailing?Math.sin(time*7)*.16:0;
  c.save();c.translate(w-30,1);c.rotate(tilt);
  line(c,'#715339',3,0,-34,0,11);
  poly(c,'#c19462',[-3,9,3,9,5,27,-5,27]);c.restore();
}

function rockLedge(c,w,h){
  for(let x=0;x<w;x+=48){
    const right=Math.min(w,x+48),depth=17+hash(x)*h*.56;
    poly(c,'#77736e',[x,0,right,0,right-8,depth*.68,right-23,depth,x+5,depth*.44]);
    line(c,'#b4a491',2,x,0,right,0);
    line(c,'#595653',1.7,x+8,8,right-9,depth*.52);
  }
}

function sandLevee(c,w,h){
  poly(c,'#a78253',[0,0,w,0,w,h,0,h]);
  poly(c,'#c8a267',[0,0,w,0,w,16,0,19]);
  line(c,'#e8c689',2,0,0,w,0);
  for(let x=8;x<w;x+=22){
    const y=9+hash(x)*h*.7;
    line(c,'#8e704e',1.2,x,y,Math.min(w,x+6+hash(x+2)*15),y-2);
  }
}

export function drawRoutePiece(c,o,x,y,groundY,age){
  const {w,type}=o;
  c.save();c.translate(x,y);
  if(type==='marketLanding'){
    for(const postX of [12,w-16]){
      post(c,postX,10,groundY-y-10);
      brace(c,postX+3,32,postX<w/2?21:-21,-20);
    }
    board(c,-3,0,w+6,10);
    for(let i=12;i<w-12;i+=24)board(c,i,11,20,4);
    line(c,'#e8bc75',2,0,0,w,0);
  }else if(type==='stormBank'){
    const base=groundY-y;
    for(const center of [30,w*.5,w-32]){
      poly(c,'#766854',[center-9,12,center+10,12,center+24,base+2,center-20,base+2]);
      line(c,'#ae9674',2,center-7,18,center-12,base-2);
    }
    poly(c,'#8c765b',[0,0,w,0,w+8,16,w-5,26,8,25,-8,15]);
    line(c,'#dbc290',3,0,0,w,0);
    for(let k=12;k<w-8;k+=24)line(c,'#a38e64',2,k,4,k-3,14);
  }else if(type==='treeStand'||type==='rootStep'){
    const tree=type==='treeStand',bottom=groundY-y;
    poly(c,'#79563d',[w*.21,8,w*.37,4,w*.62,bottom,w*.39,bottom+3]);
    line(c,'#a67a51',3,w*.33,11,w*.51,bottom-3);
    poly(c,tree?'#9e7350':'#856247',[0,1,w,0,w-11,18,w*.48,21,9,15]);
    line(c,tree?'#d3b37b':'#b89669',3,2,0,w-3,0);
    if(tree)for(let j=0;j<7;j++)oval(c,j%2?'#808448':'#617540',16+j*(w-32)/6,-11-j%3*4,15,7,-.12);
  }else{
    for(let offset=0;offset<w;offset+=26){
      const fall=Math.max(0,age-.33-offset*.0008);
      if(fall>.75)continue;
      const dy=fall*fall*130;
      poly(c,'#756967',[offset,dy,Math.min(w,offset+25),dy,offset+19,dy+16,offset+4,dy+22]);
      line(c,'#c0aa90',2,offset+1,dy,Math.min(w,offset+24),dy);
    }
  }
  c.restore();
}

export function drawMarketBus(c,x,y,{w,h,moving,time}){
  const bottom=h-12;
  c.save();c.translate(x,y);
  oval(c,w*.49,h+1,w*.55,5,'#44312c6a');
  poly(c,'#4b3530',[-3,7,7,0,w-21,0,w-6,13,w+7,22,w+7,bottom,w-3,h-5,4,h-5,-3,bottom]);
  poly(c,'#cc6b39',[1,10,10,5,w-24,5,w-11,16,w+2,24,w+2,bottom-2,1,bottom-2]);
  poly(c,'#e6ae5b',[1,35,w-6,35,w+2,37,w+2,44,1,44]);
  line(c,'#f3d698',3,9,2,w-24,2);
  for(let px=9;px<w-43;px+=26){
    rect(c,'#69432f',px,11,23,23);rect(c,'#40646b',px+2,13,19,19);
    line(c,'#9daf9e',1.2,px+4,28,px+13,15);
    line(c,'#dac096',1,px+11,12,px+11,32);
  }
  poly(c,'#98b6ad',[w-36,12,w-23,12,w-14,19,w-9,28,w-36,28]);
  line(c,'#914935',2,w-39,11,w-39,bottom);
  rect(c,'#ddbc75',w-5,39,9,5);oval(c,'#fff0b2',w+1,41,2.5,1.3);
  line(c,'#634b41',4,-4,bottom,w+9,bottom);
  for(const ax of [29,w-27]){
    oval(c,'#2e3032',ax,h-12,12,12);
    oval(c,'#958d78',ax,h-12,6,6);
    const angle=moving?time*10:0;
    line(c,'#d6c4a2',1.5,ax-4*Math.cos(angle),h-12-4*Math.sin(angle),ax+4*Math.cos(angle),h-12+4*Math.sin(angle));
  }
  if(moving)for(let i=0;i<4;i++){
    const f=(time*1.7+i/4)%1;
    oval(c,'rgba(211,169,112,'+(.45*(1-f))+')',-4-33*f,h-2-6*f,3+f*5,1.8+f*2);
  }
  c.restore();
}

export function drawHighPlatform(c,o,x,y,time=0) {
  c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
  const w=o.w,h=o.h;
  switch(o.type){
    case 'awning': awning(c,w,h,o.pulse||0);break;
    case 'balcony': balcony(c,w,h);break;
    case 'rooftop': roofDeck(c,w,h);break;
    case 'wagonTop': wagon(c,w,h);break;
    case 'ferry': ferry(c,w,o.sailing,time);break;
    case 'rockShelf': rockLedge(c,w,h);break;
    case 'levee': sandLevee(c,w,h);break;
    case 'moonBridge':
      for(let x=0;x<w;x+=22)board(c,x,0,Math.min(w-x,20),5);
      for(let x=8;x<w;x+=86){post(c,x,4,h);line(c,'#6e7376',1.4,x,-8,Math.min(w,x+86),-8);}
      break;
    case 'corralWalk':
      sandLevee(c,w,h);line(c,'#876247',2,0,-8,w,-8);
      for(let x=4;x<w;x+=68)post(c,x,-15,12);
      break;
  }
  c.restore();
}
