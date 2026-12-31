"use strict";

const neighbourhoods={
  "To Kwa Wan":"printing laundry diner pharmacy salon bakery garage wonton",
  "Kowloon City":"chiu dessert thai congee bakery laundry tea kitchen",
  "Hung Hom":"laundry diner kitchen salon pharmacy bakery coffee wonton",
  "Tsim Sha Tsui":"hotel curry tailor change jewellery mobile photo wonton",
  "Kowloon Tong":"books bakery florist coffee laundry salon",
  "Kowloon Bay":"parts printing diner garage coffee kitchen",
  "Kwun Tong":"printing lamps diner laundry parts coffee roast",
  "Kai Tak":"sneakers coffee beauty dessert kitchen fashion",
  "West Kowloon":"coffee books plaza kitchen bakery fashion",
  Jordan:"tailor diner hotel jewellery congee salon watch mahjong",
  "Yau Ma Tei":"wonton congee tea hotel herbs diner tailor roast",
  "Mong Kok":"mobile beauty diner photo fashion jewellery sneakers toys watch dessert",
  "Sham Shui Po":"printing cloth buttons parts diner tailor toys fabric rice congee",
  "North Point":"congee tea herbs roast pharmacy wonton bakery rice",
  "Quarry Bay":"laundry diner pharmacy salon bakery wonton rice kitchen",
  "Happy Valley":"bakery coffee florist salon congee laundry diner pharmacy",
  "Tai Hang":"garage diner tyres coffee",
  Central:"bank watch plaza coffee jewellery tailor fashion books",
  "Sheung Wan":"trade rice herbs tea diner printing congee pharmacy",
  "Sai Ying Pun":"bakery coffee greens florist wonton fruit laundry tea",
  "Wan Chai":"roast lamps bakery salon wonton toys kitchen hotel",
  "Causeway Bay":"beauty fashion watch dessert jewellery sneakers coffee mobile"
};

const shoppingStreets={
  "Ma Tau Kok Road":"garage printing tyres diner parts",
  "Pak Tai Street":"dessert roast kitchen bakery fruit wonton",
  "Temple Street":"roast seafood kitchen mahjong noodles dessert",
  "Apliu Street":"radio parts mobile photo toys",
  "Pei Ho Street":"fish greens roast rice fruit congee",
  "Tung Choi Street":"fashion toys cloth tailor watch dessert",
  "Sai Yeung Choi Street":"mobile fashion photo beauty toys",
  "Tong Mi Road":"laundry diner printing parts salon",
  "Java Road":"seafood roast congee kitchen wonton",
  "North Point Road":"greens fish fruit rice congee",
  "Taikoo Place":"coffee bakery books kitchen dessert",
  "Model Lane":"laundry rice congee salon diner",
  "Hill Road":"coffee bakery florist diner laundry",
  "Percival Street":"beauty fashion dessert watch coffee",
  "Kowloon Station":"coffee fashion beauty bakery books",
  "Leighton Road":"coffee florist bakery kitchen salon"
};

function streetTrades({name,district,a},side) {
  if (name==="Tung Choi Street" && a.id===151) return "aquarium tea aquarium wonton aquarium";
  if (name==="Prince Edward Road" && district==="Kowloon City" && side===-1) return "grocery thai chiu dessert congee bakery";
  if (name==="Waterloo Road" && district==="Yau Ma Tei" && a.z<300 && side===1) return "fruit citrus trade rice printing";
  if ((name==="Lai Chi Kok Road" || name==="Yen Chow Street") && district==="Sham Shui Po") return side===1?"fabric buttons cloth tailor printing":"printing toys parts diner wonton";
  if (name==="Des Voeux Road West" && district==="Sheung Wan") return "trade herbs rice tea congee";
  if (name==="Li Yuen West" && district==="Central") return "fashion tailor cloth buttons watch";
  if (name==="Shanghai Street" && district==="Mong Kok") return "pans kitchen parts rice tea";
  if (name==="Argyle Street" && district==="Mong Kok" && side===1) return "sneakers fashion beauty mobile watch";
  if (name==="Nathan Road" && district==="Tsim Sha Tsui") return "change curry mobile hotel jewellery tailor";
  return shoppingStreets[name] || neighbourhoods[district];
}

