"use strict";

const el = id => document.getElementById(id);
function dialMarks(id,count,interval,unit,redline) {
  let marks="";
  for(let i=0;i<=count;i++) {
    const angle=i*260/count-130, major=i%interval===0;
    const ink=i*unit>=redline?"#ff6544":"#e6f4e3";
    marks+='<g transform="rotate('+angle+')"><path d="M0 -109v'+(major?14:7)+'" stroke="'+ink+'" stroke-width="'+(major?3.5:1.55)+'"/>';
    if (major) marks+='<text transform="translate(0 -'+(i===0 || i===count?88:82)+') rotate('+(-angle)+')" y="6" fill="'+ink+'">'+i*unit+'</text>';
    marks+="</g>";
  }
  el(id).innerHTML=marks;
}
const canvas = el("world"), mirror=el("mirror");
let mirrorRect;
const city = makeCity();
city.blocks = planBlocks(city);
const sights = city.blocks.filter(p=>p.name);
const scene = createScene(canvas,city);
const sound = soundSystem();
const keys = new Set();
const result = el("result"), controls = el("controls");
const km = meters => (meters/1000).toFixed(2)+" km";
const atlas = el("atlas");
let topSpeed, garageYaw, cleanView=false;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let car, flow, state, frameId, lastFrame, lastInput, accumulator, closeView;

const courses=[kaiTak(city),centralRush(city)], finish=el("finish");
const soloEvents=[practice,downhill,climb].map(solo=>({
  id:solo.id,solo,start:roadPoint(city.roads[solo.start],solo.from,solo.name)
}));
const drivingEvents=[courses[0],...soloEvents,courses[1]];
const startMarkers=drivingEvents.map(event=>event.start);
const rivalNames=["Mei","Kai","Jun"];
const rivalIcons=rivalNames.map(name=>{
  const group=el("mini-rivals");
  group.insertAdjacentHTML("beforeend",'<g display="none"><title>'+name+'</title><line stroke="#ff5264" stroke-width="2"/>'+
    '<circle r="11" fill="#190c16"/><circle r="9" stroke="#ffb5af" fill="#cd1639"/><text y="4.5">'+name[0]+'</text></g>');
  return group.lastElementChild;
});
let race,course;
const boardKey=event=>"dustline."+event.id+"."+engine.id;
const readBoard=event=>JSON.parse(localStorage.getItem(boardKey(event)) || "[]");
const seconds=ticks=>(ticks>0?"+":"")+(ticks*step).toFixed(3)+" s";

function bestRaceRank(event,runs) {
  // Include podiums from before medal tracking and runs that drop out of the top five.
  return Math.max(Number(localStorage.getItem(boardKey(event)+".medal")),...runs.map(run=>4-run.place));
}

function raceDisplay() {
  if (!race) {
    const event=!challenge && atEvent();
    el("join").hidden=!event;
    if (event) {
      display("join-name",event.start.name);
      display("join-action",event.solo?"Start":"Race");
    }
    return;
  }
  const {ticks}=race;
  let leg=course.legs[car.next];
  // On short blocks, show the next turn as soon as the car clears the junction.
  if (leg.exit.sharp && leg.exit.road.length<180 && car.road===leg.exit.road &&
      (car.x-leg.b.x)*leg.exit.ux+(car.z-leg.b.z)*leg.exit.uz>leg.b.trim) leg=leg.exit;
  const gap=(leg.b.x-car.x)*leg.ux+(leg.b.z-car.z)*leg.uz;
  race.turn=gap<310 && (Math.abs(leg.bend)>.1 || leg.b.roads.length>2) && !offCourse(course,car) ? leg : null;
  display("timer",raceTime(Math.max(0,ticks)));
  el("countdown").hidden=ticks>=100;
  const count=ticks<0?Math.ceil(-ticks*step):0;
  if (count!==race.count) {
    race.count=count;
    display("countdown",count || "GO");
    sound.beep(count?490:980,count?0.48:0.73);
  }
}

function setRace(event) {
  race=event;
  el("mini-icons").setAttribute("display",race?"none":"inline");
  el("mini-rivals").setAttribute("display",race?"inline":"none");
  el("join").hidden=el("countdown").hidden=true;
  el("timer").hidden=el("quit-race").hidden=!race;
  el("restart").hidden=!race;
  el("open-map").hidden=!!race;
}

