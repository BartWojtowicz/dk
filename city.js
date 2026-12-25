"use strict";

// Coordinates run south, up and east from the harbour.
const buddhaSite={x:478,y:223,z:-4150,radius:48};
const ropeway=[
  [-927,27,-3827],[-1116,50,-3675],[-935,69,-4167],[-735,100,-4177],
  [-490,161,-4187],[-292,218,-4197],[-112,226,-4207],[-23,212,-4212]
];

const mainRoads=new Set([
  "Connaught Road West","Connaught Road Central","Man Cheung Street","Harcourt Road","Gloucester Road",
  "Typhoon Shelter","Island Eastern Corridor","Salisbury Road","Nathan Road","Tai Po Road","Lai Chi Kok Road",
  "Princess Margaret Road","Waterloo Road","Prince Edward Road West","Prince Edward Road","Prince Edward Road East",
  "Kwun Tong Road","West Kowloon Highway","Ching Cheung Road","Lung Cheung Road"
]);

function makeCity() {
  // Northing and easting in metres from Central. The engine faces east at zero yaw.
  const nodes = [
    [0,0],[0,310],[-78,605],[-45,907],[92,1296],[110,1530],
    [-260,-35],[-275,254],[-306,558],[-315,868],[-216,1240],[-192,1510],
    [-570,-42],[-540,320],[-624,659],[-628,1008],[-504,1360],
    [-823,130],[-860,536],[-876,767],[-961,1036],[-826,1360],
    [656,-84],[604,260],[544,620],[614,913],[695,1163],[724,1496],
    [944,10],[906,380],[912,602],[928,1086],[970,1366],[1012,1530],
    [1226,110],[1190,396],[1215,568],[1282,1202],[1332,1516],
    [-423,-39],[-407,287],[-465,609],[-471,938],[-360,1300],
    [-162,282],[-192,582],[-180,888],[-96,1230],[-626,834],
    [800,-37],[732,325],[719,611],[772,924],[812,1136],[868,1517],
    [1040,389],[1028,590],[1097,1040],[1251,1015],[1126,1287],[1172,1548],
    [-1080,314],[-1170,653],[-1092,913],[-90,1736],[134,1748],
    [650,-318],[906,-402],[1160,-255],
    // Sheung Wan and Sai Ying Pun
    [25,-306],[-20,-564],[-46,-869],[-119,-1282],[-366,-1420],
    [-218,-356],[-259,-612],[-296,-854],[-416,-1170],
    [-472,-356],[-524,-661],[-576,-970],[-665,-1265],[-869,-863],[-813,-344],
    // West Kowloon
    [692,-608],[808,-908],[1146,-993],[1406,-851],[1508,-421],
    [968,-688],[1201,-625],[1458,53],
    // Sham Shui Po and Mong Kok
    [1830,-485],[2240,-204],[2128,98],[2052,452],[2065,884],[2082,1180],
    [1744,-28],[1822,250],[1830,478],[1855,906],[1543,347],[1578,534],[1608,966],[1491,1277],
    // Kowloon City and Kai Tak
    [1708,1420],[1638,1734],[1502,1943],[1510,2220],[1285,2500],[962,2902],
    [762,3151],[605,3090],[594,2930],[931,2510],[1164,2220],[1311,1797],
    // North Point and Quarry Bay
    [100,2032],[50,2316],[-36,2539],[-21,2859],[-156,3090],[-442,3174],
    [-532,2890],[-408,2560],[-254,2254],[-237,1964],[-225,2786],[-183,2536],
    // Kowloon Park Drive and bends north of the park
    [630,88],[766,137],[922,188],[1208,247],[1500,188],[1772,122],
    // Happy Valley and Tai Hang
    [-493,1651],[-716,1660],[-920,1576],[-1108,1764],[-998,2014],[-733,2091],
    [-459,1976],[-594,2293],[-781,2476],[-716,2713],
    // Mid-Levels and Sheung Wan
    [12,-158],[-239,-198],[-521,-199],[-820,-106],
    // Tung Choi Street, then the bend on Ferry Street
    [1233,756],[1590,715],[1843,684],[1457,-627],
    // The ridge above Victoria Gap
    [-971,235],[-1072,473],[-1203,814],
    // Western cliffs, then the saddle below High West
    [-510,-1500],[-653,-1472],[-788,-1387],[-907,-1393],[-1046,-1460],
    [-1152,-1396],[-1182,-1246],[-1134,-1115],[-1155,-968],[-1220,-812],
    [-1180,-677],[-1050,-598],[-1006,-458],
    // Jordan Road towards Canton Road
    [1065,218],[1101,62],
    // Central ferry approaches
    [122,-121],[161,-285],[107,-455],[6,-448],
    // Pak Tai Street, one block west of Kowloon City Road
    [1501,1101],[1802,1286]
  ].map(([north,z],id)=>({x:-north,y:hill(-north,z),z,id,roads:[]}));
  const roads = [];
  function street(name,ids,coast=0,width=10.5) {
    for(let i=1;i<ids.length;i++) {
      const a=nodes[ids[i-1]], b=nodes[ids[i]], dx=b.x-a.x, dz=b.z-a.z;
      const length = Math.hypot(dx,dz);
      const road = {a,b,name,coast,width,length,ux:dx/length,uz:dz/length,yaw:Math.atan2(dx,dz)};
      road.main=mainRoads.has(name);
      road.tram = name==="Des Voeux Road West" || name==="Des Voeux Road Central" || name==="Hennessy Road" || name==="King’s Road";
      // Leave the lane next to the centre line free for overtaking.
      road.lane=road.tram ? 5.2 : width>9 ? 8.15 : width>=7 ? 5 : width*0.46;
      // Keep the outside of the hotel driveway clear.
      if (name==="Kowloon City Road") road.lane=4.83;
      road.pace=name==="Shing Fung Road" || name==="Island Eastern Corridor" || name==="Pok Fu Lam Road" ? 17 :
        name==="Wong Nai Chung Road" || name==="South Lantau Road" || name==="Hoi Bun Road" ? 14 : 0;
      road.district = district(road,(a.z+b.z)/2,-(a.x+b.x)/2);
      roads.push(road);
      a.roads.push(road);
      b.roads.push(road);
    }
  }
  street("Lung Wo Road",[0,1,2,3,4,5],-1);
  street("Des Voeux Road Central",[6,7,8]);
  street("Hennessy Road",[8,9,10,11]);
  street("Queen’s Road",[12,13,14,48,15,16]);
  street("Peak Road",[12,17,18,19,20,21,16]);
  street("Pedder Street",[12,39,6,0]);
  street("Garden Road",[17,13,40,7,44,1]);
  street("Cotton Tree Drive",[18,14,41,8,45,2]);
  street("Arsenal Street",[20,15,42,9,46,3]);
  street("Canal Road",[16,43,10,47,4]);
  street("Percival Street",[16,11,5]);
  street("Salisbury Road",[22,130,23,24,25,26,27],1);
  street("Austin Road",[28,132,29,30,31,32,33]);
  street("Waterloo Road",[34,133,35,36,150,58]);
  street("Chatham Road North",[58,37,38]);
  street("Canton Road",[22,49,28,171,34]);
  street("Hankow Road",[23,50,29],0,6.5);
  street("Temple Street",[29,55,35],0,6.5);
  street("Nathan Road",[24,51,30,56,36,103,100,95]);
  street("Chatham Road South",[25,52,31]);
  street("Princess Margaret Road",[26,53,31,57,58]);
  street("Waterloo Road",[58,104,101,96]);
  street("Hung Hom Road",[32,59,37,105],0,8);
  street("Ma Tau Wai Road",[27,54,33,60,38]);
  street("Harbour Bridge",[1,23],2);
  street("Cross-Harbour Tunnel",[4,26],3);
  street("Li Yuen West",[39,40,41],0,6.5);
  street("Connaught Road Central",[0,44]);
  street("Harcourt Road",[44,45]);
  street("Gloucester Road",[45,46,47,5]);
  street("Hollywood Road",[19,48],0,6.5);
  street("Middle Road",[50,51,52],0,6.5);
  street("Jordan Road",[68,171,170,55,56,57],0,8);
  street("Gascoigne Road",[57,59,60],0,8);
  street("Lugard Drive",[17,154,61,155,62,156,63,20],0,7);
  street("Findlay Road",[62,19],0,7);
  street("Typhoon Shelter",[5,65,64],-1,8);
  street("Kowloon Station",[66,67,68,34],0,8);
  street("Museum Drive",[22,66],-1,8);

  street("Man Cheung Street",[0,146,69,175],0,8);
  street("Harbour View Street",[0,172],1,8);
  street("Man Kwong Street",[172,173,174],1,8);
  street("Man Kat Street",[174,175],1,8);
  street("Connaught Road Central",[175,70],1);
  street("Connaught Road West",[70,71,72,73],1);
  street("Des Voeux Road West",[6,147,74,75,76,77,73],0,8);
  street("Bonham Road",[12,148,78,79,80,81,73],0,8);
  street("Pok Fu Lam Road",[81,82,83,149,17]);
  street("Hill Road",[77,81]);
  street("Eastern Street",[71,76,80],0,6.5);
  street("Centre Street",[70,75,79,82],0,6.5);
  street("Morrison Street",[69,74,78,83],0,6.5);
  street("Western Harbour Crossing",[71,85],3);
  street("West Kowloon Highway",[66,84,85,86,87],-1);
  street("Ferry Street",[87,153,88,91]);
  street("Austin Road West",[85,89,67,28]);
  street("Jordan Road",[90,68],0,8);
  street("Nga Cheung Road",[84,89,90,87]);
  street("Lin Cheung Road",[68,88]);
  street("Shanghai Street",[34,91,98,93],0,8);

  street("Yen Chow Street",[88,92,93]);
  street("Lai Chi Kok Road",[93,94,95]);
  street("Boundary Street",[95,96,97]);
  street("Apliu Street",[92,98,135],0,6.5);
  street("Prince Edward Road West",[135,99,100,152,101,97]);
  street("Argyle Street",[91,134,102,103,151,104,176,105]);
  street("Pei Ho Street",[102,99,94],0,6.5);
  street("Tung Choi Street",[150,151,152],0,6.5);
  street("Sai Yeung Choi Street",[35,102],0,6.5);
  street("To Kwa Wan Road",[105,38],0,6.5);

  street("Prince Edward Road",[97,177,106,107,108,109]);
  street("Kowloon City Road",[105,106]);
  street("Pak Tai Street",[176,177],0,6.5);
  street("Shing Kai Road",[38,117,108],0,8);
  street("Kai Tak Approach",[60,117],1);
  street("Shing Cheong Road",[117,109]);
  street("Shing Fung Road",[109,110,111,112,113,114,115,116,117],-1,8);

  street("Island Eastern Corridor",[65,118,119,120,121,122,123],-1);
  street("King’s Road",[11,64,127,126,125,124,123]);
  street("Java Road",[118,127],0,8);
  street("North Point Road",[119,126],0,6.5);
  street("Model Lane",[120,129,125],0,6.5);
  street("Quarry Bay Street",[121,128,124],0,8);
  street("Taikoo Place",[129,128],0,8);

  street("Kowloon Park Drive",[130,131,132],0,6.5);
  street("Wong Nai Chung Road",[11,136,137,138,139,140,141,142,127],0,8);
  street("Blue Pool Road",[21,138],0,6.5);
  street("Leighton Road",[16,136,142],0,6.5);
  street("Tai Hang Road",[141,143,144,145,124],0,8);
  street("Mount Parker Road",[143,126],0,6.5);

  street("Mount Davis Road",[73,157,158,159,160,161,162,163,164,165,166],1,8);
  street("High West Road",[166,167,168,169,83],0,7);
  street("Sassoon Road",[165,82],0,6.5);

  // Continue west from the highway. Coordinates are southing, easting and deck height.
  const west=[];
  let last=nodes[87];
  function extend(name,area,width,...points) {
    for(const point of points) {
      let next=point;
      if (Array.isArray(point)) {
        const [x,z,y]=point;
        next={id:nodes.length,x,z,y,roads:[]};
        nodes.push(next);
      }
      street(name,[last.id,next.id],0,width);
      const road=roads[roads.length-1];
      road.district=area;
      road.west=true;
      if (width>8) road.pace=19;
      road.main=width>8;
      road.trail=name==="Cable Ridge Trail";
      road.temple=name==="Buddha Steps" || name==="Lotus Court";
      road.quiet=area==="Tai O" || road.temple || road.trail || name==="Lotus Terrace" || name==="Tat Tung Road";
      west.push(road);
      last=next;
    }
  }
  extend("Route 8","Tsing Yi",10.5,[-1540,-1110,14],[-1600,-1400,24],[-1590,-1670,32]);
  extend("Tsing Ma Bridge","Ma Wan",10.5,[-1490,-2250,32]);
  extend("Ma Wan Viaduct","Ma Wan",10.5,[-1390,-2490,32]);
  extend("Kap Shui Mun Bridge","North Lantau",10.5,[-1240,-2770,32]);
  extend("North Lantau Highway","Tung Chung",10.5,[-1110,-3060,15],[-1090,-3400,8],[-970,-3680,8]);
  const town=last;
  extend("Tung Chung Road","Pak Kung Au",7,[-728,-3710,32],[-540,-3600,57],[-395,-3570,76],
    [-232,-3688,96],[-48,-3670,114],[130,-3560,125],[276,-3420,107],
    [458,-3370,84],[646,-3460,56],[792,-3430,37],[942,-3382,19]);
  extend("South Lantau Road","Cheung Sha",7,[1086,-3418,8],[1150,-3570,6],[1160,-3770,8],
    [1094,-3980,15],[1150,-4210,21]);
  extend("South Lantau Road","Shek Pik",7,[1130,-4440,24],[998,-4650,26],[823,-4710,31]);
  extend("Keung Shan Road","Shek Pik",7,[664,-4597,51],[494,-4660,74],[371,-4812,99],
    [202,-4830,124],[70,-4720,144]);
  extend("Sham Wat Road","Ngong Ping",7,[46,-4540,165],[100,-4390,177]);
  extend("Ngong Ping Road","Ngong Ping",7,[32,-4140,194]);
  const village=last;
  extend("Ngong Ping Road","Ngong Ping",7,[186,-4150,204]);
  const turn=last;
  extend("Lotus Terrace","Ngong Ping",7,[344,-4150,213]);
  const eastGate=last;
  // The minibus turns at the station before the paved pedestrian precinct.
  for(const r of turn.roads) {
    r.procession=true;
    r.quiet=true;
  }
  extend("Lotus Terrace","Ngong Ping",7,[344,-4218,213],[295,-4280,213]);
  const westGate=last;
  extend("Lotus Terrace","Ngong Ping",7,[205,-4240,209],turn);

  for(const [x,z] of [[-1518,1485],[-1560,1595],[-1690,-281],[-1580,-83]]) {
    nodes.push({id:nodes.length,x,y:0,z,roads:[]});
  }
  street("Ma Tau Kok Road",[105,219,220,107],0,7);
  street("Tong Mi Road",[92,221,222,91],0,7);
  last=eastGate;
  extend("Lotus Terrace","Ngong Ping",7,[386,-4030,212],[471,-4020,209],[553,-4061,207],
    [580,-4150,209],[551,-4245,212],[481,-4306,215],[384,-4320,215],westGate);
  last=town;
  extend("Tat Tung Road","Tung Chung",8,[-970,-3900,10]);
  extend("Cable Ridge Trail","Nei Lak Shan",5,[-889,-4030,21],[-839,-4220,42],[-773,-4293,51],[-687,-4263,61],
    [-646,-4160,74],[-642,-3969,90],[-556,-3924,101],[-452,-3995,115],[-405,-4240,137],
    [-298,-4394,154],[-198,-4373,166],[-132,-4240,178],[-113,-4100,185],[-52,-4072,188],village);
  for(const [north,z] of [
    // 245–250. The industrial shore faces the old runway across the channel.
    [1650,2440],[1530,2750],[1250,2890],[1010,3160],[910,3520],[840,3860],
    [1930,2230],[1960,2700],[1740,3120],[1500,3500],[1190,3730],
    // 256–263. The northern bypass runs along the foot of the ridge.
    [2170,-1020],[2580,-795],[2820,-360],[2705,400],[2720,930],[2620,1510],[2440,1900],[2180,2110],
    [2370,422],[2380,891],[2310,1380],[2090,1710],
    [2220,-608],[1870,-815]
  ]) nodes.push({id:nodes.length,x:-north,y:hill(-north,z),z,roads:[]});
  street("Kai Fuk Road",[109,245],1);
  street("Hoi Bun Road",[245,246,247,248],1,8);
  street("Wai Yip Street",[248,249],1);
  street("Cha Kwo Ling Road",[249,250],1);
  street("Eastern Harbour Crossing",[122,250],3);
  street("Prince Edward Road East",[108,251,252]);
  street("Kwun Tong Road",[252,253,254,255,250]);
  street("Wang Chiu Road",[245,251],0,8);
  street("Hoi Yuen Road",[248,254],0,8);

  street("Ching Cheung Road",[256,257,258]);
  street("Lung Cheung Road",[258,259,260,261,262,263,251]);
  street("Tai Po Road",[95,264,259]);
  street("Waterloo Road",[96,265,260]);
  street("Junction Road",[97,266,261],0,8);
  street("Cornwall Street",[94,264,265,266],0,8);
  street("Carpenter Road",[97,267],0,8);
  street("Tung Tau Tsuen Road",[266,267,263],0,8);
  street("Sa Po Road",[106,267],0,8);
  street("Choi Hung Road",[107,251]);
  street("West Kowloon Highway",[87,269,256],-1);
  street("Lai Chi Kok Road",[256,268,93]);
  street("Hing Wah Street",[269,92],0,8);
  street("Butterfly Valley Road",[268,257],0,8);
  // Keep the summit separate from the bus route around the village.
  const {x,y,z,radius}=buddhaSite;
  last=eastGate;
  extend("Buddha Steps","Ngong Ping",4.5,[x-radius,z,y]);
  const landing=last;
  for(let i=1;i<8;i++) {
    const a=i*Math.PI/4;
    extend("Lotus Court","Ngong Ping",4.5,[x-radius*Math.cos(a),z+radius*Math.sin(a),y]);
  }
  extend("Lotus Court","Ngong Ping",4.5,landing);
  // The waterfront loop leaves Keung Shan Road below the pass and rejoins it above.
  last=nodes[207];
  extend("Tai O Road","Tai O",6,[580,-4850,59],[552,-5050,36],[629,-5210,16],[590,-5390,6],[440,-5520,5]);
  extend("Tai O Market Street","Tai O",6,[310,-5520,7],[132,-5520,6],[-6,-5520,12]);
  extend("Sham Wat Ridge","Tai O",6,[-156,-5540,26],[-265,-5430,45],[-268,-5250,68],
    [-143,-5130,87],[24,-5150,102],[140,-5020,115],nodes[209]);
  for(const node of nodes) {
    shapeJunction(node);
    node.tracks=node.roads.filter(r=>r.tram);
  }
  const stadium=nodes[117];
  stadium.guide=leftTurn(stadium.roads.find(r=>r.a.id===60),stadium.roads.find(r=>r.a.id===38),11);
  // The Tai Hang bends run inland, below the wooded ridge.
  const island = [0,1,2,3,4,5,65,118,119,120,121,122,123].map(i=>nodes[i]);
  // The ridge continues behind the summit. Keep the western cliff road on the coast.
  island.push({x:702,z:3090},{x:1080,z:2790},{x:1220,z:1870},{x:1370,z:1580},
    {x:1290,z:1310},{x:1490,z:950},{x:1540,z:680},{x:1420,z:410},{x:1240,z:85},
    {x:1300,z:-160},{x:1480,z:-415},{x:1430,z:-702},{x:1275,z:-911});
  island.push(...[164,163,162,161,160,159,158,157,73,72,71,70,175,174,173,172].map(i=>nodes[i]));
  const kowloon = [22,130,23,24,25,26,27,54,33,60,117,116,115,114,113,112,111,110,109,245,246,247,248,249,250].map(i=>nodes[i]);
  kowloon.push({x:-756,z:4100},{x:-1520,z:4210},{x:-2150,z:3700},{x:-2680,z:2580},
    {x:-3090,z:1660},{x:-3110,z:490},{x:-2900,z:-770},{x:-2450,z:-1150},
    ...[256,269,87,86,85,84,66].map(i=>nodes[i]));
  const lantau=[[-1390,-2880],[-1270,-3420],[-1050,-3950],[-870,-4770],[-423,-5170],
    [-390,-5550],[-208,-5740],[44,-5600],[156,-5570],[179,-5348],[280,-5320],[302,-5564],
    [470,-5610],[576,-5730],[780,-5550],[854,-5240],[965,-4920],[1240,-4510],[1210,-3960],[1280,-3510],[1110,-3110],
    [640,-3030],[280,-3180],[-140,-2920],[-830,-2740],[-1160,-2600]].map(([x,z])=>({x,z}));
  return {nodes,roads,island,kowloon,west,lantau,grip:1.04};
}