// Position the stock inside each bay. The outer wall of the driveable pavement stays clear.
function shopDisplay(mesh,face,left,trade,closed) {
  const at=(u,h,d=0)=>face(left+u,h,-0.25-d);
  const panel=(x,y,w,h,c,d=0)=>mesh.quad(at(x,y,d),at(x+w,y,d),at(x+w,y+h,d),at(x,y+h,d),c);
  if (closed) {
    panel(0,0,6.18,3.1,0x293039);
    for(let i=0;i<11;i++) panel(0,0.25*i+0.34,6.18,0.036,0x56606a,0.02);
    panel(2.84,0.56,0.51,0.12,0xb29c74,0.04);
    return;
  }
  if (trade==="repair") {
    panel(0,0,6.18,3.1,0x163439);
    panel(0.3,1.06,5.55,0.16,0xefaf60,0.06);
    panel(0.5,2.38,4.9,0.12,0xfff9cd,0.09);
    for(const x of [0.6,2.4,4.2]) {
      panel(x,1.22,1.16,0.74,0x0d1521,0.07);
      panel(x+0.08,1.32,0.79,0.5,0x67e6cb,0.09);
      panel(x+0.94,1.6,0.12,0.12,0xff7638,0.09);
    }
    for(let i=0;i<4;i++) panel(0,2.58+i*0.13,6.18,0.11,0x728388,0.12);
  } else if (trade==="garage" || trade==="tyres") {
    panel(0,0,6.18,3.1,0x101419);
    for(const x of [0.23,4.85]) {
      panel(x,0.1,0.37,2.88,0x266580,0.05);
      panel(x,0.57,x<1?1.56:0.91,0.14,0xe89c34,0.08);
    }
    const tyres=trade==="tyres";
    for(let i=0;i<(tyres?9:5);i++) panel(3.55,0.24+i*0.21,1.14,0.19,tyres?0x3e4547:0xba3d26,0.09);
    for(let i=0;i<6;i++) panel(0.7,0.21+i*0.23,1.12,0.21,0x33383b,0.11);
    for(let j=0;j<10;j++) {
      const tyre=(i,r)=>at(2.56+r*Math.cos(i*Math.PI/5),0.93+r*Math.sin(i*Math.PI/5),0.12);
      mesh.quad(tyre(j,0.6),tyre(j+1,0.6),tyre(j+1,0.29),tyre(j,0.29),j<5?0x696b62:0x353942);
    }
    panel(0.7,2.86,4.58,0.09,0xb9e8e1,0.1);
  } else if (trade==="laundry") {
    panel(0.23,0.2,4.27,1.63,0x263645,0.02);
    for(const x of [1,2.38,3.76]) {
      panel(x-0.65,0.25,1.3,1.49,0xabc4c8,0.04);
      panel(x-0.53,1.46,1.06,0.17,0x24566d,0.06);
      panel(x+0.21,1.49,0.24,0.11,0x84ffde,0.08);
      const drum=i=>at(x+0.48*Math.sin(i*Math.PI/4),0.87+0.48*Math.cos(i*Math.PI/4),0.08);
      for(let i=0;i<8;i++) mesh.tri(drum(i),drum(i+1),at(x,0.87,0.07),i===6?0x548391:0x142434);
    }
  } else if (trade==="salon") {
    for(const x of [0.54,2.56]) {
      panel(x,1,1.55,1.68,0x613624,0.03);
      panel(x+0.09,1.1,1.37,1.46,0x669093,0.05);
      panel(x+0.08,2.48,1.39,0.09,0xffedcc,0.07);
      panel(x+0.67,0.23,0.19,0.48,0xb7ac94,0.08);
      panel(x+0.23,0.69,1.07,0.73,0x94251a,0.08);
      panel(x+0.49,1.45,0.56,0.21,0x4d271b,0.08);
    }
  } else if (trade==="aquarium") {
    panel(0.2,0.2,5.72,2.7,0x07121b,0.01);
    for(let i=0;i<6;i++) for(let j=0;j<2;j++) {
      const x=0.28+i*0.87+Math.floor(i/2)*0.2,y=0.36+j*1.22;
      panel(x,y,0.84,1.08,0x268ca3,0.03);
      panel(x,y+0.97,0.84,0.08,0xb5ffef,0.05);
      const h=y+0.3+(i+j)%3*0.15;
      panel(x+0.35,h,0.27,0.15,0xff963a,0.06);
      mesh.tri(at(x+0.37,h+0.08,0.07),at(x+0.16,h+0.25,0.07),at(x+0.16,h-0.09,0.07),0xff6327);
    }
  } else if (trade==="fabric" || trade==="cloth" || trade==="buttons" || trade==="fashion") {
    const cloth=[0xb44731,0xb38a5d,0x287277,0x7d3855,0xc1bd96,0x324469];
    panel(0.34,2.24,5.32,0.1,0xe6b77c,0.01);
    for(let i=0;i<9;i++) {
      const x=0.42+i*0.56,h=1.49+(i*7%5)*0.15,c=cloth[i%6];
      if (trade==="fashion") panel(x,0.99+i%3*0.14,0.55,1.28-i%3*0.14,c,0.08);
      else {
        panel(x,0.23,0.54,h,c,0.07);
        panel(x,0.23,0.14,h,rgb(c,0.57),0.1);
        panel(x,h-0.18,0.54,0.13,0xe3dbbd,0.11);
      }
    }
  } else if (["radio","parts","mobile","photo"].includes(trade)) {
    const phones=trade==="mobile", speakers=trade==="radio";
    const count=phones?7:speakers?3:4, spacing=5.4/count;
    panel(0.22,0.12,5.58,2.52,0x11151d,0.01);
    for(let j=0;j<(phones || speakers?1:2);j++) {
      panel(0.28,0.49+j,5.42,0.16,0x727d85,0.02);
      for(let i=0;i<count;i++) {
        const x=0.41+i*spacing,y=0.65+j;
        panel(x,y,spacing-0.18,speakers?1.82:0.82,speakers?0x4f4235:0x080e13,0.05);
        if (speakers) {
          for(const h of [1.18,2]) for(let k=0;k<8;k++) {
            const cone=a=>at(x+0.8+0.56*Math.cos(a*Math.PI/4),h+0.37*Math.sin(a*Math.PI/4),0.07);
            mesh.tri(cone(k),cone(k+1),at(x+0.8,h,0.11),k<4?0x101317:0x262932);
          }
        } else {
          panel(x+0.07,y+0.1,spacing-0.36,phones?0.88:0.55,[0x45a4be,0xc07442,0x487399][(i+j)%3],0.07);
        }
      }
    }
  } else if (["fruit","citrus","greens","fish","salted","grocery","trade","rice"].includes(trade)) {
    const colors=trade==="fish" || trade==="salted"?[0x5ca4aa,0xb6ccc6]:trade==="greens"?[0x668442,0x989d4e]:
      trade==="trade" || trade==="rice"?[0xa17747,0xe5c597]:[0xe78b2c,0xb4351b,0xd4b94e];
    for(let i=0;i<4;i++) {
      const x=0.27+1.2*i, h=0.42+i%3*0.15;
      panel(x,0.17,1.15,h,0x835030,0.02);
      panel(x+0.27,h-0.18,0.55,0.21,0xf5c789,0.05);
      mesh.quad(at(x,h+0.17,0.11),at(x+1.15,h+0.17,0.11),at(x+1.04,h+0.52),at(x+0.1,h+0.52),colors[i%colors.length]);
    }
    if (trade==="fruit" || trade==="citrus") {
      panel(0.08,0.44,2.92,0.13,0x478790,0.12);
      panel(0.08,0.31,0.13,1.37,0x77acaf,0.14);
      for(const x of [0.33,2.51]) panel(x,0.22,0.28,0.27,0x171811,0.13);
    }
  } else if (["vegetarian","kitchen","noodles","roast","chiu","thai","wonton","curry","congee","seafood","diner"].includes(trade)) {
    const counter=trade==="thai"?0x862b50:trade==="chiu" || trade==="roast"?0x982e1c:trade==="seafood"?0x226382:0x386354;
    if (trade==="kitchen" || trade==="noodles" || trade==="congee") {
      panel(3.55,1.12,0.57,0.53,0xe1d7c2,0.06);
      panel(3.65,1.65,0.31,0.32,0x77412c,0.06);
      panel(3.57,1.94,0.48,0.14,0xfff0cc,0.08);
      mesh.quad(at(3.56,1.56,0.08),at(3.65,1.39,0.08),at(3.19,1.19,0.08),at(3.13,1.26,0.08),0xce8c5c);
    }
    panel(0.38,0.2,3.82,0.84,counter,0.03);
    panel(0.23,1.04,4.13,0.13,0xd9c699,0.1);
    panel(1.05,1.17,2.46,0.81,0x4e3323,0.03);
    for(let i=0;i<4;i++) {
      if (trade==="roast" || trade==="chiu") {
        const x=1.44+i*0.58;
        mesh.quad(at(x-0.1,1.96,0.06),at(x+0.1,1.96,0.06),at(x+0.26,1.26,0.06),at(x-0.26,1.26,0.06),0xd46621);
      } else panel(1.18+i*0.58,1.28,0.47,0.61,i%2?0xa73919:0xe6973f,0.05);
      panel(0.38+i*0.98,2.26,0.84,0.51,i%2?0xffde87:0xe2ba75,0.05);
    }
    panel(0.89,1.98,2.86,0.1,0xffcb72,0.09);
  } else if (trade==="coffee" || trade==="bakery" || trade==="beach") {
    panel(0.18,0.19,3.98,0.88,0x795335,0.03);
    panel(0.12,1.04,4.22,0.14,0xf6cb8d,0.07);
    for(const x of [1,2.1,3.2]) {
      panel(x,2.27,0.04,0.83,0x191913,0.04);
      panel(x-0.23,2.18,0.5,0.23,0xffcf78,0.09);
    }
    panel(4.42,1.26,1.34,1.29,0x1d2c28,0.06);
    for(let i=0;i<5;i++) panel(4.61,1.46+i*0.19,0.84,0.04,0xdfd5b9,0.08);
  } else if (trade==="herbs" || trade==="tea" || trade==="books") {
    const books=trade==="books";
    panel(0.23,0.2,4.76,2.52,0x382016);
    for(let i=0;i<3;i++) for(let j=0;j<6;j++) {
      const x=0.31+0.78*j,y=0.26+0.8*i;
      panel(x,y,0.71,0.73,books?[0xb6865b,0x515e55,0x9b4838][(j+i)%3]:0x834326,0.04);
      panel(x+0.22,y+0.29,0.24,0.14,0xe8c98b,0.06);
    }
  } else if (trade==="change") {
    panel(0.23,1.28,3.7,1.54,0x090d14,0.08);
    for(let i=0;i<6;i++) for(let j=0;j<3;j++)
      panel(0.46+j*1.16,1.44+i*0.23,0.85,0.09,[0xffd568,0x6eebae,0xe76546][j],0.1);
  } else if (trade==="sneakers" || trade==="beauty" || trade==="lamps" || trade==="pans") {
    for(let i=0;i<3;i++) {
      panel(0.33,0.52+i*0.74,5.3,0.1,trade==="beauty"?0xf38fbd:0xf9dfaa,0.04);
      for(let j=0;j<4;j++) {
        const x=0.51+j*1.3,y=0.62+i*0.74;
        if (trade==="sneakers") mesh.quad(at(x,y,0.1),at(x+1,y,0.1),at(x+0.97,y+0.15,0.1),at(x,y+0.41,0.1),(i+j)%2?0xc84326:0xf2e5ce);
        else panel(x,y,0.77,0.44,trade==="lamps"?0xffc777:trade==="pans"?0x7d8281:0xdd95ae,0.07);
      }
    }
  }
}

