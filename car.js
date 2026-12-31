"use strict";

const ink = 0x050b10, alloy = 0xe9f9ff;
const kits = [
  {name:"Cobalt", paint:0x1856df, trim:0xffc241, glow:0x199bff, rim:0xe9aa60, spokes:6, wing:0.31},
  {name:"Pearl", paint:0xfff6de, number:ink, trim:0xff3516, glow:0xff4728, rim:0x656972, spokes:12, wing:0.14},
  {name:"Carbon", paint:0x313947, trim:0xd9ff35, glow:0xb4fd31, rim:0xf2f9fa, spokes:9, wing:0.385},
  {name:"Jade", paint:0x12bc8d, trim:0xffe270, glow:0x40ffac, rim:0xffce73, spokes:12, wing:0.38}
];
const axle = 1.36;

const stencil = {
  A:["010","101","111","101","101"], X:["101","101","010","101","101"], I:["1","1","1","1","1"],
  G:["111","100","101","101","111"], T:["111","010","010","010","010"],
  0:["111","101","101","101","111"], 7:["111","001","010","010","010"]
};

function decal(mesh,word,point,color) {
  let x = 0;
  const length = [...word].reduce((n,c)=>n+stencil[c][0].length+1,-1);
  for (const c of word) {
    stencil[c].forEach((row,i)=>{
      for(let j=0;j<row.length;j++) {
        if(row[j]==="0") continue;
        const u=(x+j)/length, v=1-i/5;
        mesh.quad(point(u,v),point(u+1/length,v),point(u+1/length,v-0.2),point(u,v-0.2),color);
      }
    });
    x+=stencil[c][0].length+1;
  }
}

function wheel({rim,spokes}) {
  const mesh = new Mesh();
  for(let i=0;i<36;i++) {
    const p=(j,r,x)=>[x,r*Math.sin(j*Math.PI/18),r*Math.cos(j*Math.PI/18)];
    const light = 0.8+0.29*Math.sin(i*Math.PI/18);
    mesh.quad(p(i,0.35,-0.13),p(i,0.35,0.13),p(i+1,0.35,0.13),p(i+1,0.35,-0.13),0x11151c);
    for(const side of [-1,1]) {
      const strip = (r,s,x,y,color)=>mesh.quad(p(i,r,side*x),p(i+1,r,side*x),p(i+1,s,side*y),p(i,s,side*y),color);
      strip(0.35,0.323,0.13,0.157,rgb(0x1e222b,light));
      strip(0.323,0.273,0.157,0.16,ink);
      strip(0.273,0.258,0.16,0.165,rgb(alloy,light));
      strip(0.258,0.234,0.165,0.121,rgb(rim,1.08-light*0.68));
      strip(0.234,0.2,0.121,0.098,ink);
      strip(0.2,0.09,0.098,0.098,rgb(0x70757b,light));
      strip(0.09,0,0.098,0.098,ink);
      if (i%(36/spokes)===0) {
        const spoke=(a,b,c,d,h,color)=>mesh.quad(p(i+a,0.255,side*h),p(i+b,0.255,side*h),
          p(i+c,0.048,side*(h-0.034)),p(i+d,0.048,side*(h-0.034)),color);
        const w=spokes===6?0.68:0.34;
        spoke(-w,w,2.1,-1.5,0.156,rgb(rim,0.43));
        spoke(-w,w*0.62,1.68,-1.5,0.16,rgb(rim,light));
        spoke(-w,-w+0.13,-1.1,-1.5,0.161,alloy);
      }
      strip(0.073,0.038,0.136,0.141,rgb(rim,light));
      strip(0.038,0,0.141,0.141,0x15151c);
      if(i%6===0) strip(0.064,0.05,0.143,0.143,alloy);
    }
  }
  return mesh;
}

const pane = v=>[...v,170+v[2],v[1]];

// The two screens, side glass and roof meet at the same four rails.
function cabin(mesh,paint,[rear,back,front,nose,height,pillar],base=0.949,width=0.87) {
  const half = width-0.158;
  for(const side of [-1,1]) {
    const belt = (z,t,w=0)=>[side*(width+(half-width)*t+w),base+(height-base)*t,z];
    const edge = (end,t,x)=> {
      const z= end<0 ? mix(rear,back,t) : mix(nose,front,t);
      const v=belt(z,t);
      v[0]*=x;
      v[1]+=(1-x*x)*(0.009+t*0.046);
      v[2]+=end*(1-x*x)*0.064;
      return v;
    };
    for(let i=0;i<6;i++) {
      const a=i/6,b=(i+1)/6;
      mesh.quad(edge(-1,1,a),edge(-1,1,b),edge(1,1,b),edge(1,1,a),rgb(paint,1.17-0.44*a));
      for(const end of [-1,1]) {
        const glass=(u,t)=>pane(edge(end,t,u));
        mesh.quad(glass(a,0),glass(b,0),glass(b,1),glass(a,1),0x030811);
      }
    }
    const post = (a,b,w,v,color,offset)=>mesh.quad(belt(a,0,offset),belt(a+w,0,offset),belt(b+v,1,offset),belt(b,1,offset),color);
    mesh.quad(pane(belt(rear,0)),pane(belt(back,1)),pane(belt(front,1)),pane(belt(nose,0)),0x030811);
    post(rear,back,0.28,0.14,paint,0.006);
    post(nose-0.085,front-0.078,0.085,0.078,paint,0.006);
    post(pillar,pillar+0.025,0.073,0.073,ink,0.009);
    for(const t of [0,0.95]) {
      const line=f=>belt(mix(rear,back,f),f,0.012);
      const other=f=>belt(mix(nose,front,f),f,0.012);
      mesh.quad(line(t),other(t),other(t+0.05),line(t+0.05),t?paint:ink);
    }
  }
}

