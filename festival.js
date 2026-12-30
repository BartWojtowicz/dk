"use strict";

function fireDragon() {
  const mesh = new Mesh();
  const gold = 0xffb52c, fire = 0xff2811, pearl = 0xfff8b4;
  const dot = (x,y,color)=>halo(mesh,[x,y,0],color,90);
  function stroke(color,...path) {
    for(let i=2;i<path.length;i+=2) {
      const x=path[i-2], y=path[i-1], dx=path[i]-x, dy=path[i+1]-y;
      const n = Math.ceil(Math.hypot(dx,dy)/0.55);
      for(let j=0;j<n;j++) dot(x+dx*j/n,y+dy*j/n,color);
    }
  }
  // The head faces the pearl. Keep the horns, jaws and whiskers apart at race speed.
  stroke(gold,-24,8,-30,10,-33,8,-36,8,-38,6,-37,4,-32,5,-29,3,-34,1,-37,2,-35,-1,-30,-1,-25,2);
  stroke(fire,-24,8,-20,4,-21,-1,-25,2,-23,4,-26,5);
  stroke(gold,-25,2,-28,0,-28,-2,-23,1,-21,5);
  stroke(pearl,-29,7,-31,7.6,-30,6.1,-28,6.2,-26,8);
  stroke(pearl,-33,5,-32,3.8,-31.6,5,-31,4,-30.5,4.7);
  stroke(fire,-37,6,-42,6,-44,9,-43,11,-41,10);
  stroke(gold,-35,7,-38,10,-41,12,-44,12);
  stroke(gold,-34,-0.5,-32,-4,-27,-3,-30,-5);
  for(const d of [0,3]) stroke(pearl,-28+d,9,-25+d,13,-24+d,16,-24+d,13,-20+d,13,-18+d,15);
  for(let i=0;i<5;i++) stroke(fire,-26,10-i*2,-20,12-i*2,-17,14-i*2,-19,10-i*2,-23,8-i*2);
  for(let i=0;i<128;i++) {
    const x = -24+i*0.55, y = 6*Math.cos(i*0.104+0.65);
    const r = 3.8-i*0.025;
    dot(x,y+r,gold);
    dot(x,y-r,gold);
    dot(x,y-r*0.59,fire);
    dot(x,y+r*0.74,fire);
    if(i%4===0) {
      stroke(fire,x,y+r,x+2,y+r+2*r/3,x+1,y+r);
      stroke(gold,x,y-r*0.4,x+1.6,y,x+1.2,y+r*0.6);
    }
  }
  stroke(gold,45,2,47,7,51,9,49,6,52,6,46,1,48,-1,44,0);
  for(const x of [-14,19]) {
    stroke(fire,x,-6,x+2,-10,x-3,-12,x-5,-10,x,-9,x-2,-6);
    for(let i=0;i<3;i++) stroke(gold,x-4,-11,x-7,-9-i*1.6,x-8,-10-i*1.6);
  }
  for(let i=0;i<36;i++) {
    const a = i*Math.PI/18;
    dot(-44+2.35*Math.cos(a),0.3+2.35*Math.sin(a),gold);
    dot(-44+1.3*Math.cos(a),0.3+1.3*Math.sin(a),pearl);
  }
  return mesh;
}

const showLength=1380;
const firePalette=[0xffb741,0xff361b,0xb7eaff,0x37ffaf,0x498aff];

