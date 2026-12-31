"use strict";

function roadPoint(road,s,name=road.name) {
  return {road,s,name,x:road.a.x+road.ux*s,z:road.a.z+road.uz*s};
}

let gate, eventTarget, route=[], routeStart, routeTail, markerOrder;
function plotPath(points) {
  route=points;
  routeTail=0;
  for(let i=2;i<points.length;i++) routeTail+=distance(points[i-1],points[i]);
  if (!route.length) el("mini-route").setAttribute("d","");
}

function navigate(target) {
  markSite(gate?.site,"selected",false);
  gate=target;
  eventTarget=drivingEvents.find(event=>event.start===gate);
  el("mini-goal").setAttribute("display",gate?"inline":"none");
  markSite(gate?.site,"selected",true);
  markerOrder=gate?.site?[gate.site,...sights.filter(p=>p!==gate.site)]:sights;
  el("walk").setAttribute("d",gate?.site?"M"+atlasPoint(gate)+"L"+atlasPoint(gate.site):"");
  routeStart=null;
  plotPath([]);
  if (target && !race) routeTo(city,target);
}

function directions({road,along}=car) {
  if (road===gate.road) return gate;
  if (road.a.toward===road.b) return road.b;
  if (road.b.toward===road.a) return road.a;
  const weight=routeWeight(road);
  return road.a.cost+along*weight < road.b.cost+(road.length-along)*weight ? road.a : road.b;
}

function routeLine() {
  if (!gate) return;
  if (race) {
    const leg=course.legs[car.next], path=leg.path;
    const progress=junctionProgress(leg,car);
    const i=path.findIndex(p=>junctionProgress(leg,p)>progress);
    const start=path[i] || course.gates[car.next];
    if (start!==routeStart) {
      routeStart=start;
      const ahead=i<0?[]:path.slice(i);
      plotPath([car,...ahead,...course.legs.slice(car.next+1,-1).map(section=>section.b),course.finish]);
    }
    return;
  }
  const start=car.deck || directions();
  if (start===routeStart) return;
  routeStart=start;
  const points=[car];
  let next=start;
  if (car.deck) {
    let origin,nearest=Infinity;
    for(const road of city.roads) for(const entry of road.gates || []) {
      if (entry.deck!==car.deck) continue;
      const p=roadPoint(road,(entry.lo+entry.hi)/2);
      const gap=distance(car,p);
      if (gap<nearest) {
        nearest=gap;
        origin={...p,along:p.s};
      }
    }
    points.push(origin);
    next=directions(origin);
  }
  for(let p=next;p && p!==gate;p=p.toward) points.push(p);
  points.push(gate);
  plotPath(points);
}

function tripText() {
  if (!gate) return "Choose a destination";
  if (race && offCourse(course,car)) {
    const point=recoveryPoint(course,car);
    const remaining=sprintRemaining(course,{...point,next:car.next});
    return "R to checkpoint · "+(remaining/1000).toFixed(1)+" km";
  }
  const m=distance(car,route[1])+routeTail;
  if (eventTarget && state==="running") {
    if (atEvent()) return padInput?"Arrived · ↑ to join":"Arrived · Enter to join";
    if (m<100 && car.road===gate.road) {
      if ((gate.s-car.along)*Math.cos(car.heading-car.road.yaw)<0) return "Turn back · "+gate.name;
      if (car.speed>8 && m<car.speed+car.speed**2/24+12) return "Brake · Start in "+Math.round(m)+" m";
    }
  }
  return gate.name+"  ·  "+(m<1000?Math.round(m/10)*10+" m":(m/1000).toFixed(1)+" km");
}

function atEvent() {
  if (car.deck) return;
  return drivingEvents.find(c=>(!eventTarget || c===eventTarget) && car.road===c.start.road && distance(car,c.start)<=12);
}

