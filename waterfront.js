"use strict";

// Shoreline in eastings and southings. The road stays on the inland edge.
const quays = [
  {inland:-690, ends:[[-632,-24,-621,-24],[-666,1121,-566,1121]], gaps:[[100,158],[235,295]], edge:[[-24,-621],[64,-540],[225,-510],[328,-445],[480,-395],[625,-383],[862,-425],[1000,-488],[1121,-566]]},
  {inland:120, ends:[[-127,-436,-151,-436],[20,932,-62,932]], gaps:[[-375,-322],[-273,-211],[0,88],[275,340]], edge:[[-474,-48],[-465,-126],[-390,-160],[-205,-204],[-103,-150],[-65,-120],[-20,-88],[91,-61],[123,-111],[248,-111],[335,-54],[550,-13],[715,-4],[750,-79],[903,-79],[988,-24]]}
];

const barges = [[-384,-415],[-320,-54],[-298,171],[-226,442],[-209,629],[-265,938]];

const junkRoute=[-245,1810,-142,2360];
const crossings = [
  junkRoute,
  [-517,-165,-224,-165],[-181,21,-437,96],[-373,744,-107,744],
  [-510,1490,-166,1490],[-517,2480,-105,2480],
  [-1380,-2220,-1475,-1730],[-1670,-1800,-1695,-2360]
];

const trellises = [[-426,653],[-447,710],[-500,938],[-526,1005],[-570,1064]];

// Access centres are measured along the street, from its first junction.
function openPromenades(city,lots) {
  function bank(name,quay,streets,bridge) {
    const deck={name,edges:[],lookout:{name:"Harbour fireworks",x:-265,z:435,base:0,viewHeight:85}};
    function edge(x,z,u,v) {
      deck.edges.push({x,z,dx:u-x,dz:v-z});
    }
    function box(x,z,w,d) {
      const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
      edge(a,c,b,c); edge(b,c,b,e); edge(b,e,a,e); edge(a,e,a,c);
    }
    const nodes=new Set();
    function access(road,side,centres) {
      const {a,ux,uz,width}=road, wall=side*(width+pavement);
      const at=(s,d=0)=>[a.x+ux*s+uz*(wall+side*d),a.z+uz*s-ux*(wall+side*d)];
      let from=a.trim;
      road.gates ??= [];
      for(const s of centres) {
        const lo=s-11,hi=s+11;
        edge(...at(from),...at(lo));
        road.gates.push({side,lo,hi,deck});
        from=hi;
      }
      const end=road.length-road.b.trim;
      edge(...at(from),...at(end));
      if (road.coast===side) {
        // Keep the planters and benches clear of each entrance.
        road.furniture=[];
        const rand=randomSource(173*a.id+road.b.id);
        for(let s=a.trim+10;s<end-8;s+=16+rand()*9) {
          if (centres.some(c=>Math.abs(s-c)<18)) continue;
          const d=3+rand()*1.6,span=5+rand()*5;
          const half=road.furniture.length%3===1?1.8:span/2;
          edge(...at(s-half,d),...at(s+half,d));
          road.furniture.push({s,d,span});
        }
      }
    }
    for(const [a,b,...centres] of streets) {
      const road=city.nodes[a].roads.find(r=>r.b.id===b);
      nodes.add(road.a);
      nodes.add(road.b);
      access(road,road.coast,centres);
    }
    const span=city.roads.find(r=>r.coast===2);
    for(const side of [-1,1]) access(span,side,[bridge]);
    for(const node of nodes) for(const arc of node.corners) {
      for(let j=1;j<arc.length;j++) edge(arc[j-1].x,arc[j-1].z,arc[j].x,arc[j].z);
    }
    for(let i=1;i<quay.edge.length;i++) {
      const [a,b]=quay.edge[i-1],[c,d]=quay.edge[i];
      edge(b,a,d,c);
    }
    for(const end of quay.ends) edge(...end);
    for(const {kind,x,z,w,d,face} of lots) {
      if ((x< -340)!==(quay===quays[0])) continue;
      if (kind==="culture") {
        box(x,z,68,120);
        for(const dir of [-1,1]) box(x+48,z+dir*31,19,29);
      } else if (kind==="dome") {
        const rim=i=>[x+27*Math.cos(i*Math.PI/16),z+27*Math.sin(i*Math.PI/16)];
        for(let i=0;i<32;i++) edge(...rim(i),...rim(i+1));
        box(x-29,z,7,26);
      } else if (kind==="wheel") box(x+3,z,66,45);
      else if (kind==="clock" || kind==="berth") box(x,z,w,d);
      else if (["pier","art","dockside","hall"].includes(kind)) {
        const porch=kind==="hall"?3:6;
        box(x+face*porch/2,z,w+porch,d);
      }
    }
    return {box};
  }
  const north=bank("Tsim Sha Tsui Promenade",quays[0],
    [[22,130,110],[130,23,81,125],[23,24,55,208,310],[24,25,66,214],[25,26,78,164]],518);
  north.box(-549,175,22,38);
  for(const [x,z] of trellises) for(let j=-12;j<12;j+=8) north.box(x-j*0.6,z+j*1.35,0.28,0.28);
  bank("Central Promenade",quays[1],
    [[173,174,113],[172,173,68],[0,172,90],[0,1,112,212,258],[1,2,70,166,235],[2,3,69,118],[3,4]],43);
}

