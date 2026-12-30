"use strict";

function islandVerge(road,mesh,lamps,edge,side,start,end,rand,lantern) {
  const fishing=road.district==="Tai O", market=road.name==="Tai O Market Street";
  const mountain=road.width===7 || fishing && !market, lotus=road.name==="Lotus Terrace";
  const wall=road.width+pavement;
  if (road.trail) {
    ridgeVerge(mesh,lamps,edge,side,start,end,rand,road);
    return;
  }
  const village=road.district==="Cheung Sha", reservoir=road.name==="South Lantau Road" && road.district==="Shek Pik";
  const channel=market && road.a.id===283;
  const cut=mountain && !lotus && !reservoir && road.district!=="Ngong Ping" && side===(road.district==="Pak Kung Au" || village || fishing?1:-1);
  if (mountain && !channel) {
    for(let s=start;s<end;s+=5) {
      const t=Math.min(s+5,end);
      const verge=(s,d,h)=>edge(s,wall+d,h);
      mesh.quad(verge(s,0,0),verge(t,0,0),verge(t,11,-4),verge(s,11,-4),lotus?0x343d29:0x344339);
      if (!lotus && rand()<0.45) reeds(mesh,verge(s,1,-0.5),rand);
      if (lotus && road.a.x>360 && side===-1 && rand()<0.12) banyan(mesh,...verge(s,5,-2),4+rand()*5,rand,3);
    }
  }
  if (road.procession) {
    for(let s=start;s<end;s+=3) {
      const t=Math.min(end,s+3);
      mesh.quad(edge(s,wall,0),edge(t,wall,0),edge(t,wall+9,-0.75),edge(s,wall+9,-0.75),0x6a6048);
    }
    for(let s=start+4;s<end;s+=lotus?5:9) {
      const p=(u,v,d=0)=>edge(s+u,wall+0.38+d,v);
      mesh.box(...p(0,0.86),0.64,1.71,0.64,0x897965);
      mesh.box(...p(0,1.94),0.55,0.62,0.55,0xffcb71);
      for(let j=0;j<8;j++) {
        const petal=(i,h,r)=>p(Math.cos(i*Math.PI/4)*r,h,Math.sin(i*Math.PI/4)*r);
        mesh.tri(petal(j,1.53,0.28),petal(j+1,1.53,0.28),petal(j+0.5,2.1,0.54),0xd6914e);
        mesh.tri(petal(j,2.22,0.55),petal(j+1,2.22,0.55),p(0,2.55),0x4c5c54);
      }
      halo(lamps,p(0,1.97,-0.3),0xff8a36,60);
      if (!lotus) {
        mesh.box(...p(0,3.8,0.47),0.16,7.6,0.16,0x672b1c);
        mesh.box(...p(0,7.4,-0.5),0.25,0.23,2.25,0x99512c);
        for(let i=0;i<3;i++) lantern((x,h,z)=>p(x,6.8-1.08*i+h*1.35,-1.1+z*1.6));
      }
    }
    return;
  }
  for(let s=start;s<end;s+=6) {
    const t=Math.min(end,s+6);
    const rim=(u,h)=>edge(u,wall,channel?0.68*h:h);
    mesh.quad(rim(s,0.89),rim(t,0.89),rim(t,1.08),rim(s,1.08),lotus?0xdcab71:0x9cadbd);
    mesh.box(...rim(s,0.82),0.11,0.72,0.11,0x697a89);
    mesh.box(...rim(s,1.03),0.19,0.12,0.16,0xffdb94);
    const fort=road.a.id===186 && side===1 && s>46 && s<177;
    if (fort) {
      mesh.quad(edge(s,wall,0),edge(t,wall,0),edge(t,wall+13,-1),edge(s,wall+13,-1),0x6a6858);
    } else if (cut) {
      const stone=(u,h)=>[...edge(u,wall+0.5+h*0.43,h),4250+u,h*1.6];
      const h=u=>3+1.6*Math.cos(u*0.055+road.a.id)+0.4*Math.sin(u*0.19);
      const bank=(u,y)=>edge(u,wall+7,y);
      mesh.quad(stone(s,0),stone(t,0),stone(t,h(t)),stone(s,h(s)),0x6a6858);
      mesh.quad(stone(s,h(s)).slice(0,3),stone(t,h(t)).slice(0,3),bank(t,h(t)),bank(s,h(s)),0x31422c);
      mesh.quad(bank(s,h(s)),bank(t,h(t)),bank(t,-10),bank(s,-10),0x21342b);
      const wooded=road.district==="Pak Kung Au" || road.name==="Keung Shan Road";
      if (rand()<(wooded?0.68:0.43)) {
        const trunk=edge(s,wall+4,h(s));
        if (s>start+3 && t<end-3) wallRoots(mesh,stone,s,h(s),trunk);
        banyan(mesh,...trunk,3+rand()*(wooded?8:4),rand,4);
      }
    } else if (reservoir) {
      if (road.a.id===202 && side===1 && s>50 && s<135) continue;
      mesh.quad(edge(s,wall+0.2,0),edge(t,wall+0.2,0),edge(t,wall+0.2,0.8),edge(s,wall+0.2,0.8),0x8c8772);
      if (side===1 && (s-start)%48===0) {
        const post=edge(s,wall+2,-8);
        mesh.box(...post,2.4,18,2.4,0x485352);
      }
      if ((s-start)%(side===1?24:48)===0) {
        mesh.box(...edge(s,wall+0.4,1.1),0.25,2.2,0.25,0x87887c);
        halo(lamps,edge(s,wall+0.3,2.2),0x76dee8,60);
      }
    } else if (village) {
      if ((side>0 || Math.abs(s-road.length/2)>38) && (s-start)%30===0) palm(mesh,lamps,...edge(s,wall+3,-0.5),5+rand()*2);
    } else if (mountain && !lotus && road.name!=="Ngong Ping Road" && road.a.id!==186 && rand()<0.07) banyan(mesh,...edge(s,wall+4,-1),4,rand,3);
  }
  if (road.a.id===193 && side<0) {
    const post=(u,h,d=0)=>edge(96+u,wall+2+d,h);
    for(let i=-5;i<5;i++) {
      const rock=(j,h)=>post(j*4,h,4+Math.sin(j)+0.3*h);
      const top=j=>rock(j,4+2*Math.cos(j*0.68));
      mesh.quad(rock(i,-5),rock(i+1,-5),top(i+1),top(i),i%2?0x5e5952:0x716352);
    }
    mesh.box(...post(0,2),0.38,4,0.38,0x765741);
    for(const dir of [-1,1]) {
      const h=3+dir*0.36;
      mesh.quad(post(0,h),post(3*dir,h),post(3*dir,h+0.58),post(0,h+0.58),0xd2a369);
      mesh.tri(post(3*dir,h),post(3.6*dir,h+0.29),post(3*dir,h+0.58),0xffecb6);
    }
    halo(lamps,post(0,4),0xffc06d,60);
  }
  if (village && side<0 && road.length>180) {
    const mid=(start+end)/2;
    const pair=road.a.z>-3700?["bikes","beach"]:road.a.z>-3900?["hire","seafood"]:["diner","coffee"];
    for(const dir of [-1,1]) {
      const p=(u,y,v=0)=>edge(mid+dir*9+u,wall+5+v,y);
      if (road.a.id!==200 && dir===(road.a.id===199?1:-1)) {
        mesh.quad(p(-8,0,-3),p(8,0,-3),p(8,0,9),p(-8,0,9),0xad8154);
        for(let i=-8;i<=8;i+=4) {
          mesh.box(...p(i,0.58,9),0.15,1.3,0.15,0x785435);
          if (i===8) continue;
          mesh.box(...p(i+2,0.5),0.26,1,0.26,0x593927);
          mesh.box(...p(i+2,1),2,0.14,1.1,0xc38946);
        }
        mesh.quad(p(-8,1.1,9),p(8,1.1,9),p(8,1.22,9),p(-8,1.22,9),0xf8cf8e);
        for(const u of [-7,7]) mesh.box(...p(u,2,-1),0.12,4,0.12,0x395457);
        for(let i=-7;i<7;i++) {
          const bulb=u=>p(u,3+u*u/49,-1);
          mesh.quad(bulb(i),bulb(i+1),p(i+1,3.04+(i+1)**2/49,-1),p(i,3.04+i*i/49,-1),0x6a4830);
          mesh.box(...bulb(i),0.15,0.2,0.15,0xffe6a3);
        }
        continue;
      }
      const h=dir===1?6.6:9.6;
      for(const side of [-1,1]) {
        const x=side*7;
        mesh.quad(p(x,-4,-2),p(x,-4,11),p(x,4,11),p(x,4,-2),0x6a5944);
        windows(mesh,p(x,4,-2),p(x,4,11),h-4,4,dir===1?1:2,0x847968);
        windows(mesh,p(x*1.01,0,-1),p(x*1.01,0,8),3,4,1,0xd19c69,350);
        for(const y of [3.8,h]) mesh.quad(p(x,-0.2+y,-2),p(x,-0.2+y,11),p(x*1.1,y,11),p(x*1.1,y,-2),0xa08c75);
      }
      mesh.quad(p(-7,h,-2),p(7,h,-2),p(7,h,11),p(-7,h,11),0x534b43);
      mesh.quad(p(-7,-4,-2),p(7,-4,-2),p(7,4,-2),p(-7,4,-2),0x947d61);
      windows(mesh,p(-7,0,-2.1),p(7,0,-2.1),3,6,1,0xffd597,350);
      windows(mesh,p(-7,4,-2),p(7,4,-2),h-4,5,dir===1?1:2,0x948b75);
      mesh.quad(p(-7,3.7,-2),p(7,3.7,-2),p(7,3,-4),p(-7,3,-4),0x21584f);
      const trade=pair[dir<0?0:1];
      signPanel(mesh,trade,(u,v)=>p(10*(u-0.5),3+v*2,-4.1));
      mesh.quad(p(-7,0,-2),p(7,0,-2),p(7,0,-4.6),p(-7,0,-4.6),0x89755c);
      if (trade==="hire") {
        for(let i=0;i<6;i++) {
          const board=t=>p(i*0.89-3+0.38*Math.cos(t)+0.25*Math.sin(t),1.46+1.43*Math.sin(t),-3.54);
          for(let j=0;j<12;j++) mesh.tri(board(j*Math.PI/6),board((j+1)*Math.PI/6),p(i*0.89-3,1.46,-3.54),[0xe26e2e,0x219595,0xffdb74][i%3]);
        }
      } else if (trade!=="bikes") for(const x of [-5,-2,2,5]) {
        mesh.box(...p(x,0.44,-3.32),0.17,0.88,0.17,0x453531);
        mesh.box(...p(x,0.9,-3.32),1.36,0.09,1.36,0xd3a373);
      }
      halo(lamps,p(0,2.8,-4),0xffae5c,60);
    }
  }
  for(let s=start+7;s<end;s+=lotus?14:mountain?42:32) {
    if (mountain && !lotus && !village && !fishing && side===1 && (s-start-7)%84===0) continue;
    const h=lotus?3.4:mountain?5:8;
    mesh.box(...edge(s,wall,h/2),0.16,h,0.16,0x41494b);
    const p=edge(s,wall,h);
    if (lotus) {
      mesh.box(...p,0.89,0.23,0.89,0x744229);
      lantern((x,y,z)=>edge(s+2*x,wall+2*z,h-0.72+2*y));
    } else mesh.box(...p,0.46,0.19,0.46,0xffe6bc);
    halo(lamps,p,lotus?0xff8736:0xffcb98,60);
  }
  if (market && !channel) for(let s=start+(road.a.id===282?49:4);s<end;s+=12) {
    const post=(d,h)=>edge(s,side*d,h);
    mesh.box(...edge(s,wall,3.8),0.18,7.6,0.18,0x623626);
    if (side<0) continue;
    const cable=(d,v)=>post(d,6.6+0.008*d*d+v);
    for(let i=-5;i<5;i++) {
      const u=i*wall/5, v=(i+1)*wall/5;
      mesh.quad(cable(u,0),cable(v,0),cable(v,0.06),cable(u,0.06),0x554331);
      lantern((x,h,z)=>edge(s+z,(u+v)/2+x,6.22+0.002*(u+v)**2+h));
    }
  }
  if (road.a.id===186 && side===-1 && road.name==="Tung Chung Road") {
    for(let i=0;i<5;i++) {
      const chevron=(u,h)=>edge(start+12+10*i+u,wall+0.12,h);
      mesh.box(...chevron(0,1.25),0.14,2.5,0.14,0x646263);
      for(const d of [-1,1]) mesh.quad(chevron(-1,2.3+d*0.68),chevron(0,2.3),chevron(1,2.3),chevron(0,2.3+d*0.68),0xffbd53);
    }
  }
  const pass=road.district==="Pak Kung Au" && road.a.id===191;
  if (side===1 && mountain && !fishing && !lotus && road.length>170 && (pass || road.a.roads.some(r=>r.name!==road.name))) {
    const stop=(u,h,d=0)=>edge(start+16+u,wall+0.6+d,h);
    if (pass) {
      mesh.box(...stop(9,1.7,-0.5),0.24,3.4,0.24,0x8c6238);
      for(const h of [2.4,3]) mesh.quad(stop(8,h,-0.65),stop(10,h,-0.65),stop(10,h+0.46,-0.65),stop(8,h+0.46,-0.65),0xd6ac6c);
    }
    for(const u of [-4,0,4]) mesh.box(...stop(u,2),0.17,4,0.17,0x8e3724);
    mesh.quad(stop(-5,3.8,-1.7),stop(5,3.8,-1.7),stop(5,3.5,2),stop(-5,3.5,2),0x997a57);
    signPanel(mesh,"23 Ngong Ping",(u,v)=>stop(-4+8*u,1+2.6*v));
    halo(lamps,stop(0,3.65,-0.5),0xffd386,60);
  }
  if (side===1 && road.name==="Tat Tung Road") {
    const bay=(u,h,d=0)=>edge(start+47+u,wall+2+d,h);
    for(const x of [-13,-5,5,13]) mesh.box(...bay(x,2),0.22,4,0.22,0x7f888f);
    mesh.quad(bay(-14,4,-2),bay(14,4,-2),bay(14,4,4),bay(-14,4,4),0x61929b);
    signPanel(mesh,"outlet",(u,v)=>bay(6-u*12,3.1+v*2.7,-2));
    for(const x of [-9,9]) {
      mesh.box(...bay(x,0.54),5,0.24,0.74,0x764d2a);
      for(const d of [-2,2]) mesh.box(...bay(x+d,0.21),0.14,0.42,0.48,0x747679);
      halo(lamps,bay(x,3.85),0x9fe5ed,60);
    }
    const s=end-4;
    for(const dir of [-1,1]) mesh.box(...edge(s,dir*wall,4.2),0.38,8.4,0.38,0x714931);
    mesh.quad(edge(s,-wall,7.2),edge(s,wall,7.2),edge(s,wall,7.65),edge(s,-wall,7.65),0xa47341);
    signPanel(mesh,"trail",(u,v)=>edge(s-0.31,7-14*u,5+5*v));
  }
  if (side===1 && !lotus && !fishing && road.a.roads.some(r=>r.district!==road.district)) {
    const sign=road.name==="Route 8"?"Tung Chung":road.district;
    if (sign in districts) {
      const s=start+24;
      mesh.box(...edge(s,wall-0.1,4.2),0.24,8.4,0.24,0x738a91);
      signPanel(mesh,sign,(u,v)=>edge(s,wall-7+u*7,5+v*3.4));
    }
  }
  if (road.a.id===209 && side<0) {
    const sign=(u,v)=>edge(end-34,wall-8+8*u,5+3.8*v);
    mesh.box(...edge(end-34,wall,4.4),0.22,8.8,0.22,0x80999a);
    signPanel(mesh,"Shek Pik Reservoir",sign);
    halo(lamps,sign(1,1),0x92e4e6,60);
  }
  if (fishing && side===1 && (road.a.id===207 || road.b.id===209)) {
    const dir=road.a.id===207?1:-1,s=dir===1?start+8:end-8;
    mesh.box(...edge(s,dir*wall,4),0.3,8,0.3,0x99978c);
    signPanel(mesh,"Tai O",(u,v)=>edge(s,dir*(wall+8*u-8),4.8+3.8*v));
  }
}

