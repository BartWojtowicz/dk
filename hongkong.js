"use strict";

function inland(city,x,z) {
  const outline=z< -2540 ? city.lantau : x< -340 ? city.kowloon : city.island;
  let inside=false;
  let a=outline[outline.length-1];
  for(const b of outline) {
    if ((a.x>x)!==(b.x>x) && z<a.z+(b.z-a.z)*(x-a.x)/(b.x-a.x)) inside=!inside;
    a=b;
  }
  return inside;
}

// A cut follows the road deck, including its level junctions. Farther away the ridge
// rolls down towards the south coast. Both the forest and the ground use this surface.
function southernHills(city,blocks) {
  const heights=new Map();
  function sample(x,z) {
    const key=x*8192+z;
    if (heights.has(key)) return heights.get(key);
    const p={x,z};
    locate(city,p);
    const r=p.road, d=Math.hypot(x-r.a.x-r.ux*p.along,z-r.a.z-r.uz*p.along);
    const fall=clamp((x-1210)/312,0,1);
    const crest=hill(x,z)*(1-fall*fall);
    const folds=13*Math.sin(z*0.024+x*0.017)+6*Math.cos(x*0.076-z*0.031);
    const natural=crest-2+clamp(crest/45,0,1)*folds;
    const t=clamp((d-34)/57,0,1);
    const y=Math.max(-0.18,mix(altitude(r,p.along)-8,natural,t*t*(3-2*t)));
    heights.set(key,y);
    return y;
  }
  // Match the diagonal used by Mesh.quad so trees on steep slopes stay rooted.
  function height(x,z) {
    const u=534+16*Math.floor((x-534)/16), v=-1542+16*Math.floor((z+1542)/16);
    const a=(x-u)/16,b=(z-v)/16;
    if (!a && !b) return sample(u,v);
    return sample(u,v)*(1-Math.max(a,b))+sample(u+16,v+16)*Math.min(a,b)+
      (a>b?sample(u+16,v):sample(u,v+16))*Math.abs(a-b);
  }
  // Cut level pads into the high side of villa lots. Never raise land over a road.
  for(const p of blocks) {
    if (p.name || p.x<=534) continue;
    p.base=Math.max(0,height(p.x,p.z));
    if (p.kind==="park") p.slope=height;
    if (p.kind!=="villa") continue;
    const u=534+16*Math.floor((p.x-p.w/2-534)/16), v=-1542+16*Math.floor((p.z-p.d/2+1542)/16);
    for(let x=u;x<p.x+p.w/2+16;x+=16) for(let z=v;z<p.z+p.d/2+16;z+=16)
      heights.set(x*8192+z,Math.min(p.base,sample(x,z)));
  }
  return height;
}

// Coordinates match the roads. A plot is one building footprint or public space.
function planBlocks(city) {
  const blocks = [
    {x:59,z:210,w:54,d:52,h:286,kind:"crown",name:"Two IFC"},
    {x:370,z:426,w:50,d:50,h:238,kind:"lattice",name:"Bank of China Tower"},
    {x:-817,z:-770,w:47,d:50,h:312,kind:"icc",name:"ICC"},
    {x:-738,z:-240,w:49,d:115,h:66,kind:"gallery",name:"M+"},
    {x:-66,z:158,w:58,d:44,kind:"wheel",name:"Observation Wheel",label:[217,-132]},
    {x:-530,z:129,w:138,d:49,kind:"pier",name:"Star Ferry",label:[12,-425]},
    {x:-555,z:209,w:24,d:27,kind:"clock",name:"Clock Tower",label:[169,-499]},
    {x:-520,z:385,w:60,d:136,kind:"culture",name:"Cultural Centre",label:[319,-363]},
    {x:-497,z:522,w:54,d:54,kind:"dome",name:"Space Museum",label:[556,-450]},
    {x:-433,z:553,w:46,d:112,kind:"art",name:"Museum of Art",label:[560,-301]},
    {x:-633,z:480,w:67,d:110,kind:"hotel",name:"Peninsula",label:[476,-697]},
    {x:-485,z:802,w:76,d:158,kind:"dockside",name:"Victoria Dockside",label:[889,-376]},
    {x:-215,z:-347,w:97,d:40,kind:"berth"},
    {x:-240,z:-242,w:97,d:40,kind:"berth"},
    {x:-93,z:42,w:126,d:89,kind:"pier",name:"Central Piers",label:[-77,-171]},
    {x:98,z:439,w:42,d:108,kind:"tamar",name:"Tamar Park"},
    {x:-14,z:828,w:80,d:148,kind:"hall",name:"Convention Centre"},
    {x:-815,z:484,w:122,d:146,kind:"park",name:"Kowloon Park",label:[484,-846]},
    {x:179,z:2145,w:50,d:78,kind:"theatre",name:"State Theatre"},
    {x:115,z:1396,w:108,d:134,kind:"park",name:"Victoria Park"},
    {x:1016,z:470,w:46,d:83,kind:"summit",name:"Peak Tower",viewHeight:21,entrance:{x:1074,z:445}},
    {x:886,z:394,w:25,d:44,kind:"lookout",name:"Peak Lookout",viewHeight:6},
    {x:1118,z:829,w:32,d:32,kind:"pavilion",name:"Lions Pavilion",viewHeight:7},
    {x:-2155,z:1420,w:88,d:144,kind:"park",name:"Kowloon Walled City Park"},
    {x:-1680,z:2594,w:94,d:128,kind:"megabox",name:"MegaBox"},
    {x:-1456,z:1710,w:170,d:156,kind:"stadium",name:"Kai Tak Stadium"},
    {x:280,z:-484,w:38,d:62,kind:"temple",name:"Man Mo Temple"},
    {x:520,z:772,w:54,d:54,kind:"round",name:"Hopewell Centre"},
    {x:-1632,z:1287,w:76,d:70,kind:"degrees"},
    {x:-23,z:2705,w:27,d:78,kind:"fireboat",name:"Fireboat Gallery",label:[2690,-89]},
    {x:123,z:2664,w:81,d:142,kind:"square",name:"Taikoo Square",label:[2614,207]},
    {x:756,z:1865,w:444,d:222,kind:"oval",name:"Happy Valley"}
  ];
  const reserved = blocks.slice();
  const summit=reserved.find(p=>p.kind==="summit");
  for(const p of reserved) {
    const plot={x:p.x,z:p.z};
    locate(city,plot);
    if (p.viewHeight) {
      p.base=altitude(plot.road,plot.along);
      plot.road.lookout=p;
      if (p===summit) for(const road of plot.road.b.roads) road.lookout=p;
    }
    p.face=Math.sign(-plot.offset*plot.road.uz);
    if (p.kind==="degrees") {
      p.yaw=plot.road.yaw;
      city.drive=p.drive=hotelDrive(plot);
    }
    if (p.kind==="square") {
      plot.road.openSide=Math.sign(plot.offset);
      continue;
    }
    if (p.kind!=="park" && p.kind!=="oval" && p.kind!=="stadium") {
      if (plot.road.coast!==Math.sign(plot.offset)) {
        const {road,along,offset}=plot;
        road.plaza={side:Math.sign(offset),along,span:36+(Math.abs(road.ux)*p.w+Math.abs(road.uz)*p.d)/2};
      }
      continue;
    }
    for(const road of city.roads) {
      const dx=p.x-road.a.x, dz=p.z-road.a.z;
      const along=clamp(dx*road.ux+dz*road.uz,0,road.length);
      const u=dx-road.ux*along, v=dz-road.uz*along;
      if (Math.hypot(u/p.w,v/p.d)<(p.kind==="oval"?1.24:p.kind==="stadium"?1.08:1.55)) {
        road.openSide=Math.sign(u*road.uz-v*road.ux);
      }
    }
  }
  for(let i=-3014;i<1540;i+=48) for(let j=-1506;j<4090;j+=48) {
    const rand=randomSource(Math.imul(i,73856093)^Math.imul(j,19349663));
    const x=i+rand()*12, z=j+rand()*12;
    if (!inland(city,x,z)) continue;
    if (reserved.some(p=>{
      const gap=p.kind==="summit"?45:p.kind==="stadium"?63:p.kind==="crown" || p.kind==="gallery"?45:21;
      return Math.abs(p.x-x)<p.w/2+gap && Math.abs(p.z-z)<p.d/2+gap;
    })) continue;
    const plot={x,z};
    locate(city,plot);
    const {road,along}=plot;
    const clearance=Math.hypot(x-road.a.x-along*road.ux,z-road.a.z-along*road.uz);
    const size=Math.min(36,(clearance-road.width-pavement-10)*1.4);
    if (size<15) continue;
    if (x< -2200 && clearance>235) continue;
    const area=road.district;
    const wooded=x>1180 || area==="Kowloon Tong" || area==="The Peak" || area==="Pok Fu Lam" || area==="Mount Davis" || area==="Happy Valley" || hill(x,z)>48 || x>780 && z>2150;
    const green=wooded && rand()<0.86 || area==="Kai Tak" && z>2100 || rand()<0.045;
    const office=area==="Kowloon Bay" || area==="Central" || area==="West Kowloon" || road.name==="Taikoo Place";
    const estate=area==="Kwun Tong" || area==="Kowloon City" || area==="Hung Hom" || area==="Quarry Bay" && !office ||
      area==="North Point" || area==="Sham Shui Po" && x< -1800;
    // Keep the ferry approaches low so the towers behind them break the skyline.
    const piers=area==="Central" && x<130 && z<0;
    const station=area==="West Kowloon" && x> -870 && z< -285;
    const admiralty=x<370 && z>200 && z<640;
    const height=office ? (piers?82:station || admiralty?96:198) : 120;
    const heightSeed=rand();
    const h=wooded ? 12+heightSeed*14 : estate ? 74+26*Math.sin(z*0.014)+heightSeed*18 :
      mix(office?55:24,height,heightSeed**2);
    const ridge=x>640 && z<1550 && wooded;
    blocks.push({x,z,w:size*(0.6+0.4*rand()),d:size*(0.67+0.33*rand()),h,
      kind:green || distance(summit,plot)<175 ? "park" : ridge?"villa":office?"office":estate?"estate":"homes"});
  }
  city.slope=southernHills(city,blocks);
  // Local x runs into the lot and local z follows its street frontage.
  function frontageLot(from,to,side,along,d,w,kind,name) {
    const road=city.nodes[from].roads.find(r=>r.b.id===to), {a,ux,uz}=road;
    const at=(u,v)=>{
      const s=along+side*v, r=side*(road.width+pavement+1+u);
      return {x:a.x+ux*s+uz*r,z:a.z+uz*s-ux*r};
    };
    const site={...at(w/2,0),at,road,side,along,d,w,kind,name};
    road.site=site;
    for(let i=blocks.length-1;i>=reserved.length;i--) {
      const p=blocks[i], dx=p.x-site.x, dz=p.z-site.z;
      if (Math.abs(dx*ux+dz*uz)*2<d+Math.abs(ux)*p.w+Math.abs(uz)*p.d+6 &&
          Math.abs(dx*uz-dz*ux)*2<w+Math.abs(uz)*p.w+Math.abs(ux)*p.d+6) blocks.splice(i,1);
    }
    blocks.push(site);
  }
  frontageLot(6,7,1,173,76,45,"hsbc","HSBC Main Building");
  frontageLot(6,0,1,98,51,43,"jardine","Jardine House");
  frontageLot(45,46,1,202,64,51,"plaza","Central Plaza");
  frontageLot(24,51,1,90,78,35,"chungking","Chungking Mansions");
  frontageLot(92,93,1,85,38,22,"lui","Lui Seng Chun");
  frontageLot(105,219,-1,132,79,31,"depot","Cattle Depot Artist Village");
  frontageLot(125,124,1,168,130,48,"monster","Monster Building");
  frontageLot(134,102,1,80,54,38,"langham","Langham Place");
  frontageLot(84,89,1,135,78,83,"arch","The Arch");
  frontageLot(6,147,-1,81,62,54,"center","The Center");
  frontageLot(44,45,1,206,92,55,"lippo","Lippo Centre");
  frontageLot(74,75,1,113,54,33,"market","Western Market");
  frontageLot(48,15,-1,82,32,18,"blue","Blue House");
  frontageLot(26,27,-1,240,83,74,"coliseum","Hong Kong Coliseum");
  frontageLot(128,124,1,110,65,58,"eastTower","One Island East");
  openPromenades(city,reserved);
  blocks.push(
    {x:-1404,z:-2328,w:32,d:78,name:"Noah’s Ark",base:4,viewHeight:30,kind:"ark",label:[-2240,-1302]},
    {x:-854,z:-3756,w:78,d:56,name:"Tung Chung Fort",base:24,viewHeight:5,kind:"fort",entrance:{x:-854,z:-3694}},
    {x:1061,z:-4335,w:78,d:161,name:"Shek Pik Reservoir",base:15,viewHeight:10,kind:"dam",entrance:{x:1141,z:-4314},label:[-4240,928]},
    {x:234,z:-5588,w:101,d:24,name:"Tai O Stilt Houses",base:2,viewHeight:4,kind:"stilts",entrance:{x:234,z:-5520},label:[-5640,165]},
    {x:462,z:-3951,w:28,d:28,name:"Lotus Pavilion",base:205,viewHeight:5,kind:"pond",entrance:{x:448,z:-4023},label:[-3790,471]},
    {x:270,z:-4078,w:70,d:48,name:"Wisdom Path",kind:"wisdom",entrance:{x:268,z:-4150},label:[-3968,201]},
    {...buddhaSite,w:50,d:50,name:"Tian Tan Buddha",kind:"buddha",entrance:{x:buddhaSite.x-buddhaSite.radius,z:buddhaSite.z},label:[-4094,550]},
    {x:410,z:-4247,w:78,d:42,name:"Po Lin Monastery",entrance:{x:344,z:-4206},kind:"monastery",label:[-4480,423]},
    {x:ropeway[0][0],z:ropeway[0][2],w:40,d:48,name:"Tung Chung Cable Car",kind:"cable",label:[-4020,-1110]},
    {x:ropeway.at(-1)[0],z:ropeway.at(-1)[2],w:40,d:48,name:"Ngong Ping Station",kind:"cable",label:[-4470,-90]}
  );
  for(const site of blocks) if (["ark","fort","dam","stilts","pond"].includes(site.kind)) {
    const p={x:site.x,z:site.z};
    locate(city,p);
    p.road.lookout=site;
  }
  return blocks;
}