function joinEvent() {
  const event=atEvent();
  if (!event) return;
  if (event.solo) return beginChallenge(event.solo);
  course=event;
  joinRace();
}

function joinRace() {
  cancelAnimationFrame(frameId);
  finish.close();
  result.close();
  for(const key of keys) if (key!=="KeyW" && key!=="ArrowUp") keys.delete(key);
  saveLog();
  setRace(startSprint(course,engine,race?race.traffic:flow));
  race.reference=readBoard(course)[0]?.splits;
  flow=race;
  navigate(course.finish);
  car=Object.assign(race.player,{showTime:car.showTime,s:car.s,longest:car.longest});
  accumulator=0;
  scene.reset(car);
  state="running";
  canvas.focus();
  sound.open(false);
  instruments(false);
  run();
}

function addTime(list,label,time,highlight) {
  const name=document.createElement("span"), value=document.createElement("b");
  name.textContent=label;
  value.textContent=time;
  if (highlight) name.className=value.className="player";
  list.append(name,value);
}

function showFinish() {
  accumulator=0;
  state="coast";
  keys.clear();
  race.turn=null;
  saveLog();
  const order=sprintOrder(course,race);
  const place=order.indexOf(car)+1;
  el("timer").hidden=true;
  display("race-name",course.start.name);
  display("outcome",["Victory","2nd place","3rd place","4th place"][place-1]+" · "+raceTime(car.finish));
  const rank=4-place;
  el("race-medal").dataset.medal=medalNames[rank];
  display("race-medal",medalNames[rank]);
  display("medal-gap",place===1?"":((car.finish-order[place-2].finish)*step).toFixed(3)+" s behind "+medalNames[rank+1]);
  const standings=el("standings");
  standings.replaceChildren();
  for(const [i,driver] of order.entries()) {
    const name=driver===car?"You":rivalNames[driver.model];
    const time=driver.finish?raceTime(driver.finish):Math.ceil(sprintRemaining(course,driver))+" m left";
    addTime(standings,(i+1)+" · "+name,time,driver===car);
  }
  const best=readBoard(course);
  const current={ticks:car.finish,place,splits:race.splits};
  let segment="";
  if (race.reference) {
    const previous=[0,...race.reference,best[0].ticks], now=[0,...race.splits,car.finish];
    const differences=course.sectors.map((name,i)=>now[i+1]-now[i]-(previous[i+1]-previous[i]));
    const largest=differences.reduce((x,y)=>Math.abs(x)>Math.abs(y)?x:y);
    segment=course.sectors[differences.indexOf(largest)]+" sector · "+seconds(largest);
  }
  display("sector",segment);
  const delta=best.length?car.finish-best[0].ticks:0;
  display("comparison",!best.length?"First finish":delta===0?"Matched personal best":
    (delta<0?"New personal best · ":"Behind personal best · ")+(Math.abs(delta)*step).toFixed(3)+" s");
  best.push(current);
  best.sort((a,b)=>a.ticks-b.ticks);
  localStorage.setItem(boardKey(course)+".medal",bestRaceRank(course,best));
  best.splice(5);
  localStorage.setItem(boardKey(course),JSON.stringify(best));
  display("personal","Your top 5 · "+stages[engines.indexOf(engine)].textContent);
  el("times").replaceChildren();
  for(const [i,run] of best.entries()) {
    addTime(el("times"),(i+1)+" · "+(medalNames[4-run.place] || "4th place"),raceTime(run.ticks),run===current);
  }
  display("countdown",el("outcome").textContent);
  el("countdown").classList.add("crossed");
  el("countdown").hidden=false;
  document.body.classList.add("clean");
  el("hud").hidden=closeView!==2;
  run();
}

function endCoast() {
  cancelAnimationFrame(frameId);
  state="finished";
  document.body.classList.toggle("clean",cleanView);
  el("countdown").hidden=true;
  el("countdown").classList.remove("crossed");
  sound.stop();
  finish.showModal();
}