function promenadeWall(car) {
  if (!car.deck && !car.road.gates) return;
  const {road,along,offset}=car;
  let deck=car.deck;
  if (road.gates) for(const gate of road.gates) {
    const out=offset*gate.side-road.width-pavement;
    if (out< -9 || along<gate.lo || along>gate.hi) continue;
    deck=gate.deck;
    car.deck=out>0?deck:null;
    break;
  }
  if (!deck) return;
  let nearest=Infinity,nx,nz;
  for(const e of deck.edges) {
    const x=car.x-e.x,z=car.z-e.z;
    const t=clamp((x*e.dx+z*e.dz)/(e.dx*e.dx+e.dz*e.dz),0,1);
    const u=x-e.dx*t,v=z-e.dz*t,d=u*u+v*v;
    if (d>=nearest) continue;
    nearest=d;
    nx=u;
    nz=v;
  }
  const gap=Math.sqrt(nearest);
  return {gap,nx:nx/gap,nz:nz/gap};
}

function sailingJunk() {
  const mesh=new Mesh();
  for(const side of [-1,1]) {
    const p=(x,y,z)=>[x*side,y,z];
    mesh.quad(p(3,-0.3,-11),p(3,-0.3,9),p(4,2.4,9),p(4,2.4,-12),0x6a2819);
    mesh.quad(p(3,-0.3,9),p(4,2.4,9),p(0,3.8,16),p(0,-0.3,13),0x8e3720);
    mesh.quad(p(4,2.4,-12),p(4,2.4,9),p(0,3.8,16),p(0,2.4,-12),0x754028);
    windows(mesh,p(3.2,2.4,-10),p(3.2,2.4,6),2.3,9,1,0xff9635,350);
  }
  mesh.box(0,3.6,-2,6.3,2.2,16,0x55221c);
  mesh.box(0,4.8,-2,7.3,0.28,17,0xe29b4d);
  mesh.quad([-3,-0.3,-11],[3,-0.3,-11],[4,2.4,-12],[-4,2.4,-12],0x592517);
  for(const [z,h,w] of [[-6,11,6],[4,19,8],[12,12,6]]) {
    mesh.box(0,h/2+3,z,0.22,h+6,0.22,0x935027);
    const sail=(u,v)=>[u*w*0.47,5.3+h*v+u*(1-5*v),z-u*w*(1-0.39*v*v)];
    for(let i=0;i<7;i++) {
      const t=i/7,b=(i+1)/7;
      mesh.quad(sail(0,t+0.014),sail(1,t+0.014),sail(1,b),sail(0,b),rgb(0xff2912,1.14-0.09*i),rgb(0xff5418,1-0.08*i));
      mesh.quad(sail(0,t),sail(1,t),sail(1,t+0.014),sail(0,t+0.014),0x601813);
    }
  }
  return mesh;
}

