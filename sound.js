"use strict";

function soundSystem() {
  let samples, context, output, engine, engineGain, motor, motorGain, tires, road, filter, wind, air, vent;
  let intake, induction, compressor, whistle, turbo, reflection, returnGain, passing, street;
  const track = document.getElementById("track");
  let muted = false, music = true, lastHit = -1;
  const mix=JSON.parse(localStorage.getItem("dustline.audio")) || {music:46,engine:70,tone:"street"};
  const tones={
    street:[1,1,1],
    touring:[0.58,0.48,0.52],
    race:[1.55,1.3,1.6]
  };
  let powertrain;
  const opponents=[];
  track.volume=mix.music/100;

  function adjust(key,value) {
    mix[key]=value;
    track.volume=mix.music/100;
    if (powertrain) powertrain.gain.setTargetAtTime(mix.engine/70,context.currentTime,0.02);
    localStorage.setItem("dustline.audio",JSON.stringify(mix));
  }

  function open(restart) {
    if (restart) track.currentTime = 0;
    track.play();
    if (context) return context.resume();
    context = new AudioContext();
    output = context.createGain();
    output.gain.value = muted ? 0 : 0.2;
    output.connect(context.destination);
    powertrain=context.createGain();
    powertrain.gain.value=mix.engine/70;
    powertrain.connect(output);

    engine = context.createOscillator();
    // Two crank turns per cycle. The six evenly spaced firings dominate the exhaust.
    const harmonics = new Float32Array(97);
    harmonics[2]=0.58;
    for(let i=1;i<=16;i++) {
      harmonics[i*6]=1/i**0.72;
      harmonics[i*6-3]=0.68/i;
      harmonics[i*6-1]=0.24/i;
      harmonics[i*6-2]=-0.3/i;
    }
    engine.setPeriodicWave(context.createPeriodicWave(new Float32Array(harmonics.length),harmonics));
    engine.frequency.value = 8.67;
    engineGain = context.createGain();
    engineGain.gain.value = 0;
    filter = context.createBiquadFilter();
    engine.connect(filter).connect(engineGain).connect(powertrain);
    intake = context.createBiquadFilter();
    intake.type = "bandpass";
    intake.Q.value = 2.4;
    induction = context.createGain();
    induction.gain.value = 0;
    engine.connect(intake).connect(induction).connect(powertrain);
    const echo = context.createDelay(0.1);
    echo.delayTime.value = 0.057;
    reflection = context.createGain();
    reflection.gain.value = 0.32;
    engineGain.connect(echo);
    induction.connect(echo);
    echo.connect(reflection).connect(powertrain);
    const walls=context.createBiquadFilter();
    walls.frequency.value=1850;
    returnGain=context.createGain();
    returnGain.gain.value=0;
    echo.connect(walls).connect(returnGain).connect(echo);
    engine.start();
    compressor = context.createOscillator();
    whistle = context.createGain();
    whistle.gain.value = 0;
    compressor.connect(whistle).connect(powertrain);
    compressor.start();
    motor = context.createOscillator();
    motor.type = "triangle";
    motorGain = context.createGain();
    motorGain.gain.value = 0;
    street=context.createStereoPanner();
    motor.connect(motorGain).connect(street).connect(output);
    motor.start();
    for(let i=0;i<3;i++) {
      const voice=context.createOscillator(), gain=context.createGain(), pan=context.createStereoPanner();
      voice.type="triangle";
      gain.gain.value=0;
      voice.connect(gain).connect(pan).connect(output);
      voice.start();
      opponents.push({voice,gain,pan});
    }

    samples = context.createBuffer(1,context.sampleRate,context.sampleRate);
    const data = samples.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i] = Math.random()*2-1;
    const noise = context.createBufferSource();
    noise.buffer = samples;
    noise.loop = true;
    // Small firing variations keep a held throttle from becoming a fixed tone.
    const flutter = context.createBiquadFilter(), variation = context.createGain();
    flutter.frequency.value = 58;
    variation.gain.value = 470;
    noise.connect(flutter).connect(variation).connect(engine.detune);
    const exhaust = context.createBiquadFilter(), pulses = context.createGain();
    exhaust.frequency.value = 1250;
    pulses.gain.value = 0;
    engine.connect(pulses.gain);
    noise.connect(exhaust).connect(pulses).connect(engineGain);
    tires = context.createGain();
    tires.gain.value = 0;
    road = context.createBiquadFilter();
    road.type = "bandpass";
    noise.connect(road).connect(tires).connect(output);
    wind = context.createGain();
    wind.gain.value = 0;
    air = context.createBiquadFilter();
    air.type = "lowpass";
    noise.connect(air).connect(wind).connect(output);
    const rush=context.createBiquadFilter();
    rush.type="bandpass";
    rush.frequency.value=550;
    passing=context.createGain();
    passing.gain.value=0;
    noise.connect(rush).connect(passing).connect(street);
    turbo = context.createBiquadFilter();
    turbo.type = "bandpass";
    turbo.Q.value = 1.8;
    vent = context.createGain();
    vent.gain.value = 0;
    noise.connect(turbo).connect(vent).connect(powertrain);
    noise.start();
  }

  function update(car, traffic, revs, gas, launch) {
    const now = context.currentTime;
    if (car.impact>0.08 && lastHit!==car.hitTime) beep(145,car.impact*1.7,34);
    lastHit = car.hitTime;
    const tunnel=enclosure(car);
    reflection.gain.setTargetAtTime(0.28+tunnel*0.33,now,0.12);
    returnGain.gain.setTargetAtTime(tunnel*0.57,now,0.16);
    let gap = 30, pan=0, passingSpeed=0, pitch;
    const sin=Math.sin(car.heading), cos=Math.cos(car.heading);
    let audible=0;
    for (const r of traffic) {
      const dx=r.x-car.x,dz=r.z-car.z;
      const d2=dx*dx+dz*dz;
      if (d2>3600) {
        if (r.tram) r.rang=false;
        continue;
      }
      const d = Math.sqrt(d2);
      if (r.tram && d<31 && !r.rang) {
        r.rang=true;
        for(const time of [now,now+0.21]) {
          beep(942,0.28,942,time,0.6);
          beep(2430,0.12,2430,time,0.31);
        }
      }
      if (r.rival) {
        if (d<36) {
          const v=opponents[r.model];
          audible|=1<<r.model;
          v.pan.pan.setTargetAtTime((dx*cos-dz*sin)/Math.max(1,d),now,0.04);
          v.voice.frequency.setTargetAtTime(54+8*r.model+258*r.speed/r.engine.redline[r.gear-1],now,0.06);
          v.gain.gain.setTargetAtTime(0.25*(1-d/36)**2,now,0.05);
        }
        continue;
      }
      if (d>=gap) continue;
      gap = d;
      pan=(dx*cos-dz*sin)/Math.max(1,d);
      const vx=car.speed*sin-r.speed*Math.sin(r.yaw);
      const vz=car.speed*cos-r.speed*Math.cos(r.yaw);
      const closing=(dx*vx+dz*vz)/Math.max(1,d);
      passingSpeed=Math.hypot(vx,vz);
      pitch=(54+4.4*r.speed)*(1+closing/340);
    }
    for(let i=0;i<opponents.length;i++) if (!(audible & (1<<i)))
      opponents[i].gain.gain.setTargetAtTime(0,now,0.06);
    if (pitch) motor.frequency.setTargetAtTime(pitch,now,0.055);
    street.pan.setTargetAtTime(0.88*pan,now,0.032);
    passing.gain.setTargetAtTime(Math.min(passingSpeed,50)*0.024*(1-gap/30)**4,now,0.042);
    motorGain.gain.setTargetAtTime(0.35*(1-gap/30)**2,now,0.1);
    const load = gas && !car.shift;
    const boost = car.spool;
    const [exhaustTone,intakeLevel,turboLevel]=tones[mix.tone];
    engine.frequency.setTargetAtTime(revs*8000/120,now,car.shift ? 0.045 : 0.032);
    filter.frequency.setTargetAtTime(((load?440:190)+revs*870+boost*420)*exhaustTone,now,0.046);
    engineGain.gain.setTargetAtTime(launch?0.45:load?1.27:0.48,now,0.023);
    intake.frequency.setTargetAtTime(660+revs*1060,now,0.035);
    induction.gain.setTargetAtTime(intakeLevel*(load?0.6+revs*1.4:0.16),now,0.045);
    compressor.frequency.setTargetAtTime(850+boost*(780+revs*850),now,0.09);
    whistle.gain.setTargetAtTime(turboLevel*boost*boost*0.052,now,0.065);
    turbo.frequency.setTargetAtTime(1150+boost*1850,now,0.06);
    vent.gain.setTargetAtTime(turboLevel*boost*(load?(car.boosting?0.7:0.34):1.35),now,load?0.05:0.012);
    const slide = Math.max(car.burnout,clamp((Math.abs(car.slip)-0.075)*3.2,0,1));
    const speed = Math.abs(car.speed);
    // Let steady road noise level off before it masks the engine in fifth.
    const pace=speed/Math.sqrt(1+(speed/48)**2);
    air.frequency.setTargetAtTime(260+pace*21,now,0.1);
    wind.gain.setTargetAtTime(1.35*(pace/56)**2+(car.boosting?0.16:0),now,0.095);
    const rough = car.deck || car.lift>0.04;
    const grit=car.road.trail?Math.min(1,speed/28)*(0.65+0.35*Math.sin(car.s*1.7)):0;
    road.frequency.setTargetAtTime(rough ? 310 : 930+slide*430+grit*1350,now,0.04);
    tires.gain.setTargetAtTime(car.impact*1.9+slide*1.12+grit*0.72+pace*(rough?0.04:0.008),now,0.04);
  }

  function beep(frequency,volume=0.55,end=frequency,time=context.currentTime,duration=0.24) {
    const osc = context.createOscillator(), gain = context.createGain();
    osc.connect(gain).connect(output);
    osc.frequency.setValueAtTime(frequency,time);
    osc.frequency.exponentialRampToValueAtTime(end,time+0.12);
    gain.gain.setValueAtTime(volume,time);
    gain.gain.exponentialRampToValueAtTime(0.001,time+duration);
    osc.start(time);
    osc.stop(time+duration+0.01);
  }

  function boom(car,x,z,range,radius) {
    if (muted || range>1150) return;
    const time=context.currentTime, pan=context.createStereoPanner();
    pan.pan.value=clamp(((x-car.x)*Math.cos(car.heading)-(z-car.z)*Math.sin(car.heading))/range,-1,1);
    pan.connect(output);
    const volume=radius/(range+140);
    function noise(hz,level,lag,tail) {
      const source=context.createBufferSource(), tone=context.createBiquadFilter(), gain=context.createGain();
      source.buffer=samples;
      tone.type="bandpass";
      tone.frequency.value=hz;
      source.connect(tone).connect(gain).connect(pan);
      const at=time+lag;
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(volume*level,at+(lag?0.21:0.012));
      gain.gain.exponentialRampToValueAtTime(0.001,at+tail);
      source.start(at);
      source.stop(at+tail);
    }
    noise(89,21,0,0.98);
    noise(1400,2.4,0,0.31);
    if (car.deck && !car.deck.start && radius>42) noise(720,1.2,0.23,0.98);
  }

  function stop() {
    context.suspend();
    track.pause();
    motorGain.gain.setTargetAtTime(0,context.currentTime,0.03);
    passing.gain.setTargetAtTime(0,context.currentTime,0.03);
    returnGain.gain.setTargetAtTime(0,context.currentTime,0.03);
    engineGain.gain.setTargetAtTime(0,context.currentTime,0.03);
    induction.gain.setTargetAtTime(0,context.currentTime,0.03);
    whistle.gain.setTargetAtTime(0,context.currentTime,0.03);
    vent.gain.setTargetAtTime(0,context.currentTime,0.03);
    wind.gain.setTargetAtTime(0,context.currentTime,0.03);
    tires.gain.setTargetAtTime(0,context.currentTime,0.03);
  }

  function mute() {
    muted = !muted;
    track.muted = muted || !music;
    if (context) output.gain.value = muted ? 0 : 0.2;
    return muted;
  }
  function toggleMusic() {
    music = !music;
    track.muted = muted || !music;
    return music;
  }
  return {open,update,beep,boom,stop,mute,toggleMusic,mix,adjust};
}
