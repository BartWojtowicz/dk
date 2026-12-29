"use strict";

function kaiTak(city) {
  const roads=[105,106,107,108,109,110,111,112,113,114,115,116].map(id=>
    city.roads.find(r=>r.a.id===id && r.b.id===id+1));
  const start=roadPoint(roads[0],118,"Kai Tak Sprint");
  const gates=roads.slice(1,-1).map(road=>roadPoint(road,road.a.trim+30));
  const finish=roadPoint(roads.at(-1),roads.at(-1).length-110,"Finish");
  gates.push(finish);
  let remaining=finish.s;
  // Target speeds in m/s at the end of each road.
  const speeds=[48,76,80,79,90,90,39,39,43,90,78,90];
  const legs=[];
  for(let i=roads.length-1;i>=0;i--) {
    const road=roads[i], next=roads[i+1];
    const bend=next?wrapAngle(next.yaw-road.yaw):0;
    legs[i]={road,bend,entry:speeds[i],remaining};
    if (i) remaining+=roads[i-1].length;
  }
  return {roads,start,gates,legs,finish};
}

function sprintLeg(course,car) {
  return car.next+Number(car.road===course.gates[car.next].road);
}

function sprintRemaining(course,car) {
  if (car.finish) return 0;
  const {road,remaining}=course.legs[sprintLeg(course,car)];
  return remaining-(car.x-road.a.x)*road.ux-(car.z-road.a.z)*road.uz;
}

function offCourse(course,car) {
  const gate=course.gates[car.next];
  if (car.deck || car.road===gate.road && car.along>gate.s) return true;
  if (distance(car,gate.road.a)<25) return false;
  const leg=course.roads.indexOf(car.road);
  return leg<car.next || leg>car.next+1 ||
    Math.cos(car.heading-car.slip-car.road.yaw)<-0.25;
}

function recoverSprint(course,car) {
  if (offCourse(course,car)) {
    const point=car.next?course.gates[car.next-1]:course.start;
    Object.assign(car,{road:point.road,along:point.s,deck:null});
  }
  car.heading=car.road.yaw;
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
    leg:0,offTime:0,grid:offset,line:[1.5,-1.5,0][i],boostDelay:i*2,cornerBias:[0,4,-2][i],
    preview:[1.18-i*0.03,0.76,1.05,i===1?1.05:1.18]
  }));
  return {player,rivals,traffic,cars:traffic.cars.concat(rivals),ticks:-360};
}

function rivalInput(course,bot) {
  const {speed,leg}=bot;
  // Hold the grid lane until the rear row clears a slow starter.
  let line=mix(bot.grid,bot.line,clamp((bot.s-18)/42,0,1));
  // Take different paths past the junction queue, then pass between the runway lanes.
  if (leg===3) line=bot.model===1?0:4;
  if (leg>3) line=0;
  const road=course.roads[leg], next=course.roads[leg+1];
  const gap=(road.b.x-bot.x)*road.ux+(road.b.z-bot.z)*road.uz;
  if (next && gap<=0) bot.leg++;
  const look=10+speed*(leg<4?bot.preview[leg]:1.05);
  const out=next && gap<look;
  const target=out?next:road;
  const aim=roadPoint(target,out?look-gap:road.length-gap+look);
  const angle=Math.atan2(aim.x+target.uz*line-bot.x,aim.z-target.ux*line-bot.z);
  const error=wrapAngle(angle-bot.heading+bot.slip)-0.1*bot.yawRate;
  const turn=clamp(error*16,-1,1);
  const entry=course.legs[leg].entry+(leg>=6 && leg<=8?bot.cornerBias:0);
  const brake=leg>=3 && speed**2>entry**2+30*Math.max(0,gap-look);
  return {turn,gas:!brake,brake,boost:bot.time>bot.boostDelay};
}

function raceStep(city,course,driver,input,ticks) {
  const before=driver.along, road=driver.road;
  drive(city,driver,input);
  const gate=course.gates[driver.next];
  if (road!==gate.road || before>=gate.s || driver.road!==road || driver.deck || driver.along<gate.s) return;
  if (++driver.next===course.gates.length) driver.finish=ticks;
}

function advanceSprint(city,course,race,input) {
  if (++race.ticks<=0) return;
  raceStep(city,course,race.player,input,race.ticks);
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