// A circular arc joins the two left lanes before the roads converge at Kai Tak.
function leftTurn(from,to,radius) {
  const angle=wrapAngle(from.yaw-to.yaw-Math.PI);
  const a=radius+from.lane,b=radius+to.lane;
  const reach=(b-a*Math.cos(angle))/Math.sin(angle);
  const exit=(a-b*Math.cos(angle))/Math.sin(angle);
  const x=from.b.x-reach*from.ux-a*from.uz,z=from.b.z-reach*from.uz+a*from.ux;
  function point(t,d=0) {
    const yaw=from.yaw-angle*t;
    return {x:x+(radius+d)*Math.cos(yaw),z:z-(radius+d)*Math.sin(yaw)};
  }
  return {from,to,reach,exit,point};
}

function hill(x,z) {
  if (x<0) {
    const north=Math.max(0,-x-2200)*0.119;
    const east=Math.max(0,-x+0.78*z-3900)*0.125;
    return Math.max(north,east);
  }
  const west=Math.max(0,x-535)*0.125*clamp((-z-255)/540,0,1);
  const east=Math.max(0,x-330)*0.14*clamp(1-Math.abs(z-2390)/480,0,1);
  const peak=(Math.max(0,x-235)*0.103+Math.max(0,x-598)*0.112)*clamp((z+520)/650,0,1)*clamp((1650-z)/600,0,1);
  return Math.max(west,east,peak);
}

