const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const screens = [...document.querySelectorAll(".screen")];
const goButtons = [...document.querySelectorAll("[data-go]")];

const newGameBtn = document.getElementById("newGameBtn");
const continueBtn = document.getElementById("continueBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const restartBtn = document.getElementById("restartBtn");
const menuBtn = document.getElementById("menuBtn");
const againBtn = document.getElementById("againBtn");
const gameOverMenuBtn = document.getElementById("gameOverMenuBtn");

const healthHud = document.getElementById("healthHud");
const ammoHud = document.getElementById("ammoHud");
const cashHud = document.getElementById("cashHud");
const wantedHud = document.getElementById("wantedHud");
const missionHud = document.getElementById("missionHud");
const areaTitle = document.getElementById("areaTitle");
const bestScoreMenu = document.getElementById("bestScoreMenu");
const cashMenu = document.getElementById("cashMenu");

const interactionPrompt = document.getElementById("interactionPrompt");
const toastEl = document.getElementById("toast");
const dialogueBox = document.getElementById("dialogueBox");
const dialogueSpeaker = document.getElementById("dialogueSpeaker");
const dialogueText = document.getElementById("dialogueText");
const pauseOverlay = document.getElementById("pauseOverlay");
const gameOverOverlay = document.getElementById("gameOverOverlay");
const gameOverText = document.getElementById("gameOverText");

const SAVE_KEY = "cityMayhemBigWorldV1";

let profile = JSON.parse(localStorage.getItem(SAVE_KEY) || "null") || {
  cash: 0,
  bestScore: 0,
  hasSave: false
};

function saveProfile() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(profile));
  refreshMenu();
}

function refreshMenu() {
  cashMenu.textContent = profile.cash || 0;
  bestScoreMenu.textContent = profile.bestScore || 0;
  continueBtn.disabled = !profile.hasSave;
  continueBtn.style.opacity = profile.hasSave ? "1" : ".45";
}

function showScreen(id) {
  screens.forEach(s => s.classList.toggle("active", s.id === id));
}

goButtons.forEach(btn => btn.addEventListener("click", () => showScreen(btn.dataset.go)));
refreshMenu();

const keys = {};
const mouse = { x: canvas.width / 2, y: canvas.height / 2, down: false };

const WEAPONS = {
  pistol:  { name:"Pistol", mag:12, reserve:90, damage:2, rate:.18, speed:820, pellets:1, spread:.02, reload:1.0 },
  smg:     { name:"SMG", mag:30, reserve:180, damage:1, rate:.07, speed:740, pellets:1, spread:.08, reload:1.2 },
  shotgun: { name:"Shotgun", mag:6, reserve:54, damage:1, rate:.62, speed:650, pellets:6, spread:.24, reload:1.4 }
};

