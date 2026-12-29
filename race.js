"use strict";

function kaiTak(city) {
  const roads=[105,106,107,108,109,110,111].map(id=>
    city.roads.find(r=>r.a.id===id && r.b.id===id+1));
  const start=roadPoint(roads[0],118,"Kai Tak Sprint");
  const gates=roads.slice(1,5).map((road,i)=>({
    ...roadPoint(road,road.a.trim+30,"Gate "+(i+1)),approach:roads[i],
    bend:road.yaw-roads[i].yaw
  }));
  gates.push(roadPoint(roads[6],roads[6].length-90,"Finish"));
  return {roads,start,gates};
}

function offCourse(course,car) {
  const gate=course.gates[car.next];
  if (car.deck || car.road===gate.road && car.along>gate.s) return true;
  if (gate.approach && distance(car,gate.road.a)<20) return false;
  const leg=course.roads.indexOf(car.road);
  return leg<car.next || gate.approach && leg>car.next+1 ||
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
    leg:0,grid:offset,line:[1.6,-1.9,1.3][i],pace:[1,0.93,0.86][i]
  }));
  return {player,rivals,traffic,cars:traffic.cars.concat(rivals),ticks:-360};
}

function rivalInput(course,bot) {
  const {speed,pace}=bot;
  // Hold the grid lane until the rear row clears a slow starter.
  const line=mix(bot.grid,bot.line,clamp((bot.s-18)/42,0,1));
  const road=course.roads[bot.leg], next=course.roads[bot.leg+1];
  const gap=(road.b.x-bot.x)*road.ux+(road.b.z-bot.z)*road.uz;
  if (next && gap<=0) bot.leg++;
  const look=10+speed*0.52;
  const out=next && gap<look;
  const target=out?next:road;
  const aim=roadPoint(target,out?look-gap:road.length-gap+look);
  const angle=Math.atan2(aim.x+target.uz*line-bot.x,aim.z-target.ux*line-bot.z);
  const error=wrapAngle(angle-bot.heading+bot.slip)-0.09*bot.yawRate;
  const turn=clamp(error*5,-1,1);
  // Use the bend angle to set entry speed, then brake at 12 m/s².
  const bend=next?Math.abs(next.yaw-road.yaw):0;
  const corner=bend?pace*Math.sqrt(500/bend):Infinity;
  const brake=speed*speed>corner*corner+24*Math.max(0,gap-look);
  return {turn,gas:!brake,brake,boost:bot.next===4 && speed>24};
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
    const controls=rivalInput(course,bot);
    raceStep(city,course,bot,controls,race.ticks);
    bot.braking=controls.brake;
    bot.yaw=bot.heading;
    if (bot.finish) race.cars.splice(race.cars.indexOf(bot),1);
  }
  advanceTraffic(race.traffic,race.player,race.rivals);
  for(const [i,bot] of race.rivals.entries()) {
    if (bot.finish) continue;
    const player=race.player;
    if (player.time>=player.ghostUntil) hitTraffic(player,bot,player.x-bot.x,player.z-bot.z);
    for(let j=0;j<i;j++) {
      const other=race.rivals[j];
      if (!other.finish) hitTraffic(bot,other,bot.x-other.x,bot.z-other.z);
    }
  }
}

function sprintOrder(course,{player,rivals}) {
  return [player,...rivals].sort((a,b)=>{
    if (a.next!==b.next) return b.next-a.next;
    if (a.finish) return a.finish-b.finish;
    const gate=course.gates[a.next];
    return distance(a,gate)-distance(b,gate);
  });
}

function raceTime(ticks) {
  const ms=Math.round(ticks*step*1000);
  return Math.floor(ms/60000)+":"+String(Math.floor(ms/1000)%60).padStart(2,"0")+"."+String(ms%1000).padStart(3,"0");
}
