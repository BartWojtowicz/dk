"use strict";

const city = makeCity();
const blocks=planBlocks(city);
for(const [kind,street] of [["degrees","Kowloon City Road"],["culture","Salisbury Road"],
    ["square","Taikoo Place"],["fireboat","Island Eastern Corridor"],["summit","Lugard Drive"],
    ["pavilion","Lugard Drive"],["lookout","Peak Road"]]) {
  const site={...blocks.find(p=>p.kind===kind)};
  locate(city,site);
  const {road,offset}=site;
  const side=Math.sign(offset);
  if (site.viewHeight && road.lookout?.name!==site.name) throw Error("No camera for "+site.name);
  if (road.name!==street || ![road.coast,road.openSide,road.plaza?.side].includes(side)) {
    throw Error("Blocked view of "+kind+" from "+street);
  }
}
// Enclose the oval and the entrance canopy in one clearance circle.
const stadium=blocks.find(p=>p.kind==="stadium");
for(const road of city.roads) {
  const {a,ux,uz,length}=road;
  const s=clamp((stadium.x-a.x)*ux+(stadium.z-a.z)*uz,0,length);
  const gap=Math.hypot(stadium.x-a.x-s*ux,stadium.z-a.z-s*uz);
  if (gap<Math.max(stadium.w,stadium.d)/2+20+road.width+pavement) throw Error(road.name+" overlaps Kai Tak Stadium");
}
for(const lot of blocks) {
  if (lot.at) {
    const {road,along,d}=lot;
    if (road.site!==lot || along-d/2<road.a.trim || along+d/2>road.length-road.b.trim) {
      throw Error("No clear street frontage for "+lot.name);
    }
  }
  for(const i of [-0.5,0,0.5]) for(const j of [-0.5,0,0.5]) {
    const sample=lot.at ? lot.at((i+0.5)*lot.w,j*lot.d) : {x:lot.x+i*lot.w,z:lot.z+j*lot.d};
    locate(city,sample);
    const {road,along}=sample;
    const dx=sample.x-road.a.x-along*road.ux, dz=sample.z-road.a.z-along*road.uz;
    if (Math.hypot(dx,dz)<road.width+pavement) throw Error("Blocked pavement on "+road.name);
  }
}
// The runway and the industrial shore must stay on opposite sides of the channel.
for(const [x,z,land] of [[-2360,780,true],[-1030,2660,true],[-1150,2890,false],[-1470,2980,true]]) {
  if (inland(city,x,z)!==land) throw Error("Kowloon shoreline at "+x+","+z);
}
const eastern=city.roads.find(r=>r.name==="Eastern Harbour Crossing");
if (!eastern.a.roads.some(r=>r.district==="Quarry Bay") || !eastern.b.roads.some(r=>r.district==="Kwun Tong")) {
  throw Error("Eastern tunnel missed its approaches");
}

// The tunnel, western approach and island corridor must work without side streets.
for(const path of [
  [4,26,53,31,57,58,104,101,96,265,260],
  [85,89,67,28,132,29,30,31,32,33],
  [73,72,71,70,175,69,146,0,44,45,46,47,5,65,118,119,120,121,122,123]
]) {
  const end=city.nodes[path.at(-1)], last=city.nodes[path.at(-2)];
  const road=end.roads.find(r=>otherEnd(r,end)===last);
  routeTo(city,{road,s:road.length/2});
  for(let i=0;i<path.length-2;i++) {
    const node=city.nodes[path[i]], next=city.nodes[path[i+1]];
    if (node.toward!==next || Math.abs(node.metres-next.metres-distance(node,next))>0.001) {
      throw Error("Through route or distance changed at "+node.id);
    }
  }
}

for(const road of city.roads.filter(r=>r.coast===3)) {
  const centre=road.length/2;
  if (altitude(road,centre)>-12 || enclosure({road,along:centre})!==1 ||
      enclosure({road,along:road.a.trim+20}) || enclosure({road,along:road.length-road.b.trim-20}))
    throw Error("Tunnel cover does not follow the descent");
}

