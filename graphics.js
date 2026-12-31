"use strict";

const vertexShader = `
attribute vec3 position, color;
attribute vec2 surface;
uniform vec3 eye, origin, rotation;
uniform float speed, slip, travel, tide;
uniform vec3 car;
uniform vec2 facing, pitch, bank, scale, shift;
varying vec3 tint;
varying vec2 road, world;
varying float distanceZ, elevation, panelX;

vec2 rotate(vec2 p, vec2 cs) {
  return vec2(dot(p,cs), dot(p,vec2(-cs.y,cs.x)));
}

void main() {
  vec3 p = position;
  float wake = 0.0;
  bool shell = surface.x>104.0 && surface.x<120.0;
  bool dragon = surface.x>88.0 && surface.x<92.0;
  vec3 light = color;
  vec3 velocity = vec3(0.0);
  if (shell) {
    // Each shell shares one mesh. Rotation carries age, radius and colour index.
    float age = rotation.x;
    float trail = surface.x<112.0 ? surface.y : 0.0;
    float t = max(0.0,age-trail*min(0.92,age*0.94));
    float drag = exp(-2.2*t);
    p = position*rotation.y*(1.0-drag);
    p.y -= (5.0+1.9*color.r)*t*t;
    p.z += max(0.0,t-0.8)*4.0*(color.r-0.62);
    velocity = position*rotation.y*2.2*drag-vec3(0.0,(10.0+3.8*color.r)*t,0.0);
    vec3 petals = rotation.z<0.5 ? vec3(1.0,0.56,0.14) :
      rotation.z<1.5 ? vec3(1.0,0.08,0.035) : rotation.z<2.5 ? vec3(0.75,0.92,1.0) : rotation.z<3.5 ? vec3(0.16,1.0,0.56) : vec3(0.13,0.36,1.0);
    light *= mix(petals,vec3(1.0,0.85,0.5),step(1.04,color.r)*0.82);
    light *= (1.29+0.26*sin(83.0*color.r+20.0*t))*(1.0-trail*0.91);
  } else if (dragon) {
    float wave = rotation.y*2.1-p.x*0.11;
    p.y += 2.8*sin(wave);
    p.z += 4.0*cos(wave);
    p.xz = rotate(p.xz,vec2(cos(rotation.x),sin(rotation.x)));
    if (rotation.z>0.0) light = vec3(color.g*0.52,color.r,color.r*0.61+color.g*0.35);
    light *= 0.69+0.13*cos(3.0*wave);
  } else {
    if (surface.x>28.0 && surface.x<32.0) {
      wake = fract((-position.z-1.36+travel)/3.2);
      p.x += clamp(slip,-1.4,1.4)*wake*3.2;
      p.y += 0.35*wake;
      p.z = -1.36-3.2*wake;
    }
    if (rotation!=vec3(0.0)) {
      p.xy = rotate(p.xy, vec2(cos(rotation.z), sin(rotation.z)));
      p.yz = rotate(p.yz, vec2(cos(rotation.y), sin(rotation.y)));
      p.xz = rotate(p.xz, vec2(cos(rotation.x), sin(rotation.x)));
    }
  }
  p += origin - eye;
  if (surface.x>83.0 && surface.x<87.0) {
    p.y = -2.02-eye.y;
    vec2 ray=p.xz/max(1.0,length(p.xz));
    p.xz+=vec2(ray.y,-ray.x)*(surface.x-85.0)*9.0+ray*(surface.y-1.0)*28.0;
  }
  if (surface.x>23.0 && surface.x<27.0) {
    float age=clamp(tide-color.r,0.0,1.6);
    p.xz += vec2(sin(color.b),cos(color.b))*age*1.35;
    p.y += age*0.83;
    light=vec3(abs(color.g)*(1.0-age/1.6),age,color.g<0.0?10.0:mod(color.b,6.283185));
  }
  elevation = p.y;
  world = p.xz+eye.xz;
  p.xz = rotate(p.xz, facing);
  p.yz = rotate(p.yz, pitch);
  p.xy = rotate(p.xy,bank);
  if (surface.x>78.0 && surface.x<82.0) p.xy += vec2(surface.x-80.0,surface.y)*rotation.y;
  if (dragon) p.xy += vec2(surface.x-90.0,surface.y)*0.97;
  if (shell) {
    if (surface.x<112.0) {
      velocity.xz = rotate(velocity.xz,facing);
      velocity.yz = rotate(velocity.yz,pitch);
      vec2 dir = rotate(velocity.xy,bank)*p.z-p.xy*velocity.z;
      p.xy += vec2(-dir.y,dir.x)/max(0.01,length(dir))*(surface.x-110.0)*clamp(p.z*0.00072,0.29,0.74);
    } else {
      p.xy += vec2(surface.x-115.0,surface.y)*clamp(p.z*0.004,2.05,4.2);
    }
  }
  if (surface.x>23.0 && surface.x<27.0) p.xy += vec2(surface.x-25.0,surface.y)*(0.36+light.g);
  if (wake>0.0) p.xy += vec2(surface.x-30.0,surface.y)*(0.26+0.68*wake);
  if (surface.x >= 39.0 && surface.x < 78.0) {
    float size = surface.x < 55.0 ? 0.85 : surface.x < 65.0 ? 4.7 : 12.0;
    // Keep distant vehicle lights wide enough to cover a pixel.
    if (surface.x < 45.0) size = max(size,p.z*0.011);
    if (surface.x > 55.0) size = min(size,max(0.0,p.z)*0.48);
    vec2 flare = vec2(mod(surface.x+5.0,10.0)-5.0,surface.y);
    // Stretch nearby lights along their projected motion during the exposure.
    if (surface.x < 65.0 && p.z>0.0) {
      float shutter = speed*0.017/(1.0+p.z);
      p.xy += p.xy*shutter*dot(flare,p.xy)/(1.0+length(p.xy));
    }
    p.xy += flare*size;
  }
  gl_Position = vec4(p.xy * scale + shift * p.z, p.z * 1.00014 - 0.6, p.z);
  if (surface.x==101.0) {
    gl_Position=vec4(position.xy,0.99999,1.0);
    vec2 screen=rotate((position.xy-shift)/scale,vec2(bank.x,-bank.y));
    elevation=screen.y*pitch.x-pitch.y;
    world=rotate(vec2(screen.x,pitch.x+screen.y*pitch.y),vec2(facing.x,-facing.y));
  }
  tint = light*(1.0-wake);
  road = surface;
  panelX = surface.x<20.0 ? color.b : position.x;
  distanceZ = p.z;
}`;

