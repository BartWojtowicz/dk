"use strict";

const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const mix = (a, b, t) => a + (b - a) * t;
const step = 1 / 120;

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const stock = {id:"stock",fullDrift:180,redline:[17,28,39,47,60],turbo:1.15,falloff:0.00055,drag:0.00165};
const stage1 = {id:"stage1",fullDrift:320,redline:[17,30,44,59,82],turbo:3.4,falloff:0.000135,drag:0.00114};
const stage2 = {id:"stage2",fullDrift:500,redline:[17,32,49,68,320/3.6],turbo:5.5,falloff:0.000075,drag:0.001};

function newCar(engine=stock) {
  return {engine, s: 0, offset: 0, speed: 0, heading: 0, slip: 0, steer: 0, time: 0, pitch: 0, roll: 0, rollRate: 0, stopped: 0, burnout: 0, deck: null,
    lift:0, camber:0, grade:0, clearance:20, wallX:0, wallZ:0,
    impact: 0, hitSide: 0, hitTime: -1, pass: 0, ghostUntil: 0,
    drift: 0, slideMetres:0, lostCharge:null, driftResult:null, transfer: 0, slipRate: 0, slide: 0, gear: 1, shift: 0, spool: 0, yawRate: 0, longest: 0, corner:0, progress:0, pending:0, banked:0,
    nitro:0.6, pulse:0, pressed:false, boosting:false, blocked:false};
}

function recover(car) {
  Object.assign(car, newCar(car.engine), {s: car.s, time: car.time, pressed:car.pressed, ghostUntil: car.time+2, longest: car.longest, nitro: car.nitro});
}

function bank(car,amount) {
  if (car.nitro<1) car.banked=0.55;
  car.nitro=Math.min(1,car.nitro+amount);
}

function endSlide(car,reason,gain=0) {
  if (car.slideMetres>1) {
    car.driftResult={metres:Math.floor(car.slideMetres),reason,gain,until:car.time+1.6};
  }
  car.slideMetres=0;
  car.lostCharge=null;
}

function scoreCorner(car,bend,speed) {
  const angle=Math.abs(car.slip);
  const sliding=car.speed>7 && !car.impact && angle>(car.drift?0.1:0.15);
  if (sliding && (car.drift || bend*car.slip>0)) car.drift+=speed*step;
  else if (!sliding && !car.transfer) car.drift=0;
  car.longest=Math.max(car.drift,car.longest);
  if (car.drift) car.slideMetres=car.drift;

  // The slide can continue through a boost, but it cannot pay for itself.
  if (car.impact || car.boosting || car.speed<7 || car.hitTime>car.time-0.4) {
    if (car.boosting && car.slideMetres) car.lostCharge="Boost used";
    if (!car.drift) endSlide(car,car.lostCharge || (car.speed<7?"Too slow":"Contact"));
    car.corner=car.progress=car.pending=0;
    return;
  }
  if (Math.abs(car.yawRate)>0.21 || car.transfer || angle>0.1) {
    car.corner+=bend;
    car.progress+=car.speed*step;
    const turn=Math.abs(car.corner);
    if (turn>3.1) car.pending=0;
    else if (car.drift>=15 && car.progress>=15) {
      const metres=Math.min(car.drift,car.progress);
      car.pending=metres<65 ? 0.1+0.25*((metres-15)/50)**1.5 :
        mix(0.35,1,Math.min(1,(metres-65)/(car.engine.fullDrift-65)));
    } else if (turn>0.68 && car.progress>13 && !car.pending) car.pending=0.1;
  } else {
    const old=car.nitro;
    if (car.pending && car.speed>11) bank(car,car.pending);
    if (!car.drift) {
      const reason=old===1?"Tank full":car.speed<=11?"Too slow":car.slideMetres<15?"Short slide":"No charge";
      endSlide(car,car.lostCharge || reason,car.nitro-old);
    }
    car.corner=car.progress=car.pending=0;
  }
}