function ferryWake() {
  const mesh=new Mesh();
  for(const side of [-1,1]) {
    const p=(u,v)=>[side*(4+v*16+u*(1+5*v)),0,5-65*v,87.5+u*0.48,v];
    mesh.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),0xafd9d8);
  }
  halo(mesh,[0,0,0],0xffc777,85);
  return mesh;
}

// Subdivide only near the camera. Large tiles can cross the near clip plane.
function quayPaving(mesh,eye) {
  const n=eye?7:1;
  for(const {inland,edge} of quays) for(let i=1;i<edge.length;i++) {
    const [z,x]=edge[i-1],[v,u]=edge[i];
    if (eye && (eye[2]<z-48 || eye[2]>v+48)) continue;
    const rows=Math.ceil(Math.max(Math.abs(x-inland),Math.abs(u-inland))/12);
    const cols=Math.ceil(Math.hypot(u-x,v-z)/12);
    const tile=(a,b)=>[mix(inland,mix(x,u,a/cols),b/rows),eye?-0.006:-0.025,mix(z,v,a/cols)];
    for(let a=0;a<cols;a++) for(let b=0;b<rows;b++) {
      if (eye) {
        const [cx,,cz]=tile(a+0.5,b+0.5);
        if (Math.abs(cx-eye[0])>48 || Math.abs(cz-eye[2])>48) continue;
      }
      for(let j=0;j<n;j++) for(let k=0;k<n;k++) {
        const a0=a+j/n,a1=a+(j+1)/n,b0=b+k/n,b1=b+(k+1)/n;
        paving(mesh,tile(a0,b0),tile(a1,b0),tile(a1,b1),tile(a0,b1),b===rows-1?0x615444:b%4?0x544e47:0x413d38);
      }
    }
  }
}

function promenades(mesh,lamps) {
  quayPaving(mesh);
  for(const {inland,edge,gaps,ends} of quays) {
    for(const [x,z,u] of ends) {
      mesh.box((x+u)/2,0.4,z,Math.abs(x-u),1,0.7,0x33404a);
      mesh.box((x+u)/2,0.94,z,Math.abs(x-u),0.09,0.76,0xffca7c);
    }
    for(let i=1;i<edge.length;i++) {
      const [z,x]=edge[i-1], [v,u]=edge[i];
      const p=(t,y)=>[mix(x,u,t),y,mix(z,v,t)];
      mesh.quad(p(0,-3),p(1,-3),p(1,0),p(0,0),0x293844);
      const length=Math.hypot(u-x,v-z);
      for(const inset of [1.4,1.76,4.6]) {
        const trim=(t,w)=>[mix(x,u,t)+Math.sign(inland-x)*(inset+w),0.003,mix(z,v,t)];
        mesh.quad(trim(0,0),trim(1,0),trim(1,0.12),trim(0,0.12),0xa79472);
      }
      const count=Math.ceil(length/5);
      for(let j=0;j<count;j++) {
        const a=j/count,b=(j+1)/count;
        const [px,,pz]=p(a,0);
        if (gaps.some(([start,end])=>pz>start && pz<end)) continue;
        mesh.box(px,0.37,pz,0.12,0.94,0.12,0x867965);
        mesh.quad(p(a,0.7),p(b,0.7),p(b,0.81),p(a,0.81),0x925439);
        mesh.quad(p(a,0.81),p(b,0.81),p(b,0.85),p(a,0.85),0xffcd86);
        if (j%3===0) {
          const plaque=(t,h)=>[px+Math.sign(inland-px)*t,h,pz+(h-0.58)*0.45];
          mesh.quad(plaque(0,0.5),plaque(0.35,0.5),plaque(0.35,0.76),plaque(0,0.76),0xc79748);
        }
        if (j%5===0) halo(lamps,p(a,0.95),0xffbb60,60);
      }
    }
  }
  // The reflecting pool and the palms mark the former railway terminus.
  mesh.box(-549,-0.06,175,10,0.2,38,0x265360);
  for(const x of [-559,-539]) for(let z=158;z<=191;z+=11) palm(mesh,lamps,x,z,8);
  // The illuminated trellises follow the Avenue of Stars past Victoria Dockside.
  for(const [x,z] of trellises) {
    for(let i=-12;i<12;i++) {
      const shadow=(j,w)=>[x-0.6*j+w,0.004,z+j*1.35];
      mesh.quad(shadow(i,-5),shadow(i,5),shadow(i+0.56,5),shadow(i+0.56,-5),0x332f2b);
      const rib=(j,t)=>[x-0.6*j+t*5,5.6+1.25*Math.sin(j*0.27)+0.6*t*t,z+j*1.35];
      mesh.quad(rib(i,-1),rib(i,1),rib(i+0.64,1),rib(i+0.64,-1),i%3?0x42695b:0xc79558);
      for(const d of [-1,1]) {
        const lower=j=>{const a=rib(j,d);a[1]-=0.22;return a};
        mesh.quad(rib(i,d),rib(i+1,d),lower(i+1),lower(i),0xffda87);
      }
      if (i%8===0) {
        mesh.box(x-i*0.6,2.4,z+i*1.35,0.28,5.2,0.28,0xcaab7b);
        for(const d of [-1,1]) mesh.quad([x-i*0.6-0.18,2,z+i*1.35],[x-i*0.6+0.18,2,z+i*1.35],
          rib(i+0.24,d),rib(i,d),0xc19d62);
        halo(lamps,rib(i,1),0xffcf84,60);
      }
    }
  }
}