const fragmentShader = `
precision highp float;
varying vec3 tint;
varying vec2 road, world;
varying float distanceZ, elevation, panelX;
uniform sampler2D signs, clouds;
uniform vec3 flash, flareColor, lamps;
uniform vec3 underglow, fog, neon, signColor, car, eye;
uniform vec2 viewer, axis, heading;
uniform vec3 trench, posts, span;
uniform float pixel, haze, wet, opacity, brake, eyeHeight, slip, tide;

float noise(vec2 p) {
  vec3 q = fract(vec3(floor(p).xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec3 vehicleLights(vec3 c,float grit,float ripple,float sheen) {
  vec2 delta = world-car.xy;
  vec2 front = heading;
  float z = dot(delta,front);
  float acrossCar = dot(delta,vec2(front.y,-front.x));
  float lateral = abs(acrossCar);
  float beam = smoothstep(2.0,5.0,z)*(1.0-smoothstep(9.0,42.0,z));
  float spread = 0.8+max(z,0.0)*0.16;
  float cone = 1.0-smoothstep(0.25,spread,abs(lateral-0.8));
  c += vec3(0.41,0.425,0.39)*beam*cone*(0.49+0.46*grit);
  c *= 0.21+0.79*smoothstep(0.8,1.4,max(lateral,abs(z)*0.46));
  float skirt = max(lateral-0.8,abs(z)*0.52-0.99);
  c += underglow*(0.47+0.34*sheen)*mix(1.0,0.32,smoothstep(0.65,2.0,z))/(1.0+16.0*skirt*skirt);
  float tail = (1.0-smoothstep(2.0,7.0,-z))*step(1.5,-z);
  c += vec3(0.91,0.047,0.012)*tail*(0.18+sheen)*(0.9+brake)/(1.0+32.0*pow(abs(lateral-0.7+ripple*0.12)+0.01,1.68));
  return c;
}

vec3 asphalt() {
  float x = abs(road.x);
  float detail = 1.0-smoothstep(3.0,28.0,distanceZ);
  vec2 ground = world;
  float grit = 0.5, ripple = 0.0;
  if (detail>0.0) {
    grit = mix(0.5,noise(ground*29.0),detail);
    ripple = (noise(ground*vec2(4.0,28.0))-0.5)*detail;
  }
  if (tint.g< -3.5) {
    vec2 grains=ground*mat2(0.8,0.6,-0.6,0.8);
    float gravel=noise(grains*17.0+vec2(grit,ripple));
    float patch=noise(ground*2.7+vec2(gravel,grit));
    float track=abs(abs(x-2.1+0.12*sin(road.y*0.21))-0.84);
    float rut=tint.r>0.0?1.0-smoothstep(0.13,0.55,track+0.3*ripple):0.0;
    float soil=0.63+0.46*grit+0.15*patch+0.74*(gravel-0.5)*detail-0.21*rut;
    vec3 dust=mix(vec3(0.22,0.177,0.132),vec3(0.113,0.127,0.092),smoothstep(3.5,6.0,x));
    return vehicleLights(dust*soil,grit,ripple,0.045+0.08*rut);
  }
  float patch = noise(ground*vec2(0.38,0.64)+ripple*0.16);
  float sheen = wet*(0.53+0.68*grit+0.56*ripple)*mix(0.94,0.65+0.58*patch,detail);
  float worn = smoothstep(0.15,0.63,abs(abs(mod(x,3.35)-1.675)-0.83));
  sheen *= 1.12-0.34*worn;
  vec3 base = vec3(0.046,0.055,0.064);
  vec3 c = base*(0.62+grit*0.48+0.23*worn);
  float width = tint.r-0.5;
  float blur=clamp(pixel*distanceZ*0.64,0.015,0.25);
  float line = (1.0-smoothstep(0.07-blur,0.07+blur,abs(x-width)))*min(1.0,0.11/blur);
  float dash = (1.0-smoothstep(0.06-blur,0.06+blur,min(x,abs(x-3.35))))*step(5.5,mod(road.y+3.0,9.0));
  if (width>9.0) dash=max(dash,(1.0-smoothstep(0.04,0.08,abs(x-6.7)))*step(5.5,mod(road.y+3.0,9.0)));
  dash*=min(1.0,0.1/blur);
  if (width<7.0 && x>1.0) dash = 0.0;
  if (width<0.0) {
    line = 0.0;
    dash = 0.0;
    width = 10.0;
  }
  float paint=0.54+grit*0.51;
  if (tint.g>0.5) {
    float doubleLine=1.0-smoothstep(0.05,0.084,abs(abs(x-width)-0.115));
    c+=vec3(0.76,0.51,0.066)*doubleLine*paint;
  } else c+=vec3(0.46,0.44,0.37)*0.68*line*paint;
  c+=vec3(0.46,0.44,0.37)*dash*paint;

  float seam = abs(mod(road.y,12.0)-6.0);
  c *= 1.0-0.46*detail*(1.0-smoothstep(0.018,0.07,seam));
  float stud = abs(mod(road.y,4.0)-2.0);
  c += vec3(0.88,0.72,0.44)*detail*(1.0-smoothstep(0.05,0.12,max(abs(x-width+0.24),stud)));
  // Project each row onto the wet surface in road coordinates.
  if (tint.r>0.0 && tint.g> -3.5 && abs(tint.g+2.3)>0.05) {
    vec2 along = vec2(sin(panelX),cos(panelX));
    vec2 sight = world-viewer;
    vec2 ray = vec2(dot(sight,vec2(along.y,-along.x)),dot(sight,along));
    bool tunnel=tint.g< -0.5 && tint.g> -1.5;
    bool island=tint.g< -1.5 && tint.g> -2.5;
    float spacing=tunnel?8.0:island?(width<7.0?42.0:32.0):24.0;
    float height=tunnel?8.21:island?(width<7.0?5.0:8.0):7.44;
    float fade=smoothstep(0.0,9.0,min(road.y-posts.z,span.x-road.y));
    float lamp=abs(mod(road.y,spacing)-spacing*0.5);
    float reflection=height/eyeHeight;
    float s=road.y+ray.y*reflection+ripple*1.1;
    float streak=abs(mod(s,spacing)-spacing*0.5);
    float side=road.x+ray.x*reflection;
    float across=abs(side)-(tunnel?6.3:island?width+5.3:width-0.9);
    float mask=1.0;
    if (!island && !tunnel) {
      float slot=floor(s/24.0)-floor(posts.z/24.0);
      float row=side>0.0?posts.y:posts.x;
      mask=slot<0.0?0.0:mod(floor(row*exp2(-slot)+0.001),2.0);
    }
    if (tunnel) {
      mask=smoothstep(55.0,64.0,min(s-posts.z,span.x-s));
      sheen*=0.48;
      float portal=min(abs(s-posts.z-64.0),abs(span.x-s-64.0));
      float lane=abs(abs(side)-5.3)-2.65;
      c+=vec3(0.08,0.78,0.39)*sheen/(1.0+portal*portal*0.05+lane*lane*1.5);
    }
    vec3 light=tint.g<0.0 ? vec3(1.0,0.74,0.46) :
      span.y>0.5 ? vec3(1.0,0.92,0.80) : vec3(1.0,0.83,0.63);
    float pool=1.0/(1.0+lamp*lamp*0.12);
    float gloss=(0.045+1.26/(1.0+streak*streak*0.22))/(1.0+0.4*across*across);
    c+=light*fade*(sheen*mask*gloss+(0.04+0.052*grit)*pool);
    if (span.y>1.5) {
      float rail=abs(abs(x-2.1)-0.53);
      c+=light*fade*sheen*(0.09+0.29*pool)/(1.0+180.0*rail*rail);
    }
    if (tint.g>0.5 && distanceZ<65.0) {
      float t=(width+5.0-sign(ray.x)*road.x)/max(0.001,abs(ray.x));
      float shop=road.y+ray.y*t+1.6*ripple;
      float glow=noise(vec2(shop/7.0,sign(ray.x)));
      vec3 spill=span.z>1.5?vec3(1.0,0.21,0.05):span.z>0.5?vec3(0.06,0.7,1.0):mix(neon,signColor,glow);
      float wash=(1.0-smoothstep(0.8,3.8,t))*smoothstep(0.05,0.75,t);
      c+=spill*wash*fade*(0.12+0.32*glow)*sheen*(1.0-smoothstep(35.0,65.0,distanceZ));
    }
  }
  if (x>17.0) {
    vec2 grid = abs(fract(world*vec2(1.5,2.0))-0.5);
    float tile = 1.0-smoothstep(0.45,0.49,max(grid.x,grid.y));
    c = vec3(0.13,0.15,0.16)*(0.65+0.38*tile+0.20*grit)+fog*0.1;
  }
  return vehicleLights(c,grit,ripple,sheen);
}

float glimmer(vec2 d,vec2 source,float wave) {
  vec2 ray=source-viewer;
  float crossRay=(d.x*ray.y-d.y*ray.x)/max(1.0,length(ray))+wave;
  return step(0.0,dot(d,ray))/(1.0+890.0*crossRay*crossRay);
}

void main() {
#ifdef CUT
  vec2 delta=world-trench.xy;
  float along=dot(delta,axis);
  if (along>0.0 && along<trench.z && abs(dot(delta,vec2(axis.y,-axis.x)))<15.32) discard;
#endif
  if (abs(road.x-101.0)<0.1) {
    vec2 dir=normalize(world);
    float h=max(0.0,elevation/length(world));
    // Project the wind onto a low cloud deck. City lights reach its underside.
    vec2 uv=dir*2.7/(h+0.14)+vec2(tide*0.018,0.0);
    float bank=texture2D(clouds,uv/128.0).r;
    float veil=smoothstep(0.27,0.76,bank*0.62+texture2D(clouds,(uv*2.7+bank)/128.0).r*0.38);
    float city=smoothstep(-4300.0,-2100.0,viewer.y);
    float harbour=city*(0.7+0.3*dir.x);
    vec3 glow=mix(vec3(0.075,0.17,0.31),vec3(0.58,0.265,0.24),harbour);
    vec3 sky=tint+vec3(0.012,0.025,0.05)*veil+glow*exp(-h*5.2)*(0.66+0.41*veil);
    vec2 moon=vec2(dir.y+0.23,h-0.25);
    float disc=dot(moon,moon)+max(0.0,-dir.x);
    sky+=vec3(0.82,0.83,0.69)*(1.0-0.64*veil)*(0.85-smoothstep(0.00042,0.00074,disc)*0.85+0.18/(1.0+disc*106.0));
    sky+=vec3(0.26,0.37,0.55)*veil/(1.0+disc*22.0);
    gl_FragColor=vec4(sky+(noise(gl_FragCoord.xy)-0.5)*0.012,1.0);
    return;
  }
  float range = length(world-viewer);
  float footprint=max(0.0,distanceZ)*pixel;
  vec3 c = tint;
  float alpha = opacity;
  if (road.x < 20.0) {
    c = asphalt();
  } else if (road.x<27.0) {
    vec2 uv=vec2(road.x-25.0,road.y);
    float billow=sin(uv.x*6.0+tint.b+tint.g*3.0)*cos(uv.y*5.0-tint.g*4.0);
    float cloud=max(0.0,1.0-dot(uv,uv)+0.13*billow);
    alpha*=tint.r*cloud*cloud;
    c=tint.b>9.0?vec3(0.64,0.46,0.28):mix(vec3(0.75,0.39,0.36),vec3(0.55,0.62,0.69),smoothstep(0.0,0.58,tint.g));
  } else if (road.x < 32.0) {
    vec2 uv = vec2(road.x-30.0,road.y);
    float falloff = max(0.0,1.0-dot(uv,uv));
    alpha *= falloff*falloff;
  } else if (road.x<35.0) {
    float edge=abs(road.x-33.5);
    float grain=noise(world*35.0);
    alpha*=tint.r*(0.6+0.4*grain)*(1.0-smoothstep(0.56,1.0,edge));
    alpha*=1.0-smoothstep(0.4,2.6,tide-road.y);
    c=vec3(0.008,0.012,0.018);
  } else if (road.x>35.0 && road.x<39.0) {
    float x = road.x-37.0;
    alpha *= (1.0-x*x)*(1.0-road.y)*(0.45+0.55*noise(world*18.0));
  } else if (road.x > 6000.0) {
    vec2 gap=abs(fract(road)-0.5);
    float seam=smoothstep(0.42,0.5,max(gap.x,gap.y));
    c*=0.92+0.11*noise(road)-0.18*seam*(1.0-smoothstep(28.0,95.0,distanceZ));
    if (road.x>7000.0 && range<50.0) {
      float grit=noise(world*38.0);
      c=vehicleLights(c,grit,grit-0.5,wet*(0.16+0.26*grit));
    }
  } else if (road.x>4200.0) {
    vec2 block=vec2(road.x+0.5*mod(floor(road.y),2.0),road.y);
    vec2 gap=abs(fract(block)-0.5);
    float joint=smoothstep(0.43,0.49,max(gap.x,gap.y));
    c *= 0.39+0.42*noise(block)+0.15*noise(block*27.0)-0.34*joint;
    c *= mix(vec3(1.0),vec3(0.25,0.54,0.4),smoothstep(6.0,12.0,road.y+noise(block)*4.0));
  } else if (road.x>=3800.0) {
    vec2 gap=abs(fract(road)-0.5);
    float seam=smoothstep(0.45,0.5,max(gap.x,gap.y));
    c*=0.85+0.13*noise(road)-0.32*seam*(1.0-smoothstep(0.04,0.15,footprint));
  } else if (road.x > 2000.0) {
    float leaf=noise(road*9.0);
    float clump=noise(road+leaf*0.55);
    c*=0.55+0.65*clump+0.32*mix(leaf,0.5,smoothstep(0.04,0.22,footprint));
  } else if (road.x >= 1000.0) {
    vec2 uv=gl_FrontFacing ? vec2((road.x-1000.0)*0.125,road.y) : tint.xy;
    c=texture2D(signs,uv).rgb;
  } else if (road.x > 460.0) {
    vec2 grid = abs(fract(vec2(road.x+road.y,road.x-road.y)*0.45)-0.5);
    c *= 0.46+0.5*smoothstep(0.0,0.045,min(grid.x,grid.y))+noise(road*9.0)*0.12;
  } else if (road.x > 395.0) {
    vec2 led=floor(road*3.0)/3.0;
    led=mix(led,road,smoothstep(0.07,0.28,footprint));
    float wave=sin(led.x*0.24+tide)+cos(led.y*0.46-tide*0.7);
    c=mix(vec3(0.06,0.12,0.23),c,smoothstep(-0.2,0.1,wave));
    c+=vec3(0.7,0.56,0.29)*smoothstep(1.0,1.8,wave);
  } else if (road.x > 372.0) {
    vec2 p=fract(road);
    float bay=noise(vec2(road.x,tint.r*47.0));
    float light=step(0.74,bay);
    float frame=step(0.047,p.x)*step(0.12,p.y);
    float line=step(0.94,p.y)+0.4*step(0.485,p.y)*step(p.y,0.5);
    c*=frame*(0.14+0.16*p.y+line+0.42*light);
    c+=vec3(0.044,0.087,0.12)*(1.0-0.8*light);
    // Warm pendant lights behind the glass and a pool of light on the floor.
    vec2 lamp=vec2(p.x-0.5,(p.y-0.61-0.18*bay)*2.8);
    float cord=step(abs(lamp.x),0.012)*step(0.0,lamp.y);
    float shade=1.0-smoothstep(0.085,0.13,length(lamp));
    float pool=max(0.0,1.0-abs(lamp.x)*1.9)*max(0.0,1.0-abs(p.y-0.22)*9.0);
    c+=vec3(1.0,0.59,0.23)*step(0.55,bay)*frame*(0.25*cord+shade+0.38*pool+0.41/(1.0+21.0*dot(lamp,lamp)));
  } else if (road.x > 345.0) {
    vec2 p=fract(road);
    float mullion=step(0.055,p.x)*step(p.x,0.945);
    float shelf=step(0.6,fract(p.y*6.0))*step(p.y,0.63);
    float stock=noise(floor(road*vec2(9.0,6.0))+floor(tint.b*95.0));
    float light=0.45+0.63*noise(vec2(road.x,tint.g*64.0));
    float rack=step(0.13,fract(p.x*3.0))*step(0.11,p.y)*step(0.38,light);
    float stockLight=step(0.33,stock)*rack*step(p.y,0.65);
    c*=mullion*light*(0.33+0.35*p.y+shelf*0.33+0.78*stockLight*stock+step(0.89,p.y));
    vec3 label=mix(vec3(0.14,0.42,0.38),vec3(0.78,0.18,0.075),step(0.68,stock));
    c+=label*stockLight*shelf*mullion*(1.0-smoothstep(0.06,0.24,footprint));
    c+=vec3(0.035,0.052,0.065);
  } else if (road.x > 295.0) {
    vec2 p=fract(road);
    float row=noise(vec2(floor(tint.g*650.0),road.y));
    float room=noise(road*vec2(0.333333,1.0));
    float lit=step(0.69,row*0.78+room*0.42);
    float pane=step(0.055,p.x)*step(0.19,p.y);
    vec3 glow=mix(vec3(0.52,0.85,1.06),vec3(1.16,0.74,0.39),step(0.85,room));
    float bay=noise(vec2(road.x,floor(road.y*0.25)));
    float distant = smoothstep(0.18,0.87,footprint);
    c*=0.32+mix(pane,0.70,distant)*(0.19+0.59*bay);
    float light = pane*(0.13+0.55*p.y*p.y+0.29*step(0.92,p.y));
    c+=glow*lit*mix(light,(0.36+room*0.62)*(0.52+0.93*bay),distant);
    c+=vec3(0.047,0.072,0.17)*smoothstep(42.0,170.0,elevation);
    c+=vec3(0.13,0.17,0.21)*step(0.95,p.y)*(1.0-distant);
  } else if (road.x > 259.0) {
    vec2 p=fract(road);
    float rim=length(p-0.5);
    float room=noise(road);
    vec3 pane=vec3(0.06,0.12,0.16)+step(0.65,room)*vec3(0.81,0.59,0.4)*p.y;
    c*=0.69+0.17*p.y+0.08*room-0.24*step(0.98,p.x);
    c=mix(pane,c,smoothstep(0.29,0.32,rim))+0.14*step(0.29,rim)*step(rim,0.33);
  } else if (road.x > 190.0) {
    vec2 cell = fract(road);
    float lit = noise(road+floor(tint.b*255.0+0.5));
    vec2 gap = abs(cell-0.5);
    float distant = smoothstep(0.34,1.42,footprint);
    float pane = (1.0-smoothstep(0.30,0.35,gap.x))*(1.0-smoothstep(0.19,0.23,gap.y));
    float bars = step(0.024,gap.x)*step(0.026,abs(cell.y-0.6));
    float blinds = 0.48+0.52*step(0.24+0.45*fract(lit*73.0),cell.y);
    vec3 glow = mix(vec3(0.52,0.86,1.07),vec3(1.25,0.75,0.36),step(0.79,lit));
    float row = noise(vec2(floor(tint.g*330.0),road.y));
    float bright = step(0.76,lit+0.15*row)*lit;
    float streak = noise(vec2(road.x*6.0,floor(road.y*0.18)));
    c *= mix(0.63+0.15*streak+0.19*cell.y-0.24*pane-0.19*step(0.91,cell.y),0.73,distant);
    c += glow*mix(pane*bars*blinds,0.64,distant)*mix(bright,0.21,smoothstep(2.1,5.4,footprint));
  } else if (road.x > 184.0) {
    vec2 d = world-viewer;
    float r = length(d);
    float wave = noise(world*vec2(2.0,1.3)+0.37*tide);
    float chop = sin(4.1*r+2.6*wave+tide*1.7);
    float bearing = atan(d.y,d.x)*17.0+0.14*chop+0.52*wave;
    float streak = 1.0/(1.0+62.0*pow(abs(fract(bearing)-0.5),2.0));
    vec3 shine = mix(vec3(0.35,0.76,1.0),signColor,step(0.65,noise(vec2(bearing,2.0))));
    c = vec3(0.014,0.033,0.082)+shine*streak*(0.08+wave*wave*0.77)*(0.65+0.34*chop);
    if (viewer.y< -3400.0) {
      float light=glimmer(d/max(r,0.01),vec2(910.0,-4220.0),0.032*chop);
      float moon=(d.y/max(r,0.01)+0.23)+0.045*chop+0.14*(wave-0.5);
      c*=0.42;
      c+=vec3(0.52,0.73,0.92)*step(0.0,d.x)*wave*wave/(1.0+380.0*moon*moon);
      c+=vec3(0.61,0.76,0.82)*light*wave*wave*(0.6+0.34*chop);
    }
    if (viewer.y> -1650.0) {
      vec2 dir=d/max(0.01,r);
      float bend=0.036*chop+0.06*(wave-0.5);
      float gold=glimmer(dir,vec2(370.0,426.0),bend)+glimmer(dir,vec2(-520.0,385.0),bend);
      float pearl=glimmer(dir,vec2(59.0,210.0),bend)+glimmer(dir,vec2(-817.0,-770.0),bend);
      c+=(gold*vec3(1.32,0.66,0.24)+pearl*vec3(0.32,1.03,1.34))*(0.21+wave*wave)*(0.65+0.33*chop);
      c+=flareColor*flash.z*(0.25+wave*wave)*(1.0+0.65*chop)*glimmer(dir,flash.xy,bend);
    }
  } else if (road.x > 178.0) {
    float wave = noise(vec2(road.x*5.0,road.y*2.0));
    float x = fract(road.x+0.32*wave)-0.5;
    c = vec3(0.016,0.045,0.08)+c*(0.1+wave*wave)*exp(road.y*0.043)/(1.0+42.0*x*x);
  } else if (road.x > 160.0) {
    // Reflections move over the curved screens as each pair of lamps passes.
    float h = road.y-0.96;
    float z = road.x-170.0;
    float arc = panelX*panelX*0.21+z*0.16;
    float phase = lamps.x+arc*2.0;
    float glint = h+arc-0.13+0.32*sin(phase);
    c += fog*(0.14+0.68*smoothstep(0.03,0.43,h+0.4*arc));
    float reflection = fract(1.7*arc+panelX*0.48+0.18*phase)-0.5;
    c += vec3(0.04,0.095,0.12)*smoothstep(0.28,0.49,reflection);
    c += mix(neon,signColor,lamps.z)*(0.4+lamps.y)*(0.28/(1.0+1350.0*glint*glint));
    if (z < -0.95) c *= 0.9+0.1*smoothstep(0.0,0.3,fract(h*26.0));
  } else if (road.x > 120.0) {
    float panel = road.x-150.0;
    float sweep = sin(lamps.x+panel*0.18+panelX*0.56);
    float h = road.y+panel*0.048+0.065*panelX*panelX;
    float edge = h-0.93-0.105*sweep;
    float rim = h-0.45-0.055*sweep;
    vec3 shine = mix(neon,signColor,lamps.z)*(0.36+lamps.y);
    c *= 0.32+0.12*sweep+0.22*lamps.y+0.34*road.y+0.18*smoothstep(0.65,0.9,h);
    c += shine*(0.54/(1.0+edge*edge*920.0)+0.12/(1.0+rim*rim*2100.0));
    float shoulder = h-0.8-0.075*sweep;
    c += vec3(0.2,0.22,0.24)/(1.0+shoulder*shoulder*12000.0);
  } else if (abs(road.x-103.0)<0.1) {
    // Flats follow the lower slopes. Keep the peaks and the western islands dark.
    float town=smoothstep(-4200.0,-2000.0,viewer.y);
    vec2 cell=vec2(road.y,(elevation+eye.y)/7.0);
    float estate=noise(vec2(cell.x/20.0,5.0));
    float block=noise(vec2(cell.x/4.0,8.0));
    float floorNo=cell.y-4.0-18.0*estate-2.0*block;
    float occupied=step(0.0,floorNo)*step(floorNo,4.0+13.0*block)*step(0.32,estate);
    float light=noise(cell);
    vec3 lamp=mix(vec3(0.48,0.81,1.0),vec3(1.0,0.66,0.35),step(0.47,block));
    c+=lamp*occupied*(0.017+0.31*step(0.73,light)*light)*town;
    c+=vec3(0.84,0.53,0.21)*step(abs(floorNo),0.48)*step(0.68,light)*(0.18+0.17*town);
  } else if (abs(road.x-102.0)<0.1) {
    float grain=noise(vec2(panelX,road.y*4.0)*510.0);
    float falloff=panelX+0.22*sin(lamps.x);
    c*=0.69+grain*0.5;
    c+=mix(neon,signColor,lamps.z)*lamps.y*(0.05+0.09*grain)/(1.0+falloff*falloff*4.0);
  } else if (road.x>93.0 && road.x<97.0) {
    vec2 d = abs(vec2(road.x-95.0,road.y));
    alpha *= 1.0-smoothstep(0.65,1.0,max(d.x,d.y));
  } else if (road.x>87.0 && road.x<88.0) {
    float wave=noise(world*2.7+tide);
    alpha*=(1.0-abs(road.x-87.5)*2.08)*(1.0-road.y)*wave;
  } else if (road.x>83.0 && road.x<87.0) {
    vec2 uv = vec2(road.x-85.0,road.y);
    float wave = noise(world*vec2(1.7,2.1)+tide*0.8);
    alpha *= max(0.0,1.0-dot(uv,uv))*wave*wave;
  } else if (road.x>78.0 && road.x<82.0) {
    vec2 uv=vec2(road.x-80.0,road.y);
    float r=dot(uv,uv);
    float cloud=sin(uv.x*14.0+tide)*sin(uv.y*12.0+uv.x*7.0);
    alpha *= max(0.0,1.0-r)*(0.48+0.07*cloud)/(1.0+4.0*r);
  } else if (road.x>112.0 || (road.x>88.0 && road.x<92.0)) {
    vec2 uv = vec2(road.x-(road.x>112.0?115.0:90.0),road.y);
    float r = dot(uv,uv);
    alpha *= max(0.0,1.0-r)*(0.55/(1.0+9.0*r)+1.2/(1.0+82.0*r));
  } else if (road.x < 80.0) {
    vec2 uv = vec2(mod(road.x+5.0,10.0)-5.0,road.y);
    float r = dot(uv,uv);
    float flare = 0.19/(1.0+uv.y*uv.y*1500.0);
    alpha *= max(0.0,1.0-r)*(0.87/(1.0+21.0*r)+0.65/(1.0+340.0*r)+flare);
    if (road.x > 65.0) alpha *= 0.45;
    if (road.x > 55.0) alpha *= exp(-range*haze);
  }
  if (road.x>108.0 && road.x<120.0) alpha *= smoothstep(0.0,4.0,elevation+eye.y);
  if (range<40.0 && road.x>=99.0 && road.x<7000.0 && abs(elevation+eyeHeight-1.0)<3.0) {
    vec2 delta=world-car.xy;
    vec2 dir=heading;
    float ahead=dot(delta,dir);
    float lateral=abs(dot(delta,vec2(dir.y,-dir.x)));
    float cone=1.0-smoothstep(0.5,1.35+0.22*max(0.0,ahead),abs(lateral-0.8));
    float spill=1.0-smoothstep(0.6,2.5,abs(elevation+eyeHeight-0.82));
    c+=vec3(0.34,0.37,0.4)*cone*spill*smoothstep(2.4,8.4,ahead)*(1.0-smoothstep(6.0,32.0,ahead));
  }
  if (road.x>195.0 && road.x<500.0) {
    c+=flareColor*flash.z*0.29*(1.0-smoothstep(180.0,570.0,length(world-flash.xy)));
  }
  // Above the harbour mist, roof lines stay visible across the water.
  float rise=max(0.0,eye.y-5.0);
  float layer=elevation+rise;
  float air=smoothstep(6.0,132.0,layer);
  float density=haze*(1.0-0.53*air);
  float f=1.0-exp(-max(range-9.0,0.0)*density);
  vec3 mist=mix(fog,vec3(0.049,0.076,0.153),air);
  if (viewer.y< -3400.0 && haze>0.0) {
    float veil=sin(world.x*0.032+world.y*0.017+tide*0.072);
    float cloud=1.0-smoothstep(5.0,38.0,abs(layer-118.0-14.0*veil-9.0*sin(world.y*0.035)));
    f+=0.49*cloud*smoothstep(34.0,180.0,range)*(1.0-f);
    mist+=vec3(0.17,0.21,0.23)*cloud;
  }
  if (haze==0.0 && distanceZ>180.0) {
    float city=smoothstep(-3600.0,-1600.0,viewer.y);
    float valley=1.0-smoothstep(0.0,160.0+rise,abs(elevation+0.55*rise));
    c+=mix(fog*0.26,vec3(0.21,0.104,0.15),city)*valley*valley;
  }
  vec3 film = mix(c,mist,f);
  if (opacity==1.0) {
    vec3 hot=max(film-0.80,vec3(0.0));
    film+=hot/(1.0+3.2*hot)-hot;
  }
  film += (noise(gl_FragCoord.xy)-0.5)*0.009;
  gl_FragColor = vec4(film, alpha);
}`;