function pull(engine,kmh,boostTicks,ticks=120) {
  const {a,ux,uz,yaw}=eastern, speed=kmh/3.6;
  const c={...newCar(engine),x:a.x+350*ux,z:a.z+350*uz,heading:yaw,speed,nitro:1,spool:1,
    gear:1+engine.redline.filter(n=>speed>n).length};
  for(let i=0;i<ticks;i++) drive(city,c,{gas:true,boost:i<boostTicks,turn:0});
  return c;
}
for(const engine of [stock,stage1,stage2]) {
  const gain=(pull(engine,140,120).speed-pull(engine,140,0).speed)*3.6;
  if (gain<9 || gain>14) throw Error("Inconsistent nitrous thrust");
  const full=pull(engine,140,300,300);
  if (full.nitro || full.s-pull(engine,140,0,300).s<9) throw Error("Full tank acceleration failed for "+engine.id);
}
const pulse=pull(stage2,70,1);
if (Math.abs(pulse.nitro-0.92)>1e-6 || pulse.boosting || pull(stage2,320,120).nitro!==1) throw Error("Invalid nitrous use");
for(const hand of [true,false]) drive(city,pulse,{turn:0,gas:true,hand,boost:true});
if (pulse.boosting) throw Error("Blocked boost queued on release");
drive(city,pulse,{turn:0,gas:true});
drive(city,pulse,{turn:0,gas:true,boost:true});
pulse.pending=0.1;
const reserve=pulse.nitro;
contact(pulse,1,6,0);
if (pulse.boosting || pulse.pending || pulse.pulse) throw Error("Impact kept pending charge");
recoverCity(pulse);
if (pulse.nitro!==reserve) throw Error("Recovery spent stored charge");

// Full throttle from rest with no nitrous in the eastern tunnel.
for(const [engine,seconds,kmh] of [[stock,20,176],[stage1,20,272],[stage2,18,320]]) {
  const {a,ux,uz,yaw}=eastern;
  const car={...newCar(engine),x:a.x+30*ux,z:a.z+30*uz,heading:yaw,nitro:0};
  locate(city,car);
  for(let i=0;i<seconds*120;i++) drive(city,car,{gas:true,turn:0});
  if (car.road!==eastern || car.hitTime>=0 || car.gear!==5 || car.boosting ||
      Math.round(car.speed*3.6)!==kmh) throw Error("Tunnel speed test failed for "+engine.id);
  recoverCity(car);
  if (car.engine!==engine) throw Error("Recovery changed the tune");
}

// Change the destination after the climb. No old turn can survive the new search.
for(const name of ["Lotus Terrace","Ma Tau Kok Road","Tong Mi Road"]) {
  const road=city.roads.find(r=>r.name===name);
  routeTo(city,{road,s:road.length/2});
  for(const node of city.nodes) {
    const next=node.toward;
    if (!next) {
      if (node!==road.a && node!==road.b) throw Error("No route to "+name);
    } else if (node.metres<=next.metres || !node.roads.some(r=>otherEnd(r,node)===next)) {
      throw Error("Invalid turn to "+name);
    }
  }
}
// The route from the lower station must climb the trail and the stairs.
const station={...blocks.find(p=>p.kind==="cable")};
locate(city,station);
const buddha=blocks.find(p=>p.kind==="buddha");
const stairs={...buddha.entrance};
locate(city,stairs);
if (stairs.road.name!=="Buddha Steps" || stairs.along!==stairs.road.length || stairs.road.b.y<=stairs.road.a.y) throw Error("No road to the steps");
routeTo(city,{road:stairs.road,s:stairs.along});
if (station.road.name!=="Tat Tung Road") throw Error("Wrong station entrance");
let climb=station.road.b;
for(const r of city.west.filter(r=>r.trail)) {
  if (r.a!==climb || climb.toward!==r.b || r.b.y<=climb.y) throw Error("Broken trail at "+climb.id);
  climb=r.b;
}
if (climb.toward.toward!==stairs.road.a) throw Error("Trail missed the village");

// Each leg must advance clockwise around the statue until the drive returns to the steps.
for(const [front,street] of [[stairs.road.a,"Lotus Terrace"],[stairs.road.b,"Lotus Court"]]) {
  const lap=new Set([front]);
  let closed=false;
  for(const node of lap) for(const road of node.roads) {
    const next=otherEnd(road,node);
    const x=node.x-buddha.x,z=node.z-buddha.z;
    if (road.name!==street || z*(next.x-buddha.x)<=x*(next.z-buddha.z)) continue;
    if (next===front) closed=true;
    lap.add(next);
  }
  if (!closed) throw Error("Open summit drive on "+street);
}

