/* Box – Das Würfels-Abenteuer: Level 2 */
/* ---------------- Level 2: Layout ---------------- */
const L2={
  phase:'jump', // jump -> ladder -> sword -> tree -> chest -> fight -> portal -> done
  t:0,
  plats:[], enemies:[], shots:[], tree:null, chest:null,
  sword:null, portal:null, kids:0, needKids:3, treeHp:3,
  fightWave:0, portalOn:0
};
function resetLevel2(){
  L2.phase='jump'; L2.t=0; L2.kids=0; L2.treeHp=3;
  L2.plats=[
    {x:140,y:400,w:120,h:14},
    {x:330,y:330,w:120,h:14},
    {x:540,y:270,w:130,h:14},
    {x:740,y:210,w:150,h:14},
  ];
  L2.enemies=[
    {x:360,y:330-22,plat:1,vx:.8,vy:0,w:26,h:22,hp:1,shootT:60,kid:false,dead:0},
    {x:570,y:270-22,plat:2,vx:-.8,vy:0,w:26,h:22,hp:1,shootT:90,kid:false,dead:0},
    {x:790,y:210-22,plat:3,vx:.8,vy:0,w:26,h:22,hp:1,shootT:45,kid:false,dead:0},
  ];
  L2.shots=[];
  L2.sword=null;
  L2.ladder=null;
  L2.swordPlat=null;
  L2.tree=null;
  L2.chest=null;
  L2.portal=null;
  L2.portalOn=0;
  box=newBox(60,GROUND-30);
  box.scale=1.1; box.fat=true; // Fat-Box carried over from Level 1
  parts=[];
  toast('Level 2: Spring zu den wütenden Schleimen! Stampf sie zum Kidnapen!');
}
function l2Toast(s){ toast(s,3.2); }

function hurtBox(fromX){
  const b=box;
  if(b.inv>0) return;
  b.lives--; b.inv=90; sfx.hurt(); shake=8;
  b.vx=(b.x+b.w/2<fromX?-1:1)*5; b.vy=-6;
  burst(b.x+b.w/2,b.y+b.h/2,'#ff5b5b',12);
  if(b.lives<=0){
    /* Level 3: Revival Totem brings Box back once */
    if(level===3 && L3.hasTotem && !L3.totemUsed){
      L3.totemUsed=true; b.lives=2; b.inv=120; sfx.chest();
      burst(b.x+b.w/2,b.y+b.h/2,'#7cf7d4',16);
      l2Toast('Das Wiederbeleben-Totem rettet Box! ❤❤');
      return;
    }
    state='dead'; stateT=0; sfx.lose();
  }
  else l2Toast('Autsch! Noch '+b.lives+' Leben!');
}

