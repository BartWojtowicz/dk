"use strict";

const city=makeCity(), course=kaiTak(city);
const random=randomSource(Number(process.argv[2]));
planBlocks(city);
// Limit the nearest-road search to the course and its intersecting streets.
const nodes=new Set(course.legs.map(l=>l.b));
city.roads=city.roads.filter(r=>nodes.has(r.a) || nodes.has(r.b));
const choices=new Map();
// Each action sets entry speed, steering preview in seconds and metres to link before catching the slide.
for(const [leg,speed,look] of [
  [6,56,1],[7,67,1],[8,76,1],[11,36,1.35],[13,66,1.2],[14,82,1],
  [18,57,1],[19,48,1.1],[20,75,1],[21,82,1],[28,82,1]
]) {
  const options=[];
  for(const entry of [speed-6,speed,speed+6]) for(const preview of [look-.1,look+.1]) {
    for(const link of [-1,0,180,500]) options.push({action:[entry,+preview.toFixed(2),link],value:0,count:0});
  }
  choices.set(leg,options);
}

function best(options) {
  return options.reduce((a,b)=>a.value>b.value?a:b);
}

// Vary the queue on the approach and the cross streets between runs.
function queue(node) {
  const cars=[];
  for(const road of node.roads) if (random()<.25) {
    const t={road,to:node,model:0,speed:0,s:road.length-20-random()*26};
    trafficPose(t);
    cars.push(t);
  }
  return cars;
}

for(let episode=0;episode<360;episode++) {
  const bot=startSprint(course,stage2,{cars:[]}).rivals[episode%3];
  const picks=new Map();
  for(const [leg,options] of choices) {
    const pool=options.filter(o=>o.count<3);
    const explore=pool.length?pool:options;
    const pick=pool.length || random()<.45 ? explore[Math.floor(random()*explore.length)] : best(options);
    picks.set(leg,pick);
    cornerPolicy[leg][bot.model]=pick.action;
  }
  const rewards=[];
  let start=0, traffic=[];
  for(let tick=1;tick<=30000 && !bot.finish;tick++) {
    const before=bot.next;
    raceStep(city,course,bot,rivalInput(course,bot),tick);
    if (bot.next>before) {
      rewards.push(start-bot.time);
      start=bot.time;
      traffic=queue(course.legs[bot.next].b);
    } else {
      if (bot.time>=bot.ghostUntil) for(const t of traffic) {
        if (Math.abs(bot.x-t.x)<9 && Math.abs(bot.z-t.z)<9) hitTraffic(bot,t,bot.x-t.x,bot.z-t.z);
      }
      bot.offTime=offCourse(course,bot)?bot.offTime+step:0;
      if (bot.offTime>1.5) {
        recoverSprint(course,bot);
        bot.leg=bot.next;
        bot.offTime=0;
      }
    }
  }
  // Include the next checkpoint so a poor exit costs time.
  for(const [leg,pick] of picks) {
    const reward=rewards.length>leg+1?rewards[leg]+rewards[leg+1]:-250;
    pick.value+=(reward-pick.value)/++pick.count;
  }
}
for(const [leg,options] of choices) console.log(leg,JSON.stringify(best(options).action));