function leaveRace() {
  finish.close();
  flow=race.traffic;
  setRace(null);
  navigate(null);
  recoverCity(car);
  scene.reset(car);
  resume();
}

el("quit-challenge").onclick=leaveChallenge;
el("join").onclick=joinEvent;
el("restart").onclick=el("retry").onclick=joinRace;
el("quit-race").onclick=el("roam").onclick=leaveRace;
finish.oncancel=leaveRace;

function draw(dt=0,braking=false) {
  flow.finishLine=!!race || !!challenge;
  flow.markers=state==="menu" || challenge?.result?[]:(flow.finishLine || eventTarget)?[gate]:startMarkers;
  const rear=keys.has("KeyB");
  const reflect=state==="running" && !cleanView && !rear && !challenge?.result;
  mirror.classList.toggle("active",reflect);
  scene.render(car,state==="menu",closeView,braking,dt,flow,rear,keys.has("KeyL"),reflect && mirrorRect);
  if (closeView===2 && !keys.has("KeyB")) {
    el("hud").style.setProperty("--dial",car.dialX+"vh, "+car.dialY+"vh");
    el("speed-needle").setAttribute("transform","rotate("+(Math.abs(car.speed)*3.6*260/320-130)+")");
    display("trip-km",(car.s/1000).toFixed(1));
    el("turbo-needle").setAttribute("transform","rotate("+(car.spool*240-120)+")");
    el("hud").style.setProperty("--roof",enclosure(car));
  }
}

function resize() {
  const ratio = Math.min(devicePixelRatio,1.5,1920/innerWidth);
  canvas.width = Math.round(innerWidth*ratio);
  canvas.height = Math.round(innerHeight*ratio);
  const rect=mirror.getBoundingClientRect();
  mirrorRect=[rect.left,innerHeight-rect.bottom,rect.width,rect.height].map(n=>Math.round(n*ratio));
  if (car) draw();
  if (atlas.open) showMap();
}

const engines=[stock,stage1,stage2];
const savedEngine=localStorage.getItem("dustline.engine");
let engine=engines.find(tune=>tune.id===savedEngine) || stock;
const stages=[...el("engine").querySelectorAll("button")];
function setEngine(tune) {
  engine=tune;
  stages.forEach((button,i)=>button.setAttribute("aria-pressed",engines[i]===engine));
  if (car) localStorage.setItem("dustline.engine",engine.id);
}

let kitIndex = Number(localStorage.getItem("dustline.kit"));
function paintOptions() {
  for (const [i,kit] of kits.entries()) {
    const swatch = document.createElement("button");
    swatch.title=kit.name;
    swatch.setAttribute("aria-label",kit.name);
    swatch.onclick=()=>tune(i);
    swatch.style.background = "#"+kit.paint.toString(16);
    el("paint").append(swatch);
  }
}

function tune(index) {
  kitIndex = (index+kits.length)%kits.length;
  const kit = kits[kitIndex];
  scene.tune(kit);
  el("build").textContent = kit.name;
  [...el("paint").children].forEach((swatch,i)=>swatch.setAttribute("aria-pressed",i===kitIndex));
  if (car) {
    localStorage.setItem("dustline.kit",String(kitIndex));
    draw();
  }
}

function garage() {
  clearChallenge();
  setRace(null);
  state = "menu";
  document.activeElement.blur();
  result.close();
  document.body.classList.remove("driving");
  el("menu").hidden = false;
  el("hud").hidden = true;
  car = {...newCar(),x:-1.7,z:207,heading:-Math.PI/2};
  locate(city,car);
  flow = {cars:[]};
  closeView = 3;
  garageYaw = car.heading;
  draw();
  lastFrame = performance.now();
  if (!still) frameId = requestAnimationFrame(showroom);
}

function showroom(now) {
  const dt = Math.min(0.1,(now-lastFrame)/1000);
  if (!controls.open && dt>=1/25) {
    lastFrame = now;
    car.time += dt;
    car.heading += (garageYaw-car.heading)*(1-Math.exp(-dt*9));
    draw(dt);
  }
  frameId = requestAnimationFrame(showroom);
}

function run() {
  lastFrame = lastInput = performance.now();
  frameId = requestAnimationFrame(frame);
}

