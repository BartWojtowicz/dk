"use strict";

const theme = {sky:0x060b17, fog:0x263947, neon:0x79c4b8, sign:0xffac63, wet:0.84};

function windows(mesh,a,b,height,columns,rows,color,material=200) {
  // The lobby material has room for 20 columns before the LED shader starts.
  const point=(i,y)=>[mix(a[0],b[0],i/columns),a[1]+y*height,mix(a[2],b[2],i/columns)];
  for(let i=0;i<columns;i+=16) {
    const j=Math.min(columns,i+16);
    const corner=(x,y)=>[...point(x,y),material+x-i,y*rows];
    const tint=i && material<345 ? (typeof color==="number"?rgb(color):color).map(c=>c*(i%32?0.86:1.04)) : color;
    mesh.quad(corner(i,0),corner(j,0),corner(j,1),corner(i,1),tint);
  }
}

function paperLantern(mesh,lamps,at) {
  const rim=(i,h,r)=>at(Math.cos(i*Math.PI/3)*r,h,Math.sin(i*Math.PI/3)*r);
  for(const d of [-1,1]) {
    for(let i=0;i<6;i++) {
      const silk=rgb(d>0?0xff3613:0xe52109,i%2?0.76:1);
      mesh.quad(rim(i,0,0.27),rim(i+1,0,0.27),rim(i+1,d*0.28,0.13),rim(i,d*0.28,0.13),silk);
      mesh.quad(rim(i,d*0.28,0.13),rim(i+1,d*0.28,0.13),rim(i+1,d*0.36,0.13),rim(i,d*0.36,0.13),0xffbd45);
    }
    const cap=i=>rim(i,d*0.36,0.13);
    for(const i of [0,3]) mesh.quad(cap(i),cap(i+1),cap(i+2),cap(i+3),0xb77724);
  }
  for(const i of [0,1.5])
    mesh.quad(rim(i,-0.36,0.025),rim(i+3,-0.36,0.025),rim(i+3,-0.61,0.066),rim(i,-0.61,0.066),0xf33a0f);
  halo(lamps,at(0,0,-0.24),0xff6327);
}

function festivalKnot(mesh,at) {
  // Overlapping diamond loops with a gold centre and twin tassels.
  function loop(x,y,r,width,color,d) {
    const corner=(i,size)=>at(x+[0,1,0,-1][i%4]*size,y+[1,0,-1,0][i%4]*size,d);
    for(let i=0;i<4;i++) mesh.quad(corner(i,r),corner(i+1,r),corner(i+1,r-width),corner(i,r-width),color);
  }
  loop(0,0,1,0.12,0xffbd51,0);
  for(const side of [-1,1]) {
    loop(side*0.33,0,0.48,0.17,0xfa3121,0.02);
    loop(0,side*0.33,0.48,0.17,0xd91319,0.04);
    const x=side*0.16;
    mesh.quad(at(x-0.045,-0.77,0),at(x+0.045,-0.77,0),at(x+0.1,-1.47,0),at(x-0.1,-1.47,0),0xff3924);
  }
  loop(0,0,0.29,0.17,0xffdf75,0.06);
}

function busShelter(mesh,lamps,at,board) {
  const {paint}=busLines[board];
  const band=(y,h,d,color)=>mesh.quad(at(-4,y,d),at(4,y,d),at(4,y+h,d),at(-4,y+h,d),color);
  mesh.quad(at(-4,3.05,0.2),at(4,3.05,0.2),at(4,3.05,2.4),at(-4,3.05,2.4),0x52636c);
  band(3,0.4,0.2,paint);
  band(2.94,0.08,0.21,0xffedb5);
  band(0.35,0.64,2.2,0x293d49);
  for(const x of [-3.9,0,3.9]) {
    mesh.box(...at(x,1.58,2.2),0.14,3,0.14,0xbec5ba);
    halo(lamps,at(x,2.91,0.3),0xffcf81);
  }
  for(const x of [-2.7,-1.5,-0.3,0.9]) {
    mesh.quad(at(x,0.62,1.54),at(x+1,0.62,1.54),at(x+1,0.62,2.2),at(x,0.62,2.2),0xbec5ba);
    mesh.quad(at(x,0.62,1.54),at(x+1,0.62,1.54),at(x+1,0.5,1.54),at(x,0.5,1.54),paint);
  }
  signPanel(mesh,board,(u,v)=>at(2.5-u*5,1.5+1.25*v,2.1));
  signPanel(mesh,busLines[board].poster,(u,v)=>at(3.92,0.35+2.55*v,0.5+1.65*u),true);
  mesh.box(...at(3.83,1.78,0.73),0.12,3.25,0.12,0xcf3122);
  const flag=(x,y,d)=>at(3.83+d,4.14+y,0.73+x);
  const rim=(i,r)=>flag(r*Math.cos(i*Math.PI/8),r*Math.sin(i*Math.PI/8),0);
  for(let i=0;i<16;i++) {
    mesh.quad(rim(i,0.76),rim(i+1,0.76),rim(i+1,0.59),rim(i,0.59),0xe52117);
    mesh.tri(rim(i,0.59),rim(i+1,0.59),flag(0,0,0),0xffefd7);
  }
  for(const side of [-1,1]) for(const i of [0,1])
    digit(mesh,Number(board[i]),(x,y)=>flag(side*((i-0.5)*0.43+x*0.16),y*0.15,side*0.02),0x201c26);
}

