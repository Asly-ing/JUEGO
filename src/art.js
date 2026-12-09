// Local coordinates follow the drawings: positive x points in the direction of travel.
const ink = '#342625';
const outlines = new Map();
function shape(c, d, fill, edge = ink, weight = 1.1) {
  let p = outlines.get(d);
  if (!p) { p = new Path2D(d); outlines.set(d, p); }
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (edge) { c.strokeStyle = edge; c.lineWidth = weight; c.stroke(p); }
}
function line(c, points, color, weight = 1) {
  c.beginPath(); c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.strokeStyle = color; c.lineWidth = weight; c.stroke();
}
function poly(c, points, fill, stroke = ink, width = 1) {
  c.beginPath(); c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath(); c.fillStyle = fill; c.fill();
  if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
}
function oval(c, x, y, rx, ry, color, rotation = 0) {
  c.beginPath(); c.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);
  c.fillStyle = color; c.fill();
}
function joint(c, x, y, angle, draw) {
  c.save(); c.translate(x, y); c.rotate(angle); draw(); c.restore();
}
export { drawAlma } from './alma.js';
function bullLeg(c,x,y,upper,lower,far) {
  joint(c,x,y,upper,()=>{
    shape(c,'M-5 -4 Q1 -6 5 -3 L3 10 1 14 -4 14 -5 6Z',far?'#322e37':'#48434a');
    joint(c,-1,12,lower,()=>{
      shape(c,'M-3 -2 L2 -2 2 8 0 13 2 16 -4 16 -5 13 -3 9Z',far?'#40383b':'#51484b');
      shape(c,'M-4 12 L0 12 4 15 4 17 -5 17Z',far?'#66574f':'#8a6e5b');
    });
  });
}
export function drawLucero(c,x,y,state={},time=0) {
  const pose=state.pose||'run', t=time*(state.reduced?7:11), stride=Math.sin(t);
  const slip=pose==='slip', look=pose==='look', shake=pose==='shake';
  c.save(); c.translate(x,y); c.lineJoin='round'; c.lineCap='round';
  c.translate(0,look?0:Math.abs(Math.cos(t))*2);
  bullLeg(c,-24,-28,slip?.9:-stride*.62,.3+Math.max(0,stride)*.8,true);
  bullLeg(c,16,-27,slip?-.9:stride*.65,.13+Math.max(0,-stride)*.74,true);
  joint(c,-32,-46,Math.sin(t*.55)*.16,()=>{
    shape(c,'M2 0 Q-6 -7 -14 -4 Q-24 0 -27 -4 Q-23 2 -16 0 Q-6 -6 -2 3Z','#4a3b38');
    shape(c,'M-24 -4 Q-28 -9 -34 -7 Q-30 -7 -32 -4 L-36 -2 Q-30 -1 -27 -2Z','#362f33');
  });
  shape(c,'M-36 -39 Q-37 -48 -28 -51 Q-18 -54 -6 -52 Q4 -58 13 -57 Q23 -57 28 -47 L27 -33 Q27 -26 21 -23 L14 -21 10 -24 Q-3 -20 -13 -24 Q-19 -21 -26 -25 L-31 -30Z','#413a42','#29262b',1.5);
  shape(c,'M-32 -45 Q-23 -53 -9 -49 L2 -52 Q-6 -45 -11 -43 Q-22 -47 -32 -42Z','#60535a',null);
  shape(c,'M2 -53 Q10 -58 17 -54 L22 -48 17 -51 18 -45 13 -49 9 -46 10 -51Z','#66585c',null);
  shape(c,'M-16 -26 Q-1 -22 8 -28 Q14 -30 18 -36 L17 -25 12 -21 8 -24 Q-3 -21 -16 -26Z','#322e35',null);
  bullLeg(c,-27,-29,slip?1.2:stride*.73,.24+Math.max(0,-stride)*.89,false);
  bullLeg(c,18,-28,slip?-1.12:-stride*.78,.16+Math.max(0,stride)*.66,false);
  joint(c,21,-44,look?-.48:shake?Math.sin(t*2.2)*.22:slip?.29:.08+Math.sin(t)*.065,()=>{
    shape(c,'M14 -9 Q20 -15 17 -21 Q24 -16 21 -8 L18 -4Z','#c2aa86');
    shape(c,'M-2 -6 Q4 -15 14 -12 Q21 -10 22 -3 L29 3 29 11 23 15 12 13 8 10 4 15 1 14 0 9 -3 10 -2 2Z','#51464a');
    shape(c,'M-1 -5 Q-8 -9 -15 -4 Q-11 1 -3 0Z','#54454a');
    shape(c,'M-4 -4 L-11 -4 -6 -2Z','#966b63',null);
    shape(c,'M4 -10 Q-6 -12 -4 -24 Q-11 -17 -8 -10 Q-4 -4 3 -4Z','#e9d3ad');
    shape(c,'M12 -10 L17 -9 19 -5 16 -2 14 -4 12 -3 10 -6Z','#ecdabb',null);
    shape(c,'M14 -2 Q17 -5 20 -2 Q18 1 15 0Z','#f0dcaa');
    oval(c,18.1,-1.8,1.2,1.5,'#201e22');
    shape(c,'M20 3 Q26 1 30 5 Q32 10 27 13 Q21 16 16 12 Q15 7 20 3Z','#936d60');
    oval(c,27,6,1.5,1,'#3b2b2a',-.25); oval(c,21,7,1.1,.8,'#4b3531');
    shape(c,'M19 11 Q24 14 29 10',null,'#593d39',1.1);
  });
  c.restore();
}

