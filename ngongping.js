"use strict";

function monastery(mesh,lights,pos) {
  mesh.box(...pos(-34,-23,-68),90,27,66,0x545047);
  for(const i of [-1,0,1]) {
    const x=-36+i*26;
    mesh.box(...pos(x,-5,-69),22,13,32,0x7d3524);
    for(let j=-4;j<=4;j++) {
      mesh.box(...pos(x+j*2.35,-4,-52.9),1.85,5,0.28,0xffbb60);
      mesh.box(...pos(x+j*2.35,-4,-85.1),1.85,5,0.28,0xe89c41);
      mesh.box(...pos(x+j*2.35,-4,-85.3),0.17,5,0.12,0x851d11);
      mesh.box(...pos(x+j*2.35,-4,-52.71),0.17,5,0.1,0x943124);
      mesh.box(...pos(x+j*2.35,-4,-52.63),2,0.22,0.1,0x943124);
    }
    for(const y of [-7,-1,1]) mesh.box(...pos(x,y,-52.3),23,0.39,0.7,0xeca842);
    for(let z=-81;z<=-57;z+=4) {
      mesh.box(...pos(x+11.1,-4,z),0.28,8,2.95,0xb86936);
      mesh.box(...pos(x-11.2,-8,z),0.8,12,0.8,0xb53517);
      mesh.box(...pos(x-10.94,-8,z+1.9),0.3,5,3.18,0xffb757);
    }
    for(const y of [-7,-1,1]) mesh.box(...pos(x,y,-85.6),23,0.39,0.7,0xeca842);
    for(const h of [1,6]) for(const side of [-1,1]) {
      const roof=(d,z)=>pos(x+d*side,h+6*(1-d/14)**2+2*(z/19)**6,-69+z);
      for(const d of [-19,19]) {
        for(let j=0;j<14;j+=2) {
          const edge=(u,y)=>pos(x+u*side,h+y+6*(1-u/14)**2+2,-69+d);
          mesh.quad(edge(j,0),edge(j+2,0),edge(j+2,-0.32),edge(j,-0.32),0xe2a642);
        }
        mesh.box(...roof(14,d),0.41,1.55,0.41,0xeeb252);
        halo(lights,roof(14,d),0xe89939,60);
      }
      for(let j=0;j<14;j+=2) for(let k=-19;k<19;k+=2) {
        mesh.quad(roof(j,k),roof(j+2,k),roof(j+2,k+2),roof(j,k+2),k%4===1?0x45685d:0x284f47);
      }
    }
  }
}

