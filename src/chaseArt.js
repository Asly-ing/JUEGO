import { drawLucero } from './art.js';

const outline = '#40332e';
const paths = new Map();
function paint(c, data, color, stroke=outline, width=1.15) {
  if (!paths.has(data)) paths.set(data,new Path2D(data));
  const path=paths.get(data);
  if (color) {c.fillStyle=color; c.fill(path);}
  if (stroke) {c.strokeStyle=stroke; c.lineWidth=width; c.stroke(path);}
}
function oval(c,x,y,a,b,color,tilt=0) {
  c.beginPath(); c.ellipse(x,y,a,b,tilt,0,Math.PI*2); c.fillStyle=color; c.fill();
}
function stroke(c,pts,color,width) {
  c.beginPath(); c.moveTo(pts[0],pts[1]);
  for (let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1]);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function local(c,x,y,a,draw) {
  c.save(); c.translate(x,y); c.rotate(a); draw(); c.restore();
}
// The upper joint stays anchored on the painted torso while the hock folds on recovery.
function feet(c,x,y,length,thick,angle,bend,fur,paw) {
  local(c,x,y,angle,()=>{
    stroke(c,[0,0,0,length*.53],outline,thick+1.3);
    stroke(c,[0,0,0,length*.53],fur,thick);
    local(c,0,length*.53,bend,()=>{
      stroke(c,[0,0,-1,length*.36,0,length*.48],outline,thick*.58+1.2);
      stroke(c,[0,0,-1,length*.36,0,length*.48],fur,thick*.58);
      oval(c,1,length*.48,thick*.6,thick*.29,paw);
    });
  });
}
function dog(c,cycle,dark) {
  const wave=Math.sin(cycle), coat=dark?'#445051':'#b77740', shade=dark?'#333d40':'#8f5834';
  c.translate(0,Math.abs(wave)*-2);
  feet(c,-16,-13,14,4.3,-wave*.91,.46,shade,'#c8bca1');
  feet(c,12,-14,15,4,wave*.88,.35,shade,'#cfbda1');
  local(c,-17,-24,-.2+wave*.16,()=>{
    paint(c,'M3 -1 Q-7 -3 -16 -9 Q-23 -14 -24 -11 Q-23 -3 -13 2 Q-7 5 2 4Z',coat);
    paint(c,'M-17 -10 Q-22 -14 -24 -11 Q-23 -6 -19 -4 L-18 -6 -15 -5Z','#eee3c4',null);
  });
  paint(c,'M-21 -18 Q-21 -27 -11 -27 L-1 -26 Q8 -26 13 -32 L21 -28 19 -18 Q15 -10 9 -13 Q2 -11 -5 -15 Q-13 -11 -18 -12Z',coat);
  paint(c,'M2 -25 Q11 -29 14 -33 L21 -25 17 -20 16 -14 12 -17 10 -15 10 -20 6 -18 7 -22Z','#efe3c7');
  feet(c,-14,-14,15,5,wave*.92,.35+Math.max(0,-wave)*.9,coat,'#eadbbc');
  feet(c,13,-15,16,4.6,-wave*.86,.22+Math.max(0,wave)*.66,coat,'#eadbbc');
  local(c,16,-28,wave*.09,()=>{
    paint(c,'M-5 -5 L-7 -14 -1 -11 1 -15 5 -9 Q10 -8 10 -3 L18 -1 18 3 13 7 6 8 0 5 -3 1Z',coat);
    paint(c,'M-4 -7 L-5 -12 -1 -10Z','#ba8170',null);
    paint(c,'M5 -7 L8 -6 9 -2 16 0 15 3 11 5 5 3 6 0Z','#eee3c9',null);
    oval(c,8,-4,.95,1.1,'#322b29');oval(c,16.5,.1,2,1.6,'#312c2b');
    paint(c,'M9 4 Q13 6 16 3 Q15 8 12 8 L11 6Z','#d48a77');
    paint(c,'M-3 3 L5 5 4 7 -4 5Z',dark?'#c65645':'#467b78',null);
  });
}
function pack(c,t) {
  c.save(); c.translate(-39,-10); c.scale(.83,.83); dog(c,t*12+1.7,true);c.restore();
  c.save();c.translate(5,0);dog(c,t*12,false);c.restore();
}
function colorado(c,t,state) {
  const wave=Math.sin(t*11), low=state.pose==='slip';
  c.translate(0,Math.abs(wave)*1.6);
  feet(c,-23,-24,24,8,low?.9:-wave*.74,.39,'#743822','#563d30');
  feet(c,14,-27,27,8,low?-.8:wave*.64,.27,'#763d2a','#563d30');
  local(c,-31,-43,wave*.18,()=>{
    paint(c,'M1 -1 Q-13 -9 -17 -4 Q-23 2 -29 -4 Q-23 6 -16 0 Q-10 -5 0 3Z','#865034');
    paint(c,'M-26 -4 Q-32 -9 -37 -6 L-34 -4 -38 -3 Q-33 1 -27 -1Z','#472f28');
  });
  paint(c,'M-35 -32 Q-37 -47 -26 -50 Q-15 -54 -1 -50 Q6 -60 16 -60 Q24 -60 28 -52 L30 -36 Q29 -26 24 -25 L19 -20 16 -27 Q6 -20 -1 -24 Q-13 -21 -18 -25 Q-29 -19 -35 -32Z','#a34d30');
  paint(c,'M-32 -42 Q-24 -52 -8 -48 L2 -48 Q11 -57 18 -56 L23 -50 18 -52 12 -49 10 -51 4 -45 -4 -46 -12 -43Z','#c36b40',null);
  paint(c,'M6 -36 Q11 -28 19 -31 L19 -23 15 -27 Q4 -21 -6 -24Z','#843d2a',null);
  feet(c,-26,-24,24,9,low?1.12:wave*.72,.26+Math.max(0,-wave)*.76,'#97492d','#644634');
  feet(c,19,-26,26,8,low?-1.08:-wave*.83,.18+Math.max(0,wave)*.66,'#ab5b37','#654534');
  local(c,24,-40,.22+wave*.08,()=>{
    paint(c,'M10 -12 Q16 -19 23 -22 Q18 -16 17 -9 L14 -6Z','#dcc7a0');
    paint(c,'M-5 -7 Q-1 -18 9 -17 Q19 -17 23 -8 L31 0 32 8 26 13 12 11 4 6 -2 13 -4 6 -7 7Z','#a85638');
    paint(c,'M0 -9 Q-6 -14 -15 -13 Q-12 -5 -3 -5Z','#8c472f');
    paint(c,'M5 -12 Q-6 -15 -15 -26 Q-16 -18 -6 -10 Q-1 -7 4 -7Z','#efd7a8');
    paint(c,'M-15 -26 L-12 -22 -14 -22Z','#655042',null);
    paint(c,'M5 -16 Q12 -20 17 -15 L15 -11 12 -13 10 -10 8 -14 6 -13Z','#c77c49',null);
    paint(c,'M13 -4 L21 -4 Q18 0 15 -1Z','#f4d7a1');
    oval(c,18,-3,1.3,1,'#352b25');
    paint(c,'M23 -1 Q32 -3 34 3 Q35 9 29 11 Q20 14 16 8 Q16 2 23 -1Z','#ca916d');
    oval(c,29,2,1.7,1.2,'#593a30');oval(c,23,3,1.4,.9,'#684335');
    paint(c,'M20 8 Q26 10 31 7',null,'#714738');
  });
}
function caiman(c,t) {
  const s=Math.sin(t*8);
  local(c,-15,-13,s*.12,()=>{
    paint(c,'M5 -3 Q-22 -7 -37 -3 Q-51 1 -60 -7 Q-54 5 -39 5 Q-27 2 -17 5 L3 7Z','#718058');
    paint(c,'M-51 1 L-43 1 -40 0 M-33 -1 L-28 -2 -25 -1',null,'#395447',1.3);
  });
  feet(c,-13,-10,9,4,s*.75,.35,'#536342','#514e37');
  feet(c,14,-11,10,4,-s*.75,.3,'#536342','#514e37');
  paint(c,'M-25 -8 Q-26 -18 -13 -22 L-9 -25 -5 -23 -1 -26 2 -23 7 -25 11 -22 17 -22 25 -17 30 -10 Q26 -4 16 -5 Q5 0 -7 -3 Q-20 0 -25 -8Z','#71835b');
  paint(c,'M-17 -7 Q0 -5 13 -11 L22 -9 Q11 0 -6 -3Z','#abac77',null);
  paint(c,'M-19 -16 L-13 -18 -9 -17 M-6 -19 L-1 -20 3 -19 M5 -16 L10 -18 14 -17',null,'#4d6148',1.4);
  feet(c,-15,-9,10,5,-s*.9,.67,'#77855c','#655f43');
  feet(c,13,-9,10,5,s*.85,.55,'#758357','#655f43');
  local(c,20,-15,s*.045,()=>{
    paint(c,'M-3 -3 L1 -6 Q1 -10 5 -9 L8 -6 15 -4 28 -4 Q32 -7 36 -4 L37 0 34 2 8 4 2 6 -3 3Z','#819263');
    paint(c,'M6 3 Q19 5 35 1 Q34 6 25 7 L7 9 0 6Z','#c4b98a');
    paint(c,'M12 3 L15 3 14 5Z M21 2 L24 2 23 4Z M30 2 L32 1 31 4Z','#f7e8bd',null);
    oval(c,4,-6.8,2,1.6,'#e5bd59');stroke(c,[4,-7.8,4,-6],'#3c3b26',.8);oval(c,33,-3,1,.65,'#394331');
  });
}
function capybara(c,t) {
  const s=Math.sin(t*12);c.translate(0,-Math.abs(s)*2);
  feet(c,-15,-13,13,5,-s*.72,.32,'#8f603f','#634936');
  feet(c,13,-13,13,5,s*.71,.3,'#8f603f','#634936');
  paint(c,'M-27 -15 Q-29 -26 -23 -32 Q-13 -40 1 -38 Q12 -38 17 -31 L22 -18 Q20 -11 15 -11 Q4 -7 -6 -9 Q-16 -6 -23 -10Z','#b17b4d');
  paint(c,'M-25 -26 Q-19 -36 -7 -36 Q0 -37 6 -35 L2 -32 -3 -33 -7 -30 -12 -31 -18 -27Z','#c99762',null);
  paint(c,'M-20 -11 Q-6 -9 9 -15 L14 -12 Q1 -5 -14 -9Z','#9b6c48',null);
  feet(c,-18,-12,12,6,s*.79,.4+Math.max(0,-s)*.72,'#a37249','#6a503b');
  feet(c,13,-12,12,5,-s*.82,.26,'#a37249','#6a503b');
  local(c,16,-27,s*.06,()=>{
    paint(c,'M-7 -6 Q-10 -12 -7 -14 Q-3 -15 0 -11 Q8 -12 14 -8 L22 -2 Q25 1 23 7 Q20 13 10 12 L-1 8 -7 2Z','#b88354');
    oval(c,-5.5,-10.7,2,2.5,'#81573d',-.4);
    paint(c,'M12 -2 Q19 -3 23 1 L23 7 Q19 12 12 11 L7 8Z','#c19a71',null);
    oval(c,8,-5,1.3,1.3,'#40312c');oval(c,8.45,-5.45,.34,.34,'#ebd9b5');
    oval(c,21,.6,1.7,1.05,'#594537');
    paint(c,'M14 7 Q18 8 21 6 M17 2 L15 1 M16 4 L13 4',null,'#78593f',.85);
  });
}
function owl(c,t,reduced) {
  const wave=Math.sin(t*6.5);
  c.translate(0,-43+(reduced?0:Math.sin(t*2.4)*4));
  local(c,0,-4,.12-wave*.5,()=>{
    paint(c,'M4 4 Q-7 -4 -24 -15 L-45 -30 Q-40 -15 -36 -10 L-41 -12 Q-32 1 -22 5 Q-7 12 4 4Z','#8a7666');
  });
  paint(c,'M-4 7 L-23 19 -31 18 -28 14 -32 15 -34 13 -17 2Z','#bca184');
  paint(c,'M-17 -6 Q-10 -17 2 -14 Q13 -15 18 -5 Q20 5 11 10 Q-4 16 -17 8Z','#cfb599');
  local(c,-4,-4,-.1+wave*.88,()=>{
    paint(c,'M6 0 Q0 -16 -19 -23 Q-35 -31 -45 -39 Q-43 -27 -33 -18 L-42 -23 Q-41 -15 -28 -8 L-37 -12 Q-30 -1 -17 3 L-23 4 Q-5 13 6 4Z','#dbc4a2');
    paint(c,'M-40 -32 Q-28 -18 -19 -15 M-34 -17 L-19 -8 M-26 -9 L-12 -3',null,'#998474',1.25);
    paint(c,'M-17 -18 L-14 -16 M-10 -11 L-8 -10 M-20 -14 L-18 -13',null,'#806b5a',1.4);
  });
  paint(c,'M3 -11 Q10 -19 20 -14 Q31 -10 27 0 Q25 9 18 12 Q11 12 5 7 Q-1 0 3 -11Z','#c7a983');
  paint(c,'M5 -8 Q12 -16 18 -9 Q23 -14 27 -7 Q30 -1 25 5 L18 10 Q6 5 4 -2Z','#f4ead4','#b7a184',1);
  oval(c,13,-3,2.5,3,'#39353a');oval(c,23,-3.6,2.1,2.8,'#39353a');
  oval(c,13.5,-4,.7,.7,'#fcf4dc');oval(c,23.4,-4.5,.6,.6,'#fcf4dc');
  paint(c,'M16 0 L20 -1 18 5Z','#a67c4e');
}
function rider(c,t) {
  const s=Math.sin(t*10);
  c.translate(0,-Math.abs(s)*2);
  feet(c,-21,-26,26,6,-s*.85,.38,'#83553c','#4b3933');
  feet(c,17,-28,28,5,s*.91,.34,'#825138','#4b3933');
  local(c,-29,-43,-.18+s*.25,()=>{
    paint(c,'M4 -1 Q-4 -8 -13 -2 Q-23 8 -29 2 Q-26 11 -17 10 L-21 13 Q-10 14 -6 7 Q0 -1 4 5Z','#533c32');
  });
  paint(c,'M-33 -33 Q-35 -49 -22 -51 Q-13 -54 0 -49 Q12 -46 18 -55 L25 -68 36 -64 31 -50 Q28 -40 24 -31 Q22 -24 16 -23 Q7 -19 -5 -24 Q-15 -20 -24 -25 Q-31 -23 -33 -33Z','#ae744d');
  paint(c,'M-31 -44 Q-18 -53 -3 -47 L6 -44 Q-5 -44 -13 -44 L-21 -41Z','#c89064',null);
  paint(c,'M9 -47 Q14 -51 20 -64 L24 -71 33 -71 29 -64 26 -63 25 -57 21 -57 18 -51 15 -51 13 -46Z','#543c32');
  feet(c,-23,-26,26,7,s*.86,.27+Math.max(0,-s)*.94,'#a16c48','#523e33');
  feet(c,17,-27,27,5.5,-s*.97,.3+Math.max(0,s)*.72,'#ab704a','#523e33');
  local(c,28,-62,s*.07,()=>{
    paint(c,'M-6 -2 L-5 -10 -7 -17 -2 -15 0 -10 3 -18 7 -19 6 -10 Q14 -8 15 -2 L23 7 22 13 16 15 11 10 1 5 -4 6Z','#af754e');
    paint(c,'M15 6 L22 7 22 12 16 14 12 11Z','#c29a79',null);
    stroke(c,[3,-8,11,1,16,9,22,7],'#754a34',1.9);oval(c,10,-3,1.3,1.1,'#332a28');
    oval(c,19,9,1.25,.75,'#614334');
  });
  paint(c,'M-14 -47 Q-4 -44 6 -48 L10 -45 5 -37 -13 -39Z','#45605e');
  paint(c,'M-13 -49 Q-5 -45 5 -49 L7 -46 Q-1 -42 -14 -45Z','#775037');
  local(c,-4,-48,Math.sin(t*10+.4)*.07,()=>{
    paint(c,'M-5 1 L3 0 9 6 6 12 4 21 -3 20 -1 10 -6 6Z','#535871');
    paint(c,'M-2 16 L4 17 5 21 10 22 10 25 -4 24Z','#674735');
    paint(c,'M-6 0 Q-7 -9 -5 -17 L-1 -22 5 -22 9 -16 7 -6 4 1Z','#dbd2b1');
    paint(c,'M3 -18 L10 -11 18 -9 18 -6 8 -7 1 -13Z','#d5c7a6');
    oval(c,18,-8,2.9,2,'#b47c52');
    paint(c,'M-2 -22 L5 -24 7 -20 3 -16Z','#b05642');
    paint(c,'M-4 -29 Q1 -34 6 -29 L7 -26 9 -24 7 -23 6 -20 2 -20 -2 -22Z','#bc8559');
    paint(c,'M-7 -30 L-6 -36 -2 -37 3 -37 6 -32 Q15 -35 13 -32 Q7 -28 -4 -27 L-12 -28Z','#dec18b');
    stroke(c,[-5,-32,4,-33],'#765743',1.4);oval(c,5.3,-26,.65,.65,'#44342e');
    paint(c,'M17 -8 Q28 1 46 -3 M17 -7 Q30 5 47 -1',null,'#704c36',.85);
  });
}
export function drawChaser(c,x,y,state={},t=0,id=0) {
  if (id===0 || id===7) { drawLucero(c,x,y,state,t); return; }
  c.save(); c.translate(x,y); c.lineCap='round'; c.lineJoin='round';
  const time=state.reduced?t*.72:t;
  switch(id) {
    case 1: pack(c,time);break;
    case 2: colorado(c,time,state);break;
    case 3: caiman(c,time);break;
    case 4: capybara(c,time);break;
    case 5: owl(c,time,state.reduced);break;
    case 6: rider(c,time);break;
  }
  c.restore();
}

