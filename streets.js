"use strict";

function walkway(mesh,a,b,ha,hb,sea,open=false,trail=false,shops=false) {
  const at = (p,w,y)=>[p.x+w*p.nx,y,p.z+w*p.nz];
  const slab = (p,w,h)=>[...at(p,w,h),18,0];
  const strip = (w,y,u,v,c)=>mesh.quad(at(a,w,y),at(b,w,y),at(b,u,v),at(a,u,v),c);
  if (trail) {
    for(const d of [0,pavement/2]) {
      const strip=(p,w)=>slab(p,w,kerb*(1-w/pavement));
      mesh.quad(strip(a,d),strip(a,d+pavement/2),strip(b,d+pavement/2),strip(b,d),[0,-4,0]);
    }
    strip(0,-29,0,0.42,0x423e31);
    strip(0,0.42,-0.65,0.58,0x676044);
    return;
  }
  mesh.quad(at(a,pavement,0),at(b,pavement,0),at(b,pavement,hb),at(a,pavement,ha),0xbeb9a3);
  mesh.quad(slab(a,pavement,ha),slab(b,pavement,hb),slab(b,pavement-1.6,kerb),slab(a,pavement-1.6,kerb),0);
  mesh.quad(slab(a,pavement-1.6,kerb),slab(b,pavement-1.6,kerb),slab(b,0,kerb),slab(a,0,kerb),0);
  if (open) return;
  strip(0,-29,0,kerb,0x1d2829);
  const top=sea?0.57:shops?0.22:0.72;
  strip(0,kerb,0,top,0x243339);
  strip(0,top,0,top+(sea?0.07:0.04),sea?0x80cec4:0x938776);
}

// Offset the paving grid from the fan at exposed crossings and on the summit.
function foundation(mesh,node,road) {
  const stone=road.temple;
  const dir=node===road.a?1:-1;
  const slab=(s,d)=>{
    const x=node.x+road.ux*s*dir+road.uz*d,z=node.z+road.uz*s*dir-road.ux*d;
    return stone?[x,-0.032,z,6400+x*0.52,z*0.52]:[x,-0.032,z,2.1,0];
  };
  const extent=node.trim+1;
  const w=road.width+(stone?0:pavement);
  for(let j=0;j<extent;j+=2.4) {
    const k=Math.min(extent,j+2.4);
    for(let i=-w;i<w;i+=2.4) {
      const t=Math.min(w,i+2.4);
      mesh.quad(slab(j,i),slab(j,t),slab(k,t),slab(k,i),stone?0x857867:road.trail?[0,-4,0]:0);
    }
  }
}

function bendMesh(node) {
  const mesh=new Mesh(), road=node.roads[0];
  const [left,right]=node.corners[0][0]===road.rightEnd?node.corners:[node.corners[1],node.corners[0]];
  const n=left.length-1, width=road.width;
  const turn=wrapAngle(node.roads[1].yaw-road.yaw);
  const outside=turn>0?left:right;
  const spacing=width<8?42:32;
  const straight=road.length-road.a.trim-node.trim;
  const between=(p,q,t)=>({
    x:mix(p.x,q.x,t),z:mix(p.z,q.z,t),nx:mix(p.nx,q.nx,t),nz:mix(p.nz,q.nz,t)
  });
  const run=Math.round((straight+2*node.trim)/spacing)*spacing-straight;
  for(let i=0;i<n;i++) {
    const a=left[i],b=left[i+1];
    const axis=[width,node.trail?-4:-2.3,Math.atan2(b.x-a.x,b.z-a.z)];
    // Keep triangles short where a bend passes through the camera's near plane.
    const slices=Math.ceil(Math.max(distance(a,b),distance(right[n-i],right[n-i-1]))/1.5);
    const point=(p,q,k,u)=>{
      const x=mix(p.x+pavement*p.nx,q.x+pavement*q.nx,u);
      const z=mix(p.z+pavement*p.nz,q.z+pavement*q.nz,u);
      return road.temple?[x,0,z,6400+x*0.52,z*0.52]:[x,0,z,(2*u-1)*width,spacing/2-7+straight+run*(i+k/slices)/n];
    };
    let l=a,r=right[n-i];
    for(let j=1;j<=slices;j++) {
      const t=j/slices;
      const nextL=between(a,b,t),nextR=between(right[n-i],right[n-i-1],t);
      for(let k=0;k<6;k++) {
        const u=k/6,v=(k+1)/6;
        mesh.quad(point(l,r,j-1,u),point(nextL,nextR,j,u),point(nextL,nextR,j,v),point(l,r,j-1,v),road.temple?0x857867:axis);
      }
      walkway(mesh,l,nextL,kerb,kerb,false,false,node.trail);
      walkway(mesh,nextR,r,kerb,kerb,false,false,node.trail);
      l=nextL;
      r=nextR;
    }
    for(const arc of node.corners) {
      const p=arc[i],q=arc[i+1];
      const rail=(v,h)=>[v.x,h,v.z];
      const h=road.temple?1.14:0.89;
      mesh.quad(rail(p,h),rail(q,h),rail(q,h+0.19),rail(p,h+0.19),road.temple?0xe2c697:node.trail?0x96673b:0x9cadbd);
      if (outside===arc && Math.abs(turn)>0.51 && !road.temple && (i===4 || i===8)) {
        const dir=i===4?-1:1;
        const sign=(t,h,d=0)=>{
          const u=dir*(0.6*t+0.8*d),v=0.8*t-0.6*d-0.9;
          return [p.x+u*p.nz+v*p.nx,h,p.z-u*p.nx+v*p.nz];
        };
        mesh.box(...sign(0,1.52),0.14,1.45,0.14,0x939184);
        mesh.quad(sign(-1,1.55),sign(1,1.55),sign(1,3.55),sign(-1,3.55),0x11161a);
        for(const y of [1.73,3.37]) mesh.quad(sign(-0.88,y,-0.04),sign(-0.12,y,-0.04),sign(0.94,2.55,-0.04),sign(0.18,2.55,-0.04),0xffbd3d);
      }
      if (i%2===0) {
        mesh.box(...rail(p,h/2),0.23,h,0.23,road.temple?0xc3ac88:0x56514a);
        mesh.box(...rail(p,h+0.24),0.29,0.22,0.29,0xffcf73);
      }
    }
  }
  if (road.temple || road.trail || node.trim>36) for(const r of node.roads) foundation(mesh,node,r);
  const d=mesh.data;
  for(let i=0;i<d.length;i+=8) d[i+1]+=(d[i]-node.x)*node.gx+(d[i+2]-node.z)*node.gz;
  return mesh;
}

function junction(node) {
  if (node.gx!==undefined) return bendMesh(node);
  const mesh = new Mesh();
  const {trail}=node;
  const court=node.roads.some(r=>r.temple || r.procession);
  const granite=node.roads.some(r=>r.procession);
  const surface=granite?0x645c4f:court?0x857867:trail?[0,-4,0]:0;
  const floor = (p,t)=>{
    const x=mix(node.x,p.x+pavement*p.nx,t), z=mix(node.z,p.z+pavement*p.nz,t);
    return court?[x,0,z,6400+x*0.52,z*0.52]:[x,0,z,2.1,0];
  };
  function sector(a,b) {
    const spans=Math.ceil(node.trim/(court?0.82:1.6));
    for(let j=0;j<spans;j++) {
      const f=j/spans, g=(j+1)/spans;
      mesh.quad(floor(a,f),floor(b,f),floor(b,g),floor(a,g),surface);
    }
  }
  for(const arc of node.corners) {
    for(let i=1;i<arc.length;i++) {
      const a=arc[i-1], b=arc[i];
      sector(a,b);
      walkway(mesh,a,b,kerb,kerb,false,false,trail);
      if (court) {
        mesh.quad([a.x,1.14,a.z],[b.x,1.14,b.z],[b.x,1.34,b.z],[a.x,1.34,a.z],0xe2c697);
        if (i%3===0) {
          mesh.box(b.x,0.8,b.z,0.54,1.59,0.54,0xc3ac88);
          mesh.box(b.x,1.61,b.z,0.61,0.2,0.61,0xffcb70);
        }
      }
    }
  }
  for(const r of node.roads) {
    const a=node===r.a?r.leftStart:r.rightEnd, b=node===r.a?r.rightStart:r.leftEnd;
    if (r.temple || r.coast || node.trim>=40) foundation(mesh,node,r);
    let p=a;
    for(let i=1;i<=5;i++) {
      const q={x:mix(a.x,b.x,i/5),z:mix(a.z,b.z,i/5),nx:mix(a.nx,b.nx,i/5),nz:mix(a.nz,b.nz,i/5)};
      sector(p,q);
      p=q;
    }
  }
  const tracks=node.tracks;
  if (tracks.length===2) for(const road of tracks) {
    const t={road,to:node,tram:true,next:tracks.find(r=>r!==road)};
    tramway(mesh,-node.trim,node.trim,s=>{
      t.s=road.length+s;
      trafficPose(t);
      return (x,y)=>[t.x+Math.cos(t.yaw)*x,y,t.z-Math.sin(t.yaw)*x];
    });
  }
  if (node.roads.length===2 || node.roads.every(r=>r.west)) return mesh;
  if (node.guide) {
    const stripe=(t,d)=>{
      const {x,z}=node.guide.point(t,d);
      return [x,0.035,z];
    };
    for(let i=0;i<16;i+=2) {
      const a=i/16,b=(i+1)/16;
      mesh.quad(stripe(a,1.56),stripe(a,1.78),stripe(b,1.78),stripe(b,1.56),0xf7e5a5);
    }
  }
  const box = (x,z)=>[node.x+x,0.02,node.z+z];
  for(let i=-6;i<=6;i+=2) for(const dir of [-1,1]) {
    const x = 7-Math.abs(i);
    mesh.quad(box(i-x,dir*(i+x)),box(i+x,dir*(i-x)),box(i+x+0.14,dir*(i-x)),box(i-x+0.14,dir*(i+x)),0xa07122);
  }
  return mesh;
}

