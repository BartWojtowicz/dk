"use strict";

// The ship sits in a dry berth between the promenade and the seawall.
function fireboat(mesh,lamps,{x,z,name}) {
  mesh.box(x,-1,z,27,3,78,0x44484a);
  mesh.box(x+23,0,z,22,0.6,76,0x817567);
  for(let i=-3;i<=3;i++) {
    mesh.box(x+23,0.34,z+i*11,22,0.06,0.21,0xba9c72);
    if (Math.abs(i)>1) palm(mesh,lamps,x+26,z+i*11,6.1);
  }
  const stations=[[-27,2],[-24,4],[-14,5],[13,5],[21,4],[26,2],[29,0]];
  for(const side of [-1,1]) {
    const hull=(i,r,h)=>[x+side*stations[i][1]*r,h+Math.max(0,i-3)*0.43,z+stations[i][0]];
    for(let i=1;i<stations.length;i++) {
      const strip=(a,b,h,k,c)=>mesh.quad(hull(i-1,a,h),hull(i,a,h),hull(i,b,k),hull(i-1,b,k),c);
      strip(0.55,0.96,0.4,2.1,0x78211d);
      strip(0.96,1,2.1,4.7,0x161b22);
      strip(1,1.02,4.7,4.98,0xffd0a6);
      strip(1.02,0,4.98,4.98,0x746556);
      strip(1,1,5.8,5.91,0xd3cdbf);
    }
    for(let j=-23;j<=18;j+=3) mesh.box(x+side*4.86,5.42,z+j,0.09,0.96,0.09,0xe5ddd7);
    for(let j=-17;j<=14;j+=4) mesh.box(x+side*4.93,3.8,z+j,0.22,0.61,0.6,0xffda8c);
    for(let i=-26;i<=26;i+=13) halo(lamps,[x+side*6,2,z+i],0xff9134,60);
    signPanel(mesh,name,(u,v)=>[x+side*12,1+v*3,z+side*(u-0.5)*9]);
  }
  for(const [a,b,y,h,mid] of [[8,29,6.3,2.7,-2],[7,10,9,3,6],[8,7,11.5,2.1,6]]) {
    mesh.box(x,y,z+mid,a,h,b,0xe3d6ae);
    mesh.box(x,y+h/2,z+mid,a+0.6,0.27,b+0.6,0x9d2015);
    for(const dir of [-1,1]) for(let i=1;i<b-1;i+=1.7) mesh.box(x+dir*a/2,y,z+mid+i-b/2,0.13,0.94,1.1,0x182c3f);
  }
  mesh.box(x,10,z-5,3.7,6,3.7,0xb8200e);
  mesh.box(x,13,z-5,4,0.8,4,0x1d1b19);
  mesh.box(x,13,z+2,0.25,14,0.26,0xf7deab);
  for(const y of [15,17,19]) mesh.box(x,y,z+2,4,0.18,0.2,0xcac0a6);
  halo(lamps,[x,20,z+2],0xff3316,60);
  for(const i of [-17,16]) {
    mesh.box(x,7.1,z+i,0.74,4.4,0.74,0xc12815);
    mesh.box(x,9.3,z+i,2,0.5,0.51,0xff391e);
  }
}

function taikooSquare(mesh,lamps,{x,z,name}) {
  const rand=randomSource(962);
  mesh.box(x,0,z,91,0.35,145,0x314335);
  for(let i=-1;i<=1;i++) {
    const u=x+i*26;
    mesh.box(u,0.2,z,11,0.28,114,0x878578);
    mesh.box(u,0.38,z,9,0.15,112,0x1d4248);
    for(const side of [-1,1]) {
      mesh.box(u+side*5,0.52,z,0.16,0.08,111,0xf8d49a);
      for(let j=-48;j<=48;j+=16) {
        const a=u+side*8.6;
        banyan(mesh,a,0,z+j,3.4+rand()*2.2,rand);
        halo(lamps,[a,1,z+j],0x8be4c4,60);
      }
    }
  }
  // The garden walkway sweeps around the pools towards the glass bridge.
  const path=(i,d,h)=>[x+41+6*Math.cos(i*Math.PI/12)+d,h,z+i*5.6];
  for(let i=-12;i<12;i++) {
    mesh.quad(path(i,-2,4),path(i+1,-2,4),path(i+1,2,4),path(i,2,4),0x6d8984);
    for(const side of [-2,2]) {
      mesh.quad(path(i,side,4),path(i+1,side,4),path(i+1,side,4.21),path(i,side,4.21),0xffd088);
      if (i%2===0) mesh.box(...path(i,side,2),0.16,4,0.16,0x9a987b);
    }
  }
  mesh.box(x+49,2.2,z-26,1,4.4,11,0x2a3735);
  signPanel(mesh,name,(u,v)=>[x+49.55,0.73+v*3.46,z-26+(u-0.5)*10.7]);
}

