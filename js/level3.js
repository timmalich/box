/* Box – Das Würfels-Abenteuer: Level 3 */
let L3=null;
function resetLevel3(){
  level=3; state='playing'; stateT=0;
  box=newBox(60,GROUND-46);
  Object.assign(box,{w:28,h:46,scale:1.0,
    ninja:true,hasSword:true,facing:1,lives:3});
  L3={t:0,area:'house',phase:'heart',
    hearts:1,coins:0,stars:0,hasTotem:false,totemUsed:false,hunger:0,
    appleGot:0,houseRest:0,rescuePhase:0,boxSaved:0,
    chest1:0,chest2:0,lightWall:0,jjHits:0,jjFree:0,
    enemies:[],shots:[],jjShots:[],slimes:[],
    appleTree:{x:180,y:GROUND,hitT:0,shakeT:0,hp:2,slimes:[]},
    inHouse:0,pedestal:0,punch:null,house:null,captive:null,
    caveChests:[],jj:null,specials:[],specialsSpawned:0,specialsKilled:0,
    ladder:null,merchant:null,merchantT:0,
    worldPhase:0,portal:null};
  /* Solids & ladder depend on the current area (set by l3SetArea) */
  l3SetArea('house');
}
/* Switch area within level 3: assigns solids & ladder per area */
function l3SetArea(area){
  L3.area=area;
  if(area==='house'){
    L3.solids=[{x:300,y:392,w:260,h:14},   // small porch platform
               {x:640,y:320,w:220,h:14}];  // hillside ledge
    L3.ladder=null;
  } else if(area==='cave'){
    L3.solids=[{x:150,y:400,w:150,h:14},
               {x:420,y:340,w:150,h:14},
               {x:680,y:280,w:160,h:14}];
    L3.ladder=null;
  } else { /* world */
    L3.solids=[{x:250,y:390,w:140,h:14},
               {x:520,y:330,w:150,h:14}];
    L3.ladder=null;
    /* Entering the green world: castle wave of three charging runners */
    L3.worldPhase='castle';
    L3.slimes=[
      mkL3Foe('runner',700,GROUND-22,1),
      mkL3Foe('runner',770,GROUND-22,1),
      mkL3Foe('runner',840,GROUND-22,1),
    ];
    L3.specials=[]; L3.shots=[]; L3.jjShots=[];
    L3.merchant=null; L3.merchantT=0; L3.portal=null;
    L3.hunger=0; L3.appleGot=0; L3.hungerWarned=false;
    box.x=60; box.y=GROUND-box.h; box.vx=0; box.vy=0; box.onGround=true;
  }
}

/* ---------------- Level 3 helpers ---------------- */
/* Factory for Level-3 slime foes. kind: 'chaser' (floats up/down),
   'floater' (gentle sine bob), 'special' (shoots, 2 HP), 'runner' (charges). */