function reeds(mesh,[x,y,z],rand) {
  for(let i=0;i<14;i++) {
    const u=x+rand()*2-1, v=z+rand()*2-1;
    const h=y+0.47+rand()*1.18, w=0.07+rand()*0.09;
    const lean=0.33+0.29*Math.sin(x*0.2+z*0.3);
    mesh.tri([u-w,y,v-w],[u+w,y,v+w],[u+lean,h,v],i%3?0x746339:0xb5995a);
    if (i%2) mesh.tri([u+lean-0.09,h-0.12,v],[u+lean+0.06,h-0.14,v+0.1],[u+lean+0.28,h+0.32,v],y>120?0xe9dfbd:0xb69b64);
  }
}

function ridgeVerge(mesh,lamps,edge,side,start,end,rand,road) {
  const rim=(s,d,h)=>edge(s,road.width+pavement+d,h);
  const bank=side===(road.uz<0?-1:1);
  const boardwalk=!bank && road.a.y>95;
  const high=clamp((road.a.y-75)/72,0,1);
  const trailLight=road.a.y>165?0xffaf52:0xffe6bc;
  const crest=s=>bank?2.1+1.6*Math.sin(s*0.1)+Math.sin(s*0.43):-2;
  for(let s=start;s<end;s+=4) {
    const t=Math.min(end,s+4);
    const outer=u=>rim(u,5,crest(u));
    mesh.quad(rim(s,0,0.2),rim(t,0,0.2),outer(t),outer(s),bank?0x544536:0x564f32,0x44452e);
    mesh.quad(outer(s),outer(t),rim(t,15,-9),rim(s,15,-9),0x323d27);
    if (bank && rand()<0.42 && (road.a.id!==242 || s<36)) {
      const h=crest(s)+0.4+rand()*1.3;
      const rock=(u,d,y)=>[...rim(s+u,d,y),2100+s+u,d+y];
      const a=rock(-1,2,h*0.68), b=rock(2,2,h), c=rock(4,4,h*0.77);
      mesh.quad(rock(-2,1,-1),rock(3,0.8,-1),b,a,0x48515b);
      mesh.quad(rock(3,0.8,-1),rock(5,5,-1),c,b,0x473d35);
      mesh.quad(a,b,c,rock(1,6,h),0x72654e);
      if (road.a.y<167) banyan(mesh,...outer(s),(4+rand()*4)*(1-0.8*high),rand,high>0.6?2:3);
    }
    if (rand()<0.86) reeds(mesh,rim(s,1.3,bank?0:-0.6),rand);
    if (bank && road.a.y>122) reeds(mesh,rim(s,3,crest(s)*0.55),rand);
    if (boardwalk) {
      const plank=(u,d)=>rim(u,d,-0.45);
      for(let u=s;u<t;u+=0.5) mesh.quad(plank(u,2),plank(u,4),plank(u+0.48,4),plank(u+0.48,2),0x98724e);
      mesh.box(...rim(s,4,-0.78),0.18,3.2,0.18,0x775935);
      mesh.quad(rim(s,4,0.65),rim(t,4,0.65),rim(t,4,0.82),rim(s,4,0.82),0xbd9258);
    }
    if (!bank || (s-start)%12===0) {
      mesh.box(...rim(s,0,0.58),0.17,1.22,0.17,0x574133);
      mesh.box(...rim(s,0,1.13),0.18,0.16,0.18,trailLight);
    }
    if (!bank) {
      mesh.quad(rim(s,0,0.85),rim(t,0,0.85),rim(t,0,0.97),rim(s,0,0.97),0x96836a);
      mesh.quad(rim(s,0,0.43),rim(t,0,0.43),rim(t,0.04,0.49),rim(s,0.04,0.49),0x644d34);
    }
    if ((s-start)%(bank?24:48)===0) {
      const p=rim(s,0,1.58);
      mesh.box(...p,0.3,0.42,0.3,0xffbd63);
      if (!bank) halo(lamps,p,0xffb963,60);
    }
  }
}