// The market has two different ways back to the main climb.
const market={...blocks.find(p=>p.kind==="stilts").entrance};
locate(city,market);
routeTo(city,{road:market.road,s:market.along});
const forks=city.nodes.filter(n=>n.roads.some(r=>r.district==="Tai O") && n.roads.length===3);
if (market.road.name!=="Tai O Market Street" || forks.length!==2 ||
    forks.some(n=>n.toward.roads.every(r=>r.district!=="Tai O"))) throw Error("Disconnected market loop");

// Coasting downhill must carry more speed than coasting up the same stretch.
function coastPass(dir) {
  const road=city.west.find(r=>r.name==="Tung Chung Road"), s=road.length/2;
  const car={...newCar(),x:road.a.x+s*road.ux,z:road.a.z+s*road.uz,
    heading:road.yaw+(dir<0?Math.PI:0),speed:20};
  locate(city,car);
  for(let i=0;i<120;i++) drive(city,car,{turn:0});
  return car.speed;
}
if (coastPass(-1)-coastPass(1)<1) throw Error("No hill load");

// Check a full performance and the first seven minutes of the next one.
const cues=festivalScore(0).concat(festivalScore(1).filter(c=>c.t<420).map(c=>({...c,t:c.t+showLength})));
const phrases=new Set();
for(let i=0;i<cues.length;i++) {
  const cue=cues[i];
  const extent=cue.kind==="dragon"?26+53:Math.abs(cue.dz)+cue.r*1.07+8;
  if (extent>90 || !barges[cue.i]) throw Error("Burst outside its water clearance");
  if (i && cue.t-cues[i-1].t>7) throw Error("Gap in harbour display");
  if (cue.t>1760 || i && cue.t===cues[i-1].t) continue;
  let phrase="";
  for(let j=i;j<cues.length && cues[j].t<cue.t+40;j++) {
    const {t,kind,i:barge,hue}=cues[j];
    phrase+=Math.round((t-cue.t)*10)+kind+barge+hue;
  }
  if (phrases.has(phrase)) throw Error("Repeated harbour sequence");
  phrases.add(phrase);
}

// A railing can cross the carriageway even when the promenade wall is out of reach.
for(const road of city.roads.filter(r=>r.coast===3)) for(const {edge} of quays) {
  for(let i=1;i<edge.length;i++) {
    const [z,x]=edge[i-1],[v,u]=edge[i];
    for(let j=0;j<=32;j++) {
      const dx=mix(x,u,j/32)-road.a.x, dz=mix(z,v,j/32)-road.a.z;
      const s=clamp(dx*road.ux+dz*road.uz,0,road.length);
      if (Math.hypot(dx-road.ux*s,dz-road.uz*s)<road.width+pavement) throw Error("Railing in "+road.name);
    }
  }
}

// Allow for the spread of the outer shells on both sides of each barge.
const bridge=city.roads.find(r=>r.coast===2);
for(const [x,z] of barges) {
  const gap=Math.abs((x-bridge.a.x)*bridge.uz-(z-bridge.a.z)*bridge.ux);
  if (gap<bridge.width+pavement+90) throw Error("Fireworks cross the bridge");
  for(let i=0;i<36;i++) {
    const u=x+90*Math.sin(i*Math.PI/18), v=z+90*Math.cos(i*Math.PI/18);
    if (inland(city,u,v)) throw Error("Fireworks reach land");
    for(const {edge,inland} of quays) for(let j=1;j<edge.length;j++) {
      const [a,b]=edge[j-1], [c,d]=edge[j];
      if (v<a || v>c) continue;
      const bank=mix(b,d,(v-a)/(c-a));
      if ((u-bank)*(inland-bank)>0) throw Error("Fireworks cross the quay");
    }
  }
}
// Include the bow and stern when the ferry turns back at a pier.
for(const [x,z,u,v] of crossings) for(let i=0;i<=40;i++) {
  const boat={x:mix(x,u,i/40),z:mix(z,v,i/40)};
  if (barges.some(([x,z])=>Math.hypot(boat.x-x,boat.z-z)<110)) throw Error("Ferry passed under a burst");
  locate(city,boat);
  if (Math.abs(boat.offset)<boat.road.width+pavement+20) throw Error("Ferry reached the road");
  for(const p of blocks) {
    const dx=Math.max(0,Math.abs(boat.x-p.x)-p.w/2), dz=Math.max(0,Math.abs(boat.z-p.z)-p.d/2);
    if (Math.hypot(dx,dz)<20) throw Error("Ferry reached "+p.kind);
  }
}
for(const node of city.nodes) {
  const exits = new Set(node.roads.map(road=>otherEnd(road,node)));
  if (exits.size<2 || exits.size!==node.roads.length) throw Error("Invalid exits at "+node.id);
  for(const arc of node.corners) {
    // A folded kerb reverses the winding of the junction surface.
    let x, z;
    for(const p of arc) {
      const dx=p.x-node.x+pavement*p.nx, dz=p.z-node.z+pavement*p.nz;
      if (x!==undefined && !(z*dx>x*dz)) throw Error("Folded pavement at "+node.id);
      x=dx;
      z=dz;
    }
  }
}
const reachable = new Set([city.nodes[0]]);
for(const node of reachable) for(const road of node.roads) reachable.add(otherEnd(road,node));
if (reachable.size!==city.nodes.length) throw Error("Disconnected streets");