const woods = ['#ad7446','#b98350','#a76c42','#bc8752','#a97344'];
function lumber(c,x,y,w,h,pale=false) {
  const shade = pale?'#c49360':woods[Math.abs(Math.round(x*.3+y))%woods.length];
  poly(c,[x,y+1,x+w*.54,y,x+w,y+1,x+w-1,y+h,x+w*.25,y+h+1,x,y+h-1],shade,'#68442f',1);
  line(c,[x+2,y+2,x+w*.33,y+1.8,x+w-2,y+2], '#dfad74',1.2);
  if(w>14) {
    line(c,[x+3,y+h*.65,x+w*.26,y+h*.58,x+w*.39,y+h*.74], '#855738',.8);
    line(c,[x+w*.51,y+h*.48,x+w*.72,y+h*.43,x+w-3,y+h*.53], '#865a39',.8);
    if(w>31) oval(c,x+w*.57,y+h*.6,2.6,.8,'#95623f');
  }
}
function timber(c,x,top,bottom,w=9) {
  poly(c,[x,top+2,x+w*.45,top,x+w,top+1,x+w-1,bottom,x+1,bottom+1],'#96653f','#644331');
  line(c,[x+2,top+3,x+2,bottom-1],'#ca9c68',1.8);
  line(c,[x+w-3,top+5,x+w-4,top+(bottom-top)*.54,x+w-2,bottom-3],'#795036',1.1);
}
function lash(c,x,y,w) {
  for(let i=0;i<3;i++) line(c,[x-1,y+i*2,x+w+1,y+i*2-2],'#deba73',1.4);
}
function trestle(c,w,h,type) {
  const depth=type==='post'?Math.max(33,h):Math.max(26,Math.min(200,h||60));
  for(let i=2;i<w-2;i+=72){
    const span=Math.min(72,w-i);
    if(span>16) {
      line(c,[i+3,depth*.82,i+span-3,8],'#684632',5.2);
      line(c,[i+3,depth*.82-1,i+span-3,7],'#aa7950',1.4);
    }
    timber(c,i,3,depth,7);
  }
  lumber(c,0,3,w,9);
  for(let i=0;i<w;i+=33){
    const span=Math.min(32.5,w-i);
    lumber(c,i,-1,span,5,true);
    if(span>9) oval(c,i+4,1,.75,.65,'#664534');
  }
}
function canoe(c,w) {
  c.save(); c.scale(w/120,1);
  shape(c,'M0 -3 Q10 -1 22 0 Q70 2 102 -1 Q113 -3 120 -8 Q115 8 101 13 Q63 21 26 14 Q8 10 0 -3Z','#98643d','#4b3832',1.35);
  shape(c,'M3 -2 Q55 5 113 -4 Q104 5 93 6 Q44 10 15 4Z','#594636');
  shape(c,'M8 1 Q54 8 109 -1 M18 9 Q59 17 100 9',null,'#d4a36c',1.25);
  shape(c,'M26 1 L35 2 31 6 22 5Z M72 2 L81 1 77 5 69 6Z','#c49d67','#634732',.7);
  line(c,[107,-2,110,3,112,-3],'#dbc38b',1.6);
  c.restore();
}
function wheel(c,x,y,r,angle) {
  joint(c,x,y,angle,()=>{
    oval(c,0,0,r,r,'#553d33'); oval(c,0,0,r-1.5,r-1.5,'#ac794a');
    oval(c,0,0,r-3.5,r-3.5,'#5a4938');
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4;
      line(c,[0,0,Math.cos(a)*(r-2),Math.sin(a)*(r-2)],'#c4945e',1.6);
    }
    oval(c,0,0,3,3,'#82593d'); oval(c,0,0,1.5,1.5,'#e4bb76');
  });
}
function marketCart(c,w,h,t) {
  const bottom=-10, top=-h+6;
  line(c,[w*.72,bottom-2,w+13,bottom+2],'#774c33',3.5);
  for(let i=0;i<9;i++) {
    const px=5+(i+.5)*(w-10)/9;
    oval(c,px,top-1-Math.sin(i*1.35)*2.2,4.7,4.2,i%3?'#e8af34':'#9fa449',-.3);
    line(c,[px-1,top-4,px+1,top-6],'#69663b',.9);
  }
  poly(c,[0,top,w,top-1,w-3,bottom,4,bottom+1],'#ae5644','#593c32');
  line(c,[2,top+1,w-2,top],'#e6aa70',2);
  line(c,[3,top+(bottom-top)*.55,w-3,top+(bottom-top)*.55-1],'#6d4035',1);
  for(const f of [.1,.85]){line(c,[w*f,top,w*f+1,bottom-1],'#59646c',3);oval(c,w*f,top+2,.65,.7,'#ceb18d');}
  wheel(c,w*.24,-8,8,t*2.1); wheel(c,w*.76,-8,8,t*2.1);
}
function lamplight(c,x,y,lit=true) {
  c.save(); c.translate(x,y);
  if(lit){
    const glow=c.createRadialGradient(0,0,1,0,0,24);
    glow.addColorStop(0,'rgba(255,201,74,.42)');glow.addColorStop(1,'rgba(255,201,74,0)');
    oval(c,0,0,24,24,glow);
  }
  shape(c,'M-3 -7 Q-4 -14 0 -14 Q4 -14 3 -7',null,'#524237',1.2);
  shape(c,'M-5 -6 L-3 -9 3 -9 5 -6 4 4 6 7 -6 7 -4 4Z','#685343');
  shape(c,'M-3 -4 L3 -4 4 3 2 5 -2 5 -4 3Z',lit?'#ffce64':'#6c7165','#463c37',.8);
  if(lit)shape(c,'M-1 4 Q-3 2 0 -2 Q0 0 1 1 Q3 4 1 4Z','#fff2ae',null);
  c.restore();
}
function gate(c,w,final,used) {
  const h=final?65:47;
  timber(c,0,-h-5,1,8);
  const reach=used?Math.max(10,w-7):Math.max(12,w*.52);
  c.save(); c.translate(5,0);
  line(c,[2,-6,reach-1,-h+9],'#6a4937',5.6);
  line(c,[2,-7,reach-1,-h+8],'#bd8b59',2.5);
  lumber(c,0,-h+4,reach,7,true);lumber(c,0,-h*.51,reach,6);
  lumber(c,0,-10,reach,5);
  timber(c,reach-5,-h+2,-4,5);
  lash(c,-4,-h+7,7);lash(c,-4,-11,7);
  oval(c,reach-3,-h*.52,2,2,'#e0bd72');
  c.restore();
  timber(c,w,-h-6,1,final?9:7);
  poly(c,[w-6,-h*.52-3,w+1,-h*.52-3,w+2,-h*.52+1,w-6,-h*.52+2],'#e2af32','#7e5d31',.7);
  if(final) {
    poly(c,[w-2,-h-5,w+4,-h-4,w+5,-h+6,w+1,-h+3,w-2,-h+6],'#e2af32','#7e5d31',.7);
  }
}
export function drawObject(c,obj,x,y,time=0) {
  const {type,used,phase=0}=obj;
  const w=Math.max(3,obj.w||40), h=Math.max(3,obj.h||26);
  c.save(); c.translate(x,y); c.lineJoin='round';c.lineCap='round';
  switch(type) {
    case 'deck':case 'post':case 'plank':case 'sink':
      trestle(c,w,h,type);
      if(type==='sink') lash(c,2,4,8);
      break;
    case 'canoe': canoe(c,w);break;
    case 'log': {
      const r=Math.min(10,w*.28);
      poly(c,[r,-h+1,w-r,-h,w,-h*.72,w-2,-3,w-r,0,r,-1,0,-h*.35,1,-h*.76],'#846043','#513b2e');
      line(c,[r,-h+3,w*.42,-h+2,w-r,-h+3],'#c49a64',2);
      line(c,[r,-h*.54,w*.36,-h*.48,w*.62,-h*.6],'#67422d',1.2);
      oval(c,w-r,-h*.5,r,h*.48,'#c18e58');oval(c,w-r,-h*.5,r*.65,h*.36,'#a77546');
      oval(c,w-r,-h*.5,r*.48,h*.25,'#d1a46c');oval(c,w-r,-h*.48,r*.2,h*.1,'#aa7848');
      break;
    }
    case 'beam':case 'zinc': {
      timber(c,1,-h-17,0,5);
      if(type==='zinc') {
        poly(c,[-4,-h-10,w-5,-h-16,w+4,-h-6,0,-h],'#839392','#4b595c');
        for(let i=2;i<w;i+=7)line(c,[i,-h-10-4*i/w,i+5,-h-2-4*i/w],'#b8c2b2',1.5);
      }else{
        lumber(c,-1,-h-10,w+2,10,true);lash(c,1,-h-9,6);
      }
      poly(c,[w-11,-h-8,w-5,-h-8,w-7,-h-2,w-13,-h-2],'#fad267',null);
      break;
    }
    case 'branch': {
      const wave=Math.sin(time*3+phase);
      poly(c,[0,0,w*.12,-h*.65,w*.53,-h+wave,w*.85,-h*.89,w,-h*1.14,w*.87,-h*.74,w*.55,-h+7,w*.2,-h*.43,w*.12,0],'#835d41','#59432f',1.2);
      line(c,[w*.16,-h*.54,w*.33,-h*.66,w*.4,-h*1.12],'#805738',2.7);
      for(let i=0;i<5;i++)oval(c,w*(.44+i*.105),-h+(i%2?4:0)+wave,4.5,2.3,i%2?'#717641':'#9a944f',i*.5);
      break;
    }
    case 'cart': marketCart(c,w,h,time);break;
    case 'gate':case 'finalgate':gate(c,w,type==='finalgate',used);break;
    case 'lantern':
      timber(c,0,-h,0,6); lumber(c,0,-h+1,17,3,true);
      lamplight(c,13,-h+16,!used);break;
  }
  c.restore();
}