function tunnel(mesh,lamps,point,start,end,wall,name) {
  start+=tunnelCut;
  end-=tunnelCut;
  const west=name==="Western Harbour Crossing";
  const east=name==="Eastern Harbour Crossing";
  const stripe=west?0x2353a3:east?0xba5725:0x137769;
  const exitLight=west?0x99deff:east?0xffab5f:0x77ffd4;
  const panel = (s,t,x,y,u,v,color)=>mesh.quad(point(s,x,y),point(t,x,y),point(t,u,v),point(s,u,v),color);
  for(const d of [-1,1]) for(let m=100;m<end-start-24;m+=200) {
    const s=d===1?end-m:start+m;
    const board=(u,v)=>point(s,d*(6*u-9),5+3*v);
    signPanel(mesh,m+" m",board);
    if (east && m===300) {
      for(const x of [-0.12,1.04]) {
        mesh.quad(board(x,0),board(x+0.08,0),board(x+0.08,1),board(x,1),0xffbd47);
      }
    }
    const back=(u,v)=>point(s+d*0.16,d*(6*u-9),5+3*v);
    mesh.quad(back(0,0),back(0,1),back(1,1),back(1,0),0x212933);
    mesh.quad(board(0,1),board(1,1),board(1,1.08),board(0,1.08),exitLight);
  }
  for(let s=start;s<end;s+=8) {
    const t=Math.min(s+8,end);
    panel(s,t,-wall+2.9,8.52,wall-2.9,8.52,0x1d1b20);
    for(let i=s;i<t;i+=2) for(let x=-12.3;x<12;x+=4.1)
      panel(i,Math.min(i+2,t),x,8.4,x+4.1,8.4,0x211e21);
    for(const dir of [-1,1]) {
      const w=wall*dir;
      for(let i=s;i<t;i+=2) {
        const j=Math.min(i+2,t);
        const tile=(u,h)=>[...point(u,w,h),3800+((s-start)%256+u-s)*0.875,h*2];
        mesh.quad(tile(i,0.6),tile(j,0.6),tile(j,5.4),tile(i,5.4),west?0x636e76:0x807567);
        panel(i,j,w,5.4,w-dir*3,8.4,0x4a4140);
      }
      panel(s,t,w-dir*0.04,1.9,w-dir*0.04,2.4,stripe);
      if ((s-start)%(west?80:east?56:64)===16 && s+6<end) {
        const face=(u,y,d=0.14)=>point(s+dir*u,w-dir*d,y);
        const span=west?4:east?3:2;
        mesh.quad(face(0,0.75),face(span,0.75),face(span,3.9),face(0,3.9),0x142229);
        for(const x of [0,span]) {
          mesh.quad(face(x,0.75),face(x,3.9),face(x,3.9,0.45),face(x,0.75,0.45),0x526266);
          mesh.quad(face(x,0.75,0.45),face(x,3.9,0.45),face(x+0.12,3.9,0.45),face(x+0.12,0.75,0.45),0x8c9996);
        }
        mesh.quad(face(0.26,0.78,0.16),face(span-0.18,0.78,0.16),face(span-0.18,3.52,0.16),face(0.26,3.52,0.16),0x254244);
        mesh.quad(face(0,3.8),face(span,3.8),face(span,4.08),face(0,4.08),exitLight);
        for(const y of [1.4,2.2,3]) panel(s+3,s+5,w-dir*0.18,y,w-dir*0.18,y+0.22,0xff833a);
        halo(lamps,face(1,3.94),0x77ffd4,60);
      }
      panel(s,t,w-dir*0.04,2.58,w-dir*0.04,2.67,0xffd898);
      panel(s,t,w-dir*0.04,0.7,w-dir*0.04,1.24,0x353639);
      panel(s,s+0.12,w-dir*0.06,0.6,w-dir*0.06,5.42,0x302a29);
      panel(s,t,dir*6,8.26,dir*6.6,8.26,0x100e10);
      const remaining=Math.min(s-start,end-s);
      const portal=remaining<76;
      if (east && remaining<300) {
        const height=0.15+0.65*(1-remaining/300);
        panel(s,t,w-dir*0.09,3.8,w-dir*0.09,3.8+height,portal?0xffe6bc:0xf89749);
      }
      panel(s,Math.max(s,t-0.8),dir*6.13,8.21,dir*6.48,8.21,portal?exitLight:0xffe6a8);
      halo(lamps,point(s,dir*6.3,8),portal?exitLight:0xffbf6c,60);
      halo(lamps,point(s,w-dir*0.12,1.1),0xffb856);
    }
  }
  for(const d of [-1,1]) {
    const mouth=d>0?start:end;
    const at=(x,y,z=0)=>point(mouth+d*z,d*x,y);
    const face=(x,y,u,v,z,c)=>mesh.quad(at(x,y,z),at(u,y,z),at(u,v,z),at(x,v,z),c);
    const edge=(x,y,u,v,z,t,c)=>mesh.quad(at(x,y,z),at(u,v,z),at(u,v,t),at(x,y,t),c);
    const cap=west?13:east?11:12;
    face(-wall-6,8.37,wall+6,cap,0,0x464f55);
    face(-wall-6,8.45,wall+6,8.98,-0.05,stripe);
    edge(-wall-6,cap,wall+6,cap,0,18,0x2c363d);
    face(-wall-6,8.4,wall+6,cap,18,0x253444);
    edge(-wall-6,cap,wall+6,cap,-2,0,0x283740);
    edge(-wall+3,8.35,wall-3,8.35,-2.05,1.1,0x151d20);
    face(-wall+3,8.35,wall-3,8.96,-2.05,0x323837);
    face(-wall+3,8.95,wall-3,9.08,-2.06,exitLight);
    face(-wall-6,cap-0.44,wall+6,cap,-2,0x818993);
    face(-wall-6,cap-0.57,wall+6,cap-0.44,-2,exitLight);
    const destination=d>0?"Kowloon":"Hong Kong Island";
    signPanel(mesh,destination,(u,v)=>at(-10+8*u,9+3*v,-0.14));
    for(const x of [-7.95,-2.65]) {
      face(x-1,6.42,x+1,8.5,-0.21,0x050b10);
      for(const side of [-1,1]) {
        const lamp=(u,y)=>at(x+u*side,y,-0.24);
        mesh.quad(lamp(0,6.58),lamp(0.72,7.23),lamp(0.72,7.58),lamp(0,6.93),0x63ff92);
      }
      face(x-0.13,6.8,x+0.13,8,-0.26,0x63ff92);
      halo(lamps,at(x,7.1,-0.35),0x36ff94,60);
    }
    for (const side of [-1,1]) {
      const w=side*wall;
      edge(w,0,w,cap,-2,0,0x303b42);
      face(w,0,w+side*1.35,cap,-2,0x78858b);
      face(w+side*0.34,1,w+side*0.63,cap-1,-2.05,exitLight);
      face(w,0,w+side*6,cap,-0.03,0x4f5659);
      face(w,0,w+side*1.1,cap,-0.12,stripe);
      mesh.tri(at(w,5.4),at(w-side*3,8.42),at(w,8.42),0x353c40);
      edge(w+side*6,0,w+side*6,cap,0,18,0x303b42);
      for(let j=0;j<tunnelCut;j+=4) {
        const corner=(k,h,dx=0)=>at(w+side*(k*k*0.0007+dx),h,-k);
        const top=k=>1.15+8.1*(1-k/tunnelCut);
        mesh.quad(corner(j,0),corner(j+4,0),corner(j+4,top(j+4)),corner(j,top(j)),j%8?0x4d565b:0x465056);
        mesh.quad(corner(j,top(j)),corner(j+4,top(j+4)),corner(j+4,top(j+4),2),corner(j,top(j),2),0x838988);
        for (const y of [0.86,1.45]) {
          const h=y===0.86?0.48:0.065;
          mesh.quad(corner(j,y,-0.05),corner(j+4,y,-0.05),corner(j+4,y+h,-0.05),corner(j,y+h,-0.05),y<1?stripe:exitLight);
        }
        mesh.quad(corner(j,0.71),corner(j+4,0.71),at(w,0.71,-j-4),at(w,0.71,-j),0x293439);
        edge(w,0.17,w-side*0.36,0.17,-j,-j-4,0x14191c);
        if (j%12===0) {
          const y=top(j);
          mesh.box(...corner(j,y+0.13),0.38,0.3,1.4,exitLight);
          halo(lamps,corner(j,y+0.25),exitLight,60);
          face(w-side*0.08,0.35,w-side*0.43,1.3,-j,0xffb03f);
        }
      }
      for(let j=0;j<7;j++) face(w+side*(1.6+j*0.55),2,w+side*(1.9+j*0.55),8,-0.1,0x24313b);
    }
    if (west) {
      face(1,cap,18,cap+5,1,0x566776);
      for(const x of [1,18]) edge(x,cap,x,cap+5,1,9,0x3c4656);
      face(1,cap,18,cap+5,9,0x384551);
      face(0,cap+4.8,19,cap+5.4,0.8,0x263645);
      for(let x=2;x<8;x+=0.7) face(x,cap+0.7,x+0.35,cap+4.3,0.84,0x1c2a36);
      for(let x=9;x<17;x+=2) face(x,cap+1,x+1.6,cap+3.4,0.93,0xadcfc5);
      edge(1,cap+5,18,cap+5,1,9,0x293940);
    } else for(let j=-18;j<20;j+=3) {
      if(east) face(j,cap,j+2.8,cap+1.5,0,0x774938);
      else mesh.box(...at(j,cap+0.32,1),3.3,1.6+Math.cos(j)*0.46,2.7,0x183f32);
    }
  }
}