function station(mesh,lights,[x,h,z],upper) {
  const y=h-15;
  mesh.box(x,y-10,z,45,20,55,0x524e46);
  mesh.box(x,y+3,z,38,6,46,0x545e5d);
  mesh.box(x,y+7,z,41,2,47,0x233d47);
  for(const d of [-1,1]) {
    const wall=(u,v)=>[x+20*d,y+v,z+u];
    windows(mesh,wall(-21,0),wall(21,0),6,12,2,0xe3bd7a,350);
    for(let i=-21;i<=21;i+=7) {
      mesh.box(...wall(i,8),0.72,16,0.72,0xbabab0);
      halo(lights,wall(i,5.6),0xf6bd70,60);
    }
    for(let i=-24;i<24;i+=2) {
      const roof=(u,v,t)=>[x+d*u,y+15+3*Math.cos(v/16)+2*(u/22)**4+t,z+v];
      mesh.quad(roof(0,i,0),roof(22,i,0),roof(22,i+2,0),roof(0,i+2,0),i%4?0x577a81:0x43616e);
      mesh.quad(roof(22,i,0),roof(22,i+2,0),roof(22,i+2,-0.46),roof(22,i,-0.46),0xa4fff7);
    }
    mesh.box(x,y+8,z+d*23,40,0.5,1,0x9ff4f2);
    for(let i=-16;i<=16;i+=4) mesh.box(x+i,y+4,z+23*d,0.48,8,0.65,0xf2cf93);
    signPanel(mesh,upper?"village":"cable",(u,v)=>[x-12+24*u,y+8.8+6*v,z+d*23.2]);
  }
  for(const d of [-1,1]) for(let i=-12;i<=12;i+=6) {
    mesh.box(x+i,y+11.7,z+d*5,5.5,6.8,0.32,0x23475c);
    mesh.box(x+i,y+12.6,z+d*5.2,5.44,0.23,0.1,0xffd88f);
  }
  signPanel(mesh,upper?"village":"cable",(u,v)=>[x+20.51,y+5.8+6*v,z+10-20*u]);
}

function cableway(mesh,lights) {
  station(mesh,lights,ropeway[0],false);
  station(mesh,lights,ropeway.at(-1),true);
  const spans=[];
  let length=0;
  for(let i=1;i<ropeway.length;i++) {
    const [x,y,z]=ropeway[i], [u,v,w]=ropeway[i-1];
    if (i===1) {
      mesh.box(x,0,z,68,9,65,0x384848);
      mesh.box(x,19,z,30,30,33,0x273c49);
      windows(mesh,[x+15.2,21,z-15],[x+15.2,21,z+15],11,8,1,0x5ca8bb,300);
      mesh.box(x,35,z,36,2,39,0x6daeb4);
    }
    if (i<ropeway.length-1) {
      const foot=[0,3,-4,40,80,112,159][i];
      mesh.box(x,(y+foot)/2,z,3.8,y-foot,3.8,0x596568);
      for(const d of [-1,1]) {
        mesh.box(x,y,z+d*4,7,1.3,1.3,0x858f8b);
        mesh.box(x,y-0.8,z+d*3,2,1.1,7,0x5d747d);
        mesh.quad([x,y-9,z],[x,y-8,z],[x,y-1,z+d*6],[x,y-2,z+d*6],0x819396);
        halo(lights,[x,y-1,z+d*6],0xffb16d,60);
      }
      mesh.box(x,y+1,z,0.6,1.5,0.6,0xff3820);
      halo(lights,[x,y+2,z],0xff4322,60);
    }
    const size=Math.hypot(x-u,y-v,z-w), yaw=Math.atan2(x-u,z-w);
    const at=(t,d,h)=>[mix(u,x,t)+d*Math.cos(yaw),mix(v,y,t)-size*0.13*t*(1-t)+h,mix(w,z,t)-d*Math.sin(yaw)];
    for(const d of [-4,4]) for(let j=0;j<24;j++) {
      const a=j/24,b=(j+1)/24;
      mesh.quad(at(a,d,0),at(b,d,0),at(b,d,0.43),at(a,d,0.43),0xb2bdbb);
      mesh.quad(at(a,d-0.12,0),at(b,d-0.12,0),at(b,d+0.12,0),at(a,d+0.12,0),0x828c88);
    }
    spans.push({at,yaw,start:length,size});
    length+=size;
  }
  return {length,spans};
}

function gondola() {
  const mesh=new Mesh();
  mesh.box(0,-1.2,0,0.18,2.4,0.23,0xc0caca);
  mesh.box(0,-2.4,0,3.5,0.32,3.2,0xa7c6c4);
  mesh.box(0,-3.35,0,3.1,1.6,2.8,0xffde99);
  mesh.box(0,-4.47,0,3.2,0.76,3,0x097e93);
  mesh.box(0,-4.18,0,3.24,0.16,3.04,0xffedb5);
  for(const d of [-1,1]) {
    for(const x of [-1.52,0,1.52]) mesh.box(x,-3.3,1.4*d,0.16,1.83,0.16,0x142932);
    mesh.box(1.54*d,-3.3,0,0.18,1.8,0.15,0x152934);
  }
  return mesh;
}

