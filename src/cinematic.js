import {drawScenery} from './scenery.js';
import {drawAlma} from './art.js';
import {drawChaser} from './chaseArt.js';
import {storyFrame} from './story.js';

export function drawCinematic(ctx,id,seconds,reduced){
 const {beat}=storyFrame(seconds);
 const t=reduced?0:seconds;
 drawScenery(ctx,{level:id,x:72+t*70,time:t,progress:beat*.12,reduced});
 ctx.save();
 const x=beat?480:385;
 ctx.translate(x,398);ctx.scale(1.75,1.75);
 const chaseX=beat?-106:-169;
 drawChaser(ctx,chaseX+(reduced?0:Math.sin(t*2)*5),0,{pose:beat?'run':'look',speed:beat?210:0,reduced},t,id);
 drawAlma(ctx,beat?44:16,0,{pose:'run',speed:beat?210:15,reduced},beat?t:t*.22);
 // La llave de bronce es el objeto que pasa de viñeta en viñeta.
 const y=-37+Math.sin(t*5)*2;
 ctx.strokeStyle='#543d24';ctx.lineWidth=3.8;
 for(const color of ['#543d24','#f4cf72']){
   ctx.strokeStyle=color;ctx.beginPath();ctx.arc(beat?57:29,y,3,0,Math.PI*2);ctx.moveTo(beat?60:32,y);
   ctx.lineTo(beat?70:42,y);ctx.lineTo(beat?70:42,y+3);ctx.stroke();ctx.lineWidth=2;
 }
 ctx.restore();
}
