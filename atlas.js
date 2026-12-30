"use strict";

let zoomed, mapX, mapY, mapScale, aim, shortcuts;
const labelMetrics=document.createElement("canvas").getContext("2d");
const west=-5900, north=-3250, east=4390, south=1610;
const zoomWidths = [east-west,5700,3010,910];

const roadLines = roads=>roads.map(r=>"M"+atlasPoint(r.a)+"L"+atlasPoint(r.b)).join("");
const atlasPoint = node=>node.z+","+node.x;

const mapTypes={tower:"Towers",culture:"Culture",park:"Open space",pier:"Piers",hotel:"Hotels"};

function mapType({kind}) {
  if (["oval","square","park","tamar","wisdom","dam","pond"].includes(kind)) return "park";
  if (kind==="hotel") return "hotel";
  if (kind==="pier" || kind==="stilts") return "pier";
  if (["megabox","crown","lattice","icc","round","plaza","langham","hsbc","jardine","monster","chungking","dockside","arch","center","lippo","eastTower"].includes(kind)) return "tower";
  return "culture";
}

function footprint(p) {
  if (p.at) {
    const rect=(u,v,w,d)=>"M"+[p.at(u,v),p.at(u+w,v),p.at(u+w,v+d),p.at(u,v+d)].map(atlasPoint).join("L")+"Z";
    if (p.kind==="lippo") return rect(5,-41,39,38)+rect(11,3,39,38);
    if (p.kind==="arch") return rect(2,-20,23,40)+rect(58,-20,23,40);
    if (p.kind==="monster") return rect(0,-65,48,46)+rect(0,19,48,46)+rect(36,-19,12,38);
    return rect(0,-p.d/2,p.w,p.d);
  }
  if (["oval","dome","round","stadium","wheel","buddha"].includes(p.kind)) {
    const arc="a"+p.d/2+" "+p.w/2+" 0 1 0 ";
    return "M"+p.z+" "+(p.x-p.w/2)+arc+"0 "+p.w+arc+"0 -"+p.w;
  }
  const w=Math.round(p.d), h=Math.round(p.w);
  return "M"+Math.round(p.z-w/2)+" "+Math.round(p.x-h/2)+"h"+w+"v"+h+"h-"+w+"Z";
}

function mapSites() {
  const icon=type=>'<use href="#icon-'+type+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
  el("map-legend").innerHTML=Object.entries(mapTypes).map(([type,title])=>
    '<span class="'+type+'"><svg viewBox="-8 -8 16 16">'+icon(type)+'</svg>'+title+'</span>').join("");
  const badges=[], labels=[];
  for(const [i,p] of sights.entries()) {
    const type=mapType(p), data=' data-sight="'+i+'" class="'+type+'"';
    el("sights").insertAdjacentHTML("beforeend",'<path'+data+' d="'+footprint(p)+'"/>');
    const symbol=p.kind==="culture"?"cultureHall":p.kind==="buddha" || p.kind==="monastery"?"temple":p.kind;
    const badge='<circle r="9" stroke="currentColor" stroke-width="1.2" fill="#0b1821"/>'+icon(el("icon-"+symbol)?symbol:type);
    badges.push('<g'+data+' transform="translate('+atlasPoint(p)+')">'+badge+'</g>');
    el("mini-icons").insertAdjacentHTML("beforeend",'<g class="'+type+'" display="none">'+badge+'</g>');
    p.marker=el("mini-icons").lastElementChild;
    labels.push('<text'+data+' dy=".34em">'+p.name+'</text>');
  }
  el("map-icons").innerHTML=badges.join("");
  el("landmarks").innerHTML=labels.join("");
}

