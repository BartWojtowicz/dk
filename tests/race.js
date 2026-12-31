"use strict";

const city=makeCity();
planBlocks(city);
const course=kaiTak(city);
for(const [engine,offset,limit] of [[stock,430,260],[stage1,430,210],[stage2,430,152],[stage2,800,165]]) {
  const traffic=makeTraffic(city), idle=cityCar(city,engine);
  for(let i=0;i<offset;i++) advanceTraffic(traffic,idle);
  const race=startSprint(course,engine,traffic);
  for(let i=0;i<360;i++) advanceSprint(city,course,race,{turn:0,gas:true});
  if (race.player.s || race.rivals.some(bot=>bot.s) || traffic.tick!==offset) throw Error("False start");

  const boosted=new Set();
  // A slow starter must leave enough room for both rows to pass.
  while(race.ticks<300*120 && race.rivals.some(bot=>!bot.finish)) {
    advanceSprint(city,course,race,{turn:0});
    for(const bot of race.rivals) if (bot.boosting && bot.next>11) boosted.add(bot);
    if (engine===stage2 && offset===430 && race.ticks===27*120 && race.rivals[0].next<6)
      throw Error("Slow runway approach");
  }
  const order=sprintOrder(course,race);
  if (engine===stage2) {
    if (order[0].finish*step<145) throw Error("Sprint too short");
    if (boosted.size!==3 || race.rivals.some(bot=>bot.longest<100)) throw Error("Rivals failed to drift and reuse boost");
  }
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

const junction=course.legs[1].b;
const side=junction.roads.find(road=>!course.legs.some(leg=>leg.road===road));
const stopped={...gridCar(course,stock,0,0),road:side,next:1,x:junction.x,z:junction.z};
if (!offCourse(course,stopped)) throw Error("No checkpoint warning");
stopped.speed=30;
if (offCourse(course,stopped)) throw Error("False warning in junction");

// Cross both timing gates in race direction, including the reversed harbour exit.
const timed=startSprint(course,stage2,makeTraffic(city));
timed.ticks=120;
for(const next of [11,19]) {
  const gate=course.gates[next], road=gate.road;
  const along=gate.s-0.1*gate.dir;
  const {x,z}=roadPoint(road,along);
  Object.assign(timed.player,{road,x,z,next,along,heading:course.legs[next+1].yaw,speed:30});
  advanceSprint(city,course,timed,{turn:0});
}
if (timed.splits.join()!=="121,122") throw Error("Sprint split times");

const central=centralRush(city);
const rush=startSprint(central,stage2,makeTraffic(city));
while (rush.ticks<180/step && rush.rivals.some(bot=>!bot.finish)) {
  advanceSprint(city,central,rush,{turn:0});
}
if (sprintOrder(central,rush)[0].finish*step>=113 ||
    rush.rivals.some(bot=>!bot.finish || bot.finish*step>=145 || bot.next!==central.gates.length || bot.longest<15))
  throw Error("Central Rush rivals");

// These Kowloon streets do not appear in the training routes.
const unseen=sprintCourse(city,23,[24,51,50,29,55,56,36,150,58,57,31,53,26,27],"Kowloon","test",[],[]);
for(const bot of startSprint(unseen,stage2,{cars:[]}).rivals) {
  for(let tick=1;tick<=90/step && !bot.finish;tick++)
    raceStep(city,unseen,bot,rivalInput(unseen,bot,[]),tick);
  if (!bot.finish) throw Error("Missed gate on unseen route");
}
