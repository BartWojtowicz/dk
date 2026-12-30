"use strict";

const city=makeCity();
planBlocks(city);
const course=kaiTak(city);
for(const [engine,offset,limit] of [[stock,430,260],[stage1,430,210],[stage2,430,180],[stage2,800,180]]) {
  const traffic=makeTraffic(city), idle=cityCar(city,engine);
  for(let i=0;i<offset;i++) advanceTraffic(traffic,idle);
  const race=startSprint(course,engine,traffic);
  for(let i=0;i<360;i++) advanceSprint(city,course,race,{turn:0,gas:true});
  if (race.player.s || race.rivals.some(bot=>bot.s) || traffic.tick!==offset) throw Error("False start");

  // A slow starter must leave enough room for both rows to pass.
  while(race.ticks<300*120 && race.rivals.some(bot=>!bot.finish)) {
    advanceSprint(city,course,race,{turn:0});
    if (engine===stage2 && offset===430 && race.ticks===27*120 && race.rivals[0].next<6)
      throw Error("Slow runway approach");
  }
  const order=sprintOrder(course,race);
  if (engine===stage2 && order[0].finish*step<150) throw Error("Sprint too short");
  if (race.player.s || order[0].finish*step>=limit || race.rivals.some(bot=>!bot.finish))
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
missed.next=course.gates.length-1;
if (!offCourse(course,missed)) throw Error("Missed turn");
recoverSprint(course,missed);
const last=course.gates.at(-2);
if (missed.road!==last.road || missed.along!==last.s || Math.cos(missed.heading-last.road.yaw)>=0 ||
    missed.next!==course.gates.length-1 || offCourse(course,missed))
  throw Error("Sprint recovery");