function initMap() {
  mapEvents();
  el("details").textContent = "Free roam · To Kwa Wan · "+km(city.roads.reduce((n,r)=>n+r.length,0));
  restoreExploration();
  el("main-roads").setAttribute("d",roadLines(city.roads.filter(r=>r.main)));
  el("avenues").setAttribute("d",roadLines(city.roads.filter(r=>!r.main && r.width>8 && r.coast!==3)));
  el("tunnels").setAttribute("d",roadLines(city.roads.filter(r=>r.coast===3)));
  el("lanes").setAttribute("d",roadLines(city.roads.filter(r=>!r.main && r.width<=8 && !r.trail)));
  el("gravel").setAttribute("d",roadLines(city.west.filter(r=>r.trail)));
  el("cableway").setAttribute("d","M"+ropeway.map(([x,y,z])=>z+","+x).join("L"));
  for(const id of ["island","kowloon","lantau"]) {
    el(id).setAttribute("d","M"+city[id].map(atlasPoint).join("L")+"Z");
  }
  el("quays").setAttribute("d",quays.map(({inland,edge})=>
    "M"+edge[0][0]+","+inland+"L"+edge.join("L")+"L"+edge[edge.length-1][0]+","+inland+"Z").join(""));
  let entrances="";
  for(const r of city.roads) for(const {lo,hi,side} of r.gates || []) {
    const d=side*(r.width+pavement);
    entrances+="M"+(r.a.z+lo*r.uz-d*r.ux)+" "+(r.a.x+lo*r.ux+d*r.uz)+"l"+(hi-lo)*r.uz+" "+(hi-lo)*r.ux;
  }
  el("driveway").setAttribute("d","M"+city.drive.path.map(atlasPoint).join("L")+"Z");
  el("entrances").setAttribute("d",entrances);
  const plots={gardens:"",towers:"",housing:""};
  for(const p of city.blocks) {
    if (p.name || p.slope && p.x>680 && p.z<1550) continue;
    plots[p.kind==="park"?"gardens":p.h>80?"towers":"housing"]+=footprint(p);
  }
  for(const id in plots) el(id).setAttribute("d",plots[id]);
  mapSites();
  markerOrder=sights;
}

function pinAt(point) {
  const {x,z}=point.entrance || point;
  const pos=point.at?point:{x,z};
  if (!point.at) locate(city,pos);
  const pin=roadPoint(pos.road,pos.along,point.name);
  if (point.kind) pin.site=point;
  return pin;
}

function markSite(site,state,on) {
  if (!site) return;
  site.marker.classList.toggle(state,on);
  for(const node of atlas.querySelectorAll('[data-sight="'+sights.indexOf(site)+'"]')) node.classList.toggle(state,on);
}

function preview(target) {
  if (aim?.site!==target?.site) {
    markSite(aim?.site,"focus",false);
    markSite(target?.site,"focus",true);
  }
  aim=target;
  display("preview",aim.name);
  el("snap").setAttribute("transform","translate("+atlasPoint(aim)+") scale("+1/mapScale+")");
}

function chooseTarget(target) {
  if (gate!==target) navigate(target);
  routeLine();
  const path=route.length?"M"+route.map(atlasPoint).join("L"):"";
  for(const id of ["route","route-shadow"]) el(id).setAttribute("d",path);
  display("trip",tripText());
  const selected=courses.find(c=>gate===c.start);
  el("board").hidden=!selected;
  if (selected) {
    const runs=readBoard(selected);
    const medal=medalNames[bestRaceRank(selected,runs)];
    const times=runs.map((r,i)=>(i+1)+" · "+raceTime(r.ticks));
    const tune=stages[engines.indexOf(engine)].textContent;
    display("board",tune+(medal?" · Best "+medal:"")+"   /   "+(times.join("     ") || "No times yet"));
  }
  for (const c of courses) el(c.id).setAttribute("aria-pressed",c===selected);
  for(const {button,site} of shortcuts) button.setAttribute("aria-pressed",site===gate?.site);
  showMap();
}

function mapPosition(event) {
  const svg=el("city-plan");
  const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return {x:p.y,z:p.x};
}

