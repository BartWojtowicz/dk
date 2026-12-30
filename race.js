"use strict";

function kaiTak(city) {
  const route=[
    106,107,108,109,110,111,112,113,
    114,115,116,117,108,251,252,253,
    254,255,250,122,121,120,119,118,
    65,5,4,3,2,1,0
  ];
  return sprintCourse(city,105,route,"Kai Tak Sprint","kaiTakHarbour",[11,19],
    ["Runway exit","Harbour crossing","Lung Wo Road"]);
}

function centralRush(city) {
  const route=[
    71,76,75,79,78,148,12,39,6,
    7,40,13,14,48,15,42,9,8,
    45,46,3,4,5,11,10,43,16,21
  ];
  return sprintCourse(city,70,route,"Central Rush","centralRush",[8,16],
    ["Pedder Street","Wan Chai","Peak Road"]);
}

function sprintCourse(city,from,route,name,id,splits,sectors) {
  let a=city.nodes[from];
  const legs=route.map(id=>{
    const b=city.nodes[id], road=a.roads.find(r=>otherEnd(r,a)===b);
    const dir=road.a===a?1:-1;
    const leg={road,a,b,dir,ux:dir*road.ux,uz:dir*road.uz,yaw:road.yaw+(dir<0?Math.PI:0)};
    a=b;
    return leg;
  });
  const start=roadPoint(legs[0].road,118,name);
  const runout=100;
  const gates=legs.slice(1).map(({road,a,dir},i)=>{
    const last=i===legs.length-2;
    const s=last?road.length-runout:a.trim+30;
    return {...roadPoint(road,dir>0?s:road.length-s,last?"Finish":road.name),dir};
  });
  let remaining=-runout;
  for(let i=legs.length-1;i>=0;i--) {
    const leg=legs[i], next=legs[i+1];
    leg.bend=next?wrapAngle(next.yaw-leg.yaw):0;
    if (next) {
      leg.sharp=Math.abs(leg.bend)>=Math.PI/6;
      leg.exit=next;
      leg.path=junctionPath(leg,next);
    }
    remaining+=leg.road.length;
    leg.remaining=remaining;
  }
  return {id,splits,sectors,legs,start,gates,finish:gates.at(-1)};
}

function junctionPath(leg,next) {
  const {b}=leg, path=[];
  // Cap the cut across the inside kerb at wide junctions.
  const radius=Math.min(b.trim,36);
  function straight(section,d) {
    const x=b.x+d*section.ux,z=b.z+d*section.uz;
    path.push({x,z,y:roadHeight(section.road,x,z),yaw:section.yaw});
  }
  const count=Math.ceil((b.trim+20-radius)/12);
  for(let i=count;i>0;i--) straight(leg,-radius-12*i);
  const steps=Math.round(radius/6);
  for(let i=0;i<=steps;i++) {
    const t=i/steps,u=1-t;
    path.push({x:b.x+radius*(t*t*next.ux-u*u*leg.ux),z:b.z+radius*(t*t*next.uz-u*u*leg.uz),
      y:b.y,yaw:Math.atan2(mix(leg.ux,next.ux,t),mix(leg.uz,next.uz,t))});
  }
  for(let i=1;i<=count;i++) straight(next,radius+12*i);
  return path;
}

// Progress along the angle bisector increases on both roads, even past a hairpin.
function junctionProgress({b,ux,uz,exit},point) {
  return (point.x-b.x)*(ux+exit.ux)+(point.z-b.z)*(uz+exit.uz);
}

function sprintLeg(course,car) {
  return car.next+Number(car.road===course.gates[car.next].road);
}

function sprintRemaining(course,car) {
  if (car.finish) return 0;
  const {a,ux,uz,remaining}=course.legs[sprintLeg(course,car)];
  return remaining-(car.x-a.x)*ux-(car.z-a.z)*uz;
}