function ring(mesh,x,y,z,outer,inner,color) {
  const p = (a,r)=>[x+r*Math.cos(a),y+r*Math.sin(a),z];
  for(let i=0;i<24;i++) {
    const a = i*Math.PI/12, b = (i+1)*Math.PI/12;
    mesh.quad(p(a,outer),p(b,outer),p(b,inner),p(a,inner),color);
  }
}

function tailPanel(braking) {
  const mesh = new Mesh();
  const bright = braking ? 0xffe6ae : 0xff3b1b;
  for(const side of [-1,1]) {
    for(const [x,r] of [[0.766,0.137],[0.457,0.111]]) {
      const band = (depth,outer,inner,color)=>ring(mesh,x*side,0.744,-2.325-depth,r*outer,r*inner,color);
      band(0,1.15,0,ink);
      band(0.003,1.06,0,0x630812);
      band(0.006,0.98,0.54,0xc80d0a);
      band(0.008,0.9,0.71,bright);
      band(0.01,0.62,0.51,braking?0xff8042:0xff2217);
      band(0.012,0.49,0,braking?0xff3619:0x230509);
    }
    for(const x of [0.53,0.815]) {
      ring(mesh,x*side,0.653,2.307,0.069,0,ink);
      ring(mesh,x*side,0.653,2.31,0.056,0.038,0xc0ecff);
      ring(mesh,x*side,0.653,2.311,0.031,0,0xf5ffff);
    }
  }
  if (braking) mesh.box(0,0.962,-2.316,0.49,0.025,0.03,0xff3830);
  return mesh;
}

