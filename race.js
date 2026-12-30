"use strict";

function kaiTak(city) {
  // Each pair gives the next junction and the target entry speed in m/s.
  const route=[
    [106,48],[107,76],[108,80],[109,79],[110,90],[111,90],[112,39],[113,39],
    [114,43],[115,90],[116,78],[117,31],[108,84],[251,57],[252,72],[253,90],
    [254,76],[255,76],[250,49],[122,38],[121,70],[120,78],[119,85],[118,90],
    [65,90],[5,90],[4,84],[3,86],[2,78],[1,84],[0,90]
  ];
  let a=city.nodes[105];
  const legs=route.map(([id,entry])=>{
    const b=city.nodes[id], road=a.roads.find(r=>otherEnd(r,a)===b);
    const dir=road.a===a?1:-1;
    const leg={road,a,b,dir,entry,ux:dir*road.ux,uz:dir*road.uz,yaw:road.yaw+(dir<0?Math.PI:0)};
    a=b;
    return leg;
  });
  const start=roadPoint(legs[0].road,118,"Kai Tak Sprint");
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
  return {legs,start,gates,finish:gates.at(-1)};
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
    leg:0,offTime:0,linkTo:0,grid:offset,line:[1.5,-1.5,0][i],boostDelay:i*2,
    // Look ahead in seconds. Stagger turn-in to leave space for other cars.
    preview:[1.18-i*0.03,[0.76,0.64,0.56][i],1.05,i===1?1.05:1.18]
  }));
  return {player,rivals,traffic,splits:[],cars:traffic.cars.concat(rivals),ticks:-360};
}

// Per driver: entry m/s, preview seconds, and drift distance before lifting.
// -1 skips the handbrake. Zero catches the first slide on exit.
const cornerPolicy={
  6:[[62,1.1,180],[62,0.9,0],[62,1.1,500]],
  7:[[73,0.9,-1],[73,0.9,180],[73,1.1,-1]],
  8:[[82,0.9,0],[70,0.9,0],[82,0.9,0]],
  11:[[42,1.45,180],[42,1.45,180],[42,1.45,180]],
  13:[[72,1.3,0],[72,1.3,180],[72,1.3,500]],
  14:[[88,1.1,0],[88,1.1,500],[82,0.9,-1]],
  18:[[63,0.9,180],[63,0.9,180],[63,0.9,180]],
  19:[[54,1,500],[54,1,180],[54,1,180]],
  20:[[75,1.1,-1],[69,0.9,-1],[75,0.9,-1]],
  21:[[88,0.9,-1],[82,0.9,-1],[82,0.9,-1]],
  28:[[88,0.9,-1],[88,0.9,180],[88,0.9,-1]],
};

function rivalInput(course,bot) {
  const {speed,leg}=bot;
  // Hold the grid lane until the rear row clears a slow starter.
  let line=mix(bot.grid,bot.line,clamp((bot.s-18)/42,0,1));
  // Take different paths past the junction queue, then pass between the runway lanes.
  if (leg===2 && bot.model===1) line=1.5;
  if (leg===3) line=bot.model===1?0:4;
  if (leg>3) line=leg===10?1.5:0;
  const current=course.legs[leg], next=course.legs[leg+1];
  const dx=current.b.x-bot.x, dz=current.b.z-bot.z;
  const gap=dx*current.ux+dz*current.uz;
  // A tight turn can leave the car short of the incoming road's end plane.
  if (next && (gap<=0 || Math.abs(current.bend)>Math.PI/2 && gap<25 && dx*next.ux+dz*next.uz<=-10)) bot.leg++;
  const action=cornerPolicy[leg]?.[bot.model];
  const preview=leg<4?bot.preview[leg]:leg===10?0.68:1.05;
  const look=10+speed*(action?action[1]:preview);
  const out=next && gap<look;
  const target=out?next:current;
  const reach=look-gap;
  const angle=Math.atan2(dx+target.ux*reach+target.uz*line,dz+target.uz*reach-target.ux*line);
  const error=wrapAngle(angle-bot.heading+bot.slip)-0.1*bot.yawRate;
  const turn=clamp(error*16,-1,1);
  const entry=action?action[0]:current.entry;
  // On the return route, steer into the bend before reaching the target speed.
  const brake=leg>=3 && speed**2>entry**2+30*Math.max(0,gap-(leg>=6?34:look));
  const hand=action && action[2]>=0 && out && gap>0 && !brake && turn*current.bend>0.15 && Math.abs(bot.slide)<0.5;
  const boost=bot.time>bot.boostDelay && !brake && !hand && !bot.drift && speed<bot.engine.redline[4]-1 &&
    (bot.boosting || !bot.pressed && (!out || leg===0));
  if (hand) bot.linkTo=action[2];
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
    if (before!==race.player.next && (before===11 || before===19)) race.splits.push(race.ticks);
  }
  for(const bot of race.rivals) {
    if (bot.finish) continue;
    bot.offTime=offCourse(course,bot)?bot.offTime+step:0;
    if (bot.offTime>1.5) {
      recoverSprint(course,bot);
      bot.leg=bot.next;
    }
    const controls=rivalInput(course,bot);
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
