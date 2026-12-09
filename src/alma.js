// Alma is drawn in game-world units. Knees and ankles are posed relative to the
// contact point so the painted boot sole follows the same floor as the player.
const ink = '#282232';
const paths = new Map();
function draw(c, d, fill, stroke=ink, width=1.35) {
  if (!paths.has(d)) paths.set(d,new Path2D(d));
  const path=paths.get(d);
  if (fill) { c.fillStyle=fill; c.fill(path); }
  if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(path); }
}
function at(c,x,y,angle,fn) {
  c.save();c.translate(x,y);c.rotate(angle);fn();c.restore();
}
function dot(c,x,y,rx,ry,color) {
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function link(c,x,y,endX,endY,fn) {
  const dx=endX-x,dy=endY-y;
  at(c,x,y,-Math.atan2(dx,dy),()=>{
    c.scale(1,Math.hypot(dx,dy)/12);
    fn();
  });
}

// Knee, ankle, and boot pitch at eight contact/passing/flight positions.
const stride = [
  [9,-18,17,-4,0], [6,-18,12,-4,0], [1,-18,3,-4,-.05],
  [-4,-16,-8,-4,.12], [-7,-19,-19,-8,.64], [-3,-23,-17,-17,1],
  [7,-25,-7,-20,.8], [12,-23,8,-12,.24]
];
function step(phase) {
  const position=(phase%1)*stride.length, index=Math.floor(position);
  const a=stride[index],b=stride[(index+1)%stride.length],mix=position-index;
  return a.map((v,i)=>v+(b[i]-v)*mix);
}
// arm angles are measured from vertically down, relative to the torso.
function poseAt(pose,phase,state) {
  const swing=Math.cos(phase*Math.PI*2);
  switch (pose) {
    case 'swing': return {hip:[0,-23],tilt:-.19,head:.19,front:[10,-18,14,-9,.42],back:[-7,-15,-12,-8,.76],arms:[2.8,-.24,-2.76,-.18]};
    case 'ferry': return {hip:[0,-31],tilt:.05,head:0,front:[8,-16,9,-4,0],back:[-6,-16,-7,-4,0],arms:[.4,-.75,-.5,-.7]};
    case 'slide': return {hip:[-3,-8],tilt:-1.23,head:.47,front:[11,-9,24,-4,0],back:[3,-14,-8,-4,0],arms:[.4,-.75,-.68,-.54]};
    case 'land': {const squash=Math.min(1,(state.land??.1)/.11);return {hip:[-2,-27+squash*8],tilt:.28+squash*.3,head:-.35,front:[13,-17,8,-4,0],back:[-4,-13,-13,-4,0],arms:[.8,-.3,-1.03,-.34]};}
    case 'jump': {
      const rise=Math.max(0,Math.min(1,-(state.vy??-250)/500));
      const gather=Math.max(0,1-(state.airTime??1)/.065);
      return {hip:[0,-26+7*gather],tilt:.15+.2*rise,head:-.22,front:[14,-21-7*rise,19,-8-10*rise,-.24],back:[-6,-14,-18,-18-4*rise,1.12],arms:[.8+.55*rise,-.24,-1.16,-.65]};}
    case 'bounce': return {hip:[2,-31],tilt:-.16,head:.08,front:[14,-30,12,-18,.48],back:[-8,-21,-14,-12,.67],arms:[2.48,-.12,-1.99,-.23]};
    case 'stumble': {const jolt=Math.sin((state.stun??.65)*17);return {hip:[-2,-24+jolt],tilt:.61+jolt*.14,head:-.37-jolt*.1,front:[9,-17,17,-5,.12],back:[-7,-18,-18,-19,1],arms:[-1.68+jolt*.24,-.45,-1.44,-.7]};}
    case 'gate': {
      const pull=Math.sin(Math.PI*Math.min(1,(state.gateAge??.15)/.43));
      return {hip:[-2,-26],tilt:.19-.48*pull,head:-.09,front:[10,-16,19,-4,0],back:[-4,-14,-9,-4,0],
        arms:[-.77+pull*.95,-1.03,-1.49+pull*2.18,-.26-pull*.72]};}
    default: return {hip:[0,-27.5+1.3*Math.cos(phase*Math.PI*4)],tilt:.18+.035*swing,head:-.13,
      front:step(phase),back:step((phase+.5)%1),arms:[-.22-.95*swing,-.97,-.22+.95*swing,-1.08]};
  }
}
function boot(c,far) {
  draw(c,'M-3 -4 L3 -5 4 -1 Q7 0 10 0 Q12 1 11 3 Q8 5 3 4 L0 3 -4 3 -4 0Z',far?'#94512e':'#bf6736');
  draw(c,'M-4 1 L1 2 Q8 4 11 1 L12 3 Q8 5 2 4 L-1 3 -4 4Z','#50342e',ink,.75);
  draw(c,'M-2 -3 L2 -4 2 -2 -2 -1Z',far?'#c0804c':'#edac66',null);
}
function leg(c,hip,k,far) {
  const [kx,ky,ax,ay,pitch]=k, [hx,hy]=hip;
  const denim=far?'#394461':'#4d668d', shade=far?'#2f3450':'#384564';
  link(c,hx,hy,kx,ky,()=>{
    draw(c,'M-5 -1 Q-2 -4 4 -2 Q7 0 6 4 L4 13 Q1 15 -3 13 L-5 8Z',denim);
    draw(c,'M-4 0 L-1 0 -1 7 2 12 -2 13 -5 8Z',shade,null);
  });
  link(c,kx,ky,ax,ay,()=>{
    draw(c,'M-3 -1 Q0 -3 4 -1 L4 5 3 11 -3 12 -4 5Z',denim);
    draw(c,'M-4 6 L4 5 4 8 -3 10Z',far?'#697692':'#91a4b4',ink,.8);
    draw(c,'M-3 9 L3 8 3 12 -3 12Z',far?'#965633':'#b76b39');
  });
  at(c,ax,ay,pitch,()=>boot(c,far));
}
function arm(c,x,y,upper,lower,far) {
  const skin=far?'#b96947':'#de8a54',shade=far?'#91533e':'#b86749';
  at(c,x,y,upper,()=>{
    draw(c,'M-3 -2 Q1 -5 4 -1 L4 6 3 9 -3 9 -4 5Z',far?'#c9ad83':'#f8dfaa');
    draw(c,'M-4 5 Q0 6 4 4 L5 8 1 10 -3 9Z',far?'#588783':'#77b2a2',ink,1.1);
    at(c,0,9,lower,()=>{
      draw(c,'M-2 -1 Q0 -2 2 0 L2 7 4 9 5 11 4 13 1 14 -2 12 -3 10 -2 7Z',skin);
      draw(c,'M-2 0 L0 0 -1 8 1 13 -2 12 -3 10Z',shade,null);
      draw(c,'M2 8 L4 9 5 11 M2 11 L4 12',null,shade,.8);
    });
  });
}
function braid(c,breeze) {
  at(c,-7,-2,breeze,()=>{
    draw(c,'M2 -2 Q-2 -5 -6 -3 Q-10 -4 -13 0 Q-18 0 -20 3 Q-24 2 -27 8 Q-24 6 -21 7 Q-17 7 -16 4 Q-11 5 -8 1 Q-2 2 2 -2Z','#382734');
    draw(c,'M-3 -2 Q-6 -2 -7 0 M-11 -1 Q-14 0 -14 2 M-18 2 L-20 4',null,'#79504c',1.5);
    draw(c,'M-21 2 L-18 4 -20 7 -23 5Z','#e69642',ink,.85);
  });
}
function face(c,pose,angle,breeze,hatTilt) {
  at(c,1,-20,angle,()=>{
    braid(c,breeze+(pose==='slide'?.85:0));
    draw(c,'M-4 -3 L3 -3 3 3 0 6 -6 4 -4 1Z','#ba6848');
    draw(c,'M-9 -11 Q-9 -19 -1 -20 Q7 -21 10 -16 Q12 -13 11 -10 L14 -7 Q15 -5 12 -4 L11 0 Q10 3 6 3 L1 2 -4 -2 Q-9 -3 -9 -11Z','#e69865');
    draw(c,'M-8 -12 Q-3 -14 0 -13 L-1 -8 1 -4 Q3 0 7 1 L10 0 Q9 4 5 3 L0 2 -5 -3Z','#c57953',null);
    draw(c,'M-10 -7 Q-13 -17 -6 -21 Q1 -25 9 -19 L10 -16 Q6 -17 3 -15 Q0 -11 -3 -11 Q-2 -7 -5 -5 L-8 -6 -8 -2 Q-12 -2 -12 -6Z','#342532');
    draw(c,'M-9 -13 Q-6 -18 -1 -17 L3 -19',null,'#785050',1.4);
    draw(c,'M-5 -8 Q-9 -10 -9 -6 Q-8 -2 -5 -3Z','#d5855a',ink,1);
    dot(c,-6.7,-2.9,1.4,1.6,'#f5c351');
    const startled=pose==='stumble', delighted=pose==='bounce';
    draw(c,startled?'M2 -11 Q5 -15 9 -13':'M2 -12 Q6 -14 10 -12',null,ink,1.6);
    draw(c,startled?'M2 -9 Q6 -14 10 -10 Q9 -5 5 -5 Q2 -5 2 -9Z':'M2 -9 Q6 -12 10 -9 Q8 -5 5 -6 Q3 -6 2 -9Z','#fff4de',ink,1);
    dot(c,7.6,-8.6,1.75,startled?2.45:1.95,'#463332');dot(c,8.1,-9.3,.56,.58,'#fffbee');
    draw(c,'M3 -4 Q5 -5 7 -4',null,'#d37d59',1.4);
    if (startled) dot(c,9,-.7,1.4,1.8,'#843d39');
    else if (delighted) draw(c,'M5 -2 Q9 -1 12 -3 Q10 3 7 1Z','#943e40',ink,.9);
    else draw(c,'M6 -1 Q9 0 11 -2',null,'#7e3f39',1.1);
    // Broad swept-up brim and handwoven chevrons remain legible at gameplay scale.
    c.save();c.translate(0,-13);c.rotate(hatTilt);c.translate(0,13);
    draw(c,'M-12 -14 L-10 -23 Q-9 -27 -5 -25 L0 -24 Q4 -28 7 -25 L12 -17Z','#ecaf54');
    draw(c,'M-9 -22 Q-7 -25 -5 -23 L0 -22 5 -25 7 -23 1 -20Z','#ffd986',null);
    draw(c,'M-11 -18 Q0 -16 10 -21 L12 -17 Q1 -12 -12 -14Z','#955337');
    draw(c,'M-8 -16 L-5 -17 -3 -15 0 -17 3 -16 6 -18',null,'#e6a453',.85);
    draw(c,'M-18 -13 Q-19 -15 -17 -16 Q-13 -17 -9 -15 Q2 -12 16 -20 Q21 -24 23 -21 Q22 -16 14 -13 Q4 -8 -7 -9 Q-15 -9 -18 -13Z','#efb75d',ink,1.5);
    draw(c,'M-16 -13 Q-1 -10 10 -15 L20 -20 Q16 -14 7 -12 Q-6 -7 -16 -13Z','#b57640',null);
    draw(c,'M-15 -14 Q1 -11 15 -18',null,'#ffe2a0',1.25);
    c.restore();
  });
}
function scarf(c,t,speed,wind,pose,reduced) {
  const oscillation=reduced?0:Math.sin(t*10)*.1;
  const angle=pose==='bounce'?.4:pose==='slide'?1.35:0;
  at(c,-4,-18,angle+oscillation,()=>{
    c.scale(Math.min(1.32,.82+speed*.00125),1);
    c.rotate(Math.max(-.22,Math.min(.22,wind*.002)));
    draw(c,'M2 0 Q-5 5 -11 3 Q-19 -1 -26 5 L-34 4 Q-29 3 -25 -2 Q-19 -7 -11 -3 Q-6 0 -2 -2Z','#ffd23e');
    draw(c,'M-2 0 Q-10 6 -17 5 Q-22 4 -27 9 L-23 2 Q-19 -2 -14 0 Q-7 3 -3 -2Z','#ea9c24',ink,1);
    draw(c,'M-7 0 Q-13 0 -17 -2 Q-22 -3 -25 0',null,'#ffea87',1.15);
  });
}
export function drawAlma(c,x,y,state={},time=0) {
  const pose=state.pose||'run',speed=Math.abs(state.speed??190);
  const rate=state.reduced?1.08:Math.min(2.7,1.45+speed*.0028);
  const gait=state.travelled==null?time*rate:state.travelled/(state.running?104:96);
  const phase=((gait%1)+1)%1,body=poseAt(pose,phase,state);
  const secondary=state.reduced?0:Math.sin(phase*Math.PI*2-.88);
  if(state.boost && pose==='run')body.tilt+=.20;
  const [hx,hy]=body.hip, [farArm,farElbow,nearArm,nearElbow]=body.arms;
  c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
  if (pose==='slide') c.scale(1,.83);
  if (pose==='land'&&!state.reduced){
    const compress=Math.min(1,(state.land??.11)/.11);
    c.scale(1+.065*compress,1-.065*compress);
  } else if(pose==='jump'&&!state.reduced && (state.airTime??1)<.13){
    const lift=Math.sin(Math.min(1,state.airTime/.13)*Math.PI);
    c.scale(1-.045*lift,1+.06*lift);
  }
  leg(c,[hx-2,hy],body.back,true);
  leg(c,[hx+1,hy],body.front,false);
  at(c,hx,hy,body.tilt,()=>{
    arm(c,4,-16,farArm,farElbow,true);
    draw(c,'M-7 -1 Q-7 -8 -8 -13 Q-9 -18 -6 -21 L-1 -23 4 -22 Q9 -21 10 -16 L9 -11 6 -5 6 0 Q0 3 -7 1Z','#fae5b9');
    draw(c,'M-7 -18 Q-2 -18 1 -15 L-2 -8 -1 -2 -6 0 -7 -6Z','#d4ae87',null);
    draw(c,'M-7 -18 L-3 -22 3 -22 8 -18 6 -15 1 -17 -3 -15Z','#659e95',ink,1);
    draw(c,'M3 -15 L3 -9 2 -5 M6 -7 L3 -5',null,'#bb9673',1);
    at(c,-5,-3,secondary*.09,()=>{
      draw(c,'M2 -3 Q-1 0 -6 -2 L-9 1 Q-5 3 -1 2 L2 1Z','#d7b88f',ink,.95);
    });
    draw(c,'M-7 -1 L6 -3 7 1 -6 4 -8 2Z','#855035');
    draw(c,'M1 -1 L5 -2 6 1 2 2Z','#f5c45d',ink,.85);
    scarf(c,time,speed,state.wind||0,pose,state.reduced);
    const hatTilt=secondary*.035+(pose==='stumble'?.14:pose==='bounce'?-.10:0);
    face(c,pose,body.head,secondary*.18,hatTilt);
    draw(c,'M-6 -20 L-3 -22 Q0 -17 6 -19 L6 -16 3 -12 0 -16 -4 -16Z','#ffcc37',ink,1.15);
    arm(c,-4,-16,nearArm,nearElbow,false);
  });
  c.restore();
}