// The statue faces north. Local x points uphill from the stairs.
function ngongPing(mesh,lights) {
  const pos=(x,y,z)=>[buddhaSite.x+x,buddhaSite.y+y,buddhaSite.z+z];
  const body=(x,y,z)=>pos(x*1.48,7.5+(y-7.5)*1.57,z*1.48);
  const bronze=0x916948, warm=0xb99465, shade=0x392c22, robe=0x624838, hair=0x263933;
  const tau=Math.PI*2;
  const polar=(a,r,y)=>pos(r*Math.cos(a),y,r*Math.sin(a));
  for(const [r,h,u,v,c] of [[87,-29,58,-1,0x253d2d],[58,-1,31,-1,0x9e896d],[31,-1,31,0,0x94826a],
    [31,0,23,0,0xa07d59],[23,0,23,2.6,0x705349],[23.6,2.6,23.6,3,0xe5b570],
    [23.6,3,19,3,0x98734e],[19,3,19,5.1,0x5d493b],[19.4,5.1,19.4,5.5,0xf2bc71],
    [19.4,5.5,15,5.5,0x8c6b51],[15,5.5,15,7.5,0x53332a],[15,7.5,0,7.5,0x8c6749]]) {
    for(let i=0;i<64;i++) {
      const a=i*tau/64,b=(i+1)*tau/64;
      const rim=(t,d,y)=>h< -1?[...polar(t,d,y),2100+t*39,y*1.6]:polar(t,d,y);
      mesh.quad(rim(a,r,h),rim(b,r,h),rim(b,u,v),rim(a,u,v),rgb(c,0.87-0.18*Math.cos(a)+0.05*(i%2)));
      if (h===0) {
        mesh.quad(polar(a,23.1,0.24),polar(b,23.1,0.24),polar(b,23.1,2.42),polar(a,23.1,2.42),0x402725);
        mesh.box(...polar(a,23.2,1.4),0.38,2.75,0.38,0xc59255);
        if (i%2) {
          mesh.quad(polar(a+0.017,23.22,0.6),polar(b-0.017,23.22,0.6),polar(b-0.017,23.22,2.17),polar(a+0.017,23.22,2.17),0xeab369);
          if (i%4===1) halo(lights,polar(a,23.4,2.22),0xd98b41);
        }
      }
    }
  }
  for(const [r,h] of [[30.5,0],[23,3],[19,5.5]]) for(let i=0;i<80;i++) {
    if (r>30 && Math.abs(40-i)<3) continue;
    const a=i*tau/80,b=(i+1)*tau/80;
    mesh.box(...polar(a,r,h+0.7),0.34,1.5,0.34,0xe6cc9a);
    for(const y of [h+0.35,h+1.1])
      mesh.quad(polar(a,r,y),polar(b,r,y),polar(b,r,y+0.18),polar(a,r,y+0.18),0xc9ae87);
  }
  // Two overlapping rows of pointed lotus petals.
  for(let j=0;j<2;j++) for(let i=0;i<28;i++) {
    const a=(i+0.5*j)*tau/28;
    const petal=(u,t)=>{
      const w=Math.sin(Math.PI*t)**0.68;
      const r=14.1+4.2*t+2.35*w-1.6*u*u*w-j*0.68;
      return polar(a+u*w*0.127,r,7.2+t*5.2+j*1.9);
    };
    for(let k=0;k<5;k++) for(let l=-2;l<2;l++) {
      const p=(u,v)=>petal((l+u)/2,(k+v)/5);
      mesh.quad(p(0,0),p(1,0),p(1,1),p(0,1),rgb(l<0?0xc58548:0x98603b,0.49+0.15*k+0.21*Math.cos(j*0.4+l*0.78)));
    }
  }

  // Each row gives the height, depth, half width and forward offset of a cross section.
  let place=pos;
  function sculpt(rows,color,count=24) {
    for(let i=0;i<count;i++) {
      const a=tau*i/count,b=tau*(i+1)/count;
      const at=([y,d,w,x=0,z=0],u)=>place(x+d*Math.cos(u),y,z+w*Math.sin(u));
      const key=-Math.cos((a+b)/2+0.51);
      const glint=Math.max(0,key)**14;
      for(let j=1;j<rows.length;j++) {
        const lo=rows[j-1],hi=rows[j];
        const rise=hi[0]-lo[0], bevel=lo[1]-hi[1];
        const tilt=bevel/Math.hypot(rise,bevel);
        const light=0.67+0.33*key+0.34*tilt;
        const tint=rgb(color,light);
        tint[0]+=0.32*glint*(1-tilt*tilt);
        tint[1]+=0.13*glint+0.057*(1-key);
        tint[2]+=0.063*(1-key);
        mesh.quad(at(lo,a),at(lo,b),at(hi,b),at(hi,a),tint);
      }
    }
  }
  function form(x,y,z,d,h,w,c,n=10) {
    const rows=[];
    for(let i=-2;i<=2;i++) {
      const a=i*Math.PI/4;
      rows.push([y+h*Math.sin(a),d*Math.cos(a),w*Math.cos(a),x,z]);
    }
    sculpt(rows,c,n);
  }
  for(const side of [-1,1]) for(let i=0;i<3;i++) {
    const a=Math.PI+side*(0.62+0.41*i), x=27*Math.cos(a), z=27*Math.sin(a);
    mesh.box(...pos(x,0.35,z),3.7,0.7,3.7,0x866344);
    form(x,1.4,z,1.4,1,1.55,robe);
    form(x,2.8,z,0.86,1.7,0.9,bronze);
    form(x,4.7,z,0.59,0.78,0.59,warm);
    form(x,5.44,z,0.38,0.52,0.38,hair);
    for(const s of [-1,1]) {
      const sleeve=(u,h,t)=>polar(a+s*t,u,h);
      mesh.quad(sleeve(27,3.8,0.03),sleeve(24.8,3.6,0.021),sleeve(25.3,2.3,0.026),sleeve(27.5,1.3,0.054),0x805941);
      form(25*Math.cos(a+s*0.018),3.68,25*Math.sin(a+s*0.018),0.22,0.3,0.23,warm);
      for(let j=0;j<3;j++) form(x+s*(j+1)*0.13,5.62-j*0.14,z,0.11,0.49,0.13,0xc29d53,6);
    }
    const p=(r,h)=>polar(a,r,h);
    mesh.quad(p(27.5,2.1),p(25.1,3.36),p(25.1,3.82),p(27.5,3.6),0xbd864c);
    form(x*0.92,3.93,z*0.92,0.68,0.24+i*0.13,0.66,0xeeb670);
  }

  place=body;
  sculpt([[7.3,9.6,9.6],[8.8,11,11],[10.3,11.4,11.4],[11,8,8]],robe);
  sculpt([[10,5.8,9.2],[11.3,7.6,10.9],[13.2,7.3,10.4],[15.2,5.3,7.5],[16,5.3,6.8]],bronze);
  sculpt([[13,5.4,7.8],[16,5.1,6.2],[19,4.83,6.1],[21,4.76,6.9],[22.7,4.34,7.1],[23.8,3.6,5.7],[24.6,2.8,3.4],[25,2.7,2.7]],robe);
  sculpt([[17,4.9,4.7],[21.5,4.95,5],[23,4.3,4.9],[24.5,2.8,3],[25,2.55,2.76],[27,2.45,2.7]],bronze);
  for(const side of [-1,1]) {
    form(-2.3,12.65,side*5.2,4.65,2.16,5.62,bronze,18);
    form(-5.4,14.2,side*2.9,1.86,1,3.03,warm,16);
    form(0,20.5,side*5.77,2.64,3.52,2.43,robe,16);
    form(-1.5,17.4,side*6.54,2.78,3.35,2.33,bronze,16);
    for(let j=0;j<4;j++) form(-1.7,17.1+j*0.91,side*6.24,2.5,0.73,2.39,robe,16);
  }
  for(let j=0;j<7;j++) for(let i=-12;i<12;i++) {
    const fold=(k,d,h)=>{
      const t=k/12;
      const y=15.1+j*0.86+1.56*t*t+t*j*0.32;
      return body((-5.52+0.099*j)*Math.sqrt(1-t*t)+d,y+h,6.23*t);
    };
    mesh.quad(fold(i,0,0),fold(i+1,0,0),fold(i+1,-0.23,0.45),fold(i,-0.23,0.45),rgb(0x563e31,0.56+0.29*Math.cos(i*0.21+j*0.25)));
    mesh.quad(fold(i,-0.23,0.45),fold(i+1,-0.23,0.45),fold(i+1,0,0.8),fold(i,0,0.8),rgb(0xaa7744,0.76+0.37*Math.cos(i*0.31+j*0.3)));
  }
  form(-4.3,15.76,-4.88,2.6,1.42,3.55,bronze,16);
  form(-6,16,-1.7,1.2,0.8,2.75,warm);
  for(let i=0;i<4;i++) form(-6.87+i*0.52,16.33,0.8,0.29,0.31,1.67,warm);
  sculpt([[15,1.8,1.7,-2.5,6.8],[16.4,2.2,2,-3.1,7.4],[19.3,1.64,1.6,-4.42,7.55],
    [22.2,1.13,1.18,-5.14,7.66],[23.2,0.83,1.58,-5.4,7.8],[25.4,0.62,1.48,-5.48,7.9],[26,0.4,1.32,-5.46,7.9]],warm,16);
  for(let i=-1;i<=2;i++) form(-5.46,26.29,7.53+0.69*i,0.39,2.21-Math.abs(i)*0.24,0.36,warm,12);
  form(-5.8,24.26,6.28,0.53,1.26,0.54,warm);
  form(-6.23,24.15,7.8,0.07,0.39,0.4,0xf4c383);

  // Incline the head towards the stairs. The eyelids and curls share the pivot.
  place=(x,y,z)=>body(x*0.975-(y-25)*0.222,25+(y-25)*0.975+x*0.222,z);
  sculpt([[24.6,1.32,1.41,-1.33],[25.25,2.24,2.25,-0.97],[26.5,2.89,2.96,-0.67],
    [27.9,3.21,3.29,-0.56],[29.1,3.16,3.28,-0.54],[30.4,3.05,3.15,-0.38],[31,2.6,2.7]],warm,32);
  for(const side of [-1,1]) {
    form(-0.2,27.23,side*3.18,0.84,2.1,0.64,bronze);
    form(-0.9,27.49,side*3.32,0.22,1.12,0.34,shade);
    for(let i=0;i<9;i++) {
      const lid=(j,h)=>{
        const z=0.48+j*0.23;
        return place(-0.67-3.23*Math.sqrt(1-(z/3.29)**2),27.98+0.008*(j-4)**2+h,side*z);
      };
      mesh.quad(lid(i,0),lid(i+1,0),lid(i+1,0.14),lid(i,0.14),shade);
      const brow=(j,h)=>lid(j,0.77-0.026*(j-4)**2+h);
      mesh.quad(brow(i,0),brow(i+1,0),brow(i+1,0.16),brow(i,0.16),0x683e2b);
    }
  }
  sculpt([[27,0.12,0.38,-3.68],[27.36,0.6,0.53,-3.91],[28.8,0.22,0.24,-3.63]],bronze,12);
  for(let i=-8;i<8;i++) {
    const lip=(j,h)=>place(-3.91+0.22*(j/8)**2,26.48+0.17*(j/8)**2+h*(1-(j/8)**2),j*0.11);
    mesh.quad(lip(i,0),lip(i+1,0),lip(i+1,0.19),lip(i,0.19),0x7d432c);
    mesh.quad(lip(i,0),lip(i+1,0),lip(i+1,-0.18),lip(i,-0.18),0xb77343);
  }
  form(-3.73,29.28,0,0.15,0.19,0.19,0xffdb94);
  form(0,30.77,0,3.54,2.4,3.57,hair,24);
  form(0,32.79,0,1.8,1.2,1.83,hair,16);
  for(let i=0;i<5;i++) {
    const r=[3.35,3.45,3.2,2.58,1.78][i], count=Math.floor(r*8);
    for(let j=0;j<count;j++) {
      const a=(j+i*0.5)*tau/count;
      form(r*Math.cos(a),30.31+i*0.69+Math.min(0,0.7-1.42*Math.cos(a)),r*Math.sin(a),0.47,0.44,0.45,0x475047,6);
    }
  }
  monastery(mesh,lights,(x,y,z)=>[444+x,226+y,-4178+z]);
}