// Alternate three and four wings around a shaded service core.
function housingBlock(mesh,{x,z,w,d,h}) {
  const corner=(u,v,y)=>[x+w*u,y,z+d*v];
  const band=Math.floor(z/180);
  const wall=band%2?0x514550:0x344c5c;
  const shade=band%3?0x182439:0x312337;
  for(const s of [-1,1]) for(const turn of [false,true]) {
    const p=(u,v,y)=>turn?corner(s*v,-s*u,y):corner(s*u,s*v,y);
    if (band%2 && turn && s===1) {
      windows(mesh,p(-0.2,0.2,-2),p(0.2,0.2,-2),h+2,4,Math.round(h/3),shade);
      mesh.quad(p(-0.2,0.2,h),p(0.2,0.2,h),p(0.2,0,h),p(-0.2,0,h),0x212730);
      continue;
    }
    const a=p(-0.2,0.5,-2), b=p(0.2,0.5,-2), c=p(0.2,0.2,-2), e=p(0.5,0.2,-2);
    const rows=Math.round(h/3);
    windows(mesh,a,b,h+2,6,rows,wall);
    windows(mesh,b,c,h+2,3,rows,shade);
    windows(mesh,c,e,h+2,3,rows,0x293337);
    mesh.quad(p(-0.2,0.5,h),p(0.2,0.5,h),p(0.2,0,h),p(-0.2,0,h),0x212730);
    mesh.quad(p(-0.021,0.502,0),p(0.021,0.502,0),p(0.021,0.502,h),p(-0.021,0.502,h),shade);
  }
  mesh.box(x,h+1.5,z,w*0.28,4,d*0.28,0x343b3c);
  if (band%3===0) mesh.box(x+0.07*w,h+4.4,z,0.13*w,2.4,0.2*d,0x675345);
}

function hillsideVilla(mesh,lamps,{x,z,w,d,h}) {
  const floors=Math.floor(h/7)+1, height=floors*3.4;
  mesh.box(x,-14,z,w,28,d,0x303935);
  for(const s of [-1,1]) {
    const foot=(u,h,k)=>[x+u*(w/2+k),h,z+s*(d/2+k)];
    mesh.quad(foot(-1,-18,4),foot(1,-18,4),foot(1,-1,0.1),foot(-1,-1,0.1),0x293f31);
  }
  for(const s of [-1,1]) {
    const wall=z+s*(d/2-0.41);
    windows(mesh,[x-w/2,0,wall],[x+w/2,0,wall],height,6,floors,0x725947);
    for(let j=-2;j<=2;j++) {
      mesh.box(x+j*w*0.21,-11,z+s*d/2,0.53,22,0.64,0x4f5651);
      mesh.box(x+s*w/2,-11,z+j*d*0.21,0.64,22,0.53,0x4f5651);
    }
  }
  mesh.box(x,height/2,z,w-1,height,d-1,0x63594f);
  for(const s of [-1,1]) {
    const facade=(u,y,v)=>[x+s*(w/2+v),y,z+u*d];
    windows(mesh,facade(-0.43,0,-0.4),facade(0.43,0,-0.4),height,7,floors,0x967257);
    for(let i=0;i<floors;i++) {
      const y=i*3.4;
      mesh.box(...facade(0,y,-0.3),1.9,0.31,d,0xc0ad8e);
      mesh.box(...facade(0,y+1,0.59),0.12,0.13,d,0x877b69);
    }
    mesh.box(...facade(0,height+0.25,0),0.16,0.15,d,0xffcb81);
  }
  mesh.box(x,height,z,w+1,0.39,d+1,0x9b988d);
  mesh.box(x,height+1,z,w*0.52,2,d*0.7,0x3e4646);
  halo(lamps,[x-w/2-0.8,3,z],0xf3b670,60);
}