function offCourse(course,car) {
  const gate=course.gates[car.next];
  if (car.deck || car.road===gate.road && (car.along-gate.s)*gate.dir>0) return true;
  const junction=course.legs[car.next].b;
  const leg=course.legs[sprintLeg(course,car)];
  if (distance(car,junction)<Math.max(25,junction.trim)) return leg.road!==car.road && Math.abs(car.speed)<3;
  return leg.road!==car.road || Math.cos(car.heading-car.slip-leg.yaw)<-0.25;
}

function recoveryPoint(course,car) {
  if (offCourse(course,car)) return car.next?course.gates[car.next-1]:course.start;
  // Within a junction the nearest street can be an unrelated side road.
  const leg=course.legs[sprintLeg(course,car)];
  if (leg.road!==car.road) {
    return roadPoint(leg.road,leg.dir>0?leg.road.length-leg.b.trim-6:leg.b.trim+6);
  }
}

function recoverSprint(course,car) {
  const point=recoveryPoint(course,car);
  if (point) {
    Object.assign(car,{road:point.road,along:point.s,deck:null});
  }
  car.heading=course.legs[sprintLeg(course,car)].yaw;
  recoverCity(car);
}

function gridCar(course,engine,offset,back) {
  const {road,s}=course.start;
  const {x,z}=roadPoint(road,s-back);
  return {...newCar(engine),road,along:s-back,offset,heading:road.yaw,
    x:x+road.uz*offset,z:z-road.ux*offset,next:0};
}

function startSprint(course,engine,traffic) {
  const player=gridCar(course,engine,-1.7,0);
  const rivals=[1.7,-4.7,4.7].map((offset,i)=>({
    ...gridCar(course,engine,offset,i===0?0:7),rival:true,model:i,braking:false,yaw:course.start.road.yaw,
    leg:0,offTime:0,linkTo:0,grid:offset,boostDelay:i*2
  }));
  return {player,rivals,traffic,splits:[],cars:traffic.cars.concat(rivals),ticks:-360};
}

