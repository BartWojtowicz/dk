"use strict";

const practice={id:"practice",name:"Drift practice",start:214,from:49,offset:-7.4,finish:210,to:60};
const downhill={id:"ridge",name:"Cable Ridge descent",start:349,from:112,offset:0,finish:337,to:32};
const climb={id:"climb",name:"Ngong Ping Climb",start:337,from:26,offset:0,finish:395,to:70};
const medalNames=["","Bronze","Silver","Gold"];
const climbMedals=[
  {name:medalNames[1],metres:500,seconds:{stock:90,stage1:85,stage2:82}},
  {name:medalNames[2],metres:1000,seconds:{stock:72,stage1:65,stage2:62}},
  {name:medalNames[3],metres:1500,seconds:{stock:60,stage1:53,stage2:50}}
];
let challenge;

function climbRank(tune,score,metres) {
  return climbMedals.filter(m=>metres>=m.metres && score<=m.seconds[tune]/step).length;
}

function climbTarget(tune,rank) {
  const next=climbMedals[rank];
  return next?next.name+" · "+raceTime(next.seconds[tune]/step)+" · "+next.metres+" m drift":"";
}

function beginChallenge(event) {
  cancelAnimationFrame(frameId);
  saveLog();
  const road=city.roads[event.start], {x,z}=roadPoint(road,event.from);
  car={...newCar(engine),road,along:event.from,offset:event.offset,
    x:x+road.uz*event.offset,z:z-road.ux*event.offset,
    heading:road.yaw+(event===downhill?Math.PI:0),showTime:car.showTime};
  flow=makeTraffic(city);
  if (event===practice) flow.turn={...road,bend:-1};
  const key="dustline."+event.id+"."+engine.id;
  challenge={event,key,best:Number(localStorage.getItem(key)),ticks:0};
  if (event===climb) {
    challenge.bestRank=Number(localStorage.getItem(key+".medal"));
    const roads=[...city.roads.filter(r=>r.trail),...city.roads.filter(r=>r.procession),city.roads[climb.finish]];
    Object.assign(challenge,{roads,leg:0,furthest:climb.from,slide:0,previous:0,metres:0});
  }
  navigate(roadPoint(city.roads[event.finish],event.to,event.name));
  el("open-map").hidden=true;
  el("quit-challenge").hidden=false;
  delete el("trial").dataset.medal;
  el("trial").hidden=false;
  topSpeed=accumulator=0;
  scene.reset(car);
  resume();
  instruments(false);
}

function climbStep(c) {
  // Credit each stretch only once, even after a spin or a return downhill.
  if (car.road===c.roads[c.leg+1]) {
    c.leg++;
    c.furthest=0;
  }
  const onRoute=car.road===c.roads[c.leg];
  const finish=onRoute && car.road===gate.road && car.along>=gate.s;
  if (onRoute && car.along>c.furthest) {
    const advance=(finish?gate.s:car.along)-c.furthest;
    if (car.drift>c.previous) c.slide+=Math.min(advance,car.drift-c.previous);
    c.furthest=car.along;
  }
  if ((!car.drift && !car.slideMetres) || finish) {
    if (c.slide>=15 && (car.slideMetres || car.driftResult.reason!=="Contact")) c.metres+=c.slide;
    c.slide=0;
  }
  c.previous=car.drift;
  return finish;
}

const climbBonus=metres=>Math.round(metres/100/step);

function challengeStep() {
  const c=challenge;
  if (car.road===gate.road) flow.turn=null;
  if (car.speed || c.ticks) c.ticks++;
  if (c.event===practice) {
    if (car.hitTime>=0) c.result="Contact";
    else if (car.road!==gate.road && car.road!==city.roads[practice.start] &&
      distance(car,city.roads[practice.start].b)>40) c.result="Missed turn";
  }
  if (c.event===climb) {
    if (!climbStep(c)) return;
  } else if (c.result || car.road!==gate.road || car.along>gate.s) return;
  const drift=c.event===practice;
  const score=drift?Math.floor(car.longest):c.event===climb?c.ticks-climbBonus(c.metres):c.ticks;
  if (drift && score<15) {
    c.result="Try a longer slide";
    return;
  }
  c.record=!c.best || (drift?score>c.best:score<c.best);
  if (c.record) {
    c.best=score;
    localStorage.setItem(c.key,score);
  }
  if (c.event===climb) {
    c.rank=climbRank(car.engine.id,score,c.metres);
    if (c.rank>c.bestRank) localStorage.setItem(c.key+".medal",c.rank);
    c.result=(medalNames[c.rank] || "Finish")+" · "+raceTime(score);
    return;
  }
  c.result=(c.record?"New best · ":"Finish · ")+(drift?score+" m":raceTime(score));
}

const retryHint=()=>padInput?"X retry · Menu":"R retry · Esc menu";

function climbDisplay({ticks,best,result,record,metres,slide,rank,bestRank}) {
  const clock=raceTime(ticks);
  const bonus=(climbBonus(metres)*step).toFixed(result?3:2)+" s";
  const distance=Math.floor(metres)+" m drift";
  const bestTime=record?"New best":best?"Best "+raceTime(best):"";
  const tune=car.engine.id;
  if (result) {
    el("trial").dataset.medal=medalNames[rank];
    display("trial-cue",result);
    display("trial-best",clock+" − "+bonus+" · "+distance);
    const next=climbMedals[rank];
    const gaps=[];
    if (next) {
      const over=ticks-climbBonus(metres)-next.seconds[tune]/step;
      if (over>0) gaps.push("Cut "+(over*step).toFixed(3)+" s");
      if (metres<next.metres) gaps.push("Drift "+Math.ceil(next.metres-metres)+" m more");
    }
    display("climb-target",next?next.name+" · "+gaps.join(" · "):"");
    display("climb-info",bestTime+" · "+retryHint());
  } else {
    display("trial-cue",ticks?clock+" · "+distance:climb.name);
    const earned=metres?"−"+bonus:"15 m minimum";
    display("trial-best",slide>=1?earned+" · "+Math.floor(slide)+" m pending":metres?earned:"15 m minimum · −1 s per 100 m");
    display("climb-target",ticks?"":climbTarget(tune,bestRank));
    display("climb-info",ticks?"":bestTime+(bestRank?" · "+medalNames[bestRank]:""));
  }
}

function challengeDisplay() {
  const {event,ticks,best,result}=challenge;
  el("trial").classList.toggle("summit",event===climb && !!result);
  if (event===climb) return climbDisplay(challenge);
  display("climb-target","");
  display("climb-info","");
  const drift=event===practice;
  const gap=car.road.length-car.along;
  const cue=car.road!==city.roads[event.start]?"Hold the exit":
    gap<36?"Left · Tap "+(padInput?"A":"Space"):car.speed>29?"Brake · Target 100 km/h":"Approach · 100 km/h";
  display("trial-cue",result || (drift?cue:raceTime(ticks)));
  display("trial-best",(best && !challenge.record?"Best "+(drift?best+" m":raceTime(best))+" · ":"")+retryHint());
}

function clearChallenge() {
  if (challenge) flow.turn=null;
  challenge=null;
  el("trial").hidden=el("quit-challenge").hidden=true;
  el("open-map").hidden=false;
}

function leaveChallenge() {
  clearChallenge();
  navigate(null);
  resume();
}