function highRise(mesh,lot,rand) {
  const {x,z,w,d,h,kind}=lot;
  if (kind==="estate") return housingBlock(mesh,lot);
  const office=kind!=="homes";
  const profile=Math.floor(Math.abs(x+z))%4;
  const wall=office?[0x0b2548,0x083b42,0x322344,0x192c50]:[0x533847,0x25424b,0x534551,0x263957];
  const tint=rgb(wall[profile],0.52+rand()*0.49);
  const light=rand()<0.6?[0xffb550,0x6cfff1,0xff7086,0xffdd94][profile]:0x49bfff;
  const level=(y,height,scale)=>{
    const u=w*scale/2, v=d*scale/2, top=y+height;
    if (kind==="office" && profile===3) {
      // Splayed corners catch the light between the dark glass faces.
      for(const s of [-1,1]) {
        const rim=[[u,-v*0.56],[u,v*0.56],[u*0.56,v],[-u*0.56,v],[-u,v*0.56]];
        for(let i=1;i<rim.length;i++) {
          const at=(j,h,k=1)=>[x+s*rim[j][0]*k,h,z+s*rim[j][1]*k];
          const a=at(i-1,y), b=at(i,y);
          windows(mesh,a,b,height,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/2.3),Math.ceil(height/3.5),i%2?tint:0x366687,300);
          mesh.tri(at(i-1,top),at(i,top),[x,top,z],0x192331);
          mesh.quad(at(i-1,top-1,1.01),at(i,top-1,1.01),at(i,top,1.01),at(i-1,top,1.01),light);
        }
      }
      return;
    }
    mesh.quad([x-u,top,z-v],[x-u,top,z+v],[x+u,top,z+v],[x+u,top,z-v],0x192331);
    for(const side of [-1,1]) {
      const a=[x-side*u,y,z+side*v];
      const b=[x+side*u,y,z+side*v];
      const c=[x+side*u,y,z-side*v];
      windows(mesh,a,b,height,Math.round(w*scale/2.5),Math.ceil(height/3.2),tint,office?300:200);
      windows(mesh,b,c,height,Math.round(d*scale/2.5),Math.ceil(height/3.2),tint.map(v=>v*0.68),office?300:200);
    }
  };
  level(-2,h+2,kind==="gallery"?0.78:1);
  if (kind==="gallery") {
    const screen=(u,v)=>[x+w*0.4,11+v*55,z+d*u,420+u*40,v*20];
    mesh.quad(screen(-0.5,0),screen(0.5,0),screen(0.5,1),screen(-0.5,1),0xfe632c);
    mesh.box(x,5,z,w+12,12,d+6,0x26374a);
    mesh.box(x,11,z,w+12,0.8,d+6,0xfeaa4b);
  } else if (kind==="icc" || kind==="crown") {
    const icc=kind==="icc";
    for(let i=0;i<4;i++) {
      const scale=1-i*(icc?0.035:0.11);
      level(h+i*6,6,scale);
      mesh.box(x,h+i*6,z,w*scale+0.5,icc?0.65:1.9,d*scale+0.5,0xb4ffff);
    }
    for(const dir of [-1,1]) for(const k of [-1,1]) {
      if (icc) {
        mesh.box(x+dir*w/2,h/2,z+k*d/2,4,h,4,0x0b1424);
        mesh.box(x+dir*(w/2+2),h/2,z+k*(d/2-2),1.6,h,1.6,0xb9dbff);
      } else {
        for(let i=0;i<5;i++) {
          const y=h+13+3*i;
          mesh.box(x+dir*(w/2-i*3.1),y/2,z+k*d/2,1.1,y,1.1,0x7ad4fa);
          mesh.box(x+dir*w/2,y/2,z+k*(d/2-i*3.1),1.1,y,1.1,0x7ad4fa);
        }
      }
    }
  } else if (h>53) {
    if (profile===0) {
      level(h,6,0.82);
      level(h+6,5,0.56);
    } else if (profile===1) {
      mesh.box(x-w*0.21,h+3,z,0.47*w,6.2,d*0.8,0x303935);
      mesh.box(x-w*0.21,h+9,z,0.24*w,6,0.43*d,0x413b32);
    } else level(h,8,0.62);
    if (office) {
      if (profile===0 || profile===2) mesh.box(x,h,z,w+0.5,0.7,d+0.5,light);
      if (profile===2) for(const i of [-1,1]) mesh.box(x+i*w/2,h/2,z,0.9,h,0.22*d,0x486796);
      if (h>120) for(const side of [-1,1]) mesh.box(x+side*w/2,h/2,z+d/2,0.56,h,0.56,light);
    } else {
      mesh.box(x+w*0.26,h+1.5,z-d*0.28,4,3.8,5,0x413731);
    }
  }
  if (h>90 && office) mesh.box(x,h+(kind==="crown" || kind==="icc"?25:9),z,1.7,1.7,1.7,0xff361b);
}

function observationWheel(mesh,lamps,lot) {
  const at = (x,y,z=0)=>[lot.x-0.8*x-0.6*z,32+y,lot.z-0.6*x+0.8*z];
  const rim = (i,r,z=0)=>at(r*Math.cos(i*Math.PI/21),r*Math.sin(i*Math.PI/21),z);
  for(const side of [-1,1]) {
    const z=side*2;
    for(const x of [-14,14]) {
      mesh.quad(at(-1,0,z),at(1,0,z),at(x+1,-32,z),at(x-1,-32,z),0xb48e6e);
    }
    for(let i=0;i<42;i++) {
      mesh.quad(rim(i,28,z),rim(i+1,28,z),rim(i+1,28.6,z),rim(i,28.6,z),rgb(0xff3d1c,3));
      mesh.quad(rim(i,26,z),rim(i+1,26,z),rim(i+1,26.24,z),rim(i,26.24,z),rgb(0xffb14e,2));
      mesh.tri(at(0,0,z),rim(i,28,z),rim(i+0.036,28,z),i%3?0x897574:0xffba70);
      if (side===1) {
        const [x,y,z0]=rim(i,28);
        mesh.box(x,y-0.7,z0,2.1,1.8,2.4,0x4e1817);
        mesh.box(x,y-0.39,z0,2.14,0.82,2.44,0xffd484);
        halo(lamps,rim(i,28,-2.4),0xff6226,60);
      }
    }
  }
  mesh.box(...at(0,0),3,3,6,0xff791c);
  mesh.box(...at(0,-33),58,3,44,0x263744);
}

function clockTower(mesh,lamps,{x,z}) {
  mesh.box(x,-1,z,24,2.4,27,0x253445);
  mesh.box(x,17,z,8,34,8,0x944930);
  for(let i=0;i<8;i++) {
    const p=(j,r,y)=>[x+r*Math.cos(j*Math.PI/4),y,z+r*Math.sin(j*Math.PI/4)];
    mesh.quad(p(i,3.8,34),p(i+1,3.8,34),p(i+1,3.8,40),p(i,3.8,40),i%2?0xb77755:0x422f28);
    mesh.box(...p(i,3.8,37),0.52,6,0.52,0xffd791);
    for(let j=0;j<6;j++) {
      const dome=(u,k)=>p(u,4*Math.cos(k*Math.PI/12),40+4*Math.sin(k*Math.PI/12));
      mesh.quad(dome(i,j),dome(i+1,j),dome(i+1,j+1),dome(i,j+1),i%2?0x637b69:0x406158);
    }
  }
  for(const y of [2,24,26,34,40]) mesh.box(x,y,z,9,0.6,9,0xffdb9e);
  for(const side of [-1,1]) {
    for(const d of [-1,1]) mesh.box(x+3.9*d,17,z+3.9*side,0.42,34,0.42,0xd5a981);
    for(const axis of [0,1]) {
      const face=(u,v,h)=>[x+(axis?u:h)*side,30+v,z+(axis?h:u)*side];
      const rim=i=>face(2.7*Math.cos(i*Math.PI/16),2.7*Math.sin(i*Math.PI/16),4.09);
      for(let i=0;i<32;i++) mesh.tri(face(0,0,4.09),rim(i),rim(i+1),0xffe6ae);
      mesh.tri(face(-0.15,0,4.2),face(0.15,0,4.2),face(0,2.35,4.2),0x241d1c);
      mesh.tri(face(0,-0.15,4.2),face(0,0.15,4.2),face(-1.6,1,4.2),0x241d1c);
      halo(lamps,face(0,0,4.3),0xffb05c,70);
    }
  }
  mesh.box(x,47.5,z,0.3,7,0.3,0xe5cf91);
  halo(lamps,[x,51,z],0xff401e,60);
}

function conventionCentre(mesh,{x,z,w,d}) {
  mesh.box(x,-1,z,w,4,d,0x39464d);
  mesh.box(x,13,z,w-9,24,d-24,0x173345);
  for(const s of [-1,1]) {
    const end=(u,y)=>[x+u,y,z+s*62.1];
    windows(mesh,end(-35,1),end(35,1),24,24,7,0x254557);
    for(let i=-30;i<=30;i+=10) {
      mesh.quad(end(i-5,24),end(i-4,24),end(i+1,1),end(i,1),0xe2d6af);
      mesh.quad(end(i+5,24),end(i+4,24),end(i-1,1),end(i,1),0xb6ccd0);
    }
    const face=(u,y)=>[x+s*(w/2-4),y,z+u*s];
    windows(mesh,face(-62,2),face(62,2),23,42,7,0x215169);
    for(let i=-60;i<=60;i+=6) mesh.box(...face(i,13),0.9,24,0.9,0xc3b89e);
  }
  // The roof opens into a pair of white wings over the glass hall.
  const roof=(i,j,y)=>[x+i*4,25+14*(1-i*i/100)+0.028*j*j+y,z+j*4];
  for(let i=-10;i<10;i++) for(const end of [-18,18]) {
    const base=k=>[x+k*4,24,z+end*3.43];
    mesh.quad(base(i),base(i+1),roof(i+1,end,0),roof(i,end,0),i%2?0x416072:0x2a465d);
    mesh.quad(roof(i,end,0),roof(i+1,end,0),roof(i+1,end,-1),roof(i,end,-1),0xffecba);
  }
  for(let i=-10;i<10;i++) for(let j=-18;j<18;j++) {
    mesh.quad(roof(i,j,0),roof(i,j+1,0),roof(i+1,j+1,0),roof(i+1,j,0),
      rgb(0xb9dcec,0.68+0.25*Math.cos(i*0.3)-0.07*(j%2)));
  }
  for(let j=-18;j<18;j++) for(const end of [-10,10]) {
    mesh.quad(roof(end,j,0),roof(end,j+1,0),roof(end,j+1,-1.7),roof(end,j,-1.7),0xffe6c6);
    mesh.quad(roof(end,j,-1.7),roof(end,j+1,-1.7),roof(end,j+1,-11),roof(end,j,-11),0x6a8187);
  }
}

function stateTheatre(mesh,{x,z}) {
  mesh.box(x,9,z,42,19,74,0x806b53);
  mesh.box(x,4.4,z,44,0.8,77,0xffdca1);
  mesh.box(x,18,z,43,0.45,75,0xffad5b);
  for(const s of [-1,1]) {
    const face=(u,y)=>[x+21.1*s,y,z+u*s];
    windows(mesh,face(-36,0),face(36,0),4,24,1,0x314046);
    for(let i=-34;i<=34;i+=2) mesh.box(...face(i,11),0.45,12,0.53,0xbbaa8f);
    for(let j=-32;j<=32;j+=4) {
      mesh.box(...face(j,4.99),3.7,0.32,2.48,0xb75023);
      mesh.box(...face(j,4.8),4.2,0.15,0.36,0xffeba2);
    }
    mesh.box(...face(0,11),0.9,10,40,0x521916);
    signPanel(mesh,"cinema",(u,v)=>[x+21.7*s,6.6+9*v,z+(u-0.5)*37*s]);
  }
  // The concrete arches suspend the auditorium roof from above.
  for(let i=-16;i<=16;i+=8) {
    const arch=(u,y,t)=>[x+i+t,18.5+14*(1-u*u/256)+y,z+2*u];
    for(let j=-16;j<16;j++) {
      mesh.quad(arch(j,0,0),arch(j+1,0,0),arch(j+1,1,0),arch(j,1,0),0xeed4b4);
      mesh.quad(arch(j,1,0),arch(j+1,1,0),arch(j+1,1,1),arch(j,1,1),0xffbb69);
      if (j%3===0) {
        const p=arch(j,0,0);
        mesh.box(p[0],(p[1]+18)/2,p[2],0.2,p[1]-18,0.2,0x826d5c);
      }
    }
  }
}