function updateLevel2(){
  const b=box; L2.t++;
  if(b.inv>0)b.inv--;
  if(b.attackT>0)b.attackT--;

  /* ----- Movement ----- */
  let mx=0;
  if(keys['ArrowLeft'])mx=-1; if(keys['ArrowRight'])mx=1;
  b.facing=mx||b.facing;
  const climbing=onLadder(b)&&(keys['ArrowUp']||keys['ArrowDown']);
  if(climbing){
    b.vx=0;
    climb(b,keys['ArrowUp']?-2.4:2.4);
  } else {
    b.vx=mx*2.9;
    if(press('ArrowUp')&&b.onGround){ b.vy=-11; sfx.jump(); }
    moveBox(b,solidsOf());
  }
  if(Math.abs(b.vx)>.1&&b.onGround)b.walkT+=.25; else b.walkT=0;

  /* ----- Interact / sword ----- */
  if(press(' ')){
    let acted=false;
    if(L2.phase==='sword'&&!b.hasSword&&L2.sword){
      if(Math.abs(b.x+b.w/2-L2.sword.x)<36&&Math.abs(b.y+b.h-L2.sword.y)<56){
        b.hasSword=true; sfx.sword(); burst(L2.sword.x,L2.sword.y,'#cfe8ff',16);
        L2.phase='tree';
        spawnTree();
        l2Toast('Schwert! Fäll den Baum mit Leertaste!');
        acted=true;
      }
    }
    if(!acted&&L2.phase==='tree'&&L2.tree&&L2.tree.hp>0&&
       Math.abs(b.x+b.w/2-(L2.tree.x+14))<52&&b.y+b.h>GROUND-120){
      L2.tree.hp--; L2.tree.hitT=10; sfx.tree(); shake=5;
      burst(L2.tree.x+14,GROUND-60,'#8a5a2b',10);
      if(L2.tree.hp<=0){ L2.tree.falling=1; sfx.tree();
        l2Toast('Der Baum fällt!'); }
      acted=true;
    }
    if(!acted&&L2.phase==='chest'&&L2.chest&&!L2.chest.opened&&
       Math.abs(b.x-L2.chest.x)<44&&Math.abs(b.y+b.h-L2.chest.y)<50){
      L2.chest.opened=1; L2.chest.t=0; sfx.chest();
      l2Toast('Ein Ninja-Kostüm!'); acted=true;
    }
    if(!acted&&b.hasSword){ b.attackT=12; sfx.sword(); }
  }

  updateL2Enemies();
  updateL2Shots();
  updateL2Phase();
  updateCarried();
}
/* ---------------- Level 2: enemies, projectiles, phases ---------------- */
function spawnTree(){
  L2.tree={x:430,hp:3,hitT:0,falling:0,fall:0,
    slimes:[{ox:-34,oy:-96},{ox:0,oy:-120},{ox:34,oy:-96}]};
}
function spawnFight(){
  for(let i=0;i<4;i++){
    L2.enemies.push({x:640+i*70,y:GROUND-24,w:26,h:24,vx:0,vy:0,
      hp:1,shootT:60+i*30,kid:false,fight:1,dead:0,hopT:20+i*10});
  }
}
function updateL2Enemies(){
  const b=box;
  let kid=0, alive=0;
  for(const e of L2.enemies){
    if(e.dead) continue;
    if(e.kid){ kid++; continue; }
    alive++;
    /* Movement */
    if(e.fight){
      if(e.onG){ e.hopT--;
        if(e.hopT<=0){ e.vy=-7; e.vx=Math.sign(b.x-e.x)*(1.2+Math.random()); e.hopT=40+Math.random()*40; }
      }
      e.vy+=GRAV; e.x+=e.vx; e.y+=e.vy;
      e.onG=false;
      if(e.y+e.h>=GROUND){ e.y=GROUND-e.h; e.vy=0; e.onG=true; }
      if(e.x<10)e.x=10; if(e.x>W-40)e.x=W-40;
    } else {
      e.x+=e.vx;
      const p=e.plat!=null?L2.plats[e.plat]:null;
      if(p){ if(e.x<p.x)e.vx=Math.abs(e.vx); if(e.x+e.w>p.x+p.w)e.vx=-Math.abs(e.vx); }
      else { if(e.x<20)e.vx=Math.abs(e.vx); if(e.x>W-60)e.vx=-Math.abs(e.vx); }
    }
    /* Shooting */
    e.shootT--;
    if(e.shootT<=0&&(L2.phase==='jump'||L2.phase==='fight')){
      e.shootT=100+Math.random()*80;
      const dx=(b.x+b.w/2)-(e.x+e.w/2), dy=(b.y+b.h/2)-(e.y+e.h/2);
      const d=Math.hypot(dx,dy)||1;
      if(d<460&&Math.abs(dy)<90){
        L2.shots.push({x:e.x+e.w/2,y:e.y+6,vx:dx/d*3.6,vy:dy/d*3.6-1,r:6});
        tone(340,.08,'square',.06,200);
      }
    }
    /* Collision with Box */
    if(circleRect(b.x,b.y,b.w,b.h,e.x,e.y,e.w,e.h)){
      if(b.vy>1&&b.y+b.h-e.y<16){
        /* Stomp! – also works during invincibility blink */
        b.vy=-8; sfx.stomp(); shake=4;
        if(L2.phase==='jump'){ e.kid=true; burst(e.x+e.w/2,e.y,'#7ed957',10);
          l2Toast('Geschleppt! Noch '+countKid()+' von '+L2.enemies.length+' Schleimen!'); }
        else { e.dead=1; burst(e.x+e.w/2,e.y+e.h/2,'#7ed957',14); tone(200,.12,'sawtooth',.1,60); }
      } else if(b.inv<=0) hurtBox(e.x+e.w/2);
    }
    /* Sword hit */
    if(b.attackT>6&&b.hasSword&&!e.kid){
      const hx=b.facing>0?b.x+b.w:b.x-40;
      if(circleRect(hx,b.y-6,40,b.h+12,e.x,e.y,e.w,e.h)){
        e.hp--;
        if(e.hp<=0){ e.dead=1; burst(e.x+e.w/2,e.y+e.h/2,'#9dff6a',16);
          tone(240,.14,'sawtooth',.12,70); }
        else { e.vx=(b.facing)*3; hurtless(e); }
      }
    }
  }
  /* All kidnapped? */
  if(L2.phase==='jump'&&kid>=L2.enemies.length&&!L2.enemies.some(e=>e.dead)){
    L2.phase='ladder';
    L2.ladder={x:80,y:180,w:44};
    L2.swordPlat={x:30,y:180,w:170,h:14};
    L2.plats.push(L2.swordPlat);
    L2.sword={x:150,y:158};
    sfx.portal();
    l2Toast('Alle Schleime sind gefangen! Eine Leiter erscheint – klettere hoch!');
  }
  if(L2.phase==='ladder'&&box.onGround&&box.y+box.h<=184&&box.x>20&&box.x<210){
    L2.phase='sword';
    l2Toast('Da liegt ein Schwert! Nimm es mit Leertaste!');
  }
  /* Fight over? */
  if(L2.phase==='fight'&&!L2.enemies.some(e=>!e.dead&&!e.kid)){
    L2.phase='portal';
    L2.portal={x:880,y:GROUND-70,w:48,h:70,on:0};
    sfx.portal();
    l2Toast('Alle Schleime besiegt! Das Portal öffnet sich!');
  }
  if(L2.phase==='portal'&&L2.portal){
    L2.portal.on=Math.min(1,L2.portal.on+.04);
    if(L2.portal.on>=1&&circleRect(box.x,box.y,box.w,box.h,
        L2.portal.x,L2.portal.y,L2.portal.w,L2.portal.h)){
      state='portal2'; stateT=0; sfx.portal();
      burst(box.x+13,box.y+15,'#ffe066',30);
    }
  }
}
function hurtless(e){ burst(e.x+e.w/2,e.y+e.h/2,'#ffffff',5); }
function countKid(){ return L2.enemies.filter(e=>e.kid).length; }
function circleRect(cx,cy,cw,ch,rx,ry,rw,rh){
  return cx<rx+rw&&cx+cw>rx&&cy<ry+rh&&cy+ch>ry;
}
function updateL2Shots(){
  const b=box;
  for(let i=L2.shots.length-1;i>=0;i--){
    const s=L2.shots[i];
    s.x+=s.vx; s.y+=s.vy; s.vy+=.06;
    let dead=s.x<-20||s.x>W+20||s.y>GROUND+10;
    if(!dead&&b.inv<=0&&circleRect(b.x,b.y,b.w,b.h,s.x-s.r,s.y-s.r,s.r*2,s.r*2)){
      hurtBox(s.x); dead=true;
    }
    if(dead){ burst(s.x,s.y,'#7ed957',6); L2.shots.splice(i,1); }
  }
}
function updateCarried(){
  let i=0;
  for(const e of L2.enemies){
    if(!e.kid) continue;
    e.x=box.x+box.w/2-13+(i-1)*22;
    e.y=box.y-20-Math.abs(Math.sin(L2.t*.15+i))*4;
    i++;
  }
}