function checkPin() {
  if (eventTarget) return;
  if (gate && !car.deck && distance(car,gate)<22 && Math.abs(roadHeight(car.road,car.x,car.z)-altitude(gate.road,gate.s))<6) {
    car.arrived=gate.name;
    car.arrivedAt=car.time;
    navigate(null);
  }
}

const driveLog={segments:[],drift:0,speed:0};
const segmentKey=({a,b})=>Math.min(a.id,b.id)+"-"+Math.max(a.id,b.id);

function restoreExploration() {
  const saved=localStorage.getItem("dustline.log");
  if (!saved) return;
  const {segments,drift,speed,roads}=JSON.parse(saved);
  driveLog.drift=drift;
  driveLog.speed=speed;
  // Convert the original road indices once. Each row gives the old range and its new start.
  if (roads) {
    const visited=new Set(roads);
    const ranges=[
      [0,60,0],[60,79,61],[80,84,83],[85,85,81],[87,97,88],[100,102,100],
      [103,103,104],[106,107,105],[110,137,107],[139,158,135],[160,170,155],
      [171,177,165],[178,178,173],[179,179,173],[180,180,172],[181,181,175],[182,182,175],
      [184,201,176],[201,206,194],[206,210,200],[212,253,207],[258,258,174],
      [265,381,249],[384,384,366],[386,413,367]
    ];
    for(const [first,last,start] of ranges) for(let i=first;i<=last;i++) {
      if (visited.has(i)) city.roads[start+i-first].visited=true;
    }
    driveLog.segments=city.roads.filter(r=>r.visited).map(segmentKey);
  } else {
    driveLog.segments=segments;
    const visited=new Set(segments);
    for(const r of city.roads) r.visited=visited.has(segmentKey(r));
  }
  const current=JSON.stringify(driveLog);
  if (saved!==current) localStorage.setItem("dustline.log",current);
}

function logDrive() {
  const {road,along}=car;
  // Passing the middle counts. Cutting across a junction does not.
  if (!car.deck && !road.visited && Math.abs(along-road.length/2)<2 && car.s>2) {
    road.visited=true;
    driveLog.segments.push(segmentKey(road));
  }
}

function saveLog() {
  if (state==="menu") return;
  driveLog.drift=Math.max(driveLog.drift,Math.floor(car.longest));
  driveLog.speed=Math.max(driveLog.speed,topSpeed);
  localStorage.setItem("dustline.log",JSON.stringify(driveLog));
}

function nearestSight(pos,range) {
  let nearest;
  for(const p of sights) {
    const d=distance(pos,p);
    if (d>=range) continue;
    nearest=p;
    range=d;
  }
  return nearest;
}

function mapRivals(scale,cs,sn) {
  const placed=[];
  for(const bot of race.rivals) {
    const icon=rivalIcons[bot.model];
    const dx=(bot.x-car.x)*scale,dz=(bot.z-car.z)*scale;
    const u=cs*dx-sn*dz,v=-sn*dx-cs*dz;
    const show=!bot.finish && Math.hypot(u,v+26)<92;
    icon.setAttribute("display",show?"inline":"none");
    if (!show) continue;
    // Keep labels clear of the player and each other. A line marks the actual position.
    const angle=Math.atan2(v,u), radius=Math.max(29,Math.hypot(u,v));
    let a,b;
    for(const offset of [0,1,-1,2,-2]) {
      const h=angle+offset*24/radius;
      const x=radius*Math.cos(h), y=radius*Math.sin(h)+26;
      const fit=Math.min(1,81/Math.hypot(x,y));
      a=x*fit;
      b=y*fit-26;
      if (!placed.some(p=>Math.hypot(a-p.a,b-p.b)<21)) break;
    }
    placed.push({a,b});
    icon.setAttribute("transform","translate("+(100+a)+" "+(126+b)+")");
    const line=icon.querySelector("line");
    line.setAttribute("x2",u-a);
    line.setAttribute("y2",v-b);
  }
}