function islandPier(mesh,lamps,{x,z,w,d}) {
  mesh.box(x,-1,z,w,2.4,d,0x354752);
  for(const side of [-1,1]) {
    const wall=(u,y)=>[x+u,y,z+side*17];
    windows(mesh,wall(-43,0),wall(43,0),7,21,2,0x21404a);
    mesh.box(x,4,z+side*17,86,0.46,0.5,0xb5ab87);
    for(let j=-42;j<=42;j+=8.4) {
      mesh.box(x+j,3.8,z+side*17,0.35,7.6,0.45,0xada487);
      halo(lamps,wall(j,6.8),0xffca77,60);
    }
    const end=x+side*43;
    windows(mesh,[end,0,z-17],[end,0,z+17],7,8,2,0x244444);
  }
  mesh.box(x,7.3,z,88,0.57,37,0x597880);
  mesh.box(x,7.9,z,88,0.66,31,0x3f5154);
}

function ferryPier(mesh,lamps,{x,z,w}) {
  const central=x> -300, span=w/2;
  for(const mid of central?[z-24,z+24]:[z]) {
    mesh.box(x,-1,mid,w,3,36,0x324343);
    for(const y of [0.6,5.1,9.6]) mesh.box(x,y,mid,w,0.56,35,0xe6d6ad);
    for(const d of [-1,1]) {
      const side=(a,y)=>[x+a,y,mid+16*d];
      windows(mesh,side(-span,1),side(span,1),8.5,32,2,0x193d36);
      const end=(a,y)=>[x+span*d,y,mid+a];
      windows(mesh,end(-16,1),end(16,1),8.5,9,2,0x245849);
      for(let j=-15;j<=15;j+=5) mesh.box(x+(span+0.12)*d,5,mid+j,0.48,9,0.46,0xffdb9c);
      for(const y of [2,5,6.3,9]) mesh.box(x+(span+0.1)*d,y,mid,0.36,0.32,34,0xecc88b);
      mesh.tri(end(-18,10),end(18,10),end(0,14),0xd6c6a4);
      mesh.quad(end(0,14),end(d*18,10),[x-span*d,10,mid+d*18],[x-span*d,14,mid],d>0?0x285751:0x143933);
      for(let i=-span+3;i<span;i+=7) {
        mesh.box(x+i,5,mid+16.3*d,0.6,9,0.6,0xb7b9a2);
        mesh.box(x+i,0,mid+17.8*d,0.72,6,0.72,0x131f25);
        halo(lamps,side(i,9.1),0xffc571,60);
      }
    }
  }
  if (!central) return;
  mesh.box(x+42,5,z,34,11,45,0xefdbaf);
  mesh.box(x+42,16,z,12,17,12,0xe9cc99);
  for(const y of [10,14,23]) mesh.box(x+42,y,z,14,0.65,14,0x974732);
  for(const d of [-1,1]) {
    const face=(u,v)=>[x+42+d*6.1,18+v,z+u];
    const rim=i=>face(3.2*Math.sin(i*Math.PI/12),3.2*Math.cos(i*Math.PI/12));
    for(let i=0;i<24;i++) mesh.tri(face(0,0),rim(i),rim(i+1),0xffecb2);
    mesh.tri([x+42+d*6.2,18,z-0.25],[x+42+d*6.2,18,z+0.25],[x+42+d*6.2,20.8,z],0x18272a);
    const roof=(u,v)=>[x+42+d*u,24,z+d*v];
    mesh.tri(roof(7,-7),roof(7,7),[x+42,31,z],0x28655b);
    mesh.tri(roof(-7,7),roof(7,7),[x+42,31,z],0x1b403e);
  }
  mesh.box(x+42,32,z,0.48,5,0.48,0xffd183);
}