function bankTower(mesh,{x,z,w,h}) {
  const corners=[[1,1],[-1,1],[-1,-1],[1,-1],[0,0]];
  const pt=(i,y,r=w/2)=>[x+r*corners[i][0],y,z+r*corners[i][1]];
  // Each triangular shaft ends at a different level.
  for(const [i,n] of [3,6,4,2].entries()) {
    const top=n*h/6;
    for(const [a,b] of [[i,(i+1)%4],[(i+1)%4,4],[4,i]]) {
      windows(mesh,pt(a,-2,w/2-0.7),pt(b,-2,w/2-0.7),top+2,b===4 || a===4?13:19,n*12,0x163252);
      for(let j=0;j<n;j++) {
        const y=j*h/6, t=y+h/6;
        for(const [u,v] of [[a,b],[b,a]]) {
          mesh.quad(pt(u,y),pt(v,t),pt(v,t+2),pt(u,y+2),rgb(0xd8f6ff,1.65));
        }
      }
    }
    mesh.tri(pt(i,top),pt((i+1)%4,top),pt(4,top+18),0x51758e);
  }
  for(const s of [-1,1]) mesh.box(x-18,h+16,z+s*8,1.1,32,1.1,0xc0eaff);
}

// Tie the trunk to the sloping masonry without changing the tree distribution.
function wallRoots(mesh,stone,s,height,trunk) {
  if (height<2.4 || Math.sin(s*0.68)<0) return;
  const root=(u,h)=>{
    const [x,,z]=stone(s+u,h-0.64);
    return [x,h,z];
  };
  mesh.quad(root(-0.49,height),root(0.49,height),[trunk[0],trunk[1]+0.62,trunk[2]],trunk,0x574029);
  for(let i=-2;i<=2;i++) {
    const x=i*(0.94+0.29*Math.sin(s+i)), y=height*(0.49+0.14*Math.sin(s-i));
    const bend=x*0.42+0.25*Math.cos(s+2*i);
    const a=root(bend-0.12,y),b=root(bend+0.12,y);
    mesh.quad(root(i*0.16-0.2,height),root(i*0.16+0.2,height),b,a,i%2?0x503b28:0x72583d);
    mesh.tri(a,b,root(x,0.12),0x554331);
    mesh.tri(a,b,root(x-0.6,y*0.35),0x796141);
  }
}

function banyan(mesh,x,y,z,r,rand,crowns=5) {
  const wind=0.15*Math.sin(x*0.9+z)+0.08;
  const trunk=(u,v,h)=>[x+u*r*0.05+r*wind*Math.max(0,h),y+r*h,z+v*r*0.05];
  for(const s of [-1,1]) {
    mesh.quad(trunk(-1,s,-1.3),trunk(1,-s,-1.3),trunk(1,-s,1.35),trunk(-1,s,1.35),0x382d23);
  }
  const canopy=(a,b,h)=>[a,h,b,2100+(a-x)*1.6+h,(b-z)*1.7+h*0.65];
  for(let n=0;n<crowns;n++) {
    const a=2.4*n+z, u=x+r*(wind+0.59*Math.cos(a)), v=z+r*0.58*Math.sin(a);
    const h=y+r*(1.07+rand()*0.72), size=r*(0.43+rand()*0.39);
    const tint=rgb(rand()<0.5?0x265438:0x27463c,0.42+rand()*0.56);
    const top=canopy(u+wind*size,v,h+size*(0.46+wind)), base=canopy(u,v,h-size*0.52);
    mesh.tri(trunk(-1,1,0.44),trunk(1,-1,0.67),[u,h,v],0x403328);
    const leaf=i=>canopy(u+Math.sin(i*Math.PI/3)*size,v+Math.cos(i*Math.PI/3)*size,h+0.16*size*Math.cos(3*i+n));
    for(let i=0;i<6;i++) {
      mesh.tri(leaf(i),leaf(i+1),top,tint);
      mesh.tri(leaf(i),leaf(i+1),base,i%2?0x0e2b23:0x182b1e);
    }
  }
}

function park(mesh,lamps,lot,rand) {
  const {x,z,w,d}=lot;
  const oval=lot.kind==="oval";
  if (oval) {
    const rim=(i,t)=>[x+Math.cos(i*Math.PI/28)*t*w/2,0,z+Math.sin(i*Math.PI/28)*t*d/2];
    for(let i=0;i<4;i++) {
      mesh.box(x,3+i*5,z+d/2+19-i*2,w*0.59,5,11,0x243b46);
      const front=z+d/2+13-i*2;
      windows(mesh,[x-w*0.295,1+i*5,front],[x+w*0.295,1+i*5,front],4,w/3,1,0xe9a75a,375);
      mesh.box(x,5+i*5,front,w*0.59,0.6,2,0xf6d899);
    }
    for(let i=-6;i<=6;i++) {
      const cantilever=(u,t)=>[x+i*20+u,23+4*t,z+d/2+10-26*t];
      mesh.quad(cantilever(-9.8,0),cantilever(9.8,0),cantilever(9.8,1),cantilever(-9.8,1),0x6a807f);
      mesh.quad(cantilever(-9.8,1),cantilever(9.8,1),cantilever(9.8,1.02),cantilever(-9.8,1.02),0xfff1ab);
      mesh.box(...cantilever(0,0),0.38,4,0.38,0xcac9a7);
    }
    for(let i=0;i<56;i++) {
      mesh.tri([x,0,z],rim(i,0.84),rim(i+1,0.84),0x174332);
      mesh.quad(rim(i,0.84),rim(i+1,0.84),rim(i+1,1),rim(i,1),0x877449);
      if(i%4) continue;
      const [u,,v]=rim(i,1);
      const rail=(j,h)=>{const a=rim(j,0.98);a[1]=h;return a};
      mesh.quad(rail(i,1),rail(i+4,1),rail(i+4,1.3),rail(i,1.3),0xffedcd);
      halo(lamps,[u,28,v],0xffedc9,70);
      mesh.box(u,14,v,0.5,28,0.5,0x738a87);
      mesh.box(u,28,v,5,2,3,0xfff7ce);
    }
    return;
  }
  if (lot.name==="Kowloon Walled City Park") {
    temple(mesh,lamps,{x:x-20,z,w:32,d:56});
    for(const side of [-1,1]) {
      mesh.box(x,1.7,z+side*d/2,w,3.8,1,0x45473c);
      mesh.box(x+w/2,1.7,z+side*(d/4+6),1,3.8,d/2-12,0x525046);
      mesh.box(x+w/2,3.8,z+side*(d/4+6),1.6,0.5,d/2-12,0x1c342f);
    }
  }
  for(let i=0;i<(lot.name?23:3);i++) {
    const u=x+(rand()-0.5)*w, v=z+(rand()-0.5)*d;
    const y=lot.slope ? lot.slope(u,v)-lot.base : -0.5;
    banyan(mesh,u,y,v,(lot.slope?6:4)+rand()*4.6,rand,lot.name?5:3);
  }
}

function megaBox(mesh,lamps,{x,z,w,d}) {
  mesh.box(x,31,z,w,64,d,0xa92118);
  for(const side of [-1,1]) {
    const mid=z+side*32;
    mesh.box(x-13,89,mid,43,54,46,0x243b51);
    for(const dir of [-1,1]) {
      const a=[x-13+dir*21.6,63,mid-dir*23.1], b=[a[0],63,mid+dir*23.1];
      windows(mesh,a,b,53,18,15,0x366980,300);
      windows(mesh,b,[x-13-dir*21.6,63,b[2]],53,16,15,0x294155,300);
      mesh.box(a[0],90,a[2],0.65,54,0.65,0xa5eeff);
    }
    mesh.box(x-13,116,mid,44,1,47,0x8abdcf);
  }
  const front=x+w/2;
  for(const side of [-1,1]) {
    const outer=z+side*(d/2+0.1);
    windows(mesh,[x-w/2,0,outer],[front,0,outer],9,34,2,0x775044,375);
    windows(mesh,[front+0.1,0,outer],[front+0.1,0,z+side*11],9,20,2,0x916a45,375);
    for(let i=0;i<10;i++) {
      const y=9+i*5.8, color=i===0 || i===9?0xff844a:0x791c1b;
      mesh.box(x,y,outer,w,0.42,0.4,color);
      mesh.box(front,y,z+side*44,0.4,0.42,40,color);
    }
    const mid=z+side*43;
    windows(mesh,[front+0.3,15,mid-12],[front+0.3,15,mid+12],17,10,3,0x497589,300);
    for(let i=0;i<3;i++) {
      const u=x+27-i*27;
      windows(mesh,[u-10,15,outer+side*0.3],[u+10,15,outer+side*0.3],18,8,4,0x35485d,300);
    }
    signPanel(mesh,"MegaBox",(u,v)=>[front+0.4,41+v*9,mid+(u-0.5)*23]);
    signPanel(mesh,"MegaBox",(u,v)=>[x+(u-0.5)*31,40+v*13,outer+side*0.4]);
  }
  const rim=(t,r)=>[front+0.6,34+Math.sin(t*Math.PI/24)*r,z+Math.cos(t*Math.PI/24)*r];
  for(let i=0;i<48;i++) {
    mesh.quad(rim(i,23),rim(i+1,23),rim(i+1,24),rim(i,24),0xffb965);
    const y=22*Math.cos(Math.PI*i/48), u=Math.sqrt(484-y*y);
    const v=22*Math.cos(Math.PI*(i+1)/48), k=Math.sqrt(484-v*v);
    mesh.quad([front+0.4,34+y,z-u],[front+0.4,34+y,z+u],[front+0.4,34+v,z+k],[front+0.4,34+v,z-k],i%4?0x28516b:0x97eaff);
    if (i%6===0) halo(lamps,rim(i,23.5),0xff7639,60);
  }
}