for(const r of city.roads) {
  for(const node of [r.a,r.b]) for(const d of [-r.width,r.width]) {
    const s=(node===r.a?1:-1)*node.trim;
    const dx=s*r.ux+d*r.uz,dz=s*r.uz-d*r.ux;
    const h=node.gx!==undefined?node.y+dx*node.gx+dz*node.gz:node.y;
    if (Math.abs(roadHeight(r,node.x+dx,node.z+dz)-h)>1e-6) throw Error("Step at "+r.name);
  }
  for(let s=0;s<r.length;s+=2) {
    const p={road:r,x:r.a.x+s*r.ux,z:r.a.z+s*r.uz};
    if (!(Math.abs(slopeAt(p,r.yaw))<(r.west?0.25:0.4))) throw Error("Invalid slope on "+r.name);
  }
}

// Both pavements must join the next corner without a step in the collision wall.
for(const road of city.roads) for(const side of [-1,1]) {
  const x = side*(road.width+pavement/2);
  for(const s of [road.a.trim,road.length/2,road.length-road.b.trim]) {
    const p = {x:road.a.x+road.ux*s+road.uz*x,z:road.a.z+road.uz*s-road.ux*x};
    locate(city,p);
    if (Math.abs(boundary(p).gap-pavement/2)>0.05) throw Error("Pavement gap on "+road.name);
  }
}

// Use the openings from the street mesh. Cross the kerb in both directions.
for(const road of city.roads) for(const {lo,hi,side,deck} of road.gates || []) {
  const s=(lo+hi)/2, d=side*road.width;
  const c={...newCar(),heading:road.yaw+side*Math.PI/2,speed:14,
    x:road.a.x+road.ux*s+road.uz*d,z:road.a.z+road.uz*s-road.ux*d};
  for(let i=0;i<96;i++) drive(city,c,{gas:true,turn:0});
  if (c.deck!==deck || c.hitTime>=0) throw Error("Blocked entrance on "+road.name);
  c.speed=-7;
  for(let i=0;i<240;i++) drive(city,c,{brake:true,turn:0});
  if (c.deck || c.hitTime>=0) throw Error("Blocked return to "+road.name);
}

// Pass between the Cultural Centre and Space Museum. Stop at the seawall.
const plaza={...newCar(),x:-565,z:464,heading:1.735,speed:20};
for(let i=0;i<800 && plaza.hitTime<0;i++) drive(city,plaza,{gas:true,turn:0});
if (!plaza.deck || plaza.hitTime<0 || plaza.x< -418 || plaza.x> -405) throw Error("Harbour drive failed");
recoverCity(plaza);
if (plaza.deck || Math.abs(plaza.offset)>2) throw Error("Promenade recovery failed");

const launch={...newCar(),x:-2,z:95};
for(let i=0;i<180;i++) drive(city,launch,{turn:0,gas:true,brake:true,boost:true});
if (launch.burnout!==1 || launch.speed || launch.s || launch.nitro!==0.6 || launch.drift) {
  throw Error("Burnout failed to hold the car");
}
for(let i=0;i<114;i++) drive(city,launch,{turn:1,gas:true});
if (launch.speed<9 || launch.slip<0.15 || !launch.drift) throw Error("Burnout did not lead into a slide");
recoverCity(launch);
if (launch.burnout) throw Error("Recovery retained wheelspin");