function contact(car,side,closing,lever) {
  endSlide(car,"Contact");
  const strength = clamp(closing/16,0,1);
  car.pulse=car.corner=car.progress=car.pending=0;
  car.slide *= 1-strength;
  car.slipRate = car.slipRate*(1-strength)+clamp(lever*closing*0.18,-3,3);
  car.drift = car.transfer = car.pass = car.burnout = 0;
  car.boosting = false;
  if (strength>car.impact && closing>0.6) {
    car.hitTime = car.time;
    car.hitSide = side;
    car.impact = strength;
  }
}

function drive(city, car, keys) {
  const {redline,turbo,falloff,drag:airDrag}=car.engine;
  const speed = Math.abs(car.speed);
  car.impact = Math.max(0,car.impact-step*2.7);
  car.banked=Math.max(0,car.banked-step);
  car.pass = Math.max(0,car.pass-step);
  // Hold the front brakes at rest. The rear tyres take longer to hook up under power.
  const hold = keys.gas && keys.brake && speed<0.12 && !car.impact;
  const spinRate = hold ? 1.55 : keys.gas && !keys.brake ? -0.62 : -4;
  car.burnout = clamp(car.burnout+step*spinRate,0,1);
  const braking = keys.brake && car.speed > 0;
  const reverse = keys.brake && car.stopped > 0.3;
  if (keys.brake && !keys.gas && car.speed <= 0) car.stopped += step;
  else car.stopped = 0;

  const angleSize = Math.abs(car.slip);
  const counter = keys.turn*car.slip < -0.07;
  const paving = car.deck ? 1 : car.lift/kerb;
  const gravel = car.road?.trail;
  const grip = city.grip*(gravel ? 0.83 : 1)*(1-0.1*paving);
  // A tap trims the slide. Hold opposite lock or tap Space to swing the rear across.
  const commit = 0.22;
  if (!keys.gas || braking || car.speed<12 || angleSize>=0.63 ||
      keys.turn*car.transfer<0 || (!keys.turn && Math.abs(car.transfer)<commit)) car.transfer = 0;
  else if (car.transfer || (car.drift && keys.turn*car.slip<0)) {
    const time = Math.max(Math.abs(car.transfer)+step,keys.hand ? commit : 0);
    const side = Math.sign(car.transfer || keys.turn);
    car.transfer = time>0.72 || side*car.slip>0.16 ? 0 : side*time;
  }
  const linking = Math.abs(car.transfer)>=commit;
  const entry = keys.hand && keys.turn && !braking && !counter && car.speed>8;
  const overload = keys.gas && keys.turn*car.slide>0.85 && keys.turn*car.slip>0.36 && speed>15;
  if (linking) {
    const target = Math.sign(car.transfer)*(keys.hand ? 1 : 0.61);
    car.slide += (target-car.slide)*step*10;
  } else if (car.burnout && keys.turn && !keys.brake && !counter && keys.gas && !entry) {
    car.slide += (keys.turn*car.burnout-car.slide)*step*6;
  } else if (entry || (overload && !braking)) {
    // A longer key press gives finer control before the rear breaks loose.
    const rate = entry ? mix(3.4,0.68/grip,clamp((Math.abs(car.slide)-0.53)*3,0,1)) : 0.68/grip;
    car.slide = clamp(car.slide+keys.turn*step*rate,-2.8,2.8);
  } else {
    // A loaded rear axle carries the slide between taps. Near grip, let it settle.
    const unwind = mix(2.2,0.68,clamp((angleSize-0.1)*9,0,1));
    const recovery = !keys.gas || braking ? 7.5 : counter ? 4.8 : keys.turn ? 0.13 : unwind;
    car.slide *= 1-step*recovery;
  }
  const bite = clamp((angleSize-0.07)/0.18,0,1)*Math.min(1,Math.abs(car.slide)*3);
  const excess = clamp((angleSize-0.46)*3.6,0,1);
  car.shift = Math.max(0,car.shift-step);
  if (speed>redline[car.gear-1] && car.gear<redline.length) {
    car.gear++;
    car.shift = 0.13;
  } else if (car.gear>1 && speed<redline[car.gear-2]*0.79) {
    car.gear--;
  }
  const limit=redline.at(-1);
  car.blocked=!!(keys.brake || keys.hand || car.impact || angleSize>0.43 || car.speed<0 || speed>=limit);
  if (keys.boost && !car.pressed) car.pulse=24;
  car.pressed=!!keys.boost;
  if (car.blocked || !keys.gas || !car.nitro) car.pulse=0;
  else if (keys.boost && car.boosting) car.pulse=Math.max(car.pulse,1);
  car.boosting=car.pulse>0;
  if (car.pulse) car.pulse--;
  // Exhaust flow builds boost under load. A quick shift retains part of it.
  const revs = speed/redline[car.gear-1]+car.burnout;
  const pressure = keys.gas && !braking && !car.shift ? clamp((revs-0.28)*3,0,1) : 0;
  car.spool += (pressure-car.spool)*step*(pressure>car.spool ? 4.2 : 6);
  const power = (9.5+turbo*car.spool)/(1+speed*speed*falloff);
  const thrust = Math.min(10.5*grip,power)*(car.shift>0 ? 0.28 : 1);
  const force = braking ? -13.2*grip*keys.brake : keys.gas ? thrust*(1-excess)*keys.gas : reverse ? -5*keys.brake : 0;
  const handDrag = keys.hand ? (entry || linking ? 2 : 8) : 0;
  const drag = 0.55 + speed*(0.044*paving+(gravel?0.068:0)) + speed*speed*airDrag + speed*(0.055+0.41*Math.max(1-bite,excess))*car.slip**2 + handDrag;
  // Ease gravity out at parking speed so a stop on the stairs holds.
  const hill=car.road?.west ? 7.5*slopeAt(car,car.heading-car.slip)*Math.min(1,speed/6) : 0;
  car.speed = hold ? 0 : car.speed+(force-hill)*step;
  car.speed -= Math.sign(car.speed)*Math.min(Math.abs(car.speed),drag*step);
  if (car.boosting) {
    const push=4*Math.min(1,grip)*(1-angleSize);
    const gain=Math.min(push*step,push*car.nitro*2.5,Math.max(0,limit-car.speed));
    car.speed+=gain;
    car.nitro=Math.max(0,car.nitro-gain/(push*2.5));
    if (!gain) car.boosting=false;
    if (car.nitro<1e-8) car.nitro=0;
  }
  car.speed = clamp(car.speed,braking ? 0 : -8,limit);

  // Respond to a tap immediately. Give a held key more lock as the tyres load up.
  const response = !keys.turn ? 34 : car.steer*keys.turn<0 ? 21 : 13;
  car.steer += (keys.turn-car.steer)*step*response;
  const corner = clamp((speed-24)/10,0,1);
  const lateral = 21*grip*(braking ? 0.82 : 1+corner*(0.12+0.57*bite))*(1-0.88*excess);
  const rate = Math.min(speed*0.18,1.54+0.32*bite,(lateral+5+11*bite)/Math.max(1,speed));
  const lock = car.steer*(0.42+0.58*Math.abs(car.steer));
  // Countersteer first unwinds the rear, then turns the car.
  const carry = !keys.turn ? 0.18 : lock*car.slip<0 ? 0.43 : 0.23;
  const steer = mix(lock,Math.sign(car.slip),bite*carry);
  car.yawRate += (steer*rate*Math.sign(car.speed)-car.yawRate)*step*(keys.turn ? 21 : 36);
  const bend = car.yawRate*step;
  const travel = moveCity(city,car,car.heading-car.slip+bend);

  const load = car.yawRate*speed;
  const spin = car.burnout*clamp(car.speed/6,0,1);
  const angle = load*0.003+car.slide*Math.max(0.62*spin,clamp((car.speed-7)*0.03,0,0.44))/grip;
  const spring = (counter ? 11 : 10)/(1+Math.abs(car.slip)*excess);
  const damping = linking ? 1.28 : 1.9;
  car.slipRate += ((angle-car.slip)*spring-damping*car.slipRate)*spring*step;
  car.slip += car.slipRate*step;
  car.heading = travel+car.slip;
  const lean = clamp(load*0.0038+car.slipRate*0.012,-0.076,0.076);
  car.rollRate += ((lean-car.roll)*13-1.12*car.rollRate)*13*step;
  car.roll += car.rollRate*step;
  car.pitch += (clamp((Math.abs(car.speed)-speed)/step*0.002,-0.04,0.02)-car.pitch)*step*7;
  scoreCorner(car,bend,speed);
  car.time += step;
}