function festivalScore(cycle) {
  const rand=randomSource(852+cycle*197), cues=[];
  const gold=0, red=1, silver=2, jade=3, blue=4;
  function add(t,i,kind,height,charge,hue,dz=0) {
    // Leave room for spark drift inside each barge's 90 m clearance.
    const r=kind==="dragon"?charge:Math.min(charge*1.7,(81-Math.abs(dz))/1.07);
    const h=height+(r-charge)*.8;
    cues.push({t,i,kind,h,r,charge,hue,dz});
  }
  const scenes=[0,125,295,475,654,820,1035,1200,showLength];
  for(let scene=0;scene<8;scene++) {
    const start=scenes[scene], end=scenes[scene+1];
    if (scene) {
      for(let j=0;j<3;j++) {
        const i=(scene+j*2)%6;
        add(start-4.1+j*0.52,i,"willow",65+6*j,35+4*j,scene%2?silver:gold);
      }
    }
    let t=start+1, n=0;
    while (t<end-6) {
      const pair=n%3, dir=rand()<0.5?1:-1;
      const lead=pair*2+Number(dir<0), accent=rand()<0.38?jade:silver;
      const height=54+rand()*22, size=32+rand()*15;
      const beat=0.15+rand()*0.26;
      const chase=(j)=>dir>0?j:5-j;
      if (scene<7 && n%7===5) {
        // Break up a long passage with a solo, a reply and a full-width sweep.
        const hue=[gold,red,jade,blue,gold,red,silver][scene];
        const shape=["blossom","fan","crown","comet","lantern","orbit","willow"][scene];
        add(t,lead,shape,height+16,50,hue);
        add(t+1.35,5-lead,"orbit",height,34,accent);
        for(let j=0;j<6;j++) {
          const i=chase(j), delay=beat*(n%2?j:Math.abs(5-2*j));
          add(t+2.7+delay,i,rand()<0.5?"blossom":"willow",height+15,41,hue);
          add(t+3.1+delay,i,"peony",height,18,accent,dir*29);
        }
        t+=6+rand();
      } else if (scene===0) {
        for(let j=0;j<6;j++) {
          const i=chase(j), delay=n%2?j:Math.abs(2.5-j);
          add(t+beat*delay,i,n%3?"blossom":"orbit",height,size,n%2?red:accent);
          if (n%3===0) add(t+beat*delay+0.9,i,"willow",64,40,gold);
        }
        t+=2.6+rand()*2.2;
      } else if (scene===1) {
        for(let j=0;j<3;j++) {
          const i=chase(j*2);
          for(let k=-2;k<=2;k++) add(t+beat*(j*3+Math.abs(k)),i,"fan",39-5*Math.abs(k),16,k?red:gold,k*19);
          add(t+beat*(j*3+2),i+dir,"peony",height,28,n%2?red:gold);
          add(t+beat*j*3+.95,i,"crown",91,43,n%2?gold:silver);
        }
        t+=beat*9+1+rand()*1.7;
      } else if (scene===2) {
        for(let j=0;j<3;j++) {
          const i=(pair*2+2*j+n%2)%6, at=t+j*beat*3;
          add(at,i,"crown",height+16,size+10,n%2?gold:red);
          add(at+1.25,i^1,"blossom",height-9,24,accent);
          for(let k=0;k<5;k++) {
            const a=k*1.257+n;
            add(at+0.65+rand()*0.25,i,"peony",height+13+30*Math.cos(a),13,accent,35*Math.sin(a));
          }
        }
        t+=4+rand()*1.6;
      } else if (scene===3) {
        for(let j=0;j<6;j++) {
          const i=chase(j), at=t+j*(0.38+beat);
          for(const d of [-1,1]) add(at,i,"comet",36+14*Math.sin(n+j),23,d>0?blue:silver,d*46);
          if ((j+n)%3===0) add(at+0.5,i,"orbit",height,size,blue);
        }
        t+=3.8+rand()*1.8;
      } else if (scene===4) {
        for(let j=0;j<6;j++) {
          const i=chase(j);
          for(const d of [-1,1]) add(t+j*beat,i,"lantern",37+7*((j+n)%2),13,red,d*29);
          if (j%2===n%2) add(t+j*beat+1.3,i,"ingot",height+7,42,gold);
        }
        t+=3.6+rand()*1.9;
      } else if (scene===5) {
        const parade=n===0 || n===38;
        for(let j=0;j<6;j++) {
          const i=chase(j), at=t+j*(parade?1.45:beat);
          if (parade) add(at,i,"dragon",61+9*Math.sin(j),dir,gold);
          else add(at,i,n%3?"peony":"willow",height,size,n%2?gold:accent);
          add(at+1,i,"orbit",44,23,red,dir*37);
        }
        t+=parade?12:2.8+rand()*2;
      } else if (scene===6) {
        for(let j=0;j<3;j++) {
          const i=chase((pair+j*2)%6);
          add(t+j*(1+beat),i,"willow",height+22,56,silver);
          add(t+j*(1+beat)+0.86,i^1,"willow",height,36,silver);
        }
        t+=4.4+rand()*2.2;
      } else {
        const rush=(t-start)/(end-start);
        for(let j=0;j<6;j++) {
          const i=chase(j);
          add(t+beat*(j%3),i,"crown",54+17*(j%3),size+9,j%2?gold:accent);
          if (rush>0.6) add(t+1.1+j*0.1,i,"peony",38,26,red,dir*38);
        }
        t+=(4.3+rand())*(1-0.8*rush);
      }
      n++;
    }
  }
  for(let i=0;i<6;i++) {
    add(1374.2+Math.abs(2.5-i)*.18,i,"crown",116,47,silver);
    add(1375,i,"willow",92,68,gold);
    add(1375.8,i,"peony",58,28,red);
  }
  return cues.sort((a,b)=>a.t-b.t);
}