const straight=cityCar(city);
for(let i=0;i<405;i++) drive(city,straight,{gas:true,turn:0});
if (straight.deck || straight.hitTime>=0 || straight.offset>=0) throw Error("Blocked full throttle exit");

const start=cityCar(city), hotel=blocks.find(p=>p.kind==="degrees");
const opening=makeTraffic(city);
if (start.deck!==city.drive || distance(start,hotel)>23) throw Error("Start under the hotel canopy");
drive(city,start,{gas:true,turn:0});
recoverCity(start);
if (distance(start,city.drive.start)>0.01) throw Error("Driveway reset failed");
for(let i=0;i<740;i++) {
  const y=start.lift;
  drive(city,start,{gas:i<205 || i>520,turn:i>=525 && i<645?1:0});
  advanceTraffic(opening,start);
  if (Math.abs(start.lift-y)>0.025) throw Error("Step in the driveway");
}
if (start.hitTime>=0 || start.deck || start.offset<=0 || start.s<65) throw Error("Blocked departure from the hotel");
const left={...start};
recoverCity(start);
if (start.deck || Math.abs(start.offset)>2) throw Error("Road reset failed");

for(let i=740;i<1370;i++) {
  drive(city,left,{gas:i<840 || i>1110,brake:i>=840 && i<979,turn:i>=1220 && left.heading>0.68?-1:0});
  advanceTraffic(opening,left);
}
if (left.hitTime>=0 || left.road.name!=="To Kwa Wan Road" || left.offset>=0) throw Error("Blocked first left towards Tsim Sha Tsui");

// Start the approach far enough back to build up speed for a drift.
const {a,ux,uz,yaw}=start.road;
Object.assign(start,newCar(),{heading:yaw,x:a.x+ux*49-uz*7.4,z:a.z+uz*49+ux*7.4});
const driftTraffic=makeTraffic(city);
for(let i=0;i<600;i++) {
  drive(city,start,{gas:true,turn:0});
  advanceTraffic(driftTraffic,start);
}
// Brake for the first junction, then power out of the turn.
for(let i=600;i<1200;i++) {
  const brake=i>=720 && i<805;
  drive(city,start,{gas:!brake,brake,turn:i>=886 && start.heading> -2.43?-1:0,hand:i>=886 && i<905});
  advanceTraffic(driftTraffic,start);
}
if (start.hitTime>=0 || start.road.name!=="Prince Edward Road" || start.longest<15 || start.speed<27) {
  throw Error("Cannot drift onto Prince Edward Road");
}

for(const side of [-1,1]) {
  const car = Object.assign(newCar(),{speed:26,x:side*8.6,z:68,heading:side*0.34});
  let peak=0;
  for(let i=0;i<230;i++) {
    const y = car.lift;
    drive(city,car,{gas:true,turn:i>=32 && i<134 ? -side : 0});
    if (car.impact || Math.abs(car.lift-y)>0.025) throw Error("Kerb caused an impact");
    peak = Math.max(peak,car.lift);
  }
  if (peak<0.13 || car.lift>0.01 || car.speed<25) throw Error("Failed to mount and leave pavement");
}

// Release the wheel on the approach, then compare three exits onto Harbour Bridge.
const diagonal = {...newCar(),x:-1.7,z:95,speed:30,heading:0.14};
locate(city,diagonal);
for(let i=0;i<120;i++) drive(city,diagonal,{gas:true,turn:0});
if (Math.abs(diagonal.heading-0.14)>0.001) throw Error("City steered towards the street");

function bridgeSlide(counterTicks) {
  const car = {...newCar(),x:-1.7,z:286,speed:23,gear:3};
  locate(city,car);
  for(let i=0;i<222;i++) {
    const turn=i<132 ? -1 : i<132+counterTicks ? 1 : 0;
    drive(city,car,{gas:true,turn,hand:i<24});
  }
  if (car.hitTime>=0 || car.longest<30) throw Error("Bridge drift failed");
  return car;
}
const hold=bridgeSlide(0), trim=bridgeSlide(12), catchSlide=bridgeSlide(24);
if (!(hold.slip<-0.16 && hold.slip<trim.slip && trim.slip<catchSlide.slip &&
      hold.pending>0 && catchSlide.banked>0)) throw Error("Drift exit ignored countersteer");