// Leave the western mouth clear for the Hung Hom ferry.
function typhoonShelter(mesh,lamps) {
  const rand=randomSource(546);
  for(let i=0;i<12;i++) {
    const x=-171-rand()*54, z=1564+i*17;
    const at=(u,h,v)=>[x+u,h-2.1,z+v+u*0.3];
    for(const dir of [-1,1]) {
      const rail=(u,v,h)=>at(u,h,v*dir);
      mesh.quad(rail(-6,1.5,0),rail(6,1.5,0),rail(6,2,1.5),rail(-6,2,1.5),i%3?0x346460:0xa44121);
      mesh.tri(rail(6,1.5,0),rail(6,2,1.5),rail(9,0,2.1),0xd09559);
      mesh.quad(rail(-6,2,1.5),rail(6,2,1.5),rail(6,0,1.5),rail(-6,0,1.5),0xab8b61);
      for(const u of [-4,3]) mesh.box(...rail(u,1.7,2.45),0.1,2,0.1,0x806454);
      mesh.quad(rail(-5,2,3.3),rail(4,2,3.3),rail(4,0,4),rail(-5,0,4),i%2?0xa35f33:0x316a69);
    }
    const top=i%3?7.5:10;
    mesh.box(...at(-4,3,0),0.13,(top-3)*2,0.13,0x98aba6);
    mesh.box(...at(-4,top,0),0.21,0.25,0.21,0xffde9d);
    halo(lamps,at(-4,top,0),0xffde9d,60);
    halo(lamps,at(3,3,0),i%2?0xff5124:0xffd18c,60);
  }
  for(let i=0;i<10;i++) {
    mesh.box(-263,-1.7,1555+22*i,9,3,22,0x3e494e);
    mesh.box(-263,0.4,1555+22*i,0.19,1.8,0.19,0xcac4ae);
    halo(lamps,[-263,1.32,1555+22*i],0xffb856,60);
  }
}

function peakLookout(mesh,lamps,{x,z,name}) {
  mesh.box(x-4,-9,z,40,19,55,0x514c45);
  mesh.box(x-4,0.94,z,40,0.32,55,0xb19b7c);
  mesh.box(x,4.35,z,23,6.6,42,0x8b7b63);
  const front=x-11.6;
  for(let i=-4;i<=4;i++) {
    const v=z+i*4.5;
    const arch=t=>[front,4.4+1.62*Math.sin(t),v+1.62*Math.cos(t)];
    windows(mesh,[front,1.35,v-1.62],[front,1.35,v+1.62],3.05,3,1,0xd9904a,375);
    for(let j=0;j<8;j++) mesh.tri([front,4.4,v],arch(j*Math.PI/8),arch((j+1)*Math.PI/8),j%2?0xffc777:0xd98b41);
    mesh.box(front-0.1,3.98,v,0.26,5.4,0.13,0x463929);
    mesh.box(front-0.1,4.4,v,0.28,0.18,3.4,0x463929);
    mesh.box(front-4,3.45,v,0.25,4.9,0.25,0x57372c);
    halo(lamps,[front-4,5.3,v],0xff8a36);
  }
  mesh.box(front-2,5.95,z,5.2,0.4,40,0x692b1e);
  mesh.box(front-4.64,5.9,z,0.1,0.16,40,0xffcb76);
  signPanel(mesh,name,(u,v)=>[front-4.75,5.6+v*3.2,z+(0.5-u)*9]);
  for(const s of [-1,1]) {
    const end=z+s*21.1;
    windows(mesh,[x-9,2,end],[x+9,2,end],4,6,1,0xc17c44,375);
    mesh.tri([x-12,7,end],[x+12,7,end],[x,13,end],0xa09174);
    const roof=(u,v)=>[x+s*u*13.4,13.2-u*6,z+v*22,4250+v*15,u*29];
    mesh.quad(roof(0,-1),roof(0,1),roof(1,1),roof(1,-1),0xbc4d2a);
    mesh.box(x,12.6,z+s*13,1.7,6,2.1,0x886550);
    mesh.box(x,15.7,z+s*13,2.1,0.36,2.5,0xe5bb85);
    for(const v of [10,17,24]) {
      mesh.box(x-20,1.54,z+s*v,4,0.9,5,0x654032);
      banyan(mesh,x-20,1.96,z+s*v,3.3,randomSource(438+v),4);
      halo(lamps,[x-22,2.1,z+s*v],0xff8134,60);
    }
  }
  for(let i=0;i<5;i++) mesh.box(x-24-i*0.7,0.86-i*0.2,z,1.5,0.38,12,0xb09776);
}