const AREA_DEFS = {
  city: {
    title: "Greater Downtown",
    type: "outside",
    width: 3200,
    height: 2400,
    floor: "#3b434b",
    doors: [
      { x:420, y:420, w:80, h:34, label:"Apartment Lobby", to:"apartmentLobby", spawn:{x:450,y:610} },
      { x:2550, y:520, w:90, h:34, label:"Corner Store", to:"store", spawn:{x:520,y:600} },
      { x:2480, y:1840, w:100, h:34, label:"Warehouse", to:"warehouse", spawn:{x:600,y:660} },
      { x:620, y:1830, w:100, h:34, label:"Police Station", to:"stationLobby", spawn:{x:550,y:650} }
    ],
    npcs: [
      { x:720,y:680,name:"Maya",lines:["This city is huge now.","Try the apartment building near the northwest block.","Press E near a glowing door to go inside."] },
      { x:2140,y:780,name:"Derek",lines:["The warehouse district gets dangerous.","Cars keep moving even when you're in a fight.","Look for supply crates inside buildings."] }
    ]
  },

  apartmentLobby: {
    title: "Apartment - Lobby",
    type: "inside",
    width: 1100,
    height: 760,
    floor: "#6a655e",
    walls: [
      {x:0,y:0,w:1100,h:40},{x:0,y:720,w:1100,h:40},{x:0,y:0,w:40,h:760},{x:1060,y:0,w:40,h:760},
      {x:350,y:40,w:30,h:280},{x:350,y:440,w:30,h:280}
    ],
    doors: [
      {x:520,y:705,w:100,h:30,label:"Exit to City",to:"city",spawn:{x:460,y:470}},
      {x:344,y:330,w:42,h:90,label:"Hallway",to:"apartmentHall",spawn:{x:120,y:370}}
    ],
    npcs: [
      {x:700,y:250,name:"Receptionist",lines:["Welcome to Northside Apartments.","The hall connects to several rooms.","Some rooms contain supplies."]}
    ]
  },

  apartmentHall: {
    title: "Apartment - Hallway",
    type: "inside",
    width: 1400,
    height: 760,
    floor: "#595b60",
    walls: [
      {x:0,y:0,w:1400,h:40},{x:0,y:720,w:1400,h:40},{x:0,y:0,w:40,h:760},{x:1360,y:0,w:40,h:760}
    ],
    doors: [
      {x:20,y:330,w:35,h:100,label:"Lobby",to:"apartmentLobby",spawn:{x:410,y:375}},
      {x:500,y:30,w:100,h:35,label:"Apartment 2A",to:"apartment2A",spawn:{x:540,y:650}},
      {x:980,y:695,w:100,h:35,label:"Apartment 2B",to:"apartment2B",spawn:{x:540,y:100}}
    ],
    npcs: [
      {x:800,y:360,name:"Neighbor",lines:["You can move between separate rooms now.","The blue markers are doors.","The glowing boxes are pickups."]}
    ]
  },

  apartment2A: {
    title: "Apartment 2A",
    type: "inside",
    width: 1000,
    height: 720,
    floor: "#756f65",
    walls: [
      {x:0,y:0,w:1000,h:40},{x:0,y:680,w:1000,h:40},{x:0,y:0,w:40,h:720},{x:960,y:0,w:40,h:720},
      {x:460,y:40,w:28,h:320}
    ],
    doors: [
      {x:500,y:675,w:100,h:35,label:"Hallway",to:"apartmentHall",spawn:{x:550,y:100}}
    ],
    pickups: [
      {kind:"health",x:790,y:190},
      {kind:"cash",x:240,y:500}
    ],
    npcs:[]
  },

  apartment2B: {
    title: "Apartment 2B",
    type: "inside",
    width: 1000,
    height: 720,
    floor: "#6f665f",
    walls: [
      {x:0,y:0,w:1000,h:40},{x:0,y:680,w:1000,h:40},{x:0,y:0,w:40,h:720},{x:960,y:0,w:40,h:720},
      {x:300,y:320,w:380,h:28}
    ],
    doors: [
      {x:500,y:10,w:100,h:35,label:"Hallway",to:"apartmentHall",spawn:{x:1030,y:620}}
    ],
    pickups: [
      {kind:"ammo",x:180,y:180}
    ],
    npcs:[]
  },

  store: {
    title: "Corner Store",
    type: "inside",
    width: 1150,
    height: 760,
    floor: "#747267",
    walls: [
      {x:0,y:0,w:1150,h:40},{x:0,y:720,w:1150,h:40},{x:0,y:0,w:40,h:760},{x:1110,y:0,w:40,h:760},
      {x:210,y:220,w:640,h:30},{x:210,y:430,w:640,h:30}
    ],
    doors: [
      {x:500,y:710,w:120,h:35,label:"Exit to City",to:"city",spawn:{x:2600,y:580}}
    ],
    pickups: [
      {kind:"ammo",x:920,y:190},
      {kind:"health",x:920,y:520}
    ],
    npcs: [
      {x:950,y:350,name:"Shopkeeper",lines:["Supplies respawn when you start a new game.","The city has several buildings to explore.","Be careful around the warehouse."]}
    ]
  },

  warehouse: {
    title: "Industrial Warehouse",
    type: "inside",
    width: 1700,
    height: 1100,
    floor: "#555b61",
    walls: [
      {x:0,y:0,w:1700,h:40},{x:0,y:1060,w:1700,h:40},{x:0,y:0,w:40,h:1100},{x:1660,y:0,w:40,h:1100},
      {x:420,y:260,w:30,h:520},{x:880,y:40,w:30,h:450},{x:1180,y:580,w:30,h:480}
    ],
    doors: [
      {x:760,y:1045,w:140,h:35,label:"Exit to City",to:"city",spawn:{x:2530,y:1900}},
      {x:860,y:490,w:70,h:35,label:"Back Room",to:"warehouseBack",spawn:{x:120,y:350}}
    ],
    pickups: [
      {kind:"ammo",x:1400,y:180},
      {kind:"cash",x:1450,y:880}
    ],
    enemies: 5,
    npcs:[]
  },

  warehouseBack: {
    title: "Warehouse - Back Room",
    type: "inside",
    width: 900,
    height: 700,
    floor: "#4d5359",
    walls: [
      {x:0,y:0,w:900,h:40},{x:0,y:660,w:900,h:40},{x:0,y:0,w:40,h:700},{x:860,y:0,w:40,h:700},
      {x:430,y:180,w:30,h:300}
    ],
    doors: [
      {x:20,y:310,w:35,h:100,label:"Warehouse Floor",to:"warehouse",spawn:{x:950,y:520}}
    ],
    pickups: [
      {kind:"health",x:720,y:160},
      {kind:"ammo",x:720,y:520},
      {kind:"cash",x:210,y:520}
    ],
    enemies: 3,
    npcs:[]
  },

  stationLobby: {
    title: "Police Station - Lobby",
    type: "inside",
    width: 1200,
    height: 800,
    floor: "#676d72",
    walls: [
      {x:0,y:0,w:1200,h:40},{x:0,y:760,w:1200,h:40},{x:0,y:0,w:40,h:800},{x:1160,y:0,w:40,h:800},
      {x:700,y:40,w:30,h:380}
    ],
    doors: [
      {x:520,y:750,w:130,h:35,label:"Exit to City",to:"city",spawn:{x:670,y:1890}},
      {x:700,y:420,w:35,h:100,label:"Briefing Room",to:"stationBriefing",spawn:{x:120,y:360}}
    ],
    npcs: [
      {x:400,y:260,name:"Desk Officer",lines:["The warehouse has armed guards.","You can use the station briefing room as a safe interior.","Outside police will appear when your wanted level rises."]}
    ]
  },

  stationBriefing: {
    title: "Police Station - Briefing Room",
    type: "inside",
    width: 950,
    height: 720,
    floor: "#60686f",
    walls: [
      {x:0,y:0,w:950,h:40},{x:0,y:680,w:950,h:40},{x:0,y:0,w:40,h:720},{x:910,y:0,w:40,h:720}
    ],
    doors: [
      {x:20,y:310,w:35,h:100,label:"Station Lobby",to:"stationLobby",spawn:{x:760,y:470}}
    ],
    pickups:[{kind:"health",x:760,y:520}],
    npcs:[]
  }
};

let game = null;
let currentArea = null;
let lastTime = performance.now();
let rafId = null;
let toastTimer = null;

function rnd(a,b){ return Math.random()*(b-a)+a; }
function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
function dist(a,b){ return Math.hypot(a.x-b.x,a.y-b.y); }

function createPlayer() {
  return {
    x: 1600, y: 1200,
    r: 17,
    angle: 0,
    speed: 255,
    sprint: 360,
    health: 100,
    maxHealth: 100,
    weapon: "pistol",
    ammo: 12,
    reserve: 90,
    reloading: false,
    reloadTimer: 0,
    shotTimer: 0,
    step: 0,
    hitFlash: 0
  };
}