function rgb(hex, light = 1) {
  return [(hex >> 16) * light / 255, ((hex >> 8) & 255) * light / 255, (hex & 255) * light / 255];
}

// The first surface coordinate selects the shader without an extra vertex attribute.
// Roads use lateral metres. Smoke uses 25. Spray uses 30. Halos use 50, 60 and 70. Dragon lights use 90, shadows 95, sky 101, hillside 103, shells 110–115, paint 150, glass 170, water 185, homes 200, portholes 260, offices 300, shops 350 and signs 1000.
class Mesh {
  data = [];

  vertex(p, color) {
    const c = typeof color === "number" ? rgb(color) : color;
    this.data.push(p[0], p[1], p[2], c[0], c[1], c[2],
      p[3] ?? (this.body ? 150+p[2] : 100), p[4] ?? (this.body ? p[1] : 0));
  }

  tri(a, b, c, color) {
    this.vertex(a, color);
    this.vertex(b, color);
    this.vertex(c, color);
  }

  quad(a, b, c, d, color, second = color) {
    this.tri(a,b,c,color);
    this.tri(a,c,d,second);
  }

  box(x, y, z, width, height, depth, color) {
    const point = (i,j,k) => [x+i*width/2, y+j*height/2, z+k*depth/2];
    for (const i of [-1,1]) {
      this.quad(point(i,-1,-1),point(i,1,-1),point(i,1,1),point(i,-1,1),rgb(color,0.85-i*0.09));
      this.quad(point(-1,i,-1),point(1,i,-1),point(1,i,1),point(-1,i,1),rgb(color,i>0?1.1:0.5));
      this.quad(point(-1,-1,i),point(-1,1,i),point(1,1,i),point(1,-1,i),rgb(color,0.9+i*0.05));
    }
  }
}