function mapEvents() {
  const svg=el("city-plan");
  function point(event) {
    el("cursor").style.display="none";
    const site=sights[event.target.closest("[data-sight]")?.dataset.sight];
    const pin=event.target.closest("[data-race]");
    preview(pin?courses.find(c=>c.id===pin.dataset.race).start:pinAt(site || mapPosition(event)));
  }
  svg.onpointermove=point;
  svg.onclick=event=>{
    svg.focus();
    point(event);
    chooseTarget(aim);
  };
  svg.onwheel=event=>{
    event.preventDefault();
    const next=clamp(zoomed-Math.sign(event.deltaY),0,zoomWidths.length-1);
    if (next===zoomed) return;
    const p=mapPosition(event);
    zoomed=next;
    mapX=clamp(p.z,west,east);
    mapY=clamp(p.x,north,south);
    el("cursor").style.display="";
    showMap();
  };
  el("practice").onclick=()=>beginChallenge(practice);
  el("climb").onclick=()=>beginChallenge(climb);
  el("descent").onclick=()=>beginChallenge(downhill);
  for (const c of courses) el(c.id).onclick=()=>chooseTarget(c.start);
  el("clear-route").onclick=()=>chooseTarget(null);
  el("itinerary").onclick=event=>{
    if (event.detail) svg.focus();
  };
  shortcuts=Array.from(el("itinerary").querySelectorAll("[data-kind]"),button=>{
    const site=sights.find(p=>p.kind===button.dataset.kind);
    button.onclick=()=>chooseTarget(pinAt(site));
    return {button,site};
  });
  el("zoom").onclick=()=>mapKey("KeyG");
  el("centre").onclick=()=>mapKey("KeyC");
  el("drive").onclick=resume;
}

// Work in screen pixels so the same clearance applies at each zoom.
function mapLabels(view,width,height,cx,cy) {
  const size=clamp(innerWidth*0.012,15,23);
  const x=z=>width/2+(z-cx)*mapScale, y=u=>height/2+(u-cy)*mapScale;
  const taken=[[x(car.z),y(car.x),18,18]];
  if (gate) taken.push([x(gate.z),y(gate.x)-16,15,18]);
  const labels=el("landmarks").children,icons=el("map-icons").children;
  if (zoomed>=2) {
    for(const [i,p] of sights.entries()) {
      icons[i].setAttribute("transform","translate("+atlasPoint(p)+") scale("+size/(15*mapScale)+")");
      taken.push([x(p.z),y(p.x),size*.75,size*.75]);
    }
  }
  labelMetrics.font="bold "+size+"px Arial";
  function fits(a,b,w,h) {
    if (a<w || b<h || a+w>width || b+h>height) return false;
    if (taken.some(([l,t,r,d])=>Math.abs(a-l)<w+r && Math.abs(b-t)<h+d)) return false;
    // Test the label against each route segment on both axes and the segment normal.
    return !route.some((p,i)=>{
      if (!i) return false;
      const q=route[i-1], dx=x(p.z)-x(q.z),dy=y(p.x)-y(q.x);
      const vx=a-x(q.z)-dx/2,vy=b-y(q.x)-dy/2;
      return Math.abs(vx)<=w+Math.abs(dx)/2 && Math.abs(vy)<=h+Math.abs(dy)/2 &&
        Math.abs(vx*dy-vy*dx)<=w*Math.abs(dy)+h*Math.abs(dx);
    });
  }
  function place(text,z,u,site) {
    const w=labelMetrics.measureText(text.textContent).width/2+4,h=size*.64;
    const step=size*(site?1.5:1.25)/mapScale;
    const positions=[[z,u+step],[z,u-step]];
    if (!site) positions.unshift([z,u]);
    else if (zoomed===2 && site.label) positions.push(site.label);
    for(const [px,py] of positions) {
      const a=x(px), b=y(py);
      if (!fits(a,b,w,h)) continue;
      taken.push([a,b,w,h]);
      text.setAttribute("x",px);
      text.setAttribute("y",py);
      text.style.display="";
      return;
    }
    text.style.display="none";
  }
  view.style.setProperty("--label",size/mapScale+"px");
  if (zoomed<2) {
    for(const text of view.querySelectorAll(".districts text")) {
      if (!zoomed && !text.classList.contains("city-label")) continue;
      text.dataset.origin ??= text.getAttribute("y");
      place(text,Number(text.getAttribute("x")),Number(text.dataset.origin),false);
    }
  } else {
    for(const p of markerOrder) place(labels[sights.indexOf(p)],p.z,p.x,p);
  }
  if (zoomed===3) {
    const streets=[],named=new Set();
    for(const {a,b,name,ux,uz,length} of city.roads) {
      const z=(a.z+b.z)/2,u=(a.x+b.x)/2;
      const px=x(z),py=y(u);
      if (px<0 || px>width || py<0 || py>height || named.has(name)) continue;
      const half=labelMetrics.measureText(name).width/2+5;
      if ((length-a.trim-b.trim)*mapScale<2*half) continue;
      const w=Math.abs(uz)*half+Math.abs(ux)*size*.7;
      const h=Math.abs(ux)*half+Math.abs(uz)*size*.7;
      if (!fits(px,py,w,h)) continue;
      taken.push([px,py,w,h]);
      named.add(name);
      const angle=Math.atan2(ux,uz)*180/Math.PI;
      streets.push('<text transform="translate('+z+' '+u+') rotate('+(Math.abs(angle)>90?angle+180:angle)+')" dy=".34em">'+name+'</text>');
    }
    el("street-names").innerHTML=streets.join("");
  }
}