function bodywork({paint,wing,trim,number=alloy}) {
  const roof=[-1.637,-0.92,0.165,0.966,1.348,-0.56];
  const mesh = new Mesh();
  const hatch=wing>0.5, highWing=wing>0.2 && !hatch;
  mesh.body = true;
  mesh.box(0,0.435,0,1.55,0.55,4.42,ink);

  cabin(mesh,paint,roof);
  // The deck, belt line and hood share the same shoulder profile.
  const profile = [[-2.31,0.94,0.94],[-2.15,1,0.98],[-1.51,1.01,0.97],
    [-0.87,0.956,0.925],[0.89,0.957,0.886],[1.45,0.998,0.86],[2.12,0.94,0.773],[2.284,0.857,0.738]];
  for(const i of [-1,1]) {
    const p = (x,y,z)=>[x*i,y,z];
    for(let k=1;k<profile.length;k++) {
      const edge = (j,index)=>{
        const [z,w,h] = profile[j];
        return p([0,w-0.108,w-0.03,w,w][index],[h+0.026,h,h-0.036,h-0.083,Math.min(0.759,h-0.091)][index],z);
      };
      [paint,rgb(paint,1.36),rgb(paint,0.52),rgb(paint,0.8)].forEach((color,n)=>{
        mesh.quad(edge(k-1,n),edge(k,n),edge(k,n+1),edge(k-1,n+1),color);
      });
    }
    mesh.quad(p(1.012,0.768,1.829),p(0.946,0.684,2.15),p(0.975,0.475,2.15),p(0.975,0.475,1.829),rgb(paint,0.89));
    const panel = (z,y,w=0)=>p(0.961+w+0.025*Math.cos((y-0.57)*6),y,z);
    for(const [y,h,light] of [[0.16,0.33,0.61],[0.33,0.61,0.8],[0.61,0.78,1.02]]) {
      mesh.quad(panel(-0.99,y),panel(0.99,y),panel(0.99,h),panel(-0.99,h),rgb(paint,light));
    }
    mesh.box(i*0.965,0.176,0,0.108,0.106,2.01,paint);
    mesh.box(i*1.005,0.115,0,0.155,0.047,2.04,ink);
    const sweep = (u,y)=>p(1.0,0.184+y,-0.96+1.91*u);
    mesh.quad(sweep(0,0),sweep(1,0),sweep(1,0.04),sweep(0,0.25),ink);
    mesh.quad(sweep(0,0.248),sweep(1,0.04),sweep(1,0.059),sweep(0,0.294),trim);
    for(const z of [-0.74,0.79]) {
      const seam=(y,d)=>panel(z+d-0.08*Math.sin(5*y),y,0.014);
      mesh.quad(seam(0.32,0),seam(0.32,0.008),seam(0.77,0.008),seam(0.77,0),ink);
    }
    mesh.box(i*0.983,0.753,-0.502,0.036,0.036,0.177,ink);
    mesh.box(i*1.003,0.765,-0.502,0.012,0.012,0.151,rgb(paint,1.5));
    for(const z of [-0.91,-0.765,-0.62]) {
      const slash = (u,v)=>p(0.998,0.29+v*0.28,z+u+v*0.219);
      mesh.quad(slash(0,0),slash(0.08,0),slash(0.08,1),slash(0,1),z===-0.62?trim:number);
    }
    decal(mesh,"07",(u,v)=>p(0.994,0.38+v*0.252,i*(u-0.5)*0.4+v*0.052+0.391),number);
    mesh.box(i*1.065,0.148,0,0.036,0.018,1.98,trim);
    for(const z of [-axle,axle]) {
      const arc = (k,r,w)=>p(w,0.35+r*Math.sin(k*Math.PI/12),z+r*Math.cos(k*Math.PI/12));
      for(let k=0;k<12;k++) {
        const top = j=>p(1.012,0.768,z+0.49*Math.cos(j*Math.PI/12));
        mesh.quad(arc(k,0.385,1.085),arc(k+1,0.385,1.085),top(k+1),top(k),
          rgb(paint,0.54+0.51*Math.sin(k*Math.PI/12)));
        mesh.quad(arc(k,0.385,1.085),arc(k+1,0.385,1.085),arc(k+1,0.374,0.76),arc(k,0.374,0.76),ink);
        mesh.quad(arc(k,0.385,1.087),arc(k+1,0.385,1.087),arc(k+1,0.402,1.085),arc(k,0.402,1.085),rgb(paint,1.35));
      }
      for(const end of [-1,1]) {
        const a = z+end*0.385, b = z+end*0.486;
        mesh.quad(p(1.085,0.35,a),p(1.012,0.768,b),p(0.976,0.14,b),p(1,0.14,a),rgb(paint,0.66));
      }
    }

    mesh.quad(p(0.804,0.878,-1.82),p(0.804,0.855,1.06),p(0.87,0.949,0.992),p(0.87,0.949,roof[0]),paint);
    mesh.quad(p(0.87,0.949,0.992),p(0,0.958,1.039),p(0,0.86,1.49),p(0.87,0.846,1.49),paint);
    mesh.quad(p(0.87,0.949,0.992),p(0,0.958,1.039),p(0,0.875,0.86),p(0.87,0.87,0.86),ink);
    for(const z of [-axle,axle]) {
      const x=i*0.994;
      mesh.box(x,0.37,z+0.151,0.024,0.204,0.073,trim);
    }
    mesh.box(i*0.943,0.951,0.705,0.27,0.045,0.091,ink);
    mesh.box(i*1.043,0.993,0.711,0.19,0.101,0.157,paint);
    mesh.box(i*1.046,0.989,0.624,0.174,0.074,0.019,0x25424b);

    if (!hatch) {
      const support = (x,h)=>p(x,0.963+h*wing,-2.025-h*0.135);
      mesh.quad(support(0.65,0),support(0.76,0),support(0.72,1),support(0.66,1),ink);
      mesh.quad(support(0.76,0),p(0.76,0.963,-1.89),p(0.72,0.963+wing,-1.99),support(0.72,1),0x445252);
    }
    if (highWing) {
      const fin = (y,z)=>p(1.027,0.96+wing+y,-2.06+z);
      mesh.quad(fin(-0.07,-0.165),fin(0.12,-0.21),fin(0.08,0.158),fin(-0.03,0.184),ink);
      mesh.quad(fin(0.12,-0.21),fin(0.14,-0.21),fin(0.10,0.158),fin(0.08,0.158),paint);
    }
    for (const x of [0.16,0.32,0.86]) mesh.box(i*x,0.16,-2.27,0.025,0.143,0.31,ink);
    mesh.box(i*0.608,0.18,-2.287,0.217,0.19,0.24,ink);
    ring(mesh,i*0.608,0.18,-2.419,0.108,0.082,0x729bd4);
    ring(mesh,i*0.608,0.18,-2.423,0.101,0.087,alloy);
    mesh.box(i*0.789,0.309,-2.339,0.217,0.031,0.023,0xc52717);
    mesh.box(i*0.667,0.246,-2.331,0.462,0.084,0.042,ink);
    mesh.box(i*0.653,0.239,-2.36,0.422,0.016,0.01,trim);

    // Wrap the rear fascia and bumper around the wheel arches.
    const rear = [
      [0.956,2.305,0.943,paint],[0.933,2.32,0.948,paint],
      [0.892,2.323,0.955,0x11151e],[0.583,2.323,0.963,0x1e2330],
      [0.557,2.316,0.973,ink],[0.532,2.345,0.992,paint],
      [0.496,2.357,1.006,paint],[0.318,2.34,1,paint],
      [0.244,2.311,0.989,paint],[0.213,2.284,0.976,ink],[0.125,2.277,0.933]
    ];
    for(let k=1;k<rear.length;k++) {
      const curve = (j,t)=>{
        const [h,d,w] = rear[j];
        const angle = t*Math.PI/2;
        return p(w*(0.86+0.14*Math.sin(angle)),h,-d+(d-2.1)*(1-Math.cos(angle)));
      };
      const flat = j=>p(0,rear[j][0],-rear[j][1]);
      const color = rear[k-1][3];
      const arch = j=>p(0.978+0.037*rear[j][0],rear[j][0],-1.82);
      mesh.quad(flat(k-1),curve(k-1,0),curve(k,0),flat(k),color);
      const flank = rear[k-1][0]>0.244 ? paint : ink;
      mesh.quad(curve(k-1,1),arch(k-1),arch(k),curve(k,1),rgb(flank,0.78));
      for(let j=0;j<6;j++) {
        mesh.quad(curve(k-1,j/6),curve(k-1,(j+1)/6),curve(k,(j+1)/6),curve(k,j/6),rgb(j>2?flank:color,1-j*0.06));
      }
    }
    for(let j=0;j<10;j++) {
      const a = j/10, b = a+0.1;
      const blade = (t,d,h)=>p(t*(hatch?0.794:highWing?1.01:0.94),
        0.945+wing+0.032*t*t+h,(hatch?-1.814:-2.15)+0.088*t*t+d*(1-t*t*0.24));
      mesh.quad(blade(a,-0.11,0),blade(b,-0.11,0),blade(b,-0.11,0.052),blade(a,-0.11,0.052),ink);
      mesh.quad(blade(a,-0.114,0.012),blade(b,-0.114,0.012),blade(b,-0.114,0.03),blade(a,-0.114,0.03),trim);
      mesh.quad(blade(a,-0.11,0.052),blade(b,-0.11,0.052),blade(b,0.16,0),blade(a,0.16,0),wing>0.2?0x30373f:paint);
    }
  }
  mesh.body = false;
  for (const x of [-0.127,-0.035,0.057]) {
    const slash = (u,v)=>[x+u+0.1*v,0.693+0.101*v,-2.337];
    mesh.quad(slash(0,0),slash(0.052,0),slash(0.052,1),slash(0,1),x>0?trim:alloy);
  }
  mesh.box(0,0.411,-2.353,0.746,0.219,0.02,ink);
  for(const i of [-1,1]) {
    mesh.box(i*0.308,0.427,-2.368,0.075,0.043,0.012,0xb3b6ad);
    mesh.box(i*0.303,0.174,-2.309,0.028,0.145,0.22,0x1d252e);
  }
  mesh.box(0,0.414,-2.369,0.49,0.134,0.016,0xffbb39);
  decal(mesh,"GT07",(u,v)=>[0.317*(u-0.5),0.372+v*0.084,-2.381],ink);
  // Section widths narrow towards the splitter and the leading edge of the bonnet.
  const nose = [[0.097,2.365,1.045,ink],[0.149,2.355,1.04,paint],[0.217,2.29,1,paint],
    [0.441,2.301,0.992,paint],[0.488,2.319,0.982,paint],[0.55,2.284,0.961,ink],
    [0.738,2.279,0.916,paint],[0.765,2.252,0.856]];
  for(const side of [-1,1]) {
    mesh.body = true;
    const edge = (j,k)=>{
      const [y,z,w]=nose[j];
      return [side*[0,w*0.8,w*0.96,w,0.98][k],y,[z,z-0.018,z-0.124,z-0.27,1.82][k]];
    };
    for(let j=1;j<nose.length;j++) for(let k=0;k<4;k++) {
      mesh.quad(edge(j-1,k),edge(j,k),edge(j,k+1),edge(j-1,k+1),rgb(nose[j-1][3],1.1-k*0.15));
    }
    mesh.body = false;
    const corner=(s,y)=>[side*(0.887+0.073*s),y,2.305-0.273*s];
    mesh.quad(corner(0,0.566),corner(1,0.618),corner(1,0.709),corner(0,0.742),0x1d2c37);
    mesh.quad(corner(0,0.743),corner(1,0.712),corner(1,0.732),corner(0,0.763),0xffb04c);
    const lamp=(x,h)=>[side*x,h,2.304];
    mesh.quad(lamp(0.37,0.569),lamp(0.892,0.568),lamp(0.892,0.738),lamp(0.412,0.716),0x20343e);
    mesh.quad(lamp(0.404,0.705),lamp(0.892,0.729),lamp(0.892,0.749),lamp(0.42,0.728),0xe2fcff);
    mesh.box(side*0.798,0.355,2.283,0.242,0.162,0.06,ink);
    mesh.box(side*0.798,0.398,2.318,0.203,0.02,0.014,0xff8d32);
    mesh.box(side*0.63,0.164,2.353,0.546,0.016,0.018,trim);
  }
  mesh.box(0,0.343,2.288,1.143,0.231,0.05,ink);
  for(let j=0;j<6;j++) mesh.box(0,0.254+j*0.035,2.318,0.984,0.009,0.011,0x53626b);
  mesh.box(0,0.651,2.291,0.617,0.132,0.024,ink);
  mesh.box(0,0.659,2.316,0.069,0.083,0.01,0xf24324);
  return mesh;
}