function lantauScenery(city,lights) {
  const tiles=[],rand=randomSource(238);
  function tile(x,z,radius) {
    const mesh=new Mesh();
    tiles.push({x,z,radius,mesh});
    return mesh;
  }
  const link=tile(-1450,-2250,1560);
  for(const road of city.west.slice(0,9)) {
    const {a,ux,uz,length}=road;
    const at=(s,d,h)=>[a.x+ux*s+uz*d,altitude(road,s)+h,a.z+uz*s-ux*d];
    for(let s=0;s<length;s+=9) {
      const t=Math.min(length,s+9);
      link.quad(at(s,-15,-0.38),at(s,15,-0.38),at(t,15,-0.38),at(t,-15,-0.38),0x242d39);
      for(const d of [-15,15]) link.quad(at(s,d,-0.2),at(s,d,-5),at(t,d,-5),at(t,d,-0.2),0x344656);
    }
    const fork=road.b.roads.some(r=>r.name==="Tat Tung Road");
    const landing=road.name==="Kap Shui Mun Bridge";
    if (landing || road.name==="Ma Wan Viaduct" || road.name==="Route 8" && road.b.y===32 || fork) {
      const s=length-(landing?29:72);
      link.quad(at(s,-16,8),at(s,16,8),at(s,16,9.3),at(s,-16,9.3),0x63767b);
      for(const d of [-1,1]) {
        link.box(...at(s,d*15.8,4.7),0.56,9.4,0.56,0x93a3a7);
        const key=d===1 ? (landing || fork?"cable":"Tung Chung") :
          landing?"Tung Chung":fork?"Pak Kung Au":"airport";
        signPanel(link,key,(u,v)=>at(s-0.7,d*6.4+11*u-5.5,5.6+4.9*v));
        halo(lights,at(s,d*12,9.5),0xd6e8fe,60);
      }
    }
    const suspension=road.name==="Tsing Ma Bridge";
    if (!suspension && !landing) {
      for(let s=16;s<length;s+=56) link.box(...at(s,0,-20),7,34,7,0x343a42);
      continue;
    }
    if (suspension) for(const d of [-1,1]) {
      // Anchor blocks flank the industrial shore. The island landing has a low curved roof.
      link.box(...at(25,d*27,-10),21,42,29,0x525964);
      for(const h of [6,8]) link.box(...at(25,d*27,h),21.1,0.5,29.1,0xf5bd6f);
      const eave=(u,v)=>at(length-33+u,d*(25+v),8-0.017*u*u);
      for(let u=-18;u<18;u+=2) {
        link.quad(eave(u,-7),eave(u+2,-7),eave(u+2,7),eave(u,7),0x4d736a);
        link.quad(eave(u,-7),eave(u+2,-7),at(length-31+u,d*18,-6),at(length-33+u,d*18,-6),u%6?0x384657:0xffdd9d);
      }
    }
    const top=suspension?96:74;
    for(const f of [0.2,0.8]) {
      const s=length*f;
      for(const d of [-18,18]) {
        link.box(...at(s,d,top/2-19),5,top+38,5,0x47535d);
        link.box(...at(s,d,top),2,1,2,0xff4534);
        for(const y of [9,11,top-5]) link.box(...at(s,d,y),5.2,0.59,6.2,suspension?0xf9cb82:0x98f7eb);
        for(const dir of [-1,1]) {
          const strip=(u,h)=>at(s+dir*3.95,d+u,h);
          link.quad(strip(-0.45,12),strip(0.45,12),strip(0.45,top-6),strip(-0.45,top-6),suspension?0xb99974:0x80babb);
        }
        halo(lights,at(s,d,top+1),0xff2511,70);
      }
      for(const h of [26,top-5]) {
        link.quad(at(s,-19,h),at(s,19,h),at(s,19,h+4),at(s,-19,h+4),0x59646c);
      }
    }
    for(const d of [-17,17]) {
      const cable=u=>suspension ? 10+(top-10)*((u-0.5)/0.3)**2 : top;
      for(let i=0;i<60;i++) {
        const f=i/60, g=(i+1)/60, anchor=f<0.5?0.2:0.8;
        const u=suspension?f:anchor, h=cable(u);
        if (suspension && (u<0.2 || g>0.8)) continue;
        if (suspension) link.quad(at(f*length,d,h),at(g*length,d,cable(g)),at(g*length,d,cable(g)+1.55),at(f*length,d,h+1.55),0xffdc98);
        link.quad(at(f*length,d,0),at(u*length,d,h),at(u*length+0.65,d,h),at(f*length+0.65,d,0),suspension?0xae9877:0x8fc9d3);
        link.quad(at(f*length,d-0.21,0),at(u*length,d-0.21,h),at(u*length,d+0.21,h),at(f*length,d+0.21,0),suspension?0xdfbc80:0x9de8e3);
        if (!(i%2)) halo(lights,at(f*length,d,suspension?h:2),suspension?0xffe9b9:0x8dffef,60);
      }
      if (suspension) for(const [a,b] of [[0,0.2],[1,0.8]]) {
        link.quad(at(a*length,d,0),at(b*length,d,top),at(b*length,d,top+1),at(a*length,d,1),0xcacccd);
      }
    }
  }
  bridgeShore(link,lights);
  link.box(-1370,1,-2340,290,5,218,0x1d3430);
  link.box(-1810,0,-1390,280,6,480,0x253237);
  for(let i=0;i<9;i++) {
    const z=-2440+i*19, h=10+i%3;
    link.box(-1361,3+h/2,z,19,h,18,[0xbe815e,0x8b9b80,0xbcac8f][i%3]);
    link.box(-1361,3+h,z,21,0.53,19,0x543d33);
    windows(link,[-1371,4,z-8],[-1371,4,z+8],h-1,5,3,0xe5ac75);
    halo(lights,[-1372,5,z],0xf4ad71,60);
  }
  for(let i=0;i<8;i++) housingBlock(link,{x:-1330+45*(i%2),z:-2415+Math.floor(i/2)*45,w:25,d:25,h:42+rand()*48});
  for(let i=0;i<4;i++) {
    const z=-1540+i*91;
    link.box(-1766,20,z-9,0.72,34,0.72,0x72889a);
    link.box(-1766,37,z-9,6,2,1,0xc0e5f7);
    halo(lights,[-1766,37,z-10],0xb8e6ff,70);
    for(let j=0;j<7;j++) for(let k=0;k<4;k++) {
      const h=4+3*Math.floor(rand()*4);
      link.box(-1820+16*j,h/2+3,z+12*k,14,h,11,[0x776038,0x8e4733,0x304964,0x697361][(j+k+i)%4]);
    }
    for(const dir of [-1,1]) {
      link.quad([-1687,68,z],[-1687,69,z],[-1687+dir*56,48,z],[-1687+dir*54,48,z],0xf3b568);
      link.box(-1710,25,z+dir*7,4,50,4,0xb85223);
      halo(lights,[-1687+dir*56,48,z],0xffb069,60);
    }
    if (i%2===0) {
      link.box(-1682,43,z,8,6,7,0x48545a);
      link.box(-1677.9,44,z,0.26,2,6,0xb7e6fb);
      for(const x of [-1702,-1664]) {
        link.box(x,45,z,4,0.51,2,0xe6f4ff);
        halo(lights,[x,44,z],0xa6d7ef,70);
      }
    }
    if (i===2) {
      for(let j=0;j<12;j++) {
        const pool=k=>[-1676+22*Math.cos(k*Math.PI/6),3.3,z+16*Math.sin(k*Math.PI/6)];
        link.tri([-1676,3.3,z],pool(j),pool(j+1),0x73766d);
      }
      link.box(-1676,16,z,12,2.6,4,0xe77b23);
      for(const d of [-5,5]) link.box(-1676+d,31,z,0.13,29,0.13,0x84806b);
      halo(lights,[-1676,15,z],0xffc76e,70);
    }
    link.box(-1687,34,z,5,68,6,0xa63b21);
    link.box(-1705,48,z,132,4,5,0xf08637);
    halo(lights,[-1687,70,z],0xff4933,70);
  }

  // Limit each slope from both roads at a switchback.
  function height(x,z) {
    if (!inland(city,x,z)) return [-6,0];
    let limit=Infinity,gap=Infinity,bed=0;
    for(const road of city.west) {
      const dx=x-road.a.x,dz=z-road.a.z;
      const s=clamp(dx*road.ux+dz*road.uz,0,road.length);
      const d=Math.hypot(dx-s*road.ux,dz-s*road.uz);
      const level=altitude(road,s);
      gap=Math.min(gap,d);
      limit=Math.min(limit,level+Math.max(-5,(d-27)*0.62));
      // Support the road above the lake, including both sides of the summit loop.
      if (road.width<=7) bed=Math.max(bed,level-7-Math.max(0,d-14)*1.24);
    }
    // Blend the edges of the shore and the building pads into neighbouring slopes.
    const temple=Math.hypot(x-buddhaSite.x,z-buddhaSite.z);
    limit=Math.min(limit,4+Math.max(0,x+955)*0.44,
      7+0.5*Math.max(0,Math.abs(x+927)-30,Math.abs(z+3827)-34),
      22+0.58*Math.max(0,Math.abs(x+854)-55,Math.abs(z+3756)-44),
      2+0.55*Math.max(0,1150-x,-4110-z),
      207+Math.max(0,temple-130)*0.34,
      202+0.55*Math.max(0,Math.abs(x-270)-55,Math.abs(z+4078)-37),
      187+0.6*Math.max(0,Math.hypot(x+23,z+4212)-62));
    const peak=(u,v,r)=>Math.max(0,1-Math.hypot(x-u,z-v)/r);
    const y=8+273*peak(65,-3950,1300)+205*peak(50,-3260,620)+105*peak(-630,-4560,570)
      +12*Math.sin(x*0.03)*Math.cos(z*0.023)+5*Math.sin(0.048*z+0.07*x);
    // Keep an open view of the bay under the ropeway and of the coast below the pass.
    limit=Math.min(limit,
      Math.max(bed,8+0.192*Math.max(0,x+960)+0.48*Math.max(0,Math.abs(z+4140)-165)),
      Math.max(bed,3+0.14*Math.max(0,1100-x)+0.6*Math.max(0,Math.abs(z+3420)-178)),
      198+0.46*Math.max(0,Math.abs(x-462)-94,Math.abs(z+3951)-42));
    const basin=Math.hypot((x-910)/152,(z+4220)/339);
    // The dam bank stays low. The opposite shore climbs to the Buddha.
    const bank=mix(184,12,clamp((x-910)/110,0,1));
    limit=Math.min(limit,9+Math.max(0,basin-1)*bank);
    if (basin<1.18) gap=0;
    if (Math.abs(x-462)<108 && Math.abs(z+3951)<52) gap=0;
    if (z< -5200) {
      limit=Math.min(limit,1+0.38*Math.max(0,z+5440,-x,x-432),1+0.26*Math.max(0,z+5290,Math.abs(x-230)-90));
      if (z< -5420 && x>0 && x<450) gap=0;
    }
    return [Math.min(limit,Math.max(bed,1,y+117*peak(230,-5010,461)+125*peak(415,-4180,470)+56*peak(-320,-4250,370))),gap];
  }
  for(let x=-1440;x<1440;x+=480) for(let z=-5760;z< -2400;z+=480) {
    const mesh=tile(x+240,z+240,345);
    const grid=Array.from({length:31},(_,i)=>Array.from({length:31},(_,j)=>height(x+16*i,z+16*j)));
    const point=(u,v)=>{
      const [y,gap]=grid[(u-x)/16][(v-z)/16];
      const rock=clamp((y-102+26*Math.sin(u/39+v/76))/62,0,1);
      const light=0.71+0.17*Math.sin(u/35+v/61);
      const tint=[0.13+0.19*rock,0.22+0.064*rock,0.19+0.05*rock].map(c=>c*light);
      return [u,y,v,2600+u*0.28,v*0.28+y*0.31,gap,tint];
    };
    for(let u=x;u<x+480;u+=16) for(let v=z;v<z+480;v+=16) {
      const a=point(u,v),b=point(u+16,v),c=point(u+16,v+16),d=point(u,v+16);
      if (Math.max(a[1],b[1],c[1],d[1])<0) continue;
      const exposed=a[1]>147+12*Math.sin(v/41) && u<0;
      for(const p of [a,b,c,a,c,d]) mesh.vertex(p,p[6]);
      if (a[5]>31 && a[1]>36 && u<120 && u> -812 && (u<0 || v> -3810) && rand()<0.25) {
        // Break up the cut slopes with shrubs and plumes of silvergrass.
        for(let i=0;i<3;i++) {
          const t=rand(),f=t*0.72;
          const x=u+16*t,z=v+16*f,h=a[1]+(b[1]-a[1])*t+(c[1]-b[1])*f;
          const size=1.1+rand()*2;
          const crown=[x,h+size,z,3100+x,z];
          for(let k=0;k<6;k++) {
            const leaf=j=>[x+size*Math.cos(j*Math.PI/3),h-size*0.6,z+size*Math.sin(j*Math.PI/3),3100+x+j,z+4];
            mesh.tri(leaf(k),leaf(k+1),crown,rgb(exposed?0x756535:0x254837,0.4+rand()*0.48));
          }
        }
      }
      if (a[1]>12 && rand()<0.17 && a[5]>37 && Math.hypot(u-buddhaSite.x,v-buddhaSite.z)>152 && u> -812 && (u<180 || v< -4200 || v> -4000)) {
        if (!exposed) banyan(mesh,u,a[1]-1,v,6+rand()*8,rand,2);
        else for(let j=0;j<4;j++) reeds(mesh,[u+j,a[1],v+j],rand);
      }
    }
  }
  const town=tile(-1130,-3460,660);
  airportHall(tile(-1620,-3450,287),lights);
  tungChung(town,lights);
  for(let i=0;i<18;i++) {
    const x=-1180-(i%2)*48,z=-3670+Math.floor(i/2)*58;
    housingBlock(town,{x,z,w:33,d:34,h:71+rand()*83});
  }
  for(let i=0;i<7;i++) {
    const z=-3780+41*i;
    // Keep the first span of the ropeway clear above the low podiums.
    if (i>=4) housingBlock(town,{x:-1034-i*11,z,w:33,d:35,h:62+rand()*63});
    town.box(-1022-i*11,5,z,54,10,39,0x384651);
    windows(town,[-994-i*11,6,z-18],[-994-i*11,6,z+18],4,9,1,0x986346,350);
  }
  town.box(-1414,12,-3740,18,26,18,0x606971);
  town.box(-1414,30,-3740,33,9,34,0x29414a);
  for(const h of [26,35]) town.box(-1414,h,-3740,34,0.72,35,0xaaf2ff);
  for(let j=0;j<52;j++) {
    const z=-3870+j*16;
    town.box(-1480,0,z,120,4,17,0x132331);
    for(const x of [-1530,-1430]) {
      town.box(x,3,z,1.2,1.3,1.6,j<7?0xff5726:0xb6f8ff);
      halo(lights,[x,3,z],j<7?0xff5726:0xc9faff,j%4?60:70);
    }
  }
  const coast=tile(978,-4040,675);
  const lake=a=>[910+152*Math.cos(a),15,-4220+355*Math.sin(a),185];
  for(let i=0;i<64;i++) coast.tri([910,15,-4220,185],lake(i*Math.PI/32),lake((i+1)*Math.PI/32),0);
  for(const [x,z] of [[1031,-4262],[1092,-4407]]) {
    const span=1121-x;
    coast.box(x,14,z,11,45,11,0x646e6a);
    coast.box(x,33,z,14,1.3,14,0x93d6c7);
    coast.box(x,38,z,13,5,13,0x3c545c);
    windows(coast,[x+7,36,z-6],[x+7,36,z+6],3,6,1,0x9dc6b5,300);
    coast.box(x,41,z,16,1.3,16,0x599294);
    for(const s of [-1,1]) {
      windows(coast,[x-6,36,z+s*6.6],[x+6,36,z+s*6.6],3,6,1,0x9dc6b5,375);
      coast.box(x+span/2,24,z+s*1.9,span,0.22,0.2,0xa7ddc9);
      for(const d of [-1,1]) coast.box(x+s*5.6,26,z+d*5.6,0.8,20,0.8,0x628c83);
    }
    coast.box(x+span/2,23,z,span,1.1,4,0x817e6b);
    for(let i=6;i<span;i+=16) {
      coast.box(x+i,12,z,1.4,26,2,0x545e5d);
      halo(lights,[x+i,25,z],0x8ffee6,60);
    }
    halo(lights,[x,42,z],0xff902e,60);
  }
  for(let j=0;j<20;j++) {
    const z=-3980+j*30;
    coast.quad([1180,1.7,z],[1180,1.7,z+30],[1270,-2,z+30],[1270,-2,z],0x99774e);
    if (j%3) {
      for(let i=0;i<3;i++) {
        const u=1190+rand()*11,v=z+i*6;
        coast.box(u,2.1,v,0.09,3.8,0.09,0xb7a182);
        for(let k=0;k<6;k++) {
          const base=n=>[u+0.61*Math.cos(n*Math.PI/3),2,v+0.61*Math.sin(n*Math.PI/3)];
          coast.tri(base(k),base(k+1),[u,4.4,v],k%2?0xa64b32:0xe9bc74);
        }
      }
      const u=1330+rand()*114;
      coast.box(u,-1.7,z,5,2.4,15,0x195060);
      coast.box(u,0.1,z-2,4,2.9,6,0xdaaa75);
      coast.box(u,3,z,0.18,7.3,0.18,0x756a5a);
      halo(lights,[u,6.6,z],0xffc270,60);
      continue;
    }
    const x=1215+rand()*12;
    coast.box(x,4,z,6,1,7,0xb99d73);
    coast.box(x,6,z,5,4,6,0xffdb89);
    coast.box(x,8.2,z,7,0.6,8,0xda5028);
    for(const d of [-2,2]) coast.box(x+d,1,z,0.72,6,0.72,0x6f5842);
    halo(lights,[x-3,6,z],0xffad6b,60);
  }
  taiO(tile(228,-5500,384),lights);
  mountainStops(city,lights,tile);
  piazza(tile(144,-4150,134),lights);
  templeGardens(tile(362,-4140,233),lights);
  lotusPond(tile(462,-3951,118),lights);
  const templeHill=tile(buddhaSite.x,buddhaSite.z,207);
  ngongPing(templeHill,lights);
  return tiles;
}