function streetFurniture(mesh,lamps,rand,point,wall,road) {
  const {name:street,district:city}=road;
  const arcade = street==="Taikoo Place";
  const business = city==="Central" && street!=="Li Yuen West" || city==="West Kowloon" || arcade;
  const electronics = street==="Apliu Street";
  const quarry = city==="Quarry Bay";
  const night = street==="Temple Street";
  const market = night || electronics || city==="Central" && street==="Li Yuen West" || ["Pak Tai Street","Pei Ho Street","Shanghai Street","Java Road","North Point Road","Sai Yeung Choi Street","Tung Choi Street"].includes(street);
  const western = city==="Sheung Wan" || city==="Sai Ying Pun";
  const tenement = western || city==="Wan Chai" || street==="Model Lane" || city==="Yau Ma Tei" || city==="Sham Shui Po";
  const mall = city==="Causeway Bay" || city==="Tsim Sha Tsui" && street!=="Nathan Road" && street!=="Hankow Road";
  // Keep the shop mix independent of the random choices for windows and lamps.
  const pick=randomSource(road.a.id*313+road.b.id);
  let previousSide, trades, recent;
  function businessName(side) {
    if (previousSide!==side) {
      previousSide=side;
      trades=streetTrades(road,side).split(" ");
      recent=0;
    }
    // Move each pick to the back so the next few doors have different tenants.
    const index=Math.floor(pick()*(trades.length-recent));
    const [name]=trades.splice(index,1);
    trades.push(name);
    recent=Math.min(recent+1,4,trades.length-1);
    return name;
  }
  const awningTint=city==="Sheung Wan"?0x70342b:city==="Sai Ying Pun"?0x23675e:
    city==="Sham Shui Po"?0x335476:city==="Yau Ma Tei" && !night?0x697234:0;
  const estate = city==="North Point" || quarry && !tenement || city==="Kowloon City" || city==="Hung Hom" || city==="To Kwa Wan";
  // A thin ribbon follows each cable or lamp arm across the street.
  function wire(s,side,width,curve) {
    let a = curve(0);
    const edge = (p,h)=>point(s,side*(p[0]+h),p[1]+h);
    for(let i=1;i<=10;i++) {
      const b = curve(i/10);
      mesh.quad(edge(a,0),edge(b,0),edge(b,width),edge(a,width),0x0b0d0e);
      a = b;
    }
  }

  const lantern=at=>paperLantern(mesh,lamps,at);

  // Corners wrap around a recessed lobby. Keep the columns behind the pavement.
  function podium(face,width,mall,side) {
    const roof=city==="Kai Tak"?9+rand()*11:(mall?20:18)+rand()*(mall?21:54);
    const stone=!mall && rand()<(arcade?0.25:0.45);
    const metal=mall?0xbc8a56:stone?0xa38d75:0x708796;
    const glow=mall?0xffbe6e:rand()<0.5?0x9fe5ed:0xffe6b7;
    const glass=rgb(mall?0x293547:0x10273a,0.65+rand()*0.5);
    const rim=stone?[[0,10],[0,0],[13,0],[13,10]]:[[0,10],[0,3],[0.42,1.3],[1.3,0.3],[2.5,0],[10.5,0],[11.7,0.3],[12.58,1.3],[13,3],[13,10]];
    const sign=mall && rand()<(city==="Causeway Bay"?0.18:0.65);
    const plate=businessName(side);
    const gallery=city==="West Kowloon" && (plate==="plaza" || plate==="books");
    const retail=business && plate!=="bank" && plate!=="plaza" && !gallery;
    const brace=city==="Central" && !stone && !retail;
    if ((city==="Central" && stone) || city==="Kai Tak" || arcade) {
      const color=arcade?0xb7e6dc:city==="Kai Tak"?0x96a6b0:0xd4a66a;
      for(let j=0;j<5;j++) {
        const x=2.2+2.14*j;
        mesh.quad(face(x,0,0.45),face(x+0.38,0,0.45),face(x+0.38,5.55,0.45),face(x,5.55,0.45),color);
      }
      for(const y of [2.78,4.4]) mesh.quad(face(1.7,y,1.3),face(11.3,y,1.3),face(11.3,y+0.11,1.3),face(1.7,y+0.11,1.3),color);
    }
    if (mall || city==="Kai Tak" || arcade || city==="West Kowloon") {
      const showcase=(x,y,d)=>face(3.4+x,y+0.21,1.56+d);
      shopDisplay(mesh,showcase,0,plate,false);
    }
    if (rand()<(mall?0.76:0.51)) signPanel(mesh,plate,(u,v)=>face(6.5-(u-0.5)*side*5,3.8+1.74*v,-1.8));
    for(let i=1;i<rim.length;i++) {
      const [x,a]=rim[i-1],[u,b]=rim[i];
      const p=(y,d=0)=>face(x,y,a+d), q=(y,d=0)=>face(u,y,b+d);
      const band=(y,h,d,c)=>mesh.quad(p(y,d),q(y,d),q(y+h,d),p(y+h,d),c);
      const bays=Math.max(1,Math.round(Math.hypot((u-x)*width/13,b-a)/2.3));
      const display=retail && u>x;
      const light=display?(plate==="coffee" || plate==="bakery"?0xffad5b:glow):glow;
      windows(mesh,p(-1,1.5),q(-1,1.5),7,bays,1,rgb(light,display?0.64:stone?0.82:0.51),mall || display?350:375);
      mesh.quad(p(5.5,1.6),q(5.5,1.6),q(5.5,-1.7),p(5.5,-1.7),0x433e35);
      band(5.5,0.64,-1.7,metal);
      band(5.6,0.15,-1.73,glow);
      const setback=stone && !mall?1.8:0;
      if (setback) mesh.quad(p(6),q(6),q(6,setback),p(6,setback),0x323837);
      windows(mesh,p(6,setback),q(6,setback),roof-6,bays,Math.round((roof-6)/3.7),glass,300);
      mesh.tri(p(roof,setback),q(roof,setback),face(6.5,roof,10),0x131b26);
      band(roof-0.8,0.62,setback-0.05,metal);
      if (stone && i===2) {
        for(let y=6;y<roof-1;y+=4) band(y,1.04,setback-0.05,0x776b5c);
        band(6,1.8,-0.19,metal);
      }
      if (gallery && u>x) {
        const tile=(x,y,d)=>[...face(x,6.3+7*y,d-0.18),400+x*2.8,7*y];
        mesh.quad(tile(x,0,a),tile(u,0,b),tile(u,1,b),tile(x,1,a),0x127c89);
        band(13.3,0.12,-0.19,0x88e3ef);
      }
      if (sign && i>1 && i<9) {
        const led=(t,y)=>[...face(t?u:x,6.3+10*y,(t?b:a)-0.16),400+(t?u:x)*2.8,10*y];
        mesh.quad(led(0,0),led(1,0),led(1,1),led(0,1),0xbc2923);
        band(16.3,0.15,-0.16,glow);
      }
    }
    if ((stone && city==="Central") || (mall && sign)) {
      for(const x of [3.5,9.5]) {
        festivalKnot(mesh,(u,y,d)=>face(x+u*13/width,4.52+y,-1.3-d));
        halo(lamps,face(x,4.52,-1.45),0xff4a12);
      }
    }
    if (brace) {
      for(const x of [2,11]) {
        const beam=(u,h)=>face(u,Math.min(roof,h),-0.28);
        mesh.quad(beam(x,6),beam(x+0.48,6),beam(6.98,14),beam(6.5,14),0xd7c5a6);
        mesh.quad(beam(x,22),beam(x+0.48,22),beam(6.98,14),beam(6.5,14),0x9caab2);
      }
    }
    for(let i=2;i<=11;i+=3) {
      mesh.box(...face(i,2.7,0.67),0.58,5.6,0.58,metal);
      if(!sign && !brace && !gallery) mesh.quad(face(i,6,-0.1),face(i+(stone?0.52:0.12),6,-0.1),face(i+(stone?0.52:0.12),roof,-0.1),face(i,roof,-0.1),metal);
      halo(lamps,face(i,5.26,-1.4),rgb(glow,0.57),60);
    }
  }

  function tower(s,side,width,shelter) {
    const recess=quarry && street==="King’s Road" && side===1 && s>86 && s<146;
    const centre=s+width/2,near=centre-road.a.trim,far=road.length-road.b.trim-centre;
    const pier=city==="Central" && (street==="Man Kwong Street" || street==="Connaught Road Central") && Math.min(near,far)<28;
    const loadingBay=street==="Hoi Yuen Road" && Math.floor(near/44)%3===1;
    const court=street==="Waterloo Road" && road.a.id===34 && side===1 && near<28;
    const stairsBay=street==="Hill Road" && side===1 && s<=road.length/2 && s+width>road.length/2;
    const quay=street==="North Point Road" && side===-1 && Math.abs(centre-road.length/2)<22;
    const factory=loadingBay || court;
    const serviceDoor=street==="Gloucester Road" && city==="Wan Chai" && Math.floor(near/24)%3===1;
    const well=street==="Des Voeux Road Central" && side===1 && s<=road.a.trim+62 && s+width>road.a.trim+62;
    const pickup=street==="Kowloon Station" && side===-1 && Math.abs(near-far)<62;
    const gate=street==="Tai Po Road" && city==="Kowloon Tong" && Math.abs(near-far)<42;
    const depth=shelter?4.8:well || pickup || gate?6:stairsBay || quay?14:recess?15:court?10:loadingBay?5:pier || serviceDoor?3:0;
    const height = quarry && estate ? (street==="King’s Road"?47:24)+Math.floor(rand()*10)*3 : estate ? 36+rand()*43 : tenement ? 13+rand()*8 : market ? 14+rand()*18 : 16+rand()**2*53;
    const stairs=city==="Sai Ying Pun" && road.a.y!==road.b.y;
    const kitchen=city==="Kowloon City" && (street==="Sa Po Road" && near<45 ||
      street==="Prince Edward Road" && (road.a.id===97?far<46:near<30));
    // Keep counters and stools behind the collision boundary.
    const setback=kitchen?3.9:night || electronics?3.1:street==="Tung Choi Street"?1.8:0;
    const offset = wall+Math.max(setback,0.38+(stairs?1:0)+depth+(quarry && !arcade?rand()*2.2:rand()*(market || tenement?1.52:0.76)));
    const face = (d,h,inset=0)=>point(s+d*width/13,side*(offset+inset),h);
    const threshold=wall-offset;
    paving(mesh,face(0,kerb,threshold),face(13,kerb,threshold),face(13,kerb,1.6),face(0,kerb,1.6),0x554e46);
    if (shelter) busShelter(mesh,lamps,(u,y,d)=>point(centre-side*u,side*(wall+d),y),shelter);
    if (quay || stairsBay) {
      if (stairsBay) streetSteps(mesh,lamps,(u,h,d)=>face(6.5+u,h,threshold+d));
      else {
        for(const d of [-9,-7,-5]) {
          mesh.quad(face(0,4.2,d),face(13,4.2,d),face(13,4.2,d+1.4),face(0,4.2,d+1.4),0x467176);
          for(const x of [1,12]) mesh.box(...face(x,2.1,d),0.38,4.2,0.38,0x295a58);
        }
        halo(lamps,face(6.5,3.8,-7),0xffb66e,60);
        signPanel(mesh,"Market Pier",(u,v)=>face(10-7*u,3.8+2.6*v,-3));
        for(const x of [3,10]) mesh.box(...face(x,2,-3),0.23,4,0.23,0x80969a);
      }
      return;
    }
    if (pier && near<far) {
      for(const i of [1,12]) mesh.box(...face(i,3,-2.8),0.66,6,0.66,0x7d847d);
      signPanel(mesh,"Central Piers",(u,v)=>face(6.5-side*(u-0.5)*7,4.2+2.7*v,-3.3));
    }
    if (gate) {
      for(const u of [0,3,10,13]) mesh.box(...face(u,1.45,-4),0.72,3,0.72,0xa57151);
      for(let u=0;u<13;u+=0.42) mesh.box(...face(u,1.26,-4),0.08,2.52,0.1,0x283733);
      for(const [a,b] of [[0,3],[10,13]]) {
        mesh.quad(face(a,0,-4.12),face(b,0,-4.12),face(b,1.5,-4.12),face(a,1.5,-4.12),0x875544);
      }
    }
    if (well || pickup) {
      mesh.quad(face(0,5.55,-6),face(13,5.55,-6),face(13,5.55,0),face(0,5.55,0),0x253039);
      mesh.quad(face(0,5.55,-6),face(13,5.55,-6),face(13,6.2,-6),face(0,6.2,-6),0x805f42);
      for(const x of [0,12.7]) {
        mesh.box(...face(x,2.77,-5.7),0.45,5.54,0.45,0xa09178);
        halo(lamps,face(x,4.7,-5.7),0xffbd73,60);
      }
      if (well) for(const d of [-4.6,-2.4]) {
        const rail=(u,y)=>face(1+u*11,0.2+5.23*u+y,d);
        mesh.quad(rail(0,0),rail(1,0),rail(1,1.13),rail(0,1.13),0x38485a);
        mesh.quad(rail(0,1.13),rail(1,1.13),rail(1,1.22),rail(0,1.22),0xffc783);
        if (d===-4.6) for(let j=0;j<20;j++) {
          const step=(u,v)=>face(1+0.55*(j+u),0.2+5.23*j/20,d+v);
          mesh.quad(step(0,0),step(1,0),step(1,2.2),step(0,2.2),0x89958f);
        }
      }
    } else if (street==="Des Voeux Road Central" && near<112) {
      for(let j=0;j<6;j++) {
        const u=1+j*2.2;
        mesh.box(...face(u,3.25,-0.56),0.7,6.5,0.7,0xc1b39e);
        mesh.box(...face(u,6,-0.56),1.1,0.51,1.1,0xecc890);
      }
      mesh.quad(face(0,6,-1.86),face(13,6,-1.86),face(13,7.36,-1.86),face(0,7.36,-1.86),0x796c56);
    }
    if (business || city==="Kai Tak" || mall && rand()<0.72) return podium(face,width,mall,side);
    if (recess) {
      const tree=randomSource(Math.floor(s));
      banyan(mesh,...face(3,0,-4),4+tree(),tree);
      for(const i of [6,8,10]) {
        mesh.box(...face(i,0.41,-5),1.85,0.8,1.3,0x684d3c);
        mesh.box(...face(i,0.84,-5),1.84,0.11,1.31,0xc79c75);
      }
    }
    const a = face(0,-1), b = face(13,-1), c = face(0,-1,8), d = face(13,-1,8);
    const rows = Math.round(height/2.6);
    const facade = tenement ? (city==="Wan Chai"?[0x198fc3,0xe0a44c,0x419589]:[0x55302a,0x8c694d,0x41695b])[Math.floor(rand()*3)] :
      quarry ? [0xba775d,0x87744b,0x668681,0x856659][Math.floor(rand()*4)] :
      estate ? [0x936656,0x4f827d,0x9b865e][Math.floor(rand()*3)] : market ? [0x584c41,0x3e4943,0x59403b,0x3a424b][Math.floor(rand()*4)] : 0x272d30;
    windows(mesh,a,b,height,Math.round(width/(1.6+rand()*0.8)),rows,rgb(facade,0.55+rand()*0.62));
    windows(mesh,a,c,height,4,rows,0x0c100f);
    windows(mesh,b,d,height,4,rows,0x0a0c0c);
    const roof = height-1;
    if (road.a.id===105 && near<22) {
      const end=(u,y)=>face(-0.06,y,u);
      mesh.quad(end(0,0),end(8,0),end(8,4.4),end(0,4.4),0x171e22);
      windows(mesh,face(-0.11,0,4),face(-0.11,0,7.8),4.3,3,1,0xffc678,375);
      for(let j=0;j<9;j++) {
        const p=(u,h)=>face(-0.23-u,0.12+j*0.26+h,4.5+j*0.34);
        mesh.quad(p(0,0),p(1,0),p(1,0.24),p(0,0.24),0x695550);
        mesh.quad(p(0,0.24),p(1,0.24),p(1,0.29),p(0,0.29),0xffcf83);
      }
      for(const u of [0.2,3.8,7.9]) mesh.box(...face(-0.39,2.4,u),0.48,4.8,0.4,0x746552);
      halo(lamps,face(-0.55,3.7,5),0xffb753,60);
    }
    const service=Math.floor(s*1.7)%4;
    mesh.quad(face(0,roof),face(13,roof),face(13,roof,8),face(0,roof,8),0x111921);
    const strip = (y,h,color,d=-0.24)=>mesh.quad(face(0,y,d),face(13,y,d),
      face(13,y+h,d),face(0,y+h,d),color);
    if (!market && !tenement && !estate) {
      if (service===1 || service===2) {
        const pipe=service===1?0.34:12.4;
        mesh.quad(face(pipe,4,-0.4),face(pipe+0.21,4,-0.4),face(pipe+0.21,roof,-0.4),face(pipe,roof,-0.4),0x81796a);
        for(let y=5;y<Math.min(roof,24);y+=5.2) {
          const x=service===1?0.6:11;
          mesh.quad(face(x,y,-0.5),face(x+1.3,y,-0.5),face(x+1.3,y+0.83,-0.5),face(x,y+0.83,-0.5),0x9a9688);
          mesh.quad(face(x+0.1,y+0.12,-0.53),face(x+1,y+0.12,-0.53),face(x+1,y+0.68,-0.53),face(x+0.1,y+0.68,-0.53),0x393f41);
        }
      }
      if (!service) mesh.box(...face(5,roof+1.5,4),4,3.4,3.5,0x526061);
    }
    const neon = rand()<0.5 ? theme.neon : theme.sign;
    strip(-1,4.8,0x0a0e0e,-0.1);
    const warm=tenement || night || market && !electronics;
    const light=rgb(warm?0xffbe72:neon,0.42+rand()**2*0.66);
    const shop=businessName(side);
    const lobby=!market && service===2 && !factory && !serviceDoor;
    const loading=!market && service===3 && !tenement || serviceDoor;
    const strong=night || electronics || city==="Mong Kok";
    const repair=electronics && side===1 && near>32 && near<64;
    let bladeShop;
    for(let j=0;j<2;j++) {
      const x=0.16+j*6.32;
      if (j && lobby) {
        windows(mesh,face(x,0.15,-0.23),face(x+6.2,0.15,-0.23),2.95,3,1,0xc79668,375);
        for(const u of [7,11.9]) mesh.quad(face(u,0,-0.32),face(u+0.4,0,-0.32),face(u+0.4,3.3,-0.32),face(u,3.3,-0.32),0x93806a);
        if (stairs) for(let i=0;i<3;i++) {
          const tread=(u,y,d)=>face(u,kerb+0.18*(i+y),-1.22+0.3*(i+d));
          mesh.quad(tread(8,0,0),tread(11,0,0),tread(11,1,0),tread(8,1,0),0x554539);
          mesh.quad(tread(8,1,0),tread(11,1,0),tread(11,1,1),tread(8,1,1),0xbcb19c);
        }
        if (city==="Hung Hom") for(let i=0;i<12;i++) {
          const u=7.44+i*0.39;
          mesh.quad(face(u,0,-0.31),face(u+0.08,0,-0.31),face(u+0.08,2.7,-0.31),face(u,2.7,-0.31),0x394244);
        }
        if (estate) for(const u of [7.09,11.99]) {
          const paper=(x,h,d=0)=>face(u+x,h,-0.34-d);
          mesh.quad(paper(0,1.1),paper(0.22,1.1),paper(0.22,2.9),paper(0,2.9),0xc12815);
          mesh.quad(paper(0,2,0.01),paper(0.11,1.79,0.01),paper(0.22,2,0.01),paper(0.11,2.21,0.01),0xffc15c);
        }
        continue;
      }
      const name=j?(kitchen?"kitchen":businessName(side)):shop;
      const workshop=name==="garage" || name==="tyres";
      const closed=factory || recess || j && loading || (["printing","lamps","cloth","buttons","trade","rice","tailor"].includes(name) && pick()<0.53);
      if (!closed) windows(mesh,face(x,0.2,-0.23),face(x+6.2,0.2,-0.23),2.86,Math.round(width/4),1,light,350);
      if (repair && !j) {
        shopDisplay(mesh,face,x,"repair",false);
        bladeShop="repair";
        continue;
      }
      shopDisplay(mesh,face,x,name,closed);
      if (closed || j && !strong && !workshop && pick()<0.47) continue;
      if (!bladeShop) bladeShop=name;
      signPanel(mesh,name,(u,v)=>face(x+3.1-side*(u-0.5)*6.12,3.15+1.63*v,-1.35));
    }
    if (city==="Kwun Tong" && (loadingBay || street==="Wai Yip Street")) {
      for(let x=0;x<13;x+=2) mesh.quad(face(x,5,-0.6),face(x+0.41,5,-0.6),face(x+0.41,roof,-0.6),face(x,roof,-0.6),0x7d786b);
      if (loadingBay) {
        const digit=1+Math.floor(near/132)%3;
        const segments=["bc","abged","abgcd"][digit-1];
        for(const [j,key] of Array.from("abcdefg").entries()) if (segments.includes(key)) {
          const [a,b,w,h]=[[0,2,1.3,0.22],[1.1,1,0.22,1],[1.1,0,0.22,1],[0,0,1.3,0.22],[0,0,0.22,1],[0,1,0.22,1],[0,1,1.3,0.22]][j];
          const num=(u,y)=>face(10.3-side*u,1+y,-0.53);
          mesh.quad(num(a,b),num(a+w,b),num(a+w,b+h),num(a,b+h),0xffd691);
        }
      }
    }
    if (loadingBay) {
      for(const u of [0,13]) {
        mesh.quad(face(u,0,threshold),face(u,0,-0.2),face(u,8,-0.2),face(u,8,threshold),0x37404a);
        for(let i=0;i<5;i++) {
          const y=i*0.52;
          mesh.quad(face(u,y,threshold),face(u+0.32,y,threshold),face(u+0.32,y+0.46,threshold),face(u,y+0.46,threshold),i%2?0x222120:0xf29827);
        }
      }
      mesh.quad(face(0,5,threshold),face(13,5,threshold),face(13,5,0),face(0,5,0),0x313934);
      for (let j=1;j<12;j+=3) {
        mesh.box(...face(j,4.91,-2.3),0.22,0.16,2,0xa5eef0);
        halo(lamps,face(j,4.8,-2.3),0x99dbeb,60);
      }
    }
    if (factory) {
      strip(3.2,0.4,0xdd922b,-0.38);
      for(const x of [1,5,8,12]) {
        mesh.box(...face(x,0.68,-1.2),0.24,1.32,0.24,0xdfa239);
        mesh.box(...face(x,0.9,-1.2),0.26,0.24,0.26,0x121c21);
      }
      if (loadingBay && side===1 && near%132<63) signPanel(mesh,"Hoi Yuen Works",(u,v)=>face(6.5-side*(u-0.5)*11,4+4*v,-0.6));
    }
    mesh.quad(face(0,3.7),face(13,3.7),face(13,3.16,-1.2),face(0,3.16,-1.2),0x1d1b19);
    for(const x of [0.18,6.5,12.82]) {
      const post=(u,v)=>face(x+u,v,-0.28);
      mesh.quad(post(-0.15,0),post(0.15,0),post(0.15,3.2),post(-0.15,3.2),0x72685a);
    }
    for (let y=4; y<height-1; y+=2.6) strip(y,0.13,0x080b0c);
    const corner=tenement && Math.min(near,far)<26;
    if ((market || tenement) && !corner) {
      for(let floor=0;5+floor*3.1<Math.min(19,height-3);floor++) {
        const y=5+floor*3.1;
        const slab=(x,d,h)=>face(x,y+h,-d);
        mesh.quad(slab(0,0,0),slab(13,0,0),slab(13,1.28,0),slab(0,1.28,0),0x292a29);
        strip(y,tenement?0.48:0.23,tenement?facade:0x766256,-1.28);
        strip(y+1,0.075,tenement?0xffdda8:0x68828a,-1.28);
        if (service && floor===1 && street!=="Model Lane") {
          const rail=(x,h)=>slab(x+service*2,1.35,h);
          for(let j=0;j<3;j++) {
            const x=j*1.35, hem=-0.26-0.19*((service+j)%3);
            mesh.quad(rail(x,1),rail(x+1.1,1),rail(x+1,hem),rail(x,hem),[0xe9c89a,0x337892,0xba5244][(service+j)%3]);
          }
        }
        if (tenement) for(const x of [0,6.36,12.74]) {
          mesh.quad(slab(x,1.26,0),slab(x+0.26,1.26,0),slab(x+0.26,1.26,3.1),slab(x,1.26,3.1),facade);
        }
        for(let x=0;x<=12;x+=2) mesh.quad(slab(x,1.28,0),slab(x+0.064,1.28,0),slab(x+0.064,1.28,1),slab(x,1.28,1),0x45535b);
      }
    }
    if (estate) {
      // Projecting window bays and service shafts repeat up each apartment stack.
      const bays=quarry?Math.round(width/3.3):3;
      for(let i=0;i<bays;i++) {
        const x=i*13/bays+0.38, u=(i+1)*13/bays-0.1, d=0.46+rand()*0.9;
        const tint=rgb(facade,0.84+rand()*0.51);
        windows(mesh,face(x,4,-d),face(u,4,-d),roof-4,2,rows-2,tint);
        for(const v of [x,u]) mesh.quad(face(v,4),face(v,4,-d),face(v,roof,-d),face(v,roof),0x212628);
        mesh.quad(face(x,4),face(u,4),face(u,4,-d),face(x,4,-d),0x141817);
        mesh.quad(face(x,roof),face(u,roof),face(u,roof,-d),face(x,roof,-d),0x777366);
        mesh.quad(face(x-0.2,4,-0.11),face(x-0.11,4,-0.11),face(x-0.11,roof,-0.11),face(x-0.2,roof,-0.11),0x998675);
      }
    }
    if (corner) for(let y=5;y<roof-1;y+=3.2) {
      mesh.quad(face(0,y),face(13,y),face(13,y,-1.75),face(0,y,-1.75),0x514339);
      strip(y,0.53,facade,-1.75);
      strip(y+1,0.16,0xd1bb93,-1.75);
      for(let u=0;u<=13;u+=2.6) mesh.quad(face(u,y,-1.72),face(u+0.25,y,-1.72),face(u+0.25,Math.min(roof,y+3.2),-1.72),face(u,Math.min(roof,y+3.2),-1.72),0x968163);
    }
    if (estate || western || market) for(let y=5;y<Math.min(29,height-2);y+=3.2) {
      if (!market) strip(y,0.28,western?0xb68466:0x84806b,estate?-1.42:-0.24);
      if (estate) mesh.quad(face(0,y),face(13,y),face(13,y,-1.42),face(0,y,-1.42),0x39362f);
      for(const x of [1,6,11]) {
        if(rand()<0.36) continue;
        const ac=(u,v,d=0)=>face(x+u,y+v,(estate?-1.45:-0.31)-d);
        mesh.quad(ac(0,0),ac(0.82,0),ac(0.82,0.66),ac(0,0.66),0x858479);
        if (estate) for(const u of [0,0.82]) mesh.quad(ac(u,0),ac(u,0,-1.36),ac(u,0.66,-1.36),ac(u,0.66),0x51534f);
        mesh.quad(ac(0.09,0.1,0.02),ac(0.5,0.1,0.02),ac(0.5,0.56,0.02),ac(0.09,0.56,0.02),0x32383b);
      }
    }
    if (street==="Model Lane") {
      for(let j=0;j<7;j++) {
        const y=6+3.1*Math.floor(rand()*3), x=rand()*11;
        const cloth=(u,v)=>face(x+u,y+v,-1.45-0.1*v);
        mesh.quad(cloth(0,0),cloth(1,0),cloth(1,-1.4),cloth(0,-1.4),[0xb9775e,0x4c838e,0xd2c7ae][j%3]);
      }
    }
    const hotelTurn=street==="Pak Tai Street" && far<53 || road.a.id===105 && (street==="Kowloon City Road" || street==="To Kwa Wan Road") && near<64;
    const marketTurn=street==="Jordan Road" && road.b.id===55 && far<40;
    if (hotelTurn || marketTurn || kitchen || market || shop==="grocery" || shop==="thai" || tenement && rand()<0.56 || estate && rand()<0.24) {
      const fabric=hotelTurn?0x147d76:marketTurn?0x145e43:kitchen?0xa73020:
        shop==="thai" || shop==="grocery"?0x713254:electronics?0x175984:awningTint || (night ? (rand()<0.5?0x0c5742:0xb42616) : rand()<0.5?0x096156:0xba321b);
      const striped=rand()<0.4;
      const shade=night || electronics || kitchen || hotelTurn || marketTurn?3.2:1.75+rand();
      const pieces=striped?9:1;
      for(let j=0;j<pieces;j++) {
        const awning=(x,d)=>face(x*13/pieces,3.54-0.53*d,-0.1-shade*d);
        const cloth = striped && j%2 ? 0xc2ac83 : fabric;
        mesh.quad(awning(j,0),awning(j+1,0),awning(j+1,1),awning(j,1),cloth);
        mesh.quad(awning(j,1),awning(j+1,1),face((j+1)*13/pieces,2.73,-shade-0.1),face(j*13/pieces,2.73,-shade-0.1),cloth);
        if (j%4===0) halo(lamps,face((j+0.5)*13/pieces,2.58,-shade),0xffba70);
      }
      if (marketTurn && far<23) signPanel(mesh,"temple",(u,v)=>face(6.5-side*(u-0.5)*8,3.3+2.2*v,-3.4));
      if (night || western || kitchen) for(let j=1;j<13;j+=3) {
        const at=(u,h,z)=>face(j+u,2.29+h,-shade+0.34+z);
        if (night || kitchen) lantern(at);
        else {
          mesh.quad(at(-0.1,-0.5,0),at(0.1,-0.5,0),at(0.1,0.45,0),at(-0.1,0.45,0),0xb07545);
        }
      }
      if (market || western) strip(2.6,0.085,electronics?0x9fe5ff:0xffe6a7,-shade);
    }
    if (shop==="aquarium" || (night || electronics) && service!==2 || kitchen) {
      const stall=(u,y,d)=>face(u,y,d+(kitchen?(u-6.5)*0.14:0));
      marketStand(mesh,stall,shop,electronics);
      if (kitchen || night) {
        strip(2.42,0.12,0xffdb87,-2.36);
        halo(lamps,face(6,2.2,-2.4),0xff8d32,60);
      }
    }
    const density=city==="Mong Kok" && street!=="Tung Choi Street" ? (Math.min(near,far)<23?0:Math.floor(near/48)%2?0.85:0.19) :
      city==="Sham Shui Po" && !electronics ? 0.19 : strong?0.68:market?0.57:estate?0.25:0.43;
    if (bladeShop && (pick()<density || repair)) {
      const blade=rand()<(city==="Mong Kok"?0.3:0.63) || repair;
      const size=1.72+rand()*1.14;
      const reach=blade?size:Math.min(wall-2.62,size*(2.3+rand()));
      const height=blade?size*3.48:size;
      const y=(street==="King’s Road"?7.2:4.85)+rand()*(market?5.4:2.4), x=2+rand()*8;
      const board=(u,v,d=0)=>face(x+d,y+v*height,-0.16-u*reach);
      const frame=0x23252a;
      if (strong && blade && near<90) {
        const tube=electronics?0x9fe5ff:0xff6935;
        const arc=(j,r)=>board(0.5+r*Math.cos(j*Math.PI/12),0.46+0.38*r*Math.sin(j*Math.PI/12));
        for(let j=0;j<24;j++) mesh.quad(arc(j,0.65),arc(j+1,0.65),arc(j+1,0.69),arc(j,0.69),tube);
      }
      signPanel(mesh,bladeShop,(u,v)=>board(side===1?1-u:u,v),blade);
      for(const dir of [-1,1]) {
        mesh.quad(board(0.1,1,dir*1.1),board(0.1,1.04,dir*1.1),board(0.96,1.04),board(0.96,1),frame);
      }
      mesh.quad(board(0,1),board(0,1.035),board(1,1.035),board(1,1),frame);
      halo(lamps,board(1.01,0.46),rgb(parseInt(shops[bladeShop][2].slice(1),16),0.49),60);
    }
  }

  return {wire,lantern,tower};
}

function halo(mesh,center,color,size=50) {
  const edge = (x,y)=>[...center,size+x,y];
  mesh.quad(edge(-1,-1),edge(1,-1),edge(1,1),edge(-1,1),color);
}