function culturalCentre(mesh,lamps,{x,z,w,d,name}) {
  mesh.box(x,4.7,z,40,10.6,108,0x362322);
  for(const dir of [-1,1]) {
    const foyer=(s,y,r)=>[x+dir*r,y,z+s];
    windows(mesh,foyer(-54,0,20.2),foyer(54,0,20.2),10,46,2,0xffbd74,375);
    mesh.box(...foyer(0,9.9,21),2.1,0.2,109,0xffd294);
    for(let i=0;i<8;i++) {
      const t=8-i;
      mesh.box(...foyer(0,0.1*i,26-i*0.68),1.38*t,0.22+0.2*i,35-i,0xc3a489);
    }
    for(let i=-8;i<=8;i++) {
      const s=i*6.7;
      if (Math.abs(i)>1) {
        const col=(u,t,v)=>[...foyer(s+u+i*0.56*t,10-10*t,21+t*8+v),6300+u*2,t*22];
        for(const v of [0,1.3]) mesh.quad(col(-1,0,v),col(1,0,v),col(1,1,v),col(-1,1,v),0xe0b28f);
        for(const u of [-1,1]) mesh.quad(col(u,0,0),col(u,0,1.3),col(u,1,1.3),col(u,1,0),0x935e47);
      }
      mesh.box(...foyer(s,9.57,21.65),0.6,0.47,0.6,0xffecb6);
      if (i%2===0) halo(lamps,foyer(s,8.9,22.3),0xff9647,60);
    }
    for(let i=-3;i<=3;i++) {
      const door=(u,y)=>foyer(i*2.7+u,y,21.3);
      windows(mesh,door(-1.3,1.56),door(1.3,1.56),4.8,2,1,0xf5c985,375);
      mesh.box(...door(-1.32,3.91),0.21,4.8,0.14,0xc99451);
      mesh.box(...door(0,3.17),0.31,1.2,0.09,0xeacc96);
    }
    mesh.box(...foyer(0,6.6,24),7.8,0.5,20,0xb38a60);
    mesh.box(...foyer(0,6.32,27.9),0.12,0.13,20,0xffecae);
    signPanel(mesh,name,(u,v)=>foyer(dir*(u-0.5)*18,6.8+v*3.7,27.95));
    for(const s of [-44,-25,25,44]) palm(mesh,lamps,x+dir*33,z+s,7.6);
    const wall=(i,y)=>[x+dir*(w/2-2),y,z+i*d/32];
    const peak=i=>34+0.084*i*i;
    const lip=i=>wall(i,peak(i));
    for(let i=-16;i<16;i++) {
      const base=j=>[x+dir*22,10,z+j*3.4];
      const tile=(j,t)=>{
        const a=base(j), b=lip(j);
        return [mix(a[0],b[0],t),mix(10,b[1],t),mix(a[2],b[2],t),6200+j*8,(b[1]-10)*t*2];
      };
      for(let j=0;j<8;j++) {
        const a=j/8,b=a+0.125;
        const wash=0.76+0.11*Math.sin(i/6)+0.31*Math.exp(-j*0.68);
        mesh.quad(tile(i,a),tile(i+1,a),tile(i+1,b),tile(i,b),rgb(0xe4aa8d,wash));
      }
      mesh.quad(lip(i),lip(i+1),wall(i+1,peak(i+1)+0.55),wall(i,peak(i)+0.55),0xffce80);
      mesh.quad(lip(i),lip(i+1),[x,peak(i+1),z+(i+1)*d/32],[x,peak(i),z+i*d/32],0x674f48);
    }
    const end=(u,y,v)=>[x+u,y,z+dir*v];
    const gable=(u,t)=>[...end(u*(22+6*t),mix(10,peak(16),t),54.4+13.6*t),6300+u*46,t*92];
    mesh.quad(gable(-1,0),gable(1,0),gable(1,1),gable(-1,1),0xc98d72);
    windows(mesh,end(-20,0,54.1),end(20,0,54.1),10,18,2,0xf6ac65,375);
    for(let i=-3;i<=3;i++) {
      const u=i*6;
      mesh.box(...end(u,5,55),0.87,10,1.9,0xc99c7e);
      mesh.box(...end(u,10.3,55.2),6.1,0.45,2,0xffcd86);
      if (i%2===0) continue;
      const banner=(a,t)=>end(u+a,11+t*16,55.3+t*4.8);
      mesh.quad(banner(-2.2,0),banner(2.2,0),banner(2.2,1),banner(-2.2,1),i===1?0x146569:0xa92620);
      for(let j=0;j<14;j++) {
        const h=0.36+0.22*Math.cos(j*0.36);
        const a=j*0.28-1.9;
        mesh.quad(banner(a,h),banner(a+0.14,h),banner(a+0.14,0.88),banner(a,0.88),0xffc880);
      }
      halo(lamps,end(u,10,57),0xff9b54,60);
    }
    // Shallow pools flank the harbour steps.
    mesh.box(x+48,0.1,z+dir*31,19,0.55,29,0x9b8672);
    mesh.box(x+48,0.4,z+dir*31,17,0.12,27,0x215060);
    for(let i=-2;i<=2;i++) {
      const h=2.8-0.43*i*i;
      mesh.box(x+48,h/2+0.4,z+dir*31+i*4,0.17,h,0.17,0xffda96);
      halo(lamps,[x+48,0.6,z+dir*31+i*4],0xff9e4b,60);
    }
  }
}