function start() {
  cancelAnimationFrame(frameId);
  document.activeElement.blur();
  sound.open(true);
  state = "running";
  car = cityCar(city,engine);
  car.showTime=184;
  navigate(null);
  flow = makeTraffic(city);
  scene.reset(car);
  topSpeed = accumulator = 0;
  document.body.classList.add("driving");
  el("menu").hidden = true;
  cleanView=false;
  document.body.classList.remove("clean");
  el("hud").hidden=false;
  canvas.focus();
  instruments(false);
  draw();
  run();
}

function pause() {
  cancelAnimationFrame(frameId);
  keys.clear();
  sound.stop();
  state = "paused";
  saveLog();
  display("pause-place",car.deck?.name || car.road.district+" / "+car.road.name);
  display("top",topSpeed+" km/h");
  display("passes",race?race.traffic.passes:flow.passes);
  display("best-speed",driveLog.speed+" km/h");
  display("best-drift",driveLog.drift+" m");
  el("score").textContent = km(car.s);
  el("longest").textContent = Math.floor(car.longest)+" m";
  result.showModal();
  el("resume").focus();
}

function resume() {
  sound.open(false);
  if (state==="map") atlas.close();
  else result.close();
  state = "running";
  canvas.focus();
  run();
}

function display(id,value) {
  const node = el(id);
  if (node.textContent!==String(value)) node.textContent = value;
}

function updateDials(revs) {
  display("gear",car.speed<0?"R":car.gear);
  display("speed",Math.round(Math.abs(car.speed)*3.6));
  el("needle").setAttribute("transform","rotate("+(revs*208-130)+")");
}

function instruments(gas) {
  const v = Math.abs(car.speed)*3.6;
  const gear = car.gear;
  const angle = Math.abs(car.slip);
  const wheelspin = gas && car.drift ? angle*0.4 : 0;
  const launch = gas && gear===1 ? 0.46 : 0;
  const rolling = Math.abs(car.speed)/car.engine.redline[gear-1];
  const spinning = rolling+car.burnout*(0.95+0.035*Math.sin(car.time*35));
  const revs = clamp(Math.max(spinning,launch+(1-launch)*rolling+wheelspin),0.13,1);
  sound.update(car,flow.cars,revs,gas,race && race.ticks>=0 && race.ticks<30);
  if (challenge) challengeDisplay();
  else if (!race) checkPin();
  raceDisplay();
  el("hud").hidden=cleanView && closeView!==2;
  el("hud").classList.toggle("cockpit",closeView===2);
  el("hud").classList.toggle("rear",closeView===2 && keys.has("KeyB"));
  cityHud();
  updateDials(revs);
  el("charge").style.transform = "scaleX("+car.nitro+")";
  el("pending").style.width=Math.min(1,car.nitro+car.pending)*100+"%";
  el("hud").classList.toggle("blocked",car.blocked);
  el("hud").classList.toggle("empty",!car.nitro);
  el("hud").classList.toggle("banked",car.banked>0);
  el("hud").classList.toggle("boosting",car.boosting);
  const feedback = el("feedback");
  feedback.classList.toggle("sliding",car.drift>1);
  if (car.drift>1) feedback.style.setProperty("--slip",clamp(-car.slip/(Math.PI/2),-1,1));
  feedback.classList.toggle("ready",car.pending>0 || car.banked>0);
  const slide=car.driftResult;
  if (slide && !slide.played && slide.gain>0) {
    sound.beep(620,0.22,1040);
    slide.played=true;
  }
  display("action",car.time<car.ghostUntil?"Recovered":
    car.burnout>0.15 && !v?"Burnout · Release brake":
    car.drift>1?"Drift "+Math.floor(car.drift)+" m · "+Math.round(angle*180/Math.PI)+"°":
    slide && slide.until>car.time?slide.metres+" m · "+(slide.gain>0?
      "+"+Math.round(slide.gain*100)+"% N₂O":slide.reason):
    car.banked?(car.pass?"Clean pass":"Clean exit")+" · +N₂O":"");
  updateMap();
}

