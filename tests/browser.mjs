// Ejecutar con el servidor de desarrollo abierto. Usa un perfil temporal de Edge.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const url=process.env.GAME_URL||'http://127.0.0.1:5174';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const context=await browser.newContext({viewport:{width:1280,height:768},deviceScaleFactor:1.25});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);
 await page.waitForFunction(()=>document.querySelector('#name').textContent);
 await page.waitForTimeout(700);
 const movingSky=await page.evaluate(async()=>{
   const {drawScenery}=await import('/src/scenery.js');
   const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
   ctx.canvas.width=960;ctx.canvas.height=540;
   function sample(x,reduced){
     drawScenery(ctx,{level:0,x,time:1,reduced});return ctx.getImageData(0,0,960,170).data;
   }
   function difference(a,b){let n=0;for(let i=0;i<a.length;i+=16)if(Math.abs(a[i]-b[i])>7)n++;return n/(a.length/16);}
   return [difference(sample(0,false),sample(800,false)),difference(sample(0,true),sample(800,true))];
 });
 assert.ok(movingSky[0]>.2&&movingSky[1]===0,'Desplazamiento del fondo: '+movingSky.join(', '));
 if(process.env.GAME_CAPTURE)await page.screenshot({path:process.env.GAME_CAPTURE});
 await page.click('#players');await page.fill('#playerName','Alma');await page.click('[data-cmd=choose]');
 await page.waitForSelector('#speech:not(:empty)');
 assert.equal(await page.evaluate(async()=>{const {game}=await import(document.querySelector('script[src*="main.js"]').src);return game.scene.scenes[0].registry.get('run').elapsed;}),0);
 await page.click('[data-cmd=skip]');
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Seguir corriendo'}).click();
 for(let id=0;id<8;id++){
   const result=await page.evaluate(async()=>{
    const {game}=await import(document.querySelector('script[src*="main.js"]').src);
    game.loop.sleep();
    const scene=game.scene.scenes[0];
    const send=(code,pressed)=>document.body.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
    const keys=new Set();
    function key(code,on){if(!!on===keys.has(code))return;send(code,on);if(on)keys.add(code);else keys.delete(code);}
    scene.update(0,17);
    const {regionalTypes}=await import('/src/regional.js');
    const {placement}=await import('/src/run.js');
    const r=scene.registry.get('run');let balconyCapture='',sceneCapture='',nextRender=0;
    let busCapture='',ridingBus=false,landedFromBus=false;
    const firstBus=r.id===2?r.course.objects.find(o=>o.type==='marketBus'):null;
    const marketLanding=firstBus&&r.course.objects.find(o=>o.type==='marketLanding'&&o.x>firstBus.x);
    const {loadPaintings}=await import('/src/scenery.js');await loadPaintings(r.id);
    while(r.status==='playing'&&r.elapsed<241){
      const p=r.p,near=r.course.objects.filter(o=>Math.abs(o.x-p.x)<320);
      const water=r.course.hazards.find(h=>!h.ferry&&p.x<h.end&&p.x>h.x-80);
      const boat=p.support;
      const obstacle=near.some(o=>{
        const d=o.x+(o.type==='cart'?28*Math.sin(r.clock*2.1+o.phase):0)-p.x;
        return ((['cart','branch','log'].includes(o.type)||regionalTypes[o.type]?.action==='jump')&&d>30&&d<85)||(['deck','moonBridge','rockShelf','levee','corralWalk'].includes(o.type)&&d>18&&d<74);
      });
      const plazaJump=r.id===2&&((p.x>1437&&p.x<1460)||(boat?.type==='balcony'&&p.x>boat.x+boat.w-40));
      const busDistance=firstBus?placement(r,firstBus).left-p.x:Infinity;
      const busJump=!ridingBus&&busDistance>43&&busDistance<66||firstBus&&boat===firstBus&&p.x>marketLanding.x-116&&p.x<marketLanding.x-72;
      const leap=p.on&&(busJump||plazaJump||obstacle||water&&(p.x<water.x&&p.x>water.x-59||boat&&p.x>boat.x+(boat.amplitude||0)*Math.sin(r.clock*1.9+boat.phase)+boat.w-43));
      key('ArrowRight',near.some(o=>(['grid','ruts'].includes(o.type)||regionalTypes[o.type]?.action==='run')&&o.x-p.x<185&&o.x+o.w>p.x));
      key('Space',leap||!p.on&&p.vy<0);
      key('ArrowDown',near.some(o=>(['beam','zinc','net','sail','basket'].includes(o.type)||regionalTypes[o.type]?.action==='slide')&&o.x-p.x<105&&o.x+o.w>p.x-65));
      key('KeyE',near.some(o=>['gate','net','beacon'].includes(o.type)&&Math.abs(p.x-o.x)<40)||r.id===7&&r.b.x>9490&&p.x>9420);
      scene.update(0,70);
      ridingBus||=firstBus&&p.support===firstBus;
      landedFromBus||=ridingBus&&p.support===marketLanding;
      if(!busCapture&&ridingBus){
        game.events.emit('postrender');
        busCapture=game.canvas.toDataURL('image/jpeg',.82).split(',')[1];
      }
      if(p.x>=nextRender){
        game.events.emit('postrender');nextRender=p.x+360;
      }
      if(!sceneCapture&&(r.id===0&&p.x>1110||r.id===1&&r.swing?.phase>.45||r.id===3&&r.ferry&&p.x>4400||r.id===4&&p.x>5180||r.id===7&&p.x>1895)){
        game.events.emit('postrender');
        sceneCapture=game.canvas.toDataURL('image/jpeg',.82).split(',')[1];
      }
      if(!balconyCapture&&r.id===2&&p.support?.type==='balcony'){
        game.events.emit('postrender');
        balconyCapture=game.canvas.toDataURL('image/jpeg',.82).split(',')[1];
      }
    }
    for(const k of keys)send(k,false);
    return {id:r.id,status:r.status,reason:r.reason,x:r.p.x,time:r.elapsed,medals:r.stats,balconyCapture,sceneCapture,busCapture,landedFromBus};
   });
   if([0,1,3,4,7].includes(id)){
     assert.ok(result.sceneCapture);
     const target={0:process.env.FARM_CAPTURE,1:process.env.CANOPY_CAPTURE,3:process.env.FERRY_CAPTURE,4:process.env.STORM_CAPTURE,7:process.env.HERD_CAPTURE}[id];
     if(target)await writeFile(target,Buffer.from(result.sceneCapture,'base64'));
   }
   if(id===3)assert.equal(result.medals.ferries,2);
   if(id===1)assert.equal(result.medals.vines,9);
   if(id===2){
     assert.ok(result.balconyCapture,'Aterrizaje real en el balcón del mercado');
     assert.ok(result.busCapture&&result.landedFromBus,'Buseta y salto hasta el puesto');
     if(process.env.BUS_CAPTURE)await writeFile(process.env.BUS_CAPTURE,Buffer.from(result.busCapture,'base64'));
     if(process.env.BALCONY_CAPTURE)await writeFile(process.env.BALCONY_CAPTURE,Buffer.from(result.balconyCapture,'base64'));
   }
   delete result.balconyCapture;
   delete result.sceneCapture;
   delete result.busCapture;
   console.log(result.id+1,result.status,result.time.toFixed(2),result.reason||'');
   assert.equal(result.id,id);assert.equal(result.status,'won',JSON.stringify(result));
   if(id<7){
     await page.locator('[data-cmd=next]').click();
     if(id===0){
       await page.evaluate(async()=>{
         const {game}=await import(document.querySelector('script[src*="main.js"]').src);const scene=game.scene.scenes[0];
         while(document.querySelector('.cinematic'))scene.update(0,110);
         if(scene.registry.get('run').elapsed!==0)throw Error('El prólogo sumó tiempo');
       });
     }else await page.click('[data-cmd=skip]');
   }
 }
 await page.click('[data-cmd=repeat]');assert.equal(await page.locator('.cinematic').count(),0);
 assert.ok(await page.locator('#overlay').isHidden());
 assert.ok(await page.locator('header').isHidden());assert.ok(await page.locator('footer').isHidden());
 for(const selector of ['#name','#timer','#targetTime','#progress','#boost'])assert.ok(await page.locator(selector).isVisible());
 assert.match(await page.locator('#targetTime').textContent(),/Tu récord/);
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
 assert.ok(await page.locator('#overlay').isHidden());
 await page.keyboard.press('Escape');await page.click('[data-cmd=map]');
 assert.ok(await page.locator('[data-cmd=trial]').isVisible());
 await page.click('[data-cmd=practice]');await page.selectOption('#pickLevel','7');await page.selectOption('#pickPoint','8320');await page.click('[data-cmd=train]');
 await page.reload();await page.click('#map');assert.equal(await page.locator('.route button:not(:disabled)').count(),8);
 const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('arauca.talanquera.sprint.v2')));assert.equal(Object.keys(data.profiles[data.active].records).length,8);
 await page.click('#players');await page.fill('#playerName','Lucero');await page.click('[data-cmd=choose]');
 await page.reload();await page.click('#map');assert.equal(await page.locator('.route button:not(:disabled)').count(),1);
 await page.click('#players');await page.selectOption('#playerList',{label:'Alma'});await page.click('[data-cmd=choose]');
 await page.click('[data-cmd=skip]');await page.click('#levelPause');await page.click('[data-cmd=map]');
 assert.equal(await page.locator('.route button:not(:disabled)').count(),8);
 await page.close();
 const mobile=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:844,height:390},deviceScaleFactor:2});
 const phone=await mobile.newPage();phone.on('pageerror',e=>errors.push(e.message));await phone.goto(url);await phone.tap('#start');
 await phone.tap('[data-cmd=skip]');
 await phone.waitForFunction(()=>{
   const c=document.querySelector('#game canvas'),r=c.getBoundingClientRect();
   return c.width===Math.round(r.width*devicePixelRatio)&&c.height===Math.round(r.height*devicePixelRatio);
 });
 const session=await mobile.newCDPSession(phone);
 const touches=await Promise.all(['jump','run','boost'].map(async(name,i)=>{const b=await phone.locator('[data-act='+name+']').boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2,id:i+1};}));
 await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:touches});
 await phone.waitForTimeout(120);
 const state=await phone.evaluate(async()=>{const {game}=await import(document.querySelector('script[src*="main.js"]').src);const p=game.scene.scenes[0].registry.get('run').p;return {air:!p.on,running:p.running,boost:p.boost,scroll:scrollY};});
 assert.ok(state.air&&state.running&&state.boost>0&&state.scroll===0,JSON.stringify(state));
 await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await phone.setViewportSize({width:390,height:844});
 await phone.waitForFunction(()=>document.querySelector('#field').clientHeight>600);
 for(const b of await phone.locator('[data-act]').all()){
   const box=await b.boundingBox();
   assert.ok(box&&box.x>=0&&box.x+box.width<=391&&box.y+box.height<=845,'Control táctil visible en vertical');
 }
 const gateReady=await phone.evaluate(async()=>{
   const {game}=await import(document.querySelector('script[src*="main.js"]').src);
   const {canCloseGate}=await import('/src/gates.js');
   const scene=game.scene.scenes[0],r=scene.registry.get('run');
   const gate=r.course.objects.find(o=>o.type==='gate');
   game.loop.sleep();
   for(let i=0;i<240&&r.status==='playing'&&!canCloseGate(r,gate);i++)scene.update(0,17);
   game.events.emit('postrender');
   return canCloseGate(r,gate);
 });
 assert.ok(gateReady,'La primera talanquera debe aceptar E desde el móvil');
 await phone.tap('[data-act=gate]');
 const closedGate=await phone.evaluate(async()=>{
   const {game}=await import(document.querySelector('script[src*="main.js"]').src);
   const scene=game.scene.scenes[0];scene.update(0,17);
   const r=scene.registry.get('run');
   const closed=r.used.has(r.course.objects.find(o=>o.type==='gate').x);
   game.loop.wake();
   return closed;
 });
 assert.ok(closedGate,'Cerrar en pantalla táctil');
 const fps=await phone.evaluate(async()=>{
   const {game}=await import(document.querySelector('script[src*="main.js"]').src);
   return new Promise(resolve=>{
     let frames=0;
     const start=performance.now();
     function sample(){
       frames++;
       const elapsed=performance.now()-start;
       if(elapsed>=1000){game.events.off('postrender',sample);resolve(Math.round(frames*1000/elapsed));}
     }
     game.events.on('postrender',sample);
   });
 }); console.log('Edge móvil emulado, fotogramas por segundo durante la muestra:',fps);
 assert.deepEqual(errors,[]);console.log('Mapa, marcas tras recargar, práctica y salto + impulso multitáctil: OK');
}finally{await browser.close();}