function cloneAreaState(name) {
  const d = AREA_DEFS[name];
  return {
    ...d,
    name,
    doors: (d.doors || []).map(x => ({...x})),
    npcs: (d.npcs || []).map(n => ({...n, lines:[...n.lines], lineIndex:0, alive:true})),
    pickups: (d.pickups || []).map(p => ({...p, r:14, taken:false})),
    walls: (d.walls || []).map(w => ({...w})),
    enemiesList: []
  };
}

function buildWorldState() {
  const areas = {};
  for (const name of Object.keys(AREA_DEFS)) {
    areas[name] = cloneAreaState(name);
    const count = AREA_DEFS[name].enemies || 0;
    for (let i=0;i<count;i++) areas[name].enemiesList.push(makeEnemyForArea(areas[name]));
  }
  return areas;
}

function makeEnemyForArea(area, type="guard") {
  let x,y,tries=0;
  do {
    x=rnd(80,area.width-80);
    y=rnd(80,area.height-80);
    tries++;
  } while (pointBlocked(area,x,y,25) && tries<80);
  return {
    x,y,r:17,type,alive:true,hp:type==="police"?5:3,maxHp:type==="police"?5:3,
    angle:0,speed:type==="police"?120:90,shootTimer:rnd(.4,1.2),step:0
  };
}

function makeCivilianForCity() {
  const area = AREA_DEFS.city;
  let x,y,tries=0;
  do {
    x=rnd(80,area.width-80);
    y=rnd(80,area.height-80);
    tries++;
  } while (nearDoor("city",x,y,120) && tries<50);
  return {
    x,y,r:15,alive:true,dir:rnd(0,Math.PI*2),timer:rnd(.7,2.4),
    speed:rnd(35,55),step:0,panic:0,
    shirt:["#d4ae56","#76cfa0","#c5a0f0","#df9177","#62bdcf"][Math.floor(rnd(0,5))],
    skin:["#f0d5b2","#d2a17a","#a16f52","#e1bc94"][Math.floor(rnd(0,4))]
  };
}

function makeCar(horizontal=true,dir=1) {
  if (horizontal) {
    return {
      horizontal:true,dir,
      x:dir>0?-100:3300,
      y:dir>0?1140:1280,
      w:64,h:32,speed:rnd(120,180),
      color:["#e46161","#639ce8","#61c984","#d5ad4e","#a978db"][Math.floor(rnd(0,5))]
    };
  }
  return {
    horizontal:false,dir,
    x:dir>0?1500:1700,
    y:dir>0?-100:2500,
    w:32,h:64,speed:rnd(120,180),
    color:["#e46161","#639ce8","#61c984","#d5ad4e","#a978db"][Math.floor(rnd(0,5))]
  };
}

function nearDoor(areaName,x,y,r=100) {
  const area = AREA_DEFS[areaName];
  return (area.doors||[]).some(d => Math.hypot((d.x+d.w/2)-x,(d.y+d.h/2)-y)<r);
}

function startNewGame() {
  game = {
    running:true,
    paused:false,
    over:false,
    score:0,
    cash:profile.cash || 0,
    wanted:0,
    wantedStars:0,
    player:createPlayer(),
    areaName:"city",
    areas:buildWorldState(),
    bullets:[],
    particles:[],
    cityPeople:Array.from({length:42},makeCivilianForCity),
    cars:[makeCar(true,1),makeCar(true,-1),makeCar(false,1),makeCar(false,-1),makeCar(true,1),makeCar(false,-1)],
    camera:{x:0,y:0},
    missionStage:0,
    dialogue:null,
    nearbyInteractable:null,
    policeTimer:0
  };
  currentArea = game.areas.city;
  game.player.x=1600;
  game.player.y=1400;
  profile.hasSave=true;
  saveProfile();
  showScreen("gameScreen");
  pauseOverlay.classList.add("hidden");
  gameOverOverlay.classList.add("hidden");
  setArea("city",game.player.x,game.player.y,false);
  toast("Explore the city and enter buildings");
  lastTime=performance.now();
  if(!rafId) rafId=requestAnimationFrame(loop);
}

function continueGame() {
  // Lightweight continue: preserves profile/cash and starts in city.
  startNewGame();
  toast("Profile loaded");
}

function setArea(name,x,y,announce=true) {
  game.areaName=name;
  currentArea=game.areas[name];
  game.player.x=x;
  game.player.y=y;
  game.bullets=[];
  game.dialogue=null;
  dialogueBox.classList.add("hidden");
  areaTitle.textContent=currentArea.title;
  if(announce) toast(currentArea.title);
  updateCamera();
}

function toast(text) {
  toastEl.textContent=text;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toastEl.classList.remove("show"),1200);
}

function pointBlocked(area,x,y,r=16) {
  for(const w of area.walls||[]) {
    if(circleRectOverlap(x,y,r,w.x,w.y,w.w,w.h)) return true;
  }
  return false;
}

function circleRectOverlap(cx,cy,cr,rx,ry,rw,rh) {
  const nx=clamp(cx,rx,rx+rw);
  const ny=clamp(cy,ry,ry+rh);
  const dx=cx-nx,dy=cy-ny;
  return dx*dx+dy*dy<cr*cr;
}

function resolveWallCollisions(p, oldX, oldY) {
  if(currentArea.type==="outside") return;

  if(pointBlocked(currentArea,p.x,p.y,p.r)) {
    p.x=oldX;
    if(pointBlocked(currentArea,p.x,p.y,p.r)) {
      p.x=oldX;
      p.y=oldY;
    }
  }
}

