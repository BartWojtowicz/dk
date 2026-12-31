"use strict";

// Run from the garage in a disposable browser profile.
(()=>{
  const check=(ok,message)=>{if (!ok) throw Error(message)};
  sound.open=sound.stop=sound.beep=sound.boom=sound.update=()=>{};
  const buttons=Array.from({length:17},()=>({pressed:false,value:0}));
  const pad={axes:[.09,0],buttons,mapping:"standard"};
  const sample=(...held)=>{
    buttons.forEach((button,i)=>button.pressed=held.includes(i));
    readController(pad,performance.now());
    cancelAnimationFrame(frameId);
  };
  sample();
  check(!padInput,"Ignore stick noise");
  sample(9);
  check(controls.open && el("start").querySelector("kbd").textContent==="A","Xbox help");
  sample(1);
  sample(0);
  check(state==="running","Leave garage");
  buttons[7].value=.53;
  pad.axes[0]=.55;
  sample(3);
  sample(3);
  check(closeView===0,"Change camera once");
  simulate(lastInput+200);
  check(car.speed>0 && car.speed<1.2 && car.steer>.2 && car.steer<.5,"Partial throttle and steering");
  window.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyW"}));
  sample();
  check(!padInput && keys.has("KeyW"),"Held trigger does not reclaim input");
  buttons[7].value=0;
  pad.axes[0]=0;
  sample();
  buttons[7].value=1;
  sample();
  check(padInput.gas===1 && !keys.size,"Trigger takes control");
  buttons[7].value=0;
  sample(8);
  sample(13);
  sample(0);
  check(atlas.open && gate.site.kind==="clock","Choose map trip");
  const before=car;
  for(let i=0;i<5;i++) {
    sample();
    sample(13);
  }
  sample(0);
  check(atlas.open && car===before && eventTarget.solo===practice && !challenge,"Route to practice");
  sample(2);
  check(!gate,"Clear event");
  sample(1);
  sample(9);
  check(result.open,"Pause");
  sample(0);
  check(state==="running","Resume");
  sample(0);
  check(!padInput.hand,"Resume without handbrake");
  const {road,x,z}=courses[0].start;
  Object.assign(car,{road,x,z,deck:null});
  raceDisplay();
  sample(12);
  check(race && race.player===car,"Join race");
  buttons[7].value=1;
  sample();
  readController(null,performance.now());
  check(!padInput && result.open && !keys.size,"Pause on disconnect");
  return "Controller passed";
})()
