"use strict";

function palm(mesh,lamps,x,z,h) {
  mesh.box(x,h/2,z,0.4,h,0.4,0x76513a);
  for(let i=0;i<12;i++) {
    const a=i*2.4;
    const leaf=(r,y,w)=>[x+r*Math.sin(a)+w*Math.cos(a),h+y,z+r*Math.cos(a)-w*Math.sin(a)];
    const left=leaf(1.7,1,-0.5),right=leaf(1.7,1,0.5);
    mesh.tri([x,h,z],left,right,0x678442);
    mesh.tri(left,right,leaf(3.7,-0.3-i%3,0),0x25533c);
  }
  for(let i=0;i<5;i++) mesh.box(x,1+i*0.44,z,0.43,0.055,0.43,0xffcb67);
  halo(lamps,[x,1.3,z],0xffb051,60);
}

// Stone joints use the same tiled surface as the Cultural Centre.
function paving(mesh,a,b,c,d,color) {
  const tile=([x,y,z])=>[x,y,z,8000+x*0.83,z*0.83];
  mesh.quad(tile(a),tile(b),tile(c),tile(d),color);
}

function streetSteps(mesh,lamps,at) {
  for(let i=0;i<24;i++) {
    const p=(u,h,d)=>at(u,kerb+(i+h)*0.22,0.3+(i+d)*0.46);
    mesh.quad(p(-3,0,0),p(3,0,0),p(3,1,0),p(-3,1,0),0x6b6053);
    mesh.quad(p(-3,1,0),p(3,1,0),p(3,1,1),p(-3,1,1),0xb9ac91);
  }
  for(const x of [-3,3]) {
    mesh.quad(at(x,-1,0),at(x,1,0),at(x,6.3,11.5),at(x,-1,11.5),0x544941);
    mesh.quad(at(x,1,0),at(x,1.1,0),at(x,6.4,11.5),at(x,6.3,11.5),0xc19d63);
    mesh.box(...at(x,1.55,0.3),0.23,3.1,0.23,0x35312f);
    mesh.box(...at(x,3.25,0.3),0.53,0.83,0.53,0xffd798);
    halo(lamps,at(x,3.3,0),0xffbd62,60);
  }
}