if (catchSlide.driftResult.gain<0.17 || catchSlide.driftResult.gain>0.18) throw Error("Bridge drift charge failed");

// Reverse twice, first with sustained steering and then with a short handbrake tap.
const chain = {...newCar(),x:0,z:125,speed:25,heading:-0.21,gear:2,nitro:0};
locate(city,chain);
for (let i=0;i<252;i++) {
  const turn = i<24 ? 1 : i<90 ? 0 : i<132 ? -1 : i<168 ? 0 : i<186 ? 1 : 0;
  const {drift,nitro,slip} = chain;
  drive(city,chain,{turn,gas:true,hand:i<24 || (i>=168 && i<177)});
  if (i<90) continue;
  if (chain.drift<drift || chain.banked || chain.hitTime>=0) throw Error("Broken drift chain");
  if (Math.abs(chain.slip)<=0.1 && (chain.drift!==drift || chain.nitro!==nitro)) throw Error("Scored a straight line");
  if (Math.abs(chain.slip-slip)>0.025 || Math.abs(chain.roll)>0.11) throw Error("Abrupt weight transfer");
  if (i===167 && chain.slip>-0.18) throw Error("Opposite lock did not reverse the slide");
}
if (chain.slip<0.18 || chain.drift<35) throw Error("Handbrake did not link the next drift");

const wide = {...newCar(),x:0,z:125,speed:25,heading:-1.05,gear:2,nitro:0};
locate(city,wide);
for (let i=0;i<370;i++) {
  const {drift,pending}=wide;
  drive(city,wide,{turn:i<152?1:i<218?-1:0,gas:true,hand:i<152});
  if (i===152 && wide.slip<0.65) throw Error("Did not reach a wide slide");
  if (i<300 && (wide.drift<drift || wide.pending<pending || wide.nitro)) throw Error("Split a wide drift");
  if (i===192 && wide.drift<=drift) throw Error("Countersteer paused the drift");
}
if (wide.drift || wide.longest<60 || wide.nitro<0.37 || wide.nitro>0.38 || wide.driftResult.gain!==wide.nitro) throw Error("Wide drift exit failed");

// Link ten slides in the tunnel with the same inputs on each tune.
for(const [engine,target] of [[stock,180],[stage1,320],[stage2,500]]) {
  const {a,ux,uz,yaw}=eastern;
  const car={...newCar(engine),x:a.x+200*ux,z:a.z+200*uz,heading:yaw-.08,speed:32,gear:3,nitro:0};
  locate(city,car);
  for(let i=0;i<1140 && !car.driftResult;i++) {
    const turn=i<1080 && i%108<24 ? (i%216<108?1:-1) : 0;
    drive(city,car,{gas:i<1080,turn,hand:i<1080 && i%108<20});
    if (car.drift && (car.nitro || (car.pending===1)!==(car.drift>=target))) throw Error("Wrong drift threshold for "+engine.id);
  }
  if (car.hitTime>=0 || car.nitro!==1 || car.driftResult.gain!==1) throw Error("Full drift charge failed for "+engine.id);
}

const wall = Object.assign(newCar(),{speed:30,x:10,z:140,heading:1.55});
for(let i=0;i<180;i++) {
  const before = wall.heading;
  drive(city,wall,{gas:true,turn:0});
  if (wall.x>14.3 || Math.abs(wall.heading-before)>0.09) throw Error("Wall snap or penetration");
}
if (wall.hitTime<0 || wall.speed<3) throw Error("Wall contact or release failed");

const parked = {x:-3,z:120,speed:0,yaw:0};
const graze = {...newCar(),x:-0.65,z:117,speed:13,heading:-0.16};
locate(city,graze);
let impacts=0;
for(let i=0;i<96;i++) {
  drive(city,graze,{gas:true,turn:0});
  hitTraffic(graze,parked,graze.x-parked.x,graze.z-parked.z);
  if (graze.hitTime===graze.time) impacts++;
}
if (impacts!==1 || graze.z<126) throw Error("Traffic scrape trapped the car");

