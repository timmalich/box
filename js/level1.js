/* Box – Das Würfels-Abenteuer: Level 1 */
/* ---------------- Level 1: Layout ---------------- */
const L1={
  plat:{x:200,y:268,w:620,h:16},
  ladder:{x:296,y:268,w:46},
  ball:null, chest:null, mask:null, portal:null,
  stage:'go', // go -> squash -> chest -> mask -> transform -> fat -> portal
  t:0
};
function resetLevel1(){
  L1.stage='go'; L1.t=0;
  L1.ball={x:560,y:L1.plat.y-24,r:24,vy:0,squash:0};
  L1.chest={x:640,y:L1.plat.y,opened:0};
  L1.mask={x:0,y:0,fly:0};
  L1.portal={x:760,y:L1.plat.y-64,w:48,h:64,on:0};
  box=newBox(80,GROUND-30); box.lives=3;
  parts=[]; toast('Level 1: Klettere die Leiter hoch!');
}

/* ---------------- Level 1 update ---------------- */
function updateLevel1(){
  const b=box, L1s=L1;
  L1s.t++;
  const actKey=pressed[' ']||pressed['ArrowUp']; // Space/Up: action OR jump
  // Movement
  let mx=0;
  if(keys['ArrowLeft'])mx=-1; if(keys['ArrowRight'])mx=1;
  b.facing=mx||b.facing;
  const climbing=onLadder(b)&&(keys['ArrowUp']||keys['ArrowDown']);
  if(climbing){
    b.vx=0;
    climb(b, keys['ArrowUp']?-2.4:2.4);
    if(press('ArrowUp')&&b.y+b.h<=L1s.plat.y+2){ b.y=L1s.plat.y-b.h; }
  } else {
    b.vx=mx*2.7;
    if((press('ArrowUp')||press(' '))&&b.onGround){ b.vy=-10.5; sfx.jump(); }
    moveBox(b,solidsOf());
  }
  if(Math.abs(b.vx)>.1&&b.onGround)b.walkT+=.25; else b.walkT=0;

  // Slime ball
  const ball=L1s.ball;
  if(ball&&!ball.gone){
    if(ball.squash>0){
      ball.squash+=.12;
      if(ball.squash>1&&!L1s.chest.risen){
        L1s.chest.risen=1; sfx.pop();
        burst(ball.x,ball.y,'#7ed957',18);
      }
      if(ball.squash>1.6)ball.gone=true;
    } else if(L1s.stage==='go'){
      // Landing on the ball?
      if(b.vy>0&&b.x+b.w>ball.x-ball.r&&b.x<ball.x+ball.r&&
         b.y+b.h>=ball.y-ball.r-6&&b.y+b.h<=ball.y+10){
        ball.squash=.01; b.vy=-8; sfx.stomp(); shake=6;
        L1s.stage='squash';
        toast('Zack! Der Schleimball ist platt – eine Truhe erscheint!');
      }
    }
  }
  // Chest
  const ch=L1s.chest;
  if(ch.risen){
    ch.y+= (L1s.plat.y-34-ch.y)*.15;
    if(L1s.stage==='squash'&&ch.y<=L1s.plat.y-33){ L1s.stage='chest'; }
    if(L1s.stage==='chest'&&actKey&&Math.abs(b.x-ch.x)<40&&Math.abs(b.y+b.h-ch.y)<50){
      ch.opened=1; sfx.chest(); L1s.stage='mask';
      L1s.mask.x=ch.x; L1s.mask.y=ch.y-20;
      toast('Eine Maske!');
    }
  }
  // Mask flies to Box
  if(L1s.stage==='mask'){
    const m=L1s.mask;
    m.fly+=.05;
    m.x+= (b.x+b.w/2-m.x)*.12;
    m.y+= (b.y+6-m.y)*.12;
    if(m.fly>1.4){
      L1s.stage='transform'; L1s.t2=0; sfx.transform();
      burst(b.x+b.w/2,b.y+10,'#fff',24);
    }
  }
  // Transform into Fat-Box
  if(L1s.stage==='transform'){
    L1s.t2++;
    b.scale=1+(0.1*Math.min(1,L1s.t2/30));
    if(L1s.t2>34){
      b.scale=1.1; b.fat=true;
      L1s.stage='fat';
      toast('FAT-BOX! Und am Ende des Weges öffnet sich ein Portal…');
    }
  }
  // Portal appears
  if(L1s.stage==='fat'){
    const p=L1s.portal;
    p.on+=.04; if(p.on>1)p.on=1;
    if(p.on>=1&&overlap(b,p)){
      state='portal1'; stateT=0; sfx.portal();
    }
  }
  // No falling into the void possible (ground is filled)
}
/* ---------------- Scene Level 1 ---------------- */
function drawScene1(){
  const t=L1.t;
  /* Sky */
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#7ec8ff'); g.addColorStop(1,'#dff2ff');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  /* Sun */
  ctx.fillStyle='#ffe066'; circle(850,80,36);
  ctx.fillStyle='rgba(255,224,102,.3)'; circle(850,80,50);
  /* Clouds */
  ctx.fillStyle='rgba(255,255,255,.85)';
  for(let i=0;i<3;i++){
    const cx=((t*.3+i*340)%(W+160))-80, cy=60+i*46;
    ctx.beginPath();
    ctx.arc(cx,cy,20,0,7); ctx.arc(cx+22,cy-8,16,0,7); ctx.arc(cx+42,cy,18,0,7);
    ctx.fill();
  }
  /* Hills */
  ctx.fillStyle='#8fd07a';
  ctx.beginPath(); ctx.ellipse(180,GROUND+40,300,120,0,0,7); ctx.fill();
  ctx.fillStyle='#7bc268';
  ctx.beginPath(); ctx.ellipse(760,GROUND+60,360,140,0,0,7); ctx.fill();
  /* Ground */
  ctx.fillStyle='#5aa348'; ctx.fillRect(0,GROUND,W,H-GROUND);
  ctx.fillStyle='#4c8f3d'; ctx.fillRect(0,GROUND,W,6);
  /* Platform */
  ctx.fillStyle='#a86d2e'; rrect(L1.plat.x,L1.plat.y,L1.plat.w,L1.plat.h,4); ctx.fill();
  ctx.fillStyle='#c98a3f'; ctx.fillRect(L1.plat.x,L1.plat.y,L1.plat.w,4);
  /* Ladder */
  drawLadder(L1.ladder);
  /* Slime ball – same slime as in Level 2 */
  const ball=L1.ball;
  if(ball&&!ball.gone){
    const sq=ball.squash;
    const sy=1-Math.min(1,sq)*.75, sx=1+Math.min(1,sq)*.45;
    const bw=46*sx, bh=34*sy;
    drawSlime(ball.x-bw/2, L1.plat.y-bh, bw, bh, {t:L1.t, angry:true});
  }
  /* Chest */
  if(L1.chest.risen) drawChest(L1.chest,L1.chest.opened);
  /* Mask */
  if(L1.stage==='mask'){
    const m=L1.mask;
    ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.ellipse(m.x,m.y,13,16,0,0,7); ctx.fill();
    ctx.fillStyle='#222';
    ctx.beginPath(); ctx.arc(m.x-5,m.y-3,3,0,7); ctx.arc(m.x+5,m.y-3,3,0,7); ctx.fill();
    ctx.strokeStyle='#222'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(m.x,m.y+6,4,.3,Math.PI-.3); ctx.stroke();
  }
  /* Portal */
  drawPortal(L1.portal,t);
  /* Box */
  drawBox(box);
  drawParts();
  drawToast();
  drawHUD();
}