function peakTower(mesh,lamps,{x,z}) {
  // The level terrace meets the flat bend between the two uphill sections.
  mesh.box(x,-20,z,86,40,118,0x293838);
  mesh.box(x,0.12,z,87,0.24,118,0x81715e);
  for(let i=-5;i<=5;i++) {
    mesh.box(x+32,0.26,z+i*10,22,0.045,0.24,0xdaba86);
    mesh.box(x+40,0.61,z+i*10,0.48,0.88,0.48,0x34494a);
    mesh.box(x+40,1.14,z+i*10,0.51,0.18,0.51,0xffd695);
    halo(lamps,[x+40,1.29,z+i*10],0xffb255);
  }
  for(const s of [-1,1]) {
    const end=z+s*42;
    mesh.box(x+29,0.8,end,8,1.4,21,0x60534b);
    mesh.box(x+33,1.39,end,0.16,0.17,21,0xffd588);
    for(let i=-1;i<=1;i++) {
      const tree=[x+29,1.55,end+i*6];
      banyan(mesh,...tree,3.8,randomSource(357+i),4);
      halo(lamps,[tree[0]+3,1.9,tree[2]],0xff8634,60);
    }
    mesh.box(x+21,6.8,z+s*28,1.8,13.4,1.8,0x62564a);
    mesh.box(x+22,7,z+s*28,0.15,12,0.46,0xffb764);
  }
  for(let i=-7;i<=7;i++) {
    mesh.box(x+22,11,z+i*3.8,0.52,8,0.28,0xb0926b);
    mesh.box(x+22.4,11,z+i*3.8,0.23,7.3,0.16,0xffdb94);
  }
  // Wrap the upper lobby around both ends. Drivers see the ends first.
  for(const s of [-1,1]) {
    const end=z+s*24.1;
    windows(mesh,[x-19,1,end],[x+19,1,end],13,12,3,0x356272,300);
    for(const y of [5,9,13.6]) mesh.box(x,y,end,41,0.42,1.7,0xf6c783);
    for(let i=-4;i<=4;i++) mesh.box(x+i*4.5,7.5,end,0.34,14,1.89,0x60554c);
    const side=z+s*25.2;
    mesh.box(x,9,side,21,7,0.67,0x11303b);
    signPanel(mesh,"Peak Tower",(u,v)=>[x+s*(u-0.5)*16,5.86+v*6.28,side+s*0.4]);
    for(const i of [-1,1]) {
      mesh.box(x+i*12,18.3,z+s*19,3,10,3,0x958876);
      mesh.box(x+i*12,18.5,z+s*20.55,0.37,9.3,0.16,0xffdc92);
    }
  }
  mesh.box(x,-3,z,39,37,48,0x293438);
  mesh.box(x+21,4.2,z,3.8,7.8,46,0x3e3934);
  windows(mesh,[x+23,0.3,z-22],[x+23,0.3,z+22],6.1,23,1,0xc58a44,375);
  mesh.box(x+24,6.4,z,6,0.43,46,0x957052);
  mesh.box(x+27,6.5,z,0.21,0.2,46,0xffdb94);
  signPanel(mesh,"Peak Tower",(u,v)=>[x+27.1,6.2+v*4.1,z+(u-0.5)*12]);
  for(const s of [-1,1]) {
    mesh.box(x+13*s,15,z,6,30,26,0x83786c);
    const p=(u,v)=>[x+20*s,v,z+u];
    windows(mesh,p(-21,4),p(21,4),11,23,3,0x285069);
    const end=(u,y)=>[x+u,y,z+40.8*s];
    windows(mesh,end(-16.8,35.3),end(16.8,35.3),4.7,14,1,0x2d4859);
    mesh.box(x,35.5,z+40.8*s,34,0.6,0.5,0xffd385);
  }
  // The cantilever flares out from the narrow base to the observation deck.
  for(let i=-16;i<16;i++) {
    const arc=(u,t,y)=>[x+t*17,y+0.052*u*u,z+2.55*u];
    mesh.quad(arc(i,-1,22),arc(i+1,-1,22),arc(i+1,1,22),arc(i,1,22),i%2?0x68594d:0x736359);
    mesh.quad(arc(i,-1,21.92),arc(i+0.07,-1,21.92),arc(i+0.07,1,21.92),arc(i,1,21.92),0xf6c787);
    for(const s of [-1,1]) {
      const strip=(y,h,c)=>mesh.quad(arc(i,s,y),arc(i+1,s,y),arc(i+1,s,h),arc(i,s,h),c);
      strip(22,26,0xa08c75);
      strip(22,22.64,0xffcb72);
      strip(25,25.61,0xffda83);
      const face=(u,y)=>[x+s*16.8,y,z+2.55*u];
      mesh.quad(face(i,25+0.052*i*i),face(i+1,25+0.052*(i+1)**2),face(i+1,40),face(i,40),i%3?0x295160:0x46808c);
      mesh.quad(face(i,39),face(i+0.1,39),arc(i+0.1,s,26),arc(i,s,26),0xefe9cb);
    }
  }
  for(const y of [39,40.5]) mesh.box(x,y,z,36,0.65,83,0xffe6b2);
  mesh.box(x,42,z,30,3,52,0x193e4e);
  mesh.box(x,44,z,33,0.44,56,0xbcecff);
  for(const s of [-1,1]) {
    for(let j=-10;j<=10;j++) mesh.box(x+17*s,41.6,z+j*4,0.14,1.6,0.14,0xb1b5b5);
    mesh.box(x+17*s,42.4,z,0.21,0.16,81,0xe6cc9a);
    for(const j of [-1,1]) halo(lamps,[x+17*s,40,z+40*j],0xffc777,60);
  }
  // A short green funicular at the upper platform. The track falls towards Central.
  const rail=(u,y,v)=>[x+23-u,y+1.6-u*0.31,z+63+v];
  for(let i=0;i<57;i+=3) {
    mesh.quad(rail(i,0,-3),rail(i,0,3),rail(i+3,0,3),rail(i+3,0,-3),0x354447);
    for(const s of [-1,1]) {
      mesh.quad(rail(i,0.12,s),rail(i,0.12,s+0.23),rail(i+3,0.12,s+0.23),rail(i+3,0.12,s),0xbfb5a4);
      mesh.quad(rail(i,0,s*3),rail(i,-27,s*3),rail(i+3,-27,s*3),rail(i+3,0,s*3),0x424746);
    }
  }
  for(const u of [0,12]) {
    for(const s of [-1,1]) {
      const panel=(y,h,c)=>mesh.quad(rail(u,y,s*1.7),rail(u+11,y,s*1.7),
        rail(u+11,h,s*1.7),rail(u,h,s*1.7),c);
      panel(0.17,1.54,0x0d714b);
      panel(1.54,1.69,0xf6d185);
      panel(3.21,3.61,0x0e5638);
      panel(1.69,3.21,0xffcd86);
      for(let j=0;j<=6;j++) {
        const a=u+1.8*j;
        mesh.quad(rail(a,1.69,s*1.72),rail(a,3.21,s*1.72),rail(a+0.2,3.21,s*1.72),rail(a+0.2,1.69,s*1.72),0x1c342e);
      }
      const k=s===1?u:u+11;
      mesh.quad(rail(k,0.17,-1.7),rail(k,0.17,1.7),rail(k,3.61,1.7),rail(k,3.61,-1.7),0x19604a);
    }
    mesh.quad(rail(u,3.6,-1.7),rail(u+11,3.6,-1.7),rail(u+11,3.6,1.7),rail(u,3.6,1.7),0x496371);
  }
}

// The same radial sections form the egg dome, stadium bowl and round office tower.
function rotunda(mesh,{x,z,w,d,kind}) {
  const stadium=kind==="stadium", museum=kind==="dome";
  const n=stadium?56:32;
  const at=(i,r,y)=>[x+w*r*0.5*Math.cos(i*2*Math.PI/n),y,z+d*r*0.5*Math.sin(i*2*Math.PI/n)];
  for(let i=0;i<n;i++) {
    const band=(r,y,u,v,c)=>mesh.quad(at(i,r,y),at(i+1,r,y),at(i+1,u,v),at(i,u,v),c);
    const shade=0.76+0.22*Math.cos(i*2*Math.PI/n);
    band(1,-2,1,1.4,0x354051);
    band(1,1.4,0.82,1.4,0x837868);
    if (museum) {
      band(0.9,1.4,0.9,4,0x183245);
      band(0.91,3.6,0.91,4,0xffcb71);
      for(let j=0;j<12;j++) {
        const a=j*Math.PI/24, b=(j+1)*Math.PI/24;
        band(0.94*Math.cos(a),4+26*Math.sin(a),0.94*Math.cos(b),4+26*Math.sin(b),
          rgb(0xffeed9,shade*(0.62+0.35*Math.sin(a)+0.06*(i%2))));
      }
    } else if (stadium) {
      windows(mesh,at(i,0.81,1.4),at(i+1,0.81,1.4),12,4,3,0x25566c);
      band(0.82,8,0.82,8.7,0xffe6ad);
      band(0.81,13,0.86,12,0x99ecff);
      const shell=(u,j)=>at(u,0.86+0.14*Math.sin(j*Math.PI/7),12+j*5.4+3*Math.sin(u*Math.PI/14));
      for(let j=0;j<7;j++) {
        const k=i+(j%2)*0.5;
        const tint=rgb([0x559acb,0x84e8df,0x9b95ec,0xd18ac1][Math.floor(2+1.98*Math.sin(k*0.39+j*0.6))],shade);
        mesh.quad(shell(k,j),shell(k+1,j),shell(k+1.5,j+1),shell(k+0.5,j+1),tint,tint.map(v=>v*0.74));
      }
      const lid=u=>at(u,0.54,54);
      mesh.quad(shell(i+0.5,7),shell(i+1.5,7),lid(i+1),lid(i),rgb(0x9fbcd0,shade));
      band(0.54,54,0.54,51.8,0xcdffff);
      band(0.54,51.8,0,49,0x0c1421);
    } else {
      windows(mesh,at(i,0.82,1),at(i+1,0.82,1),171,2,47,0x253951,300);
      mesh.quad(at(i,0.83,1),at(i+0.16,0.83,1),at(i+0.16,0.83,172),at(i,0.83,172),rgb(0xbdac93,shade));
      band(0.82,172,1,176,0xdcb071);
      band(1,176,1,182,0x342538);
      band(1,177,1,179.6,0xffd697);
      band(1,182,0.83,184,0xff8e36);
      band(0.83,184,0,184,0x38435a);
    }
  }
}

