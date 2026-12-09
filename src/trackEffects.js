function oval(c,x,y,w,h,angle,color) {
  c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
}

export function tracks(c,x,y,time,{surface='tierra',speed=0,slide=false,land=false,night=false}) {
  if(speed<12&&!land)return;
  const water=surface==='agua',mud=surface==='barro',wood=surface==='madera';
  const count=wood?3:slide||land?13:8;
  const reach=Math.min(83,14+speed*.15)*(slide?1.3:1);
  c.save();c.lineCap='round';
  for(let i=0;i<count;i++) {
    const f=(time*(water?2.2:1.85)+i*.618)%1;
    const toss=(1+Math.sin(i*2.84))*.5;
    const dx=x-4-(.4+toss*.6)*reach*f;
    const arc=4*f*(1-f);
    const dy=y-2-arc*(water?15+toss*22:mud?7+toss*14:wood?4:4+toss*10);
    c.globalAlpha=(1-f)*(water?.86:mud?.93:wood?.57:.68);
    if(water) {
      oval(c,dx,dy,1.25+toss,2.1+toss,1-f*1.8,night?'#acd0ce':'#9ed9dd');
      if(i%3===0){c.strokeStyle='#dcf5e2';c.lineWidth=1;c.beginPath();c.ellipse(dx,y+2,3+f*11,1+f*2,0,0,Math.PI);c.stroke();}
    } else if(mud) {
      oval(c,dx,dy,2.8-toss,1.4+toss,f*3,night?'#524b44':'#794d36');
    } else if(wood) {
      c.fillStyle='#c79662';c.fillRect(dx,dy,3,1);
    } else {
      oval(c,dx,dy,2+f*6,1.8+f*3,.04,night?'#afbcac':i%2?'#f4cb93':'#cc9a69');
    }
  }
  c.restore();
}
export function speedLines(c,x,y,t,remaining){
  c.save();c.lineCap='round';
  for(let i=0;i<5;i++){
    const f=(t*2.9+i/5)%1,tail=x-17-f*49, h=y-12-i*11;
    c.globalAlpha=.7*Math.sin(f*Math.PI);c.lineWidth=i%2?1.3:2;
    c.strokeStyle=i%2?'#fff1af':'#f8c451';c.beginPath();c.moveTo(tail,h);
    c.quadraticCurveTo(tail-9,h+1,tail-15-f*12,h+3);c.stroke();
  }
  if(remaining>.63){
    const radius=2+Math.sin((.8-remaining)*Math.PI/.17)*4;
    c.globalAlpha=.8;c.fillStyle='#fff3b8';c.beginPath();
    c.moveTo(x+4,y-34-radius);c.quadraticCurveTo(x+4,y-34,x+4+radius,y-34);
    c.quadraticCurveTo(x+4,y-34,x+4,y-34+radius);c.quadraticCurveTo(x+4,y-34,x+4-radius,y-34);
    c.quadraticCurveTo(x+4,y-34,x+4,y-34-radius);c.fill();
  }
  c.restore();
}
export function gateFeedback(c,x,groundY,width,age,available,reduced,final=false) {
  const tagY=groundY-(final?85:73);
  c.save();c.translate(x+width*.53,tagY);
  if(available) {
    const w=34,h=22;
    c.fillStyle='#26342f';c.strokeStyle='#ffdb80';c.lineWidth=1.7;
    c.beginPath();c.roundRect(-w/2,-h/2,w,h,6);c.fill();c.stroke();
    c.fillStyle='#ffdb80';c.beginPath();c.moveTo(-4,h/2);c.lineTo(0,h/2+5);c.lineTo(4,h/2);c.fill();
    c.font='bold 13px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff4ce';c.fillText('[E]',0,.5);
  } else if(age>=0&&age<.66) {
    c.translate(0,20);
    c.globalAlpha=Math.min(1,(.66-age)*5);
    const drift=reduced?0:8*age;
    c.fillStyle='#345c4c';c.strokeStyle='#ffe8a5';c.lineWidth=1.4;
    c.beginPath();c.arc(0,-drift,9,0,Math.PI*2);c.fill();c.stroke();
    c.beginPath();c.moveTo(-4,-drift);c.lineTo(-1,-drift+3);c.lineTo(5,-drift-4);c.lineWidth=2;c.stroke();
    if(!reduced && age<.3) {
      for(let i=0;i<6;i++){const angle=i*Math.PI/3, d=12+age*19;c.beginPath();c.moveTo(Math.cos(angle)*d,Math.sin(angle)*d);c.lineTo(Math.cos(angle)*(d+4),Math.sin(angle)*(d+4));c.lineWidth=1.3;c.stroke();}
    }
  }
  c.restore();
}

export function latchRope(c,px,py,gx,gy,age,reduced) {
  if(age<0||age>=.32)return;
  const pull=reduced?.7:Math.sin(Math.min(1,age/.23)*Math.PI/2);
  const handX=px+10-10*pull,handY=py-36+4*pull;
  const mid=(handX+gx)*.5,slack=(reduced?3:12)*(1-pull);
  c.save();c.lineCap='round';c.globalAlpha=Math.min(1,(.32-age)/.12);
  c.beginPath();c.moveTo(handX,handY);
  c.quadraticCurveTo(mid,(handY+gy)*.5+slack,gx,gy);
  c.lineWidth=2.5;c.strokeStyle='#694832';c.stroke();
  c.lineWidth=1.1;c.strokeStyle='#e9c588';c.stroke();c.restore();
}

export function corralHerd(c,x,y,time,approach,closed,reduced) {
  c.save();c.lineCap='round';c.lineJoin='round';
  const coats=['#bc8970','#d6bb97','#986959'];
  for(let i=0;i<3;i++) {
    const gait=closed||reduced?0:Math.sin(time*13+i*1.2);
    const towardGate=Math.min(1,Math.max(0,approach));
    c.save();c.translate(x-67+i*24+towardGate*24,y-8-Math.sin(i*2)*4);
    c.scale(i===0?.73:.88,i===0?.73:.88);
    oval(c,-3,0,14,2,0,'#614d4344');
    for(const j of [-10,-6,3,8]){
      const swing=gait*(j%2?1:-1);
      c.strokeStyle=j%2?'#755b50':'#967564';c.lineWidth=2.5;c.beginPath();c.moveTo(j,-9);
      c.lineTo(j-1+swing*4,-4);c.lineTo(j+.3+swing*6,-.5-Math.max(0,swing)*2);c.stroke();
    }
    c.strokeStyle='#715749';c.lineWidth=1.3;c.beginPath();c.moveTo(-13,-14);c.quadraticCurveTo(-18,-12,-17,-3);c.stroke();
    oval(c,-17,-3,1.3,2.3,0,'#624b42');oval(c,-3,-12,13,6.6,-.05,coats[i]);
    oval(c,1,-14,3.7,2.5,-.4,i===1?'#b48b6b':'#d7b997');
    const nod=reduced?0:Math.sin(time*1.3+i)*.08;
    c.translate(8,-14);c.rotate(closed?-.15+nod:.18+nod);
    oval(c,2,0,4.7,5.5,-.4,coats[i]);oval(c,6,2.7,4.1,2.6,.15,'#ab8976');
    oval(c,0,-2,3.1,1.6,.4,'#9c7760');oval(c,4,-1.9,.65,.65,0,'#473a35');
    c.strokeStyle='#ead9ad';c.lineWidth=1.8;c.beginPath();c.moveTo(1,-4);c.quadraticCurveTo(-3,-5,-3,-8);c.stroke();
    c.restore();
  }
  c.restore();
}
