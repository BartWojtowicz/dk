"use strict";

// Run from the garage in a disposable profile. Reload to play again.
(()=>{
  const check=(ok,message)=>{if (!ok) throw Error(message)};
  sound.open=sound.stop=sound.boom=sound.update=()=>{};
  start();
  check(!gate && !route.length,"Free roam");
  cancelAnimationFrame(frameId);
  const position=()=>[car.x,car.z,car.time].join();
  const startPosition=position();
  openMap();
  const svg=el("city-plan");
  check(document.activeElement===svg,"Map focus");
  mapKey("KeyG");
  mapKey("KeyG");
  check(!sights.some(p=>p.kind==="degrees") && !aim.site,"Unmarked driveway");
  check(el("location").textContent==="To Kwa Wan / Kowloon City Road","Start location");
  // Use only positions that the arrow keys can reach from the start.
  const step=zoomWidths[zoomed]*.023;
  const grid=(origin,value)=>origin+Math.round((value-origin)/step)*step;
  for(const site of sights) {
    mapKey("KeyC");
    mapX=grid(car.z,site.z);
    mapY=grid(car.x,site.x);
    showMap();
    check(aim.site===site,"Aim at "+site.name);
    mapKey("Space");
    check(gate.site===site && tripText().startsWith(site.name),"Space on "+site.name);
    mapKey("KeyX");
    const point=new DOMPoint(site.z,site.x).matrixTransform(svg.getScreenCTM());
    const target=document.elementFromPoint(point.x,point.y);
    for(const type of ["pointermove","click"]) {
      target.dispatchEvent(new MouseEvent(type,{bubbles:true,clientX:point.x,clientY:point.y}));
    }
    check(aim.site===site && gate.site===site,"Click on "+site.name);
  }
  mapKey("KeyX");
  mapKey("Tab");
  cancelAnimationFrame(frameId);
  check(!gate && state==="running" && position()===startPosition,"Resume");

  openMap();
  for(const [key,kind] of [[4,"stilts"],[3,"cable"],[2,"buddha"],[1,"clock"]]) {
    mapKey("Digit"+key);
    check(gate.site.kind===kind && route.at(-1)===gate,"Shortcut "+key);
  }
  mapKey("Digit5");
  check(gate.site.kind==="clock","Unused shortcut");
  mapKey("Tab");
  cancelAnimationFrame(frameId);
  instruments(false);
  check(el("nearby").textContent===tripText() && el("mini-route").getAttribute("d"),"Selected route");
  pause();
  el("change").click();
  start();
  cancelAnimationFrame(frameId);
  check(!gate && !el("mini-route").getAttribute("d"),"Fresh drive");
  return sights.length+" sights and free roam passed";
})()