function digit(mesh,n,at,color) {
  const segments=[[-1,2,2,0.22],[0.8,0,0.2,2],[0.8,-2,0.2,2],[-1,-2,2,0.22],[-1,-2,0.2,2],[-1,0,0.2,2],[-1,0,2,0.22]];
  const mask=[63,6,91,79,102,109,125,7,127,111][n];
  for(const [k,[x,y,w,h]] of segments.entries()) {
    if (mask & (1<<k)) mesh.quad(at(x,y),at(x+w,y),at(x+w,y+h),at(x,y+h),color);
  }
}

function runway(mesh,lamps,point,start,end,width,from) {
  // Apron bay numbers count down towards the terminal.
  if (from>=114) for(let j=0;j<3;j++) {
    const s=mix(start,end,0.24+0.26*j);
    digit(mesh,9-(from-114)*3-j,(u,v)=>point(s+v*1.7,4.9-u*1.38,0.035),0xffcc66);
  }
  for(const d of [-1,1]) {
    for(let s=start+14;s<end-8;s+=12) {
      const p=point(s,d*(width+0.1),0.23);
      const approach=(from===111 || from===116) && end-s<160;
      if (approach) {
        const cap=point(s,d*(width+0.18),0.73);
        mesh.box(...cap,0.2,0.6,0.2,0x283746);
        mesh.box(...point(s,d*(width+0.18),1.1),0.22,0.18,0.22,0xffcb53);
        halo(lamps,cap,0xffa321,60);
      }
      mesh.box(...p,0.22,0.14,0.22,0x4ab7ff);
      halo(lamps,p,0x288aff,60);
      halo(lamps,p,0x8ddaff);
    }
    if (from!==109 && from!==114) continue;
    for(let x=1;x<width-1;x+=1.3) {
      const stripe=(s,u)=>point(s,d*(x+u),0.025);
      for(let s=start+11;s<start+24;s+=2) {
        const t=Math.min(s+2,start+24);
        mesh.quad(stripe(s,0),stripe(t,0),stripe(t,0.84),stripe(s,0.84),0xcacbc1);
      }
    }
  }
  // The terminal canopy opens onto the former runway.
  if (from!==111 && from!==114) return;
  for(let s=start+40;s<end-32;s+=20) {
    const wave=u=>Math.sin((s+u-start)*Math.PI/100)*1.6;
    const at=(u,x,y)=>point(s+u,width+x,y+wave(u)*clamp(y/10,0,1));
    if ((s-start)%120===0) {
      for(const x of [6,12,17]) mesh.box(...at(0,x,5),0.8,11,0.8,0x8c999c);
      continue;
    }
    windows(mesh,at(0,11,0),at(20,11,0),10+Math.min(wave(0),wave(20)),10,3,0x254556);
    for(const y of [4,7.4]) {
      mesh.quad(at(0,7,y),at(20,7,y),at(20,11,y),at(0,11,y),0x344653);
      mesh.quad(at(0,7,y),at(20,7,y),at(20,7,y+0.67),at(0,7,y+0.67),0x628360);
      mesh.quad(at(0,7,y+0.64),at(20,7,y+0.64),at(20,7,y+0.81),at(0,7,y+0.81),0xaef8ed);
    }
    for(let i=0;i<5;i++) {
      const roof=(u,i)=>at(u,5+i*2.9,10+0.32*(i-2)**2);
      mesh.quad(roof(0,i),roof(20,i),roof(20,i+1),roof(0,i+1),0x899490);
    }
    mesh.quad(at(0,5,11),at(20,5,11),at(20,5,11.4),at(0,5,11.4),0xffeda1);
    for(const d of [-1,1]) mesh.quad(at(10,7,0),at(10.5,7,0),at(10.5+d*7,7,11),at(10+d*7,7,11),0xbcbbb4);
    halo(lamps,at(0,5,10.6),0xf6be7a,70);
  }
}

function tramway(mesh,start,end,rail) {
  let a=rail(start);
  for(let s=start;s<end;s+=1.2) {
    const b=rail(Math.min(s+2,end));
    for(const x of [-0.55,0.55]) {
      mesh.quad(a(x-0.11,0.017),b(x-0.11,0.017),b(x+0.11,0.017),a(x+0.11,0.017),0x100f10);
      mesh.quad(a(x-0.04,0.024),b(x-0.04,0.024),b(x+0.04,0.024),a(x+0.04,0.024),0x7d858a);
    }
    mesh.quad(a(-0.027,6.1),b(-0.027,6.1),b(0.027,6.1),a(0.027,6.1),0x110e0d);
    a=b;
  }
}

function marketGate(mesh,lamps,point,s,wall) {
  const at=(u,y,v=0)=>point(s+v,u,y);
  for(const side of [-1,1]) {
    const x=side*(wall+0.6);
    mesh.box(...at(x,6),0.8,12,0.8,0xd63117);
    mesh.box(...at(x,1),1.1,2,1.1,0x6d7069);
    const p=(x,y,d)=>at(side*x,y,side*d);
    const beam=(w,y,h,d,c)=>mesh.quad(p(-w,y,d),p(w,y,d),p(w,y+h,d),p(-w,y+h,d),c);
    beam(wall+2,7.8,1.8,0.53,0x9e2415);
    beam(wall+2,8,0.16,0.56,0xffb74c);
    beam(4,8,3,0.63,0x171b26);
    signPanel(mesh,"temple",(u,v)=>p(3.88-7.76*u,8+3*v,0.69));
    for(let i=-12;i<12;i++) {
      const eave=(u,t,y)=>p(u*(wall+3)/12,10+1.7*(u/12)**6+2.7*t*t+y,2.9*(1-t));
      mesh.quad(eave(i,0,0),eave(i+1,0,0),eave(i+1,0,0.35),eave(i,0,0.35),0xffca53);
      for(const j of [0,0.5]) mesh.quad(eave(i,j,0.35),eave(i+1,j,0.35),
        eave(i+1,j+0.5,0.35),eave(i,j+0.5,0.35),i%2?0x0c836e:0x154335);
    }
    for(let i=5;i<wall;i+=2.5) {
      mesh.box(...at(side*i,7),0.86,1.46,0.86,0xff3211);
      halo(lamps,at(side*i,7,0.66),0xff6419,60);
    }
  }
}

