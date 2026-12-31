"use strict";

const shops = {
  jewellery:["永盛金行","WING SHING GOLD","#ffcb53","#6d140c"],
  hotel:["海景賓館","HARBOUR GUEST HOUSE","#ff6650","#21202a"],
  diner:["紅星冰室","RED STAR CAFE","#fc964d","#073637"],
  noodles:["新記麵家","SUN KEE NOODLES","#f9f2d5","#a72b13"],
  mahjong:["富豪麻雀","FU HO MAHJONG","#66ffc8","#19372d"],
  photo:["美光攝影","MEI KWONG PHOTO","#ffc45a","#23202e"],
  repair:["電器維修","ELECTRONIC REPAIRS","#eafffc","#00656a"],
  radio:["華聲音響","WAH SING AUDIO","#fff5cd","#174489"],
  parts:["新興電器","SUN HING ELECTRIC","#68ffdf","#063144"],
  mobile:["通達通訊","TUNG TAT MOBILE","#f9e371","#b22c17"],
  toys:["模型專門店","MODEL SHOP","#b4eaff","#1c3556"],
  tea:["永安茶莊","WING ON TEA","#fbd579","#253526"],
  trade:["德興海味","DRIED SEAFOOD","#ffed9b","#852114"],
  herbs:["同和藥行","TUNG WO MEDICINE","#602317","#e0b766"],
  rice:["廣記米行","KWONG KEE RICE","#f9c173","#44302e"],
  roast:["金鳳燒臘","GOLDEN PHOENIX BBQ","#fff2b0","#bd3419"],
  seafood:["海港海鮮","HARBOUR SEAFOOD","#ff9477","#11241e"],
  kitchen:["明記小菜","MING KEE KITCHEN","#fff3b1","#136044"],
  laundry:["白雲洗衣","WHITE CLOUD LAUNDRY","#e3efff","#115179"],
  pharmacy:["大安藥房","TAI ON PHARMACY","#e7ffc5","#167664"],
  salon:["上海理髮","SHANGHAI BARBER","#97f6ff","#172a3d"],
  bakery:["金華餅家","KAM WAH BAKERY","#ffd29b","#78311b"],
  fashion:["月影","MOONLIGHT","#f2e9db","#1d1621"],
  watch:["瑞昌鐘錶","SUI CHEONG WATCHES","#ffe0a2","#202234"],
  bank:["東海銀行","EAST SEA BANK","#fff2dc","#184657"],
  plaza:["海天廣場","HORIZON PLAZA","#abcdd9","#172538"],
  cinema:["皇都戲院","STATE THEATRE","#ffd596","#581b15"],
  temple:["廟街","TEMPLE STREET","#ffd577","#101927"],
  east:["鰂魚涌","QUARRY BAY","#ffcd7b","#12241c"],
  west:["西營盤","SAI YING PUN","#ffcd7b","#12241c"],
  "88 Mong Kok":["88 旺角","MONG KOK","#ffbd50","#120d0a"],
  peak:["山頂","THE PEAK","#feffdc","#095537"],
  fabric:["華麗布行","WAH LAI TEXTILES","#f1d9a0","#71344a"],
  tailor:["上海洋服","SHANGHAI TAILOR","#e2e8d9","#243142"],
  printing:["富昌印務","FU CHEONG PRINTING","#2d352e","#e8e4ba"],
  fruit:["新鮮果欄","FRESH FRUIT","#fcdd68","#1b5029"],
  dessert:["明月糖水","MOON DESSERTS","#ffc9ab","#692538"],
  outlet:["名店特賣場","FACTORY OUTLETS","#ddedff","#27303e"],
  bikes:["海岸單車","COAST CYCLES","#fee6a7","#29566b"],
  ark:["挪亞方舟","NOAH’S ARK","#ffda86","#562519"],
  fort:["東涌炮台","TUNG CHUNG FORT","#eddcba","#393125"],
  airport:["香港國際機場","AIRPORT","#effffc","#125841"],
  cable:["昂坪纜車","NGONG PING 360","#fff4c0","#005567"],
  trail:["昂坪山徑","CABLE RIDGE","#ffeec0","#693a20"],
  buddha:["天壇大佛","TIAN TAN BUDDHA","#ffe789","#682110"],
  village:["昂坪市集","NGONG PING VILLAGE","#f8cf78","#192b21"],
  garage:["兆安車房","SIU ON MOTORS","#eadfb7","#235648"],
  tyres:["順發輪胎","SHUN FAT TYRES","#ffdb69","#292e37"],
  thai:["小象泰菜","LITTLE ELEPHANT","#ffe9ae","#7a1742"],
  grocery:["泰和雜貨","THAI GROCERIES","#fff094","#194a42"],
  chiu:["潮記打冷","CHIU CHOW DINING","#fff6d2","#b4341a"],
  coffee:["石階咖啡","STONE STEP COFFEE","#fdebc1","#373338"],
  curry:["香料咖喱","SPICE CURRY HOUSE","#ffe381","#753325"],
  change:["港星找換","STAR EXCHANGE","#172448","#ffdd50"],
  sneakers:["飛步運動","FLY FOOT SPORTS","#fff9e2","#c54418"],
  beauty:["花漾美妝","PETAL COSMETICS","#fff5ef","#9a335a"],
  buttons:["錦線鈕扣","KAM THREAD & BUTTON","#122636","#89d6c6"],
  cloth:["彩雲布莊","COLOUR CLOUD FABRIC","#ffe6bd","#124464"],
  pans:["和興廚具","WO HING COOKWARE","#f1eee1","#224771"],
  lamps:["萬家燈飾","TEN THOUSAND LIGHTS","#ffdf97","#493122"],
  greens:["田園菜檔","FIELD GREENS","#fcf7b3","#276b35"],
  citrus:["南豐鮮果","SOUTHERN FRUIT","#8d2914","#ffe290"],
  congee:["福安粥店","FOOK ON CONGEE","#fae6b9","#7b2919"],
  aquarium:["金魚水族","GOLDFISH","#90eff4","#134052"],
  fish:["漁港魚檔","HARBOUR FISH","#e2fff7","#126081"],
  books:["小島書店","ISLET BOOKS","#f8cc85","#2c3837"],
  wonton:["金碗雲吞","GOLD BOWL WONTON","#edbf76","#44191a"],
  gifts:["山舍手作","HILL CRAFTS","#383229","#f4cf90"],
  hire:["浪花水上活動","SURF RENTALS","#ffffff","#165374"],
  paste:["大澳蝦醬","TAI O SHRIMP PASTE","#f5dda1","#8a311d"],
  salted:["生曬鹹魚","SALTED FISH","#ffd897","#194449"],
  beach:["海風茶座","SEA BREEZE CAFE","#d8f6cd","#1f594a"],
  vegetarian:["蓮香素食","LOTUS VEGETARIAN","#fff2b0","#36563c"],
  florist:["百花園","GARDEN FLORIST","#ffe0e4","#316444"],
  "18 North Point":["18 北角","NORTH POINT","#ffbd50","#120d0a"],
  "28 Kwun Tong":["28 觀塘","KWUN TONG","#ffbd50","#120d0a"]
};
const districts = {
  "Tai O":"大澳", "Ngong Ping":"昂坪", "Tung Chung":"東涌", "23 Ngong Ping":"23 昂坪",
  Central:"中環", "West Kowloon":"西九龍", "Tsim Sha Tsui":"尖沙咀",
  "Causeway Bay":"銅鑼灣", "Kai Tak":"啟德",
  "Mong Kok":"旺角", "Kowloon Tong":"九龍塘", "Kowloon Bay":"九龍灣", "Kwun Tong":"觀塘",
  "Hong Kong Island":"香港島", Kowloon:"九龍", "Cheung Sha":"長沙", "Shek Pik":"石壁",
  "Pak Kung Au":"伯公坳", "Mount Parker":"柏架山", "Tai Hang":"大坑",
  "100 m":"出口", "300 m":"出口", "500 m":"出口", "700 m":"出口", "900 m":"出口"
};

