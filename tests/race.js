"use strict";

const city=makeCity();
planBlocks(city);
const course=kaiTak(city);
for(const [engine,limit] of [[stock,54],[stage1,45],[stage2,43]]) {
  const traffic=makeTraffic(city), idle=cityCar(city,engine);
  for(let i=0;i<430;i++) advanceTraffic(traffic,idle);
  const race=startSprint(course,engine,traffic);
  for(let i=0;i<360;i++) advanceSprint(city,course,race,{turn:0,gas:true});
  if (race.player.s || race.rivals.some(bot=>bot.s) || traffic.tick!==430) throw Error("False start");

  // A slow starter must leave enough room for both rows to pass.
  while(race.ticks<60*120 && race.rivals.some(bot=>!bot.finish)) {
    advanceSprint(city,course,race,{turn:0});
  }
  const order=sprintOrder(course,race);
  if (race.player.s || order[0].finish*step>limit || race.rivals.some(bot=>!bot.finish))
    throw Error("Race pace "+engine.id);
}

const traffic=makeTraffic(city);
const race=startSprint(course,stock,traffic);
race.ticks=0;
const lead=race.rivals[0];
Object.assign(race.player,gridCar(course,stock,lead.offset,4.7),{speed:32});
advanceSprint(city,course,race,{turn:0});
if (!race.player.impact || !lead.impact || lead.speed<10) throw Error("Racer collision");

const van=traffic.cars.find(t=>t.road===course.start.road && t.to===t.road.b);
Object.assign(lead,gridCar(course,stock,-van.road.lane,course.start.s-van.s+5),{speed:32});
advanceSprint(city,course,race,{turn:0});
if (!lead.impact || van.speed<15 || traffic.tick!==2) throw Error("Rival missed traffic");

const missed=gridCar(course,stock,-1.7,0);
missed.next=2;
if (!offCourse(course,missed)) throw Error("Missed turn");
recoverSprint(course,missed);
const last=course.gates[1];
if (missed.road!==last.road || missed.along!==last.s || missed.next!==2 || offCourse(course,missed))
  throw Error("Sprint recovery");