function update(dt) {
  if(!game || !game.running || game.paused || game.over) return;

  const p=game.player;
  const weapon=WEAPONS[p.weapon];

  p.shotTimer=Math.max(0,p.shotTimer-dt);
  p.hitFlash=Math.max(0,p.hitFlash-dt);

  // World mouse angle after camera transform
  const worldMouseX = mouse.x + game.camera.x;
  const worldMouseY = mouse.y + game.camera.y;
  p.angle=Math.atan2(worldMouseY-p.y,worldMouseX-p.x);

  if(!game.dialogue) {
    let dx=0,dy=0;
    if(keys["w"]||keys["arrowup"])dy--;
    if(keys["s"]||keys["arrowdown"])dy++;
    if(keys["a"]||keys["arrowleft"])dx--;
    if(keys["d"]||keys["arrowright"])dx++;

    const oldX=p.x,oldY=p.y;
    if(dx||dy) {
      const len=Math.hypot(dx,dy);
      dx/=len;dy/=len;
      const spd=keys["shift"]?p.sprint:p.speed;
      p.x+=dx*spd*dt;
      p.y+=dy*spd*dt;
      p.step+=dt*10;
    }

    p.x=clamp(p.x,p.r,currentArea.width-p.r);
    p.y=clamp(p.y,p.r,currentArea.height-p.r);
    resolveWallCollisions(p,oldX,oldY);

    if(mouse.down) firePlayer();
  }

  if(p.reloading) {
    p.reloadTimer-=dt;
    if(p.reloadTimer<=0) finishReload();
  }

  updateAreaNPCs(dt);
  updateEnemies(dt);
  updateBullets(dt);
  updatePickups();
  if(game.areaName==="city") {
    updateCars(dt);
    updateCityPolice(dt);
  }
  updateParticles(dt);
  findNearbyInteractable();
  updateCamera();
  updateHUD();
  updateMission();
}

function updateCamera() {
  const maxX=Math.max(0,currentArea.width-canvas.width);
  const maxY=Math.max(0,currentArea.height-canvas.height);
  game.camera.x=clamp(game.player.x-canvas.width/2,0,maxX);
  game.camera.y=clamp(game.player.y-canvas.height/2,0,maxY);
}

function startReload() {
  if(!game || !game.running) return;
  const p=game.player,w=WEAPONS[p.weapon];
  if(p.reloading || p.ammo>=w.mag || p.reserve<=0) return;
  p.reloading=true;
  p.reloadTimer=w.reload;
}

function finishReload() {
  const p=game.player,w=WEAPONS[p.weapon];
  const need=w.mag-p.ammo;
  const amt=Math.min(need,p.reserve);
  p.ammo+=amt;
  p.reserve-=amt;
  p.reloading=false;
}

function switchWeapon(name) {
  if(!WEAPONS[name] || !game) return;
  const p=game.player;
  p.weapon=name;
  p.ammo=Math.min(p.ammo,WEAPONS[name].mag);
  if(p.ammo===0) p.ammo=Math.min(WEAPONS[name].mag,p.reserve);
  toast(WEAPONS[name].name);
}

function firePlayer() {
  const p=game.player,w=WEAPONS[p.weapon];
  if(game.dialogue || p.reloading || p.shotTimer>0) return;
  if(p.ammo<=0){startReload();return;}

  p.ammo--;
  p.shotTimer=w.rate;

  for(let i=0;i<w.pellets;i++){
    const a=p.angle+rnd(-w.spread,w.spread);
    game.bullets.push({
      owner:"player",
      x:p.x+Math.cos(a)*26,
      y:p.y+Math.sin(a)*26,
      vx:Math.cos(a)*w.speed,
      vy:Math.sin(a)*w.speed,
      r:3.5,life:1.4,damage:w.damage
    });
  }

  spawnParticles(p.x+Math.cos(p.angle)*28,p.y+Math.sin(p.angle)*28,"#ffd061",5);
}

function enemyFire(e) {
  const p=game.player;
  const a=Math.atan2(p.y-e.y,p.x-e.x)+rnd(-.08,.08);
  game.bullets.push({
    owner:"enemy",
    x:e.x+Math.cos(a)*24,
    y:e.y+Math.sin(a)*24,
    vx:Math.cos(a)*480,
    vy:Math.sin(a)*480,
    r:4,life:2,damage:e.type==="police"?11:9
  });
}

function updateAreaNPCs(dt) {
  if(game.areaName!=="city") return;
  for(const c of game.cityPeople) {
    if(!c.alive) continue;
    c.timer-=dt;
    c.panic=Math.max(0,c.panic-dt);

    const dp=dist(c,game.player);
    if(dp<190 || game.wantedStars>0 && dp<260) {
      c.dir=Math.atan2(c.y-game.player.y,c.x-game.player.x);
      c.speed=110;
      c.panic=1;
    } else if(c.timer<=0) {
      c.dir+=rnd(-1.3,1.3);
      c.timer=rnd(.7,2.6);
      c.speed=rnd(36,58);
    }

    c.x+=Math.cos(c.dir)*c.speed*dt;
    c.y+=Math.sin(c.dir)*c.speed*dt;
    c.step+=dt*8;
    c.x=clamp(c.x,c.r,currentArea.width-c.r);
    c.y=clamp(c.y,c.r,currentArea.height-c.r);
  }
}

function updateEnemies(dt) {
  for(const e of currentArea.enemiesList) {
    if(!e.alive) continue;
    const p=game.player;
    const d=dist(e,p);
    e.angle=Math.atan2(p.y-e.y,p.x-e.x);

    const oldX=e.x,oldY=e.y;
    if(d>230) {
      e.x+=Math.cos(e.angle)*e.speed*dt;
      e.y+=Math.sin(e.angle)*e.speed*dt;
      e.step+=dt*8;
    } else if(d<145) {
      e.x-=Math.cos(e.angle)*e.speed*.4*dt;
      e.y-=Math.sin(e.angle)*e.speed*.4*dt;
      e.step+=dt*6;
    }
    e.x=clamp(e.x,e.r,currentArea.width-e.r);
    e.y=clamp(e.y,e.r,currentArea.height-e.r);
    if(currentArea.type==="inside" && pointBlocked(currentArea,e.x,e.y,e.r)){
      e.x=oldX;e.y=oldY;
    }

    e.shootTimer-=dt;
    if(d<520 && e.shootTimer<=0) {
      enemyFire(e);
      e.shootTimer=rnd(.75,1.2);
    }
  }
}