// The approach passes the oil terminal, then the ship-shaped hall on Ma Wan.
function bridgeShore(mesh,lights) {
  mesh.box(-1430,0,-1410,188,12,458,0x344442);
  for(let i=0;i<7;i++) {
    const x=-1470+54*(i%2), z=-1248-i*54, h=28+i%3*6;
    const rim=(j,y)=>[x+27*Math.cos(j*Math.PI/12),y,z+27*Math.sin(j*Math.PI/12)];
    for(let j=0;j<24;j++) {
      const strip=(a,b,c)=>mesh.quad(rim(j,a),rim(j+1,a),rim(j+1,b),rim(j,b),rgb(c,0.72-0.27*Math.cos(j*Math.PI/12)));
      strip(4,h,0x788487);
      strip(h,h+1.6,0xc84923);
      mesh.tri(rim(j,h+1.6),rim(j+1,h+1.6),[x,h+5,z],0x435058);
    }
    mesh.box(x-27,h/2,z,1.4,h+4,0.28,0xeeae53);
    halo(lights,[x-27,h+2,z],0xff9a34,60);
    mesh.box(-1518,14,z,7,1.1,56,0xbe7938);
    mesh.box(-1518,9,z,1.1,12,1.1,0x57616a);
  }
  // The container yard sits below the viaduct. Leave a break between the stacks.
  for(let j=0;j<16;j++) {
    const z=-1190-24*j, x=-1654-17*(j%3);
    for(let h=0;h<1+j%4;h++) {
      mesh.box(x,3+3.1*h,z,13,3,5,[0x9b442f,0x265765,0xb98538,0x466064][(j+h)%4]);
      for(let d=-2;d<=2;d++) mesh.box(x+6.6,3+h*3.1,z+d,0.17,2.75,0.12,0x666762);
    }
    if (j%6) continue;
    for(const d of [-1,1]) mesh.box(-1653+d*23,18,z,2.1,36,3.8,0x9a3e28);
    mesh.box(-1653,36,z,58,3,4,0xc55026);
    mesh.box(x,33,z,6,4,4,0x344657);
    mesh.box(x,33,z+2.1,5,2,0.2,0xffcf82);
    halo(lights,[x,32,z+2.4],0xffb74c,60);
  }
  for(const z of [-1335,-1530]) {
    mesh.box(-1375,48,z,8,90,8,0x7d7a6e);
    for(let i=0;i<4;i++) mesh.box(-1375,72+6*i,z,8.2,3,8.2,0xa8391e);
    halo(lights,[-1375,94,z],0xff2e26,70);
  }

  const hull=(u,v,h)=>[-1404+u*5/13+v*12/13,h*1.29,-2328-u*12/13+v*5/13];
  for(let i=-12;i<12;i++) {
    const plank=(j,s,t)=>hull(j*5,s*(12+6*t)*(1-0.8*(j/12)**4),4+19*t+7*(j/12)**4);
    for(const s of [-1,1]) {
      for(let j=0;j<6;j++) {
        const a=j/6,b=(j+1)/6;
        mesh.quad(plank(i,s,a),plank(i+1,s,a),plank(i+1,s,b),plank(i,s,b),j%2?0xb16630:0x99512c);
      }
      mesh.quad(plank(i,s,1),plank(i+1,s,1),plank(i+1,s,1.05),plank(i,s,1.05),0xffcf79);
    }
    mesh.quad(plank(i,-1,1),plank(i,1,1),plank(i+1,1,1),plank(i+1,-1,1),0x6c462e);
  }
  for(const s of [-1,1]) {
    windows(mesh,hull(-39,s*11,23),hull(39,s*11,23),8,19,2,0xd18d56,375);
    windows(mesh,hull(39*s,-11,23),hull(39*s,11,23),8,6,2,0xd18d56,375);
    mesh.quad(hull(-43,s*14,31),hull(43,s*14,31),hull(43,0,36),hull(-43,0,36),0x825134);
    for(let i=-36;i<=36;i+=9) {
      mesh.box(...hull(i,s*11,27),0.66,11.4,0.66,0x503428);
      halo(lights,hull(i,s*12,29),0xffa245,60);
    }
  }
  for(let i=-1;i<=1;i++) {
    mesh.box(...hull(i*22,0,36),3.7,5.5,4.2,0xad6d43);
    mesh.box(...hull(i*22,0,38),4.6,0.7,5,0xffd692);
  }
  signPanel(mesh,"ark",(u,v)=>hull(8-16*u,-12,25+v*5));
  mesh.box(-1542,0,-2382,148,10,212,0x283c36);
  for(let i=0;i<6;i++) {
    const x=-1588+i%2*52,z=-2454+Math.floor(i/2)*61;
    housingBlock(mesh,{x,z,w:36,d:39,h:74+i%4*11});
    mesh.box(x,6,z,43,9,47,0x435150);
  }
}