function marketStand(mesh,face,trade,electronics) {
  const panel=(x,y,u,v,d,c)=>mesh.quad(face(x,y,d),face(u,y,d),face(u,v,d),face(x,v,d),c);
  if (trade==="aquarium") {
    panel(1,2.52,12,2.6,-1.7,0x93d8de);
    for(let i=0;i<14;i++) {
      const x=1.5+i*0.76,d=-1.72,y=1.94-(i%3)*0.12;
      mesh.tri(face(x,2.55,d),face(x-0.27,y,d),face(x+0.27,y,d),0x87a9ae);
      panel(x-0.27,y-0.32,x+0.27,y,d,i%2?0x62c5cf:0x9fe5dc);
      panel(x-0.16,y-0.22,x+0.08,y-0.13,d-0.03,i%3?0xff662c:0x41232b);
    }
    return;
  }
  for(const x of [1,7]) {
    if (!electronics) for(const u of [x+0.4,x+2.7]) {
      panel(u,0.14,u+0.41,0.57,-3.04,0x9b2820);
      panel(u-0.05,0.53,u+0.46,0.62,-3.05,0xe9452a);
    }
    const top=(u,d)=>face(x+u,0.97,-d);
    mesh.quad(top(0,1.5),top(4.8,1.5),top(4.8,2.65),top(0,2.65),electronics?0xbc9567:0xccd0c3);
    for(const t of [x+0.35,x+4.3]) {
      panel(t,0.12,t+0.12,1,-2.5,0x878889);
      mesh.quad(face(t,1,-2.5),face(t+0.1,1,-2.5),face(t+0.1,0.12,-1.5),face(t,0.12,-1.5),0x787777);
    }
    if (trade==="radio" || trade==="photo") {
      const radio=trade==="radio";
      for(let j=0;j<4;j++) {
        const u=x+0.12+j*1.17,h=radio?1.84:1.55;
        panel(u,0.97,u+1,h,-2.16,j%2?0x503b31:0x242b32);
        panel(u+0.09,h-0.18,u+0.88,h-0.07,-2.19,radio?0xffba57:0xb0bec2);
        if (radio) {
          panel(u+0.08,1.06,u+0.68,1.56,-2.19,0x10141b);
          panel(u+0.76,1.32,u+0.9,1.51,-2.19,0xa2adb7);
          panel(u+0.76,1.06,u+0.9,1.24,-2.19,0xa2adb7);
          panel(u+0.88,h,u+0.91,h+0.5+j%2*0.25,-2,0xcecdbe);
        } else {
          panel(u+0.24,1.55,u+0.72,1.69,-2.12,0x1b2028);
          panel(u+0.25,1.01,u+0.71,1.44,-2.22,0x11151c);
          panel(u+0.34,1.08,u+0.61,1.36,-2.25,0x386077);
        }
      }
    } else if (trade==="mobile" || trade==="toys") {
      panel(x,0.97,x+4.8,2.1,-1.64,0x1b303e);
      for(let i=0;i<2;i++) for(let j=0;j<8;j++) {
        const u=x+0.08+j*0.59,h=1.02+i*0.55;
        const tint=[0xe36f42,0x5bc0cf,0xffcf55,0xdedbc8][(j+3*i)%4];
        panel(u,h,u+0.46,h+0.46,-1.7,tint);
        if (trade==="mobile") panel(u+0.04,h+0.25,u+0.17,h+0.43,-1.73,0x18202d);
        else panel(u+0.08,h+0.08,u+0.38,h+0.32,-1.73,0x854433);
      }
    } else if (trade==="parts") {
      panel(x,1,x+4.8,1.85,-1.58,0x61808e);
      for(let j=0;j<4;j++) {
        const u=x+0.65+j*1.1;
        panel(u,1.76,u+0.06,2.68,-1.7,0x141923);
        panel(u-0.08,1.64,u+0.14,1.86,-1.7,0x322c2b);
      }
      for(let i=0;i<6;i++) {
        const u=x+0.42+i*0.76;
        panel(u-0.25,1,u+0.24,1.19+i%3*0.06,-2.43,i%2?0x63767b:0x151d27);
        const wire=(j,r)=>face(u+r*Math.sin(j*Math.PI/3),1.53+r*Math.cos(j*Math.PI/3),-1.64);
        for(let j=0;j<6;j++) mesh.quad(wire(j,0.26),wire(j+1,0.26),wire(j+1,0.19),wire(j,0.19),[0xeebb34,0xa9d3e2,0xd6311c][i%3]);
      }
    } else {
      panel(x,0.19,x+4.8,0.96,-2.58,0x80291b);
      panel(x,0.83,x+4.8,0.92,-2.62,0xffbc56);
      for(let i=0;i<5;i++) {
        const u=x+i*0.94;
        panel(u,1,u+0.77,1.28,-2.43,0x6a6e71);
        panel(u,1.23,u+0.77,1.29,-2.46,0xffedb5);
        mesh.tri(face(u,1.29,-2.44),face(u+0.4,1.54,-2.44),face(u+0.77,1.29,-2.44),i%2?0xf9a743:0xa04d28);
      }
    }
  }
}
