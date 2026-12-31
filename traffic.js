"use strict";

const busLines={
  "88 Mong Kok":{paint:0xb02923,poster:"tea",nodes:[1,2,3,4,26,25,24,51,30,56,36,103,102,134,91,88,153,87,86,85,71,70,175,69,146,0],shelters:[146,56,36,103,88]},
  "18 North Point":{paint:0x155e76,poster:"bakery",nodes:[11,5,65,118,119,120,121,122,123,124,125,126,127,64],shelters:[125,126,64]},
  "28 Kwun Tong":{paint:0xc67b24,poster:"radio",nodes:[109,245,246,247,248,249,250,255,254,253,252,251,108],shelters:[246,248,255,252,251]}
};

function makeTraffic(city) {
  const cars = [];
  const rand = randomSource(91);
  for(const node of city.nodes) node.queue = [];
  for(const road of city.roads) for(const to of [road.b,road.a]) {
    if (road.quiet || road.west && to===road.a && road.a.id%3) continue;
    if (road.length<210 && !road.west && (road.a.id%2 ? road.a : road.b)===to) continue;
    const t = {road,to,s:40+rand()*(road.length-80),speed:12,cruise:road.width+2+rand()*6,
      model:Math.floor(rand()*4),braking:false};
    // Give the player time to reach either junction from the hotel.
    if (to.id===105 || to.id===106) t.s=45;
    if (road.name==="Kowloon City Road") {
      t.s=to===road.b?117:road.length-59;
      if (to===road.b) t.model=7;
    }
    if (road.a.id===0 && road.b.id===1) {
      t.s = to===road.b ? 54 : 214;
      t.model = to===road.b ? 0 : 1;
    }
    // Leave passing room between groups on the mountain road.
    if (road.west && road.width===7 && road.a.id%2===0 && to===road.b) continue;
    cars.push(t);
    trafficPose(t);
  }
  // Use existing traffic slots so the buses start clear of other vehicles.
  function service(model,stops,board) {
    const line = stops.map((id,i)=>city.nodes[id].roads.find(r=>otherEnd(r,city.nodes[id]).id===stops[(i+1)%stops.length]));
    for(let i=line.length-1;i>=0;i-=3) {
      const t = cars.find(t=>t.road===line[i] && t.to.id===stops[i]) || cars.find(t=>t.road===line[i]);
      t.line = line;
      t.board = board;
      t.model = model;
      t.cruise = model===6 ? 14 : 12;
    }
  }
  for (const [board,{nodes}] of Object.entries(busLines)) service(6,nodes,board);
  service(7,[12,17,154,61,155,62,156,63,20,21,16,15,48,14,13]);
  const mountain=city.west.filter(r=>r.width===7 && !r.quiet);
  for(const i of [1,13,23]) {
    const bus=cars.find(t=>t.road===mountain[i]);
    bus.line=mountain;
    bus.model=7;
    bus.cruise=12;
  }
  for(const [from,end,s] of [[77,76,94],[75,74,129],[6,7,93],[9,8,194],[10,11,101],[126,127,162],[125,124,141]]) {
    const to=city.nodes[end], road=to.roads.find(r=>otherEnd(r,to).id===from);
    const t={road,to,s,speed:7,cruise:10,tram:true,braking:false};
    cars.push(t);
    trafficPose(t);
  }
  return {cars,rand,tick:0,passes:0};
}

function lane(road,to) {
  const sign = road.b===to ? 1 : -1;
  return {x:road.ux*sign,z:road.uz*sign};
}

function laneOffset(road,tram) {
  return tram ? 2.1 : road.lane;
}

// End the service short of the junction so a U-turn stays clear of the through lanes.
const turnInset=32;
function stopLine(t) {
  return t.road.length-(t.next===t.road?turnInset:0);
}

function turnReach(t) {
  if (t.next===t.road) return Math.PI*laneOffset(t.road,t.tram)/2;
  return t.to.bend?t.to.trim:20;
}

