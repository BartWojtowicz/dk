"use strict";

const city=makeCity(), courses=[kaiTak(city),centralRush(city)];
const model=Number(process.argv[2]);
const random=randomSource(117+model);
planBlocks(city);
const nodes=new Set(courses.flatMap(course=>course.legs.map(l=>l.b)));
city.roads=city.roads.filter(r=>nodes.has(r.a) || nodes.has(r.b));

// Start with slower entry and a shorter look ahead as the turn gets tighter.
const initial=[
  1.35,-1.05,.35,0,0,0,0,0,0,0,
  0,0,1.5,0,0,0,0,0,0,0,
  -.65,1,0,0,0,0,0,0,0,0,
  0,0,0,0,1,0,0,0,0,0,
  0,0,0,1,0,0,0,0,0,0,
  0,0,0,0,0,0,0,0,0,1.5,
  0,1,0,0,0,0,0,
  0,.52,.9,0,0,0,0,
  .27,0,0,.8,0,0,0,
  0,0,0,0,0,0,-.8
];

// Compare both perturbations with the same junction queues and starting lane.
function episode(course,weights,seed,engine) {
  const rand=randomSource(seed);
  const bot=startSprint(course,engine,{cars:[]}).rivals[model];
  driverNets[model]=weights;
  let traffic=[],contacts=0,resets=0,drift=0,lastHit=-2;
  for(let tick=1;tick<=30000;tick++) {
    const before=bot.next;
    raceStep(city,course,bot,rivalInput(course,bot,traffic),tick);
    if (bot.finish) break;
    if (bot.next!==before) {
      traffic=[];
      for(const road of course.legs[bot.next].b.roads) if (seed && rand()<.22) {
        const t={road,to:course.legs[bot.next].b,model:0,speed:0,s:road.length-20-rand()*26};
        trafficPose(t);
        traffic.push(t);
      }
    }
    if (bot.time>=bot.ghostUntil) for(const t of traffic) {
      if (Math.abs(bot.x-t.x)<9 && Math.abs(bot.z-t.z)<9) hitTraffic(bot,t,bot.x-t.x,bot.z-t.z);
    }
    if (bot.hitTime>lastHit+1) {
      contacts++;
      lastHit=bot.hitTime;
    }
    if (bot.drift) drift+=step;
    bot.offTime=offCourse(course,bot)?bot.offTime+step:0;
    if (bot.offTime>1.5) {
      recoverSprint(course,bot);
      bot.leg=bot.next;
      bot.offTime=0;
      resets++;
    }
  }
  // Mei favours clean lines, Kai carries slides and Jun prioritises time.
  return -bot.time-7*resets-[3.2,1.8,1.1][model]*contacts+(model===1?.09*drift:0);
}

// Retain the best checkpoint across clear roads and a fixed queue on both courses.
let weights=initial, selected, high=-Infinity;
for(let round=0;round<60;round++) {
  const seed=round%3===2?0:Math.floor(random()*2**32);
  const engine=round%6===0?stock:round%6===1?stage1:stage2;
  const delta=weights.map(()=>random()<.38?(random()-.5)*(.24-.002*round):0);
  const score=w=>courses.reduce((sum,c)=>sum+episode(c,w,seed,engine),0);
  let value=score(weights), winner=weights;
  for(const sign of [-1,1]) {
    const candidate=weights.map((w,i)=>+(w+sign*delta[i]).toFixed(4));
    const reward=score(candidate);
    if (reward>value) {
      winner=candidate;
      value=reward;
    }
  }
  weights=winner;
  if (round%6===5) {
    const validation=courses.reduce((total,c)=>total+episode(c,weights,0,stage2)+episode(c,weights,91,stage2),0);
    if (validation>high) {
      selected=weights;
      high=validation;
    }
  }
}
console.log(JSON.stringify(selected));
