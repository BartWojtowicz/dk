"use strict";

let padInput, previousButtons=[], steering=false, mapRepeat=0;
const padLabels=document.querySelectorAll("[data-pad]");
for (const label of padLabels) label.dataset.keyboard=label.textContent;

function useController(active) {
  if (!!padInput===active) return;
  keys.clear();
  padInput=active?{turn:0}:null;
  document.body.classList.toggle("controller",active);
  for (const label of padLabels) label.textContent=active?label.dataset.pad:label.dataset.keyboard;
  if (challenge?.result) challengeDisplay();
}

function moveChoice(panel,direction) {
  const choices=[...panel.querySelectorAll("button:not([hidden])")];
  const index=choices.indexOf(document.activeElement);
  const start=index<0 && direction<0?0:index;
  const next=(start+direction+choices.length)%choices.length;
  choices[next].focus();
}

function readController(pad,now) {
  if (!pad) {
    if (padInput && state==="running") pause();
    useController(false);
    previousButtons=[];
    steering=false;
    return;
  }
  const [x,y]=pad.axes;
  const held=pad.buttons.map((b,i)=>i===6 || i===7?b.value>.06:b.pressed);
  const pressed=held.map((down,i)=>down && !previousButtons[i]);
  previousButtons=held;
  // A held trigger or a stick returning to centre must not reclaim keyboard control.
  const moved=Math.abs(x)>.16 || (atlas.open && Math.abs(y)>.35);
  const activate=pressed.some(Boolean) || (moved && !steering);
  steering=moved;
  if (!document.hasFocus()) return;
  if (activate) useController(true);
  if (!padInput) return;

  // A and B confirm or dismiss menus. Require a fresh press to drift or boost.
  if (state!=="running") padInput.hand=padInput.boost=false;
  const [a,b,xButton,yButton,lb,rb,,,view,menu,,,up,down,left,right]=pressed;
  const direction=Number(down || right)-Number(up || left);
  if (controls.open) {
    if (b || menu || a) controls.close();
    else if (direction) controls.scrollBy(0,direction*controls.clientHeight*.65);
    return;
  }
  if (state==="menu") {
    if (a) start();
    else if (menu) showControls();
    else if (yButton) el("rotate").click();
    else if (xButton) setEngine(engines[(engines.indexOf(engine)+1)%engines.length]);
    else if (lb || rb) tune(kitIndex+(rb?1:-1));
    return;
  }
  if (state==="coast") return;
  if (finish.open || result.open) {
    const panel=finish.open?finish:result;
    if (b || menu) finish.open?leaveRace():resume();
    else if (direction) moveChoice(panel,direction);
    else if (a) document.activeElement.click();
    else if (view && result.open) toggleHud();
    return;
  }
  if (atlas.open) {
    if (b || view) resume();
    else if (direction) moveChoice(el("itinerary"),direction);
    else if (a) {
      if (document.activeElement===el("city-plan")) mapKey("Space");
      else document.activeElement.click();
    } else if (xButton) mapKey("KeyX");
    else if (yButton) mapKey("KeyG");
    else if (lb) mapKey("KeyC");
    else if (Math.max(Math.abs(x),Math.abs(y))<.35) mapRepeat=0;
    else if (now>=mapRepeat) {
      mapKey(Math.abs(x)>Math.abs(y)?(x>0?"ArrowRight":"ArrowLeft"):(y>0?"ArrowDown":"ArrowUp"));
      mapRepeat=now+80;
    }
    return;
  }

  // Keep small corrections gentle and reach full lock before the stick hits the rim.
  const travel=clamp((Math.abs(x)-.14)/.82,0,1);
  const trigger=i=>clamp((pad.buttons[i].value-.06)/.94,0,1);
  padInput={turn:Math.sign(x)*travel*(.55+.45*travel),gas:trigger(7),brake:trigger(6),
    hand:a || (held[0] && padInput.hand),boost:b || (held[1] && padInput.boost)};
  for (const [index,key] of [[4,"KeyB"],[5,"KeyL"]]) {
    if (held[index]) keys.add(key);
    else keys.delete(key);
  }
  if (menu) pause();
  else if (view && !race && !challenge) openMap();
  else if (up && !el("join").hidden) joinEvent();
  else if (xButton) recoverPlayer();
  else if (yButton) closeView=(closeView+1)%4;
  else if (down) toggleHud();
}

function pollController(now) {
  const pad=navigator.getGamepads().find(p=>p?.mapping==="standard");
  readController(pad,now);
  requestAnimationFrame(pollController);
}

if (navigator.getGamepads) requestAnimationFrame(pollController);