function footbridge(mesh,lamps,point,s,wall,road,walk) {
  const reach=wall+(road.name==="Taikoo Place"?8:walk==="station"?7:3.5);
  for(const side of [-1,1]) {
    const p=(u,y,v=0)=>point(s+side*(2.5+v),u,y);
    const beam=(y,h,color,v=0)=>mesh.quad(p(-reach,y,v),p(reach,y,v),p(reach,h,v),p(-reach,h,v),color);
    beam(8.6,9.45,0x486074);
    beam(9.45,11.86,walk==="market"?0x9c3627:walk==="office"?0x29414a:0x15344a);
    if (walk==="station") {
      const ramp=(j,y)=>p(side*(wall+1.3),9.2-0.42*j+y,j);
      for(let j=0;j<21;j++) {
        mesh.quad(ramp(j,0),ramp(j+1,0),ramp(j+1,1.3),ramp(j,1.3),0x6c8890);
        mesh.quad(ramp(j,1.3),ramp(j+1,1.3),ramp(j+1,1.44),ramp(j,1.44),0xffda94);
      }
    }
    beam(11.86,12.3,0x649398);
    beam(9.47,9.58,0xffdb94,0.04);
    beam(11.66,11.77,0xaff1ef,0.04);
    const arch=walk==="curve" || road.name==="Taikoo Place";
    const path=(x,v)=>p(x,9.5+3.75*(1-(x/reach)**2)+v,0.07);
    for(let j=0;j<12;j++) {
      const x=reach*(j/6-1), u=reach*((j+1)/6-1);
      const a=j%2?9.5:11.86,b=21.36-a;
      if (arch) {
        mesh.quad(path(x,0),path(u,0),path(u,0.45),path(x,0.45),0xbbc5c4);
        mesh.quad(p(x,9.5,0.04),p(x+0.12,9.5,0.04),path(x+0.12,0),path(x,0),0x6a949b);
      } else if (walk==="office") {
        mesh.quad(p(x,9.5,0.06),p(x+0.12,9.5,0.06),p(x+0.12,11.7,0.06),p(x,11.7,0.06),0x7d9696);
      } else if (walk==="market") {
        mesh.quad(p(x,10.3,0.06),p(u-0.2,10.3,0.06),p(u-0.2,11.7,0.06),p(x,11.7,0.06),0xf3c080);
      } else mesh.quad(p(x,a,0.06),p(u,b,0.06),p(u+0.18,b,0.06),p(x+0.18,a,0.06),0x95afb3);
      if (j%3===1) halo(lamps,p(x,11.6,0.1),0xffcf96,60);
    }
    if (walk==="office" || walk==="curve") {
      for(let j=-4;j<=4;j++) {
        const x=j*reach/5;
        if (j%2===0) festivalKnot(mesh,(u,y,d)=>p(x+u,10.64+y,0.22+d));
        else paperLantern(mesh,lamps,(u,y,d)=>p(x+u*1.9,10.63+y*2.7,0.63+d*1.9));
      }
    }
    if (walk==="station" || walk==="market") {
      mesh.quad(p(side*8.1,7.6,0.13),p(side*0.6,7.6,0.13),p(side*0.6,11.05,0.13),p(side*8.1,11.05,0.13),0x273440);
      signPanel(mesh,road.district,(u,v)=>p(side*(8.1-7.5*u),7.6+3.45*v,0.17));
    }
    const deck=side>0?12.3:8.6;
    mesh.quad(p(-reach,deck),p(reach,deck),p(reach,deck,-5),p(-reach,deck,-5),0x263542);
  }
}

function roadside(mesh,lamps,edge,road,side,start,end,wall) {
  const {name,a}=road;
  const park=name==="Nga Cheung Road" && a.id===84 && side===1;
  const mid=park?road.site.along+road.site.d/2+30:(start+end)/2;
  const at=(u,h,d=0)=>edge(mid+u,wall+0.2+d,h);
  const banner=(key,y,width,depth)=>signPanel(mesh,key,(u,v)=>at(side*(0.5-u)*width,y+v*width*0.4,depth));
  if (name==="Nathan Road" && a.id===24 && side<0) {
    const tree=randomSource(24);
    for(let i=-54;i<54;i+=9) {
      const p=(u,y,d)=>at(i+u,y,d);
      mesh.quad(p(0,4.7,0),p(9,4.7,0),p(9,6.3,8),p(0,6.3,8),0x486051);
      mesh.quad(p(0,4.4,0),p(9,4.4,0),p(9,4.7,0),p(0,4.7,0),0xc0ad86);
      mesh.box(...p(0,2.4,0.52),0.54,4.8,0.54,0xc0b89f);
      windows(mesh,p(0,0,6),p(9,0,6),4.6,4,1,i%2?0x986842:0x3e756a,375);
      if (i%2) banyan(mesh,...p(3,0,5),10+tree()*4,tree);
      halo(lamps,p(4,4.3,0.4),0xffcc76,60);
    }
  }
  if (name==="King’s Road" && a.id===124 && side<0) {
    const seed=randomSource(104);
    for(let j=-69;j<=69;j+=14) {
      mesh.box(...at(j,0.48,1),2.1,0.9,2.1,0x695441);
      banyan(mesh,...at(j,0.88,1.1),5+seed()*4,seed);
      halo(lamps,at(j,1.3,0),0x84ffdb,60);
    }
  }
  if (road.district==="Happy Valley" && road.openSide===side) {
    for(const dir of [-1,1]) {
      const board=(u,h,d=0)=>at(dir*31+d,h,1.8+u);
      mesh.box(...board(0,0.6),0.17,1.2,0.17,0x685c52);
      mesh.quad(board(-1,1),board(1,1),board(1,4.4),board(-1,4.4),0xfff0cc);
      digit(mesh,142-a.id,(u,v)=>board(dir*u*0.68,2.7+v*0.69,dir*0.06),0x122751);
    }
    if (a.id===138 || name==="Leighton Road") for(let i=-54;i<54;i+=12) {
      const p=(u,h,d=0)=>at(i+u,h,15+d);
      mesh.quad(p(0,-3),p(12,-3),p(12,10),p(0,10),0x283744);
      for(let j=0;j<5;j++) {
        const seat=(u,h)=>p(u,1.4+j*1.6+h,-7+j*1.4);
        mesh.quad(seat(0,0),seat(11,0),seat(11,0.8),seat(0,0.8),j%2?0x476665:0x395578);
        mesh.quad(seat(0,0.75),seat(11,0.75),seat(11,0.86),seat(0,0.86),0xf2d89e);
      }
      windows(mesh,p(0,10),p(12,10),5,7,2,0xf6bd78,350);
      mesh.quad(p(0,15),p(12,15),p(12,17,-8),p(0,17,-8),0x687789);
      mesh.quad(p(0,17,-8),p(12,17,-8),p(12,17.42,-8),p(0,17.42,-8),0xffecb2);
      mesh.box(...p(0,8.5,-4),0.46,17,0.46,0x848682);
      halo(lamps,p(6,16.9,-8),0xffdfaa,60);
    }
  }
  if (side===1 && (name==="Ma Tau Wai Road" && a.id===27 || name==="Austin Road West" && a.id===89)) {
    const taxi=name==="Austin Road West",color=taxi?0xd83625:0x287a82;
    for(let i=-21;i<21;i+=7) {
      mesh.quad(at(i,5,1),at(i+7,5,1),at(i+7,4.35,-3),at(i,4.35,-3),0x456064);
      mesh.quad(at(i,4.35,-3),at(i+7,4.35,-3),at(i+7,5,-3),at(i,5,-3),color);
      mesh.quad(at(i,4.3,-3),at(i+7,4.3,-3),at(i+7,4.43,-3),at(i,4.43,-3),0xd6f6ed);
      mesh.box(...at(i,2.4),0.3,4.8,0.3,0x99978c);
      halo(lamps,at(i+3.5,4.2,-3),0xb9ebff,60);
    }
    if (!taxi) for(let i=0;i<6;i++) {
      const p=(u,y)=>at(-10+1.12*i+u,kerb+y*(0.9+i%3*0.06),0.42);
      mesh.quad(p(-0.19,0),p(0.18,0),p(0.13,0.86),p(-0.15,0.86),0x171b23);
      mesh.quad(p(-0.23,0.7),p(0.21,0.7),p(0.17,1.42),p(-0.2,1.38),[0x1f292f,0x854237,0x46505a][i%3]);
      mesh.box(...p(0.05,1.56),0.23,0.31,0.24,0x382625);
    }
    if (taxi) for(let j=-17;j<=17;j+=8.5) {
      const bay=(u,d)=>at(j+u,kerb+0.02,d);
      mesh.quad(bay(-3.5,-4),bay(-3.35,-4),bay(-3.35,-0.1),bay(-3.5,-0.1),0xffc15d);
      mesh.quad(bay(-3.5,-4),bay(3.5,-4),bay(3.5,-3.86),bay(-3.5,-3.86),0xffc15d);
    }
    banner(taxi?"Taxi Stand":"Ma Tau Wai",4.45,8,-3.1);
    for(const dir of [-1,1]) {
      const blade=(u,v)=>at(dir*20.8,4.8+2.6*v,dir*(u-0.5)*5-1.6);
      signPanel(mesh,taxi?"Taxi Stand":"Ma Tau Wai",blade);
    }
  }
  if (side===1 && name==="Java Road") {
    for(let i=-15;i<15;i+=5) {
      const tent=(u,h,d)=>at(i+u,h,d);
      mesh.quad(tent(0,4.1,0),tent(5,4.1,0),tent(5,3.4,-3.3),tent(0,3.4,-3.3),i%2?0xa32d22:0xd9bf84);
      mesh.quad(tent(0,3.4,-3.3),tent(5,3.4,-3.3),tent(5,3.05,-3.3),tent(0,3.05,-3.3),0x9b221e);
      halo(lamps,tent(2.5,3,-2.8),0xffcf87,60);
    }
  }
  if (name==="Cornwall Street" && a.id===264 && side===-1 || park) {
    for(const d of [-1,1]) {
      const p=(u,h)=>at(d*u,h);
      mesh.quad(p(4,0),p(24,0),p(24,2.8),p(4,2.8),park?0x384d49:0x944f37);
      mesh.box(...p(4,2.3),1.2,4.6,1.2,0x908679);
      mesh.box(...p(4,4.7),1.36,0.31,1.36,0xffdda1);
      halo(lamps,p(4,4.8),0xffc079,60);
      if (park) banyan(mesh,...at(12*d,0,3),6,randomSource(41+d));
    }
    if (!park) banner("City Campus",3.9,10,-0.4);
  }
  if (name==="Wang Chiu Road" && side===-1 || name==="Lung Cheung Road" && a.id===263 && side===1) {
    const s=name==="Wang Chiu Road"?start+29:end-29;
    const arch=(u,h,d=0)=>edge(s+u,wall+d,h);
    for(const d of [-1,1]) mesh.box(...arch(d*12,6),2,12,2,0xa62118);
    mesh.quad(arch(-13,6),arch(13,6),arch(13,15),arch(-13,15),0xc6271a);
    signPanel(mesh,"MegaBox",(u,v)=>arch(side*(0.5-u)*14,7+6*v,-0.15));
    for(const dir of [-1,1]) {
      const p=(u,v)=>arch(12.1*dir,v,-u);
      mesh.quad(p(0,6),p(4,6),p(4,15),p(0,15),0xb01919);
      mesh.quad(p(3.9,6),p(4,6),p(4,15),p(3.9,15),0xff8559);
      halo(lamps,p(4,7),0xff3520,60);
    }
  }
}