function trafficPose(t) {
  const dir = lane(t.road,t.to);
  const gap = stopLine(t)-t.s;
  const laneIn = laneOffset(t.road,t.tram);
  const remaining=t.road.length-t.s;
  let x = -dir.x*remaining-dir.z*laneIn, z = -dir.z*remaining+dir.x*laneIn;
  t.yaw = Math.atan2(dir.x,dir.z);
  const reach=turnReach(t);
  if (gap<reach && t.next===t.road) {
    // At the station a semicircle keeps the minibus moving at its indicated speed.
    const angle=(reach-gap)/laneIn;
    const forward=laneIn*Math.sin(angle)-reach-turnInset, left=laneIn*Math.cos(angle);
    x=dir.x*forward-dir.z*left;
    z=dir.z*forward+dir.x*left;
    t.yaw+=angle;
  } else if (gap<reach && t.next) {
    // Join the incoming and outgoing lanes with a quadratic curve.
    const out = lane(t.next,otherEnd(t.next,t.to));
    const u = (1-gap/reach)/2, v = 1-u;
    const laneOut = laneOffset(t.next,t.tram);
    const ax = -reach*dir.x-laneIn*dir.z, az = -reach*dir.z+laneIn*dir.x;
    const bx = reach*out.x-laneOut*out.z, bz = reach*out.z+laneOut*out.x;
    const mx = -(laneIn*dir.z+laneOut*out.z)/2, mz = (laneIn*dir.x+laneOut*out.x)/2;
    x = v*v*ax+2*v*u*mx+u*u*bx;
    z = v*v*az+2*v*u*mz+u*u*bz;
    t.yaw = Math.atan2(v*(mx-ax)+u*(bx-mx),v*(mz-az)+u*(bz-mz));
  }
  if (t.tram && t.s<89 && otherEnd(t.road,t.to).tracks.length===1) {
    // At a terminus the driver changes ends, then crosses to the departure track.
    const u=clamp((t.s-55)/34,0,1);
    const shift=4.2*(1-u*u*(3-2*u));
    x+=dir.z*shift;
    z-=dir.x*shift;
    t.yaw-=Math.atan(4.2*6*u*(1-u)/34);
  }
  t.x = t.to.x+x;
  t.z = t.to.z+z;
}

function extraLength(t) {
  return t.tram || t.model===6 ? 3 : t.model===7 ? 1 : 0;
}

function trafficPlan(flow,t,player,drivers) {
  if (t.road.length-t.s<70 && !t.next) {
    if (t.tram) t.next=t.to.tracks.find(r=>r!==t.road);
    else if (t.line) t.next=t.to.roads.find(r=>r!==t.road && t.line.includes(r)) || t.road;
    else {
      const exits = t.to.roads.filter(r=>r!==t.road && !r.quiet);
      t.next = exits.length ? exits[Math.floor(flow.rand()*exits.length)] : t.road;
    }
  }
  const gap=stopLine(t)-t.s;
  let target = t.tram || t.line ? t.cruise : Math.max(t.cruise,t.road.pace);
  if (gap<70 && !t.next) {
    target=Math.min(target,Math.sqrt(10*Math.max(0,gap-55)));
    if (gap<=55 && !t.speed) {
      t.s=gap;
      t.to=otherEnd(t.road,t.to);
    }
  } else if (gap<64) {
    const incoming = lane(t.road,t.to), out = lane(t.next,otherEnd(t.next,t.to));
    const through = incoming.x*out.x+incoming.z*out.z>0.8;
    const limit = t.next===t.road ? 5 : through ? 15 : 9;
    target = Math.min(target,Math.sqrt(limit*limit+9*Math.max(0,gap-20)));
    const queue = t.to.queue;
    // Reserve the crossing while an approaching driver is inside braking distance.
    if (gap>18 && t.to.roads.length>=3) for(const driver of drivers) {
      if (driver.speed<=5 || driver.road===t.road) continue;
      const x=t.to.x-driver.x,z=t.to.z-driver.z;
      const travel=driver.heading-driver.slip;
      const sin=Math.sin(travel),cos=Math.cos(travel);
      const ahead=x*sin+z*cos;
      const fork=t.to.guide || t.to.trim>46;
      const seconds=fork ? 3.4 : 2.45;
      if (ahead>0 && ahead<driver.speed*seconds+7 && Math.abs(x*cos-z*sin)<(fork?17:13))
        target=Math.min(target,Math.sqrt(13*Math.max(0,gap-(fork?34:25)-extraLength(t))));
    }
    if (gap<39 && !queue.includes(t)) queue.push(t);
    for(const lead of queue) {
      if (lead===t) break;
      // Let opposing streams continue straight. Following cars already maintain a gap.
      if (lead.road===t.road || through && t.next===lead.road && lead.next===t.road) continue;
      const remaining=lead.road.length-lead.s;
      if (remaining < -12-extraLength(lead)) continue;
      target = Math.min(target,Math.sqrt(12*Math.max(0,gap-21-extraLength(t))));
      break;
    }
  }
  const sin = Math.sin(t.yaw), cos = Math.cos(t.yaw);
  for(let i=t.first;i<=t.last;i++) {
    const other = i===t.last ? player : flow.sorted[i];
    const dx = other.x-t.x, dz = other.z-t.z;
    if (Math.abs(dx)>40 || Math.abs(dz)>40) continue;
    const ahead = sin*dx+cos*dz;
    if (ahead<=0 || ahead>36 || Math.abs(cos*dx-sin*dz)>2.35) continue;
    if (other!==player && Math.cos(t.yaw-other.yaw)<0.6) continue;
    target = Math.min(target,Math.max(0,(ahead-6-extraLength(t)-extraLength(other))*0.82));
  }
  t.target = target;
}