function frontage(mesh,lamps,road,side,edge,start,end,garden) {
  const {coast,plaza,name}=road;
  const sea=side===coast, park=road.openSide===side;
  const site=plaza?.side===side;
  const wall=road.width+pavement;
  if (!sea && !park && !site && !garden) return;
  // The hotel supplies the whole frontage, including the open gate.
  if (site && name==="Kowloon City Road") return;
  const from=site && !garden ? Math.max(start,plaza.along-plaza.span+12) : start;
  const to=site && !garden ? Math.min(end,plaza.along+plaza.span-12) : end;
  const at=(s,d,y)=>edge(s,wall+d,y);
  const rand=randomSource(173*road.a.id+road.b.id+side);
  const runway=name==="Shing Fung Road", cliff=name==="Mount Davis Road";
  const quay=name==="Harbour View Street" || name==="Lung Wo Road" || name==="Salisbury Road" || name==="Man Kwong Street";
  const width=cliff?3:runway?5:sea?8:park?12:9;
  const light=runway?0x75cfff:park?0xffdd9b:0xffbb68;
  const stone=park?0x495043:quay?0x776b5b:0x46525a;
  const furniture=sea ? road.furniture : null;
  const outer=furniture?-0.01:kerb;
  // Short panels follow the road grade. The outside edge closes the deck above water.
  for(let s=from;s<to;s+=8) {
    const t=Math.min(to,s+8);
    paving(mesh,at(s,0,kerb),at(t,0,kerb),at(t,width,outer),at(s,width,outer),stone);
    for(const d of [0.55,width-0.7]) {
      const y=mix(kerb,outer,d/width)+0.01;
      mesh.quad(at(s,d,y),at(t,d,y),at(t,d+0.14,y),at(s,d+0.14,y),0xb59871);
    }
    mesh.quad(at(s,width,outer),at(t,width,outer),at(t,width,-3),at(s,width,-3),0x313d44);
    if (sea && !quay) {
      mesh.quad(at(s,width,1),at(t,width,1),at(t,width,1.1),at(s,width,1.1),0xbcaf92);
      for(const u of [s,(s+t)/2]) mesh.box(...at(u,width,0.58),0.11,1,0.11,0x687d80);
    }
  }
  if (cliff) return;
  const bar=(s,d,y,w,h,c)=>{
    mesh.quad(at(s-w/2,d,y),at(s+w/2,d,y),at(s+w/2,d,y+h),at(s-w/2,d,y+h),c);
  };
  const palmWalk=quay || name==="Museum Drive" || name==="Typhoon Shelter";
  function* sites() {
    for(let s=from+10;s<to-8;s+=16+rand()*9) {
      yield {s,d:runway?2.8:3.1+rand()*1.7,span:5+rand()*5};
    }
  }
  let i=-1;
  for(const {s,d,span} of furniture || sites()) {
    i++;
    if (name==="Typhoon Shelter" && Math.abs(s-road.length/2)<34) continue;
    const canopy=sea && !runway && !quay && i%5===2;
    if (canopy) {
      // A folded sunshade leaves an open sightline beneath the roof.
      for(const dir of [-1,1]) {
        mesh.box(...at(s+dir*4.8,d,2),0.22,4,0.22,0x889da2);
        const sail=(u,v)=>at(s+u,d+dir*v*2.6,3.8+v*v*0.76+u*0.048);
        for(let j=0;j<4;j++) mesh.quad(sail(-6,j/4),sail(6,j/4),sail(6,(j+1)/4),sail(-6,(j+1)/4),0x96a6a2);
        mesh.quad(sail(-6,1),sail(6,1),sail(6,1.05),sail(-6,1.05),light);
      }
    }
    if (i%3!==1 && !runway) {
      bar(s,d-1,0.13,span,0.87,0x594f47);
      bar(s,d-1.02,0.81,span,0.08,light);
      for(const u of [-1,1]) {
        const a=s+u*span/2;
        mesh.quad(at(a,d-1,0.13),at(a,d+1,0.13),at(a,d+1,1),at(a,d-1,1),0x373c39);
      }
      mesh.quad(at(s-span/2,d-1,1),at(s+span/2,d-1,1),at(s+span/2,d+1,1),at(s-span/2,d+1,1),0x58613a);
      for(let j=0;j<9;j++) {
        const a=s+(j-4)*span/10;
        const leaf=(u,v,y)=>[...at(a+u,d+v,y),2200+a+u,y+v];
        const h=1.28+rand()*0.56;
        mesh.quad(leaf(-0.79,-0.6,0.96),leaf(0.79,-0.6,0.96),leaf(0.55,0,h),leaf(-0.43,0,h+0.12),j%3?0x315535:0x55713b);
        if (j%3===0) mesh.tri(leaf(-0.21,-0.36,h-0.1),leaf(0.22,-0.32,h-0.1),leaf(0,0,h+0.2),0xc64848);
      }
      if (!canopy && !site && !garden && (i%4===0 || park)) {
        const [x,,z]=at(s,d,0);
        if (palmWalk) palm(mesh,lamps,x,z,5+rand()*2);
        else banyan(mesh,x,0,z,2.4+rand()*1.5,rand,3);
      }
    } else {
      for(const u of [-1,1]) mesh.box(...at(s+u*1.35,d,0.4),0.24,0.58,0.62,0x374242);
      for(let j=0;j<4;j++) bar(s,d+0.35,0.68+0.14*j,3.6,0.11,0xb06e41);
      mesh.quad(at(s-1.8,d-0.43,0.65),at(s+1.8,d-0.43,0.65),at(s+1.8,d+0.4,0.65),at(s-1.8,d+0.4,0.65),0xca8854);
    }
    const post=(y)=>at(s+span/2+1,1.7,y);
    mesh.box(...post(0.7),0.23,1.24,0.23,0x2a373a);
    mesh.box(...post(1.28),0.24,0.28,0.24,light);
    halo(lamps,post(1.29),light,60);
  }
}