function artMuseum(mesh,{x,z,w,d}) {
  mesh.box(x,17,z,w-4,36,d-4,0x335369);
  mesh.box(x,36,z,w,0.62,d,0xffdca2);
  for(const dir of [-1,1]) {
    const side=(u,y,out=0)=>[x+dir*(w/2-1+out),y,z+u];
    windows(mesh,side(-55,0),side(55,0),36,44,8,0x1b4352,300);
    windows(mesh,[x-21,0,z+dir*55],[x+21,0,z+dir*55],36,18,8,0x234859,300);
    // Folded stone panels leave a glazed slot through the galleries.
    for(let i=-11;i<11;i++) {
      if (i>=-3 && i<1) continue;
      for(let j=0;j<6;j++) {
        const a=i*5, y=6+j*4;
        const tint=rgb(0xccc6b5,0.65+0.21*Math.sin(i*0.8+j*0.5));
        mesh.quad(side(a,y),side(a+5,y),side(a+5,y+4),side(a,y+4,0.9),tint,tint.map(v=>v*1.23));
      }
    }
    for(const y of [5,30]) mesh.box(x,y,z,w,0.42,d,0xffce8a);
  }
}

// A stepped tower over the K11 terraces, east of Salisbury Garden.
function dockside(mesh,{x,z}) {
  for(const [y,h,w,d,shift] of [[0,14,76,158,0],[14,14,71,146,0],[28,10,64,126,0],
    [38,67,48,66,21],[105,56,44,59,23],[161,43,38,53,26]]) {
    const mid=z+shift, top=y+h;
    mesh.box(x,top,mid,w,0.72,d,y<38?0xf2bc73:0x9e8363);
    for(const dir of [-1,1]) {
      const p=(u,v)=>[x+u*dir,y,mid+v*dir];
      const face=(a,b,length)=>{
        const n=Math.floor(length/3.6);
        windows(mesh,a,b,h,n,Math.round(h/3.5),0x1c3440,300);
        const at=(i,t)=>[mix(a[0],b[0],i/n)+0.15*dir,t,mix(a[2],b[2],i/n)+0.15*dir];
        for(let i=0;i<n;i++) mesh.quad(at(i,y),at(i+0.16,y),at(i+0.16,top),at(i,top),y<38?0xb78a58:0x928576);
      };
      face(p(w/2,-d/2),p(w/2,d/2),d);
      face(p(-w/2,d/2),p(w/2,d/2),w);
      if (y<38) for(let j=-2;j<=2;j++) {
        mesh.box(x+dir*w/2,top-1.6,mid+24*j,1.4,2.4,16,0x295339);
      }
    }
  }
}