const traffic = makeTraffic(city);
const driver = newCar();
for(const t of traffic.cars) {
  const offset = (t.x-t.to.x)*Math.cos(t.yaw)-(t.z-t.to.z)*Math.sin(t.yaw);
  if (t.s<0 || t.s>t.road.length) throw Error("Traffic started outside "+t.road.name);
  if (t.road.quiet) throw Error("Traffic on "+t.road.name);
  if (offset>=0) throw Error("Traffic must keep left");
}
// The marked turn at the stadium must start and finish in the left lane.
const guide=city.nodes[117].guide;
for(const [t,r,s] of [[0,guide.from,guide.reach],[1,guide.to,guide.exit]]) {
  const p=guide.point(t),dir=lane(r,t?r.a:r.b);
  const x=p.x-r.b.x,z=p.z-r.b.z;
  if (Math.abs(x*dir.z-z*dir.x+laneOffset(r))>0.01 || Math.abs(x*r.ux+z*r.uz+s)>0.01)
    throw Error("Kai Tak guide misses "+r.name);
}
const taxi = traffic.cars[0];
driver.speed = 35;
driver.x = taxi.x;
driver.z = taxi.z-5;
for(let i=0;i<6;i++) {
  drive(city,driver,{turn:0,gas:true});
  advanceTraffic(traffic,driver);
}
if (!driver.impact || driver.speed>30 || !taxi.speed) throw Error("Traffic collision failed");
if (driver.pass) throw Error("Contact earned a pass");
const beforeRecovery=driver.time;
recoverCity(driver);
if (driver.time!==beforeRecovery || driver.ghostUntil<=driver.time) throw Error("Recovery protection failed");
if (driver.impact || driver.speed || Math.abs(driver.offset)>2) throw Error("Recovery failed");

const pass = newCar();
pass.x = taxi.x+2.6;
pass.z = taxi.z-5;
pass.speed = 40;
for(let i=0;i<100;i++) {
  drive(city,pass,{turn:0,gas:true});
  advanceTraffic(traffic,pass);
}
if (!pass.pass || traffic.passes!==1 || pass.impact || pass.nitro!==0.7) throw Error("Clean traffic pass failed");

// Follow a single tram through both termini and every junction.
const tram=makeTraffic(city).cars.find(t=>t.tram);
const service={cars:[tram],tick:0};
const line=new Set();
let changes=0;
for(let i=0;i<120*1100 && changes<2;i++) {
  const {road,to,x,z}=tram;
  advanceTraffic(service,driver);
  if (!tram.road.tram || Math.hypot(tram.x-x,tram.z-z)>0.1) throw Error("Tram left its track");
  if (road===tram.road && to!==tram.to) changes++;
  line.add(road);
}
if (changes!==2 || line.size!==city.roads.filter(r=>r.tram).length) throw Error("Incomplete tram service");
const bumper={...newCar(),heading:tram.yaw,speed:30};
hitTraffic(bumper,tram,-7*Math.sin(tram.yaw),-7*Math.cos(tram.yaw));
if (!bumper.impact || bumper.speed>=20 || tram.speed) throw Error("Tram bumper contact");

// Run one vehicle around each bus line, including the return to its first street.
const lines=new Set();
for(const bus of makeTraffic(city).cars) {
  if (!bus.line || lines.has(bus.line)) continue;
  lines.add(bus.line);
  const route={cars:[bus],tick:0}, start=bus.road;
  const seen=new Set();
  for(let i=0;i<120*1250;i++) {
    const {x,z,road,to}=bus;
    advanceTraffic(route,{x:5000,z:5000});
    if (road.west && road===bus.road && bus.to!==to && distance(bus,to)<to.trim) {
      throw Error("Minibus turned in the junction at "+to.id);
    }
    if (Math.hypot(bus.x-x,bus.z-z)>0.16) throw Error("Bus jumped at "+road.name);
    seen.add(road);
    if (road!==start && bus.road===start && seen.size===bus.line.length) break;
  }
  if (bus.road!==start || bus.line.some(r=>!seen.has(r))) throw Error("Incomplete bus line");
  const car={...newCar(),heading:bus.yaw,speed:30};
  const gap=bus.model===6?7:5.2;
  hitTraffic(car,bus,-gap*Math.sin(bus.yaw),-gap*Math.cos(bus.yaw));
  if (!car.impact || car.speed>=30) throw Error("Missed bus bumper");
}
if (lines.size!==5) throw Error("Missing bus service");