// Inputs are local to the car and the next two corners. Each row starts with a bias.
const driverNets=[
  [
    1.2595,-1.265,0.329,-0.0219,-0.0968,0.0166,-0.0168,-0.0943,-0.0868,0.0411,
    0.0315,-0.0577,1.5205,-0.0352,-0.1259,-0.0207,0.1295,0.1658,-0.057,-0.0852,
    -0.7931,1.0289,-0.05,0.0957,0.0533,-0.2437,0.0784,-0.2279,0.0244,0.0749,
    0.0198,0.0493,0.0319,-0.1889,1.0688,-0.1132,-0.1237,0.1233,-0.0702,0.1661,
    -0.0045,0.2916,-0.1348,0.9294,-0.0325,-0.0979,0.0767,-0.0504,-0.0691,0.0693,
    0.0055,-0.2198,-0.1836,-0.1562,0.175,0.0459,-0.2099,0.0297,0.0175,1.4403,
    0.121,0.8151,-0.1106,-0.1677,-0.0125,0.1461,-0.1159,
    -0.0301,0.7114,0.958,-0.1016,0.1325,-0.0538,0.0152,
    0.2387,-0.0758,0.3181,0.871,-0.0686,-0.2293,-0.1908,
    -0.1896,-0.0087,-0.1323,-0.2252,0.1013,0.1039,-0.9266
  ],
  [
    1.2152,-1.2174,0.4762,-0.0082,-0.1303,-0.0674,0.0535,-0.064,0.01,-0.5322,
    -0.3764,-0.0469,1.5676,-0.1104,-0.0907,-0.0559,0.3949,-0.1074,-0.1401,-0.3302,
    -0.9017,1.0178,-0.0911,-0.104,-0.4502,-0.0742,-0.1714,0.0362,-0.2612,-0.2686,
    0.0837,0.1928,0.0837,-0.0425,1.2141,-0.2235,-0.2447,-0.4565,-0.2504,0.1479,
    -0.0204,0.1148,-0.0165,0.9454,-0.1363,0.204,0.372,-0.0422,0.1062,-0.0309,
    -0.2701,0.2456,-0.2476,-0.2692,0.2111,-0.2462,0.0422,-0.0057,-0.047,1.4224,
    -0.0323,0.6596,-0.0712,-0.1266,-0.154,0.0816,0.0416,
    -0.3296,0.3168,1.2102,-0.001,-0.3434,-0.3031,0.06,
    0.2372,-0.1224,-0.1048,0.5831,0.1784,-0.2654,-0.0849,
    -0.2379,0.3278,-0.0098,-0.015,0.1775,-0.2523,-0.8967
  ],
  [
    1.3921,-0.9237,0.35,-0.1156,0.0485,-0.0316,0,0.0914,-0.0552,0,
    0,0.1567,1.5174,0.0622,0.113,-0.0727,0.0241,0.1097,-0.1144,-0.0262,
    -0.6544,0.9771,-0.0261,0.0373,-0.115,0,-0.0889,0.1645,-0.2616,0,
    0.1217,0,0.027,0,0.9561,0,0.0631,-0.0767,0.0389,-0.0619,
    -0.0266,-0.2083,0,1.0256,-0.0088,-0.0557,0.0254,-0.1894,-0.0064,0.0616,
    -0.1054,-0.0242,0.0507,-0.1109,0,0,-0.0208,0.0823,-0.1023,1.514,
    0.0568,0.9133,0.0609,0,-0.1799,-0.0173,0,
    -0.0516,0.4206,0.8746,0.0698,-0.0101,0,-0.0304,
    0.2076,-0.0681,-0.0107,0.8718,0,-0.0144,0.057,
    -0.1789,-0.1121,-0.0087,0,-0.0188,-0.0595,-0.8
  ]
];
function trafficSide(bot,leg,traffic) {
  let nearest=105,side=0;
  for(const t of traffic) {
    const dx=t.x-bot.x, dz=t.z-bot.z;
    if (Math.abs(dx)>nearest || Math.abs(dz)>nearest) continue;
    const ahead=dx*leg.ux+dz*leg.uz;
    if (ahead<3 || ahead>=nearest) continue;
    const offset=(t.x-leg.a.x)*leg.uz-(t.z-leg.a.z)*leg.ux;
    if (Math.abs(offset)>leg.road.width) continue;
    nearest=ahead;
    side=Math.sign(offset);
  }
  return side;
}

function drivingPlan(weights,bot,leg,gap,traffic) {
  const turn=Math.abs(leg.bend), trim=(leg.b.trim-25)/45, width=(leg.road.width-8)/3;
  const speed=bot.speed/45-1, slip=bot.slip*Math.sign(leg.bend);
  const ahead=leg.exit?leg.exit.bend*Math.sign(leg.bend):0;
  const approach=clamp(gap/100,0,2)-1;
  let i=0;
  function hidden() {
    return Math.tanh(weights[i++]+turn*weights[i++]+trim*weights[i++]+width*weights[i++]+
      speed*weights[i++]+slip*weights[i++]+ahead*weights[i++]+approach*weights[i++]+bot.nitro*weights[i++]+traffic*weights[i++]);
  }
  const a=hidden(),b=hidden(),c=hidden(),d=hidden(),e=hidden(),f=hidden();
  function output() {
    return weights[i++]+a*weights[i++]+b*weights[i++]+c*weights[i++]+d*weights[i++]+e*weights[i++]+f*weights[i++];
  }
  const entry=clamp(54+46*output(),18,92), preview=clamp(.87+.32*output(),.5,1.5);
  const drift=output(), line=clamp(4*output(),-4,4);
  return {entry,preview,slide:drift<0?-1:drift*320,line};
}