function updateBullets(dt) {
  for(let i=game.bullets.length-1;i>=0;i--){
    const b=game.bullets[i];
    b.x+=b.vx*dt;
    b.y+=b.vy*dt;
    b.life-=dt;

    if(b.life<=0 || b.x<0 || b.y<0 || b.x>currentArea.width || b.y>currentArea.height) {
      game.bullets.splice(i,1);
      continue;
    }

    let remove=false;

    if(currentArea.type==="inside") {
      for(const w of currentArea.walls||[]) {
        if(b.x>w.x && b.x<w.x+w.w && b.y>w.y && b.y<w.y+w.h) {
          spawnParticles(b.x,b.y,"#d6c7aa",4);
          remove=true;break;
        }
      }
    }
    if(remove){game.bullets.splice(i,1);continue;}

    if(b.owner==="player") {
      for(const e of currentArea.enemiesList) {
        if(e.alive && dist(b,e)<b.r+e.r) {
          e.hp-=b.damage;
          spawnParticles(e.x,e.y,"#ffc15d",7);
          if(e.hp<=0) {
            e.alive=false;
            game.score+=e.type==="police"?40:25;
            if(Math.random()<.25) currentArea.pickups.push({kind:Math.random()<.5?"health":"ammo",x:e.x,y:e.y,r:14,taken:false});
          }
          remove=true;break;
        }
      }
      if(remove){game.bullets.splice(i,1);continue;}

      if(game.areaName==="city") {
        for(const c of game.cityPeople) {
          if(c.alive && dist(b,c)<b.r+c.r) {
            c.alive=false;
            game.wanted=clamp(game.wanted+18,0,100);
            game.score=Math.max(0,game.score-10);
            spawnParticles(c.x,c.y,"#ffc15d",7);
            remove=true;break;
          }
        }
      }
    } else {
      if(dist(b,game.player)<b.r+game.player.r) {
        damagePlayer(b.damage);
        remove=true;
      }
    }

    if(remove) game.bullets.splice(i,1);
  }
}

function damagePlayer(amount) {
  game.player.health-=amount;
  game.player.hitFlash=.14;
  spawnParticles(game.player.x,game.player.y,"#ff8a8a",5);
  if(game.player.health<=0) {
    game.player.health=0;
    endGame();
  }
}

function updatePickups() {
  for(const p of currentArea.pickups||[]) {
    if(p.taken) continue;
    if(dist(p,game.player)<p.r+game.player.r+5) {
      p.taken=true;
      if(p.kind==="health") {
        game.player.health=Math.min(game.player.maxHealth,game.player.health+30);
        toast("+30 health");
      } else if(p.kind==="ammo") {
        game.player.reserve+=45;
        toast("+45 ammo");
      } else if(p.kind==="cash") {
        game.cash+=100;
        toast("+$100");
      }
    }
  }
}

function updateCars(dt) {
  for(const car of game.cars) {
    if(car.horizontal) {
      car.x+=car.speed*car.dir*dt;
      if(car.dir>0 && car.x>3300) Object.assign(car,makeCar(true,1));
      if(car.dir<0 && car.x<-100) Object.assign(car,makeCar(true,-1));
    } else {
      car.y+=car.speed*car.dir*dt;
      if(car.dir>0 && car.y>2500) Object.assign(car,makeCar(false,1));
      if(car.dir<0 && car.y<-100) Object.assign(car,makeCar(false,-1));
    }

    if(rectCircle(car,game.player)) damagePlayer(10*dt);

    for(const c of game.cityPeople) {
      if(c.alive && rectCircle(car,c)) c.alive=false;
    }
  }
}

function rectCircle(car,obj) {
  const rx=car.x-car.w/2,ry=car.y-car.h/2;
  const nx=clamp(obj.x,rx,rx+car.w);
  const ny=clamp(obj.y,ry,ry+car.h);
  const dx=obj.x-nx,dy=obj.y-ny;
  return dx*dx+dy*dy<obj.r*obj.r;
}

function updateCityPolice(dt) {
  game.wantedStars=Math.min(5,Math.floor(game.wanted/20));
  game.policeTimer-=dt;
  if(game.wantedStars>0 && game.policeTimer<=0) {
    const cityArea=game.areas.city;
    for(let i=0;i<game.wantedStars;i++) {
      const e=makeEnemyForArea(cityArea,"police");
      // spawn around the player's broader neighborhood
      e.x=clamp(game.player.x+rnd(-600,600),60,cityArea.width-60);
      e.y=clamp(game.player.y+rnd(-600,600),60,cityArea.height-60);
      cityArea.enemiesList.push(e);
    }
    game.policeTimer=Math.max(3,8-game.wantedStars);
  }
}

function updateParticles(dt) {
  for(let i=game.particles.length-1;i>=0;i--){
    const p=game.particles[i];
    p.x+=p.vx*dt;
    p.y+=p.vy*dt;
    p.vx*=.92;p.vy*=.92;
    p.life-=dt;
    if(p.life<=0) game.particles.splice(i,1);
  }
}

function spawnParticles(x,y,color,count=6) {
  for(let i=0;i<count;i++) {
    const a=rnd(0,Math.PI*2),s=rnd(25,100);
    game.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(.16,.32),size:rnd(2,4),color});
  }
}