// Scalloped roof bays and the glass hall face the runway.
function airportHall(mesh,lights) {
  mesh.box(-1640,0,-3450,202,7,475,0x203139);
  for(let i=0;i<11;i++) {
    const z=-3650+39*i;
    windows(mesh,[-1581,4,z],[-1581,4,z+39],24,12,3,0x31637c,300);
    mesh.box(-1581,14,z,1.7,28,1.8,0xe5e1cb);
    mesh.box(-1575,9,z,20,1,40,0xadb9b8);
    for(let j=0;j<8;j++) {
      const roof=(k,u)=>[-1570-u*144,28+7*Math.sin(k*Math.PI/8)-10*u,z+39*k/8];
      mesh.quad(roof(j,0),roof(j+1,0),roof(j+1,1),roof(j,1),0x87989d);
      const rim=k=>{const [u,h,v]=roof(k,0);return [u,h-0.8,v]};
      mesh.quad(roof(j,0),roof(j+1,0),rim(j+1),rim(j),0xbeffff);
    }
    halo(lights,[-1580,25,z],0xb8edff,60);
  }
}

function tungChung(mesh,lights) {
  for(let j=0;j<5;j++) {
    const x=-1049+4*j,z=-3110-57*j;
    const entry=j===1 || j===3;
    mesh.box(x+(entry?4:0),6,z,entry?44:52,25,57,0x2d3d44);
    const front=x-26.1;
    if (entry) {
      for(const side of [-1,1]) {
        mesh.box(front+3.8,11,z+side*22,8,15,12,0x49555d);
        windows(mesh,[front-0.3,8,z+side*16],[front-0.3,8,z+side*27],9,6,2,0x4c838b,300);
      }
      mesh.box(front+2.8,17,z,13,1.3,56.9,0x4d635e);
      mesh.box(front-3.8,16.7,z,0.22,0.45,56.9,0xffe6ab);
      windows(mesh,[front+7.7,7,z-16],[front+7.7,7,z+16],9,13,2,0xb68b53,375);
      if (j===3) {
        mesh.box(front+7,11,z,1,8,24,0x141d20);
        for(const d of [-1,1]) {
          mesh.box(front+6,10,z+d*5.2,1.4,5.5,4.2,0xce8944);
          mesh.box(front+5.23,11,z+d*5.2,0.2,2.6,3.85,0x162935);
          mesh.box(front+5.22,12.6,z+d*5.2,0.2,0.41,3,0xffb854);
        }
      }
      for(let k=-2;k<=2;k++) {
        mesh.box(front+1,11,z+k*7,0.72,12,0.72,0x70685d);
        halo(lights,[front,15,z+k*7],0xffb553,60);
      }
      housingBlock(mesh,{x:x+5,z,w:34,d:39,h:115});
      continue;
    }
    windows(mesh,[front,7,z-27],[front,7,z+27],11,16,2,0x497886,300);
    for(const h of [6,12,18]) mesh.box(front,h,z,2.4,0.38,57,0xb4e3ba);
    housingBlock(mesh,{x,z,w:34,d:39,h:85+25*(j%3)});
    for(let k=-2;k<=2;k++) {
      mesh.box(front,13,z+k*11,1.1,13,0.9,0x645e55);
      halo(lights,[front-0.6,12,z+k*11],0xffbf65,60);
    }
  }
  // The highway descends past the estates. Each walkway meets its own podium level.
  for(const [z,y,east] of [[-3155,22,-1068],[-3350,18,-1056]]) {
    const west=-1160, mid=(west+east)/2, span=east-west;
    mesh.box(mid,y,z,span,1.3,9,0x647477);
    mesh.box(mid,y+6,z,span,0.74,10,0x456272);
    for(const s of [-1,1]) {
      windows(mesh,[west,y+0.6,z+4*s],[east,y+0.6,z+4*s],5,22,1,0x679295,375);
      mesh.box(mid,y+0.5,z+4.5*s,span,0.31,0.3,0xacffff);
    }
    for(let x=west;x<east;x+=6) mesh.box(x,y+3,z,0.34,6,8.5,0x253e4a);
    mesh.box(west-17,y/2-2,z-22,38,y+5,64,0x344653);
    for(let i=0;i<4;i++) {
      const front=west+2.5, start=z-54+i*16;
      windows(mesh,[front,5,start],[front,5,start+15],y-6,6,3,0x755537,350);
      mesh.box(front,y-0.8,start+8,1.1,0.65,16,0x98b8b2);
    }
    for(const dir of [-1,1]) {
      const x=dir<0?west:east;
      mesh.box(x,y/2,z,12,y+14,13,0x324855);
      mesh.box(x,y+7,z,13,0.65,14,0xa5c7bf);
      for(const s of [-1,1]) {
        windows(mesh,[x-4,5,z+s*6.85],[x+4,5,z+s*6.85],y+1,4,5,0x8c7150,300);
        mesh.box(x,y,z+s*7,12,0.32,0.38,0xffd48c);
        halo(lights,[x,y,z+s*7],0xffb663,60);
      }
      const pier=dir<0?west+32:east-12;
      mesh.box(pier,y/2-3,z,2.4,y+6,5.5,0x657173);
      mesh.box(pier,y-1.45,z,4.2,1.7,8.5,0x87908a);
    }
  }
  // The covered walk ends at the lower station.
  for(let j=0;j<9;j++) {
    const z=-3783-j*7;
    mesh.box(-949,4,z,6,10,7,0x4c4940);
    mesh.box(-949,11,z,0.29,5.6,0.29,0x69716a);
    mesh.box(-949,13.8,z,6.4,0.44,7,0x286069);
    mesh.box(-952,13.5,z,0.27,0.16,6.7,0xffdf98);
    halo(lights,[-952,13.4,z],0xffbd63,60);
  }
  // The north gate and the six guns of Tung Chung Fort.
  mesh.box(-854,11,-3756,82,27,64,0x554f43);
  const granite=(u,h)=>[-854+u,h,-3723.8,4350+u,h-19];
  mesh.quad(granite(-41,15),granite(41,15),granite(41,25),granite(-41,25),0xbcae9c);
  for(let i=-4;i<=4;i++) {
    const x=-854+i*9;
    mesh.box(x,26,-3725,9,4,3.8,0x80776a);
    if (Math.abs(i)>1) {
      mesh.box(x,29,-3724,3.1,2.2,4.4,0x483222);
      mesh.box(x,30,-3722,1.2,1.1,6.6,0x1c2425);
    }
    halo(lights,[x,25,-3722],0xf3a04e,60);
  }
  mesh.box(-854,28,-3725,19,12,6,0x9c8c75);
  mesh.box(-854,25,-3721.9,7,8,0.2,0x34251e);
  for(const s of [-1,1]) {
    const eave=(u,v)=>[-854+u,34+v*4+(u/12)**4,-3725+s*6*(1-v)];
    for(let i=-12;i<12;i++) mesh.quad(eave(i,0),eave(i+1,0),eave(i+1,1),eave(i,1),i%2?0x395757:0x4e6d65);
  }
  signPanel(mesh,"fort",(u,v)=>[-859+10*u,29+4*v,-3721.6]);
}

