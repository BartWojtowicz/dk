"use strict";

const city=makeCity(), courses=[kaiTak(city),centralRush(city)];
const model=Number(process.argv[2]);
const run=Number(process.argv[3] || 0);
const random=randomSource(2117+model+run*367);
planBlocks(city);
// Limit the nearest-road search to the streets around the current checkpoint.
for(const course of courses) for(const [i,leg] of course.legs.entries()) {
  const nodes=new Set(course.legs.slice(Math.max(0,i-1),i+3).flatMap(l=>[l.a,l.b]));
  leg.nearby=city.roads.filter(r=>nodes.has(r.a) || nodes.has(r.b));
}

function episode(course,weights,seed,engine) {
  const rand=randomSource(seed);
  const bot=startSprint(course,engine,{cars:[]}).rivals[model];
  driverNets[model]=weights;
  let traffic=[],contacts=0,resets=0,drift=0,lastHit=-2,leg=-1;
  for(let tick=1;tick<=30000;tick++) {
    bot.offTime=offCourse(course,bot)?bot.offTime+step:0;
    if (bot.offTime>1.5) {
      recoverSprint(course,bot);
      bot.leg=bot.next;
      resets++;
    }
    if (bot.next!==leg) {
      leg=bot.next;
      const {road,a,b}=course.legs[leg];
      city.roads=course.legs[leg].nearby;
      traffic=[];
      if (seed) for(const to of [a,b]) {
        for(let s=40+rand()*85;s<road.length-20;s+=70+rand()*95) {
          const t={road,to,model:rand()<0.14?6:0,speed:5+rand()*9,s};
          trafficPose(t);
          if (distance(bot,t)>18) traffic.push(t);
        }
      }
    }
    raceStep(city,course,bot,rivalInput(course,bot,traffic),tick);
    if (bot.finish) break;
    for(const t of traffic) {
      if (t.s<t.road.length-15) {
        t.s+=t.speed*step;
        trafficPose(t);
      } else t.speed=0;
      if (bot.time>=bot.ghostUntil && Math.abs(bot.x-t.x)<9 && Math.abs(bot.z-t.z)<9) hitTraffic(bot,t,bot.x-t.x,bot.z-t.z);
    }
    if (bot.hitTime>lastHit+1) {
      contacts++;
      lastHit=bot.hitTime;
    }
    if (bot.drift) drift+=step;
  }
  // Mei protects her line, Kai rewards sustained slides and Jun favours time.
  return -bot.time-5*resets-[1.9,1.35,1.1][model]*contacts+(model===1 ? .035*drift : 0);
}

function validate(weights) {
  let total=0;
  for(const seed of [0,91,367]) {
    total+=episode(courses[0],weights,seed,stage2);
    total+=1.5*episode(courses[1],weights,seed,stage2);
  }
  return total;
}

// Start from the deployed driver. Compare both perturbations in the same traffic.
let weights=driverNets[model], selected=weights, high=validate(weights);
for(let round=0;round<240;round++) {
  const seed=round%4===0?0:Math.floor(random()*2**32);
  const engine=round%12===6?stock:round%12===3?stage1:stage2;
  const delta=weights.map(()=>random()<.18 ? (random()-.5)*(.125-.0004*round) : 0);
  const score=w=>episode(courses[1],w,seed,engine)+1.1*episode(courses[0],w,seed,engine);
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
  if (round%12===11 || round===0) {
    const validation=validate(weights);
    if (validation>high) {
      selected=weights;
      high=validation;
    }
  }
}
console.log(JSON.stringify(selected));