const cloths=['#b46b50','#839b8d','#c8af7f','#647e94','#ac7382','#cc975c'];
const skins=['#a46f4d','#b5815c','#8f6148','#c18c65','#bb8357'];
const crowdSpacing=[450,640,250,610,720,570,780,480];
function noise(seed) {
  let n=Math.imul(seed^0x3ab51,0x45d9f3b);
  n=Math.imul(n^(n>>>16),0x45d9f3b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
function hand(c,side,skin,cloth,action,time) {
  const shoulder=side*4.3;
  let elbowX=side*7, elbowY=-18, handX=side*7.3, handY=-13;
  if(action==='cheer') {
    elbowX=side*8;elbowY=-26;
    handX=side*(7+Math.sin(time*4)*2);handY=-31;
  } else if(action==='clap') {
    elbowX=side*7;elbowY=-19;
    handX=side*(2.3+Math.sin(time*6)*1.6);handY=-23;
  } else if(action==='gasp') {
    elbowX=side*7;elbowY=-21;
    handX=side*2.4;handY=-27;
  } else if(action==='shade'&&side===1) {
    elbowX=10;elbowY=-29;handX=3.7;handY=-33;
  } else if(action==='herd'&&side===1) {
    elbowX=9;elbowY=-24;handX=13;handY=-28+Math.sin(time*2);
    stroke(c,[handX,handY-3,handX+2,-1],'#806447',1.3);
  }
  stroke(c,[shoulder,-23,elbowX,elbowY,handX,handY],'#675145',3.6);
  stroke(c,[shoulder,-23,elbowX,elbowY,handX,handY],skin,2.7);
  stroke(c,[shoulder,-23,(shoulder+elbowX)*.5,(-23+elbowY)*.5],cloth,4);
  oval(c,handX,handY,1.45,1.65,skin);
}
function spectator(c,seed,action,time,night) {
  const shirt=cloths[seed%cloths.length], skin=skins[seed%skins.length], style=seed%5;
  const facing=seed%3===0?-1:1;
  c.scale(facing,1);
  const lean=(action==='gasp'?-.12:action==='cheer'?.04:0)+.016*Math.sin(time*1.7);
  const headwear=style===0||style===3;
  const trousers=seed%2===1?'#53616b':'#66564d';
  if(style===2) {
    paint(c,'M-5 -14 L5 -14 8 -5 -7 -5Z',shirt,'#695249',.8);
    stroke(c,[-3,-5,-3,-1],skin,2.8);stroke(c,[4,-5,4,-1],skin,2.8);
  } else {
    paint(c,'M-5 -14 L5 -14 5.6 -1 2 -1 .4 -9 -1.7 -1 -5.4 -1Z',trousers,'#51483f',.8);
  }
  oval(c,-2.8,0,2.8,1,'#55483c');oval(c,4,0,2.8,1,'#55483c');
  local(c,0,-13,lean,()=>{
    c.translate(0,13);
    c.translate(0,Math.sin(time*1.7)*.38);
    paint(c,'M-5 -14 L-6 -22 Q-5 -26 -2 -26 L3 -26 Q6 -26 6 -21 L5 -14Z',shirt,'#6b594e',.9);
    if(style===1||style===3) paint(c,'M-4 -25 L2 -25 4 -24 1 -20Z','#e3bd86',null);
    if(style===2)paint(c,'M-6 -26 Q-8 -34 -3 -36 Q3 -38 5 -33 L3 -27 -2 -24 -5 -18 -8 -20Z','#58433b');
    paint(c,'M-4 -32 Q-3 -37 2 -35 Q6 -35 6 -31 L7 -29 5 -28 Q5 -25 1 -25 L-3 -27Z',skin,'#715747',.7);
    paint(c,'M-5 -30 Q-6 -36 -1 -37 Q4 -38 6 -34 L2 -34 -1 -32 -3 -29Z','#58463c',null);
    oval(c,3.9,-30,.65,.66,'#4b3c35');
    if(headwear) {
      paint(c,'M-6 -33 L-5 -39 -2 -40 2 -39 4 -39 7 -34Z','#c6ad81','#76634b',.7);
      paint(c,'M-10 -33 Q-4 -34 3 -34 L10 -36 Q11 -33 4 -32 L-6 -31Z','#d6be90','#726149',.75);
    } else if(style===4) {
      paint(c,'M-6 -34 Q-4 -40 2 -38 L5 -35 8 -34 2 -34 -5 -32Z','#a86a61','#765046',.75);
    }
    hand(c,-1,skin,shirt,action,time);
    hand(c,1,skin,shirt,action,time);
    if(night && style===0 && action==='rest') {
      paint(c,'M6 -11 L9 -11 10 -6 5 -6Z','#edb95c','#6b5547',.8);
      oval(c,7.5,-8.5,.8,1.3,'#ffe9a2');
    }
  });
}
export function drawMarketGroup(c,width,time,approach){
  for(let i=0;i<3;i++){
    c.save();c.translate(14+i*(width-28)/2,3+(i%2)*5);
    oval(c,0,1,12,3,'#50332176');c.scale(1.55,1.55);
    spectator(c,33+i,approach>.5?'gasp':'rest',time+i*.6,false);
    if(i%2===0){
      oval(c,7,-14,5,3,'#b8834d');
      for(let j=0;j<4;j++)oval(c,3+j*2.5,-16,1.7,1.6,j%2?'#f0b447':'#7b9d52');
    }
    c.restore();
  }
}
// Seeded world positions keep each gathering in place when restarting a checkpoint.
export function drawCrowd(c,{id=0,cam=0,time=0,playerX=0,stumble=false,reduced=false,ground,gates=[],water=[]}) {
  const spacing=crowdSpacing[id]||540;
  const first=Math.max(0,Math.floor((cam-200)/spacing)),last=Math.ceil((cam+1040)/spacing);
  c.save(); c.lineJoin='round';c.lineCap='round';
  for(let group=first;group<=last;group++) {
    const seed=group*37+id*117;
    const scattered=110+group*spacing+noise(seed)*spacing*.31;
    const fence=gates.find(g=>Math.abs(g.x-scattered)<spacing*.44);
    const base=fence?fence.x-53:scattered;
    const count=id===2?(group%2===0?1:0):1+Math.floor(noise(seed+3)*3);
    for(let j=0;j<count;j++) {
      const n=seed+j*53;
      const world=base+j*(19+noise(seed+2)*8);
      const mounted=[0,1,6,7].includes(id)&&j===0&&group%4===2;
      const walk=mounted&&!reduced?Math.sin(time*.26+n)*13:0;
      const footX=world+walk,sx=footX-cam;
      if(sx< -28||sx>988||water.some(h=>footX>h.x-24&&footX<h.end+24))continue;
      const distance=world-playerX;
      const watching=distance>-110 && distance<215;
      let action=fence?.herd&&j===0?'herd':n%4===0?'shade':'rest';
      if(watching&&(action!=='herd'||stumble))action=stumble?'gasp':n%3===0?'cheer':'clap';
      const frame=reduced?1:time+n*.37;
      const depth=noise(n+8);
      const scale=1.74-depth*.35;
      // El borde de tierra se dibuja en ground(). Ubicamos al público dentro
      // de esa misma superficie, con la sombra en el punto de apoyo.
      const sy=ground(footX)+6+depth*9;
      c.save();c.translate(sx,sy);c.globalAlpha=.97-depth*.13;
      oval(c,mounted?-1:.5,1,(mounted?22:9)*scale,2.7*scale,'#35291a86');
      c.scale(scale,scale);
      if(mounted){
        c.scale(.68,.68);rider(c,reduced?0:time*.24+n);
      } else spectator(c,n,action,frame,id===5);
      c.restore();
    }
  }
  c.restore();
}