function temple(mesh,lamps,{x,z,w,d}) {
  mesh.box(x,0,z,w,1,d,0x6d5945);
  for(const wing of [-1,0,1]) {
    const mid=z+wing*17, y=wing?6:9;
    mesh.box(x+2,y/2,mid,22,y,16,0x9c5037);
    mesh.box(x-9,y*0.4,mid,0.3,y*0.8,6,0x420f12);
    for(const dir of [-1,1]) {
      mesh.box(x-12,y/2,mid+dir*4.5,0.8,y,0.8,0xb52a14);
      mesh.box(x-10,y*0.44,mid+dir*2.7,0.5,4,0.6,0xffad38);
      for(let i=-9;i<9;i++) {
        const eave=(u,t,v)=>[x+dir*t*15,y+4*(1-t)**2+1.7*(u/9)**6+v,mid+u];
        mesh.quad(eave(i,1,0),eave(i+1,1,0),eave(i+1,1,0.48),eave(i,1,0.48),0xffb03f);
        for(let j=0;j<4;j++) {
          const a=j/4,b=a+0.25;
          mesh.quad(eave(i,a,0.45),eave(i+1,a,0.45),eave(i+1,b,0.45),eave(i,b,0.45),i%2?0x207569:0x154638);
        }
        mesh.quad(eave(i,0,0.45),eave(i+1,0,0.45),eave(i+1,0,1.2),eave(i,0,1.2),0xe58536);
      }
      const lamp=[x-13,y-1.6,mid+dir*6];
      mesh.box(...lamp,1.15,1.75,1.15,0xff3411);
      halo(lamps,lamp,0xff721d,60);
    }
  }
}

function containerPort(mesh,lamps) {
  const rand=randomSource(106);
  mesh.box(433,1,-1790,1436,7,176,0x243341);
  for(let i=0;i<102;i++) {
    const x=i*14-280, count=2+Math.floor(rand()*5);
    for(let j=0;j<count;j++) {
      const color=[0x99512e,0x305672,0xb14a2a,0x29716c][Math.floor(rand()*4)];
      mesh.box(x,6+j*3,-1750,13,2.8,6,color);
    }
    mesh.box(x,4.7,-1702,1.3,0.8,1,0xffcb70);
  }
  for(const x of [-192,16,132,470,591,863,1116]) {
    const scale=x===1116?1.48:1;
    const at=(d,h,u=0)=>[x+u,4+(h-4)*scale,-1730+d];
    for(const dir of [-1,1]) {
      const beam=(a,b,c,d,w,color)=>{
        const p=(u,v,t)=>at(u,v,dir*(13+t));
        mesh.quad(p(a,b,-w),p(c,d,-w),p(c,d,w),p(a,b,w),color);
        mesh.quad(p(a-w,b,0),p(c-w,d,0),p(c+w,d,0),p(a+w,b,0),color);
      };
      beam(-30,4,-18,53,2,0xce5928);
      beam(21,4,0,53,2,0xce5928);
      beam(-20,53,0,85,1.8,0xff7c28);
      beam(0,53,0,85,1.8,0xff8736);
      beam(-60,53,92,53,1.7,0xf1893c);
      for(const d of [-60,52,92]) beam(0,85,d,53,0.4,0xceb398);
      for(const [d,h] of [[0,85],[92,53]]) {
        const lamp=at(d,h,13*dir);
        mesh.box(...lamp,2,2,2,0xff431b);
        halo(lamps,lamp,0xff4521,70);
      }
    }
    mesh.box(...at(-30,54),36,7,21,0x6a8292);
    mesh.box(...at(17,49),24,2,9,0xffd17e);
  }
}

function cityscape(blocks,lamps) {
  const tiles=new Map(), rand=randomSource(562);
  for(const lot of blocks) {
    if (["buddha","monastery","cable","ark","fort","wisdom","dam","stilts","pond"].includes(lot.kind)) continue;
    // Keep the skyline in view without submitting the distant street blocks.
    const tall=lot.h>=120 && lot.kind!=="park";
    const size=tall?768:512;
    const key=size+","+Math.floor(lot.x/size)+","+Math.floor(lot.z/size);
    if (!tiles.has(key)) tiles.set(key,{range:tall?3000:1750,mesh:new Mesh()});
    const {mesh}=tiles.get(key);
    const start=mesh.data.length, firstLight=lamps.data.length;
    if (lot.at) {
      streetLandmark(mesh,lamps,lot);
      continue;
    }
    if (lot.kind==="degrees") harbourPlaza(mesh,lamps,lot);
    else if (lot.kind==="fireboat") fireboat(mesh,lamps,lot);
    else if (lot.kind==="square") taikooSquare(mesh,lamps,lot);
    else if (lot.kind==="megabox") megaBox(mesh,lamps,lot);
    else if (lot.kind==="villa") hillsideVilla(mesh,lamps,lot);
    else if (lot.kind==="lookout") peakLookout(mesh,lamps,lot);
    else if (lot.kind==="pavilion") lionsPavilion(mesh,lamps,lot);
    else if (lot.kind==="summit") peakTower(mesh,lamps,lot);
    else if (lot.kind==="park" || lot.kind==="oval") park(mesh,lamps,lot,rand);
    else if (lot.kind==="wheel") observationWheel(mesh,lamps,lot);
    else if (lot.kind==="berth") islandPier(mesh,lamps,lot);
    else if (lot.kind==="pier") ferryPier(mesh,lamps,lot);
    else if (lot.kind==="culture") culturalCentre(mesh,lamps,lot);
    else if (lot.kind==="art") artMuseum(mesh,lot);
    else if (lot.kind==="hotel") peninsula(mesh,lot);
    else if (lot.kind==="dockside") dockside(mesh,lot);
    else if (lot.kind==="tamar") tamar(mesh,lot);
    else if (lot.kind==="clock") clockTower(mesh,lamps,lot);
    else if (lot.kind==="theatre") stateTheatre(mesh,lot);
    else if (lot.kind==="hall") conventionCentre(mesh,lot);
    else if (lot.kind==="lattice") bankTower(mesh,lot);
    else if (lot.kind==="temple") temple(mesh,lamps,lot);
    else if (lot.kind==="dome" || lot.kind==="stadium" || lot.kind==="round") rotunda(mesh,lot);
    else highRise(mesh,lot,rand);
    if (lot.name && !lot.viewHeight && !["fireboat","square","culture"].includes(lot.kind)) forecourt(mesh,lamps,lot);
    const base=lot.base ?? hill(lot.x,lot.z);
    if (base) for(let j=firstLight+1;j<lamps.data.length;j+=8) lamps.data[j]+=base;
    if (base) for(let j=start+1;j<mesh.data.length;j+=8) {
      mesh.data[j]+=base;
      if (mesh.data[j]<base && lot.kind!=="park" && lot.kind!=="villa" && !lot.viewHeight) mesh.data[j]-=27;
    }
  }
  const shore=[];
  for(const build of [promenades,containerPort,typhoonShelter]) {
    const mesh=new Mesh();
    build(mesh,lamps);
    shore.push(mesh);
  }
  return {tiles:tiles.values(),shore};
}

// Only the distant ridges follow the eye. The high-rises stay on their plots.
function ridges() {
  const mesh=new Mesh(), rand=randomSource(935);
  const point=(a,h,r)=>[Math.sin(a)*r,h,Math.cos(a)*r];
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]) {
    mesh.vertex([x,y,0,101,0],theme.sky);
  }
  // The head faces west. A notch separates the rock from the long back to the east.
  const lion=[[-0.52,0],[-0.22,0.03],[-0.13,0.07],[-0.105,0.125],[-0.07,0.129],
    [-0.036,0.109],[-0.02,0.083],[0.012,0.079],[0.04,0.105],[0.17,0.103],
    [0.26,0.061],[0.5,0]];
  const count=480, r=3100;
  const ridge=(t,j)=>{
    const u=t-1.54*Math.PI;
    let y=0.043+0.19*Math.sin(t)**4+0.023*Math.cos(8*t+j*4)+
      0.012*Math.cos(27*t)+0.006*Math.sin(65*t)-0.043*j;
    if (!j && u>lion[0][0] && u<0.5) {
      const i=lion.findIndex(([angle])=>angle>u);
      const [a,h]=lion[i-1],[b,k]=lion[i];
      y+=mix(h,k,(u-a)/(b-a));
    }
    return r*y;
  };
  for(let i=0;i<count;i++) {
    const a=2*Math.PI*i/count, b=2*Math.PI*(i+1)/count;
    // Join the two silhouettes along one edge to avoid depth bands against the sky.
    const h=ridge(a,1), k=ridge(b,1);
    const left=point(a,h,r), right=point(b,k,r);
    mesh.quad(point(a,-220,r),point(b,-220,r),right,left,0x0b1621);
    const farLeft=Math.max(h,ridge(a,0)), farRight=Math.max(k,ridge(b,0));
    const steps=Math.ceil(Math.max(farLeft-h,farRight-k)/90);
    for(let j=0;j<steps;j++) {
      const l=t=>point(a,mix(h,farLeft,t/steps),r);
      const u=t=>point(b,mix(k,farRight,t/steps),r);
      mesh.quad(l(j),u(j),u(j+1),l(j+1),0x192939);
    }
    if (h>200) for(let m=0;m<4;m++) {
      const y=rand()*h*0.68;
      const t=a+rand()*(b-a);
      mesh.quad(point(t,y,r-12),point(t+0.002,y,r-12),point(t+0.002,y+3,r-12),point(t,y+3,r-12),rand()<0.5?0x807056:0x56787e);
    }
  }
  return mesh;
}

