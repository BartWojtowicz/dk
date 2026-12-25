"use strict";

const city=makeCity();
planBlocks(city);
const index=new Map(city.roads.map((r,i)=>[r,i]));
const round=n=>Math.round(10*n)/10;

// Take two junctions per run. Use the same entry and exit for the paired traffic test.
function itinerary(road,i,reverse) {
  const a=reverse?road.b:road.a,b=otherEnd(road,a);
  const exits=node=>node.roads.filter(r=>r!==road);
  const before=exits(a)[i%exits(a).length];
  const after=exits(b)[Math.floor(i/3)%exits(b).length];
  return {roads:[before,road,after],nodes:[otherEnd(before,a),a,b,otherEnd(after,b)]};
}

function drivingLine({roads,nodes},traffic) {
  const path=[];
  let exit;
  const offset=r=>r.quiet?0:laneOffset(r);
  for(const [i,r] of roads.entries()) {
    const a=nodes[i],b=nodes[i+1],dir=lane(r,b);
    const reach=n=>n.bend?n.trim:Math.min(16,n.trim);
    const point=s=>({x:a.x+dir.x*s-dir.z*offset(r),z:a.z+dir.z*s+dir.x*offset(r)});
    let start=i ? exit ?? reach(a) : Math.max(r.length-115,r.length/2);
    if (!i && traffic) {
      // Avoid dropping the car on a vehicle at the start of the test.
      for(const delta of [0,-15,15,-30,30,-45,45]) {
        const s=start+delta;
        if (s<a.trim || s>r.length-b.trim) continue;
        if (traffic.cars.every(c=>distance(point(s),c)>11)) {start=s;break}
      }
    }
    const last=i===roads.length-1;
    const guide=b.guide?.from===r && b.guide.to===roads[i+1] ? b.guide : null;
    const next=roads[i+1],out=!last && lane(next,nodes[i+2]);
    const turn=last?0:Math.acos(clamp(dir.x*out.x+dir.z*out.z,-1,1));
    // On the inside of a hairpin the offset lanes can cross before the curve starts.
    const inset=last?0:(offset(r)+offset(next))*Math.tan(turn/2)/2;
    const tight=!last && !b.bend && dir.x*out.z>dir.z*out.x && inset>10;
    const h=tight?Math.min(b.trim,30):reach(b);
    const end=last?Math.min(r.length/2,115):r.length-(guide?.reach ?? h);
    for(let s=start;s<end;s+=3) path.push(point(s));
    exit=guide?.exit;
    if (guide) {
      for(let j=0;j<11;j++) path.push({...guide.point(j/11),limit:10});
      continue;
    }
    if (last) {
      path.push(point(end));
      break;
    }
    exit=h;
    const from=point(end),mid=point(r.length);
    const to={x:b.x+out.x*h-out.z*offset(next),z:b.z+out.z*h+out.x*offset(next)};
    const limit=Math.sqrt(13*h/Math.max(0.05,Math.tan(turn/2)));
    // Keep a useful lookahead through the tight part of an inside turn.
    const count=tight?120:2*h/3;
    for(let j=0;j<count;j++) {
      const t=j/count,v=1-t;
      const q={x:v*v*from.x+2*t*v*mid.x+t*t*to.x,z:v*v*from.z+2*t*v*mid.z+t*t*to.z,limit};
      if (!tight || !j || distance(path.at(-1),q)>=2.8 && distance(q,to)>1.4) path.push(q);
    }
  }
  return path;
}