function lionsPavilion(mesh,lamps,{x,z,name}) {
  mesh.box(x,-11,z,32,23,32,0x695f51);
  mesh.box(x,0.5,z,33,0.4,33,0xc4b49b);
  for(const d of [-1,1]) {
    mesh.box(x+16*d,1.59,z,0.39,0.31,32,0xc5b394);
    mesh.box(x,1.59,z+16*d,32,0.31,0.39,0xc5b394);
  }
  for(const d of [-1,1]) for(let i=-15;i<=15;i+=3) {
    for(const [u,v] of [[i,16*d],[16*d,i]]) {
      mesh.box(x+u,1.2,z+v,0.43,1.51,0.43,0xbbac8d);
      mesh.box(x+u,1.99,z+v,0.51,0.21,0.51,0xffd48d);
    }
  }
  // The roof corners curl up at the end of each run of tiles.
  const rim=(i,r,h)=>[x+r*Math.cos(i*Math.PI/4),h,z+r*Math.sin(i*Math.PI/4)];
  for(let i=0;i<8;i++) {
    mesh.box(...rim(i,7,4.9),0.66,8.5,0.66,0xbb2418);
    mesh.quad(rim(i,7,7),rim(i+1,7,7),rim(i+1,7,8.3),rim(i,7,8.3),0x98211c);
    mesh.quad(rim(i,4,9),rim(i+1,4,9),rim(i+1,4,13),rim(i,4,13),0x8e291c);
    mesh.box(...rim(i,9,8.36),0.09,2.4,0.09,0xcc933e);
    for(const y of [1,6.4,7.3]) mesh.box(...rim(i,7,y),0.95,0.39,0.95,0xe8a557);
    mesh.box(...rim(i,9,6.65),0.84,1.45,0.84,0xff5523);
    halo(lamps,rim(i,9,6.52),0xff7228,60);
    for(const [r,h,t] of [[10.8,7.8,5],[6.3,11.8,4]]) {
      const tile=(j,k)=>rim(i+j,r*k,h+t*(1-k)**2+1.26*(j*2-1)**4*k**3);
      for(let j=0;j<8;j++) {
        const a=j/8,b=(j+1)/8;
        for(const k of [0,0.5]) mesh.quad(tile(a,k),tile(b,k),tile(b,k+0.5),tile(a,k+0.5),j%2?0x236e60:0x43917a);
        const trim=u=>{const [x,y,z]=tile(u,1);return [x,y-0.37,z]};
        mesh.quad(trim(a),trim(b),tile(b,1),tile(a,1),0xffca65);
      }
    }
  }
  mesh.box(x,16,z,0.66,2.5,0.66,0xf5c181);
  signPanel(mesh,name,(u,v)=>[x+5+u*4,5.2+v*2.7,z+9-u*4]);
}