// Apply the old input up to each key change so brief taps between frames count.
function simulate(now) {
  accumulator += clamp((now-lastInput)/1000,0,0.25);
  lastInput = now;
  const down = (key,arrow) => keys.has("Key"+key) || keys.has("Arrow"+arrow);
  const input = padInput || {
    turn:Number(down("D","Right"))-Number(down("A","Left")),
    boost:keys.has("ShiftLeft") || keys.has("ShiftRight"),
    gas:down("W","Up"), brake:down("S","Down"), hand:keys.has("Space")
  };
  while (accumulator>=step && !challenge?.result) {
    accumulator -= step;
    if (race) {
      if (car.finish) break;
      advanceSprint(city,course,race,input);
    } else {
      drive(city,car,input);
      advanceTraffic(flow,car);
      if (challenge) challengeStep();
    }
    topSpeed=Math.max(topSpeed,Math.round(car.speed*3.6));
    logDrive();
  }
  return input;
}

function frame() {
  const now = performance.now();
  const dt = Math.min(0.25,(now-lastFrame)/1000);
  lastFrame = now;
  if (state==="coast") {
    accumulator+=dt;
    while(accumulator>=step && race.ticks-car.finish<90) {
      advanceSprint(city,course,race,{turn:0,brake:true});
      accumulator-=step;
    }
    car.showTime+=dt;
    const revs=clamp(Math.abs(car.speed)/car.engine.redline[car.gear-1],0.13,1);
    sound.update(car,race.cars,revs,false);
    if (closeView===2) updateDials(revs);
    draw(dt,true);
    if (race.ticks-car.finish>=90) return endCoast();
    frameId=requestAnimationFrame(frame);
    return;
  }
  const input = simulate(now);
  if (challenge?.result) {
    accumulator=0;
    keys.clear();
    instruments(false);
    saveLog();
    sound.stop();
    draw(dt);
    return;
  }
  car.showTime+=dt;
  if (race && car.finish) {
    draw(dt);
    return showFinish();
  }
  instruments(input.gas);
  draw(dt,input.brake||input.hand);
  frameId = requestAnimationFrame(frame);
}

let volumeTimer;
for(const channel of ["music","engine"]) {
  const slider=el(channel+"-level");
  slider.value=sound.mix[channel];
  display(channel+"-value",slider.value+"%");
  slider.oninput=()=>{
    sound.adjust(channel,slider.valueAsNumber);
    display(channel+"-value",slider.value+"%");
    if (state==="running") {
      display("volume",channel+"  "+slider.value+"%");
      el("volume").hidden=false;
      clearTimeout(volumeTimer);
      volumeTimer=setTimeout(()=>el("volume").hidden=true,1300);
    }
  };
}
el("tone").value=sound.mix.tone;
el("tone").onchange=()=>sound.adjust("tone",el("tone").value);

function toggleSound() {
  const muted = sound.mute();
  el("waves").setAttribute("d",muted?"M16 9l6 6m0-6-6 6":"M16 8q4 4 0 8m3-11q7 7 0 14");
  el("sound").setAttribute("aria-label",muted?"Enable sound":"Mute sound");
}

function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
}

el("fullscreen").hidden = !document.fullscreenEnabled;
el("fullscreen").onclick = fullscreen;
el("sound").onclick = toggleSound;
el("music").onclick = ()=>el("music").setAttribute("aria-pressed",sound.toggleMusic());
function showControls() {
  if (document.activeElement===document.body) el("help").focus();
  controls.showModal();
  controls.scrollTop=0;
}

el("help").onclick = el("pause-help").onclick = showControls;
el("close").onclick = ()=>controls.close();
el("rotate").onclick=()=>{
  garageYaw+=Math.PI/2;
  if (still) {
    car.heading=garageYaw;
    draw();
  }
};
stages.forEach((button,i)=>button.onclick=()=>setEngine(engines[i]));
el("open-map").onclick=openMap;
el("start").onclick = start;
el("pause").onclick = pause;
el("resume").onclick = resume;
el("change").onclick = garage;
result.oncancel = event=>{
  event.preventDefault();
  resume();
};
atlas.oncancel = event=>{
  event.preventDefault();
  resume();
};

function toggleHud() {
  cleanView=!cleanView;
  document.body.classList.toggle("clean",cleanView);
  el("hud").hidden=cleanView && closeView!==2;
}