const tunnelCut=64;

function enclosure({road,along}) {
  if (road.coast!==3) return 0;
  const depth=Math.min(along-road.a.trim,road.length-road.b.trim-along)-tunnelCut;
  return clamp(0.5+depth/20,0,1);
}

// Match the height and slope of both bend planes, including the outer lanes.
function altitude(road,s,offset=0) {
  const {a,b,length}=road;
  if (road.coast===3) {
    const t=clamp(Math.min(s-a.trim,length-b.trim-s)/212,0,1);
    return -14*t*t*(3-2*t);
  }
  if (a.y===b.y) return a.y;
  const span=length-a.trim-b.trim;
  if (a.gx!==undefined || b.gx!==undefined) {
    const m=road.startGrade || 0, n=road.endGrade || 0;
    const left=a.y+(a.gx!==undefined?offset*(a.gx*road.uz-a.gz*road.ux):0);
    const right=b.y+(b.gx!==undefined?offset*(b.gx*road.uz-b.gz*road.ux):0);
    if (s<=a.trim) return left+m*s;
    if (s>=length-b.trim) return right+n*(s-length);
    const t=(s-a.trim)/span,u=1-t;
    return mix(left+m*a.trim,right-n*b.trim,t*t*(3-2*t))+span*t*u*(u*m-t*n);
  }
  const ramp=Math.min(24,span*0.185);
  const t=clamp(s-a.trim,0,span), u=Math.min(t,span-t);
  const rise=u<ramp ? u*u/(2*ramp) : u-ramp/2;
  const f=rise/(span-ramp);
  return mix(a.y,b.y,t<span/2?f:1-f);
}