function villagePaving(mesh,road,point,start,end) {
  const w=road.width;
  const lines=[-w,-6.5,-6.32,-5.7,-2.9,-0.78,0.78,2.9,5.7,6.32,6.5,w];
  for(let s=start,row=0;s<end;s+=1.2,row++) {
    const t=Math.min(end,s+1.2);
    const tile=(u,d)=>[...point(u,d),7300+u*0.86,d*1.64];
    for(let i=1;i<lines.length;i++) {
      const a=lines[i-1],b=lines[i],band=Math.abs(i-6);
      const c=band===4?0xbb935c:band===3 || band===5?0x363736:band===0?0x807056:0x57524a;
      mesh.quad(tile(s,a),tile(t,a),tile(t,b),tile(s,b),c);
    }
    if (row%4===0 && t-s>1) {
      mesh.quad(point(s,0,0.022),point(s+0.56,-0.55,0.022),point(t,0,0.022),point(s+0.56,0.55,0.022),0xd9ac68);
    }
  }
}

function piazza(mesh,lights) {
  // The Pai Lau frames the last straight. Keep the centre bay clear for cars.
  const gate=(u,h,d=0)=>[220+d,205+h,-4150+u];
  for(const s of [-1,1]) {
    for(const w of [13,21]) {
      const h=w===13?14:10;
      mesh.box(...gate(s*w,0),2.7,7,3.8,0x8e836f);
      mesh.box(...gate(s*w,h/2),1.25,h,1.25,0xe9dbbc);
      for(const y of [2.4,h-1.6,h]) mesh.box(...gate(s*w,y),1.9,0.64,1.9,0xceb185);
      halo(lights,gate(s*w,h-2,-0.77),0xffb562,60);
    }
    for(const [x,w,h] of [[0,15,12],[17,6.3,9],[-17,6.3,9]]) {
      const p=(u,v,d)=>gate(x+u*w,h+v,s*d);
      mesh.quad(p(-1,-2,0.8),p(1,-2,0.8),p(1,0,0.8),p(-1,0,0.8),0xd6c6a9);
      for(let i=-12;i<12;i++) {
        const roof=(k,t,y)=>p(k/12,1.96*(k/12)**6+2.6*t*t+y,3.6*(1-t));
        mesh.quad(roof(i,0,0),roof(i+1,0,0),roof(i+1,0,0.34),roof(i,0,0.34),0xeeb252);
        for(const t of [0,0.5]) mesh.quad(roof(i,t,0.34),roof(i+1,t,0.34),roof(i+1,t+0.5,0.34),roof(i,t+0.5,0.34),i%2?0x395746:0x234d41);
      }
    }
    for(const u of [-12,12]) {
      for(const h of [3.2,8.1,11.7]) mesh.box(...gate(u,h,s*1.3),1.25,0.4,0.75,0xebad50);
      for(let j=0;j<4;j++) {
        const p=gate(u,9.3-j*1.05,s*1.46);
        mesh.box(...p,0.84,0.83,0.84,0xbc2318);
        halo(lights,p,0xff6623);
      }
    }
    for(const h of [9.6,12.1]) mesh.box(...gate(0,h,1.02*s),23,0.22,0.23,0xbd772e);
    signPanel(mesh,"buddha",(u,v)=>gate(12*u-6,9.3+3.9*v,s*1.1));
    for(let i=0;i<5;i++) {
      // The southwest corner must clear the diagonal approach from Sham Wat Road.
      const x=(s<0?72:61)+i*21,z=-4145+s*29,y=194+2*i;
      if (s>0 && i===2) {
        const floor=(a,b)=>[x+a,y-0.8,z+b];
        paving(mesh,floor(-10,-13),floor(10,-13),floor(10,12),floor(-10,12),0x6a6456);
        mesh.box(x,y-8,z,20,14.3,25,0x494835);
        mesh.box(x,y+0.65,z+10,20,3.8,0.65,0x967652);
        banyan(mesh,x,y-1,z,6,randomSource(78));
        mesh.box(x+6,y,z+6,5.8,1.8,2,0x964624);
        mesh.box(x+6,y+3.3,z+6,6.6,0.25,3,0x295344);
        for(const u of [3.4,8.6]) mesh.box(x+u,y+1.6,z+6,0.18,3.2,0.18,0x803021);
        signPanel(mesh,"village",(a,b)=>[x+3+6*a,y+2.67+2.8*b,z+4.42]);
        for(const d of [-7,7]) {
          mesh.box(x+d,y+1,z-6,0.46,4,0.46,0x784c35);
          mesh.box(x+d,y+3,z-6,1,1.34,1,0xe95625);
          halo(lights,[x+d,y+3,z-6],0xff932d,60);
        }
        continue;
      }
      mesh.box(x,y-5,z,20,22,25,0x514637);
      const shop=(u,h,d=0)=>[x+u,y+h,z-s*(12.6+d)];
      if (i===0 || i===4) {
        const end=(u,h,d=0)=>shop((i?1:-1)*(10.1+d),h,u-24);
        windows(mesh,end(0,-2),end(23,-2),6,7,1,0xba9062,350);
        windows(mesh,end(0,5),end(23,5),4,7,1,0x897456);
        for(const y of [0,4]) mesh.quad(end(0,y),end(23,y),end(23,y+0.42,0.65),end(0,y+0.42,0.65),0x82341c);
        for(const u of [1,11,22]) mesh.box(...end(u,2,0.3),0.38,14,0.46,0x772f1f);
      }
      const trade=(s>0?["tea","gifts","village","vegetarian","bakery"]:["noodles","coffee","dessert","photo","books"])[i];
      const closed=trade==="gifts" || trade==="photo" || trade==="books";
      if (!closed) windows(mesh,shop(-9,0),shop(9,0),5,7,1,0xeeb97e,350);
      for(const x of [-9,-3,3]) shopDisplay(mesh,(u,h,d)=>shop(u,h*1.41,-d),x,trade,closed);
      windows(mesh,shop(-9,6),shop(9,6),4,7,1,0x926d52,200);
      signPanel(mesh,trade,(u,v)=>shop(s*(u*12-6),4.4+v*2.7,0.4));
      for(const u of [-9,-3,3,9]) {
        mesh.box(...shop(u,5,0.6),0.42,10,0.48,0xa6361d);
        mesh.box(...shop(u,9.4,1),1.4,0.44,1.36,0xd78c38);
        mesh.box(...shop(u,9.8,1.3),2.6,0.38,1.66,0x8e3724);
      }
      mesh.box(...shop(0,4.2,0.82),20.5,0.32,1.76,0x683518);
      mesh.box(...shop(0,4.32,1.7),20.5,0.12,0.14,0xffb653);
      for(const u of [-8,8]) {
        signPanel(mesh,trade,(a,b)=>shop(u,4.85+4.4*b,0.74+1.51*a),true);
      }
      if (!closed) halo(lights,shop(0,4,0.65),0xffad4d,60);
      for(const d of [-1,1]) {
        const roof=(u,t)=>[x+u,y+10+5*t**2+(u/11)**6,z+d*15*(1-t)];
        for(let j=-11;j<11;j++) for(const t of [0,0.5])
          mesh.quad(roof(j,t),roof(j+1,t),roof(j+1,t+0.5),roof(j,t+0.5),j%2?0x285248:0x263e39);
      }
    }
  }
}