function harbourShow(gfx) {
  const rand = randomSource(88), tau = Math.PI*2;
  const dragon = gfx.upload(fireDragon());
  const deck = new Mesh(), glints=new Mesh();
  for (const [x,z] of barges) {
    halo(glints,[x,0,z],0xff6a28,85);
    deck.box(x,-1.7,z,8,1.4,22,0x263036);
    for(const d of [-10,10]) deck.box(x,-0.6,z+d,0.5,0.8,0.5,0xff682f);
  }
  const fleet = gfx.upload(deck), reflections=gfx.upload(glints);

  // The patterned shells open along the harbour so both shores see the design.
  function shell(count,shape,tail=1) {
    const mesh = new Mesh();
    for(let i=0;i<count;i++) {
      const v=shape(i*tau/count,i);
      const edge=(side,t)=>[...v,110+side,t*tail];
      const shade=rgb(0xffffff,0.68+rand()*0.48);
      const n=Math.min(5,Math.ceil(tail*4));
      for(let j=0;j<n;j++) mesh.quad(edge(-1,j/n),edge(1,j/n),edge(1,(j+1)/n),edge(-1,(j+1)/n),shade);
      halo(mesh,v,shade,115);
    }
    return gfx.upload(mesh);
  }
  function star(_,i) {
    const y=2*rand()-1, a=rand()*tau, r=Math.sqrt(1-y*y);
    const v=i%5 ? 0.88+rand()*0.18 : 0.52;
    return [v*r*Math.sin(a),v*y,v*r*Math.cos(a)];
  }
  const crown=shell(260,star,1.18), peony=shell(108,star,0.85);
  const willow=shell(152,(a,i)=>{
    const r=0.52+rand()*0.47;
    return [r*Math.cos(a),0.29+0.58*(1-r)+0.24*Math.sin(i*37),r*Math.sin(a)];
  },1.65);
  const blossom=shell(216,a=>{
    const r=0.72+0.28*Math.cos(5*a);
    return [0.09*Math.sin(10*a),r*Math.cos(a),r*Math.sin(a)];
  },0.19);
  const orbit=shell(192,(a,i)=>{
    const tilt=i%2 ? 0.55 : -0.55;
    return [0.26*Math.sin(a),0.4*Math.cos(a)+tilt*Math.sin(a),Math.sin(a)];
  },0.15);
  const rocket=new Mesh();
  halo(rocket,[0,0,0],0xffffcb,60);
  for(const x of [-0.24,0,0.24]) rocket.tri([x-0.16,0,0],[x+0.16,0,0],[x,-14+rand()*5,0],0xffb757);
  const launch=gfx.upload(rocket);
  const fan=shell(54,a=>[0,Math.abs(Math.cos(a)),0.9*Math.sin(a)],1.2);
  const comet=shell(28,()=>[rand()*0.18,0.72+rand()*0.28,rand()*0.17],1.3);
  const lantern=shell(88,(a,i)=>[0,Math.cos(a),0.72*Math.sin(a)*(1-i%4*0.22)],0.16);
  const ingot=shell(124,a=>[0,0.34*Math.cos(a)+0.4*Math.sin(a)**2,Math.sin(a)*(0.82+0.2*Math.cos(a))],0.13);
  const models={crown,peony,willow,blossom,orbit,fan,comet,lantern,ingot};
  const colours=firePalette.map(c=>{
    const glow=new Mesh();
    halo(glow,[0,0,0],c,70);
    halo(glow,[0,0,0],c,80);
    return gfx.upload(glow);
  });
  let cycle,cues,first,previous,time,t;
  function prepare(camera,car) {
    time=car.showTime ?? car.time+184;
    const round=Math.floor(time/showLength);
    t=time%showLength;
    if (round!==cycle || t<previous) {
      if (round!==cycle) cues=festivalScore(round);
      cycle=round;
      first=0;
      previous=t;
    }
    while(first<cues.length && cues[first].t<t-6) first++;
    // Light the water and buildings in the frame that opens the shell.
    car.flash=null;
    for(let k=first;k<cues.length && cues[k].t<=t;k++) {
      const {t:at,i,kind,charge,hue,dz}=cues[k];
      const age=t-at;
      if (age>=1/1.7 || kind==="dragon") continue;
      const [x,z]=barges[i];
      const range=Math.hypot(x-camera.eye[0],z-camera.eye[2]);
      const flash=(1-age*1.7)*charge*0.97*clamp((1550-range)/980,0,1)/60;
      if (flash>(car.flash?.[2]??0)) car.flash=[x,z+dz,flash,hue];
    }
  }

  function draw(camera,car,visible) {
    gfx.draw(fleet,[0,0,0],[0,0,0],1,0.0016);
    gfx.draw(reflections,[0,0,0],[0,0,0],0.65,0.002,true);
    for(let k=first;k<cues.length && cues[k].t<t+1;k++) {
      const {t:at,i,kind,h,r,charge,hue,dz}=cues[k];
      const [x,z]=barges[i], age=t-at;
      const range=Math.hypot(x-camera.eye[0],z-camera.eye[2]);
      const strength=0.97*clamp((1550-range)/980,0,1);
      if (!strength) continue;
      const dragonPass=kind==="dragon", life=dragonPass?5:kind==="willow"?4.6:3;
      const delay=range/343;
      if (!dragonPass && charge>=22 && previous<at+delay && t>=at+delay && car.showTime!==undefined) {
        sound.boom(car,x,z,range,charge);
      }
      if (!visible(x,z,96)) continue;
      if (dragonPass) {
        if (age>=0 && age<life) {
          const u=Math.sin(age*Math.PI/2.5);
          gfx.draw(dragon,[x,h+7*Math.sin(age*2),z+26*u*r],[r*Math.PI/2,time,0],
            strength*Math.min(1,age*2,(life-age)*2),0,true);
        }
        continue;
      }
      if (age<0) {
        const u=1+age;
        gfx.draw(launch,[x,h*u*(1.38-0.38*u),z+dz*u],[0,-Math.atan2(dz,h),0],strength*u,0,true);
        continue;
      }
      const p=[x,h,z+dz];
      if (age<life) {
        const fade=strength*Math.min(1,(life-age)*1.25);
        gfx.draw(models[kind],p,[age,r,hue],fade,0,true);
        if (kind==="crown" && age>.38 && age<2.1) {
          gfx.draw(peony,p,[age-.38,r*.46,hue===0?1:0],fade*Math.min(1,2.1-age),0,true);
        }
        gfx.draw(colours[hue],p,[0,r*(0.6+Math.min(1,age)),0],fade/(1+age*1.35),0,true);
      }
      if (range<640 && r>25) {
        const fog=strength*(1-age/6)*(0.19+0.32*clamp(1-age,0,1));
        gfx.draw(colours[hue],[x+age*2,h+age*1.4,z+dz+age*4],[0,r*(0.6+age*0.22),0],fog,0);
      }
    }
    previous=t;
  }
  return {prepare,draw};
}