function findNearbyInteractable() {
  if(game.dialogue) {
    game.nearbyInteractable={type:"dialogue"};
    interactionPrompt.classList.add("hidden");
    return;
  }

  const p=game.player;
  let best=null;
  let bestD=Infinity;

  for(const d of currentArea.doors||[]) {
    const obj={x:d.x+d.w/2,y:d.y+d.h/2};
    const dd=dist(p,obj);
    if(dd<85 && dd<bestD) {
      best={type:"door",data:d,label:`Enter: ${d.label}`};
      bestD=dd;
    }
  }

  const npcPool=currentArea.npcs||[];
  for(const n of npcPool) {
    if(n.alive===false) continue;
    const dd=dist(p,n);
    if(dd<75 && dd<bestD) {
      best={type:"npc",data:n,label:`Talk to ${n.name}`};
      bestD=dd;
    }
  }

  game.nearbyInteractable=best;
  if(best) {
    interactionPrompt.textContent=`E — ${best.label}`;
    interactionPrompt.classList.remove("hidden");
  } else {
    interactionPrompt.classList.add("hidden");
  }
}

function interact() {
  if(!game || !game.running || game.paused) return;

  if(game.dialogue) {
    advanceDialogue();
    return;
  }

  const item=game.nearbyInteractable;
  if(!item) return;

  if(item.type==="door") {
    const d=item.data;
    setArea(d.to,d.spawn.x,d.spawn.y,true);
  } else if(item.type==="npc") {
    beginDialogue(item.data);
  }
}

function beginDialogue(npc) {
  game.dialogue={npc,index:0};
  dialogueSpeaker.textContent=npc.name;
  dialogueText.textContent=npc.lines[0];
  dialogueBox.classList.remove("hidden");
  interactionPrompt.classList.add("hidden");
}

function advanceDialogue() {
  const d=game.dialogue;
  d.index++;
  if(d.index>=d.npc.lines.length) {
    dialogueBox.classList.add("hidden");
    game.dialogue=null;
    return;
  }
  dialogueText.textContent=d.npc.lines[d.index];
}

function updateMission() {
  if(game.missionStage===0 && game.areaName==="apartmentLobby") {
    game.missionStage=1;
    toast("Mission updated");
  } else if(game.missionStage===1 && game.areaName==="warehouse") {
    game.missionStage=2;
    toast("Clear the warehouse");
  } else if(game.missionStage===2) {
    const alive=game.areas.warehouse.enemiesList.some(e=>e.alive) || game.areas.warehouseBack.enemiesList.some(e=>e.alive);
    if(!alive) {
      game.missionStage=3;
      game.cash+=500;
      toast("Warehouse cleared — +$500");
    }
  }
}

function updateHUD() {
  const p=game.player;
  healthHud.textContent=Math.ceil(p.health);
  ammoHud.textContent=p.reloading?`Reloading… ${p.reserve}`:`${p.ammo} / ${p.reserve}`;
  cashHud.textContent=game.cash;
  wantedHud.textContent="★".repeat(game.wantedStars)+"☆".repeat(5-game.wantedStars);

  const missions=[
    "Explore the apartment building",
    "Go to the warehouse",
    "Clear the warehouse",
    "Free roam"
  ];
  missionHud.textContent=missions[game.missionStage] || "Free roam";
}

function endGame() {
  game.over=true;
  game.running=false;
  profile.cash=game.cash;
  profile.bestScore=Math.max(profile.bestScore,game.score);
  profile.hasSave=true;
  saveProfile();
  gameOverText.textContent=`Score ${game.score} • Cash $${game.cash}`;
  gameOverOverlay.classList.remove("hidden");
}

function draw() {
  if(!game) return;

  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();
  ctx.translate(-game.camera.x,-game.camera.y);

  if(currentArea.type==="outside") drawCity();
  else drawInterior(currentArea);

  drawDoors(currentArea);
  drawPickups(currentArea);
  if(game.areaName==="city") {
    drawCars();
    drawCityPeople();
  }
  drawStaticNPCs(currentArea);
  drawEnemies();
  drawBullets();
  drawParticles();
  drawPlayer();

  ctx.restore();

  drawCrosshair();
  drawMiniMap();

  if(game.player.hitFlash>0) {
    ctx.fillStyle=`rgba(255,70,80,${game.player.hitFlash*1.5})`;
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }
}

function drawCity() {
  const a=currentArea;
  ctx.fillStyle="#59615f";
  ctx.fillRect(0,0,a.width,a.height);

  // Huge road grid
  ctx.fillStyle="#252b31";
  ctx.fillRect(0,1100,a.width,300);
  ctx.fillRect(1450,0,300,a.height);
  ctx.fillRect(0,480,a.width,170);
  ctx.fillRect(0,1780,a.width,170);
  ctx.fillRect(520,0,160,a.height);
  ctx.fillRect(2450,0,170,a.height);

  // road lines
  ctx.strokeStyle="#c9b65c";
  ctx.lineWidth=4;
  ctx.setLineDash([28,22]);
  [565,1185,1330,1865].forEach(y=>{
    ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(a.width,y);ctx.stroke();
  });
  [600,1535,1665,2535].forEach(x=>{
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,a.height);ctx.stroke();
  });
  ctx.setLineDash([]);

  // city blocks / buildings
  const blocks=[
    [120,120,520,300],[760,110,560,310],[1820,100,520,320],[2700,100,360,320],
    [120,720,480,280],[760,720,520,280],[1830,720,500,300],[2680,720,380,300],
    [120,1480,480,230],[760,1480,520,230],[1820,1480,520,230],[2680,1480,380,230],
    [100,2020,500,260],[760,2020,520,260],[1820,2020,520,260],[2680,2020,380,260]
  ];
  for(const b of blocks) drawBuilding(...b);

  // parks
  drawPark(900,1510,270,170);
  drawPark(1960,2050,260,170);
}