function roadHeight(road,x,z) {
  const dx=x-road.a.x,dz=z-road.a.z;
  return altitude(road,dx*road.ux+dz*road.uz,dx*road.uz-dz*road.ux);
}

function slopeAt({road,x,z},yaw) {
  const dx=2*Math.sin(yaw),dz=2*Math.cos(yaw);
  return (roadHeight(road,x+dx,z+dz)-roadHeight(road,x-dx,z-dz))/4;
}

function district(road,east,north) {
  if (road.coast>=2) return "Victoria Harbour";
  if (north<340) {
    if (road.name==="Tai Hang Road") return "Tai Hang";
    if (road.name==="Mount Parker Road") return "Mount Parker";
    if (east>1500 && east<2110 && north < -355) return "Happy Valley";
    if (road.name==="Mount Davis Road" || road.name==="High West Road" || road.name==="Sassoon Road") return "Mount Davis";
    if (north < -685 && east < -255) return "Pok Fu Lam";
    if (north < -685 || road.name==="Peak Road") return "The Peak";
    if (east < -710) return "Sai Ying Pun";
    if (north>0 && east> -460 && east<0) return "Central";
    if (east < -125) return "Sheung Wan";
    if (east < 665) return "Central";
    if (east < 1130) return "Wan Chai";
    if (east < 1870) return "Causeway Bay";
    return east < 2510 ? "North Point" : "Quarry Bay";
  }
  if (road.name==="Tong Mi Road" || road.name==="Tung Choi Street") return "Mong Kok";
  if (road.name==="To Kwa Wan Road" || road.name==="Ma Tau Kok Road" || road.name==="Kowloon City Road" || road.name==="Pak Tai Street") return "To Kwa Wan";
  if (north>2100 && east>170 && east<1410) return "Kowloon Tong";
  if (east>2100 && north+east*0.86>3400 && road.name!=="Shing Fung Road") return east>2850?"Kwun Tong":"Kowloon Bay";
  if (east>1770 && north<1900 || road.name==="Shing Kai Road" || road.name==="Kai Tak Approach") return "Kai Tak";
  if (north>1650 && east<410 && road.name!=="Prince Edward Road West") return "Sham Shui Po";
  if (east<0) return "West Kowloon";
  if (north>1340) return east>1110 ? "Kowloon City" : "Mong Kok";
  if (east>1080) return "Hung Hom";
  if (north>920 && north<1110 && east<780) return "Jordan";
  return north>940 ? "Yau Ma Tei" : "Tsim Sha Tsui";
}