/* ---------------- Level 2: phase logic ---------------- */
function updateL2Phase(){
  /* Tree falls */
  if(L2.tree&&L2.tree.falling){
    L2.tree.fall=Math.min(1,L2.tree.fall+.02);
    if(L2.tree.fall>=1&&!L2.tree.landed){
      L2.tree.landed=1;
      burst(L2.tree.x+14,GROUND-30,'#8a5a2b',24);
      burst(L2.tree.x+14,GROUND-120,'#7ed957',16);
      shake=7;
      L2.chest={x:430,y:GROUND-36,opened:0,t:0};
      L2.phase='chest';
      toast('Unter dem Baum liegt eine Ninja-Truhe!');
    }
  }
  /* Ninja chest opens -> transformation */
  if(L2.phase==='chest'&&L2.chest&&L2.chest.opened){
    L2.chest.t++;
    if(L2.chest.t===36){
      box.ninja=true; box.scale=1.0;
      sfx.transform(); burst(box.x+box.w/2,box.y+10,'#9ad7ff',26);
      L2.phase='ninja'; L2.t2=0;
      toast('NINJA-BOX! Jetzt geht es in den Schleim-Kampf!');
    }
  }
  /* short delay, then fight wave */
  if(L2.phase==='ninja'){
    L2.t2++;
    if(L2.t2>55){
      spawnFight();
      L2.phase='fight';
      l2Toast('Vier wütende Schleime! Schwinge dein Schwert oder stampf sie!');
    }
  }
}
/* ---------------- Scene Level 2 ---------------- */
function drawScene2(){
  const t=L2.t;
  /* Evening sky */
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#2c2f63'); g.addColorStop(.6,'#7a4f8f'); g.addColorStop(1,'#d98a6a');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  /* Moon + stars */
  ctx.fillStyle='#fff7d9'; circle(820,84,26);
  ctx.fillStyle='#2c2f63'; circle(830,76,22);
  ctx.fillStyle='rgba(255,255,255,.8)';
  for(let i=0;i<24;i++){
    const sx=(i*137+40)%W, sy=(i*61+18)%(GROUND-180);
    const tw=.4+.6*Math.abs(Math.sin(t*.03+i));
    ctx.globalAlpha=tw; ctx.fillRect(sx,sy,2,2);
  }
  ctx.globalAlpha=1;
  /* Distant hills */
  ctx.fillStyle='#3c3566';
  ctx.beginPath(); ctx.ellipse(200,GROUND+30,340,110,0,0,7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(760,GROUND+50,380,140,0,0,7); ctx.fill();
  /* Ground */
  ctx.fillStyle='#4a7a3d'; ctx.fillRect(0,GROUND,W,H-GROUND);
  ctx.fillStyle='#3c6431'; ctx.fillRect(0,GROUND,W,6);
  /* Platforms */
  for(const p of L2.plats){
    ctx.fillStyle='#6e5a43'; rrect(p.x,p.y,p.w,p.h,4); ctx.fill();
    ctx.fillStyle='#8a7355'; ctx.fillRect(p.x,p.y,p.w,4);
    ctx.fillStyle='#57b957'; ctx.fillRect(p.x,p.y-2,p.w,3);
  }
  /* Ladder */
  if(L2.ladder) drawLadder(L2.ladder);
  /* Sword on the platform */
  if(L2.sword&&!box.hasSword) drawSwordItem(L2.sword.x,L2.sword.y);
  /* Tree */
  if(L2.tree) drawTree(L2.tree,L2.t);
  /* Chest */
  if(L2.chest) drawChest(L2.chest,L2.chest.opened);
  /* Enemies */
  for(const e of L2.enemies){
    if(e.dead) continue;
    drawSlime(e.x,e.y,e.w,e.h,{t:t,angry:!e.kid,kid:e.kid});
  }
  /* Projectile shots */
  for(const s of L2.shots){
    ctx.fillStyle='#7ed957'; circle(s.x,s.y,s.r);
    ctx.fillStyle='rgba(255,255,255,.5)'; circle(s.x-2,s.y-2,2);
  }
  /* Portal */
  drawPortal(L2.portal,t);
  /* Box */
  drawBox(box);
  drawParts();
  drawToast();
  drawHUD();
}
