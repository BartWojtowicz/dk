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
    1.2633,-1.2629,0.3538,0.0005,-0.0634,0.0134,-0.0168,-0.1179,-0.131,0.0647,
    0.0416,-0.0836,1.527,-0.0511,-0.1259,-0.0207,0.1508,0.1767,-0.057,-0.0956,
    -0.7751,1.0392,-0.05,0.0545,0.0095,-0.2432,0.0694,-0.2748,0.0372,0.0519,
    -0.0005,0.0314,0.0129,-0.1861,1.072,-0.1366,-0.1147,0.1149,-0.0903,0.1885,
    -0.0045,0.2916,-0.1136,0.917,-0.0325,-0.0694,0.0638,-0.0739,-0.071,0.0693,
    0.0056,-0.1897,-0.1861,-0.1761,0.1782,0.0622,-0.2099,0.0215,0.0028,1.4272,
    0.7229,0.3758,-0.0381,0.829,0.0634,0.0112,-0.7567,0.9312,-0.8819,0.0399,
    0.4689,0.6742,0.125,0.6187,0.2177,-0.3667,-0.9344,-0.8343,0.3033,0.6207,
    0.9093,-0.8886,-0.2836,0.9929,-0.266,-0.5442,0.0962,0.4201,0.9771,-0.7414,
    0.5309,0.2288,0.0565,0.1786,0.1347,0.2805,-0.8383,0.237,-0.9077,-0.8917,
    0.121,0.8151,-0.1106,-0.1961,-0.009,0.1461,-0.1159,-0.0497,0.0104,0.0239,0.0189,
    -0.0278,0.6765,0.9485,-0.0899,0.0833,-0.0538,0.0152,0,-0.0026,-0.0108,0,
    0.2544,-0.0718,0.3107,0.8865,-0.0779,-0.2203,-0.164,0.0176,0.0117,0.0126,0.018,
    -0.166,-0.0087,-0.1323,-0.2365,0.0955,0.1313,-0.9244,-0.0207,0.0472,0,-0.0214
  ],
  [
    1.6893,-1.439,0.3862,-0.0663,-0.2083,-0.0805,-0.1051,-0.2892,-0.3516,0.1633,
    0.0663,0.0504,1.3652,0.4016,-0.06,-0.0651,-0.1884,0.2015,0.1353,-0.1952,
    -0.3174,0.9121,0.0808,-0.2477,0.0478,-0.0471,-0.4389,0.4875,0.3229,-0.0406,
    0.3445,-0.4357,0.0901,-0.1015,0.5744,0.0279,-0.5089,-0.1974,0.1707,0.1414,
    -0.078,-0.2452,0.2873,0.5195,-0.1092,-0.0223,-0.1711,-0.1439,0.1481,-0.0023,
    -0.1742,0.0511,0.2897,-0.3083,-0.0543,0.4623,0.4084,0.1898,-0.1959,1.9294,
    -0.3874,-0.8008,1.0688,-0.1362,0.343,-0.3677,0.1041,1.23,-0.3176,-0.2775,
    0.5719,0.9333,-0.096,0.1474,0.3506,-0.4595,0.6947,0.4956,-0.5036,0.7786,
    0.1138,-0.0769,0.0219,-1.4605,1.1213,0.0367,0.0557,0.2782,-0.7176,-0.1476,
    -0.5158,-0.3923,0.3419,0.0436,0.3795,-0.185,-0.4559,0.7508,0.4478,-0.1198,
    0.2385,1.131,0.1278,-0.056,-0.1647,0.1045,-0.1212,0.0685,-0.1812,-0.1282,-0.2937,
    0.0188,0.0389,1.0486,0.1497,-0.0672,-0.4068,0.177,0.1907,0.1306,-0.092,-0.2552,
    -0.1613,-0.0392,0.0947,0.7887,-0.4539,-0.2076,-0.3741,-0.3384,0.0835,0.1505,-0.4649,
    -0.5446,-0.0371,0.1936,-0.3679,-0.1573,-0.5045,-0.9838,0.1445,0.0654,0.0093,0.1846
  ],
  [
    1.414,-0.7859,0.5869,-0.364,-0.1879,0.0799,0.4431,-0.0259,-0.2601,-0.0328,
    0.1986,0.2704,1.7864,0.1636,-0.2923,0.007,-0.1567,0.1563,-0.0867,0.0839,
    -0.566,1.005,0.5522,0.1979,0.1274,0.0491,-0.1245,0.3452,-0.5472,0.3263,
    0.4675,-0.3673,-0.2001,0.1149,1.0427,-0.4849,-0.2383,0.2054,-0.2487,-0.1903,
    -0.2767,-0.3079,0.3748,1.3495,-0.2359,0.1018,-0.116,-0.6706,0.4649,-0.4439,
    -0.1707,-0.245,0.1082,-0.2409,-0.064,0.5648,-0.1762,-0.2227,-0.0993,1.2957,
    -0.3008,0.0782,0.152,0.3698,-0.8586,-1.4921,0.9014,0.8401,0.6139,0.4006,
    -0.5253,-0.1789,-0.4287,-0.4259,1.1289,-0.6053,-0.953,0.8943,-0.1828,0.1505,
    0.0574,-0.4137,-0.317,-0.3483,-0.6426,0.8166,-0.4709,-0.0025,-0.9774,-1.0294,
    0.9371,-0.1868,0.3343,-0.9949,-0.8953,-1.2893,0.8028,0.8166,0.4397,0.6643,
    0.0672,0.7389,0.2747,-0.1173,-0.1436,0.224,0.1874,-0.1518,0.1283,-0.0273,0.0225,
    0.0406,-0.1281,0.6559,0.1505,0.0364,0.0993,-0.1208,-0.1086,0.1307,-0.1776,0.2752,
    -0.2324,0.0567,0.1163,0.8301,-0.5854,0.0958,-0.175,-0.1591,-0.0234,-0.3641,-0.2835,
    -0.3599,-0.1039,0.1136,0.1402,0.1723,0.1634,-0.6362,0.1224,-0.0274,0.1751,0.2022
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
  const features=Array.from({length:10},hidden);
  function output() {
    let value=weights[i++];
    for(const feature of features) value+=feature*weights[i++];
    return value;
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
