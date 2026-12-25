"use strict";

const city=makeCity();
planBlocks(city);
const districts=new Map();
for(const road of city.roads) {
  const {a,b,ux,uz,length,district}=road;
  if (!districts.has(district)) districts.set(district,{links:0,metres:0});
  const totals=districts.get(district);
  totals.links++;
  totals.metres+=length;
  // Reset at each link so a missed turn cannot skip a neighbourhood.
  for(const dir of [1,-1]) {
    const from=dir>0?a:b;
    const car={...newCar(),heading:road.yaw+(dir>0?0:Math.PI),speed:23,gear:3,
      x:from.x-dir*2.7*uz,z:from.z+dir*2.7*ux};
    locate(city,car);
    let y=roadHeight(car.road,car.x,car.z);
    while (car.s<length) {
      drive(city,car,{gas:car.speed<23,turn:0});
      const level=roadHeight(car.road,car.x,car.z);
      if (car.hitTime>=0 || car.deck || !(car.speed>15) || !(Math.abs(level-y)<0.13)) {
        throw Error(district+" / "+road.name+" from node "+from.id+" at "+Math.round(car.s)+" m");
      }
      y=level;
    }
    if (distance(car,dir>0?b:a)>3) throw Error("Missed end of "+road.name+" from node "+from.id);
  }
}
Array.from(districts,([name,t])=>name+" | "+t.links+" | "+(t.metres/1000).toFixed(2)+" km").join("\n");