// The wheel contact follows the continuous grade through the middle of each tread.
function templePaving(mesh,lamps,road,point,start,end) {
  const {width}=road, wall=width+pavement;
  const steps=road.name==="Buddha Steps";
  // A continuous stone bed closes subpixel gaps between adjacent risers.
  for(let s=start;s<end;s+=1) {
    const t=Math.min(end,s+1);
    for(let d=-width;d<width;d+=1.5)
      mesh.quad(point(s,d,-0.05),point(t,d,-0.05),point(t,d+1.5,-0.05),point(s,d+1.5,-0.05),0x726857);
  }
  const count=steps?268:12;
  for(let i=0;i<count;i++) {
    const s=mix(start,end,i/count),t=mix(start,end,(i+1)/count);
    const rise=(altitude(road,t)-altitude(road,s))/2;
    const floor=(u,v,h)=>[...point(u,v,h),6400+u*(steps?0.25:0.6),v*0.64];
    mesh.quad(floor(s,-width,rise),floor(s,width,rise),floor(t,width,-rise),floor(t,-width,-rise),steps?0xa89880:0x857867);
    if (steps) mesh.quad(point(s,-width,rise),point(s,width,rise),point(s,width,-rise-0.01),point(s,-width,-rise-0.01),i%17?0x5a4f3d:0xe9b771);
  }
  for(const side of [-1,1]) {
    const at=(u,h,d=0)=>point(u,side*(wall+d),h);
    if (steps) {
      for(const s of [start+2,end-2]) {
        mesh.box(...at(s,3.8,1.9),0.17,11,0.17,0x987143);
        mesh.box(...at(s,9.25,1.9),0.37,0.5,0.37,0xffcd6f);
        for(let i=0;i<5;i++) {
          const flag=(u,v)=>at(s+0.4*u,8.9-v-0.2*u,1.9+1.6*u);
          mesh.quad(flag(0,i),flag(1,i),flag(1,i+1),flag(0,i+1),[0x3157a9,0xffcd45,0xdc2f1e,0xffefdf,0xe58537][i]);
        }
      }
    }
    for(let i=0,n=steps?12:4;i<n;i++) {
      const s=mix(start,end,i/n),t=mix(start,end,(i+1)/n);
      if (steps) {
        const tread=(u,d)=>at(u,0.052,d-pavement);
        mesh.quad(tread(s,-0.65),tread(t,-0.65),tread(t,0),tread(s,0),0x6c5134);
        mesh.quad(tread(s,-0.72),tread(t,-0.72),tread(t,-0.65),tread(s,-0.65),0xecc17a);
      }
      mesh.box(...at(s,0.82),0.54,1.59,0.54,0xc3ac88);
      mesh.box(...at(s,1.65),0.68,0.24,0.68,0xe4c898);
      for(const y of [0.61,1.21]) mesh.quad(at(s,y),at(t,y),at(t,y+0.2),at(s,y+0.2),0xe2c697);
      if (i%2===0) {
        mesh.box(...at(s,2.13),0.52,0.86,0.52,0xffbc53);
        mesh.box(...at(s,2.62),0.88,0.19,0.88,0x4c4940);
        halo(lamps,at(s,2.13),0xff8127,60);
      }
      if (!steps) continue;
      mesh.quad(at(s,0.1),at(t,0.1),at(t,-4,18),at(s,-4,18),0x284832);
      if (i%3===0) banyan(mesh,...at(s,-1.7,7),4.6,randomSource(532+i*side),4);
    }
  }
}