// The elevated bypass follows the promenade on the water side of Hoi Bun Road.
function kwunTongBypass(mesh,city) {
  const links=city.roads.filter(r=>r.name==="Hoi Bun Road");
  const edge=(node,a,b)=>(offset,y)=>{
    const d=(35+offset)/(1+a.ux*b.ux+a.uz*b.uz);
    return [node.x+(a.uz+b.uz)*d,y,node.z-(a.ux+b.ux)*d];
  };
  function span(start,end) {
    mesh.quad(start(-9,12),start(9,12),end(9,12),end(-9,12),0x293741);
    for(const d of [-9,9]) {
      mesh.quad(start(d,12),end(d,12),end(d,15),start(d,15),0x53626b);
      mesh.quad(start(d,15),end(d,15),end(d,15.32),start(d,15.32),0xffb363);
    }
  }
  // Bring the deck across each approach before it descends behind the street frontage.
  function ramp(edge,dir) {
    let last=edge;
    for(let i=1;i<=8;i++) {
      const t=i/8;
      const next=(d,y)=>{
        const [x,h,z]=edge(d,y-14*t**3);
        return [x-100*t*t+40*dir*t,h,z+dir*160*t];
      };
      span(last,next);
      last=next;
    }
  }
  let start=edge(links[0].a,links[0],links[0]);
  ramp(start,-1);
  for(const [i,r] of links.entries()) {
    const end=edge(r.b,r,links[i+1] || r);
    span(start,end);
    const bays=Math.round(r.length/38);
    const [ax,,az]=start(0,0), [bx,,bz]=end(0,0);
    for(let j=i?1:0;j<=bays;j++) {
      const x=mix(ax,bx,j/bays), z=mix(az,bz,j/bays);
      mesh.box(x,5,z,3.6,15,3.6,0x42545b);
      mesh.box(x,11,z,7,2,7,0x5a6e71);
      mesh.box(x,10,z,6,0.4,6,0x40b7ca);
      for(const s of [-1,1]) mesh.box(x+s*1.86,5,z,0.2,9.6,2.5,0x31434b);
      mesh.box(x,8.5,z-1.84,0.33,2.6,0.14,0x8ddde6);
    }
    start=end;
  }
  ramp(start,1);
}

function harbourWater(city) {
  const tiles=new Map();
  const bypass=new Mesh();
  kwunTongBypass(bypass,city);
  for(let x=-3146;x<1550;) {
    const size=x<534?32:16;
    for(let z=-1542;z<4220;z+=size) {
      landTile(x+size/2,z+size/2,size/2);
    }
    x+=size;
  }
  function landTile(x,z,radius) {
    if (!inland(city,x,z)) return;
    const key=Math.floor(x/1024)*16+Math.floor(z/1024);
    if (!tiles.has(key)) tiles.set(key,new Mesh());
    const mesh=tiles.get(key);
    const ground=(i,j)=>{
      const u=x+i*radius, v=z+j*radius;
      if (u>534) return [u,city.slope(u,v),v];
      if (u===534 && (v+1542)%32) return [u,(ground(i,j-2)[1]+ground(i,j+2)[1])/2,v];
      let y=hill(u,v)-2;
      if (y>0) {
        const p={x:u,z:v};
        locate(city,p);
        // Keep the hillside under the road at each cut and level junction.
        if (Math.abs(p.offset)<62) y=Math.min(y,altitude(p.road,p.along)-14);
      }
      return [u,Math.max(-0.18,y),v];
    };
    const tile=[ground(-1,-1),ground(1,-1),ground(1,1),ground(-1,1)];
    if (x>534 && tile[0][1]>0) {
      const color=rgb(0x1d3c31,clamp(0.65+(tile[2][1]-tile[0][1])*0.028,0.38,1.12));
      mesh.quad(...tile.map(([u,h,v])=>[u,h,v,2100+u*0.32,v*0.35]),color);
    } else mesh.quad(...tile,0x111f20);
    // Close the cliff where the grid ends above the sea.
    for(let i=0;i<4;i++) {
      const a=tile[i], b=tile[(i+1)%4];
      if (Math.max(a[1],b[1])<=0) continue;
      const dx=a[0]+b[0]-2*x, dz=a[2]+b[2]-2*z;
      if (inland(city,x+dx,z+dz)) continue;
      const foot=p=>[p[0]+dx*1.5,-3,p[2]+dz*1.5];
      mesh.quad(a,b,foot(b),foot(a),0x122723);
      mesh.tri(a,foot(a),[a[0],-3,a[2]],0x112121);
      mesh.tri(b,foot(b),[b[0],-3,b[2]],0x122723);
    }
  }
  return [bypass,...tiles.values()];
}

function openWater() {
  const mesh=new Mesh();
  const sea=(x,z)=>[x,-2.1,z,185,0];
  // Keep the tiles small where the water plane crosses the camera's near plane.
  const edge=i=>i*3*(1+Math.abs(i));
  for(let i=-24;i<24;i++) for(let j=-24;j<24;j++) {
    const x=edge(i),z=edge(j),u=edge(i+1),v=edge(j+1);
    mesh.quad(sea(x,z),sea(u,z),sea(u,v),sea(x,v),0);
  }
  return mesh;
}

function ferryBoat() {
  const mesh=new Mesh();
  for(const s of [-1,1]) {
    const pt=(x,y,z)=>[s*x,y,z];
    const end=(x,y,z)=>[x,y,s*z];
    mesh.quad(pt(4.5,0,-12),pt(4.5,0,12),pt(5.2,2.4,12),pt(5.2,2.4,-12),0x095347);
    for(const d of [-1,1]) {
      mesh.quad(pt(4.5,0,d*12),pt(0,0,d*17),pt(0,2.4,d*19),pt(5.2,2.4,d*12),0x0e4639);
    }
    for(const y of [2.4,5.6]) {
      windows(mesh,pt(4.6,y,-13),pt(4.6,y,13),3,18,1,0x293535);
      windows(mesh,end(-4.6,y,13),end(4.6,y,13),3,5,1,0x203438);
      for(let z=-13;z<=13;z+=2) mesh.box(s*4.68,y+1.5,z,0.12,3,0.15,0xcacfc7);
    }
    mesh.box(0,9,s*7,8,1,4,0x828579);
    mesh.box(0,11,s*8,0.16,4,0.16,0x808684);
    mesh.box(0,13,s*8,0.44,0.4,0.4,0xff3519);
  }
  for(const y of [2.4,5.5,8.5]) {
    mesh.box(0,y,0,10.6,0.56,27,0xd4e4d7);
    mesh.box(0,y-0.35,0,10.4,0.14,27,0xffc580);
  }
  mesh.box(0,9.85,0,2.6,2.8,3,0x101717);
  mesh.box(0,10.28,0,2.65,0.55,3.05,0x237544);
  return mesh;
}

// Build in metres along the frontage, then turn the whole forecourt to face Kowloon City Road.
function hotelLane(mesh,lamps,{edge,depth,lane},name) {
  const cream=0xffe6ac;
  const [[bay,back]]=edge;
  paving(mesh,[-34,0.345,-20],[34,0.345,-20],[34,0.345,back],[-34,0.345,back],0x8e7962);
  mesh.box(0,0.23,back-0.16,2*bay,0.22,0.32,0xc0ad8e);
  // Follow the collision edges, including the flare and the ramp to street level.
  for(let i=1;i<edge.length;i++) {
    const [a,v]=edge[i-1], [b,w]=edge[i];
    const rows=Math.ceil((w-v)*(i<=2?2:1)), cols=Math.ceil(b);
    const row=t=>(u,h=0)=>[u,(w===depth?mix(0.185,kerb,t):0.185)+h,mix(v,w,t)];
    for(let j=0;j<rows;j++) {
      const l=j/rows, r=(j+1)/rows;
      const p=row(l), q=row(r), x=mix(a,b,l), z=mix(a,b,r);
      for(const side of [-1,1]) {
        const u=side*x/cols, t=side*z/cols;
        for(let k=0;k<cols;k++) {
          const tint=k===cols-1?0x493f31:i===1?0x393431:0x282e32;
          paving(mesh,p(k*u),p((k+1)*u),q((k+1)*t),q(k*t),tint);
        }
        const strip=(d,h,f,y,color)=>mesh.quad(p(side*(x+d),h),p(side*(x+f),y),q(side*(z+f),y),q(side*(z+d),h),color);
        strip(0,0,0,0.16,0x89755c);
        strip(0,0.16,0.36,0.16,cream);
        strip(-0.4,0.012,-0.27,0.012,0xfbc365);
        // Short slabs keep the paving visible near the chase camera.
        const walk=(row,width,k)=>row(side*mix(width+0.36,34,k*k/36),0.16);
        for(let k=0;k<6;k++) paving(mesh,walk(p,x,k),walk(p,x,k+1),walk(q,z,k+1),walk(q,z,k),0x8e7962);
      }
    }
  }
  for(const z of [32,45]) {
    const mark=(u,v)=>[lane(z+v)+u,0.2,z+v];
    mesh.quad(mark(-0.23,-3),mark(0.23,-3),mark(0.23,0),mark(-0.23,0),0xfff1d3);
    mesh.tri(mark(-1.25,0),mark(1.25,0),mark(0,3),0xfff1d3);
  }
  for(let i=-6;i<=6;i++) mesh.box(i*2,0.19,50,1.22,0.02,0.33,0xfff1d3);
  for(const side of [-1,1]) {
    const u=side*15.1;
    mesh.box(u,1.66,47.5,3.6,2.68,0.38,0x172b2c);
    mesh.box(u,3.01,47.5,3.7,0.08,0.44,cream);
    signPanel(mesh,"Exit",(x,y)=>[u+3.4*(0.5-x),1+1.7*y,47.29]);
    signPanel(mesh,name,(x,y)=>[u+3.4*(x-0.5),1+1.7*y,47.71]);
    mesh.box(u,0.61,47.5,3.62,0.08,0.42,0xd19c56);
    for(const z of [14,18,22]) {
      const x=side*8.6;
      mesh.box(x,5.92,z,0.04,0.84,0.04,0x7d5034);
      paperLantern(mesh,lamps,(a,y,b)=>[x+a*2,4.93+y*1.8,z+b*2]);
    }
    for(const [x,z] of [[8.1,17],[12,28],[13.6,33],[13.6,40],[13.6,47]]) {
      mesh.box(side*x,0.81,z,0.26,1,0.26,0x202527);
      mesh.box(side*x,1.18,z,0.28,0.22,0.28,cream);
      halo(lamps,[side*x,1.18,z],0xffb660,50);
    }
  }
}