function drawBuilding(x,y,w,h) {
  ctx.fillStyle="#515963";
  ctx.fillRect(x,y,w,h);
  ctx.fillStyle="#343b44";
  ctx.fillRect(x+10,y+10,w-20,h-20);

  ctx.fillStyle="#617f99";
  for(let yy=y+34;yy<y+h-28;yy+=48){
    for(let xx=x+28;xx<x+w-28;xx+=62){
      ctx.fillRect(xx,yy,26,18);
    }
  }
}

function drawPark(x,y,w,h){
  ctx.fillStyle="#466648";
  ctx.fillRect(x,y,w,h);
  for(let i=0;i<10;i++){
    const tx=x+30+(i%5)*50;
    const ty=y+35+Math.floor(i/5)*70;
    ctx.fillStyle="#2f4e35";
    ctx.beginPath();ctx.arc(tx,ty,13,0,Math.PI*2);ctx.fill();
  }
}

function drawInterior(area) {
  ctx.fillStyle=area.floor || "#666";
  ctx.fillRect(0,0,area.width,area.height);

  // floor grid
  ctx.strokeStyle="rgba(255,255,255,.04)";
  ctx.lineWidth=1;
  for(let x=0;x<area.width;x+=60){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,area.height);ctx.stroke()}
  for(let y=0;y<area.height;y+=60){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(area.width,y);ctx.stroke()}

  for(const w of area.walls||[]){
    ctx.fillStyle="#252b34";
    ctx.fillRect(w.x,w.y,w.w,w.h);
    ctx.strokeStyle="#414b59";
    ctx.strokeRect(w.x,w.y,w.w,w.h);
  }

  // simple furniture based on room
  if(area.name==="apartment2A"||area.name==="apartment2B"){
    drawFurniture();
  }
  if(area.name==="store") drawStoreShelves();
  if(area.name==="stationBriefing") drawBriefingRoom();
}

function drawFurniture(){
  ctx.fillStyle="#795f4a";ctx.fillRect(100,100,180,80);
  ctx.fillStyle="#4e5d70";ctx.fillRect(650,420,220,100);
  ctx.fillStyle="#876f56";ctx.fillRect(700,120,120,80);
}
function drawStoreShelves(){
  ctx.fillStyle="#7f6446";
  for(const y of [220,430]){
    for(let x=240;x<820;x+=90)ctx.fillRect(x,y-10,60,50);
  }
}
function drawBriefingRoom(){
  ctx.fillStyle="#6d5847";ctx.fillRect(250,220,450,130);
  ctx.fillStyle="#323943";
  for(let i=0;i<6;i++)ctx.fillRect(280+i*70,380,45,45);
}

function drawDoors(area) {
  for(const d of area.doors||[]) {
    ctx.fillStyle="rgba(70,145,255,.28)";
    ctx.fillRect(d.x,d.y,d.w,d.h);
    ctx.strokeStyle="#72a8ff";
    ctx.lineWidth=3;
    ctx.strokeRect(d.x,d.y,d.w,d.h);
  }
}

function drawPickups(area) {
  for(const p of area.pickups||[]) {
    if(p.taken) continue;
    ctx.save();ctx.translate(p.x,p.y);
    ctx.fillStyle=p.kind==="health"?"#58dc91":p.kind==="ammo"?"#5ea8ff":"#ffd05d";
    ctx.fillRect(-12,-12,24,24);
    ctx.fillStyle="#eef6ff";
    if(p.kind==="health"){ctx.fillRect(-3,-8,6,16);ctx.fillRect(-8,-3,16,6)}
    else if(p.kind==="ammo"){ctx.fillRect(-7,-5,14,10);ctx.fillRect(-4,-9,8,4)}
    else {ctx.font="bold 15px Arial";ctx.fillText("$",-5,6)}
    ctx.restore();
  }
}

function drawCityPeople() {
  for(const c of game.cityPeople) {
    if(!c.alive) continue;
    drawHumanoid(c.x,c.y,c.dir,c.step,c.skin,c.shirt,"#303740",false,c.panic>0);
  }
}

function drawStaticNPCs(area) {
  for(const n of area.npcs||[]) {
    if(n.alive===false) continue;
    drawHumanoid(n.x,n.y,0,0,"#e0bd96","#63b98a","#313942",false,false);
    ctx.fillStyle="#e9f0fb";
    ctx.font="12px Arial";
    ctx.fillText(n.name,n.x-22,n.y-32);
  }
}

function drawEnemies() {
  for(const e of currentArea.enemiesList) {
    if(!e.alive) continue;
    const shirt=e.type==="police"?"#5b75ef":"#e85b67";
    drawHumanoid(e.x,e.y,e.angle,e.step,"#d4ad86",shirt,"#1e242c",true,false);

    ctx.fillStyle="rgba(0,0,0,.45)";
    ctx.fillRect(e.x-20,e.y-34,40,5);
    ctx.fillStyle=e.type==="police"?"#7f92ff":"#ff7780";
    ctx.fillRect(e.x-20,e.y-34,40*(e.hp/e.maxHp),5);
  }
}

function drawPlayer() {
  const p=game.player;
  drawHumanoid(p.x,p.y,p.angle,p.step,"#dfbb92","#4b8dff","#26334c",true,false);
}

