export function trackCamera(camera,p,level,dt,reduced){
  const ahead=level===6?24*(1+Math.sin((p.x+220)/540)):0;
  const target=p.x-235+(p.speed-220)*.15+ahead;
  camera.x+=(target-camera.x)*(1-Math.exp(-dt*(reduced?14:7)));
  camera.y+=((level===6?8*Math.sin((p.x+240)/540):0)-camera.y)*(1-Math.exp(-dt*4));
}
