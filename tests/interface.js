"use strict";

// Run from the garage in a disposable profile. Reload to play again.
(()=>{
  const check=(ok,message)=>{if (!ok) throw Error(message)};
  sound.open=sound.stop=sound.beep=sound.boom=sound.update=()=>{};
  start();
  check(closeView===3,"Start in high chase");
  check(!gate && !route.length,"Free roam");
  cancelAnimationFrame(frameId);
  const position=()=>[car.x,car.z,car.time].join();
  const startPosition=position();
  openMap();
  const svg=el("city-plan");
  check(document.activeElement===svg,"Map focus");
  mapKey("KeyG");
  mapKey("KeyG");
  check(!sights.some(p=>p.kind==="degrees") && !aim.site,"Unmarked driveway");
  check(el("location").textContent==="To Kwa Wan / Kowloon City Road","Start location");
  // Use only positions that the arrow keys can reach from the start.
  const gridStep=zoomWidths[zoomed]*.023;
  const grid=(origin,value)=>origin+Math.round((value-origin)/gridStep)*gridStep;
  for(const site of sights) {
    mapKey("KeyC");
    mapX=grid(car.z,site.z);
    mapY=grid(car.x,site.x);
    showMap();
    check(aim.site===site,"Aim at "+site.name);
    mapKey("Space");
    check(gate.site===site && tripText().startsWith(site.name),"Space on "+site.name);
    mapKey("KeyX");
    const point=new DOMPoint(site.z,site.x).matrixTransform(svg.getScreenCTM());
    const target=document.elementFromPoint(point.x,point.y);
    for(const type of ["pointermove","click"]) {
      target.dispatchEvent(new MouseEvent(type,{bubbles:true,clientX:point.x,clientY:point.y}));
    }
    check(aim.site===site && gate.site===site,"Click on "+site.name);
  }
  mapKey("KeyX");
  mapKey("Tab");
  cancelAnimationFrame(frameId);
  check(!gate && state==="running" && position()===startPosition,"Resume");

  openMap();
  for(const [key,kind] of [[4,"stilts"],[3,"cable"],[2,"buddha"],[1,"clock"]]) {
    mapKey("Digit"+key);
    check(gate.site.kind===kind && route.at(-1)===gate,"Shortcut "+key);
  }
  mapKey("Digit5");
  check(!el("board").hidden,"Sprint board");
  check(gate===courses[0].start,"Race shortcut");
  mapKey("Digit1");
  mapKey("Tab");
  cancelAnimationFrame(frameId);
  instruments(false);
  check(el("nearby").textContent===tripText() && el("mini-route").getAttribute("d"),"Selected route");
  pause();
  el("change").click();
  start();
  cancelAnimationFrame(frameId);
  check(!gate && !el("mini-route").getAttribute("d"),"Fresh drive");
  for(let i=0;i<430;i++) {
    drive(city,car,{gas:true,turn:0});
    advanceTraffic(flow,car);
  }
  instruments(false);
  check(!el("join").hidden,"Sprint entrance");
  keys.add("KeyW");
  el("join").click();
  check(race && gate===course.finish && route.at(-1)===gate && routeTail>10900,"Full sprint route");
  check(keys.has("KeyW"),"Hold throttle through countdown");
  draw();
  check(mirror.classList.contains("active") && el("timer").textContent==="0:00.000","Mirror and sprint clock");
  const points=rivalIcons.map(icon=>icon.transform.baseVal.getItem(0).matrix);
  check(points.every((p,i)=>rivalIcons[i].getClientRects().length &&
    Math.hypot(p.e-100,p.f-126)>25 && points.slice(0,i).every(q=>Math.hypot(p.e-q.e,p.f-q.f)>20)),"Separate grid markers");
  keys.add("KeyB");
  draw();
  check(!mirror.classList.contains("active"),"Full rear view");
  keys.delete("KeyB");
  const stadium=course.legs.findIndex(leg=>leg.b.id===117);
  const {b,road,exit}=course.legs[stadium];
  Object.assign(car,{next:stadium,x:b.x,z:b.z,speed:30});
  for(const street of [road,b.roads.find(r=>r.name==="Shing Cheong Road"),exit.road]) {
    car.road=street;
    car.along=street.a===b?0:street.length;
    routeLine();
    raceDisplay();
    check(race.turn===course.legs[stadium],"Stable stadium turn");
    check(junctionProgress(race.turn,route[1])>0,"Route leads out of the junction");
  }
  car.x+=50*exit.ux;
  car.along+=50*exit.dir;
  car.z+=50*exit.uz;
  routeLine();
  check(distance(route[1],b)>50,"Clear stadium exit");
  const firstRace=race;
  pause();
  el("restart").click();
  check(state==="running" && race!==firstRace && race.traffic===firstRace.traffic,"Restart sprint");
  pause();
  el("quit-race").click();
  cancelAnimationFrame(frameId);
  check(!race && !gate && state==="running" && el("timer").hidden && !el("mini-rivals").getClientRects().length,"Leave race");
  openMap();
  mapKey("Digit9");
  const central=courses[1];
  check(gate===central.start && !el("board").hidden && boardKey(central)!==boardKey(courses[0]),"Central Rush route and board");
  mapKey("Tab");
  Object.assign(car,gridCar(central,engine,-1.7,0));
  instruments(false);
  check(!el("join").hidden && el("join-name").textContent===central.start.name,"Central Rush entrance");
  el("join").click();
  check(course===central && gate===central.finish && routeTail>5800 && routeTail<6200,"Central Rush grid");
  const short=central.legs.findIndex(l=>l.b.id===8);
  const exitLeg=central.legs[short].exit;
  const s=exitLeg.a.trim+5;
  Object.assign(car,roadPoint(exitLeg.road,s),{next:short,along:s,heading:exitLeg.yaw});
  raceDisplay();
  check(race.turn===exitLeg,"Next turn on Cotton Tree Drive");
  const board=Array.from({length:5},(_,i)=>({place:3,ticks:16000+i,splits:[5000,10000]}));
  localStorage.removeItem(boardKey(central)+".medal");
  localStorage.setItem(boardKey(central),JSON.stringify(board));
  check(bestRaceRank(central,readBoard(central))===1,"Existing bronze finish");
  car.next=central.gates.length;
  car.finish=17000;
  race.splits=[5100,10200];
  Object.assign(race.rivals[0],{next:car.next,finish:car.finish-120});
  showFinish();
  endCoast();
  check(el("race-medal").textContent==="Silver" && el("medal-gap").textContent==="1.000 s behind Gold","Race medal and gap");
  check(readBoard(central).length===5 && bestRaceRank(central,readBoard(central))===2,"Medal outside top five");
  el("roam").click();
  cancelAnimationFrame(frameId);
  keys.add("KeyW");
  openMap();
  mapKey("Tab");
  cancelAnimationFrame(frameId);
  check(keys.has("KeyW"),"Map released throttle");
  keys.clear();
  function joinSolo(n,event) {
    const before=position(),traffic=flow;
    openMap();
    mapKey("Digit"+n);
    const start=gate;
    check(atlas.open && !challenge && position()===before && flow===traffic,"Route without moving "+event.id);
    check(start.road===city.roads[event.start] && start.s===event.from && route.at(-1)===start,"Route to "+event.id);
    mapKey("Tab");
    cancelAnimationFrame(frameId);
    instruments(false);
    check(!challenge && position()===before,"Return to free roam");
    if (event===practice) {
      Object.assign(car,courses[0].start,{along:courses[0].start.s,deck:null});
      instruments(false);
      check(el("join").hidden && gate===start,"Pass the sprint on the way to practice");
    }
    Object.assign(car,start,{along:start.s,deck:null});
    instruments(false);
    check(gate===start && !el("join").hidden && el("join-name").textContent===event.name,"Arrive at "+event.id);
    if (n===6) window.dispatchEvent(new KeyboardEvent("keydown",{code:"Enter"}));
    else el("join").click();
    cancelAnimationFrame(frameId);
    check(challenge.event===event && el("join").hidden,"Join "+event.id);
  }
  joinSolo(6,practice);
  let turnAt;
  for(let i=0;i<1500 && !challenge.result;i++) {
    const turn=car.road===city.roads[practice.start] && car.road.length-car.along<35;
    if (turn && !turnAt) turnAt=i;
    const left=turnAt && car.heading>-2.43;
    drive(city,car,{gas:!!turnAt || car.speed<27.8,brake:!turnAt && car.speed>28.3,
      turn:left?-1:0,hand:i-turnAt<19});
    advanceTraffic(flow,car);
    challengeStep();
  }
  check(challenge.result && car.longest>=15 && car.hitTime<0 && car.driftResult.gain>0,"Drift practice");
  const best=challenge.best;
  beginChallenge(practice);
  cancelAnimationFrame(frameId);
  check(challenge.best===best && !challenge.ticks,"Practice retry");
  pause();
  el("quit-challenge").click();
  joinSolo(7,downhill);
  check(challenge.event===downhill && car.road.trail && routeTail>1500,"Downhill route");
  closeView=2;
  window.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyV"}));
  instruments(false);
  check(!el("hud").hidden && el("speedometer").getClientRects().length,"Cockpit gauges");
  for (const view of [3,0]) {
    window.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyC"}));
    window.dispatchEvent(new KeyboardEvent("keyup",{code:"KeyC"}));
    check(closeView===view,"Cycle through high chase to chase");
  }
  pause();
  el("quit-challenge").click();
  cancelAnimationFrame(frameId);
  check(!challenge && !gate && !el("open-map").hidden,"End challenge");
  joinSolo(8,climb);
  check(challenge.event===climb && car.road.trail && gate.road.name==="Buddha Steps" && routeTail>2200,"Climb route");
  check(climbRank("stage2",50/step,1500)===3,"Gold at both limits");
  check(climbRank("stage2",50/step+1,1500)===2,"Gold time limit");
  check(climbRank("stage2",50/step,1499)===2,"Gold drift minimum");
  check(climbRank("stock",60/step,1500)===3,"Stock gold time");
  const attempt=challenge;
  car.speed=30;
  function slideTo(s,metres,reason) {
    car.along=s;
    car.drift=car.slideMetres=metres;
    challengeStep();
    car.drift=0;
    endSlide(car,reason);
    challengeStep();
  }
  slideTo(46,20,"Contact");
  slideTo(30,16,"Tank full");
  slideTo(46,16,"Tank full");
  check(!attempt.metres,"Contact and repeated ground");
  slideTo(146,100,"Tank full");
  attempt.ticks=7200;
  for(const road of attempt.roads.slice(1)) {
    car.road=road;
    car.along=road===gate.road?gate.s-1:road.length/2;
    challengeStep();
  }
  check(!attempt.result && attempt.metres===100,"Uphill drift credit");
  car.along=gate.s;
  challengeStep();
  check(attempt.result && attempt.best===attempt.ticks-120,"Adjusted summit time");
  challengeDisplay();
  check(!attempt.rank && el("climb-target").textContent.includes("400 m more"),"No medal for a short drift");
  beginChallenge(climb);
  cancelAnimationFrame(frameId);
  check(challenge.best===attempt.best && !challenge.metres && !challenge.ticks,"Climb retry");
  challenge.leg=challenge.roads.length-1;
  car.road=gate.road;
  car.along=gate.s;
  challenge.metres=500;
  challenge.ticks=85/step-1;
  challengeStep();
  challengeDisplay();
  check(!challenge.record && el("trial").dataset.medal==="Bronze","Medal without a faster time");
  beginChallenge(climb);
  cancelAnimationFrame(frameId);
  check(challenge.bestRank===1 && challenge.best===attempt.best,"Separate medal and time records");
  pause();
  el("quit-challenge").click();
  cancelAnimationFrame(frameId);
  return sights.length+" sights and free roam passed";
})()