function drawHumanoid(x,y,angle,step,skin,shirt,pants,armed,panic) {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);

  const arm=Math.sin(step)*4;
  const leg=Math.sin(step)*5;

  ctx.fillStyle="rgba(0,0,0,.22)";
  ctx.beginPath();ctx.ellipse(0,18,16,7,0,0,Math.PI*2);ctx.fill();

  ctx.strokeStyle=pants;ctx.lineWidth=5;ctx.lineCap="round";
  ctx.beginPath();
  ctx.moveTo(-4,12);ctx.lineTo(-7+leg,27);
  ctx.moveTo(4,12);ctx.lineTo(7-leg,27);
  ctx.stroke();

  ctx.fillStyle=shirt;
  roundRect(-10,-2,20,19,6,true);

  ctx.strokeStyle=shirt;ctx.lineWidth=5;
  ctx.beginPath();
  ctx.moveTo(-10,4);ctx.lineTo(-18,10+arm);
  ctx.moveTo(10,4);ctx.lineTo(armed?18:18,armed?4:10-arm);
  ctx.stroke();

  if(armed){
    ctx.fillStyle="#12171d";
    ctx.fillRect(16,1,16,5);
  }

  ctx.fillStyle=skin;
  ctx.beginPath();ctx.arc(0,-11,8,0,Math.PI*2);ctx.fill();

  ctx.fillStyle="#1e2228";
  ctx.beginPath();ctx.arc(3,-12,1.4,0,Math.PI*2);ctx.fill();

  if(panic){
    ctx.fillStyle="#fff0a8";
    ctx.font="bold 15px Arial";
    ctx.fillText("!",-3,-24);
  }

  ctx.restore();
}

function drawCars() {
  for(const car of game.cars) {
    ctx.save();ctx.translate(car.x,car.y);
    ctx.fillStyle=car.color;
    roundRect(-car.w/2,-car.h/2,car.w,car.h,7,true);
    ctx.fillStyle="#b8d5f6";
    if(car.horizontal){
      ctx.fillRect(-13,-10,26,8);ctx.fillRect(-13,2,26,8);
    }else{
      ctx.fillRect(-10,-13,8,26);ctx.fillRect(2,-13,8,26);
    }
    ctx.restore();
  }
}

function drawBullets() {
  for(const b of game.bullets) {
    ctx.fillStyle=b.owner==="player"?"#ffd05d":"#ff6b78";
    ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill();
  }
}

function drawParticles() {
  for(const p of game.particles) {
    ctx.fillStyle=p.color;
    ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
  }
}

function drawCrosshair() {
  const x=mouse.x,y=mouse.y;
  ctx.strokeStyle="rgba(255,255,255,.9)";
  ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x-16,y);ctx.lineTo(x-6,y);
  ctx.moveTo(x+6,y);ctx.lineTo(x+16,y);
  ctx.moveTo(x,y-16);ctx.lineTo(x,y-6);
  ctx.moveTo(x,y+6);ctx.lineTo(x,y+16);
  ctx.stroke();
}

function drawMiniMap() {
  const boxW=190,boxH=125;
  const x=canvas.width-boxW-14,y=14;
  ctx.fillStyle="rgba(8,12,18,.78)";
  ctx.fillRect(x,y,boxW,boxH);
  ctx.strokeStyle="rgba(255,255,255,.22)";
  ctx.strokeRect(x,y,boxW,boxH);

  const sx=boxW/currentArea.width;
  const sy=boxH/currentArea.height;

  for(const d of currentArea.doors||[]) {
    ctx.fillStyle="#69a6ff";
    ctx.fillRect(x+(d.x+d.w/2)*sx-2,y+(d.y+d.h/2)*sy-2,4,4);
  }

  for(const e of currentArea.enemiesList) {
    if(!e.alive) continue;
    ctx.fillStyle="#ff6a76";
    ctx.fillRect(x+e.x*sx-1.5,y+e.y*sy-1.5,3,3);
  }

  ctx.fillStyle="#ffffff";
  ctx.beginPath();
  ctx.arc(x+game.player.x*sx,y+game.player.y*sy,3.5,0,Math.PI*2);
  ctx.fill();
}

function roundRect(x,y,w,h,r,fill) {
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
  if(fill)ctx.fill();
}

function loop(now) {
  const dt=Math.min((now-lastTime)/1000,.033);
  lastTime=now;
  if(document.getElementById("gameScreen").classList.contains("active")) {
    update(dt);
    draw();
  }
  rafId=requestAnimationFrame(loop);
}

function togglePause(force) {
  if(!game || game.over) return;
  game.paused=typeof force==="boolean"?force:!game.paused;
  pauseOverlay.classList.toggle("hidden",!game.paused);
  mouse.down=false;
}

window.addEventListener("keydown",e=>{
  keys[e.key.toLowerCase()]=true;

  if(e.key.toLowerCase()==="r") startReload();
  if(e.key.toLowerCase()==="e") interact();
  if(e.key==="1") switchWeapon("pistol");
  if(e.key==="2") switchWeapon("smg");
  if(e.key==="3") switchWeapon("shotgun");
  if(e.key==="Escape" && document.getElementById("gameScreen").classList.contains("active")) togglePause();
});

window.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);

canvas.addEventListener("mousemove",e=>{
  const r=canvas.getBoundingClientRect();
  mouse.x=(e.clientX-r.left)*(canvas.width/r.width);
  mouse.y=(e.clientY-r.top)*(canvas.height/r.height);
});
canvas.addEventListener("mousedown",e=>{
  if(e.button===0){mouse.down=true;firePlayer()}
});
window.addEventListener("mouseup",e=>{if(e.button===0)mouse.down=false});
canvas.addEventListener("contextmenu",e=>e.preventDefault());

newGameBtn.addEventListener("click",startNewGame);
continueBtn.addEventListener("click",continueGame);
pauseBtn.addEventListener("click",()=>togglePause(true));
resumeBtn.addEventListener("click",()=>togglePause(false));
restartBtn.addEventListener("click",startNewGame);
menuBtn.addEventListener("click",()=>{
  if(game){profile.cash=game.cash;profile.bestScore=Math.max(profile.bestScore,game.score);saveProfile()}
  showScreen("menuScreen");
});
againBtn.addEventListener("click",startNewGame);
gameOverMenuBtn.addEventListener("click",()=>showScreen("menuScreen"));
