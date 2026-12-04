const paintings = ['finca', 'sabana', 'plaza', 'rio', 'estero', 'faroles', 'barranca', 'potrero'];
const pictures = new Map();
const modulo = (n, m) => (n % m + m) % m;
const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));

function picture(name) {
  if (!pictures.has(name) && typeof Image !== 'undefined') {
    const image = new Image();
    image.decoding = 'async';
    image.src = `${import.meta.env?.BASE_URL || './'}art/${name}.webp`;
    pictures.set(name, image);
  }
  return pictures.get(name);
}

export function loadPaintings(level){
  const name=paintings[level];
  return Promise.all([picture(name).decode(),picture(name+'-b').decode()]);
}

function paint(ctx, image, x, offset, opacity) {
  if (!image?.naturalWidth || !opacity) return false;
  const tile=1120,scroll=x*.27+offset*68;
  const first=Math.floor(scroll/tile);
  ctx.globalAlpha=opacity;
  for(let i=first;i<=first+1;i++){
    const left=i*tile-scroll;
    ctx.save();ctx.translate(left,0);
    if(i%2){ctx.translate(tile,0);ctx.scale(-1,1);}
    ctx.drawImage(image,0,0,tile+.5,540);ctx.restore();
  }  ctx.globalAlpha = 1;
  return true;
}

function egret(c, x, y, t, scale) {
  c.save(); c.translate(x,y); c.scale(scale,scale);
  const flap = Math.sin(t) * 6;
  c.fillStyle = '#f7edd8';
  c.beginPath(); c.moveTo(-1,1);
  c.quadraticCurveTo(-8,flap-6,-15,flap-5);
  c.quadraticCurveTo(-8,flap+1,-3,3);
  c.quadraticCurveTo(2,5,5,0);
  c.quadraticCurveTo(9,-3,10,-1);
  c.lineTo(14,-2); c.quadraticCurveTo(9,-5,5,-3);
  c.lineTo(3,-1); c.quadraticCurveTo(0,-6-flap,-6,-7-flap);
  c.closePath(); c.fill();
  c.strokeStyle='#685846'; c.lineWidth=.75; c.beginPath();
  c.moveTo(-3,2); c.lineTo(-11,3); c.stroke();
  c.restore();
}

function reeds(c,x,t,storm,night) {
  const start = Math.floor((x * .40 - 55) / 159);
  for(let i=start; i<start+8; i++) {
    const sx=i*159-x*.40+13*Math.sin(i*37);
    const base=399+7*Math.sin(i*51);
    for(let j=0;j<7;j++) {
      const rx=sx+j*3, len=10+11*(1+Math.sin(i*33+j*61));
      const lean=storm?8+7*Math.sin(t*2+i):2*Math.sin(t+i);
      const tip=rx+(j-3)*4+lean;
      c.fillStyle=night?['#263e44','#38575a','#52685d'][j%3]:
        ['#777840','#93934b','#afb163'][j%3];
      c.beginPath(); c.moveTo(rx-1.6,base);
      c.quadraticCurveTo(rx+lean*.2,base-len*.55,tip,base-len);
      c.quadraticCurveTo(rx+3+lean*.3,base-len*.35,rx+1.7,base); c.fill();
    }
  }
}

function rain(c,x,t,intensity) {
  c.beginPath(); c.strokeStyle='rgba(218,229,223,.28)'; c.lineWidth=1;
  for(let i=0;i<72*intensity;i++) {
    const sx=modulo(i*239.71-x*.25-t*105,1010)-20;
    const sy=modulo(i*97.64+t*(220+i%7*8),550)-15;
    c.moveTo(sx,sy); c.lineTo(sx-5,sy+12);
  }
  c.stroke();
}

function petals(c,x,t,level) {
  for(let i=0;i<14;i++) {
    const sx=modulo(i*191-x*.14-t*(6+i%7),1020)-25;
    const sy=modulo(i*79+t*(3+i%3),390)+Math.sin(t+i)*4;
    c.fillStyle=level===2?'#d69ac4':'#ffd06d';
    c.beginPath(); c.ellipse(sx,sy,2.8,1.2,Math.sin(t+i)*1.7,0,2*Math.PI); c.fill();
  }
}

function lights(c,x,t) {
  for(let i=0;i<26;i++) {
    const sx=modulo(i*173.71-x*.30+4*Math.sin(t*.7+i),1000)-20;
    const sy=296+modulo(i*53,70)+Math.sin(t+i)*4;
    const alpha=.28+.5*(.5+.5*Math.sin(t*1.6+i*7));
    c.fillStyle=`rgba(255,224,92,${alpha*.18})`;
    c.beginPath(); c.arc(sx,sy,3.5,0,Math.PI*2); c.fill();
    c.fillStyle=`rgba(255,237,133,${alpha})`;
    c.beginPath(); c.arc(sx,sy,1.15,0,Math.PI*2); c.fill();
  }
}