const venues = {
  "Harbour Bridge":"海港大橋", "Cross-Harbour Tunnel":"香港海底隧道", "Western Harbour Crossing":"西區海底隧道",
  "Eastern Harbour Crossing":"東區海底隧道",
  "The Arch":"凱旋門", "The Center":"中環中心", "Lippo Centre":"力寶中心", "Western Market":"西港城",
  "Blue House":"藍屋", "Hong Kong Coliseum":"香港體育館", "One Island East":"港島東中心",
  "HSBC Main Building":"滙豐總行大廈", "Jardine House":"怡和大廈", "Central Plaza":"中環廣場",
  "Chungking Mansions":"重慶大廈", "Lui Seng Chun":"雷生春", "Cattle Depot Artist Village":"牛棚藝術村",
  "Monster Building":"怪獸大廈", "Langham Place":"朗豪坊",
  "Harbour Plaza 8 Degrees":"8度海逸酒店", "Fireboat Gallery":"葛量洪號滅火輪", "Taikoo Square":"太古坊廣場",
  "Two IFC":"國際金融中心二期", "Bank of China Tower":"中銀大廈", ICC:"環球貿易廣場", "M+":"西九文化區",
  "Observation Wheel":"香港摩天輪", "Star Ferry":"天星碼頭", "Clock Tower":"鐘樓", "Cultural Centre":"香港文化中心",
  "Space Museum":"香港太空館", "Museum of Art":"香港藝術館", Peninsula:"半島酒店", "Victoria Dockside":"維港文化匯",
  "Central Piers":"中環碼頭", "Tamar Park":"添馬公園", "Convention Centre":"香港會議展覽中心",
  "Kowloon Park":"九龍公園", "State Theatre":"皇都戲院", "Victoria Park":"維多利亞公園", "Peak Tower":"凌霄閣",
  "Peak Lookout":"太平山餐廳", "Lions Pavilion":"獅子亭",
  "Kowloon Walled City Park":"九龍寨城公園", MegaBox:"企業廣場五期",
  "Taxi Stand":"的士站", "Ma Tau Wai":"馬頭圍",
  "Hoi Yuen Works":"開源工廠", "City Campus":"書院", "Market Pier":"街市碼頭", "Shek Pik Reservoir":"石壁水塘",
  "Kai Tak Stadium":"啟德主場館", "Man Mo Temple":"文武廟", "Hopewell Centre":"合和中心", "Happy Valley":"跑馬地", Exit:"出口"
};
const shopNames=Object.keys(shops), guides={...districts,...venues}, guideNames=Object.keys(guides);
const shopCols=Math.ceil(shopNames.length/4);
const guideCols=Math.ceil(guideNames.length/3);