const distance = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wrapAngle = a=>Math.atan2(Math.sin(a),Math.cos(a));
const otherEnd = (road,node)=>road.a===node ? road.b : road.a;

function locate(city,car) {
  let nearest=Infinity;
  for(const road of city.roads) {
    const {a,ux,uz,length} = road;
    const s = clamp((car.x-a.x)*ux+(car.z-a.z)*uz,0,length);
    const x = car.x-a.x-s*ux, z = car.z-a.z-s*uz;
    const d = x*x+z*z;
    if (d>=nearest) continue;
    nearest = d;
    car.road = road;
    car.along = s;
    car.offset = x*uz-z*ux;
  }
}

// Keep the distance readout in metres while favouring faster through streets.
function routeWeight(road) {
  if (road.west) return 1;
  if (road.main) return 0.94;
  return road.width<7 ? 1.26 : road.width<=8 ? 1.06 : 1;
}

// One reverse search gives a new route immediately after any missed turn.
function routeTo(city,{road,s}) {
  const pending=new Set(city.nodes);
  for(const node of pending) {
    node.toward=null;
    node.cost=Infinity;
  }
  road.a.metres=s;
  road.b.metres=road.length-s;
  for(const node of [road.a,road.b]) node.cost=node.metres*routeWeight(road);
  while (pending.size) {
    let node;
    for(const n of pending) if (!node || n.cost<node.cost) node=n;
    pending.delete(node);
    for(const r of node.roads) {
      const next=otherEnd(r,node);
      const cost=node.cost+r.length*routeWeight(r);
      if (cost<next.cost) {
        next.cost=cost;
        next.metres=node.metres+r.length;
        next.toward=node;
      }
    }
  }
}