function peninsula(mesh,{x,z}) {
  const block=(u,v,w,d,h)=>{
    mesh.box(u,h/2-0.5,v,w,h+1,d,0x997552);
    for(const dir of [-1,1]) {
      const front=(s,t)=>[u+dir*(w/2+0.06),t,v+s];
      windows(mesh,front(-d/2,3),front(d/2,3),h-3,Math.round(d/3),Math.round((h-3)/3.3),0xc7a883);
      windows(mesh,[u-w/2,3,v+dir*(d/2+0.06)],[u+w/2,3,v+dir*(d/2+0.06)],h-3,Math.round(w/3),Math.round((h-3)/3.3),0xb0916a);
      for(let s=1-d/2;s<d/2;s+=5) mesh.box(...front(s,h/2),0.44,h,0.5,0xffdb9c);
    }
    if (h===28) for(const side of [-1,1]) {
      for(const axis of [0,1]) {
        const length=axis?d:w;
        const face=(s,t)=>[u+side*(axis?w/2+0.19:s),t,v+side*(axis?s:d/2+0.19)];
        for(let i=2;i<length-1;i+=3.5) {
          const s=i-length/2;
          for(let j=0;j<7;j++) {
            const y=1+j*3.48;
            const tint=(i*2+j)%5<2 ? 0xffc477 : 0x362f32;
            mesh.quad(face(s-0.8,y),face(s+0.8,y),face(s+0.8,y+2.18),face(s-0.8,y+2.18),tint);
          }
        }
      }
    }
    for(const y of [4,h-4,h]) mesh.box(u,y,v,w+0.7,0.68,d+0.7,0xffce83);
  };
  block(x-18,z,25,48,106);
  block(x-18,z,28,106,28);
  for(const dir of [-1,1]) block(x+14,z+dir*42,36,22,28);
  mesh.box(x+3,4,z,15,0.9,27,0xd99043);
  for(const dir of [-1,1]) mesh.box(x+10,2,z+dir*12,0.8,4,0.8,0xffebbb);
}

function tamar(mesh,{x,z}) {
  mesh.box(x-13,0,z,29,0.5,107,0x2a553d);
  for(const [mid,y,h,d] of [[z-37,0,94,32],[z+37,0,94,32],[z,66,28,42]]) {
    mesh.box(x+5,y+h/2,mid,31,h,d,0x20404b);
    for(const dir of [-1,1]) {
      const front=(s,v)=>[x+5+dir*15.6,y+v,mid+s];
      windows(mesh,front(-d/2,0),front(d/2,0),h,Math.round(d/2),Math.round(h/3.5),0x24414f,300);
      for(const s of [-1,1]) mesh.box(...front(s*d/2,h/2),0.6,h,0.6,0xc0caca);
    }
  }
  mesh.box(x+5,94,z,32,0.7,107,0xc4e8ee);
}