// Each shop has a wide sign and a narrow blade in the same texture.
function shopEmblem(ctx,key,ink,bg) {
  ctx.fillStyle=ink;
  ctx.lineWidth=5;
  if (key==="laundry" || key==="photo") {
    const washer=key==="laundry";
    ctx.fillRect(15,washer?25:39,56,washer?72:46);
    ctx.fillRect(22,32,20,7);
    ctx.fillStyle=bg;
    ctx.beginPath();
    ctx.arc(43,63,20,0,Math.PI*2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(43,63,washer?12:9,0,washer?Math.PI:Math.PI*2);
    ctx.fillStyle=ink;
    ctx.fill();
  } else if (key==="pharmacy") {
    ctx.fillRect(15,49,60,21);
    ctx.fillRect(34,30,22,60);
  } else if (key==="salon") {
    ctx.fillStyle="#fff4dd";
    ctx.fillRect(24,18,40,86);
    for(let i=0;i<4;i++) {
      const y=20+17*i;
      ctx.fillStyle=i%2?"#dc3822":"#196bba";
      ctx.beginPath();
      ctx.moveTo(24,y+20);
      ctx.lineTo(64,y);
      ctx.lineTo(64,y+10);
      ctx.lineTo(24,y+30);
      ctx.fill();
    }
  } else if (["wonton","noodles","congee","kitchen","diner"].includes(key)) {
    ctx.beginPath();
    ctx.arc(44,59,30,0,Math.PI);
    ctx.fill();
    ctx.fillRect(29,88,30,6);
    for(const x of [30,44,58]) {
      ctx.beginPath();
      ctx.moveTo(x,50);
      ctx.bezierCurveTo(x+12,42,x-11,34,x,23);
      ctx.stroke();
    }
  } else return false;
  return true;
}

function signTexture() {
  const sheet=document.createElement("canvas");
  sheet.width=2048;
  sheet.height=1024;
  const ctx=sheet.getContext("2d");
  ctx.textAlign="center";
  ctx.textBaseline="middle";
  function label(name,y,size,limit,family) {
    ctx.font="bold "+size+"px "+family;
    ctx.fillText(name,128,y,limit);
  }
  for(const [i,key] of shopNames.entries()) {
    const [cn,en,ink,bg]=shops[key];
    ctx.setTransform(8/shopCols,0,0,0.75,i%shopCols*2048/shopCols,Math.floor(i/shopCols)*192);
    ctx.fillStyle=bg;
    ctx.fillRect(0,0,256,256);
    ctx.fillStyle=ctx.strokeStyle=ink;
    ctx.lineWidth=2;
    const font=i%3?"sans-serif":"serif";
    ctx.save();
    const emblem=shopEmblem(ctx,key,ink,bg);
    const marquee=["hotel","cinema","mahjong","jewellery","dessert","roast","chiu"].includes(key);
    if (marquee) {
      ctx.shadowBlur=4;
      ctx.shadowColor=ink;
      for(let x=10;x<252;x+=13) for(const y of [10,111]) ctx.fillRect(x,y,5,5);
    } else if (!emblem) ctx.strokeRect(7,7,242,108);
    if (emblem) {
      ctx.translate(37,0);
      ctx.fillStyle=ink;
      ctx.fillRect(43,80,170,26);
    }
    label(cn,45,62,emblem?166:222,font);
    if (emblem) ctx.fillStyle=bg;
    label(en,93,20,emblem?160:220,"Arial");
    ctx.restore();
    ctx.translate(256,126);
    ctx.rotate(Math.PI/2);
    ctx.scale(0.5,2.1);
    ctx.strokeRect(12,4,232,114);
    ctx.translate(128,0);
    ctx.scale(6.6,1);
    ctx.shadowColor=ink;
    ctx.shadowBlur=6;
    ctx.font="bold "+108/cn.length+"px "+font;
    for(let j=0;j<cn.length;j++) ctx.fillText(cn[j],0,6+(j+0.5)*110/cn.length,27);
    ctx.shadowBlur=0;
  }
  for(const [i,[en,cn]] of Object.entries(guides).entries()) {
    ctx.setTransform(8/guideCols,0,0,8/guideCols,i%guideCols*2048/guideCols,768+Math.floor(i/guideCols)*1024/guideCols);
    if (en in venues) {
      ctx.fillStyle=en==="Chungking Mansions"?"#811814":"#102426";
      ctx.fillRect(0,0,256,128);
      ctx.fillStyle="#ffdda0";
      label(cn,45,46,229,"sans-serif");
      ctx.fillStyle="#fff6da";
      label(en.toUpperCase(),94,26,226,"Arial");
      continue;
    }
    ctx.fillStyle="#0b4387";
    ctx.fillRect(0,0,256,128);
    ctx.fillStyle=ctx.strokeStyle="#f1ffff";
    ctx.strokeRect(6,6,244,116);
    label(en,33,30,225,"Arial");
    label(cn,75,38,220,"sans-serif");
    ctx.fillRect(125,94,6,15);
    ctx.beginPath();
    ctx.moveTo(117,104); ctx.lineTo(128,117); ctx.lineTo(139,104); ctx.fill();
  }
  return sheet;
}

function signPanel(mesh,key,point,vertical=false) {
  const guide=key in guides;
  const i=(guide?guideNames:shopNames).indexOf(key);
  const cols=guide?guideCols:shopCols, scale=8/cols;
  const x=i%cols*256*scale, y=(guide?768:0)+Math.floor(i/cols)*(guide?128*scale:192);
  // The colour channels store the reverse face so one panel reads from both sides.
  const col=t=>x+scale*(4+248*t);
  const row=t=>y+(guide?scale:0.75)*(vertical?131+119*t:119-115*t);
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
    mesh.vertex([...point(u,v),1000+col(vertical?v:u)/256,row(vertical?u:v)/1024],
      [col(vertical?v:1-u)/2048,row(vertical?1-u:v)/1024,0]);
  }
}