function updateMap() {
  const degrees = 180/Math.PI;
  const scale=0.405-0.145*clamp((car.speed-14)/38,0,1);
  el("mini-route").parentElement.setAttribute("stroke-width",8/scale);
  el("route-core").setAttribute("stroke-width",4.6/scale);
  el("dots").parentElement.setAttribute("stroke-width",6.5/scale);
  el("cars").setAttribute("stroke-width",3.6/scale);
  let dots = "";
  const reach=(126/scale)**2;
  for(const t of flow.cars) {
    if (!t.rival && (t.x-car.x)**2+(t.z-car.z)**2<reach) dots+="M"+Math.round(t.x)+","+Math.round(-t.z)+"h0.1";
  }
  el("dots").setAttribute("d",dots);
  const yaw=car.heading-car.slip, cs=Math.cos(yaw), sn=Math.sin(yaw);
  const x=car.x, z=car.z;
  el("streets").setAttribute("transform","translate(100 126) scale("+scale+") rotate("+(-yaw*degrees)+") translate("+(-x)+" "+z+")");
  el("compass").setAttribute("transform","translate("+(100-89*cs)+" "+(100+89*sn)+")");
  el("pointer").setAttribute("transform","rotate("+(car.slip*degrees)+")");
  // Only draw the remaining route up to its first exit from the dial.
  if (route.length) {
    let path="M"+atlasPoint(car);
    for(let i=1;i<route.length;i++) {
      const p=route[i];
      path+="L"+atlasPoint(p);
      if ((p.x-x)**2+(p.z-z)**2>reach) break;
    }
    el("mini-route").setAttribute("d",path);
  }
  if (gate) {
    const goal=el("mini-goal");
    const dx=(gate.x-x)*scale, dz=(gate.z-z)*scale;
    goal.setAttribute("transform","translate("+(100+cs*dx-sn*dz)+" "+(126-sn*dx-cs*dz)+")");
  }
  if (race) return mapRivals(scale,cs,sn);
  // Draw badges in screen space so their symbols stay upright through a drift.
  const visible=[];
  for(const p of markerOrder) {
    const dx=(p.x-x)*scale,dz=(p.z-z)*scale;
    const u=cs*dx-sn*dz, v=-sn*dx-cs*dz;
    const show=u*u+(26+v)**2<83**2 && u*u+v*v>23**2 &&
      !visible.some(q=>distance(q,p)*scale<21);
    if (show!==p.shown) {
      p.marker.setAttribute("display",show?"inline":"none");
      p.shown=show;
    }
    if (show) {
      visible.push(p);
      p.marker.setAttribute("transform","translate("+(100+u)+" "+(126+v)+")");
    }
  }
}

function cityHud() {
  routeLine();
  const {road}=car;
  const level = Math.round(roadHeight(road,car.x,car.z));
  const sight = nearestSight(car,215);
  display("district-name",car.deck && !car.deck.start?"Victoria Harbour":road.district+(level>35?" · "+level+" m":""));
  display("street",car.deck?.name || road.name);
  const arrived=car.time-car.arrivedAt<3;
  let nearby=gate?tripText():sight && sight.name!==car.deck?.name?"Near "+sight.name:padInput?"View / Map":"Tab / Map";
  if (arrived && !gate) nearby="Arrived  ·  "+car.arrived;
  const lookout=car.deck?.lookout?.name || car.road.lookout?.name || ((car.road.temple || car.road.name==="Lotus Terrace") && "Tian Tan Buddha");
  el("look").hidden=!lookout || !!race || !!challenge?.result || (car.deck?.lookout && Math.abs(car.speed)>6) || arrived || keys.has("KeyB") || keys.has("KeyL");
  if (!el("look").hidden && !gate) nearby="";
  el("nearby").hidden=!nearby;
  display("nearby",nearby);
  if (!el("look").hidden) display("look",(padInput?"Hold RB":"Hold L")+" to view"+(gate?.name===lookout?"":" "+lookout));
}