function hitTraffic(car,t,dx,dz) {
  const sin = Math.sin(t.yaw), cos = Math.cos(t.yaw);
  const across = dx*cos-dz*sin, along = dx*sin+dz*cos;
  const angle = car.heading-t.yaw;
  const side = (t.model===6?2.29:2.05)+1.23*Math.abs(Math.sin(angle))-Math.abs(across);
  const end = (3.35+extraLength(t))+1.3*Math.abs(Math.cos(angle))-Math.abs(along);
  if (side<=0 || end<=0) return;
  // Let a glancing blow shed lateral overlap instead of pinning both bumpers.
  if (!t.rival && side<0.7 && end<side) {
    car.x += Math.sign(across)*cos*side;
    car.z -= Math.sign(across)*sin*side;
    car.speed *= 0.87;
    contact(car,-Math.sign(across),Math.abs(car.speed)*0.3,0);
    return;
  }
  const sign = Math.sign((side<end ? across : along) || 1);
  const nx = sign*(side<end ? cos : sin), nz = sign*(side<end ? -sin : cos);
  const push=Math.min(side,end)*(t.rival?0.5:1);
  car.x += nx*push;
  car.z += nz*push;
  if (t.rival) {
    t.x -= nx*push;
    t.z -= nz*push;
  }
  const travel = car.heading-car.slip;
  const normal = nx*Math.sin(travel)+nz*Math.cos(travel);
  const otherNormal=t.rival?sign*(side<end?-Math.sin(t.slip):Math.cos(t.slip)):side<end?0:sign;
  const closing = otherNormal*t.speed-normal*car.speed;
  if (closing<=0) return;
  if (side<end) {
    if (t.rival) {
      deflect(car,travel,nx,nz,closing/2);
      deflect(t,t.heading-t.slip,-nx,-nz,closing/2);
    } else deflect(car,travel,nx,nz,closing);
  } else {
    car.speed += normal*closing*0.68;
    if (!t.tram) t.speed = clamp(t.speed-sign*closing*0.46,0,t.rival?t.engine.redline[4]:24);
    if (Math.abs(car.speed)<3) {
      const nudge = Math.sign(across || 1)*step*2.7;
      car.x += cos*nudge;
      car.z -= sin*nudge;
    }
  }
  const hit = Math.sign(nz*Math.sin(travel)-nx*Math.cos(travel));
  contact(car,hit,closing,-hit*0.45);
  if (t.rival) contact(t,-hit,closing,hit*0.45);
}

function advanceTraffic(flow,player,rivals) {
  // Reuse a sweep along x for 100 ms. Allow for both vehicles moving between sweeps.
  if (flow.tick%12===0) {
    const sorted = flow.sorted = flow.cars.slice();
    if (rivals) for(const bot of rivals) if (!bot.finish) sorted.push(bot);
    sorted.sort((a,b)=>a.x-b.x);
    let first=0, last=0;
    for(const t of sorted) {
      while (sorted[first].x<t.x-46) first++;
      while (last<sorted.length && sorted[last].x<t.x+46) last++;
      t.first=first;
      t.last=last;
    }
  }
  const drivers=rivals?[player,...rivals.filter(bot=>!bot.finish)]:[player];
  // Spread decisions over twelve ticks. Motion and contacts run at the physics rate.
  for(let i=0;i<flow.cars.length;i++) {
    const t = flow.cars[i];
    if (flow.tick===0 || i%12===flow.tick%12) trafficPlan(flow,t,player,drivers);
    t.braking = t.speed>t.target+1;
    t.speed += clamp(t.target-t.speed,-8*step,2.7*step);
    t.s += t.speed*step;
    if (t.s>=stopLine(t)+turnReach(t)) {
      t.s += t.road.length-2*stopLine(t);
      t.to.queue.splice(t.to.queue.indexOf(t),1);
      t.to = otherEnd(t.next,t.to);
      t.road = t.next;
      t.next = null;
    }
    trafficPose(t);
    if (rivals) for(const bot of rivals) {
      if (bot.finish || bot.time<bot.ghostUntil || Math.abs(bot.x-t.x)>9 || Math.abs(bot.z-t.z)>9) continue;
      hitTraffic(bot,t,bot.x-t.x,bot.z-t.z);
    }
    const dx = player.x-t.x, dz = player.z-t.z;
    if (Math.abs(dx)>9 || Math.abs(dz)>9 || player.time<player.ghostUntil) {
      t.near = false;
      continue;
    }
    hitTraffic(player,t,dx,dz);
    const ahead = dx*Math.sin(player.heading)+dz*Math.cos(player.heading);
    if (player.impact || player.boosting || player.speed<20 || t.speed<2 || Math.abs(player.slip)>0.42 ||
        Math.cos(player.heading-t.yaw)<0.8 || player.speed<t.speed+2) t.near = false;
    else if (ahead< -3) t.near=true;
    else if (t.near && ahead>4.7+extraLength(t) && Math.abs(dx*Math.cos(player.heading)-dz*Math.sin(player.heading))<5) {
      flow.passes++;
      player.pass = 1.1;
      bank(player,0.1);
      t.near = false;
    }
  }
  flow.tick++;
}