function renderer(canvas) {
  const gl = canvas.getContext("webgl", {alpha:false, antialias:true});
  if (!gl) {
    document.getElementById("graphics-error").showModal();
    throw new Error("WebGL is unavailable");
  }
  function compile(fragment) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER,vertexShader],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    const u = {};
    for (const key of ["lamps","pixel","posts","span","trench","axis","flash","flareColor","underglow","slip","speed","travel","eye","origin","rotation","facing","pitch","bank","scale","shift","fog","haze","neon","signColor","wet","tide","car","viewer","heading","opacity","brake","eyeHeight"]) {
      u[key] = gl.getUniformLocation(program, key);
    }
    const attrs = ["position","color","surface"].map(key => gl.getAttribLocation(program,key));
    attrs.forEach(a => gl.enableVertexAttribArray(a));
    return {program,u,attrs};
  }
  // Keep discard out of the main shader so hidden surfaces can fail depth tests early.
  const scene=compile(fragmentShader), shore=compile("#define CUT\n"+fragmentShader);
  let {u,attrs}=scene;
  gl.useProgram(scene.program);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,signTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  // Hardware filtering blends the two moving cloud layers.
  const rand=randomSource(935);
  const clouds=Uint8Array.from({length:128*128},()=>rand()*256);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,128,128,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,clouds);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  for (const {program} of [shore,scene]) {
    gl.useProgram(program);
    gl.uniform1i(gl.getUniformLocation(program,"clouds"),1);
  }
  gl.enable(gl.DEPTH_TEST);

  function upload(mesh) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.data),gl.STATIC_DRAW);
    return {buffer,count:mesh.data.length/8,posts:mesh.posts,span:mesh.span};
  }

  function begin(camera, theme, car, braking, glow) {
    if (camera.mirror) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(...camera.mirror);
      gl.viewport(...camera.mirror);
    } else {
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0,0,canvas.width,canvas.height);
    }
    gl.clearColor(...rgb(theme.sky),1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    uniforms(camera,theme,car,braking,glow);
  }
  function uniforms(camera,theme,car,braking,glow) {
    const {eye,yaw,pitch,zoom,shift} = camera;
    const {road,deck,along,offset,heading}=car;
    const hotel=deck?.start;
    const tunnel=road.coast===3;
    const spacing=hotel?4:tunnel?8:road.west?(road.width<8?42:32):24;
    const s=hotel?offset-hotel.offset+1:along-(tunnel || road.west?road.a.trim+(tunnel?0:7):12);
    const slot=Math.round(s/spacing);
    let light=road.trail?0.12:1;
    if (!deck && !tunnel && !road.west && road.mesh) {
      const [left,right,start]=road.mesh.posts;
      const bit=slot-Math.floor(start/24);
      if (bit<0 || !(((left|right)>>>bit)&1)) light=0.16;
    }
    const angle=heading-road.yaw-(hotel?Math.PI/2:0);
    const phase=(s-slot*spacing)*Math.PI*2/spacing;
    const warmth=hotel?1:tunnel?0.1:road.name==="Temple Street"?0.95:road.main?0.35:0.68;
    gl.uniform3fv(u.lamps,[phase+angle,light*(0.5+0.5*Math.cos(phase)),warmth]);
    const flash=car.flash;
    gl.uniform3fv(u.flash,flash?flash.slice(0,3):[0,0,0]);
    if (flash) gl.uniform3fv(u.flareColor,rgb(firePalette[flash[3]]));
    gl.uniform3fv(u.underglow,glow);
    gl.uniform1f(u.slip,Math.tan(clamp(car.slip,-1.3,1.3)));
    gl.uniform1f(u.speed,Math.abs(car.speed));
    gl.uniform1f(u.travel,car.s);
    gl.uniform3fv(u.eye,eye);
    gl.uniform2f(u.facing,Math.cos(yaw),-Math.sin(yaw));
    gl.uniform2f(u.pitch,Math.cos(pitch),-Math.sin(pitch));
    gl.uniform2f(u.bank,Math.cos(camera.bank),Math.sin(camera.bank));
    const width=camera.mirror?-camera.mirror[2]:canvas.width;
    const height=camera.mirror?camera.mirror[3]:canvas.height;
    gl.uniform1f(u.pixel,2/(zoom*height));
    gl.uniform2f(u.scale,zoom*height/width,zoom);
    gl.uniform2fv(u.shift,shift);
    gl.uniform3fv(u.fog,rgb(theme.fog));
    gl.uniform3fv(u.neon,rgb(theme.neon));
    gl.uniform3fv(u.signColor,rgb(theme.sign));
    gl.uniform1f(u.wet,theme.wet);
    gl.uniform1f(u.tide,car.time);
    gl.uniform3fv(u.car,[car.x,car.z,car.heading]);
    gl.uniform2f(u.heading,Math.sin(car.heading),Math.cos(car.heading));
    gl.uniform2f(u.viewer,eye[0],eye[2]);
    gl.uniform1f(u.brake,Number(braking));
    gl.uniform1f(u.eyeHeight,camera.height);
  }

  function draw(model, origin = [0,0,0], rotation = [0,0,0], opacity = 1, haze = 0.014, glow = false) {
    if (model.posts) {
      gl.uniform3fv(u.posts,model.posts);
      gl.uniform3fv(u.span,model.span);
    }
    gl.uniform3fv(u.origin,origin);
    gl.uniform3fv(u.rotation,rotation);
    gl.uniform1f(u.haze,haze);
    gl.uniform1f(u.opacity,opacity);
    gl.bindBuffer(gl.ARRAY_BUFFER,model.buffer);
    attrs.forEach((a,i) => gl.vertexAttribPointer(a,i===2?2:3,gl.FLOAT,false,32,i*12));
    if (opacity < 1) {
      gl.blendFunc(gl.SRC_ALPHA,glow ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
    }
    gl.drawArrays(gl.TRIANGLES,0,model.count);
    if (opacity < 1) {
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
  }
  function cut(road,camera,theme,car,braking,glow) {
    const pass=road?shore:scene;
    gl.useProgram(pass.program);
    u=pass.u;
    attrs=pass.attrs;
    if (!road) return;
    uniforms(camera,theme,car,braking,glow);
    const {a,b,ux,uz,length}=road;
    gl.uniform2f(u.axis,ux,uz);
    gl.uniform3fv(u.trench,[a.x+a.trim*ux,a.z+a.trim*uz,length-a.trim-b.trim]);
  }
  function update(model,data) {
    gl.bindBuffer(gl.ARRAY_BUFFER,model.buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data);
  }
  return {upload,update,begin,draw,cut,remove: model => gl.deleteBuffer(model.buffer)};
}