// Keep the wheels and trim in the traffic body buffer to avoid separate draw calls.
function civilian(model) {
  const mesh = new Mesh(), lights = new Mesh();
  const taxi=model===0, hatch=model===2, van=model===3;
  const [paint,roof] = [
    [0xdd2822,[-1.59,-1.055,0.44,1.14,1.504,-0.2]],
    [0xe3e6ee,[-1.79,-0.84,0.25,1.08,1.37,-0.24]],
    [0x537dbd,[-2.08,-1.68,0.38,1.24,1.455,-0.31]],
    [0x337266,[-2.19,-2.085,1.07,1.83,1.91,0.246]]
  ][model];
  const h=van?1.073:0.937;
  mesh.body=true;
  cabin(mesh,taxi?0xe5e7ee:paint,roof,h,0.901);
  // A bevel at each end catches the street lamps as a vehicle turns.
  const stations=[[-2.26,0.822,h-0.085],[-2.13,0.961,h-0.03],[-1.72,0.967,h],
    [1.32,0.959,h],[2.043,0.94,h-0.079],[2.26,0.831,h-0.176]];
  for(const side of [-1,1]) {
    const p=(x,y,z)=>[x*side,y,z];
    const edge=(j,k)=>{
      const [z,w,y]=stations[j];
      return p([0,w-0.08,w,w,w-0.047,0][k],[y+0.009,y,y-0.084,0.366,0.191,0.191][k],z);
    };
    for(let i=1;i<stations.length;i++) for(let k=0;k<5;k++) {
      mesh.quad(edge(i-1,k),edge(i,k),edge(i,k+1),edge(i-1,k+1),rgb(paint,[1.1,1.31,0.86,0.65,0.32][k]));
    }
    for(const i of [0,5]) for(let k=1;k<4;k++) {
      mesh.tri(edge(i,0),edge(i,k),edge(i,k+1),paint);
    }
    for(const i of [0,5]) mesh.tri(edge(i,0),edge(i,4),edge(i,5),paint);
    for(const z of [-1.365,1.365]) {
      const tyre=(i,r,x)=>p(x,0.323+Math.sin(i*Math.PI/7)*r,z+Math.cos(i*Math.PI/7)*r);
      for(let j=0;j<14;j++) {
        const band=(r,u,x,y,c)=>mesh.quad(tyre(j,r,x),tyre(j+1,r,x),tyre(j+1,u,y),tyre(j,u,y),c);
        band(0.323,0.323,0.761,0.989,ink);
        band(0.323,0.207,0.989,0.995,ink);
        band(0.207,0.164,0.995,1,0x84949a);
        band(0.164,0,1,1,j%2?0x263344:0x84949a);
        if (j<7) band(0.36,0.322,0.97,0.982,0x13181c);
      }
    }
    mesh.box(side*0.971,0.402,0,0.023,0.054,2.025,ink);
    mesh.box(side*0.975,h+0.025,roof[3]-0.193,0.204,0.107,0.155,paint);
    if (van) {
      const post=(u,v)=>p(0.912-0.158*v,h+v*(roof[4]-h),u-1.153);
      mesh.quad(post(0,0),post(0.114,0),post(0.114,1),post(0,1),paint);
    }
    for(const z of [-0.877,0.054]) mesh.box(side*0.97,h-0.163,z,0.016,0.029,0.161,0x445661);
    if(van || hatch) {
      mesh.box(side*0.72,h+0.18,-2.042,0.101,0.432,0.087,0x981617);
      mesh.box(side*0.751,h+0.192,-2.064,0.048,0.354,0.082,0xfe3119);
    }
  }
  mesh.body=false;
  if (taxi) {
    mesh.box(0,1.582,0.035,0.537,0.116,0.189,0xffedcd);
    mesh.box(0,1.534,0.035,0.591,0.049,0.215,ink);
    for(const side of [-1,1]) {
      decal(mesh,"TAXI",(u,v)=>[-side*(u-0.5)*0.324,1.56+v*0.065,0.035+side*0.099],0xa81a17);
      mesh.box(side*0.968,0.764,0,0.019,0.035,3.98,0xc0c7ca);
      mesh.box(side*0.981,0.592,0.509,0.015,0.217,0.458,0xf6efe1);
      decal(mesh,"TAXI",(u,v)=>[side*0.994,0.541+v*0.106,0.509+side*(u-0.5)*0.367],0x911212);
    }
  }
  if (hatch) mesh.box(0,1.47,-1.789,1.621,0.061,0.247,0x142436);
  const grille=van?0.265:hatch?0.093:0.17;
  mesh.box(0,0.608,2.268,0.862,grille,0.032,ink);
  for(let i=-1;i<=1;i++) mesh.box(0,0.61+i*grille*0.31,2.289,0.834,0.014,0.012,taxi?0x9ca7ab:0x435062);
  for(const dir of [-1,1]) {
    mesh.box(0,0.334,dir*2.236,1.715,0.152,0.112,0x13191d);
    mesh.box(0,0.431,dir*2.268,1.662,0.023,0.054,0x73787b);
    mesh.box(0,0.37,dir*2.301,0.461,0.127,0.026,dir>0?0xe4ebe2:0xffba24);
  }
  for(const side of [-1,1]) {
    mesh.box(side*0.654,0.634,2.265,0.381,0.158,0.043,ink);
    mesh.box(side*0.637,0.645,2.287,0.315,0.088,0.02,0xd7faff);
    mesh.box(side*0.809,0.639,2.29,0.045,0.106,0.027,0xffb64f);
    const x=van?0.763:0.655, w=van?0.127:0.384;
    mesh.box(side*x,0.681,-2.27,w+0.042,van?0.414:0.199,0.039,0x41080b);
    mesh.box(side*x,0.711,-2.292,w,van?0.277:taxi?0.104:0.061,0.023,0xff1a09);
    mesh.box(side*x,0.622,-2.297,w,0.025,0.027,taxi?0xff8222:0xff351c);
    halo(lights,[side*0.64,0.656,2.31],0xb3d9ee,40);
    halo(lights,[side*0.64,0.656,2.31],0x426580,60);
    halo(lights,[side*x,0.709,-2.327],0xff2109,40);
    for (const dir of [-1,1]) {
      const beam = (x,t)=>[side*0.72+x*(0.47+t*(dir>0?1.9:0.1)),0.035,dir*(2.3+t*(dir>0?12:4)),37+x,t];
      lights.quad(beam(-1,0),beam(1,0),beam(1,1),beam(-1,1),dir>0?0xc0eaff:0xff280b);
    }
  }
  return {mesh,lights};
}