// Six armoured guardians face the Bodhi Path from each side.
function guardian(mesh,lights,x,y,z,side,i) {
  const p=(u,h,d=0)=>[x+u,y+h,z+side*d];
  const stone=0x9f9077, trim=0xc6aa72;
  mesh.box(...p(0,1.28),3.6,1.3,3,0x776451);
  mesh.box(...p(0,2),3.9,0.22,3.3,trim);
  const levels=[[2,1.35],[2.5,1.26],[3.5,0.74],[4.5,1.13],[4.8,0.49],[5.3,0.54],[5.8,0.45],[6.3,0.12]];
  for(let j=0;j<10;j++) {
    const rim=(k,a)=>p(Math.sin(a*Math.PI/5)*levels[k][1],levels[k][0],Math.cos(a*Math.PI/5)*levels[k][1]*0.73);
    for(let k=0;k<levels.length-1;k++) {
      mesh.quad(rim(k,j),rim(k,j+1),rim(k+1,j+1),rim(k+1,j),rgb(k===5?trim:stone,0.79+0.18*Math.cos(j)));
    }
  }
  for(const d of [-1,1]) {
    mesh.box(...p(d,4.38),0.82,0.48,1.34,trim);
    mesh.box(...p(d,3.9,-0.23),0.52,0.85,0.73,stone);
    mesh.box(...p(d*0.68,3.8,-0.73),0.94,0.46,0.51,stone);
  }
  const u=i%2?1.32:-1.32;
  mesh.box(...p(u,4.3,-0.57),0.11,4.3,0.11,0x69503c);
  mesh.tri(p(u-0.31,6.25,-0.57),p(u+0.31,6.25,-0.57),p(u,7.32,-0.57),trim);
  halo(lights,p(0,2.25,-1.54),0xff9945,60);
}

