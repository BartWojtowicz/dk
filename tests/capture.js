"use strict";

// Run from the garage in a disposable browser profile. See docs/visual-checks.md.
const surveyLinks=[
  214,-208,-93,47,-95,72,77,70,71,189,203,-206,
  216,224,-227,127,124,-353,366,-384,375,0,6,8,
  9,122,-140,143,237,238,246,252,-261,264,16,114,
  119,-120,152,269,-277,96,164,-358,281,283,285,287,
  -336,293,300,304,306,-309,338,349,316,395,401,409,
  410,-416,97,387,165,228,242,-356,3,19,105,205
];
const cabinShots=[
  [70,0.32,12,1],[300,0.255,18,1],[300,0.30,18,1],
  [6,0.28,22,2],[19,0.30,18,2],[164,0.37,60,2],[252,0.35,15,2],
  [283,0.35,49,2],[338,0.30,15,2],[395,0.53,12,2]
];

function captureView(link,fraction=({96:0.03,164:0.37,"-358":0.94})[link] ?? 0.28,
                     speed=14,view=0,hud=false,showTime=27) {
  cancelAnimationFrame(frameId);
  sound.update=sound.boom=()=>{};
  const road=city.roads[Math.abs(link)], dir=link<0?-1:1;
  const s=road.length*(dir>0?fraction:1-fraction);
  state="running";
  closeView=view;
  cleanView=!hud;
  document.body.classList.add("driving");
  document.body.classList.toggle("clean",cleanView);
  el("menu").hidden=true;
  el("hud").hidden=cleanView;
  car={...newCar(engine),x:road.a.x+road.ux*s-dir*2.7*road.uz,
    z:road.a.z+road.uz*s+dir*2.7*road.ux,heading:road.yaw+(dir<0?Math.PI:0),
    speed,time:15,showTime};
  locate(city,car);
  flow=makeTraffic(city);
  scene.reset(car);
  instruments(false);
  draw(1);
  return {link,fraction,x:car.x,z:car.z,speed,view,hud,time:car.time,showTime,
    traffic:flow.cars.length,width:canvas.width,height:canvas.height,browser:navigator.userAgent};
}

function captureTraffic(metres) {
  captureView(164,0.37,24,3,true);
  const road=car.road, s=car.along+metres;
  flow.cars=[
    {road,to:road.b,s,model:0,braking:true},
    {road,to:road.a,s:road.length-s,model:2,braking:false}
  ];
  flow.cars.forEach(trafficPose);
  draw(0);
}