// At an acute fork, the back of a shop reaches the other street before its front does.
function frontageStart(road,node,side) {
  let start=node.trim;
  for(const other of node.roads) {
    if (other===road) continue;
    const dir=other.a===node?1:-1;
    const across=side*dir*(road.uz*other.ux-road.ux*other.uz);
    const along=(road.a===node?dir:-dir)*(road.ux*other.ux+road.uz*other.uz);
    if (across>0 && along>0) {
      const back=road.width+pavement+16.5;
      start=Math.max(start,(other.width+pavement+back*along)/across);
    }
  }
  return start;
}

function boulevard(road) {
  const {a,b,length,coast,ux,uz,yaw,width} = road;
  const mesh = new Mesh(), lamps = new Mesh(), rand = randomSource(a.id*97+b.id);
  const point = (s,x,h=0)=>[a.x+ux*s+uz*x,h,a.z+uz*s-ux*x];
  const wall = width+pavement, start=a.trim, end=length-b.trim;
  const {wire,lantern,tower} = streetFurniture(mesh,lamps,rand,point,wall,road);
  const bridge = coast===2, peak = road.name==="Lung Cheung Road" || road.name==="Ching Cheung Road" || road.west && width<=7 || road.district==="The Peak" || road.district==="Pok Fu Lam" || road.district==="Mount Davis" || road.name==="Tai Hang Road" || road.name==="Mount Parker Road";
  const ridge=road.district==="The Peak" || road.name==="High West Road";
  const overlook=road.name==="Lugard Drive" && a.y>=139;
  const airfield = road.name==="Shing Fung Road";
  const tram=road.tram;
  if (coast===3) tunnel(mesh,lamps,point,start,end,wall,road.name);
  if (airfield) runway(mesh,lamps,point,start,end,width,a.id);
  if (a.id===117 && b.id===108) {
    // Trace the outside of the stadium exit without blocking crossing traffic.
    for(let s=20;s<start+64;s+=6) {
      const stud=point(s,-width+0.35,0.05);
      mesh.box(...stud,0.32,0.08,1.1,0xffda73);
      halo(lamps,stud,0xffbc41,60);
    }
  }
  const walk=road.name==="Kowloon Station" && a.id===67 ? "station" :
    road.name==="Kwun Tong Road" && a.id===253 ? "market" :
    road.name==="Hennessy Road" && a.id===8 ? "curve" :
    road.name==="Taikoo Place" || road.name==="Des Voeux Road Central" && a.id===7 ? "office" : null;
  if (walk) footbridge(mesh,lamps,point,Math.floor(length/48)*24,wall,road,walk);
  if (road.name==="Taikoo Place") {
    const s=Math.floor(length/48)*24;
    const lift=(u,v,y)=>point(s+u,-wall-4-v,y);
    mesh.box(...lift(0,6,6),5.7,12,6.8,0x31535c);
    for(const y of [4,8.6,12]) mesh.box(...lift(0,6,y),6,0.33,7,0xffdd9c);
    for(const sign of [-1,1]) {
      const wall=(d,h)=>lift(sign*2.5,d,h);
      windows(mesh,wall(-2,8.6),wall(4,8.6),3.7,4,1,0x62969a,300);
      mesh.quad(wall(7,8.6),wall(22,4),wall(22,4.5),wall(7,9.1),0xffd69a);
    }
    mesh.quad(lift(-2.5,7,8.6),lift(2.5,7,8.6),lift(2.5,22,4),lift(-2.5,22,4),0x607172);
  }
  const destinations=road.name==="Princess Margaret Road" && a.id===31 ? ["Kowloon Tong","Hong Kong Island"] :
    road.name==="Gloucester Road" && a.id===46 ? ["Causeway Bay","Central"] :
    road.name==="Nathan Road" && a.id===56 ? ["Mong Kok","Tsim Sha Tsui"] :
    bridge ? ["Kowloon","Hong Kong Island"] : null;
  const gateway=road.name==="Shing Cheong Road" || road.name==="Kai Fuk Road" ||
    road.name==="Waterloo Road" && a.id===96 || road.name==="Kwun Tong Road" && a.id===252 ||
    road.name==="West Kowloon Highway" && a.id===84;
  if (destinations || gateway) {
    const s=length*(bridge?0.375:0.54);
    for(const dir of [-1,1]) {
      const p=(x,y,d)=>point(s+d,dir*x,y);
      mesh.box(...p(wall+0.12,4.6,0),0.29,9.2,0.29,0x596573);
      if (dir===1) mesh.quad(p(-wall,8.35,0),p(wall,8.35,0),p(wall,9.2,0),p(-wall,9.2,0),0x485764);
      mesh.quad(p(-9,6.7,0.06*dir),p(-1,6.7,0.06*dir),p(-1,10.42,0.06*dir),p(-9,10.42,0.06*dir),0x273440);
      const name=destinations?destinations[dir>0?0:1]:road.district;
      signPanel(mesh,name,(u,v)=>p(-9+8*u,6.7+3.72*v,-0.15*dir));
    }
  }
  if (coast!==3 && !bridge) for (const dir of [-1,1]) {
    const node=dir>0?b:a;
    const crossing=node.roads.find(r=>r.coast>=2);
    if (!crossing || end-start<90) continue;
    const s=dir>0?end-54:start+54;
    const side=Math.sign((crossing.a===node?1:-1)*dir*(uz*crossing.ux-ux*crossing.uz));
    const at=(x,y,v=0)=>point(s+dir*v,dir*(x-wall+3),y);
    mesh.box(...at(-3.2,3.2),0.21,6.4,0.21,0x566373);
    signPanel(mesh,crossing.name,(u,v)=>at(u*6-3,4.1+v*2.9));
    const arrow=(x,y)=>at(side*x,3.6+y);
    mesh.quad(arrow(-0.88,-0.085),arrow(0.45,-0.085),arrow(0.45,0.085),arrow(-0.88,0.085),0xffdc86);
    mesh.tri(arrow(0.4,-0.35),arrow(1,0),arrow(0.4,0.35),0xffdc86);
    mesh.quad(at(-3,3,0.08),at(3,3,0.08),at(3,7,0.08),at(-3,7,0.08),0x1b2b35);
  }
  if (airfield && a.id===114) {
    // A pair of runway corner marks gives a 25 metre practice area.
    for(const dir of [-1,1]) for(const side of [-1,1]) {
      const p=(u,v)=>point(250.5+dir*(12.5-u),side*(10.3-v),0.025);
      mesh.quad(p(0,0),p(2,0),p(2,0.12),p(0,0.12),0xffcf78);
      mesh.quad(p(0,0),p(0.12,0),p(0.12,1.3),p(0,1.3),0xffcf78);
    }
  }
  if (road.name==="Temple Street") {
    marketGate(mesh,lamps,point,start+16,wall);
  }
  if (tram) for(const side of [-1,1]) {
    tramway(mesh,start,end,s=>(x,y)=>point(s,side*2.1+x,y));
    const node=side===1?a:b;
    if (node.tracks.length===1) {
      const t={road,to:otherEnd(road,node),tram:true};
      tramway(mesh,55,89,s=>{
        t.s=s;
        trafficPose(t);
        return (x,y)=>[t.x+Math.cos(t.yaw)*x,y,t.z-Math.sin(t.yaw)*x];
      });
    }
  }
  if (road.district==="Happy Valley" && road.openSide) {
    // Racecourse colours line the public side of the rails.
    for(let s=start+15;s<end-8;s+=24) {
      const side=road.openSide;
      const at=(u,h)=>point(s+u,side*(wall+1.6),h);
      mesh.box(...at(0,3.8),0.14,7.6,0.14,0x818583);
      mesh.quad(at(0,3),at(1.8,3.6),at(1.8,7.4),at(0,7.4),s%48<24?0x2d5691:0x186856);
      for(const y of [4,5.3]) mesh.quad(at(0,y),at(1.8,y+1),at(1.8,y+1.4),at(0,y+0.4),0xffcf62);
      halo(lamps,at(0,7.6),0xfcebaf,60);
    }
  }
  if (road.name==="Mount Parker Road" || (road.name==="Tai Hang Road" && a.id===141) || (road.name==="Peak Road" && a.id===12)) {
    const s=start+19;
    const at=(u,h)=>point(s,-wall-1+u*4.9,h);
    mesh.box(...at(0,3.8),0.19,7.6,0.19,0x778784);
    signPanel(mesh,road.district==="The Peak"?"peak":road.district,(u,v)=>at(u,5.2+v*2.35));
    halo(lamps,at(0,7.6),0xffdca1,60);
  }
  const phase=coast===3?4-start:road.west?(width<8?21:16)-start-7:0;
  const asphalt = (s,x,y)=>[...point(s,x,y),x,s+phase];
  // Encode the width, kerb markings and street angle for the wet asphalt shader.
  const light=road.trail?-4:coast===3?-1:road.west?-2:peak?-3:Number(!coast && !airfield);
  // Each side has one bit per city lamp. Leave gaps at driveways and the quay.
  mesh.posts=[0,0,start+phase];
  mesh.span=[end+phase,tram?2:road.main?1:0,road.name==="Tung Choi Street"?1:road.name==="Temple Street"?2:0];
  const axis = [width,light,yaw];
  // Stagger the seams and reverse the diagonals so clipped triangles do not leave matching gaps.
  if (road.procession) villagePaving(mesh,road,point,start,end);
  else if (road.temple) templePaving(mesh,lamps,road,point,start,end);
  else for(const [span,y,columns] of [[1.65,0,width>8?7:5],[1.2,-0.018,width>8?5:6]]) {
    for(let s=start;s<end;s+=span) {
      const t=Math.min(s+span,end);
      for(let i=0;i<columns;i++) {
        const x=width*(2*i/columns-1), u=width*(2*(i+1)/columns-1);
        const a=asphalt(s,x,y), b=asphalt(t,x,y), c=asphalt(t,u,y), d=asphalt(s,u,y);
        if (y<0) mesh.quad(d,a,b,c,axis);
        else mesh.quad(a,b,c,d,axis);
      }
    }
  }
  if (road.trail || road.procession || road.temple) for(let s=start;s<end;s+=1.46) {
    const t=Math.min(s+1.46,end);
    for(const side of [-1,1]) {
      const base=(u,d)=>road.trail?asphalt(u,d*side,-0.05):point(u,d*side,-0.05);
      mesh.quad(base(s,width-1.6),base(t,width-1.6),base(t,wall),base(s,wall),road.trail?axis:0x393638);
    }
  }
  if (bridge) for(let s=start;s<end;s+=12) {
    const t=Math.min(end,s+12);
    mesh.quad(point(s,-wall,-0.27),point(t,-wall,-0.27),point(t,wall,-0.27),point(s,wall,-0.27),0x111921);
  }
  if (!peak && !airfield && coast<2) for(const node of [a,b]) {
    if (node.roads.length<3) continue;
    const s=node===a?start+3.5:end-6.5;
    for(let x=1-width;x<width-0.8;x++) {
      mesh.quad(point(s,x,0.02),point(s,x+0.46,0.02),point(s+3,x+0.46,0.02),point(s+3,x,0.02),0xcb9b37);
    }
    const bar=node===a?s+4.4:s-1.4, lane=node===a?1:-1;
    mesh.quad(point(bar,0,0.02),point(bar,width*lane,0.02),point(bar+0.32,width*lane,0.02),point(bar+0.32,0,0.02),0xbfc4b6);
  }
  // Mark the outside of blind bends for both approaches.
  if (peak) for(const node of [a,b]) {
    if (road.temple || node.bend || node.roads.length!==2) continue;
    const next=otherEnd(node.roads.find(r=>r!==road),node);
    const dir=node===a?-1:1, s=dir<0?start+4:end-4;
    const turn=dir*(uz*(next.x-node.x)-ux*(next.z-node.z))/distance(node,next);
    if (Math.abs(turn)<0.35) continue;
    const side=Math.sign(turn);
    const sign=(u,y)=>point(s+dir*u,dir*side*(-wall-0.57+u*0.5),y);
    mesh.quad(sign(-1,0.76),sign(1,0.76),sign(1,2.6),sign(-1,2.6),0x11161a);
    for(const d of [-1,1]) {
      const v=1.68+d*0.76;
      mesh.quad(sign(-0.88,v),sign(-0.2,v),sign(0.94,1.68),sign(0.26,1.68),0xffb636);
    }
  }
  for(const side of [-1,1]) {
    const sea = coast===side || bridge;
    const edge = (s,x,y)=>point(s,x*side,y);
    const boundaryPoint = s=>({x:a.x+ux*s+uz*wall*side,z:a.z+uz*s-ux*wall*side,nx:-uz*side,nz:ux*side});
    const gates=road.gates?.filter(g=>g.side===side) || [];
    const open=(s,pad=0)=>gates.some(g=>s>g.lo-pad && s<g.hi+pad);
    for(const {lo,hi} of gates) {
      if (a.id===23 && road.name==="Salisbury Road" && lo<208 && hi>208) {
        for(const s of [lo+1,hi-2]) for(let d=-pavement;d<13;d+=2) {
          const band=(u,v)=>edge(s+u,wall+v,0.02+kerb*clamp((v+pavement)/1.6,0,1));
          mesh.quad(band(0,d),band(1,d),band(1,d+1.6),band(0,d+1.6),0x9de8cc);
        }
      }
      for(const s of [lo,hi]) {
        mesh.box(...edge(s,wall,0.68),0.38,1.3,0.38,0x293740);
        mesh.box(...edge(s,wall,1.24),0.39,0.32,0.39,0x7affde);
        halo(lamps,edge(s,wall,1.24),0x6bffca,60);
      }
      if (bridge) paving(mesh,edge(lo,wall,kerb),edge(hi,wall,kerb),
        edge(hi,wall+8,-0.01),edge(lo,wall+8,-0.01),0x625e55);
    }
    const shops=!sea && coast!==3 && !road.west && !peak && !airfield && road.openSide!==side;
    const height = s=>open(s,0.01)?0:crossingHeight(Math.min(s-start,end-s));
    let p=boundaryPoint(start);
    for(let s=start;s<end;) {
      let z=Math.min(end,s+(road.temple || s<start+10 || s>end-16 ? 0.5 : 4));
      for(const {lo,hi} of gates) {
        if (s<lo) z=Math.min(z,lo);
        else if (s<hi) z=Math.min(z,hi);
      }
      const q=boundaryPoint(z);
      walkway(mesh,p,q,height(s),height(z),sea,open((s+z)/2),road.trail,shops);
      p=q;
      s=z;
    }
    if (coast===3) continue;
    if (sea && !bridge && !airfield) for(let s=start;s<end;s+=4) {
      const t=Math.min(end,s+4);
      if (open((s+t)/2,2)) continue;
      mesh.quad(edge(s,wall,0.99),edge(t,wall,0.99),edge(t,wall,1.06),edge(s,wall,1.06),0x72959b);
      mesh.box(...edge(s,wall,0.81),0.09,0.55,0.09,0x768d94);
    }
    if (sea || peak && !road.trail) for(let s=start+4;s<end;s+=8) {
      if (open(s,0.3)) continue;
      mesh.box(...edge(s,wall-0.08,0.59),0.14,0.24,0.14,0xffae51);
    }
    const garden=road.openSide===side || !peak && road.district==="Kowloon Tong" && side===-1 || !sea && (road.name==="Museum Drive" ||
      road.name==="West Kowloon Highway" || road.name==="Shing Cheong Road" ||
      road.name==="Princess Margaret Road" && side===1);
    if (road.temple) continue;
    if (road.west) {
      islandVerge(road,mesh,lamps,edge,side,start,end,rand,lantern);
      continue;
    }
    frontage(mesh,lamps,road,side,edge,start,end,garden);
    roadside(mesh,lamps,edge,road,side,start,end,wall);
    if (garden && !peak && !road.openSide) {
      const parkRand=randomSource(871+a.id+side);
      for(let s=start+11;s<end-9;s+=16+parkRand()*16) {
        if (road.name==="Museum Drive" && Math.abs(s-road.length/2)<34) continue;
        banyan(mesh,...edge(s,wall+2.7,0),4.3+parkRand()*2.2,parkRand);
      }
    }
    if (!sea && !airfield && (peak || road.openSide!==side)) {
      const taiHang=road.name==="Tai Hang Road" && Math.min(a.y,b.y)===0 && side===1;
      if (peak && !taiHang) {
        const uphill=!overlook && (coast || side*(hill(a.x+uz*12,a.z-ux*12)-hill(a.x-uz*12,a.z+ux*12))>0);
        if (road.name==="Mount Parker Road" || road.name==="Findlay Road") {
          const post=(u,h)=>edge(end-24+u,wall+0.13,h);
          mesh.box(...post(0,1.8),0.21,3.6,0.21,0x77583b);
          for(const d of [-1,1]) {
            const y=2.75-d*0.35;
            mesh.quad(post(0,y),post(2*d,y),post(2*d,y+0.48),post(0,y+0.48),0xbd925d);
            mesh.tri(post(2*d,y),post(2.4*d,y+0.24),post(2*d,y+0.48),0xffdc98);
          }
        }
        if (uphill && road.name==="Mount Davis Road" && a.y>77 && b.y>78) {
          const fort=(u,h,d)=>edge(start+34+u,wall+d,h);
          mesh.quad(fort(-7,1,0.17),fort(7,1,0.17),fort(7,6,0.17),fort(-7,6,0.17),0x6a695d);
          mesh.quad(fort(-5,3,0.12),fort(5,3,0.12),fort(5,4,0.12),fort(-5,4,0.12),0x13181b);
          mesh.quad(fort(-8,5,0),fort(8,5,0),fort(8,6,0),fort(-8,6,0),0x989580);
        }
        const stairs=road.name==="High West Road" && a.id===167 || road.name==="Tai Hang Road" && a.id!==143 || road.name==="Mount Parker Road" ||
          road.name==="Pok Fu Lam Road" && a.id===82;
        const gap=start+6*Math.floor((end-start)/12)+3;
        const lookout=road.name==="High West Road" && a.id===166 || road.name==="Mount Davis Road" && a.id===163 || road.name==="Lung Cheung Road" && a.id===259;
        if (!uphill && (a.id===155 || a.id===168)) {
          const deck=(u,y,d=0)=>edge(gap+u,wall+0.1+d,y);
          for(let j=-12;j<12;j+=4) {
            mesh.quad(deck(j,0),deck(j+4,0),deck(j+4,0,6),deck(j,0,6),0x766c61);
            mesh.quad(deck(j,0,6),deck(j+4,0,6),deck(j+4,-13,6),deck(j,-13,6),0x363937);
            mesh.box(...deck(j,0.65,5.6),0.46,1.5,0.46,0x8e8371);
            mesh.quad(deck(j,1.2,5.6),deck(j+4,1.2,5.6),deck(j+4,1.38,5.6),deck(j,1.38,5.6),0xcbb989);
          }
          if (a.id===168) {
            for(const dir of [-1,1]) mesh.box(...deck(dir*4,2,2),0.38,4,0.38,0x855536);
            mesh.quad(deck(-5,4),deck(5,4),deck(5,4.6,4),deck(-5,4.6,4),0x82412b);
            mesh.quad(deck(-5,3.55),deck(5,3.55),deck(5,4),deck(-5,4),0xb9975c);
          }
        }
        if (uphill && stairs) streetSteps(mesh,lamps,(u,h,d)=>edge(gap+u,wall+0.4+d,h));
        if (uphill) for(let s=start;s<end;s+=6) {
          const t=Math.min(end,s+6);
          const offset=Math.abs((s+t)/2-gap);
          if (stairs && offset<3) continue;
          if (lookout && offset<45) {
            mesh.quad(edge(s,wall,0),edge(t,wall,0),edge(t,wall,1.1),edge(s,wall,1.1),0x777569);
            continue;
          }
          const cut=road.district==="Mount Parker";
          const stone=(s,y)=>[...edge(s,wall+0.4+y*0.18,y),4250+s/(cut?0.68:1.14),y*(cut?3:2.2)];
          if ((s-start)%30===0) {
            const drain=(u,h)=>edge(u,wall+0.31+0.18*h,h);
            mesh.quad(drain(s,0),drain(s+0.42,0),drain(s+0.42,1.35),drain(s,1.35),0x232925);
            mesh.quad(drain(s,0.35),drain(s+3,0.35),drain(s+3,0.52),drain(s,0.52),0x363737);
          }
          if (ridge) {
            if (road.plaza?.side===side && Math.abs((s+t)/2-road.plaza.along)<36) continue;
            const height=u=>1.3+(road.name==="Arsenal Street"?Math.max(0,6-Math.abs(u-gap)*0.08):0)+(3.2+1.9*Math.sin(u*0.056+a.id)+1.2*Math.cos(u*0.12))*clamp(Math.min(u-start,end-u)/20,0,1);
            const cap=u=>edge(u,wall+0.38+height(u)*0.18,height(u)+0.23);
            const bank=(u,h)=>edge(u,wall+6,h);
            const top=u=>stone(u,height(u));
            mesh.quad(stone(s,-1),stone(t,-1),top(t),top(s),road.name==="Arsenal Street"?0x56595a:0x756653);
            mesh.quad(top(s).slice(0,3),top(t).slice(0,3),cap(t),cap(s),0xb29978);
            mesh.quad(cap(s),cap(t),bank(t,height(t)),bank(s,height(s)),0x233d28);
            mesh.quad(bank(s,height(s)),bank(t,height(t)),bank(t,-14),bank(s,-14),0x1b2c26);
            const gapView=road.name==="Lugard Drive" && Math.abs(s-gap)<28;
            if (!gapView && s>start+6 && t<end-6 && rand()<0.67) {
              const trunk=edge(s,wall+2.7+rand()*2.5,height(s));
              wallRoots(mesh,stone,s,height(s),trunk);
              banyan(mesh,...trunk,2.3+rand()*5.6,rand,4);
            }
            continue;
          }
          const ledge=u=>cut?5:3.6+1.4*Math.cos(u*0.043+a.id);
          mesh.quad(stone(s,0),stone(t,0),stone(t,ledge(t)),stone(s,ledge(s)),cut?0x526560:0x615f51);
          mesh.quad(stone(s,ledge(s)).slice(0,3),stone(t,ledge(t)).slice(0,3),edge(t,wall+7,ledge(t)),edge(s,wall+7,ledge(s)),0x2a412e);
          if (cut) {
            mesh.quad(edge(s,wall+0.25,0.22),edge(t,wall+0.25,0.22),edge(t,wall+0.25,0.51),edge(s,wall+0.25,0.51),0x808889);
            mesh.quad(stone(s,4.9),stone(t,4.9),edge(t,wall+1.24,5.2),edge(s,wall+1.24,5.2),0x8f947e);
            const net=(u,h)=>[...edge(u,wall+0.35+0.18*h,h),480+u*1.35,h*1.35];
            if (Math.sin(s/28)>0) mesh.quad(net(s,1),net(t,1),net(t,4.87),net(s,4.87),0x59645f);
            mesh.box(...edge(s,wall+1.2,5.5),0.12,1.5,0.12,0x445c53);
            mesh.quad(edge(s,wall+1.2,6.1),edge(t,wall+1.2,6.1),edge(t,wall+1.2,6.22),edge(s,wall+1.2,6.22),0x9ba99e);
          }
          if (s>start+6 && t<end-6) {
            const trunk=edge(s,wall+3+rand()*3,ledge(s));
            if (!cut) wallRoots(mesh,stone,s,ledge(s),trunk);
            banyan(mesh,...trunk,2.3+rand()*4,rand);
          }
        }
        if (!uphill) for(let s=start;s<end;s+=6) {
          const t=Math.min(end,s+6);
          const rail=(u,y)=>edge(u,wall-0.02,y);
          mesh.quad(rail(s,1.06),rail(t,1.06),rail(t,1.13),rail(s,1.13),0x779699);
          if ((ridge || stairs) && Math.abs(s-gap)<39) {
            mesh.quad(rail(s,0),rail(t,0),rail(t,0.76),rail(s,0.76),0x8e8072);
            mesh.box(...rail(s,0.62),0.42,1.24,0.42,0x605b59);
            mesh.box(...rail(s,1.28),0.46,0.15,0.46,0xffd18a);
          } else if (overlook || road.lookout) {
            mesh.box(...rail(s,0.7),0.48,1.23,0.48,0x948573);
            mesh.box(...rail(s,1.31),0.56,0.17,0.56,0xffcb71);
            mesh.quad(rail(s,0.79),rail(t,0.79),rail(t,0.86),rail(s,0.86),0xb49269);
          } else mesh.box(...rail(s,0.79),0.105,0.73,0.105,0x60727a);
        }
      } else if (!garden || road.name==="Shing Cheong Road") {
        const wide=road.name==="Taikoo Place" || !["Li Yuen West","Hankow Road","Nathan Road"].includes(road.name) && ["Central","Causeway Bay","West Kowloon","Tsim Sha Tsui","Kai Tak","Kwun Tong","Kowloon Bay"].includes(road.district);
        // Reserve a bay behind the pavement on the left of the bus route.
        const from=side<0?a:b;
        const stop=Object.entries(busLines).find(([,line])=>line.shelters.includes(from.id) &&
          line.nodes[(line.nodes.indexOf(from.id)+1)%line.nodes.length]===otherEnd(road,from).id);
        const p=road.plaza;
        const site=road.site?.side===side && road.site;
        const first=Math.max(start+4,frontageStart(road,a,side));
        const last=Math.min(end-3,length-frontageStart(road,b,side));
        const spans=taiHang?[[end-68,last]]:site ? [[first,site.along-site.d/2],[site.along+site.d/2,last]] : [[first,last]];
        for(const [lo,hi] of spans) for(let s=lo;s<hi-10;) {
          const width=Math.min(hi-s,wide?22+rand()*17:10+rand()*9);
          if (!p || p.side!==side || Math.abs(s+width/2-p.along)>p.span+width/2-9) {
            const startVertex=mesh.data.length, firstLamp=lamps.data.length;
            tower(s,side,width,s<=length/2 && s+width>length/2 && stop?.[0]);
            // Keep the roof level. Only the plinth follows the road grade.
            if (a.y!==b.y) for(const [data,first] of [[mesh.data,startVertex],[lamps.data,firstLamp]]) {
              const base=altitude(road,s+width/2);
              for(let i=first;i<data.length;i+=8) {
                const along=(data[i]-a.x)*ux+(data[i+2]-a.z)*uz;
                data[i+1]+=(base-altitude(road,along))*clamp(data[i+1]/3,0,1);
              }
            }
          }
          s+=width+(road.name==="King’s Road"?0.08:rand()<0.18?4:0.4);
        }
      }
    }
    for(let s=12+24*Math.ceil((start-9)/24);s<end-2;s+=sea?48:24) {
      if (open(s,1)) continue;
      if (road.name==="Kowloon City Road" && side===road.plaza.side && Math.abs(s-road.plaza.along)<42) continue;
      mesh.box(...edge(s,wall+0.05,3.3),0.12,6.6,0.12,0x27323b);
      wire(s,side,0.1,t=>[wall+0.05-t*(pavement+1.45),6.55+0.95*t*(2-t)]);
      const p = edge(s,width-1.4,7.44);
      mesh.box(...p,0.66,0.09,0.3,0xfff0d7);
      const color = peak ? 0xffc780 : road.main ? 0xffebcc : 0xffd5a0;
      mesh.posts[side>0?1:0]+=2**(Math.floor(s/24)-Math.floor(start/24));
      halo(lamps,p,color,60);
      halo(lamps,p,color,70);
      if (tram && side===1) wire(s,side,0.045,t=>[(t-0.5)*2*wall,6.1+2.6*(t-0.5)**2]);
      if (road.lookout) for(const y of [4.5,3.55]) lantern((x,h,z)=>edge(s+z,wall-0.18+x,y+h));
      if (bridge || airfield || peak) continue;
      const festive=road.name==="Tung Choi Street" || road.name==="Temple Street" || road.name==="Pak Tai Street" || road.name==="Pei Ho Street";
      if (!festive && (s%48===12 || road.district==="Happy Valley" || road.name==="Taikoo Place")) continue;
      for(const y of [4.5,3.62]) lantern((x,h,z)=>edge(s+z,wall-0.1+x,y+h));
      if (!sea && side===1 && !coast && (festive || width<7) && s%48===36) {
        const cord = t=>[(t-0.5)*2*wall,7+8*(t-0.5)**2];
        wire(s,side,0.05,cord);
        for(let i=1;i<14;i++) {
          const [x,h] = cord(i/14);
          lantern((u,y,z)=>point(s+z,x+u,h-0.35+y));
        }
      }
    }
    if (bridge) {
      for(const d of [0.25,0.75]) {
        const z = d*length;
        mesh.box(...edge(z,wall+1.45,24),2.6,50,2.6,0x273c51);
        mesh.box(...edge(z,wall+1.45,49),2,0.4,2,0xff3625);
        halo(lamps,edge(z,wall+1.45,49.5),0xff2512,70);
        for(let i=-7;i<=7;i++) {
          const u = z+length*i*0.03, h = 47-Math.abs(i);
          if (open(u,6)) continue;
          mesh.quad(edge(z,wall+1.45,h),edge(z,wall+1.45,h+0.32),edge(u,wall+0.2,0.6),edge(u,wall+0.2,0.2),0x93acbc);
        }
        if (side===1) mesh.quad(point(z,-wall,29),point(z,wall,29),point(z,wall,32),point(z,-wall,32),0x384353);
      }
    }
  }
  // Bend static geometry once. All street surfaces and light anchors use the same height.
  if (a.y || b.y || coast===3) for(const {data} of [mesh,lamps]) {
    for(let i=0;i<data.length;i+=8) {
      data[i+1]+=roadHeight(road,data[i],data[i+2]);
    }
  }
  return {mesh,lamps};
}