function recoverPlayer() {
  if (challenge) return beginChallenge(challenge.event);
  if (!race || race.ticks>0) {
    if (race) recoverSprint(course,car);
    else recoverCity(car);
    scene.reset(car);
  }
}

window.addEventListener("keydown",event=>{
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const code = event.code;
  if (!event.repeat) useController(false);
  if (state==="coast") {
    event.preventDefault();
    if (!event.repeat && ["Enter","Escape","Space"].includes(code)) {
      endCoast();
      if (code==="Enter") joinRace();
      if (code==="Escape") leaveRace();
    }
    return;
  }
  if (finish.open) return;
  if (atlas.open) {
    if (code==="Escape") return;
    if (code==="Tab" && event.shiftKey) {
      if (document.activeElement===el("city-plan")) {
        event.preventDefault();
        el("clear-route").focus();
      }
      return;
    }
    if (document.activeElement!==el("city-plan") && ["Tab","Enter","Space"].includes(code)) return;
    event.preventDefault();
    if (!event.repeat || code.startsWith("Arrow") || ["KeyW","KeyA","KeyS","KeyD"].includes(code)) mapKey(code);
    return;
  }
  if (["Minus","Equal","BracketLeft","BracketRight"].includes(code)) {
    const slider=el(code.startsWith("Bracket")?"engine-level":"music-level");
    slider.value=slider.valueAsNumber+(code==="Minus" || code==="BracketLeft"?-5:5);
    slider.oninput();
    return;
  }
  if (!event.repeat) {
    if (code==="KeyM") toggleSound();
    if (code==="KeyN") el("music").click();
    if (code==="KeyF" && document.fullscreenEnabled) fullscreen();
  }
  if (controls.open) {
    if (!event.repeat && code==="KeyH") el("close").click();
    return;
  }
  if (code.startsWith("Arrow") || (code==="Space" && state==="running")) event.preventDefault();
  if (event.repeat) {
    if (code==="Enter") event.preventDefault();
    return;
  }
  if (code==="KeyV" && state!=="menu") {
    toggleHud();
  }
  if (result.open) {
    if (code==="KeyH") return showControls();
    const choices = [...result.querySelectorAll("button:not([hidden])")];
    const i = choices.indexOf(document.activeElement);
    if (code==="KeyP") resume();
    if (code==="ArrowDown" || code==="KeyS") choices[(i+1)%choices.length].focus();
    if (code==="ArrowUp" || code==="KeyW") choices[(i+choices.length-1)%choices.length].focus();
    return;
  }
  if (state==="menu") {
    if (code==="KeyH") return showControls();
    if (code==="KeyC") el("rotate").click();
    if (code==="KeyT") setEngine(engines[(engines.indexOf(engine)+1)%engines.length]);
    if (["KeyQ","ArrowLeft","KeyA"].includes(code)) tune(kitIndex-1);
    if (["KeyE","ArrowRight","KeyD"].includes(code)) tune(kitIndex+1);
    if (code==="Enter" && document.activeElement===document.body) start();
    return;
  }
  if (code==="KeyH") {
    pause();
    showControls();
    return;
  }
  if (code==="Escape" || code==="KeyP") {
    event.preventDefault();
    pause();
    return;
  }
  if (code==="Tab") {
    event.preventDefault();
    if (!race && !challenge) openMap();
    return;
  }
  if (code==="Enter" && !el("join").hidden) return joinEvent();
  simulate(performance.now());
  keys.add(code);
  if (code==="KeyC") closeView = (closeView+1)%4;
  if (code==="KeyR") recoverPlayer();
});
window.addEventListener("keyup",event=>{
  if (keys.has(event.code)) {
    if (state==="running") simulate(performance.now());
    keys.delete(event.code);
  }
});
window.addEventListener("blur",()=>{
  keys.clear();
  if (state==="running") pause();
  if (state==="coast") endCoast();
});
window.addEventListener("pagehide",saveLog);
window.addEventListener("resize",resize);
resize();
dialMarks("ticks",50,5,0.2,8);
dialMarks("speed-scale",32,4,10,Infinity);
paintOptions();
setEngine(engine);
tune(kitIndex);
initMap();
garage();