function doubleDecker(east) {
  const mesh=new Mesh(), lights=new Mesh();
  const green=0x135044, cream=0xc4bda5;
  mesh.box(0,0.35,0,1.8,0.66,8.5,0x101419);
  mesh.box(0,2.77,0,2.18,4.52,9.96,green);
  mesh.box(0,5.08,0,2.29,0.16,10.15,cream);
  mesh.box(0,2.7,0,2.24,0.18,10.04,cream);
  for(const d of [-1,1]) {
    const end=(x,y,depth=0)=>[d*x,y,d*(5.04+depth)];
    const side=(z,y)=>[d*1.1,y,z];
    const trim=(z,y)=>[d*1.12,y,z];
    for(const y of [1.32,3.54]) {
      for(let j=0;j<10;j++) {
        const z=j-4.91, light=(j+Math.round(y))%3?0xffdda2:0xb8dbd2;
        if (y<2 && (j===0 || j===9)) {
          mesh.quad(side(z,0.54),side(z+0.81,0.54),side(z+0.81,2.55),side(z,2.55),0x202c2e);
          for(const u of [z+0.05,z+0.44]) {
            mesh.quad(trim(u,0.86),trim(u+0.32,0.86),trim(u+0.32,2.44),trim(u,2.44),0x987551);
            mesh.quad(trim(u,0.56),trim(u+0.32,0.56),trim(u+0.32,0.65),trim(u,0.65),0xffcf71);
          }
          continue;
        }
        mesh.quad(side(z,y),side(z+0.81,y),side(z+0.81,y+1.23),side(z,y+1.23),rgb(light,0.5));
        if ((j+Math.floor(y)+d)%3===0) {
          const seat=(x,h)=>[d*1.11,y+h,z+x];
          mesh.quad(seat(0.06,0),seat(0.71,0),seat(0.56,0.48),seat(0.21,0.48),0x323132);
          mesh.quad(seat(0.26,0.48),seat(0.49,0.48),seat(0.52,0.77),seat(0.23,0.77),0x382f2a);
        }
        mesh.quad(trim(z,y+0.4),trim(z+0.81,y+0.4),trim(z+0.81,y+0.48),trim(z,y+0.48),0x503b2b);
        mesh.quad(trim(z,y+1.1),trim(z+0.81,y+1.1),trim(z+0.81,y+1.19),trim(z,y+1.19),0xffedc4);
      }
      for(const i of [-1,1]) {
        mesh.quad(end(0.06*i,y),end(i,y),end(i,y+0.78),end(0.06*i,y+0.78),0x30434a);
        mesh.quad(end(0.06*i,y+0.78),end(i,y+0.78),end(i,y+1.14),end(0.06*i,y+1.14),0x998267);
        mesh.quad(end(0.06*i,y+1.14),end(i,y+1.14),end(i,y+1.22),end(0.06*i,y+1.22),0xffdfaa);
      }
    }
    for(const y of [0.74,2.57,4.87]) {
      mesh.quad(end(-1.09,y),end(1.09,y),end(1.09,y+0.048),end(-1.09,y+0.048),cream);
      mesh.quad(side(-4.98,y),side(4.98,y),side(4.98,y+0.048),side(-4.98,y+0.048),cream);
    }
    mesh.quad(end(-0.49,5.13),end(0.49,5.13),end(0.49,5.6),end(-0.49,5.6),0xffebbd);
    for(const [j,n] of (east?[1,2,8]:[1,6,3]).entries())
      digit(mesh,n,(u,v)=>end(0.29*(1-j)-u*0.105,5.36+v*0.083,0.02),0x17342f);
    signPanel(mesh,east?"east":"west",(u,v)=>end(0.95-1.9*u,2.84+0.66*v));
    signPanel(mesh,"tea",(u,v)=>side(d*(u-0.5)*3,2.81+0.7*v));
    mesh.box(0,0.51,d*5,2.27,0.28,0.27,0x171b1b);
    const color=d>0?0xfff6cf:0xff360d;
    const rim=(i,r)=>end(r*Math.cos(i*Math.PI/6),1+r*Math.sin(i*Math.PI/6),0.08);
    for(let i=0;i<12;i++) {
      mesh.quad(rim(i,0.2),rim(i+1,0.2),rim(i+1,0.14),rim(i,0.14),cream);
      mesh.tri(rim(i,0.14),rim(i+1,0.14),end(0,1,0.11),color);
    }
    halo(lights,[0,1,d*5.16],color,60);
    halo(lights,[0,1,d*5.16],color,40);
  }
  mesh.quad([-0.04,5,0],[0.04,5,0],[0.04,6.1,-3.6],[-0.04,6.1,-3.6],0x18181b);
  return {mesh,lights};
}