function harbourPlaza(mesh,lamps,{x,z,yaw,drive}) {
  const name="Harbour Plaza 8 Degrees";
  const ux=Math.sin(yaw), uz=Math.cos(yaw);
  const start=mesh.data.length, first=lamps.data.length;
  const jade=0x88c3ba, brass=0xe7b874;
  const block=(u,v,w,d,h)=>{
    mesh.box(u,h/2,v,w,h,d,0x444d4d);
    for(const side of [-1,1]) {
      const front=(s,y,r=0)=>[u+side*s,y,v+side*(d/2+r)];
      const end=(s,y)=>[u+side*(w/2+0.1),y,v+s];
      windows(mesh,end(-d/2,6),end(d/2,6),h-6,7,16,0x526266,300);
      windows(mesh,front(-w/2,6,0.12),front(w/2,6,0.12),h-6,Math.round(w/2.5),16,0x37484e,300);
      for(let i=0;i<17;i++) {
        const y=6+(h-6)*i/16;
        mesh.box(...front(0,y,0.36),w+0.5,0.36,0.64,0xadada1);
        mesh.box(...end(0,y),0.68,0.29,d,0x96948d);
      }
      for(let a=-w/2;a<=w/2;a+=4.5) mesh.box(...front(a,h/2,0.6),0.26,h,0.3,0x75837f);
      for(const a of [-w/2+0.55,w/2-0.55]) {
        mesh.box(...front(a,h/2,0.91),0.57,h,0.25,jade);
        halo(lamps,front(a,9,1.2),jade,60);
      }
    }
    mesh.box(u,h+0.7,v,w+1.6,1.4,d+1.6,0x829694);
    mesh.box(u,h+1.4,v,w+1.65,0.19,d+1.65,jade);
  };
  block(0,-6,57,25,57);
  for(const i of [-1,1]) block(i*23,9,12,10,54);
  hotelLane(mesh,lamps,drive,name);
  for(let i=-3;i<4;i++) {
    const u=i*4.6;
    windows(mesh,[u-2.27,0.2,6.8],[u+2.27,0.2,6.8],6,2,1,0xffce88,375);
    const slant=(s,h)=>[u+s+h*0.14,0.2+h,6.94];
    mesh.quad(slant(-1.7,0),slant(-0.2,0),slant(-0.2,4.8),slant(-1.7,4.8),0x49332b);
    mesh.quad(slant(-1.7,4.7),slant(-0.2,4.7),slant(-0.2,4.8),slant(-1.7,4.8),0xffdf96);
    mesh.box(u,1.1,7.36,3.8,1.8,0.56,0x805031);
    mesh.box(u,2,7.36,3.9,0.08,0.72,brass);
    mesh.quad([u-0.22,0.2,7],[u+0.22,0.2,7],[u+1.1,6.2,7],[u+0.66,6.2,7],brass);
  }
  for(const i of [-1,1]) {
    mesh.box(i*13.5,3.3,21,0.65,6.6,0.65,0x888d84);
    mesh.box(i*13.5,3.3,21.36,0.18,6.6,0.08,brass);
    mesh.box(0,6.34,14+i*9,34,0.42,0.33,0xffdf9a);
    for(const j of [16,28,40]) palm(mesh,lamps,i*29,j,6+j/14);
    mesh.box(i*9,1.36,9,1.26,2.16,0.28,0x202c31);
    signPanel(mesh,i===1?"diner":"bakery",(u,v)=>[i*9+1.22*(u-0.5),1+v*1.14,9.16]);
  }
  for(const side of [-1,1]) {
    windows(mesh,[side*16.95,0.34,6.6],[side*16.95,0.34,14],4.8,4,1,0xffcf8d,375);
    mesh.box(side*23,2.75,14.05,12.2,5.5,0.9,0x243b3a);
    windows(mesh,[side*23-5.8,0.25,14.56],[side*23+5.8,0.25,14.56],4.8,6,1,0xe7ba7e,375);
    mesh.box(side*23,5.4,14.6,12.2,0.17,0.16,jade);
    for(const z of [21,29,36,43]) {
      const u=side*(z===21?10.6:z===29?14:15.5);
      mesh.box(u,0.63,z,2.1,0.62,5.6,0x51453e);
      mesh.box(u,0.89,z,2.2,0.09,5.7,0xd7ae72);
      for(let j=0;j<12;j++) {
        const leaf=(w,y,v)=>[u+side*w,y,z+(j-5.5)*0.43+v,2200+j+v,y+w];
        const h=1.5+0.32*Math.sin(j*4);
        mesh.quad(leaf(-0.9,0.94,-0.5),leaf(-0.9,0.94,0.5),leaf(0,h,0.7),leaf(0,h,-0.5),j%3?0x335939:0x688048);
        mesh.tri(leaf(0.9,0.94,0),leaf(0,h,0.4),leaf(0,h,-0.4),0x46673f);
        if (j%3===0) mesh.tri(leaf(-0.6,h-0.2,-0.19),leaf(-0.6,h-0.2,0.19),leaf(-0.3,h+0.2,0),0xf35d32);
      }
    }
  }
  mesh.box(0,0.36,8.5,4.7,0.05,3,0x922728);
  for(const side of [-1,1]) {
    mesh.box(side*2.4,0.36,8.5,0.09,0.05,3,brass);
    mesh.box(side*1.12,2.18,7.88,2.21,3.7,0.12,0x26373a);
    windows(mesh,[side*1.12-1.04,0.47,7.96],[side*1.12+1.04,0.47,7.96],3.44,1,1,0xffd294,375);
    mesh.box(side*0.18,1.63,8,0.055,0.84,0.08,brass);
    mesh.box(side*2.32,2.23,7.99,0.13,3.8,0.12,brass);
    halo(lamps,[side*2.32,3.92,8.15],0xffb763,60);
  }
  mesh.box(0,4.22,7.78,5,0.27,0.88,0xffdc98);
  // Recessed downlights under the glass arrival canopy.
  for(let i=-8;i<=8;i++) {
    mesh.box(i*2,6.6,14,1.94,0.17,18,0x526768);
    mesh.box(i*2,6.44,14,0.23,0.22,18,0x233434);
    mesh.box(i*2,6.32,14,0.12,0.04,18,brass);
    if (i%3===0) for(const j of [13,21]) halo(lamps,[i*2,6.2,j],0xffc67f,60);
    for(let j=9;j<=22;j+=4) mesh.box(i*2,6.28,j,0.21,0.08,0.29,0xffedb5);
  }
  mesh.box(0,7.9,22.94,16,4.1,0.24,0x102426);
  signPanel(mesh,name,(u,v)=>[(u-0.5)*15,5.98+v*3.85,23.1]);
  // Shops flank the two ends of the arrival lane.
  for(const side of [-1,1]) {
    const u=side*55;
    mesh.box(u,0,(30+drive.depth)/2,42,0.34,drive.depth-30,0x676056);
    mesh.box(u,2.4,40,24,4.6,6,0x444745);
    for(const dir of [-1,1]) {
      const shop=u+dir*6;
      windows(mesh,[shop-5.8,0.17,43.04],[shop+5.8,0.17,43.04],3.2,5,1,0xffbc75,350);
      const key=side<0?(dir<0?"tea":"bakery"):(dir<0?"diner":"roast");
      signPanel(mesh,key,(a,b)=>[shop+11.8*(a-0.5),3.4+2*b,43.2]);
      mesh.quad([shop-6,3.4,43],[shop+6,3.4,43],[shop+6,2.94,45.4],[shop-6,2.94,45.4],dir<0?0x9f2616:0x1e6753);
      mesh.box(shop,2.9,45.4,12,0.14,0.13,0xffd791);
      halo(lamps,[shop,2.77,45.4],0xffb565,60);
      palm(mesh,lamps,u+dir*15,43,5.6);
    }
  }
  // The two loops lean eight degrees towards the porte cochère.
  mesh.box(-24,5.1,45,0.72,10.2,5.4,0x103737);
  for(const side of [-1,1]) {
    const face=(u,y)=>[-24+side*0.4,y,45-side*u];
    signPanel(mesh,name,(u,v)=>face(5*(u-0.5),0.82+2.35*v));
    for(const [u,y,r] of [[-0.2,5,1.46],[0.2,7.75,1.32],[2,9.16,0.45]]) {
      const loop=(i,w)=>face(u+(r-w)*Math.cos(i*Math.PI/12),y+(r-w)*Math.sin(i*Math.PI/12));
      const w=r*0.23;
      for(let i=0;i<24;i++) mesh.quad(loop(i,0),loop(i+1,0),loop(i+1,w),loop(i,w),0xff4431);
    }
    halo(lamps,face(0,6.4),0xff4226,60);
  }
  // Shuttle at the far end of the arrival lane.
  mesh.box(20,1.6,30,2.55,2.78,10.6,0x674588);
  mesh.box(20,2.05,30,2.6,1.04,10.66,0x10252b);
  mesh.box(20,2.94,30,2.58,0.18,10.63,0xb7abbf);
  mesh.box(20,0.59,24.64,0.63,0.17,0.07,0xffb63b);
  signPanel(mesh,name,(u,v)=>[20+1.93*(0.5-u),1.6+v*0.92,24.64]);
  for(const i of [-1,1]) {
    mesh.box(20+i*1.05,1.02,24.67,0.2,0.54,0.1,0xff351c);
    mesh.box(20+i*1.31,1.33,30,0.03,0.16,10.6,0xe9c9b9);
    for(let j=26;j<=34;j+=1.6) mesh.box(20+i*1.31,2,j,0.06,1.2,0.08,0x433859);
    for(const j of [27,33]) mesh.box(20+i*1.17,0.45,j,0.34,0.9,0.98,0x101419);
    mesh.box(20+i*0.91,0.92,35.35,0.44,0.18,0.14,0xffe7a7);
  }
  for(const [data,firstVertex] of [[mesh.data,start],[lamps.data,first]]) {
    for(let j=firstVertex;j<data.length;j+=8) {
      const a=data[j], b=data[j+2];
      data[j]=x+ux*a+uz*b;
      data[j+2]=z+uz*a-ux*b;
    }
  }
}
