"use strict";

const city=makeCity(), still=false;
city.blocks=planBlocks(city);
const road=city.roads[15];
const lead={road,model:0};
let eye,trafficY;
// Sample the transforms sent to the renderer without a WebGL context.
renderer=()=>({
  upload:()=>({}),cut(){},remove(){},update(){},
  begin(camera){eye=camera.eye[1]},
  draw(model,p){if (p && p[0]===lead.x && p[2]===lead.z) trafficY=p[1]}
});
const scene=createScene({width:1920,height:1080},city);
scene.tune(kits[0]);

// The central stretch of Peak Road has a constant grade. Both cars hold the same speed.
for(const dir of [1,-1]) for(const view of [0,1,2]) {
  const car={...newCar(),road,heading:road.yaw+(dir>0?0:Math.PI),speed:36,showTime:27};
  lead.to=dir>0?road.b:road.a;
  let height;
  for(let frame=0;frame<=24;frame++) {
    car.time=Math.floor(frame*120/144)*step;
    car.s=car.speed*car.time;
    car.along=road.length/2+dir*car.s;
    car.x=road.a.x+road.ux*car.along-road.uz*dir*2.7;
    car.z=road.a.z+road.uz*car.along+road.ux*dir*2.7;
    lead.s=road.length/2+car.s+14;
    trafficPose(lead);
    if (!frame) scene.reset(car);
    trafficY=undefined;
    scene.render(car,false,view,false,frame?1/144:0,{cars:[lead],markers:[]},false,false);
    height??=eye-trafficY;
    if (!(Math.abs(eye-trafficY-height)<1e-6)) throw Error("Vertical jitter in view "+view+" on "+road.name);
  }
}