function bus(destination) {
  const mini=!(destination in busLines);
  const mesh=new Mesh(), lights=new Mesh();
  const length=mini?6.6:11.5, width=mini?2:2.48, height=mini?2.75:4.28;
  const paint=mini?0xd4bf91:busLines[destination].paint;
  mesh.box(0,height/2+0.18,0,width,height-0.36,length,paint);
  mesh.box(0,height-0.14,0,width+0.04,0.28,length,mini?0x278652:0xebcd86);
  for(const d of [-1,1]) {
    const end=d*(length/2+0.016);
    const side=(z,y,x=0)=>[d*(width/2+0.016+x),y,z];
    const face=(x,y,depth=0)=>[d*x,y,end+d*(0.06+depth)];
    for(const y of mini?[1.65]:[1.64,3.3]) {
      const w=width/2-0.06;
      const strip=(lo,hi,x,depth,color)=>mesh.quad(face(-x,y+lo,depth),face(x,y+lo,depth),
        face(x,y+hi,depth),face(-x,y+hi,depth),color);
      strip(-0.54,0.54,w,0,0x1e333d);
      strip(0.18,0.48,w,0.01,0x987551);
      strip(0.48,0.54,w,0.015,0xffe6aa);
      strip(-0.54,0.54,0.04,0.02,ink);
      const n=mini?5:9;
      for(let i=0;i<n;i++) {
        const z=length*(i/n-0.5)+0.04, u=z+length/n-0.08;
        const door=d<0 && y<2 && (i===n-1 || (!mini && i===4));
        const bottom=door?0.41:y-0.51;
        const glass=door?0x152634:(i+d+Math.floor(y))%3?0x615448:0x345055;
        mesh.quad(side(z,bottom),side(u,bottom),side(u,y+0.52),side(z,y+0.52),glass);
        mesh.quad(side(z,y+0.4,0.01),side(u,y+0.4,0.01),side(u,y+0.47,0.01),side(z,y+0.47,0.01),0xffd489);
        if (door) {
          const m=(z+u)/2;
          mesh.quad(side(m-0.03,bottom,0.02),side(m+0.03,bottom,0.02),side(m+0.03,y+0.5,0.02),side(m-0.03,y+0.5,0.02),0xc7b68e);
          mesh.quad(side(z,0.42,0.01),side(u,0.42,0.01),side(u,0.49,0.01),side(z,0.49,0.01),0xffca44);
        } else if (i%3!==1) {
          const seat=(x,h)=>side(mix(z,u,x),y+h,0.02);
          mesh.quad(seat(0.09,-0.51),seat(0.73,-0.51),seat(0.62,-0.04),seat(0.21,-0.04),0x25212a);
          mesh.quad(seat(0.31,-0.04),seat(0.53,-0.04),seat(0.55,0.19),seat(0.29,0.19),0x242126);
        }
      }
    }
    for(const z of [-0.31*length,0.31*length]) {
      const tyre=(i,r,x)=>[d*(width/2+x),0.42+r*Math.cos(i*Math.PI/6),z+r*Math.sin(i*Math.PI/6)];
      for(let j=0;j<12;j++) {
        mesh.quad(tyre(j,0.43,-0.23),tyre(j,0.43,0.05),tyre(j+1,0.43,0.05),tyre(j+1,0.43,-0.23),ink);
        mesh.quad(tyre(j,0.43,0.05),tyre(j,0.23,0.06),tyre(j+1,0.23,0.06),tyre(j+1,0.43,0.05),0x191b1d);
        mesh.tri(tyre(j,0.23,0.06),tyre(j+1,0.23,0.06),tyre(j,0,0.07),0x626963);
      }
    }
    const board = (u,v)=>[d*(0.5-u)*(width-0.18),2.02+0.58*v,end+d*0.095];
    signPanel(mesh,destination,board);
    for(let i=0;i<4;i++) {
      const y=0.83+i*0.07;
      mesh.quad(face(-0.6,y),face(0.6,y),face(0.6,y+0.035),face(-0.6,y+0.035),0x18202a);
    }
    mesh.box(0,0.44,end,width,0.2,0.17,0x15191e);
    mesh.box(0,0.73,end,0.49,0.13,0.1,d>0?0xfefefe:0xffb629);
    if (!mini) {
      mesh.box(d*1.25,2.52,0,0.04,0.47,length-0.15,0xc3a371);
      signPanel(mesh,destination,(u,v)=>side(d*(u-0.5)*2.65,2.22+v*0.56,0.04));
      for(const z of [-1.6,2.5,4.7]) mesh.box(d*1.26,1.58,z,0.045,1.02,0.1,0x1f292f);
    }
    const color=d>0?0xffefc6:0xff3216;
    for(const x of [-width*0.39,width*0.39]) {
      mesh.box(x,0.72,end,0.3,0.2,0.09,color);
      const top=height-0.12;
      mesh.quad(face(x-0.12,top),face(x+0.12,top),face(x+0.12,top+0.06),face(x-0.12,top+0.06),d>0?0xffbe5e:color);
      halo(lights,[x,0.72,end+d*0.09],color,40);
    }
  }
  return {mesh,lights};
}