function ripples(c,x,t,night) {
  c.strokeStyle=night?'rgba(168,210,223,.40)':'rgba(255,239,197,.38)';
  c.lineWidth=1.3; c.beginPath();
  for(let i=0;i<29;i++) {
    const sx=modulo(i*217-x*.12+t*(2+i%4),1010)-20;
    const sy=323+modulo(i*29,66)+Math.sin(t*.9+i)*.9;
    const w=6+4*Math.sin(t*1.2+i)+i%13;
    c.moveTo(sx,sy); c.quadraticCurveTo(sx+w*.5,sy-1.5,sx+w,sy);
  }
  c.stroke();
}

export function drawScenery(ctx, {level=0,zone=0,x=0,time=0,width=960,height=540,progress=0,reduced=false}={}) {
  const id = Number.isInteger(level) && paintings[level] ? level : 0;
  const key = paintings[id];
  const original = picture(key), alternate = picture(key+'-b');
  const t = reduced ? 0 : time;
  const p = clamp(progress);
  const transition = [ .54,.43,.72,.44,.29,.35,.53,.79 ][id];
  let blend = smooth((p-transition)/.045);
  if (p===0 && zone>0) blend=1;
  // The estero's first painting contains the approaching storm.
  if (id===4) blend=1-blend;
  ctx.save(); ctx.scale(width/960,height/540);
  const pan=reduced?0:x;
  const base=blend===1?alternate:original;
  const drawn=paint(ctx,base,pan,id*.45,1);
  if(!drawn) {
    const sky=ctx.createLinearGradient(0,0,0,540);
    sky.addColorStop(0,['#da8f82','#74b7d0','#6bafca','#eba577','#8c829a','#192e52','#819ab1','#e6b381'][id]);
    sky.addColorStop(1,id===5?'#557682':'#f1d39c');
    ctx.fillStyle=sky; ctx.fillRect(0,0,960,540);
    paint(ctx,base===alternate?original:alternate,pan,id,1);
  }
  if(blend>0 && blend<1) paint(ctx,alternate,pan,id*.45+1,blend);
  if(id===1 || id===7) {
    // A flock rises over the muddy fork. Other flights traverse the distant plain.
    const cycle=modulo(x,3200)/3200;
    for(let i=0;i<(id===1?7:3);i++){
      const sx=modulo(670+i*21-x*.09+t*(id===1?7:4),1030)-35;
      const sy=(id===1?245:175)-65*smooth((cycle-.15)/.35)+Math.abs(i-3)*6;
      egret(ctx,sx,sy,t*5.4+i*.6,.62+i%3*.13);
    }
  }
  if(id===3 || id===5 || id===1) ripples(ctx,pan,t,id===5);
  if(id!==2) reeds(ctx,pan,t,id===4&&p>.24,id===5);
  if(id===0 || id===2 || id===7) petals(ctx,pan,t,id);
  if(id===5) lights(ctx,pan,t);
  if(id===4 && p>.27) rain(ctx,pan,t,smooth((p-.27)/.18)*(reduced?.2:1));
  if(id===6) {
    const haze=ctx.createLinearGradient(0,195,0,367);
    haze.addColorStop(0,'rgba(196,209,218,0)'); haze.addColorStop(.63,'rgba(196,209,218,.21)');
    haze.addColorStop(1,'rgba(196,209,218,0)');
    ctx.fillStyle=haze; ctx.fillRect(0,195,960,172);
  }
  ctx.restore();
}

// El plano próximo se dibuja con curvas en la resolución nativa del lienzo.
const roads=[
 ['#d59b61','#b57146'],['#c7a65f','#96864c'],['#e6b77c','#ca8e61'],['#ab995f','#887b54'],
 ['#b19668','#796953'],['#657674','#354a54'],['#bc9b71','#897561'],['#ceae70','#a78050']
];
export function roadTexture(ctx,id,cam,line){
 const colors=roads[id],g=ctx.createLinearGradient(0,385,0,540);
 g.addColorStop(0,colors[0]);g.addColorStop(1,colors[1]);
 ctx.save();ctx.beginPath();line.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
 ctx.lineTo(980,555);ctx.lineTo(-10,555);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.clip();
 const offset=cam*.84,start=Math.floor(offset/38);
 for(let i=start-1;i<start+28;i++){
   const n=modulo(Math.sin(i*37.713)*7463,1),x=i*38-offset,y=419+n*120;
   ctx.strokeStyle=id===5?'#8da09965':'#835c3f56';ctx.lineWidth=1.1;
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+6,y-1.8,x+12+n*16,y);ctx.stroke();
   if(i%3===0){
     ctx.fillStyle=id===5?'#899695':'#c5a081';ctx.beginPath();ctx.ellipse(x+4,y-3,3+n*4,1.8,-.12,0,Math.PI*2);ctx.fill();
   }
 }
 ctx.restore();
}