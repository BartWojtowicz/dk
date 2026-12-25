"use strict";

function streetLandmark(mesh,lamps,{at,road,side,along,d,w,kind,name}) {
  const start=mesh.data.length, first=lamps.data.length;
  const box=(...args)=>mesh.box(...args);
  const sign=(key,x,y,z,width,height)=>signPanel(mesh,key,(u,v)=>[x,y+v*height,z+(0.5-u)*width]);
  const glass=(x,y,z,span,h,rows,color,material=300)=>
    windows(mesh,[x,y,z-span/2],[x,y,z+span/2],h,Math.round(span/2.5),rows,color,material);
  const gold=0xffdb94, silver=0x9ca8a7;
  for(let u=-1;u<w;u+=6) for(let v=-d/2;v<d/2;v+=6) {
    const end=Math.min(w,u+6), z=Math.min(d/2,v+6);
    paving(mesh,[u,0.13,v],[end,0.13,v],[end,0.13,z],[u,0.13,z],0x645e55);
  }
  if (kind==="arch") {
    // The opening faces the harbour. The arcade follows Nga Cheung Road.
    const copper=0xbd7958, centre=w/2;
    for(const s of [-1,1]) {
      const x=centre+s*28;
      for(const row of [-1,1]) {
        const z=10*row, h=row===1?184:199;
        box(x,h/2,z,23,h,20,0x42322e);
        windows(mesh,[x-11.5,9,z*2.01],[x+11.5,9,z*2.01],h-9,9,59,0x79594b,200);
        for(const t of [-1,1]) {
          glass(x+11.6*t,9,z,20,h-9,59,0x594945,200);
          box(x+11.8*t,h/2,z,0.6,h,1.3,copper);
          box(x+8*t,h/2,z*2,1.2,h,1,copper);
        }
        box(x,h,z,24,1,21,gold);
      }
      for(let j=0;j<12;j++) {
        const arch=(i,z)=>[centre+s*i*1.4,163-13*(i/12)**3,z];
        mesh.quad(arch(j,-17),arch(j,17),arch(j+1,17),arch(j+1,-17),0x8a6544);
        for(const z of [-17,17]) mesh.quad(arch(j,z),arch(j+1,z),[centre+s*(j+1)*1.4,165,z],[centre+s*j*1.4,165,z],copper);
      }
    }
    box(centre,169,0,34,12,34,0x243b45);
    for(const z of [-17.1,17.1]) windows(mesh,[centre-17,165,z],[centre+17,165,z],10,14,3,0x537888,300);
    for(const y of [165,175]) box(centre,y,0,35,1.2,35,gold);
    glass(1.9,0,0,76,9,2,0xffd69a,375);
    for(let i=-5;i<=5;i++) box(1.4,4.5,7.4*i,0.7,9,0.62,copper);
    box(centre,9,0,w,1,77,copper);
    box(0.1,8.7,0,0.3,0.4,77,gold);
    sign(name,0.7,4,0,14,4);
  } else if (kind==="lippo" || kind==="center" || kind==="eastTower") {
    const twin=kind==="lippo", star=kind==="center";
    for(const side of twin?[-1,1]:[0]) {
      const x=w/2+side*3, z=side*22;
      const r=twin?17:24, h=twin?137+side*7:star?227:217;
      const rim=[];
      for(let i=0;i<4;i++) {
        const angle=i*Math.PI/2;
        const at=(u,v)=>[x+u*Math.cos(angle)-v*Math.sin(angle),z+u*Math.sin(angle)+v*Math.cos(angle)];
        if (star) rim.push(at(r,0),at(16,7),at(17,17),at(7,16));
        else if (twin) rim.push(at(r,-11),at(r,11));
        else for(let j=0;j<=4;j++) rim.push(at(15+9*Math.cos(j*Math.PI/8),15+9*Math.sin(j*Math.PI/8)));
      }
      for(let i=0;i<rim.length;i++) {
        const [u,v]=rim[i], [a,b]=rim[(i+1)%rim.length];
        const cols=Math.ceil(Math.hypot(u-a,v-b)/2.3);
        windows(mesh,[u,0,v],[a,0,b],10,cols,2,0xffdda1,375);
        windows(mesh,[u,10,v],[a,10,b],h-10,cols,Math.round((h-10)/3.45),twin?0x123050:star?0x174960:0x326071,300);
        const point=(u,v,y,k)=>[x+(u-x)*k,y,z+(v-z)*k];
        const band=(y,t,k,color)=>mesh.quad(point(u,v,y,k),point(a,b,y,k),point(a,b,y+t,k),point(u,v,y+t,k),color);
        band(10,0.8,1.02,silver);
        band(h-2,2,1.01,star?0x9fe5fd:0xc2ece9);
        if (star) {
          for(let j=0;j<10;j++) band(22+j*21,1.6,1.012,[0x53c9db,0x8dafff,0xf38f87,0xffd9a1][j%4]);
          mesh.tri([u,h,v],[a,h,b],[x,h+13,z],i%2?0x387996:0x184662);
        } else mesh.tri([u,h,v],[a,h,b],[x,h,z],0x293d49);
        if (!twin && !star && i%5===2) box(u,h/2,v,1,h+3,1,0xc0e8e9);
        if (!twin || i%2) continue;
        // The bays alternate around the octagonal shafts.
        for(let j=0;j<3;j++) {
          const y=18+j*36+(i%4?8:0);
          const bay=(f,k,t)=>point(mix(u,a,f),mix(v,b,f),y+t,k);
          const f=j%2?0.31:0.03;
          windows(mesh,bay(f,1.24,0),bay(f+0.66,1.24,0),24,7,7,0x235281,300);
          for(const end of [f,f+0.66]) windows(mesh,bay(end,1,0),bay(end,1.24,0),24,2,7,0x19394e,300);
          for(const t of [0,24]) mesh.quad(bay(f,1,t),bay(f,1.24,t),bay(f+0.66,1.24,t),bay(f+0.66,1,t),0x557483);
        }
      }
      if (star) {
        box(x,h+19,z,1.5,35,1.5,silver);
        halo(lamps,[x,h+37,z],0xff3421,60);
      }
    }
    if (twin) {
      box(9,8,0,17,1.8,87,0x314460);
      glass(0.4,8.9,0,87,3.2,1,0x4a95c7);
      box(8,12.2,0,16,0.42,87,0x92e4ff);
      for(const z of [-38,-24,-10,10,24,38]) {
        box(3,3.5,z,2.4,7,2.4,silver);
        box(1.7,3.5,z,0.3,7,0.4,0xe0f4ff);
      }
    } else if (star) {
      for(const s of [-1,1]) for(const dir of [-1,1]) {
        const brace=(t,u)=>[1+t*3,14*t,s*15+dir*t*8+u];
        mesh.quad(brace(0,-1),brace(0,1),brace(1,1),brace(1,-1),0xb5c9d3);
      }
      box(6,7,0,12,0.8,36,0x53789a);
      box(0.2,6.7,0,0.6,0.3,36,0x8feaff);
    } else {
      glass(2.4,0,0,27,9,2,0xffdb9e,375);
      for(const z of [-15,-12,12,15]) box(2,5,z,0.65,10,0.8,silver);
      for(const s of [-1,1]) {
        banyan(mesh,4,0,s*23,6,randomSource(12+s));
        box(3,0.52,s*23,5,1,9,0x40504e);
        box(3,1,s*23,5.1,0.15,9.1,gold);
      }
      box(5,9,0,10,0.64,35,silver);
    }
    sign(name,-0.1,twin?7:4,0,16,3.5);
    for(const s of [-1,1]) halo(lamps,[1,6,s*10],gold,60);
  } else if (kind==="coliseum") {
    const cx=37;
    box(cx,4,0,45,8,45,0x432326);
    for(const s of [-1,1]) for(const turn of [false,true]) {
      const face=(u,y,r)=>turn?[cx+u*r,y,s*r]:[cx+s*r,y,u*r];
      windows(mesh,face(-1,0,22.6),face(1,0,22.6),7,18,1,0xffce8e,375);
      for(let i=-12;i<12;i++) {
        const p=(j,h,k=0)=>face(j/12,7+h*21,22+13*h+k);
        mesh.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),i%3?0x925947:0x815042);
        mesh.quad(p(i,0,0.25),p(i+0.22,0,0.25),p(i+0.22,1,0.25),p(i,1,0.25),0xc6936d);
      }
    }
    box(cx,28,0,71,1,71,0xffcc88);
    box(cx,29,0,72,1.5,72,0x91453a);
    box(cx,31,0,57,3,57,0x4c3733);
    for(let j=0;j<6;j++) box(8+j,0.25*j,0,1.2,0.5*j+0.3,41,0x998e81);
    box(12,6,0,8,1,43,0x682f29);
    box(8,5.6,0,0.3,0.3,43,gold);
    for(const z of [-19,-10,10,19]) box(9,3,z,0.9,6,0.9,silver);
    sign(name,7.8,5.8,0,19,4.5);
    for(const z of [-26,26]) {
      box(8,5,z,0.55,10,0.55,silver);
      box(8,6,z,0.7,6,3,0xb02a28);
      halo(lamps,[8,10,z],gold,60);
    }
    for(const z of [-27,-15,15,27]) halo(lamps,[3,27,z],gold,60);
  } else if (kind==="market") {
    const brick=0x9f4330, cream=0xf2cc9c;
    box(18,9,0,26,18,46,brick);
    for(const s of [-1,1]) {
      const z=s*21;
      box(6,10,z,9,20,9,brick);
      for(let y=1;y<20;y+=2) box(6,y,z,9.2,0.52,9.2,cream);
      for(const y of [5,14]) {
        box(1.25,y,z,0.48,5,4,cream);
        glass(0.94,y-2.1,z,3.5,4.2,2,0x754526,375);
      }
      box(6,20,z,10,1,10,cream);
      for(let i=0;i<4;i++) {
        const roof=j=>[6+5*Math.cos(j*Math.PI/2)*Math.SQRT2,20,z+5*Math.sin(j*Math.PI/2)*Math.SQRT2];
        mesh.tri(roof(i+0.5),roof(i+1.5),[6,25,z],i%2?0x40615b:0x234742);
      }
      windows(mesh,[11,2,s*23.1],[30,2,s*23.1],14,5,2,0xae6545,200);
      box(18,17,s*23,26,1,0.8,cream);
    }
    for(let i=-2;i<=2;i++) {
      const z=6.4*i;
      glass(4.9,0,z,5,8,1,0xffcb76,375);
      glass(4.9,10,z,4.8,3,1,0xdb9756,375);
      for(let j=0;j<10;j++) {
        const arc=(k,r)=>[4.84,13+r*Math.sin(k*Math.PI/10),z+r*Math.cos(k*Math.PI/10)];
        mesh.tri(arc(j,2.4),arc(j+1,2.4),[4.84,13,z],0x956038);
        mesh.quad(arc(j,2.4),arc(j,2.8),arc(j+1,2.8),arc(j+1,2.4),cream);
      }
      box(4.7,4.2,z-3,1,8.4,0.8,cream);
    }
    for(const y of [8.4,17.4]) box(4.7,y,0,1.4,0.8,35,cream);
    sign(name,3.8,7.2,0,10,3.2);
  } else if (kind==="blue") {
    const blue=0x3492d7;
    box(11,8,0,13,16,30,blue);
    glass(4.4,0,0,29,4,1,0xffd088,350);
    for(let i=-2;i<=2;i++) box(1.1,8,i*7.3,0.65,16,0.65,blue);
    for(const y of [4,8,12]) {
      box(2.8,y,0,4.4,0.4,30,blue);
      for(const h of [0.35,1.1]) box(0.7,y+h,0,0.14,0.15,30,0x1d292d);
      for(let i=-28;i<=28;i++) {
        const z=i*0.52;
        mesh.quad([0.7,y+0.35,z],[0.7,y+1.1,z],[0.7,y+1.1,z+0.09],[0.7,y+0.35,z+0.09],0x253032);
      }
      for(let i=-3;i<=3;i++) {
        box(4.38,y+1.45,i*4,0.4,2.7,2.6,0x152527);
        glass(4.1,y+0.4,i*4,2.3,2,1,i%3?0x384239:0xffcb7a,375);
      }
    }
    box(2.8,16,0,5,0.66,30,blue);
    sign(name,0.46,2.8,0,6,2.2);
  } else if (kind==="hsbc") {
    // Suspended floors step down on either side of the atrium.
    for(const i of [-1,0,1]) {
      const z=24*i, h=i===0?144:i>0?116:88;
      box(25,h/2+6,z,34,h-12,24,0x223242);
      glass(7.9,12,z,24,h-12,(h-12)/4,0x344961);
      for(const end of [-1,1]) windows(mesh,[8,12,z+12.1*end],[42,12,z+12.1*end],h-12,12,(h-12)/4,0x263e50,300);
      for(let y=12;y<h;y+=28) {
        box(6,y,z,4,1.3,24,silver);
        box(3.9,y-0.6,z,0.2,0.17,24,gold);
        for(const t of [-1,1]) {
          const rail=(s,u)=>[4.2,y+s*8+u,z+t*s*12];
          mesh.quad(rail(0,0),rail(1,0),rail(1,1),rail(0,1),0xc0caca);
        }
      }
    }
    for(const z of [-36,-12,12,36]) for(const x of [4,6,40]) {
      const h=Math.abs(z)===12?150:z<0?94:122;
      box(x,h/2,z,1.4,h,1.7,silver);
      box(x-0.73,h/2,z,0.1,h,0.2,0xe3fbff);
    }
    glass(33,0,0,70,12,1,0xffdb96,375);
    for(const z of [-4,4]) {
      for(const s of [-1,1]) {
        const rail=(t,y)=>[7+20*t,y+12*t,z+s*1.6];
        mesh.quad(rail(0,0),rail(1,0),rail(1,1.5),rail(0,1.5),silver);
      }
      halo(lamps,[7,10,z],gold,70);
    }
    sign(name,3,9,0,16,3);
  } else if (kind==="jardine") {
    box(22,4,0,29,8,39,0x172b32);
    glass(7,0,0,39,8,1,0xf4dbb3,375);
    for(let i=-21;i<=21;i+=7) box(2,4,i,2,8,1.6,silver);
    for(const i of [-1,1]) {
      const a=[21+i*20,8,i*24], b=[21-i*20,8,i*24], c=[21-i*20,8,-i*24];
      windows(mesh,a,b,143,14,52,0x798580,260);
      windows(mesh,b,c,143,17,52,0xa9aba2,260);
    }
    box(21,151,0,40,1.5,48,silver);
    box(21,154,0,30,5,39,0x36424e);
    sign(name,0.8,5,0,14,3);
  } else if (kind==="plaza" || kind==="langham") {
    const plaza=kind==="plaza", h=plaza?238:163;
    const ring=plaza?[[1,-25],[6,-29],[47,-4],[47,4],[6,29],[1,25]]:
      Array.from({length:24},(_,i)=>[19+18*Math.cos(i*Math.PI/12),24*Math.sin(i*Math.PI/12)]);
    for(let i=0;i<ring.length;i++) {
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
      const a=[x,8,z], b=[u,8,v], c=[x,h,z], e=[u,h,v];
      const cols=Math.ceil(Math.hypot(u-x,v-z)/2.3);
      windows(mesh,[x,0,z],[u,0,v],8,cols,1,0xffdfad,375);
      windows(mesh,a,b,h-8,cols,plaza?65:46,plaza?0x51412e:0x15445c,300);
      box(x,h/2,z,0.56,h,0.56,plaza?0xf9bd69:0x9dbabb);
      mesh.tri(c,e,[19,h+(plaza?20:0),0],plaza?0xc59145:0x536768);
    }
    if (plaza) {
      for(const [i,tint] of [0xff7252,0xffda7a,0x58ffbc,0x87c9ff].entries()) {
        box(19,h+24+i*8,0,2,7.8,2,tint);
        halo(lamps,[19,h+24+i*8,0],tint,60);
      }
    } else {
      box(4,8,0,8,16,46,0x333949);
      glass(-0.1,0,0,46,7,1,gold,350);
      for(let i=0;i<5;i++) box(-0.15,8+1.5*i,0,0.24,0.19,46,0x8fe6fb);
    }
    sign(name,-0.36,5,0,16,3.8);
  } else if (kind==="depot") {
    for(const z of [-28,-10,10,28]) {
      box(17,3.5,z,25,7,16,0x713226);
      for(const t of [-1,1]) {
        const p=(x,s)=>[x,11-s*4.3,z+t*s*8.6];
        mesh.quad(p(3,0),p(30,0),p(30,1),p(3,1),t===1?0x554034:0x302926);
        mesh.tri(p(4,0),p(4,1),[4,6.7,z],0x904637);
        box(4,3.4,z+7*t,1,6.8,0.6,0xc97449);
        box(3.9,3.6,z+5*t,0.3,3.4,1.9,0xf8b66d);
        halo(lamps,[3.5,3.6,z+5*t],0xff974b,60);
      }
      box(3.9,2.4,z,0.4,4.8,5,0x162628);
      box(3.9,8,z,0.5,1.3,3,0x39211a);
    }
    for(const s of [-1,1]) {
      box(0.7,1,s*22,1,2,34,0x923d26);
      for(let i=5;i<40;i+=5) box(0.6,1.25,s*i,1.2,2.5,1,0xb66744);
    }
    sign(name,0,2.6,0,12,2.5);
    for(const z of [-19,19]) banyan(mesh,2,0,z,4,randomSource(89));
  } else if (kind==="lui") {
    const cream=0xccae83;
    box(13,8,3,14,16,31,0x5c5145);
    glass(5.9,0,3,31,16,4,0x4e694e,200);
    const arc=i=>[10-10*Math.cos(i*Math.PI/20),-8-10*Math.sin(i*Math.PI/20)];
    const rim=[[0,18],[0,9],[0,0],...Array.from({length:11},(_,i)=>arc(i)),[21,-18]];
    for(let i=1;i<rim.length;i++) {
      const [x,z]=rim[i-1],[u,v]=rim[i];
      if (i<4 || i%2===0) box(x,8.4,z,0.5,16.8,0.5,cream);
      for(let y=4;y<=16;y+=4) {
        const a=[x,y,z], b=[u,y,v];
        mesh.tri(a,b,[13,y,0],0x514736);
        mesh.quad(a,b,[u,y+0.9,v],[x,y+0.9,z],cream);
        mesh.quad([x,y-0.18,z],[u,y-0.18,v],b,a,0xffde9d);
        for(let j=0;j<5;j++) {
          const p=(s,h)=>[mix(x,u,s/5),y+h,mix(z,v,s/5)];
          mesh.quad(p(j,0.22),p(j+0.55,0.22),p(j+0.55,0.7),p(j,0.7),0x6d5943);
        }
      }
    }
    sign(name,-0.1,3.3,4,8,2.1);
    sign("herbs",5.5,1,4,5,2);
  } else {
    const court=kind==="monster", h=court?62:51, n=court?20:12;
    const span=d/n, colors=court?[0x986252,0x898871,0x698981,0x987551]:[0xbab5a3,0x999988,0xa7a7a4];
    box(w-6,h/2,0,12,h,d,0x343b3c);
    glass(w-12.1,6,0,d,h-6,n,0x776453,200);
    for(let i=0;i<n;i++) {
      if (court && i>=7 && i<13) continue;
      const z=(i+0.5-n/2)*span, x=i%3===0?2:0.6, color=colors[Math.floor(i/2)%colors.length];
      const rows=court?19:15;
      glass(x,6,z,span,h-6,rows,color,200);
      for(const t of [-1,1]) {
        const a=z+span*t/2;
        windows(mesh,[x,6,a],[w-12,6,a],h-6,10,rows,0x605851,200);
      }
      box(x-0.16,h/2+3,z-span/2,0.35,h-6,0.33,0xb3a38e);
      box(w/2,h,z,w-1,0.6,span,0x70685a);
      if (i%3===1) box(7,h+1.5,z,6,3,5,0x948b82);
      for(let j=0;j<rows;j+=2) {
        const y=7+(h-6)*j/rows;
        box(x-0.31,y,z+2,0.63,0.73,1.2,0xbbb4a3);
        box(x-0.64,y,z+2,0.05,0.5,0.85,0x444243);
      }
      const entry=!court && (i===5 || i===6);
      glass(entry?7:x,0,z,span,6,1,entry?0xffdc90:0xebaf72,entry?375:350);
      const trade=(court?["laundry","roast","tea","bakery","pharmacy","diner"]:["change","curry","mobile","hotel","tailor","wonton"])[i%6];
      if (!entry) sign(trade,0,3.2,z,span-0.2,1.8);
      if (!entry && i%3===1) signPanel(mesh,trade,(u,v)=>[-1.8*u,5+7*v,z],true);
      halo(lamps,[0,3,z],gold,60);
    }
    if (court) {
      for(let i=-3;i<3;i++) {
        const z=6.5*i+3.25;
        box(4,7.8,z,8,4,6.51,0x222426);
        box(0.1,5.8,z,0.55,0.27,6.51,0x715946);
        if (i%2) box(5,5.68,z,2.6,0.11,0.27,0xd4e1b4);
      }
      for(let i=-3;i<3;i++) {
        const z=6.5*i+3.25;
        glass(33,0,z,6.45,4.2,1,0x92755e,300);
        sign(["laundry","diner","tea","bakery","rice","herbs"][i+3],32.8,3.8,z,6.36,1.8);
        box(33,3.65,z,3,0.2,6.5,0x337363);
        box(32,31,z+3.2,0.23,62,0.26,0xa39a84);
        if (i%2) halo(lamps,[31,3.5,z],gold,60);
      }
      for(const s of [-1,1]) {
        const z=s*19.4;
        windows(mesh,[0,0,z],[34,0,z],5.8,12,1,0x645648,200);
        box(13,5.9,z-1.6*s,26,0.38,3.3,0x344647);
        for(let x=2;x<26;x+=6) box(x,3,z-3*s,0.48,6,0.48,0x988875);
        signPanel(mesh,name,(u,v)=>[1.1+12*u,6+3*v,z-3.31*s]);
        for(let x=2;x<33;x+=4) box(x,30,z-s*0.26,0.32,62,0.4,0x91786a);
        for(let y=6;y<42;y+=6) for(let x=3;x<33;x+=8) {
          box(x,y,z-s*0.6,1.6,0.75,1.1,0xa19684);
          box(x,y,z-s*1.2,1.2,0.52,0.18,0x343b3c);
        }
        box(7,0.57,s*12,6,1,3,0x725542);
        banyan(mesh,7,0.8,s*12,5,randomSource(43));
        box(2,1,s*6,3,2,3,0x466051);
      }
      for(let i=-4;i<=4;i++) box(0.1,0.51,i*4,0.32,1,0.32,0xc3b88a);
    } else {
      box(2,5.7,0,7,0.45,17,gold);
      sign(name,-1.6,5.6,0,17,4.5);
    }
  }
  for(const [data,from] of [[mesh.data,start],[lamps.data,first]]) {
    for(let j=from;j<data.length;j+=8) {
      const u=data[j], v=data[j+2], p=at(u,v);
      data[j]=p.x;
      data[j+2]=p.z;
      data[j+1]+=altitude(road,along+side*v*(1-clamp(data[j+1]/6,0,1)));
    }
  }
}