function cursorTarget() {
  const point={x:mapY,z:mapX};
  return pinAt(nearestSight(point,zoomWidths[zoomed]*0.017) || point);
}

function showMap() {
  const view=el("city-plan");
  const width=view.clientWidth,height=view.clientHeight;
  const w=zoomWidths[zoomed], h=zoomed?Math.min(south-north,w*height/width):south-north;
  const x=clamp(mapX,west+w/2,east-w/2);
  const y=clamp(mapY,north+h/2,south-h/2);
  view.classList.toggle("region",zoomed===1);
  view.classList.toggle("zoom",zoomed>=2);
  view.classList.toggle("detail",zoomed===3);
  view.setAttribute("viewBox",[x-w/2,y-h/2,w,h].join(" "));
  mapScale=Math.min(width/w,height/h);
  const mark=(id,p,angle=0)=>el(id).setAttribute("transform","translate("+atlasPoint(p)+") rotate("+angle+") scale("+0.18/mapScale+")");
  for (const c of courses) mark(c.id+"-pin",c.start);
  mark("here",car,90+car.heading*180/Math.PI);
  mark("cursor",{x:mapY,z:mapX});
  el("pin").style.display=gate?"":"none";
  if (gate) mark("pin",gate);
  preview(el("cursor").style.display==="none"?aim:cursorTarget());
  mapLabels(view,width,height,x,y);
  const metres=[1000,500,200,100,50,20].find(m=>m*mapScale<=110);
  el("ruler").style.width=metres*mapScale+"px";
  display("ruler",metres+" m");
  display("scale",["City","Region","District","Street"][zoomed]);
}

function openMap() {
  cancelAnimationFrame(frameId);
  // Keep held drive keys. Map keydowns never enter the driving key set.
  sound.stop();
  saveLog();
  state="map";
  const roads=city.roads.filter(r=>r.visited);
  el("explored").setAttribute("d",roadLines(roads));
  const names=list=>new Set(list.map(r=>r.name)).size;
  display("coverage",names(roads)+" / "+names(city.roads)+" streets");
  display("location",car.deck?.name || car.road.district+" / "+car.road.name);
  atlas.showModal();
  el("city-plan").focus();
  zoomed=0;
  mapX=car.z;
  mapY=car.x;
  el("cursor").style.display="";
  chooseTarget(gate);
}

function mapKey(code) {
  if (code==="Tab" || code==="Enter") return resume();
  if (code==="KeyX") return chooseTarget(null);
  if (code==="Space") return chooseTarget(aim);
  if (code==="Digit6") return beginChallenge(practice);
  if (code==="Digit8") return beginChallenge(climb);
  if (code==="Digit7") return beginChallenge(downhill);
  if (code==="Digit5") return el("kaiTakHarbour").click();
  if (code==="Digit9") return el("centralRush").click();
  if (code.startsWith("Digit")) return shortcuts[Number(code.at(-1))-1]?.button.click();
  if (code==="KeyG") zoomed=(zoomed+1)%zoomWidths.length;
  else if (code==="KeyC") {
    mapX=car.z;
    mapY=car.x;
  } else {
    const dx=Number(code==="ArrowRight" || code==="KeyD")-Number(code==="ArrowLeft" || code==="KeyA");
    const dy=Number(code==="ArrowDown" || code==="KeyS")-Number(code==="ArrowUp" || code==="KeyW");
    if (!dx && !dy) return;
    if (el("cursor").style.display==="none") {
      const point=aim.site || aim;
      mapX=point.z;
      mapY=point.x;
    }
    const step=zoomWidths[zoomed]*0.023;
    mapX=clamp(mapX+dx*step,west,east);
    mapY=clamp(mapY+dy*step,north,south);
  }
  el("city-plan").focus();
  el("cursor").style.display="";
  showMap();
}
