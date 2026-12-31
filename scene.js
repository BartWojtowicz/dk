"use strict";

function createScene(canvas,city) {
  const gfx = renderer(canvas);
  const assemble = build=>({body:gfx.upload(bodywork(build)),wheel:gfx.upload(wheel(build))});
  const builds=new Map();
  function modelFor(kit) {
    if (!builds.has(kit)) builds.set(kit,assemble(kit));
    return builds.get(kit);
  }
  let player, rivals, glow, interior;
  function tune(kit) {
    if (interior) {
      gfx.remove(interior.mesh);
      gfx.remove(interior.rim);
      interior=null;
    }
    player = modelFor(kit);
    rivals=kits.filter(other=>other!==kit);
    player.paint=kit.paint;
    glow = rgb(kit.glow);
  }

  const tails = [false,true].map(on=>gfx.upload(tailPanel(on)));
  const glowMesh = new Mesh();
  for (const i of [-1,1]) {
    halo(glowMesh,[i*0.766,0.744,-2.385],0xff1708,40);
    halo(glowMesh,[i*0.457,0.744,-2.385],0xff2010,40);
    halo(glowMesh,[i*0.652,0.65,2.334],0xc6f4ff,60);
    halo(glowMesh,[i*0.652,0.65,2.334],0xc6f4ff,40);
  }
  const lamps = gfx.upload(glowMesh);
  const jets = new Mesh();
  for (const x of [-0.608,0.608]) {
    const tip = [x,0.17,-3.04];
    jets.tri([x-0.082,0.18,-2.43],[x+0.082,0.18,-2.43],tip,0x77deff);
    jets.tri([x,0.1,-2.43],[x,0.26,-2.43],tip,0xb3ffff);
    halo(jets,[x,0.18,-2.53],0x389cff);
  }
  const exhaust = gfx.upload(jets);
  const debris = new Mesh(), rand = randomSource(91);
  for (let i=0;i<24;i++) {
    const x = rand()*0.9-0.45, y = rand()*0.67, z = -rand()*2.2;
    debris.tri([x,y,z],[x,y+0.018,z],[x*1.25,y+0.08,z-0.2-rand()*0.54],i%3 ? 0xff922b : 0xffed96);
  }
  const sparks = gfx.upload(debris);
  const mist = new Mesh();
  for(const side of [-1,1]) for(let i=0;i<8;i++) {
    halo(mist,[side*0.89+0.22*(rand()-0.5),0.05+rand()*0.22,-axle-(i+rand())*0.4],0xa7bdd1,30);
  }
  const sprayCloud = gfx.upload(mist);
  const lights=new Mesh();
  const mountains=gfx.upload(ridges());
  const {tiles,shore}=cityscape(city.blocks,lights);
  let pavingEye, pavingModel;
  function uploadTile({mesh,range}) {
    const v=mesh.data;
    let left=Infinity, right=-Infinity, near=Infinity, far=-Infinity;
    for(let i=0;i<v.length;i+=8) {
      left=Math.min(left,v[i]); right=Math.max(right,v[i]);
      near=Math.min(near,v[i+2]); far=Math.max(far,v[i+2]);
    }
    const x=(left+right)/2, z=(near+far)/2;
    let r2=0;
    for(let i=0;i<v.length;i+=8) r2=Math.max(r2,(v[i]-x)**2+(v[i+2]-z)**2);
    return {x,z,range,radius:Math.sqrt(r2),model:gfx.upload(mesh)};
  }
  const blocks=Array.from(tiles,uploadTile);
  const ground=shore.concat(harbourWater(city)).map(mesh=>uploadTile({mesh}));
  const buddha=city.blocks.find(p=>p.kind==="buddha");
  const west=lantauScenery(city,lights).map(({mesh,...bounds})=>({...bounds,model:gfx.upload(mesh)}));
  const ropes=new Mesh(), line=cableway(ropes,lights), cabin=gfx.upload(gondola());
  west.push({x:-560,z:-4070,radius:630,model:gfx.upload(ropes)});
  const aircraft=new Mesh();
  for(const d of [-1,1]) halo(aircraft,[d*13,0,0],d>0?0x53ff8c:0xff2612,60);
  halo(aircraft,[0,0,4],0xe9f9ff,70);
  const approachLights=gfx.upload(aircraft);
  const beacons=gfx.upload(lights);
  const water=gfx.upload(openWater()), ferry=gfx.upload(ferryBoat()), wake=gfx.upload(ferryWake());
  const junk=gfx.upload(sailingJunk());
  const fireworks = harbourShow(gfx);
  function shadow(w,h) {
    const mesh=new Mesh();
    const patch=(x,z)=>[x*w,0.03,z*h,95+x,z];
    mesh.quad(patch(-1,-1),patch(1,-1),patch(1,1),patch(-1,1),0x000108);
    return gfx.upload(mesh);
  }
  const contactShadow=shadow(1.52,2.85), longShadow=shadow(1.76,6.21), vanShadow=shadow(1.54,3.8);
  function raceMarker(start) {
    const mesh=new Mesh();
    if (start) {
      const point=(i,r,h)=>[r*Math.sin(i*Math.PI/48),h,r*Math.cos(i*Math.PI/48)];
      for(let i=0;i<96;i++) {
        mesh.quad(point(i,11.5,.08),point(i,12,.08),point(i+1,12,.08),point(i+1,11.5,.08),0xffbd36);
        if (i%4) mesh.quad(point(i,12,.15),point(i,12,.6),point(i+1,12,.6),point(i+1,12,.15),0xffd668);
      }
    }
    const w=start?4:8;
    const h=start?4:6;
    for(const side of [-w,w]) mesh.box(side,h/2,0,.26,h,.26,0xffbb27);
    mesh.box(0,h,0,w*2,.18,.26,0xffbb27);
    for(let i=-2*w;i<2*w;i++) {
      mesh.box(i/2+.25,h+.35+Math.abs(i%2)*.5,0,.5,.5,.16,0xfff7ce);
    }
    if (!start) mesh.box(0,.06,0,w*2,.04,.65,0xffce63);
    return gfx.upload(mesh);
  }
  const startArch=raceMarker(true), finishArch=raceMarker(false);
  const chevrons=new Mesh();
  for(const x of [-4,0,4]) for(const side of [-1,1]) {
    const edge=(u,v)=>[x+u,side*v,0];
    chevrons.quad(edge(0,0),edge(1.6,0),edge(0,2),edge(-1.6,2),0xffb529);
  }
  const arrows=gfx.upload(chevrons);
  const paint=new Mesh(), flag=new Mesh();
  for(const side of [-1,1]) {
    const x=side*1.9;
    paint.quad([0,0,2],[x,0,-.6],[x,0,-2],[0,0,.6],0xffbe38);
  }
  flag.box(0,2.7,0,.35,5.4,.35,0xffb529);
  flag.box(0,5.8,0,.45,.6,.45,0xfff5c2);
  const trail=gfx.upload(paint), post=gfx.upload(flag);
  function trafficModel({mesh,lights}) {
    return {body:gfx.upload(mesh),lights:gfx.upload(lights)};
  }
  const traffic=[0,1,2,3,4,5].map(i=>trafficModel(i<4?civilian(i):doubleDecker(i===4)));
  const buses=Object.fromEntries([...Object.keys(busLines),"peak","23 Ngong Ping"].map(board=>[board,trafficModel(bus(board))]));
  // Keep the last two seconds of rear tyre marks in one small circular buffer.
  const rubber=new Float32Array(128*12*8);
  const tracks=gfx.upload({data:rubber});
  let cursor, previous, lastMark;
  function tyreMarks(car,pos,slope) {
    if (!(car.drift || car.burnout && car.speed>0) || car.lift>=0.01 || car.impact) previous=null;
    else if (!previous || car.time-previous.time>=1/60) {
      const sin=Math.sin(car.heading),cos=Math.cos(car.heading);
      const rear={x:pos.x-axle*sin,z:pos.z-axle*cos,y:pos.y-axle*slope+0.037,
        sin,cos,time:car.time,strength:clamp(Math.abs(car.slip)*2,car.burnout,1)};
      if (previous) {
        const vertex=(p,side,t)=>{
          const x=0.89*side+t*0.18;
          rubber[cursor++]=p.x+p.cos*x;
          rubber[cursor++]=p.y;
          rubber[cursor++]=p.z-p.sin*x;
          rubber[cursor++]=p.strength;
          cursor+=2;
          rubber[cursor++]=33.5+t;
          rubber[cursor++]=p.time;
        };
        for(const side of [-1,1]) {
          vertex(previous,side,-1); vertex(previous,side,1); vertex(rear,side,1);
          vertex(previous,side,-1); vertex(rear,side,1); vertex(rear,side,-1);
        }
        cursor%=rubber.length;
        lastMark=car.time;
        gfx.update(tracks,rubber);
      }
      previous=rear;
    }
    if (car.time-lastMark<2.6) gfx.draw(tracks,[0,0,0],[0,0,0],0.88,0);
  }

  const smoke = new Float32Array(24*2*6*8);
  const clouds = gfx.upload({data:smoke});
  let puff, emitted;
  function tyreSmoke(car,pos,slope) {
    const dust=car.road.trail && car.speed>8;
    const intensity=dust?-Math.min(0.7,car.speed*0.018):car.burnout;
    if (Math.abs(intensity)>0.08 && car.time-emitted>=0.07) {
      emitted=car.time;
      const sin=Math.sin(car.heading), cos=Math.cos(car.heading);
      for(const side of [-1,1]) {
        const x=pos.x-axle*sin+side*0.89*cos, z=pos.z-axle*cos-side*0.89*sin;
        const direction=car.heading+side*(1.9+rand()*0.8);
        for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]) {
          smoke.set([x,pos.y-axle*slope+0.16,z,emitted,intensity,direction,25+u,v],puff);
          puff+=8;
        }
      }
      puff%=smoke.length;
      gfx.update(clouds,smoke);
    }
    if (car.time-emitted<1.6) gfx.draw(clouds,[0,0,0],[0,0,0],0.54,0);
  }

  let glance=0, skyLift=0, overlook=0, summit=0, orbit=0, cameraYaw, cameraGrade, seatLift, rush, cut, boomLift, wheelTravel, spinTravel=0;

  function reset(car) {
    rubber.fill(0);
    smoke.fill(0);
    spinTravel=puff=0;
    emitted=-2;
    cursor=0;
    previous=null;
    lastMark=-3;
    glance=orbit=skyLift=overlook=summit=0;
    cameraYaw = car.heading;
    cameraGrade = slopeAt(car,car.heading);
    seatLift = car.lift;
    rush = cut = boomLift = wheelTravel = 0;
  }

  function drawCar(model,pos,slope,yaw,roll,pitch,steer,s,braking,flare,camber,fade,lightFade) {
    const origin = [pos.x,pos.y,pos.z], rot = [yaw,Math.atan(slope)+pitch,-roll-Math.atan(camber)];
    gfx.draw(contactShadow,origin,[yaw,Math.atan(slope),-Math.atan(camber)],0.82,0);
    gfx.draw(model.body,origin,rot,fade);
    gfx.draw(tails[Number(braking)],origin,rot,fade);
    for(const i of [-1,1]) for(const j of [-1,1]) {
      const x=i*0.89, z=j*axle;
      gfx.draw(model.wheel,[pos.x+x*Math.cos(yaw)+z*Math.sin(yaw),pos.y+0.35+z*slope+x*camber,
        pos.z+z*Math.cos(yaw)-x*Math.sin(yaw)],[yaw+(j>0?steer:0),-(s+(j<0 && model===player?spinTravel:0))/0.35,0],fade);
    }
    gfx.draw(lamps,origin,rot,lightFade*(braking ? 0.64 : 0.28),0,true);
    if (flare) gfx.draw(exhaust,origin,rot,lightFade*(0.72+0.22*Math.sin(s*3)),0,true);
  }

  function scenery(mesh,y=0) {
    gfx.draw(mesh,[0,y,0],[0,0,0],1,0.0016);
  }

  function drawCity(camera,car,flow,aspect,braking) {
    // Enclose the tilted view in a horizontal cone. Include the full width of each object.
    const ux=Math.sin(camera.yaw), uz=Math.cos(camera.yaw);
    const roll=Math.abs(Math.sin(camera.bank)), height=1+Math.abs(camera.shift[1]);
    const width=aspect*(1+Math.abs(camera.shift[0]));
    const side=width+height*roll;
    const front=camera.zoom*Math.cos(camera.pitch)-(height+width*roll)*Math.abs(Math.sin(camera.pitch));
    const scale=Math.hypot(side,front);
    function visible(x,z,radius) {
      const dx=x-camera.eye[0], dz=z-camera.eye[2];
      return front<=0 || Math.abs(dx*uz-dz*ux)*front <= (dx*ux+dz*uz)*side+radius*scale;
    }
    const range=camera.mirror?155:290;
    const nearby = [];
    for(const node of city.nodes) {
      const d = distance(node,car);
      if (d>600 && node.mesh) {
        gfx.remove(node.mesh);
        node.mesh = null;
      }
      if (d>range || !visible(node.x,node.z,node.trim+8)) continue;
      if (!node.mesh) node.mesh = gfx.upload(junction(node));
      scenery(node.mesh,node.y);
    }
    let cutRoad;
    for(const road of city.roads) {
      const dx = car.x-road.a.x, dz = car.z-road.a.z;
      const s = clamp(dx*road.ux+dz*road.uz,0,road.length);
      const d = Math.hypot(dx-road.ux*s,dz-road.uz*s);
      if (d>600 && road.mesh) {
        gfx.remove(road.mesh);
        gfx.remove(road.lamps);
        road.mesh = road.lamps = null;
      }
      // Keep side streets in the cache through a turn. Include the buildings and lamp halos.
      const {a,b}=road;
      if (d>range || !visible((a.x+b.x)/2,(a.z+b.z)/2,road.length/2+42)) continue;
      if (!road.mesh) {
        const {mesh,lamps} = boulevard(road);
        road.mesh = gfx.upload(mesh);
        road.lamps = gfx.upload(lamps);
      }
      scenery(road.mesh);
      if (road.coast===3) cutRoad=road;
      nearby.push(road);
    }
    for(const tile of blocks) if (distance(tile,car)<(camera.mirror?220:tile.range)+tile.radius && visible(tile.x,tile.z,tile.radius)) scenery(tile.model);
    for(const tile of west) if (distance(tile,car)<(camera.mirror?220:1550)+tile.radius && visible(tile.x,tile.z,tile.radius)) scenery(tile.model);
    if (car.deck && !car.deck.start) {
      const {eye}=camera;
      if (!pavingEye || Math.hypot(eye[0]-pavingEye[0],eye[2]-pavingEye[2])>8) {
        if (pavingModel) gfx.remove(pavingModel);
        const mesh=new Mesh();
        quayPaving(mesh,eye);
        pavingModel=gfx.upload(mesh);
        pavingEye=eye;
      }
      scenery(pavingModel);
    }
    if (car.z< -3150 && car.x<540) {
      for(let i=0;i<28;i++) {
        const s=(car.time*5.4+line.length*i/14)%(2*line.length);
        const dir=s<line.length?1:-1, along=dir>0?s:2*line.length-s;
        const span=line.spans.find(r=>r.start+r.size>=along);
        const p=span.at((along-span.start)/span.size,dir*4,0);
        if (Math.hypot(car.x-p[0],car.z-p[2])<540 && visible(p[0],p[2],4))
          gfx.draw(cabin,p,[span.yaw,0,0],1,0.0016);
      }
    }
    if (cutRoad) gfx.cut(cutRoad,camera,theme,car,braking,glow);
    if (car.z> -3390) {
      for(const tile of ground) {
        if (camera.mirror && distance(tile,car)>450+tile.radius) continue;
        if (visible(tile.x,tile.z,tile.radius)) scenery(tile.model);
      }
    }
    gfx.draw(water,[car.x,0,car.z],[0,0,0],1,0.0016);
    if (cutRoad) gfx.cut();
    gfx.draw(mountains,camera.eye,[0,0,0],1,0);
    if (car.z< -2000) {
      const t=car.time%52/52;
      gfx.draw(approachLights,[-1480,180-172*t,-1880-1640*t],[Math.PI,0,0],0.88,0.001,true);
    }
    for(const route of crossings) {
      const [x0,z0,x1,z1]=route;
      const t=car.time*0.038+z0*0.038, u=0.5+0.5*Math.sin(t);
      const x=mix(x0,x1,u), z=mix(z0,z1,u);
      if (Math.hypot(car.x-x,car.z-z)<650) {
        const turn=route===junkRoute?Math.atan2(0.13*Math.sin(t),Math.cos(t)):Math.cos(t)<0?Math.PI:0;
        const direction=Math.atan2(x1-x0,z1-z0)+turn;
        gfx.draw(wake,[x,-2.015,z],[direction,0,0],0.7*Math.abs(Math.cos(t)),0.0038);
        gfx.draw(route===junkRoute?junk:ferry,[x,-2.04+0.09*Math.sin(1.2*t),z],[direction,0.012*Math.sin(2*car.time),0],1,0.0038);
      }
    }
    if (!camera.mirror && flow.turn) {
      const {b,ux,uz,yaw,bend,path,exit}=flow.turn;
      const gap=(b.x-car.x)*ux+(b.z-car.z)*uz;
      if (gap>8 && (!exit || flow.turn.sharp && junctionProgress(flow.turn,car)<0)) {
        const fade=clamp((gap-8)/18,0,.95);
        gfx.draw(arrows,[b.x+8*ux,b.y+5,b.z+8*uz],[yaw+(bend<0?Math.PI:0),0,0],fade,.001,true);
      }
      if (path) {
        for(const p of path) gfx.draw(trail,[p.x,p.y+.12,p.z],[p.yaw,0,0],.85,.001,true);
        if (b.roads.length>2) {
          const x=b.x+b.trim*exit.ux,z=b.z+b.trim*exit.uz;
          for(const side of [-1,1]) {
            const w=side*(exit.road.width-.5);
            gfx.draw(post,[x+w*exit.uz,b.y,z-w*exit.ux],[exit.yaw,0,0],.92,.001,true);
          }
          gfx.draw(trail,[x,b.y+7,z],[exit.yaw,-Math.PI/2,0],.95,.001,true);
        }
      }
    }
    if (!camera.mirror) for(const marker of flow.markers) {
      if (distance(car,marker)>=320) continue;
      const yaw=flow.finishLine?marker.road.yaw:marker.road.yaw+Math.PI/2;
      const pitch=Math.atan(slopeAt(marker,yaw)), bank=-Math.atan(slopeAt(marker,yaw+Math.PI/2));
      gfx.draw(flow.finishLine?finishArch:startArch,[marker.x,altitude(marker.road,marker.s),marker.z],[yaw,pitch,bank],.94,.001,true);
    }
    for(const t of flow.cars) {
      const d = distance(t,car);
      if (d>range || !visible(t.x,t.z,12)) continue;
      const {road}=t;
      // Keep a following van out of the chase camera when the player brakes.
      const back=(car.x-t.x)*ux+(car.z-t.z)*uz;
      const side=Math.abs((car.x-t.x)*uz-(car.z-t.z)*ux);
      const gap=Math.hypot(t.x-camera.eye[0],t.z-camera.eye[2])-extraLength(t);
      const fade=clamp(Math.min(d-1.2,gap-1.6,back>2?Math.max(side-2.2,gap-4):1),0,1);
      if (!fade) continue;
      const lightFade=camera.mirror?1:Math.min(1,(range-d)/40);
      const pitch=slopeAt(t,t.yaw);
      if (t.rival) {
        const pos={x:t.x,y:roadHeight(road,t.x,t.z)+t.lift,z:t.z};
        drawCar(modelFor(rivals[t.model]),pos,pitch,t.yaw,t.roll,t.pitch,t.steer*.19-t.slip,
          t.s,t.braking,t.boosting,t.camber,fade,lightFade);
        continue;
      }
      const index=t.tram ? (Math.cos(t.yaw)>0?4:5) : t.model;
      const model=index===6?buses[t.board]:index===7?buses[road.west?"23 Ngong Ping":"peak"]:traffic[index];
      const p=[t.x,roadHeight(road,t.x,t.z),t.z], rot=[t.yaw,Math.atan(pitch),-Math.atan(slopeAt(t,t.yaw+Math.PI/2))];
      if (d<48) gfx.draw(index<4?contactShadow:index<7?longShadow:vanShadow,p,rot,0.87*fade*clamp((48-d)/16,0,1),0);
      gfx.draw(model.body,p,rot,fade);
      const haze=mix(0.012,0.003,clamp((d-65)/100,0,1));
      gfx.draw(model.lights,p,rot,fade*lightFade*(t.braking?0.99:0.43),haze,true);
    }
    gfx.draw(beacons,[0,0,0],[0,0,0],0.66,0.004,true);
    if (!camera.mirror && car.z> -1950) fireworks.draw(camera,car,visible);
    return nearby;
  }

  function render(car,menu,mode,braking,dt,flow,rear,look,mirror) {
    const driver=mode===2, close=mode===1 || driver, high=mode===3;
    const aspect = canvas.width/canvas.height;
    const {road,heading:yaw} = car;
    const target=car.deck?.lookout || road.lookout || ((road.temple || road.name==="Lotus Terrace") && buddha);
    const viewing=look && !rear && target;
    // Keep the eye and the cars on the same physics step, even between ticks.
    const level = roadHeight(road,car.x,car.z);
    const pos = {x:car.x,y:level+car.lift,z:car.z};
    const cross = slopeAt(car,yaw+Math.PI/2);
    const slope = car.grade+slopeAt(car,yaw);
    // The seat and wheel share a rigid frame on a slope.
    seatLift=driver?mix(seatLift,car.lift,1-Math.exp(-dt*19)):car.lift;
    const seatY=level+seatLift+0.37*cross;
    function driverPoint(y,z) {
      const pitch=Math.atan(cameraGrade), ahead=z*Math.cos(pitch)-y*Math.sin(pitch);
      return [pos.x+0.37*Math.cos(yaw)+ahead*Math.sin(yaw),
        seatY+y*Math.cos(pitch)+z*Math.sin(pitch),
        pos.z-0.37*Math.sin(yaw)+ahead*Math.cos(yaw)];
    }
    let camera;
    if (menu) {
      const narrow = aspect < 1;
      const angle = -0.85;
      camera = {
        eye:[pos.x-Math.sin(angle)*6.28,pos.y+1.17,pos.z-Math.cos(angle)*6.28],
        height:1.17, yaw:angle, pitch:-0.046, bank:0.045, zoom:Math.min(2.84,aspect*(narrow?2.1:1.40)),
        shift:narrow ? [0,-0.06] : [0.322+0.148*Math.abs(Math.cos(yaw)),-0.044]
      };
    } else if (driver) {
      const damp=1-Math.exp(-dt*12);
      const turn=still?0:clamp(car.steer*0.052-car.slip*0.36,-0.22,0.22);
      glance=mix(glance,turn,1-Math.exp(-dt*8));
      const aim=viewing?wrapAngle(Math.atan2(target.x-car.x,target.z-car.z)-yaw):0;
      orbit=mix(orbit,clamp(aim,-1,1),1-Math.exp(-dt*7));
      cameraGrade=mix(cameraGrade,slopeAt(car,yaw),damp);
      const kick=still?0:car.impact*Math.cos((car.time-car.hitTime)*33);
      const height=1.19;
      cameraYaw=yaw;
      camera={
        height,eye:driverPoint(height,-0.23),
        yaw:yaw+(rear?Math.PI:glance+orbit),bank:still?0:-0.18*car.roll+kick*0.01,
        pitch:(rear?-1:Math.cos(orbit))*Math.atan(cameraGrade)-0.036-kick*0.01,
        zoom:1.52,shift:[0,0]
      };
    } else {
      rush = mix(rush,Number(car.boosting && !still),1-Math.exp(-dt*7));
      const pace = clamp((Math.abs(car.speed)-8)/42,0,1);
      const follow = close ? 0.68 : 0.92-(still?0:0.78*car.impact);
      cameraYaw += wrapAngle(yaw-car.slip*follow-cameraYaw)*(1-Math.exp(-dt*(close?20:11)));
      const angle=viewing?Math.atan2(target.x-car.x,target.z-car.z)-cameraYaw:0;
      orbit=wrapAngle(orbit+wrapAngle(angle-orbit)*(1-Math.exp(-dt*7)));
      const view = cameraYaw+orbit+(rear?Math.PI:0);
      const channel=road.name==="Tai O Market Street"?clamp((132-Math.abs(car.x-226))/55,0,1):0;
      overlook=mix(overlook,viewing && (target.kind==="stilts" || target.kind==="pond") ? 6 : close || still ? 0 : channel*1.72,1-Math.exp(-dt*3));
      const pullback=Math.max(0,overlook-1.72);
      const range = close ? 0 : (high?8.3:6.8)-0.92*pace+0.35*rush+1.65*pullback;
      const kick = still?0:car.impact*Math.cos((car.time-car.hitTime)*42);
      const damping = 1-Math.exp(-dt*12);
      cameraGrade = mix(cameraGrade,slopeAt(car,cameraYaw),damping);
      const slopeView=(rear ? -cameraGrade : cameraGrade)*Math.cos(orbit);
      const crest = close ? 0 : Math.max(0,level-roadHeight(road,pos.x+26*Math.sin(view),pos.z+26*Math.cos(view)))/26;
      const height = overlook+(close?1.26-0.26*pace:(high?3.28:2.18)-0.23*pace+2.6*crest)+kick*0.065;
      // Pull in before the wall. Ease the vertical movement and the return.
      const back = Math.sin(view)*car.wallX+Math.cos(view)*car.wallZ;
      const limit = back>0 ? range-(car.clearance-0.35)/back : 0;
      cut = close ? 0 : clamp(Math.max(limit,cut*Math.exp(-dt*9)),0,range);
      boomLift = mix(boomLift,cut,1-Math.exp(-dt*18));
      const behind = range-cut;
      camera = {
        height,
        eye:[pos.x-behind*Math.sin(view),level+height-slopeView*behind+boomLift*0.32,pos.z-behind*Math.cos(view)],
        yaw:view+(close?0:0.06*car.yawRate), bank:still?0:-car.roll*0.37+car.hitSide*kick*0.032,
        pitch:(close?-0.093+pace*0.05:(high?-0.18:-0.096)+pace*0.066)+slopeView*0.79-crest*0.21-kick*0.018-boomLift*0.068-0.095*Math.min(1.72,overlook),
        zoom:(close?1.79:1.99-0.14*pullback)-pace*0.58-rush*0.17,shift:[0,-0.032*pace]
      };
    }
    if (!menu) {
      const speed=Math.abs(car.speed);
      // Widen the view as the stair grade flattens under the camera.
      const climb=road.name==="Buddha Steps" && !rear && !viewing ? Math.max(0,Math.sin(yaw)) : 0;
      const crest=climb*clamp((car.along-40)/34,0,1);
      summit=mix(summit,crest,1-Math.exp(-dt*5));
      if (!driver) camera.zoom-=0.5*summit;
      const lift=viewing ?
        Math.atan2((target===buddha?target.y+23:target.base+target.viewHeight)-camera.eye[1],distance(car,target)+6)-camera.pitch :
        climb?0.068*climb+0.084*crest:
        road.name==="Lotus Terrace"?0.1*clamp((23-speed)/12,0,1):0;
      skyLift=mix(skyLift,lift,1-Math.exp(-dt*4));
      camera.pitch+=driver?clamp(skyLift,-0.14,viewing?0.48:0.07):skyLift;
    }
    if (car.z> -1950) fireworks.prepare(camera,car);
    else car.flash=null;
    gfx.begin(camera,theme,car,braking,glow);
    const nearby = drawCity(camera,car,flow,aspect,braking);
    if (!menu) {
      tyreMarks(car,pos,slope);
      wheelTravel += car.speed*dt;
      spinTravel += car.burnout*car.engine.redline[0]*dt;
    }
    if (driver && !rear) {
      if (!interior) {
        const {mesh,rim}=cockpit(player.paint);
        interior={mesh:gfx.upload(mesh),rim:gfx.upload(rim)};
      }
      const pitch=Math.atan(cameraGrade);
      gfx.draw(interior.mesh,[pos.x,seatY,pos.z],[yaw,pitch,0]);
      gfx.draw(interior.rim,driverPoint(0.81,0.34),[yaw,pitch-0.22,car.steer*1.42]);
      // Project the centre of the dial onto the HUD as the driver looks up or turns.
      car.dialX=-50*camera.zoom*Math.tan(glance+orbit);
      car.dialY=50*camera.zoom*Math.tan(0.442+camera.pitch-pitch);
    }
    if (!close) {
      drawCar(player,pos,slope,car.heading,car.roll,car.pitch,car.steer*0.19-car.slip,menu?0:wheelTravel,braking,car.boosting || car.shift>0.07,car.camber+cross,1,1);
    }
    if (!menu) tyreSmoke(car,pos,slope);
    if (!close && !rear && (Math.abs(car.slip)>0.12 || car.speed>28) && car.speed>8 && !car.impact) {
      const density = Math.max(0.003*(car.speed-28),Math.min(0.27,(Math.abs(car.slip)-0.12)*0.73));
      gfx.draw(sprayCloud,[pos.x,pos.y,pos.z],[yaw,slope,0],density,0,true);
    }
    if (car.hitSide && car.impact>0 && !close) {
      const x = car.x+Math.cos(yaw)*car.hitSide, z = car.z-Math.sin(yaw)*car.hitSide;
      gfx.draw(sparks,[x,pos.y+0.19,z],[yaw,slope,0],Math.sqrt(car.impact)*0.95,0,true);
    }
    for(const block of nearby) gfx.draw(block.lamps,[0,0,0],[0,0,0],0.59,0.012,true);
    if (mirror) {
      const reflection={
        eye:[pos.x-Math.sin(yaw),pos.y+1.45-slope,pos.z-Math.cos(yaw)],
        height:1.45,yaw:yaw+Math.PI,pitch:-Math.atan(slope)-.05,bank:0,shift:[0,0],zoom:4.4,mirror
      };
      gfx.begin(reflection,theme,car,braking,glow);
      drawCity(reflection,car,flow,mirror[2]/mirror[3],braking);
    }
  }
  return {tune,render,reset};
}