// Work in a level frame so the eaves stay horizontal on the mountain bends.
function hillsideStop(mesh,lights,road,side,s,type) {
  const {a,ux,uz}=road;
  const p=(u,h,v=0)=>[a.x+ux*(s+u)+uz*side*(16+v),altitude(road,s)+h,a.z+uz*(s+u)-ux*side*(16+v)];
  const shelter=type==="shelter", beach=road.district==="Cheung Sha" || road.a.id===196;
  for(const d of [-1,1]) {
    mesh.quad(p(-9,-25,6+9*d),p(9,-25,6+9*d),p(9,0,6+9*d),p(-9,0,6+9*d),0x554f43);
    mesh.quad(p(d*9,-25,-3),p(d*9,-25,15),p(d*9,0,15),p(d*9,0,-3),0x635d4b);
    for(const v of [0,11]) mesh.box(...p(6*d,3,v),0.56,6,0.56,shelter?0x894026:0xa99b80);
    mesh.box(...p(d*5.2,4.2),0.56,1.3,0.56,0xff8e43);
    halo(lights,p(d*5.2,4.2,-0.5),0xff8b37,60);
  }
  mesh.quad(p(-9,0,-3),p(9,0,-3),p(9,0,15),p(-9,0,15),0x847564);
  if (shelter) {
    for(const d of [-1,1]) {
      mesh.box(...p(0,0.67,6+d*3),8,0.42,0.8,0x94684a);
      for(const u of [-2,2]) mesh.box(...p(u,0.35,6+d*3),0.38,0.7,0.38,0x653d28);
    }
  } else {
    windows(mesh,p(-6,0,1),p(6,0,1),5,6,1,0xf6c574,375);
    windows(mesh,p(-6,0,11),p(6,0,11),5,6,1,0x774131,350);
    signPanel(mesh,type,(u,v)=>p(9*u-4.5,3.8+v*2.7,-1.7));
    for(const d of [-1,1]) windows(mesh,p(6*d,0,1),p(6*d,0,11),5,5,1,0xbd9a63,350);
  }
  if (beach) {
    const c=type==="coffee" || type==="hire"?0xb95e31:0x2a867f;
    mesh.quad(p(-7,5.3,-1),p(7,5.3,-1),p(7,5.3,12),p(-7,5.3,12),0xcac1a3);
    for(let i=-6;i<6;i++) mesh.quad(p(i,4,0),p(i+1,4,0),p(i+1,3.57,-1.6),p(i,3.57,-1.6),i%2?c:0xe9d8b7);
    for(const d of [-1,1]) {
      mesh.box(...p(d*6,7,0),0.16,4,0.16,0xdddfd1);
      mesh.quad(p(d*6,9),p(d*6+1.6,8.6),p(d*6+1.6,6),p(d*6,5.5),c);
    }
    return;
  }
  for(const d of [-1,1]) {
    const roof=(u,t)=>p(u,5.6+3*t*t+(u/8)**6,5.5+d*7*(1-t));
    for(let i=-8;i<8;i++) for(const t of [0,0.5])
      mesh.quad(roof(i,t),roof(i+1,t),roof(i+1,t+0.5),roof(i,t+0.5),i%2?0x3e6051:0x304539);
  }
}