function hotelDrive({road,along,offset}) {
  const {a,ux,uz,yaw}=road;
  const at=(u,v)=>({x:a.x+ux*(along+u)+uz*(offset+v),z:a.z+uz*(along+u)-ux*(offset+v)});
  const depth=-offset-road.width-pavement, half=13;
  const edge=[[7.6,10],[7.6,22],[half,31],[half,50],[half,depth]];
  const u=4,v=18,angle=0.18;
  const deck={edge,depth,edges:[],lane:z=>u-(z-v)*Math.tan(angle)};
  deck.path=edge.map(([u,v])=>at(-u,v)).reverse().concat(edge.map(([u,v])=>at(u,v)));
  for(let i=1;i<deck.path.length;i++) {
    const {x,z}=deck.path[i-1], p=deck.path[i];
    deck.edges.push({x,z,dx:p.x-x,dz:p.z-z});
  }
  road.gates=[{side:-1,lo:along-half,hi:along+half,deck}];
  deck.start={road,deck,...at(u,v),along:along+u,offset:offset+v,heading:yaw+Math.PI/2+angle,lift:0.185};
  return deck;
}

function cityCar(city,engine) {
  return {...newCar(engine),...city.drive.start};
}

const pavement = 4.8;
const kerb = 0.135;

function crossingHeight(s) {
  return kerb*clamp((Math.abs(s-5)-1.5)/2,0,1);
}

