"use strict";

const city=makeCity();
planBlocks(city);
const drawSign=signPanel;
const panels=[];
signPanel=(mesh,key,point,vertical)=>{
  if (!(key in shops || key in guides)) throw Error("Missing sign artwork for "+key);
  panels.push(key);
  drawSign(mesh,key,point,vertical);
};

function street(from,to) {
  panels.length=0;
  boulevard(city.nodes[from].roads.find(r=>r.b.id===to));
  return panels.join(" ");
}

// Each shelter must display the route of a bus that passes it.
const fleet=makeTraffic(city).cars.filter(t=>t.model===6);
for(const [board,{nodes,shelters}] of Object.entries(busLines)) for(const id of shelters) {
  const node=city.nodes[id],next=nodes[(nodes.indexOf(id)+1)%nodes.length];
  const road=node.roads.find(r=>otherEnd(r,node).id===next);
  street(road.a.id,road.b.id);
  if (!fleet.some(t=>t.board===board && t.line.includes(road)) || panels.filter(p=>p===board).length!==1)
    throw Error("Missing bus or shelter for "+board+" on "+road.name);
}

const electronics=street(92,98);
for (const [from,to,trade] of [[151,152,"aquarium"],[105,219,"garage"],[97,177,"grocery"],[177,106,"thai"],[34,133,"citrus"],[92,93,"fabric"],[39,40,"fashion"],[200,201,"hire"]]) {
  if (!street(from,to).includes(trade)) throw Error("Missing "+trade+" on "+from+" to "+to);
}
for (const [from,to,sign] of [[27,54,"Ma Tau Wai"],[89,67,"Taxi Stand"],[248,254,"Hoi Yuen Works"],[209,210,"Shek Pik Reservoir"]]) {
  if (!street(from,to).includes(sign)) throw Error("Missing street sign for "+sign);
}
if (!electronics.includes("repair") || !electronics.includes("radio") || street(92,98)!==electronics) throw Error("Apliu Street changed on reload");
if (street(107,108).includes("grocery") || street(36,150).includes("citrus")) throw Error("Market extends past its block");
if (street(143,126)!=="Mount Parker" || street(238,239)) throw Error("Retail on a mountain trail");

// The street generator must leave the full hotel opening free of planters and posts.
const entry=city.drive.start.road;
const {lo,hi}=entry.gates[0];
const {data}=boulevard(entry).mesh;
for(let i=0;i<data.length;i+=8) {
  const x=data[i]-entry.a.x,z=data[i+2]-entry.a.z;
  const s=x*entry.ux+z*entry.uz, d=z*entry.ux-x*entry.uz-entry.width;
  if (s>lo+0.4 && s<hi-0.4 && d>0 && d<pavement+9 && data[i+1]>0.3 && data[i+1]<3) {
    throw Error("Street furniture blocks the hotel exit");
  }
}

// The two lobbies at Central Piers face different arms of the same narrow fork.
const [lungWo,connaught]=[city.roads[0],city.roads[99]];
for(const [road,other] of [[lungWo,connaught],[connaught,lungWo]]) {
  const {data}=boulevard(road).mesh;
  for(let i=0;i<data.length;i+=8) {
    if (data[i+6]<200 || data[i+6]>=400) continue;
    const gap=Math.abs((data[i]-other.a.x)*other.uz-(data[i+2]-other.a.z)*other.ux);
    if (gap<other.width+pavement) throw Error(road.name+" building extends onto "+other.name);
  }
}

panels.length=0;
piazza(new Mesh(),new Mesh());
const village=panels.filter(key=>key!=="buddha");
if (new Set(village).size!==10) throw Error("Repeated village storefront");

street(0,1);
if (panels.filter(key=>key==="Harbour Bridge").length!==1) throw Error("Expected one Harbour Bridge sign");

for(const road of city.roads.filter(r=>r.coast===3)) {
  const boards=street(road.a.id,road.b.id);
  if (!boards.includes("Hong Kong Island") || !boards.includes("Kowloon") ||
      panels.filter(key=>key==="100 m").length!==2) throw Error("Missing tunnel directions on "+road.name);
}
