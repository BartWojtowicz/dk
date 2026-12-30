"use strict";

const practice={id:"practice",name:"Drift practice",start:214,from:49,offset:-7.4,finish:210,to:60};
const downhill={id:"ridge",name:"Cable Ridge descent",start:349,from:112,offset:0,finish:337,to:32};
let challenge;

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
  navigate(roadPoint(city.roads[event.finish],event.to,event.name));
  el("open-map").hidden=true;
  el("quit-challenge").hidden=false;
  el("trial").hidden=false;
  topSpeed=accumulator=0;
  scene.reset(car);
  resume();
  instruments(false);
}

function challengeStep() {
  const c=challenge;
  if (car.road===gate.road) flow.turn=null;
  if (car.speed || c.ticks) c.ticks++;
  if (c.event===practice) {
    if (car.hitTime>=0) c.result="Contact";
    else if (car.road!==gate.road && car.road!==city.roads[practice.start] &&
      distance(car,city.roads[practice.start].b)>40) c.result="Missed turn";
  }
  if (c.result || car.road!==gate.road || car.along>gate.s) return;
  const drift=c.event===practice;
  const score=drift?Math.floor(car.longest):c.ticks;
  if (drift && score<15) {
    c.result="Try a longer slide";
    return;
  }
  c.record=!c.best || (drift?score>c.best:score<c.best);
  if (c.record) {
    c.best=score;
    localStorage.setItem(c.key,score);
  }
  c.result=(c.record?"New best · ":"Finish · ")+(drift?score+" m":raceTime(score));
}

function challengeDisplay() {
  const {event,ticks,best,result}=challenge;
  const drift=event===practice;
  const gap=car.road.length-car.along;
  const cue=car.road!==city.roads[event.start]?"Hold the exit":
    gap<36?"Left · Tap Space":car.speed>29?"Brake · Target 100 km/h":"Approach · 100 km/h";
  display("trial-cue",result || (drift?cue:raceTime(ticks)));
  display("trial-best",(best && !challenge.record?"Best "+(drift?best+" m":raceTime(best))+" · ":"")+"R retry · Esc menu");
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