function mountainStops(city,lights,tile) {
  // Keep the beach road busy and the two high passes quiet.
  const stops=[
    [189,-1,83,"tea"],[189,-1,103,"grocery"],[191,-1,81,"shelter"],
    [195,-1,65,"noodles"],[196,-1,96,"bikes"],[197,-1,78,"hire"],[198,-1,77,"beach"],
    [199,-1,56,"seafood"],[199,-1,144,"coffee"],[201,-1,72,"grocery"],
    [206,1,66,"shelter"],[208,1,92,"tea"],[210,1,107,"shelter"],[211,-1,74,"vegetarian"],
    [231,1,80,"shelter"],[235,-1,84,"shelter"],[238,1,71,"shelter"],[241,-1,71,"shelter"]
  ];
  const pass=tile(120,-3560,860),coast=tile(883,-3990,781),trail=tile(-302,-4200,766);
  for(const [id,side,s,type] of stops) {
    const road=city.west.find(r=>r.a.id===id);
    hillsideStop(id>=210?trail:id>=195?coast:pass,lights,road,side,s,type);
  }
}

// The market crosses a tidal channel between two rows of houses on piles.
function taiO(mesh,lights) {
  const rand=randomSource(730);
  for(const side of [-1,1]) for(let i=0;i<30;i++) {
    const x=38+13*i;
    const channel=x>150 && x<300;
    if (x>118 && x<330 && side>0 || !channel && i%9===4 || x>373 && side>0) continue;
    const z=-5520+side*(channel?66+rand()*5:23+rand()*3);
    const y=channel?2.3:4.7+rand()+Math.max(0,127-x)*0.041;
    const p=(u,h,d=0)=>[x+u,y+h,z+side*d];
    const roof=[0x476267,0x366978,0x864531,0x627273,0x315554][i%5];
    const high=rand()>0.45?9:5.7;
    const shop=channel || i%4===0 ? null : ["salted","paste","seafood","trade","diner","noodles","tea"][side>0?i%7:6-i%7];
    for(const u of [-5,0,5]) for(const d of [-10,5]) {
      mesh.box(...p(u,-4,d),0.44,9,0.44,0x453731);
      if (u===5) continue;
      for(const f of [-1,1]) mesh.quad(p(u,-3+f*3,d),p(u+5,-3-f*3,d),p(u+5,-2.6-f*3,d),p(u,-2.6+f*3,d),0x6a4832);
    }
    if (channel) {
      mesh.box(...p(0,-0.34,-10.9),4,0.17,0.26,0xffd996);
      halo(lights,p(0,-0.6,-11),0xffae5c,60);
      for(let j=0;j<7;j++) {
        const d=-12-j*1.35,w=1.6+0.9*Math.sin(i+3*j);
        const ripple=(u,v)=>p(u,-2-y,v);
        mesh.quad(ripple(-w,d),ripple(w,d),ripple(w,d-0.24),ripple(-w,d-0.24),rgb(0xffac56,0.68-j*0.08));
      }
    }
    mesh.box(...p(0,0,-2.4),12,0.42,17.4,0x76513a);
    mesh.box(...p(0,high/2),11.5,high,11.8,i%3?0x77766b:0x385566);
    for(const d of [-1,1]) {
      const wall=(v,h)=>p(5.8*d,h,v);
      windows(mesh,wall(-5.6,1),wall(5.6,1),high-1.6,4,high>6?2:1,0x84633c,200);
      for(let j=-6;j<=6;j+=2) mesh.box(...wall(j,high/2),0.18,high,0.17,0x534739);
      mesh.tri(p(0,high+2,6*d),p(6,high,6*d),p(-6,high,6*d),0x736855);
      for(let j=-7;j<7;j++) mesh.quad(p(0,high+2,j),p(d*6.4,high,j),p(d*6.4,high,j+1),p(0,high+2,j+1),rgb(roof,j%2?1:0.82));
      mesh.box(...p(d*5.2,2.1,-10),0.16,4.2,0.16,0x735138);
    }
    windows(mesh,p(-5.6,0.4,-5.96),p(5.6,0.4,-5.96),high-0.8,5,high>6?2:1,0xb2885c,i%3===0?350:200);
    mesh.quad(p(-6,4.8,-6),p(6,4.8,-6),p(6,4,-10.5),p(-6,4,-10.5),roof);
    if (shop) {
      signPanel(mesh,shop,(u,v)=>p(side*(9*u-4.5),3.7+v*2.7,-10.6));
      for(let j=-4;j<=4;j+=2) {
        mesh.box(...p(j,0.6,-8.7),1.85,1.1,1.4,0x9b622f);
        mesh.box(...p(j,1.19,-8.7),1.7,0.16,1.28,j%4?0xbb7950:0xc2aa7e);
      }
    } else {
      for(const u of [-4,0,4]) mesh.box(...p(u,0.76,-10.9),0.14,1.5,0.14,0x49352c);
      mesh.box(...p(0,1.47,-10.9),11.8,0.14,0.14,0x926348);
    }
    halo(lights,p(0,3.8,-10.6),i%4?0xffab5a:0x92e4e6,60);
  }
  for(const [x,z] of [[214,-5490],[244,-5555]]) {
    for(const side of [-1,1]) {
      const rail=(j,h)=>[x+j,-1.95+h+0.025*j*j,z+side*(1.55-j*j*0.045+h*0.3)];
      for(let j=-6;j<6;j+=2) mesh.quad(rail(j,0),rail(j+2,0),rail(j+2,1),rail(j,1),0x246e6c);
    }
    mesh.box(x,-0.79,z,8,0.16,3,0x996543);
    mesh.box(x-2,0.3,z,4.6,1.94,2.8,0x745131);
    mesh.box(x-2,1.31,z,5,0.2,3.36,0x27463e);
    halo(lights,[x+0.4,0.8,z],0xffb367,60);
  }
  for(let i=0;i<6;i++) {
    const x=126+i*16;
    mesh.box(x,1.75,-5482,15.9,0.6,4,0x76513a);
    for(const z of [-5484,-5480]) {
      mesh.box(x,0,z,0.36,8,0.36,0x735138);
      mesh.box(x+8,3.4,z,15.9,0.14,0.12,0xae8657);
    }
    if (!(i%2)) halo(lights,[x,4,-5484],0xffca7d,60);
  }
  for(const [x,w] of [[85,145],[374,140]]) {
    mesh.box(x,0,-5520,w,9,38,0x484035);
  }
  for(const z of [-5530,-5510]) {
    mesh.box(234,3.7,z,153,2.1,1.5,0x5f615d);
    for(let i=0;i<5;i++) {
      const x=166+i*34;
      mesh.box(x,0,z,2.8,10,2.8,0x465059);
      mesh.box(x,9,z,0.36,9,0.36,0x8c3931);
      mesh.box(x,13.4,z,0.63,0.7,0.63,0xffdb94);
      halo(lights,[x,13.4,z],0xff9f47,60);
    }
  }
  for(let i=0;i<9;i++) {
    const x=170+i*14;
    const h=7+i%3*2;
    mesh.box(x,h/2,-5318,13,h,15,0x666253);
    windows(mesh,[x-6,1,-5325.6],[x+6,1,-5325.6],h-2,4,2,0xd99863);
    mesh.box(x,h,-5318,13.4,0.44,16,i%2?0x604435:0x355f62);
    halo(lights,[x,h-1,-5326],0xffb169,60);
  }
  for(let i=0;i<7;i++) {
    const x=186+i*15,z=i%2?-5557:-5480+rand()*60;
    const bow=(j,r,y)=>[x+r*Math.cos(j*Math.PI/8),y,z+3.1*r*Math.sin(j*Math.PI/8)];
    for(let j=0;j<16;j++) {
      mesh.quad(bow(j,1,-2.6),bow(j+1,1,-2.6),bow(j+1,1.56,-0.79),bow(j,1.56,-0.79),i%2?0xa0391f:0x225779);
      mesh.tri(bow(j,1.56,-0.79),bow(j+1,1.56,-0.79),[x,-1.7,z],0x725031);
    }
    for(const s of [-1,1]) mesh.box(x+s,0.26,z,0.14,2.4,0.15,0x524332);
    mesh.box(x,1.4,z,3.3,0.25,4.8,i%3?0x3e7973:0x8f4b39);
    halo(lights,[x,1.55,z],0xffb565,60);
  }
}