// Join the outer walls first. The kerb is a parallel curve inside each wall.
function shapeJunction(node) {
  const arms = node.roads.map(road=>{
    const dir = node===road.a ? 1 : -1;
    return {road,x:dir*road.ux,z:dir*road.uz,angle:Math.atan2(dir*road.ux,dir*road.uz)};
  }).sort((a,b)=>a.angle-b.angle);
  node.trail=node.roads.every(r=>r.trail);
  node.trim = node.roads.some(r=>r.temple) ? 10 : node.trail ? 14 : node.roads.every(r=>r.west) ? 20 : 22;
  for(let i=0;i<arms.length;i++) {
    const a=arms[i], b=arms[(i+1)%arms.length];
    const gap = b.angle-a.angle+(i===arms.length-1 ? 2*Math.PI : 0);
    a.outside=gap>Math.PI+Math.PI/9;
    a.reach = (Math.max(a.road.width,b.road.width)+pavement)/Math.tan(gap/2);
    node.trim = Math.max(node.trim,Math.ceil(a.reach+6));
  }
  // A two-arm bend has a single inclined plane. Its gradient follows the bisector.
  const [inlet,outlet]=node.roads;
  const descent=inlet.name==="Lugard Drive" && inlet.a.y>node.y && outlet.b.y<node.y;
  if (arms.length===2 && (inlet.west || descent) && inlet.width===outlet.width && inlet.b===node && outlet.a===node) {
    node.bend=!!inlet.west;
    const turn=Math.abs(wrapAngle(outlet.yaw-inlet.yaw));
    const reach=inlet.temple ? 16 : node.trail ? 32 : 44;
    // Keep the inside kerb clear of the junction centre on hairpins.
    const radiusLimit=1.72*inlet.width/Math.sin(turn/2);
    if (node.bend) node.trim=Math.max(node.trim,Math.floor(Math.min(reach,radiusLimit,0.34*inlet.length,0.34*outlet.length)));
    const up=(node.y-inlet.a.y)/inlet.length, down=(outlet.b.y-node.y)/outlet.length;
    const slope=up*down>0 ? 2*up*down/(up+down) : 0;
    const scale=slope/(1+Math.cos(turn));
    node.gx=(inlet.ux+outlet.ux)*scale;
    node.gz=(inlet.uz+outlet.uz)*scale;
    inlet.endGrade=outlet.startGrade=slope;
  }
  node.corners = arms.map((a,i)=>{
    const b = arms[(i+1)%arms.length];
    // Leave room for the outside lane to turn across these wide junctions.
    const outside=a.outside && !node.bend && node.trim>=32;
    const length = (node.trim-a.reach)*(outside?0.85:0.63);
    const edge = (dir,side)=>({
      x:node.x+node.trim*dir.x+side*dir.z*(dir.road.width+pavement),
      z:node.z+node.trim*dir.z-side*dir.x*(dir.road.width+pavement),
      nx:-side*dir.z,nz:side*dir.x
    });
    const start = edge(a,1), end = edge(b,-1);
    a.road[a.road.a===node?"rightStart":"leftEnd"] = start;
    b.road[b.road.a===node?"leftStart":"rightEnd"] = end;
    const points = [start];
    for(let j=1;j<12;j++) {
      const t=j/12, u=1-t;
      const along = (p,q,v,w)=>mix(p,q,t*t*(3-2*t))-3*u*t*length*(u*v+t*w);
      const tangent = (p,q,v,w)=>2*t*u*(q-p)+length*(u*(3*t-1)*v+t*(3*t-2)*w);
      const dx=tangent(start.x,end.x,a.x,b.x), dz=tangent(start.z,end.z,a.z,b.z);
      const d=Math.hypot(dx,dz);
      points.push({x:along(start.x,end.x,a.x,b.x),z:along(start.z,end.z,a.z,b.z),nx:dz/d,nz:-dx/d});
    }
    points.push(end);
    return points;
  });
}