function runDrive(id,trip,line,flow,fast,passing=false) {
  let lead,passes=0;
  const car={...newCar(fast===2?stage2:fast?stage1:stock),...line[0],speed:10,
    heading:Math.atan2(line[1].x-line[0].x,line[1].z-line[0].z)};
  locate(city,car);
  const events=[],samples=[];
  let j=0,keys,top=0,slow=0,braking=0,steering=0,edge=0,impeded=0,progress=0;
  let previous=0,lastWall=-1,lastTraffic=-1;
  function impact(kind,last) {
    if (car.time-last>0.5) events.push([kind,round(car.time),index.get(car.road),Math.round(car.along),round(car.impact)]);
    return car.time;
  }
  let end="timeout";
  const seconds=trip.roads.length===3?100:600;
  for(let tick=0;tick<120*seconds;tick++) {
    if (tick%4===0) {
      const old=j;
      while(j+1<line.length && distance(car,line[j+1])<=distance(car,line[j])) j++;
      if (j>old) progress=tick;
      if (j>=line.length-3 && distance(car,line.at(-1))<9) {end="finish";break}
      if (distance(car,line[j])>18) {end="off line";break}
      if (tick-progress>120*8) {end="stalled";break}
      let aim=line[Math.min(line.length-1,j+Math.round(3+car.speed*0.13))];
      if (passing) {
        const r=car.road,sign=Math.cos(car.heading-r.yaw)>0?1:-1;
        const to=sign>0?r.b:r.a,remaining=(sign>0?r.length-car.along:car.along)-to.trim;
        if (lead && (lead.road!==r || remaining<32 || r.length-lead.s-remaining-to.trim>10)) {
          if (remaining>=32) passes++;
          lead=null;
        }
        if (!lead && r.lane>=5 && !r.tram && remaining>155 && r.length-remaining-to.trim>48) {
          lead=flow.cars.find(c=>{
            const gap=remaining+to.trim+c.s-r.length;
            return c.road===r && c.to===to && gap>12 && gap<42 && c.speed<19 &&
              !flow.cars.some(o=>o!==c && o.road===r && o.to===to && Math.abs(o.s-c.s)<60);
          });
        }
        if (lead) {
          const shift=sign*(r.lane-1.25);
          aim={x:aim.x+r.uz*shift,z:aim.z-r.ux*shift};
        }
      }
      const error=Math.sin(Math.atan2(aim.x-car.x,aim.z-car.z)-car.heading)-0.1*car.yawRate;
      const turn=Math.abs(error)>0.024?Math.sign(error):0;
      let speed=car.road.temple?14:car.road.trail?23:27;
      if (fast) speed*=1.33;
      for(let m=j;m<Math.min(line.length,j+30);m++) {
        const limit=line[m].limit;
        if (limit) speed=Math.min(speed,Math.sqrt(limit*limit*(fast?1.48:1)+43*(m-j)));
      }
      if (flow) {
        const clear=speed,sin=Math.sin(car.heading),cos=Math.cos(car.heading);
        for(const c of flow.cars) {
          const x=c.x-car.x,z=c.z-car.z,along=x*sin+z*cos;
          if (c===lead || along<=0 || along>=48 || Math.abs(x*cos-z*sin)>=2.8) continue;
          const relative=c.speed*Math.cos(c.yaw-car.heading);
          if (relative>=0) speed=Math.min(speed,Math.max(1,relative+(along-14)*0.45));
        }
        if (speed<clear-1) impeded+=4;
      }
      if (turn && turn!==previous) steering++;
      previous=turn;
      keys={turn,gas:car.speed<speed,brake:car.speed>speed+0.8};
    }
    if (tick%600===0) samples.push([index.get(car.road),Math.round(car.along),Math.round(car.speed*3.6)]);
    let hit=car.hitTime;
    drive(city,car,keys);
    if (hit!==car.hitTime) lastWall=impact("wall",lastWall);
    if (flow) {
      hit=car.hitTime;
      advanceTraffic(flow,car);
      if (hit!==car.hitTime) lastTraffic=impact("traffic",lastTraffic);
    }
    top=Math.max(top,car.speed);
    if (car.speed<5) slow++;
    if (car.lift>0.06) edge++;
    if (keys.brake) braking++;
  }
  return {id,passes,nodes:trip.nodes.map(n=>n.id),roads:trip.roads.map(r=>index.get(r)),end,
    metres:round(car.s),seconds:round(car.time),top:round(top*3.6),slow:round(slow/120),
    brake:round(braking/120),following:round(impeded/120),kerb:round(edge/120),steering,
    last:[index.get(car.road),Math.round(car.along)],events,samples};
}

function drives(first,count) {
  const records=[];
  for(let i=first;i<first+count;i++) {
    const road=city.roads[i],flow=makeTraffic(city);
    const trip=itinerary(road,i,false),line=drivingLine(trip,flow);
    records.push(runDrive("C"+i,trip,line,null,false),runDrive("T"+i,trip,line,flow,false));
    const reverse=itinerary(road,i,true);
    const back=makeTraffic(city);
    records.push(runDrive("F"+i,reverse,drivingLine(reverse),null,true),
      runDrive("R"+i,reverse,drivingLine(reverse,back),back,false));
  }
  return records;
}

function journeys(compare=false) {
  const span=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
  const routes=[
    [214,208,94,93,92,91,50,49,48,47,46],
    [0,95,47,...span(72,78)],
    [15,...span(114,120),19,20],
    [208,216,...span(219,227),218],
    [...span(228,232),358,...span(352,357).reverse()],
    span(265,278),
    [...span(280,288),336],
    [336,...span(337,351),316,317,395,...span(396,403),395,328],
    [...span(289,317),328,...span(329,335)],
    [309,...span(404,418),312,313,314],
  ];
  if (compare) routes.push([357,358,232,231,230,229,240,235,234,43,20,19,18,17,16,15]);
  return routes.flatMap((ids,i)=>{
    if (compare && ![0,3,6,8,10].includes(i)) return [];
    const roads=ids.map(id=>city.roads[id]);
    const nodes=[roads[1].a.roads.includes(roads[0])?roads[1].a:roads[1].b];
    nodes.unshift(otherEnd(roads[0],nodes[0]));
    for (const r of roads.slice(1)) nodes.push(otherEnd(r,nodes.at(-1)));
    const trip={roads,nodes},flow=makeTraffic(city),line=drivingLine(trip,flow);
    if (compare) {
      if (i===10) return [runDrive("East",trip,line,flow,2)];
      return [runDrive("Pass"+i,trip,line,flow,false,i!==0)];
    }
    return [runDrive("JC"+i,trip,line,null,false),runDrive("JT"+i,trip,line,flow,false)];
  });
}

function trafficChecks() {
  const records=[];
  for(const i of [80,107,122,123,125,152,217,218,225,254]) {
    const trip=itinerary(city.roads[i],i,false),line=drivingLine(trip,makeTraffic(city));
    // At 2 s on 80 and 9 s on 125 a vehicle occupies the start.
    for (const delay of [i===80?3:2,5,i===125?12:9,15]) {
      const flow=makeTraffic(city),away={x:5000,z:5000};
      for(let tick=0;tick<120*delay;tick++) advanceTraffic(flow,away);
      records.push(runDrive("T"+i+"+"+delay,trip,line,flow,false));
    }
  }
  for(const i of [150,325]) {
    const trip=itinerary(city.roads[i],i,true),line=drivingLine(trip,makeTraffic(city));
    records.push(runDrive("R"+i+"clear",trip,line,null,false));
    for(const delay of [2,5,9,12]) {
      const flow=makeTraffic(city),away={x:5000,z:5000};
      for(let tick=0;tick<120*delay;tick++) advanceTraffic(flow,away);
      records.push(runDrive("R"+i+"+"+delay,trip,line,flow,false));
    }
  }
  return records;
}

JSON.stringify([...drives(0,city.roads.length),...journeys(),...trafficChecks()]);