// Work outwards from the building line. The kerb and the whole pavement stay clear.
function forecourt(mesh,lamps,lot) {
  const {x,z,w,d,kind,name,face}=lot;
  const plaza=x+face*w/2;
  const at=(s,y,out)=>[plaza+face*out,y,z+s];
  const box=(s,y,out,length,h,depth,tint)=>mesh.box(...at(s,y,out),depth,h,length,tint);
  const office=["crown","icc","lattice","round"].includes(kind);
  const garden=kind==="park" || kind==="tamar";
  const culture=["art","gallery","dockside","hall"].includes(kind);
  const warm=kind==="theatre" || kind==="temple" || kind==="hotel";
  const accent=warm?0xff6531:office?0x9fe5ef:0xffd18c;
  const rand=randomSource(z*31+x);
  if (kind==="oval") {
    // Track rails, running lights and the paddock fence.
    const rim=(i,y)=>[x+Math.cos(i*Math.PI/56)*w*0.51,y,z+Math.sin(i*Math.PI/56)*d*0.51];
    for(let i=0;i<112;i++) {
      mesh.box(...rim(i,1.05),0.17,2.1,0.17,0xacc5b4);
      for(const y of [0.85,1.86]) mesh.quad(rim(i,y),rim(i+1,y),rim(i+1,y+0.14),rim(i,y+0.14),0xd6e3ba);
      if (i%4===0) halo(lamps,rim(i,2),0xffcf6c,60);
    }
    for(let i=0;i<56;i+=4) halo(lamps,rim(i*2,28),0xffefbf,70);
    mesh.box(x,5,z-d/2-3,27,10,1.8,0x1c2b2e);
    signPanel(mesh,name,(u,v)=>[x+(u-0.5)*26,2+8*v,z-d/2-4]);
    return;
  }
  if (kind==="clock") {
    for(let i=0;i<3;i++) mesh.box(x,0.32+i*0.24,z,23-i*4,0.26,26-i*4,0x998576);
    signPanel(mesh,name,(u,v)=>[x-4.1,2+v*2.7,z+(u-0.5)*7]);
    return;
  }
  // An illuminated lobby gives each tower a human scale at the street.
  if (office || culture || kind==="summit") {
    const half=d/2-1;
    const out=kind==="gallery"?6.2:kind==="summit"?-2.6:0.3;
    const height=office?8.6:6.5;
    windows(mesh,at(-half,0,out),at(half,0,out),height,Math.ceil(d/2.5),1,office?0xdcab78:0x9ccace,375);
    box(0,height,out,d,0.52,1,0x44434a);
    box(0,height+0.2,out+0.52,d,0.12,0.06,accent);
    for(let s=-half;s<=half;s+=5.5) {
      box(s,height/2,out+0.23,0.25,height,0.36,0x333739);
      box(s,2.4,out+0.44,0.14,2.7,0.05,0xffd892);
    }
  }
  const span=kind==="stadium"?24:office?15:kind==="temple"?6:10;
  const depth=kind==="gallery"?17:kind==="summit"?12:kind==="wheel"?10:kind==="stadium"?16:warm?3:kind==="hall"?2.8:5;
  const tall=kind==="stadium"?8:kind==="temple"?3.8:office?6.3:4.7;
  const floor=garden?0x556648:0x72685b;
  for(let j=0;j<4;j++) {
    const t=j/4;
    box(0,0.2+t*0.75,(depth-j*0.6)/2,span*2+5-j,0.32,depth-j*0.6+0.2,floor);
  }
  const base=kind==="temple"?-5:kind==="summit"?-4:0;
  const canopy=(depth+base)/2;
  box(0,tall,canopy,span*2,0.45,depth-base,warm?0x891f17:0x233d47);
  box(0,tall-0.17,depth,span*2,0.14,0.13,accent);
  for(let s=-span+1;s<span;s+=2) box(s,tall-0.26,canopy,0.11,0.08,depth-base,0xffd398);
  for(const dir of [-1,1]) {
    const end=dir*(span-1);
    box(end,tall/2,depth-0.65,0.43,tall,0.43,warm?0x8c2821:0x9b947e);
    box(end,tall/2,depth-0.4,0.15,tall*0.69,0.05,accent);
    halo(lamps,at(end,tall-0.4,depth),accent,60);
    if (kind==="theatre" || kind==="wheel" || kind==="pier") {
      const s=dir*(span-3);
      box(s,1.92,depth-2,3.8,2.8,2.7,kind==="pier"?0x204639:0x851d14);
      windows(mesh,at(s-1.8,1.7,depth-0.56),at(s+1.8,1.7,depth-0.56),1.4,3,1,0xf5bd6b,375);
      box(s,3.38,depth-2,4.2,0.13,3,0xffbb60);
    }
  }
  const size=kind==="stadium"?13:kind==="temple"?5:8;
  signPanel(mesh,name,(u,v)=>at((u-0.5)*size,tall-0.34+size*0.38*v,depth+0.09));
  if (warm || kind==="wheel") {
    for(let j=-4;j<=4;j++) {
      const s=j*span*0.215;
      box(s,tall-0.86,depth,0.54,0.82,0.54,0xf43113);
      box(s,tall-1.38,depth,0.07,0.3,0.07,0xffb435);
      halo(lamps,at(s,tall-0.85,depth+0.3),0xff5418);
    }
  }
  for(const dir of [-1,1]) {
    for(let j=span+6;j<d/2-1;j+=10) {
      const s=dir*j;
      const out=garden?0:warm?1.8:kind==="gallery"?10:3.1;
      box(s,0.56,out,7.8,1.2,2.4,0x5b5751);
      box(s,1,out+1.23,7.4,0.08,0.05,accent);
      box(s,1.3,out,7.3,0.6,2.1,0x385432);
      const [u,,v]=at(s,0,out);
      if (garden || kind==="stadium") banyan(mesh,u,1,v,2.5+rand()*1.8,rand);
      else if (kind==="dockside" || kind==="hotel") palm(mesh,lamps,u,v,5+rand()*3);
    }
  }
  if (garden) {
    for(let i=0;i<9;i++) {
      const u=x-w/2+w*i/8;
      mesh.box(u,0.14,z,w/8,0.19,7,0x8a7562);
      for(const dir of [-1,1]) {
        mesh.box(u,1.2,z+dir*4.5,0.24,2.4,0.24,0x314030);
        mesh.box(u,2.32,z+dir*4.5,0.52,0.8,0.52,0xffcd85);
        halo(lamps,[u,2.4,z+dir*4.5],0xff9140,60);
      }
    }
  }
}