function templeGardens(mesh,lights) {
  const rand=randomSource(480);
  // A figure of eight on the terraced slope beside the processional avenue.
  const path=a=>[270+38*Math.sin(a),207+2.6*Math.sin(a)+1.2*Math.sin(3*a),-4078+19*Math.sin(2*a)];
  for(let i=0;i<38;i++) {
    const a=2*Math.PI*(i+0.5)/38;
    const [x,y,z]=path(a);
    const h=i===22?11:8+rand()*2;
    const [u,next,v]=path(a+2*Math.PI/38);
    mesh.quad([x-3,y,z],[x+3,y,z],[u+3,next,v],[u-3,next,v],0x775f42);
    mesh.box(x,y-9,z,8,18,8,0x535341);
    mesh.box(x,y+h/2,z,1.15,h,0.87,0x965c31);
    if (i!==22) for(let j=1;j<11;j++) {
      const mark=(u,v)=>[x+u,y+h-j*0.59+v,z-0.45];
      const w=0.16+rand()*0.17;
      mesh.quad(mark(-w,0.12),mark(w,0.14),mark(w,0.05),mark(-w,0.02),0x38241e);
      mesh.tri(mark(-0.02,0.24),mark(w,-0.18),mark(-w,-0.19),0x42291c);
    }
    if (i%3===0) halo(lights,[x,y+0.8,z-0.58],0xff9a45,60);
  }
  for(const s of [-1,1]) {
    const z=-4150+s*26;
    for(let i=0;i<6;i++) {
      const x=241+16*i,y=207+i;
      mesh.box(x,y-8,z,16.3,17,14,0x635b4d);
      mesh.box(x,y+0.6,z,16.4,0.42,14.4,0xb7a58d);
      guardian(mesh,lights,x,y,z-s*5,s,i);
      banyan(mesh,x+6,y+0.81,z+s*4,4+rand()*3,rand,4);
    }
    // A bell tower and a drum tower flank the forecourt.
    const x=366,z0=-4244+s*23;
    mesh.box(x,205,z0,15,24,17,0x766354);
    for(const u of [-5,5]) for(const v of [-5,5]) mesh.box(x+u,222,z0+v,0.78,12,0.78,0x9f271c);
    for(const h of [226,230]) for(const u of [-1,1]) {
      const roof=(t,v)=>[x+8*u*t,h+3.4*(1-t)**2+1.9*(v/8)**6,z0+v];
      for(let j=-8;j<8;j++) for(const t of [0,0.5]) mesh.quad(roof(t,j),roof(t,j+1),roof(t+0.5,j+1),roof(t+0.5,j),j%2?0x366254:0x224038);
      mesh.box(x+u*5,h-0.25,z0,1.1,0.54,16,0xfcac46);
    }
    mesh.box(x,223,z0,0.22,7,0.22,0x7c6249);
    for(let j=0;j<16;j++) {
      const rim=(k,h,r)=>[x+r*Math.cos(k*Math.PI/8),h,z0+r*Math.sin(k*Math.PI/8)];
      mesh.quad(rim(j,220,2.6),rim(j+1,220,2.6),rim(j+1,224,1.5),rim(j,224,1.5),j%3?0xb48345:0xefbc6a);
    }
    halo(lights,[x-3,221,z0],0xff9437,60);
  }
  // Leave the axial view through the trees open on both sides of the hill.
  for(let i=0;i<80;i++) {
    const a=2*Math.PI*i/80;
    if (Math.abs(Math.sin(a))<0.4 || Math.sin(a)<-0.55) continue;
    const r=61+rand()*11;
    const x=buddhaSite.x+r*Math.cos(a),z=buddhaSite.z+r*Math.sin(a);
    const y=buddhaSite.y-1-(r-58)*28/29;
    banyan(mesh,x,y,z,3+rand()*3.5,rand,3);
    if (i%3===0) halo(lights,[x,y+2,z],0xf68037,60);
  }
}