function cockpit(paint) {
  const mesh=new Mesh(), rim=new Mesh();
  const vinyl=0x151619, satin=0x47484a;
  const dash=(x,y,z)=>[x,y,z,102,y];
  // Match the scuttle, wings and roof of the coupe.
  for (const d of [-1,1]) {
    const p=(x,y,z)=>[d*x,y,z];
    const hood=(x,y,z)=>[...p(x,y,z),150+z,y];
    mesh.quad(hood(0,0.9,0.9),hood(0.98,0.89,0.9),hood(0.86,0.75,2.28),hood(0,0.77,2.28),paint);
    mesh.quad(hood(0.58,0.91,0.91),hood(0.72,0.89,0.91),hood(0.76,0.78,2.2),hood(0.7,0.79,2.2),rgb(paint,0.7));
    mesh.quad(p(0.86,0.91,0.92),p(0.97,0.91,0.89),p(0.77,1.36,0.16),p(0.69,1.35,0.16),vinyl);
    mesh.quad(p(0.86,0.91,0.92),p(0.875,0.91,0.92),p(0.71,1.35,0.16),p(0.69,1.35,0.16),satin);
    mesh.quad(p(0.77,1.36,0.16),p(0.69,1.35,0.16),p(0.65,1.48,-0.2),p(0.81,1.49,-0.2),vinyl);
    mesh.box(d*0.94,0.71,0.22,0.12,0.42,1.58,vinyl);
  }
  mesh.box(0,0.798,0.88,1.96,0.183,0.42,vinyl);
  for(const d of [-1,1]) {
    mesh.quad(dash(0,0.9,0.89),dash(d,0.9,0.89),dash(d,0.84,0.49),dash(0,0.84,0.49),vinyl);
    mesh.box(d*0.49,0.895,0.84,0.76,0.009,0.032,ink);
  }
  mesh.quad(dash(-1,0.89,0.98),dash(1,0.89,0.98),dash(1,0.83,0.44),dash(-1,0.83,0.44),vinyl);

  mesh.box(0,0.64,0.53,1.96,0.38,0.2,0x0c1016);
  mesh.box(0,0.806,0.424,1.92,0.01,0.01,satin);
  for (const x of [-0.75,-0.16,0,0.82]) {
    mesh.box(x,0.75,0.42,0.14,0.075,0.02,ink);
    for(let i=0;i<4;i++) mesh.box(x,0.725+i*0.016,0.408,0.13,0.003,0.008,satin);
  }
  mesh.box(-0.09,0.64,0.413,0.29,0.065,0.02,0x172b2c);
  for(let i=0;i<11;i++) mesh.box(-0.2+i*0.018,0.647,0.4,0.01,0.007+i%3*0.006,0.003,0xff9446);
  // Flatten the instrument hood over both dials.
  const arch=(j,z)=>{
    const a=j*Math.PI/20;
    return [0.37+0.32*Math.cos(a),0.76+0.241*Math.sqrt(Math.sin(a)),z];
  };
  const lip=j=>{const [x,y]=arch(j,0.47);return [x,y-0.007,0.47]};
  for(let i=0;i<20;i++) {
    mesh.quad(arch(i,0.48),arch(i,0.73),arch(i+1,0.73),arch(i+1,0.48),vinyl);
    mesh.tri(arch(i,0.48),arch(i+1,0.48),[0.37,0.7,0.48],ink);
    mesh.quad(lip(i),arch(i,0.48),arch(i+1,0.48),lip(i+1),satin);
  }
  for(const side of [-1,1]) {
    const x=0.37+side*0.302;
    mesh.box(x,0.853,0.454,0.067,0.156,0.044,0x25282c);
    if (side<0) {
      ring(mesh,x,0.894,0.429,0.048,0,0x25282c);
      ring(mesh,x,0.894,0.428,0.045,0,ink);
    } else {
      ring(mesh,x,0.894,0.43,0.027,0,ink);
      ring(mesh,x,0.894,0.426,0.022,0,0x414447);
      mesh.box(x,0.908,0.423,0.003,0.01,0.003,0xffc787);
    }
    for(let i=0;i<2;i++) {
      const y=0.833-i*0.026;
      mesh.box(x,y,0.418,0.05,0.022,0.012,ink);
      mesh.box(x,y,0.411,0.018,0.002,0.002,i?0xc7b597:0xf7794c);
    }
  }
  // Round the leather grip and recess the inner seam.
  const grip=(a,b)=>{
    const r=0.196+0.018*Math.cos(b);
    return [r*Math.cos(a),r*Math.sin(a),0.019*Math.sin(b)];
  };
  for(let i=0;i<64;i++) for(let j=0;j<12;j++) {
    const a=i*Math.PI/32,b=j*Math.PI/6;
    const light=0.72+0.34*Math.sin(a)*Math.cos(b)-0.25*Math.sin(b);
    rim.quad(grip(a,b),grip(a+Math.PI/32,b),grip(a+Math.PI/32,b+Math.PI/6),grip(a,b+Math.PI/6),rgb(0x28272a,light));
  }
  ring(rim,0,0,-0.016,0.186,0.184,0x6a483a);
  for(const d of [-1,1]) {
    const spoke=(x,y,z)=>[d*x,y,z];
    rim.quad(spoke(0.19,0.022,-0.004),spoke(0.035,0.016,0.042),spoke(0.035,-0.033,0.042),spoke(0.19,-0.014,-0.004),satin);
    rim.quad(spoke(0.14,0.012,0.002),spoke(0.08,0.006,0.024),spoke(0.08,-0.01,0.024),spoke(0.14,-0.006,0.002),ink);
    rim.box(d*0.18,0.028,-0.009,0.029,0.038,0.023,0x181717);
  }
  rim.quad([-0.03,-0.02,0.042],[0.03,-0.02,0.042],[0.016,-0.18,0],[-0.016,-0.18,0],satin);
  ring(rim,0,0,0.036,0.055,0,0x272727);
  ring(rim,0,0,0.033,0.044,0,ink);
  ring(rim,0,0,0.03,0.043,0.04,0xc5944f);
  for(let i=0;i<6;i++) rim.box(0.049*Math.cos(i*Math.PI/3),0.049*Math.sin(i*Math.PI/3),0.032,0.006,0.006,0.006,0xb6aea1);
  return {mesh,rim};
}