function rivalInput(course,bot,traffic) {
  const {speed,leg}=bot;
  const current=course.legs[leg], next=course.legs[leg+1];
  const dx=current.b.x-bot.x, dz=current.b.z-bot.z;
  const gap=dx*current.ux+dz*current.uz;
  if (bot.planLeg!==leg || bot.time>=bot.planTime) {
    bot.plan=drivingPlan(driverNets[bot.model],bot,current,gap,trafficSide(bot,current,traffic));
    bot.planLeg=leg;
    bot.planTime=bot.time+0.1;
  }
  const {entry,preview,slide}=bot.plan;
  const line=mix(bot.grid,bot.plan.line,clamp((bot.s-18)/55,0,1));
  // A tight turn can leave the car short of the incoming road's end plane.
  if (next && (gap<=0 || Math.abs(current.bend)>Math.PI/2 && gap<25 && dx*next.ux+dz*next.uz<=-10)) bot.leg++;
  const look=10+speed*preview;
  const out=next && gap<look;
  const target=out?next:current;
  const reach=look-gap;
  const angle=Math.atan2(dx+target.ux*reach+target.uz*line,dz+target.uz*reach-target.ux*line);
  const error=wrapAngle(angle-bot.heading+bot.slip)-0.1*bot.yawRate;
  const turn=clamp(error*16,-1,1);
  const brake=speed**2>entry**2+30*Math.max(0,gap-30);
  const hand=slide>=0 && out && gap>0 && !brake && turn*current.bend>0.15 && Math.abs(bot.slide)<0.5;
  const boost=bot.time>bot.boostDelay && !brake && !hand && !bot.drift && speed<bot.engine.redline[4]-1 &&
    (bot.boosting || !bot.pressed && (!out || leg===0));
  if (hand) bot.linkTo=slide;
  const catchSlide=bot.drift && bot.drift>=bot.linkTo && !out && turn*bot.slip<0;
  return {turn,gas:!brake && !catchSlide,brake,hand,boost};
}

function raceStep(city,course,driver,input,ticks) {
  const before=driver.along, road=driver.road;
  drive(city,driver,input);
  const gate=course.gates[driver.next];
  if (road!==gate.road || (before-gate.s)*gate.dir>=0 || driver.road!==road || driver.deck || (driver.along-gate.s)*gate.dir<0) return;
  if (++driver.next===course.gates.length) driver.finish=ticks;
}

function advanceSprint(city,course,race,input) {
  if (++race.ticks<=0) return;
  if (race.player.finish) {
    // Keep the field moving after the standings have been captured.
    drive(city,race.player,input);
  } else {
    const before=race.player.next;
    raceStep(city,course,race.player,input,race.ticks);
    if (before!==race.player.next && course.splits.includes(before)) race.splits.push(race.ticks);
  }
  for(const bot of race.rivals) {
    if (bot.finish) continue;
    bot.offTime=offCourse(course,bot)?bot.offTime+step:0;
    if (bot.offTime>1.5) {
      recoverSprint(course,bot);
      bot.leg=bot.next;
    }
    const controls=rivalInput(course,bot,race.traffic.cars);
    raceStep(city,course,bot,controls,race.ticks);
    bot.braking=controls.brake;
    bot.yaw=bot.heading;
    if (bot.finish) race.cars.splice(race.cars.indexOf(bot),1);
  }
  advanceTraffic(race.traffic,race.player,race.rivals);
  for(const [i,bot] of race.rivals.entries()) {
    if (bot.finish || bot.time<bot.ghostUntil) continue;
    const player=race.player;
    if (player.time>=player.ghostUntil) hitTraffic(player,bot,player.x-bot.x,player.z-bot.z);
    for(let j=0;j<i;j++) {
      const other=race.rivals[j];
      if (!other.finish && other.time>=other.ghostUntil) hitTraffic(bot,other,bot.x-other.x,bot.z-other.z);
    }
  }
}

function sprintOrder(course,{player,rivals}) {
  return [player,...rivals].sort((a,b)=>{
    if (a.next!==b.next) return b.next-a.next;
    if (a.finish) return a.finish-b.finish;
    return sprintRemaining(course,a)-sprintRemaining(course,b);
  });
}

function raceTime(ticks) {
  const ms=Math.round(ticks*step*1000);
  return Math.floor(ms/60000)+":"+String(Math.floor(ms/1000)%60).padStart(2,"0")+"."+String(ms%1000).padStart(3,"0");
}