// The upper gallery frames the pond from the eastern bend of Lotus Terrace.
function lotusPond(mesh,lights) {
  const rand=randomSource(211);
  const x=462,z=-3951;
  mesh.box(x,185,z,192,32,84,0x514b3c);
  const shore=(j,r,y)=>[x+86*r*Math.cos(j*Math.PI/28),y,z+35*r*Math.sin(j*Math.PI/28)];
  for(let i=0;i<56;i++) {
    const water=j=>[...shore(j,1,202),185,0];
    mesh.tri(water(i),water(i+1),[x,202,z,185,0],0);
    mesh.quad(shore(i,1,202),shore(i+1,1,202),shore(i+1,1.08,204),shore(i,1.08,204),0x52603c);
    mesh.quad(shore(i,1.08,204),shore(i+1,1.08,204),shore(i+1,1.11,198),shore(i,1.11,198),0x314533);
    if (i>1 && i<26 && i%3===0) banyan(mesh,...shore(i,1.08,203),4+rand()*5,rand);
    if (i%2) {
      const [u,h,v]=shore(i,0.82,202.4);
      mesh.box(u,h,v,0.94,0.81,0.94,0xffac55);
      halo(lights,[u,h,v],0xff832e,60);
    }
  }
  for(const s of [-1,1]) {
    const u=x+50*s;
    mesh.box(u,204,z,86,0.7,6,0x836344);
    for(const d of [-1,1]) {
      mesh.box(u,209,z+d*4,86,0.22,0.33,0xea9752);
      mesh.box(u,205.6,z+d*2.7,86,0.18,0.21,0xc45c28);
      for(let j=-42;j<=42;j+=2) mesh.box(u+j,205,z+d*2.7,0.14,1.35,0.14,0x8c3323);
    }
    for(let i=-5;i<=5;i++) {
      const a=u+i*8;
      for(const d of [-2,2]) mesh.box(a,204,z+d,0.43,11,0.43,0x982e1c);
      mesh.box(a,209,z,0.44,0.41,7,0xf5b766);
      if (i%2===0) halo(lights,[a,208,z-2.4],0xff962e,60);
    }
    for(const d of [-1,1]) mesh.quad([u-43,211,z],[u+43,211,z],[u+43,209,z+d*4],[u-43,209,z+d*4],0x275048);
  }
  mesh.box(x,202,z,21,6,21,0x827263);
  for(let i=0;i<8;i++) {
    const p=(j,r,h)=>[x+r*Math.cos((j+0.5)*Math.PI/4),205+h,z+r*Math.sin((j+0.5)*Math.PI/4)];
    mesh.box(...p(i,9,4),0.84,8,0.84,0xa43819);
    mesh.box(...p(i,9,7),1.46,0.44,1.46,0xffb748);
    mesh.box(...p(i,8.9,5.9),0.98,1.23,0.98,0xfc8131);
    mesh.box(...p(i,9,0.51),1.33,1.02,1.33,0xb99766);
    halo(lights,p(i,9,6.6),0xff8a35,60);
    for(const [h,r] of [[7,14],[12,10]]) {
      const eave=(j,t)=>p(i+j,r*(1-t),h+7*t*t+2*(2*j-1)**4*(1-t));
      for(let j=0;j<1;j+=0.125) {
        for(let t=0;t<1;t+=0.25)
          mesh.quad(eave(j,t),eave(j+0.125,t),eave(j+0.125,t+0.25),eave(j,t+0.25),j%0.25?0x265749:0x42715a);
        const a=eave(j,0),b=eave(j+0.125,0);
        mesh.quad(a,b,[b[0],b[1]-0.38,b[2]],[a[0],a[1]-0.38,a[2]],0xffb659);
      }
    }
  }
  mesh.box(x,205,z,21.5,0.42,21.5,0xc19d6b);
  mesh.box(x,224,z,0.52,4,0.52,0xffb548);
}
