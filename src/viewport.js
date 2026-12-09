// La simulación usa 960 × 540. El lienzo visible se rasteriza al tamaño físico de la pantalla.
export function attachViewport(scene,paint){
 const game=scene.game,canvas=game.canvas,host=canvas.parentElement;
 let width=host.clientWidth,height=host.clientHeight;
 const observer=new ResizeObserver(([entry])=>{
   width=entry.contentRect.width;height=entry.contentRect.height;
 });
 observer.observe(host);
 function render(){
   if(!width||!height)return;
   const ratio=window.devicePixelRatio||1;
   const w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));
   if(canvas.width!==w||canvas.height!==h)scene.scale.resize(w,h);
   const ctx=game.renderer.gameContext;
   const inLevel=host.closest('.in-level');
   const scale=inLevel&&w>=h?Math.max(w/960,h/540):Math.min(w/960,h/540);
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#203027';ctx.fillRect(0,0,w,h);
   const offsetX=inLevel&&w/h<16/9&&w>=h?0:(w-960*scale)/2;
   ctx.translate(offsetX,(h-540*scale)*(inLevel&&w>=h?.7:.5));ctx.scale(scale,scale);
   ctx.beginPath();ctx.rect(0,0,960,540);ctx.clip();
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   paint(ctx);ctx.restore();
 }
 game.events.on('postrender',render);
 scene.events.once('shutdown',()=>{observer.disconnect();game.events.off('postrender',render);});
}