function mkL3Foe(kind,x,y,dir){
  const sizes={chaser:[28,26],floater:[24,22],special:[30,26],runner:[26,22]};
  const s=sizes[kind]||[26,24];
  return {kind,x,y,w:s[0],h:s[1],vx:0,vy:0,facing:dir||1,
    speed:kind==='runner'?1.7:1.1,
    hp:kind==='special'?2:1,
    dead:false,kid:false,hurtT:0,shootT:0,baseY:y};
}
/* World-area ambience: gentle animal life + rising hunger. */
function updateWorldAnimals(){
  L3.animalT=(L3.animalT||0)+1;
  if(!L3.appleGot&&L3.hunger<170) L3.hunger+=.22; // reaches hunger toast after ~13 s
}
function l3HitFoe(e){
  e.hp--;
  if(e.hp<=0){ e.dead=true; burst(e.x+e.w/2,e.y+e.h/2,'#9ef01a',14); }
  else { e.hurtT=14; burst(e.x+e.w/2,e.y+e.h/2,'#ffffff',5); }
}
/* All currently attackable Level-3 foes (for sword/shuriken hits). */
function l3Targets(){
  const arr=[];
  for(const e of L3.slimes) if(!e.dead&&!e.kid) arr.push(e);
  for(const e of L3.specials) if(!e.dead) arr.push(e);
  if(L3.jj&&!L3.jjFree&&!L3.jj.dead) arr.push(L3.jj);
  if(L3.area==='house'&&L3.phase==='punch'&&L3.punch&&!L3.punch.dead) arr.push(L3.punch);
  return arr;
}
/* One sword hit per swing (guarded by swingId); works during invincibility. */
function l3SwordHit(e){
  const b=box;
  if(!(b.attackT>6&&b.hasSword)) return false;
  if(e.hitSwing===b.swingId) return false;
  const hx=b.facing>0?b.x+b.w:b.x-40;
  if(circleRect(hx,b.y-6,40,b.h+12,e.x,e.y,e.w,e.h)){
    e.hitSwing=b.swingId;
    l3HitFoe(e);
    sfx.pop();
    return true;
  }
  return false;
}
/* Shared heart shape (HUD + pickup items). */
function drawHeart(x,y,s,color){
  ctx.fillStyle=color||'#ff5b6e';
  ctx.beginPath();
  ctx.moveTo(x,y+s*.6);
  ctx.bezierCurveTo(x-s,y-s*.3,x-s*.22,y-s*1.1,x,y-s*.35);
  ctx.bezierCurveTo(x+s*.22,y-s*1.1,x+s,y-s*.3,x,y+s*.6);
  ctx.fill();
}
/* ---------------- Level 3 gameplay ---------------- */
function updateL3(){
  L3.t++;
  const b=box;
  const cx=b.x+b.w/2;
  if(b.attackT>0)b.attackT--;
  /* Shurikens (X) – only while stars are in the inventory */
  if(press('x')||press('X')){
    if(L3.stars>0){
      L3.stars--; sfx.pop();
      L3.shots.push({x:b.x+(b.facing>0?b.w:0), y:b.y+14, vx:b.facing*7.5, life:90, rot:0});
    } else if(L3.t%90===0){
      toast('Keine Wurfstern mehr!',2);
    }
  }
  updateL3Shots();
  /* Movement (no box pickup in Level 3) */
  let mx=0;
  if(keys['ArrowLeft'])mx=-1;
  if(keys['ArrowRight'])mx=1;
  if(keys['ArrowUp']){
    if(onLadder(box)) climb(box,-2.4);
    else if(box.onGround){ box.vy=-11; box.stompedFoe=null; sfx.jump(); }
  }
  if(keys['ArrowDown']&&onLadder(box)) climb(box,2.4);
  if(mx===0){ box.walkT=0; }
  else{ box.walkT+=.3; box.facing=mx; }
  box.vx=mx*2.9;
  const solids3=solidsOf();
  moveBox(box,solids3);
  /* Light wall blocks the cave exit (only the stairs go on) */
  if(L3.area==='cave'&&L3.lightWall&&box.x+box.w>860) box.x=860-box.w;
  if(box.inv>0) box.inv--;
  /* Sword swing (Space). The apple pick-up in the world area claims
     Space first, so it is not stolen from there. */
  L3.spaceHit=false;
  if(press(' ')){
    const t3=L3.appleTree;
    const appleNear=L3.area==='world'&&t3&&t3.hp>0&&!L3.appleGot&&
      Math.abs(cx-(t3.x+10))<58&&b.y+b.h<t3.y+30&&b.y+b.h>t3.y-80;
    if(appleNear) L3.spaceHit=true;      // handled by updateL3Phase
    else if(b.hasSword){ b.swingId=(b.swingId||0)+1; b.attackT=12; sfx.sword(); }
  }
  updateEnemies();
  if(L3.area==='world') updateWorldAnimals();
  updateL3Shots2();
  updateL3Phase();
}
function updateEnemies(){
  const b=box;
  const all=L3.slimes.concat(L3.specials);
  if(L3.jj && !L3.jjFree && !L3.jj.dead) all.push(L3.jj);
  for(const e of all){
    if(e.dead||e.kid) continue;
    if(e.hurtT>0)e.hurtT--;
    if(e.kind==='chaser'||e.kind==='runner'){
      /* Angry slime balls: they charge at the box but never shoot */
      e.vx=e.facing=(b.x>e.x?1:-1)*e.speed;
    }
    e.x+=e.vx;
    if(e.x<10||e.x+e.w>W-10) e.vx*=-1;
    if(e.kind==='floater'){
      e.baseY=e.baseY||e.y;
      e.t=(e.t||0)+1;
      e.y=e.baseY+Math.sin(e.t*.05)*8;
    }
    if(e.kind==='jj'){
      /* Jing-Jang-Box: floats up and down in his prison of light */
      e.baseY=e.baseY||e.y;
      e.t=(e.t||0)+1;
      e.y=e.baseY+Math.sin(e.t*.03)*12;
    }
    if(e.kind==='chaser'){
      e.t=(e.t||0)+1;
      e.y=e.baseY+Math.sin(e.t*.03)*8;
      e.x+=(Math.random()<.01?(Math.random()*4-2):0);
    }
    if(e.kind==='special'){
      e.shootT=(e.shootT||0)+1;
      if(e.shootT>=120){
        e.shootT=0;
        const dx=b.x+b.w/2-(e.x+e.w/2), dy=b.y+b.h/2-(e.y+e.h/2);
        const d=Math.hypot(dx,dy)||1;
        L3.shots.push({x:e.x+e.w/2, y:e.y+e.h/2, vx:dx/d*3.2, vy:dy/d*3.2, life:160, foe:true});
        tone(340,.08,'square',.06,200);
      }
    }
    /* Stomp / contact with the box (one stomp per jump and foe) */
    if(overlap(b,e)){
      if(b.vy>1 && b.y+b.h-e.y<18 && b.stompedFoe!==e){
        /* Stomp works during invincibility too */
        b.stompedFoe=e; b.vy=-8; sfx.stomp(); shake=4; l3HitFoe(e);
      } else if(e.kind!=='jj' && b.inv<=0 && b.stompedFoe!==e){
        hurtBox(e.x+e.w/2);
      }
    }
    /* Sword hit */
    if(!e.dead) l3SwordHit(e);
  }
  /* special slimes killed counter for the Jang-Box help phase */
  for(const e of L3.specials){
    if(e.dead && !e.counted){ e.counted=true; L3.specialsKilled++; }
  }
}
function updateL3Shots(){
  const b=box;
  for(let i=L3.shots.length-1;i>=0;i--){
    const s=L3.shots[i];
    s.x+=s.vx; s.y+=(s.vy||0); s.life--; s.rot=(s.rot||0)+.35;
    if(s.life<=0||s.x<-20||s.x>W+20||s.y<-20||s.y>H+20){ L3.shots.splice(i,1); continue; }
    if(s.foe){
      /* enemy shot hits the box (hurtBox guards inv itself) */
      if(b.inv<=0 && s.x>b.x&&s.x<b.x+b.w&&s.y>b.y&&s.y<b.y+b.h){
        L3.shots.splice(i,1); hurtBox(s.x);
      }
      continue;
    }
    /* player shuriken hits slimes / specials / Jang-Box / punching slime */
    let hit=false;
    for(const e of l3Targets()){
      if(s.x>e.x-4&&s.x<e.x+e.w+4&&s.y>e.y-4&&s.y<e.y+e.h+4){
        l3HitFoe(e); sfx.pop(); hit=true; break;
      }
    }
    if(hit){ L3.shots.splice(i,1); }
  }
}
/* Jing-Jang's friendly help shots: harmless to Box, hurt special slimes. */
function updateL3Shots2(){
  for(let i=L3.jjShots.length-1;i>=0;i--){
    const s=L3.jjShots[i];
    s.x+=s.vx; s.y+=s.vy; if(s.hitT>0)s.hitT--;
    let gone=s.x<-20||s.x>W+20||s.y<-20||s.y>H+20;
    if(!gone){
      for(const e of L3.specials){
        if(e.dead) continue;
        if(s.x>e.x-4&&s.x<e.x+e.w+4&&s.y>e.y-4&&s.y<e.y+e.h+4){
          l3HitFoe(e); sfx.pop(); burst(s.x,s.y,'#ffd3ea',6); gone=true; break;
        }
      }
    }
    if(gone) L3.jjShots.splice(i,1);
  }
}
/* ----- Phase flow: after every enemy is down the next story beat fires ----- */
function updateL3Phase(){
  const b=box;
  const cx=b.x+b.w/2, foot=b.y+b.h;

  /* ----- House area ----- */
  if(L3.area==='house'){
    if(L3.phase==='heart'){
      const d=Math.hypot(cx-150,foot-GROUND);
      if(d<46){
        L3.hearts=4; box.lives=Math.min(box.lives+1,4);
        toast('Neues Leben! Du hast jetzt 4 Leben. ❤',4);
        sfx.chest(); burst(150,GROUND-40,'#ff5b6e',20);
        L3.phase='punch';
        /* Angry melee slime: real size, walks toward Box and hits (no shots) */
        L3.punch={kind:'punch',x:820,y:GROUND-26,w:30,h:26,vx:0,facing:-1,
          hp:2,dead:false,kid:false,hurtT:0,t:0,hitSwing:-1};
      }
    }
    else if(L3.phase==='punch'){
      const p=L3.punch;
      if(!p || p.hp<=0){
        if(p){
          if(!p.dead){ p.dead=true; burst(p.x+p.w/2,p.y+p.h/2,'#8ef07a',18); sfx.stomp(); }
          L3.phase='house';
          L3.house={x:600,y:GROUND-130,w:150,h:130};
          toast('Puh, der wütende Schleim ist geschlagen. Jetzt gibt es ein Haus.',4);
        } else {
          L3.phase='house';
          L3.house={x:600,y:GROUND-130,w:150,h:130};
        }
      } else {
        p.t=(p.t||0)+1;
        if(p.hurtT>0)p.hurtT--;
        p.y=GROUND-p.h;
        const dx=cx-(p.x+p.w/2);
        p.facing=dx>0?1:-1;
        if(Math.abs(dx)>40) p.x+=Math.sign(dx)*1.3;
        if(p.x<20)p.x=20;
        if(p.x+p.w>W-20)p.x=W-20-p.w;
        /* Stomp / contact (one stomp per jump and foe) */
        if(overlap(b,p)){
          if(b.vy>1 && b.y+b.h-p.y<18 && b.stompedFoe!==p){
            b.stompedFoe=p; b.vy=-8; sfx.stomp(); shake=4; l3HitFoe(p);
          } else if(b.inv<=0 && b.stompedFoe!==p){
            hurtBox(p.x+p.w/2);
          }
        }
        if(!p.dead) l3SwordHit(p);
      }
    }
    else if(L3.phase==='house'){
      const d=Math.hypot(cx-(L3.house.x+75),foot-GROUND);
      if(d<70){
        if(L3.houseRest===0) toast('Du bist müde … schlaf ein bisschen im Haus.',3);
        L3.inHouse++; L3.houseRest++;
      } else if(L3.houseRest>0) L3.houseRest--;
      if(L3.houseRest>=170){
        sfx.chest();
        toast('Zzz … du hast geschlafen. Und ein Schrei kommt von draußen: „HILFE!“',4);
        L3.phase='rescue'; L3.rescuePhase=0; L3.captive={x:770,y:GROUND-46};
        L3.slimes=[
          mkL3Foe('chaser',760,GROUND-60,0),
          mkL3Foe('floater',900,GROUND-40,0),
          mkL3Foe('floater',860,GROUND-60,0),
        ];
      }
    }
    else if(L3.phase==='rescue'){
      const capt=L3.captive;
      if(capt && !capt.freed){
        if(L3.rescuePhase===0 && !L3.slimes.some(e=>!e.dead)){
          capt.freed=true; L3.boxSaved++;
          sfx.chest(); burst(capt.x,capt.y,'#ffe066',22);
          toast('Geschafft! Du hast den anderen Box befreit. ❤ Herz für dein Leben!',4);
          L3.rescuePhase=2;
        }
      } else if(L3.rescuePhase===2){
        const d=Math.hypot(cx-100,foot-(GROUND-34));
        if(d<50){
          L3.hearts=5; box.lives=Math.min(box.lives+1,5);
          sfx.chest(); burst(100,GROUND-40,'#ff5b6e',20);
          toast('Noch ein Herz! Jetzt hast du 5 Leben. Der Weg in die Höhle ist frei.',4);
          L3.rescuePhase=3;
        }
      } else if(L3.rescuePhase===3){
        const d=Math.hypot(cx-880,foot-(GROUND-30));
        if(d<60){
          sfx.chest(); toast('Neugierig: Du geht in die große, gruselige Höhle …',4);
          L3.totemUsed=false;
          l3SetArea('cave');
          /* Cave contents appear: two chests + captured Jing-Jang-Box */
          L3.caveChests=[
            {x:160,y:GROUND-46,kind:'shuriken',opened:false,t:0},
            {x:580,y:GROUND-46,kind:'totem',opened:false,t:0},
          ];
          L3.slimes=[];
          L3.jj={kind:'jj',x:700,y:GROUND-50,w:36,h:36,vx:0,facing:1,speed:0,
            hp:10,dead:false,kid:false,hurtT:0,shootT:0,t:0,baseY:GROUND-50,hitSwing:-1};
          toast('Gruselige Geräusche … kuck mal in die Truhen!',4);
        }
      }
    }
  }

  /* ----- Cave area ----- */
  else if(L3.area==='cave'){
    for(const ch of L3.caveChests){
      if(ch.opened) continue;
      if(Math.abs(cx-(ch.x+20))<44 && Math.abs(foot-(ch.y+28))<56){
        ch.opened=true; ch.t=1; sfx.chest(); burst(ch.x+20,ch.y+10,'#ffe066',18);
        if(ch.kind==='shuriken'){
          L3.stars+=30;
          toast('30 Ninja-Wurfsterne! Mit X wirft sie weit. ⭐',4);
        } else if(ch.kind==='totem'){
          L3.hasTotem=true;
          toast('Ein Wiederbeleben-Totem! Wenn du fällst, rettet es dich. 🗿',4);
        }
      }
    }
    /* Stairs appear once both chests are opened */
    if(L3.caveChests.length===2 && L3.caveChests.every(c=>c.opened) && !L3.ladder){
      L3.ladder={x:610,y:GROUND,w:28,h:250};
      toast('Treppen tauchen auf und führen nach unten …',4);
    }
    /* Going forward blocks the exit with a light wall */
    if(L3.ladder && !L3.lightWall && cx>830){
      L3.lightWall=1; sfx.portal(); shake=6;
      toast('Der Ausgang ist durch einen Lichtwall versperrt! Es geht nur nach unten …',4);
    }
    /* Jang-Box: 10 hits */
    const jj=L3.jj;
    if(jj && !L3.jjFree && jj.hp<=0){
      L3.jjFree=true; sfx.win(); burst(jj.x+jj.w/2,jj.y+jj.h/2,'#cfe8ff',26);
      /* Klotzi is free: he stays as a friendly helper on the ground */
      jj.dead=true; jj.x=720; jj.y=GROUND-24; jj.w=24; jj.h=24; jj.baseY=jj.y;
      toast('Jing-Jang: „Ich helfe dir, 10 besondere Schleime zu besiegen – 2 Treffer pro Schleim!“',5);
    }
    if(jj && L3.jjFree){
      jj.shootT=(jj.shootT||0)+1;
      if(jj.shootT>=70){
        jj.shootT=0;
        const dx=b.x+b.w/2-jj.x, dy=b.y+b.h/2-(jj.y-40);
        const len=Math.hypot(dx,dy)||1;
        L3.jjShots.push({x:jj.x,y:jj.y-40,vx:dx/len*5.5,vy:dy/len*5.5,help:true,hitT:0});
        tone(340,.08,'square',.06,200);
      }
    }
    /* Special slimes: appear when Jang-Box is free */
    if(L3.jjFree && L3.specialsSpawned<10){
      const every=110;
      if(L3.t % every===0){
        const side=Math.random()<.5?-1:1;
        L3.specials.push(mkL3Foe('special', side<0?20:800, GROUND-30, side));
        L3.specialsSpawned++;
      }
    }
    if(L3.specialsKilled>=10 && L3.ladder){
      const d=Math.hypot(cx-(L3.ladder.x+14),foot-(L3.ladder.y));
      if(d<60 && keys['ArrowDown']){
        l3SetArea('world');
        toast('Ab nach unten … in die grüne Welt!',4);
      }
    }
  }

  /* ----- World area ----- */
  else if(L3.area==='world'){
    const t=L3.appleTree;
    if(t && t.shakeT>0) t.shakeT--;
    if(t && t.hp>0 && L3.appleGot===0){
      if(L3.hunger>=170 && !L3.hungerWarned){
        L3.hungerWarned=true;
        toast('Box hat Hunger! Geh zum Apfelbaum und drück Leertaste, wenn du nah dran bist.',5);
      }
      if(L3.spaceHit){
        t.hp--; t.hitT=12; t.shakeT=12; sfx.pop(); shake=3;
        if(t.hp<=0){
          L3.appleGot=1; L3.hunger=0;
          L3.hearts=Math.min(L3.hearts+1,5); box.lives=Math.min(box.lives+1,5);
          toast('Apfelbaum! Du isst den Apfel und bekommst ein neues Herz. 🍎❤',4);
          burst(t.x+10,t.y,'#ffe066',20);
        } else {
          toast('Der Apfel sitzt noch fest … nochmal Leertaste!',2);
        }
      }
    }
    /* Castle: 3 charging slimes */
    if(L3.worldPhase==='castle' && L3.slimes.length && !L3.slimes.some(e=>!e.dead)){
      L3.worldPhase='merchant'; L3.merchantT=0;
      L3.merchant={x:640,y:GROUND-50,gone:false};
      toast('Alle Schleime sind besiegt! Ein Händler kommt angerannt …',4);
    }
    if(L3.worldPhase==='merchant' && L3.merchant){
      L3.merchantT++;
      if(L3.merchantT>=150 && !L3.merchant.gone){
        L3.merchant.gone=true;
        L3.coins+=100; sfx.chest();
        toast('Der Händler gibt dir 100 Münzen und geht weiter. 🪙',4);
      }
      if(L3.merchantT>=300) L3.merchant=null;
    }
    if(L3.worldPhase==='merchant' && L3.merchantT>=300 && !L3.portal){
      L3.worldPhase='portal';
      L3.portal={x:880,y:GROUND-120,w:60,h:120,on:0};
      toast('Ein neues Portal leuchtet am Ende der grünen Welt! 🌀',4);
    }
    /* Portal → win */
    if(L3.portal){
      L3.portal.on=Math.min(1,(L3.portal.on||0)+.04);
      if(L3.portal.on>=1 && overlap(b,L3.portal)){
        state='win3'; stateT=0; sfx.win(); burst(b.x+b.w/2,b.y+b.h,'#ffe066',26);
      }
    }
  }
}
/* ---------------- Scene Level 3 ---------------- */
function drawScene3(){
  const a=L3.area;
  /* Backdrop depends on area */
  let skyTop,skyBot,groundFill;
  if(a==='world'){ skyTop='#ffd9a0'; skyBot='#ffeecb'; groundFill='#7bc268'; }
  else if(a==='cave'){ skyTop='#191527'; skyBot='#2b2440'; groundFill='#3a2f52'; }
  else { skyTop='#8fd8f8'; skyBot='#eaf7ff'; groundFill='#7bc268'; }
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,skyTop); g.addColorStop(1,skyBot);
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);

  if(a==='world'){
    /* Evening sun + hills */
    ctx.fillStyle='#ffb84d'; circle(840,90,40);
    ctx.fillStyle='rgba(255,184,77,.25)'; circle(840,90,58);
    ctx.fillStyle='#9fd67f';
    ctx.beginPath(); ctx.ellipse(150,GROUND+30,280,110,0,0,7); ctx.fill();
    ctx.fillStyle='#8bc46c';
    ctx.beginPath(); ctx.ellipse(520,GROUND+40,320,120,0,0,7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(880,GROUND+30,260,100,0,0,7); ctx.fill();
  } else if(a==='cave'){
    /* Stalactites */
    ctx.fillStyle='#241d38';
    for(let i=0;i<9;i++){
      const sx=i*115+20;
      ctx.beginPath();
      ctx.moveTo(sx,0); ctx.lineTo(sx+30,60+(i%3)*22); ctx.lineTo(sx+60,0);
      ctx.closePath(); ctx.fill();
    }
    /* Glowing crystals */
    const cr=.5+.3*Math.sin(L3.t*.06);
    ctx.fillStyle='rgba(120,255,170,'+cr+')';
    for(let i=0;i<5;i++){
      const cxx=90+i*190, cyy=GROUND-40-(i%2)*22;
      ctx.beginPath();
      ctx.moveTo(cxx,cyy); ctx.lineTo(cxx+8,cyy-30); ctx.lineTo(cxx+16,cyy);
      ctx.closePath(); ctx.fill();
    }
  } else {
    /* Day sky, sun, clouds */
    ctx.fillStyle='#ffe066'; circle(850,80,36);
    ctx.fillStyle='rgba(255,224,102,.3)'; circle(850,80,50);
    ctx.fillStyle='rgba(255,255,255,.85)';
    for(let i=0;i<3;i++){
      const cx=((L3.t*.3+i*340)%(W+160))-80, cy=60+i*46;
      ctx.beginPath();
      ctx.arc(cx,cy,20,0,7); ctx.arc(cx+22,cy-8,16,0,7); ctx.arc(cx+42,cy,18,0,7);
      ctx.fill();
    }
    /* Hills */
    ctx.fillStyle='#8fd07a';
    ctx.beginPath(); ctx.ellipse(180,GROUND+40,300,120,0,0,7); ctx.fill();
    ctx.fillStyle='#7bc268';
    ctx.beginPath(); ctx.ellipse(620,GROUND+50,340,130,0,0,7); ctx.fill();
  }

  /* World decoration: bushes, trees, animals, other boxes */
  if(a==='world'){
    ctx.fillStyle='#5da84a';
    for(const [bx,by] of [[90,GROUND],[330,GROUND],[460,GROUND],[600,GROUND],[900,GROUND]]){
      ctx.beginPath(); ctx.arc(bx,by-12,16,0,7); ctx.arc(bx+18,by-16,20,0,7); ctx.arc(bx+38,by-12,16,0,7); ctx.fill();
    }
    for(const tx of [300,740]){
      ctx.fillStyle='#8a5a2b'; ctx.fillRect(tx,GROUND-70,10,70);
      ctx.fillStyle='#3f9e3f';
      ctx.beginPath(); ctx.arc(tx+5,GROUND-92,30,0,7); ctx.arc(tx-20,GROUND-74,20,0,7); ctx.arc(tx+30,GROUND-74,20,0,7); ctx.fill();
    }
    /* Hopping bunny */
    const hop=Math.abs(Math.sin((L3.animalT||0)*.05))*6;
    drawSlime(120,GROUND-18-hop,18,16,{t:L3.t});
    ctx.fillStyle='#f2e6d8';
    ctx.beginPath(); ctx.arc(126,GROUND-24-hop,4,0,7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(124,GROUND-32-hop,2,7,.2,0,7); ctx.ellipse(129,GROUND-32-hop,2,7,-.2,0,7); ctx.fill();
    /* Bird */
    const bxp=((L3.animalT||0)*1.4)%(W+80)-40, byp=140+Math.sin((L3.animalT||0)*.06)*18;
    ctx.strokeStyle='#3a2a1a'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(bxp-8,byp); ctx.quadraticCurveTo(bxp-4,byp-6,bxp,byp);
    ctx.quadraticCurveTo(bxp+4,byp-6,bxp+8,byp); ctx.stroke();
    /* Other boxes chilling in the world */
    const bb={x:388,y:GROUND-38,w:26,h:38,scale:1,ninja:false,fat:false,hasSword:false,
      inv:0,attackT:0,walkT:0,facing:1,vx:0};
    drawBox(bb);
  }

  /* Ground */
  ctx.fillStyle=groundFill; ctx.fillRect(0,GROUND,W,H-GROUND);
  ctx.fillStyle='rgba(0,0,0,.12)'; ctx.fillRect(0,GROUND,W,6);

  /* Area platforms (solids) */
  for(const p of L3.solids){
    ctx.fillStyle=a==='cave'?'#4a3c66':'#8a6a45';
    rrect(p.x,p.y,p.w,p.h,4); ctx.fill();
    ctx.fillStyle=a==='world'?'#57b957':(a==='cave'?'#6a58a0':'#a9855a');
    ctx.fillRect(p.x,p.y,p.w,3);
  }

  /* House (rescue area): appears once the punching slime is beaten */
  if(a==='house' && L3.house){
    const hx=600, hy=GROUND-130;
    ctx.fillStyle='#c9a06a'; rrect(hx,hy+34,150,96,4); ctx.fill();
    ctx.fillStyle='#a34a2a';
    ctx.beginPath();
    ctx.moveTo(hx-16,hy+38); ctx.lineTo(hx+75,hy-8); ctx.lineTo(hx+166,hy+38);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle='#6b3a22'; rrect(hx+60,hy+66,36,64,4); ctx.fill();
    ctx.fillStyle='#9ad8ff'; rrect(hx+16,hy+52,30,26,4); ctx.fill();
    ctx.strokeStyle='#6b3a22'; ctx.lineWidth=2; rrect(hx+16,hy+52,30,26,4); ctx.stroke();
    /* Sleeping Zzz while resting */
    if(L3.phase==='house' && L3.houseRest>0 && L3.houseRest<170){
      ctx.fillStyle='#fff';
      for(let i=0;i<3;i++){
        const zt=(L3.t*.04+i*.5)%3;
        ctx.globalAlpha=Math.max(0,1-zt/3);
        txt('Z',hx+78+zt*14,hy+20-zt*16,18,'#fff');
      }
      ctx.globalAlpha=1;
    }
  }
  /* Heart pedestals (house rescue area) */
  if(a==='house' && L3.phase==='heart'){
    ctx.fillStyle='#b9b3c9'; rrect(136,GROUND-18,28,18,4); ctx.fill();
    const hb=1+Math.sin(L3.t*.12)*.12;
    drawHeart(150,GROUND-40,10*hb,'#ff5b6e');
  }
  if(a==='house' && L3.phase==='rescue' && L3.rescuePhase===2){
    const hb=1+Math.sin(L3.t*.12)*.12;
    drawHeart(100,GROUND-40,10*hb,'#ff5b6e');
  }
  /* Captive Klotzi in the house rescue area */
  if(a==='house' && L3.phase==='rescue' && L3.captive){
    const capt=L3.captive;
    if(!capt.freed){
      drawSlime(capt.x-13,capt.y-18,26,22,{t:L3.t,kid:true});
      txt('Hilfe!',capt.x,capt.y-34,14,'#ffe066','center');
    }
  }

  /* Cave area */
  if(a==='cave'){
    /* Chest pedestals */
    ctx.fillStyle='#4a3c66';
    rrect(120,GROUND-14,90,14,5); ctx.fill();
    rrect(545,GROUND-14,90,14,5); ctx.fill();
    for(const ch of L3.caveChests){
      drawChest(ch,ch.opened);
      if(!ch.opened){
        txt('!',ch.x+30,ch.y-8,18,'#ffe066','center');
      }
    }
    /* Stairwell / ladder down (appears when both chests are open) */
    if(L3.ladder){
      const lx=L3.ladder.x;
      ctx.fillStyle='#120f1c';
      ctx.fillRect(lx-6,GROUND,L3.ladder.w+12,H-GROUND);
      ctx.strokeStyle='#a86d2e'; ctx.lineWidth=4;
      ctx.beginPath();
      ctx.moveTo(lx+5,GROUND); ctx.lineTo(lx+5,H);
      ctx.moveTo(lx+L3.ladder.w-5,GROUND); ctx.lineTo(lx+L3.ladder.w-5,H);
      ctx.stroke();
      ctx.strokeStyle='#c98a3f'; ctx.lineWidth=3;
      for(let yy=GROUND+8;yy<H;yy+=12){
        ctx.beginPath(); ctx.moveTo(lx+5,yy); ctx.lineTo(lx+L3.ladder.w-5,yy); ctx.stroke();
      }
      const pulse=.55+.25*Math.sin(L3.t*.12);
      ctx.fillStyle='rgba(255,230,140,'+pulse+')';
      ctx.fillRect(lx-8,GROUND,L3.ladder.w+16,4);
      txt('↓',lx+L3.ladder.w/2,GROUND-10,22,'#ffe066','center');
    }
    /* Light wall blocking the exit */
    if(L3.lightWall){
      const pulse=.55+.25*Math.sin(L3.t*.15);
      const lg=ctx.createLinearGradient(860,0,900,0);
      lg.addColorStop(0,'rgba(255,240,150,0)');
      lg.addColorStop(.5,'rgba(255,240,150,'+pulse+')');
      lg.addColorStop(1,'rgba(255,240,150,0)');
      ctx.fillStyle=lg; ctx.fillRect(860,GROUND-300,40,300);
      ctx.fillStyle='rgba(255,255,255,'+(pulse*.8)+')';
      ctx.fillRect(878,GROUND-300,4,300);
      txt('Lichtwall!',880,GROUND-312,15,'#fff3b0','center');
    }
    /* Jing-Jang-Box (captured, floating in light) or freed helper Klotzi */
    const jj=L3.jj;
    if(jj && !L3.jjFree && !jj.dead){
      const jx=jj.x+jj.w/2, jy=jj.y+jj.h/2;
      const glow=ctx.createRadialGradient(jx,jy,4,jx,jy,130);
      glow.addColorStop(0,'rgba(255,255,220,.7)');
      glow.addColorStop(.5,'rgba(255,255,200,.22)');
      glow.addColorStop(1,'rgba(255,255,200,0)');
      ctx.fillStyle=glow; circle(jx,jy,130);
      drawSlime(jj.x,jj.y,jj.w,jj.h,{t:L3.t,look:(box.x>jj.x?3:-3)});
      txt('Jing-Jang ×'+Math.max(0,jj.hp),jx,jj.y-12,14,'#fff3b0','center');
    }
    if(jj && L3.jjFree){
      drawSlime(jj.x,jj.y,jj.w,jj.h,{t:L3.t});
      txt('Klotzi hilft!',jj.x+jj.w/2,jj.y-10,13,'#ffe066','center');
    }
    txt('Die Truheglut pulsiert…',480,330,15,'rgba(255,224,102,.8)','center');
  }

  /* Apple tree (world) */
  if(a==='world'){
    const t3=L3.appleTree;
    ctx.save();
    if(t3.shakeT>0) ctx.translate(Math.sin(t3.shakeT*2)*3,0);
    drawTree(t3,L3.t);
    /* Apples in the crown (one per remaining hit) */
    if(t3.hp>0){
      ctx.fillStyle='#e0455a';
      circle(t3.x+44,GROUND-172,7);
      if(t3.hp>1) circle(t3.x+16,GROUND-184,7);
      ctx.fillStyle='rgba(255,255,255,.45)';
      circle(t3.x+42,GROUND-174,2);
      if(t3.hp>1) circle(t3.x+14,GROUND-186,2);
    }
    ctx.restore();
    if(t3.hp<=0){
      /* Sap trail on the trunk */
      ctx.fillStyle='rgba(255,220,120,.7)';
      rrect(t3.x+10,t3.y-150,6,30,3); ctx.fill();
    }
  }

  /* Castle (world) */
  if(a==='world' && L3.worldPhase==='castle'){
    const cx0=700, cy0=GROUND-210;
    ctx.fillStyle='rgba(20,10,40,.35)';
    ctx.beginPath(); ctx.ellipse(cx0+90,GROUND-20,140,60,0,0,7); ctx.fill();
    ctx.fillStyle='#8a8aa0'; rrect(cx0,cy0+40,180,140,4); ctx.fill();
    ctx.fillStyle='#77778c';
    rrect(cx0-18,cy0,40,174,4); ctx.fill();
    rrect(cx0+128,cy0,40,174,4); ctx.fill();
    for(let i=0;i<4;i++){
      ctx.fillStyle='#8a8aa0';
      ctx.fillRect(cx0-18+i*12,cy0-10,8,10);
      ctx.fillRect(cx0+128+i*12,cy0-10,8,10);
      ctx.fillRect(cx0+6+i*32,cy0+24,8,10);
    }
    ctx.fillStyle='#3c2f2a';
    ctx.beginPath();
    ctx.moveTo(cx0+56,GROUND); ctx.lineTo(cx0+56,GROUND-60);
    ctx.arc(cx0+75,GROUND-60,19,Math.PI,0);
    ctx.lineTo(cx0+94,GROUND);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#5c3a1c'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(cx0+75,cy0+24); ctx.lineTo(cx0+75,cy0-30); ctx.stroke();
    ctx.fillStyle='#e0455a';
    ctx.beginPath();
    ctx.moveTo(cx0+75,cy0-30); ctx.lineTo(cx0+110,cy0-20); ctx.lineTo(cx0+75,cy0-10);
    ctx.closePath(); ctx.fill();
    txt('Die Jing-Jang-Festung',cx0+75,cy0-46,16,'#ffe8c8','center');
  }

  /* Merchant stand (world) */
  if(a==='world' && L3.merchantT>0 && L3.merchantT<300){
    const mx=480, my=GROUND-60;
    ctx.fillStyle='#7a4a26'; rrect(mx,my+18,90,42,4); ctx.fill();
    ctx.fillStyle='#a34a2a'; rrect(mx-10,my,110,20,6); ctx.fill();
    for(let i=0;i<4;i++){
      ctx.fillStyle=i%2?'#f2e6c8':'#e0455a';
      ctx.fillRect(mx-10+i*27,my,27,20);
    }
    drawSlime(mx+28,my-16,26,26,{t:L3.t});
    if(L3.merchantT>=150 && L3.merchantT<300){
      txt('„Nimm die 100 Münzen!"',mx+45,my-30,14,'#ffe066','center');
    }
  }

  /* Portal to the next world (world, merchant done) */
  if(a==='world' && L3.portal){
    drawPortal(L3.portal,L3.t);
  }

  /* Slimes */
  for(const e of L3.slimes){
    if(e.dead) continue;
    const angry=e.kind==='chaser'||e.kind==='runner';
    drawSlime(e.x,e.y,e.w,e.h,{t:L3.t,angry:angry});
    if(e.hurtT>0){
      ctx.fillStyle='rgba(255,255,255,'+(e.hurtT/14*.5)+')';
      circle(e.x+e.w/2,e.y+e.h/2,Math.max(e.w,e.h)*.5);
    }
  }
  /* Special slimes (2 HP) */
  for(const s of L3.specials){
    if(s.dead) continue;
    drawSlime(s.x,s.y,s.w,s.h,{t:L3.t,angry:true});
    txt('×'+s.hp,s.x+s.w/2,s.y-8,12,'#ffd9a0','center');
    if(s.hurtT>0){
      ctx.fillStyle='rgba(255,255,255,'+(s.hurtT/14*.5)+')';
      circle(s.x+s.w/2,s.y+s.h/2,Math.max(s.w,s.h)*.55);
    }
  }

  /* Punching slime (house beat) */
  if(a==='house' && L3.punch && !L3.punch.dead){
    const p=L3.punch;
    drawSlime(p.x,p.y,p.w,p.h,{t:L3.t,angry:true});
    txt('×'+p.hp,p.x+p.w/2,p.y-8,13,'#ffe066','center');
    if(p.hurtT>0){
      ctx.fillStyle='rgba(255,255,255,'+(p.hurtT/14*.5)+')';
      circle(p.x+p.w/2,p.y+p.h/2,20);
    }
  }

  /* Shots */
  for(const s of L3.shots){
    if(s.foe){
      ctx.fillStyle='#b58cf2'; circle(s.x,s.y,6);
      ctx.fillStyle='#e2ccff'; circle(s.x-2,s.y-2,2);
    } else {
      ctx.save();
      ctx.translate(s.x,s.y); ctx.rotate(s.rot||0);
      ctx.fillStyle='#cfd8e6';
      ctx.beginPath();
      for(let i=0;i<4;i++){
        const an=i*Math.PI/2;
        ctx.lineTo(Math.cos(an)*7,Math.sin(an)*7);
        ctx.lineTo(Math.cos(an+Math.PI/4)*3,Math.sin(an+Math.PI/4)*3);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  for(const s of L3.jjShots){
    ctx.fillStyle='#ff7ab8'; circle(s.x,s.y,5);
    ctx.fillStyle='#ffd3ea'; circle(s.x-1,s.y-1,2);
  }

  drawBox(box);
  drawParts();

  /* Area hint */
  if(a==='cave'){
    if(L3.jjFree && L3.specialsKilled<10)
      txt('Besondere Schleime: '+L3.specialsKilled+'/10 — 2 Treffer nötig!',W/2,36,15,'rgba(255,255,255,.75)','center');
    else if(L3.specialsKilled>=10 && L3.ladder)
      txt('Leiter frei! Drücke ↓ an der Leiter.',W/2,36,15,'#ffe066','center');
    else
      txt('Höhlenkammer — suche die Truhen',W/2,36,15,'rgba(255,255,255,.6)','center');
  }
  if(a==='house') txt('Haustür — Klotzi wartet',W/2,36,15,'rgba(60,80,40,.7)','center');
  if(a==='world') txt('Welt — Hunger, Apfel, Festung',W/2,36,15,'rgba(90,70,30,.7)','center');

  drawToast();
  drawHUD();
}