// Sample the nearest solid edge, including the adjoining curved corners.
function boundary(car) {
  const {road,along,offset} = car;
  const wall = road.width+pavement;
  let gap = Infinity, nx=0, nz=0, height=kerb;
  const start = along-road.a.trim, end = road.length-road.b.trim-along;
  if (start>=0 && end>=0) {
    gap = wall-Math.abs(offset);
    const dir = offset>0 ? -1 : 1;
    nx = dir*road.uz;
    nz = -dir*road.ux;
    height = crossingHeight(Math.min(start,end));
  }
  if (Math.min(start,end)<12) {
    const node = start<end ? road.a : road.b;
    for(const points of node.corners) for(let j=1;j<points.length;j++) {
      const a=points[j-1], b=points[j], dx=b.x-a.x, dz=b.z-a.z;
      const x=car.x-a.x, z=car.z-a.z;
      const t=clamp((x*dx+z*dz)/(dx*dx+dz*dz),0,1);
      const d=(x-dx*t)**2+(z-dz*t)**2;
      if (d>=gap*gap) continue;
      gap=Math.sqrt(d);
      nx=mix(a.nx,b.nx,t);
      nz=mix(a.nz,b.nz,t);
      height=kerb;
    }
  }
  return {gap,nx,nz,height};
}

function ridePavement(car,wall) {
  const {nx,nz,gap,height} = wall;
  const sin=Math.sin(car.heading), cos=Math.cos(car.heading);
  const across = (nx*cos-nz*sin)*0.89, forward = (nx*sin+nz*cos)*1.36;
  const tyre = d=>{
    const over = pavement-gap-d;
    if (car.road.trail) return kerb*clamp(over/pavement,0,1);
    return mix(height,kerb,clamp(over/1.6,0,1))*clamp(over/0.82+0.5,0,1);
  };
  const fl=tyre(forward-across), fr=tyre(forward+across);
  const rl=tyre(-forward-across), rr=tyre(-forward+across);
  let level=(fl+fr+rl+rr)/4;
  if (car.deck) {
    const out=Math.abs(car.offset)-car.road.width-pavement;
    level=car.deck.start ? mix(kerb,0.185,clamp(out/(car.deck.depth-50),0,1)) : kerb*clamp(1-out/8,0,1);
  }
  car.lift += (level-car.lift)*step*34;
  car.camber += ((fr+rr-fl-rl)/3.56-car.camber)*step*31;
  car.grade += ((fl+fr-rl-rr)/5.44-car.grade)*step*31;
}

function recoverCity(car) {
  if (car.deck?.start) {
    const {start}=car.deck;
    recover(car);
    Object.assign(car,start);
    return;
  }
  const {a,ux,uz,yaw} = car.road;
  const dir = Math.cos(car.heading-yaw)>0 ? 1 : -1;
  const s = clamp(car.along,a.trim+6,car.road.length-car.road.b.trim-6);
  recover(car);
  car.x = a.x+ux*s-uz*dir*1.8;
  car.z = a.z+uz*s+ux*dir*1.8;
  car.along = s;
  car.offset = -dir*1.8;
  car.heading = yaw+(dir<0 ? Math.PI : 0);
}

// Deflect the path at the contact normal. The body follows as the tyres recover.
function deflect(car,travel,nx,nz,closing) {
  const sign = Math.sign(car.speed);
  const vx = Math.sin(travel)*car.speed+1.12*nx*closing;
  const vz = Math.cos(travel)*car.speed+1.12*nz*closing;
  car.speed = sign*Math.max(0,Math.hypot(vx,vz)-0.115*closing);
  const change = clamp(wrapAngle(Math.atan2(vx*sign,vz*sign)-travel),-1.6,1.6);
  car.slip -= change;
  return travel+change;
}

function moveCity(city,car,travel) {
  const dx = Math.sin(travel), dz = Math.cos(travel);
  car.x += dx*car.speed*step;
  car.z += dz*car.speed*step;
  car.s += Math.abs(car.speed)*step;
  locate(city,car);

  const kerbWall = boundary(car);
  const wall = promenadeWall(car) || kerbWall;
  if (wall!==kerbWall) kerbWall.height=0;
  const {nx,nz,gap} = wall;
  const width = 1.09+1.25*Math.abs(nx*Math.sin(car.heading)+nz*Math.cos(car.heading));
  if (gap<width) {
    car.x += nx*(width-gap);
    car.z += nz*(width-gap);
    wall.gap = width;
    const closing = -(dx*nx+dz*nz)*car.speed;
    if (closing>0) {
      const side = Math.sign(dx*nz-dz*nx);
      travel = deflect(car,travel,nx,nz,closing);
      if (closing>0.6) contact(car,side,closing,-side);
      car.yawRate *= 0.38;
    }
  }
  ridePavement(car,kerbWall);
  car.clearance = wall.gap;
  car.wallX = wall.nx;
  car.wallZ = wall.nz;
  return travel;
}
