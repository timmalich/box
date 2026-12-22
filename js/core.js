/* Box – Das Würfels-Abenteuer: shared helpers, rendering, HUD, overlays */
const cv=document.getElementById('cv');
const ctx=cv.getContext('2d');

/* ---------------- Helpers ---------------- */
function circle(x,y,r){ ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); }
function rrect(x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}
function overlap(a,b){
  return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
}
function rand(a,b){ return a + Math.random()*(b-a); }
function toast(s,dur){ toastData = {s, t:0, dur:dur||3}; }
let toastData = null;
function burst(x,y,c,n){
  for(let i=0;i<(n||16);i++){
    const a=Math.random()*Math.PI*2, s=1+Math.random()*3.5;
    parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,t:0,life:.5+Math.random()*.5,c,r:2+Math.random()*3});
  }
}
function txt(s,x,y,size,color,align){
  ctx.font='bold '+(size||18)+"px 'Segoe UI',sans-serif";
  ctx.fillStyle=color||'#fff'; ctx.textAlign=align||'left';
  ctx.fillText(s,x,y);
}/* ---------------- Audio (Mini-Synth) ---------------- */
let AC=null;
function initAudio(){
  if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(AC&&AC.state==='suspended') AC.resume();
}
function tone(f,dur,type,vol,slide){
  if(!AC)return;
  const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain();
  o.type=type||'square'; o.frequency.setValueAtTime(f,t);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,slide),t+dur);
  g.gain.setValueAtTime(vol||.12,t);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t+dur+.02);
}
const sfx={
  jump(){tone(300,.12,'square',.08,600);},
  stomp(){tone(180,.15,'sawtooth',.12,60);},
  hurt(){tone(220,.25,'sawtooth',.14,70);},
  pop(){tone(500,.1,'triangle',.12,900);},
  chest(){tone(392,.12,'triangle',.12);setTimeout(()=>tone(523,.18,'triangle',.12),110);},
  transform(){tone(262,.5,'sawtooth',.1,1046);},
  sword(){tone(700,.08,'square',.08,1400);},
  tree(){tone(120,.2,'sawtooth',.14,50);},
  portal(){tone(440,.4,'sine',.1,880);},
  win(){[523,659,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.18,'triangle',.12),i*130));},
  lose(){[330,262,196,131].forEach((f,i)=>setTimeout(()=>tone(f,.22,'sawtooth',.1),i*160));},
};

/* ---------------- Input ---------------- */
const keys={}; let pressed={};
addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key)) e.preventDefault();
  initAudio();
  if(!keys[e.key]) pressed[e.key]=true;
  keys[e.key]=true;
});
addEventListener('keyup',e=>{ keys[e.key]=false; });
function press(k){ if(pressed[k]){ pressed[k]=false; return true; } return false; }

/* ---------------- Global game state ---------------- */
const W=960,H=540,GROUND=492,GRAV=.55;
let level=1, state='intro', stateT=0, shake=0, gT=0;
let parts=[];
let box=null;
function newBox(x,y){
  return {x,y,vx:0,vy:0,w:26,h:30,facing:1,onGround:false,
    scale:1,fat:false,ninja:false,hasSword:false,
    lives:3,inv:0,attackT:0,walkT:0,hurtT:0,swingId:0};
}
/* ---------------- Physics & collision ---------------- */
function solidsOf(){
  if(level===1) return [L1.plat];
  if(level===3) return L3.solids;
  return L2.plats;
}
function ladderOf(){
  if(level===1) return L1.ladder;
  if(level===3) return L3.ladder;
  return L2.ladder||null;
}
function moveBox(b,solids){
  const prevBottom=b.y+b.h;
  b.x+=b.vx;
  if(b.x<0)b.x=0; if(b.x+b.w>W)b.x=W-b.w;
  b.vy+=GRAV; if(b.vy>14)b.vy=14;
  b.y+=b.vy;
  b.onGround=false;
  // Ground
  if(b.y+b.h>=GROUND){ b.y=GROUND-b.h; b.vy=0; b.onGround=true; }
  // Platforms (one-way: land from above only)
  for(const p of solids){
    if(b.vy>=0 && prevBottom<=p.y+6 &&
       b.x+b.w>p.x+2 && b.x<p.x+p.w-2 &&
       b.y+b.h>=p.y && b.y+b.h<=p.y+p.h+10){
      b.y=p.y-b.h; b.vy=0; b.onGround=true;
    }
  }
}
function onLadder(b){
  const L=ladderOf(); if(!L)return false;
  return b.x+b.w>L.x+6 && b.x<L.x+L.w-6 && b.y+b.h>L.y-10 && b.y<GROUND+10;
}
function climb(b,dy){
  const L=ladderOf();
  b.vy=0;
  b.y+=dy;
  if(b.y+b.h>GROUND){ b.y=GROUND-b.h; b.onGround=true; }
  if(b.y+b.h<=L.y+4 && b.y+b.h>=L.y-14){ // reached the top
    b.y=L.y-b.h; b.onGround=true;
  }
}
/* ---------------- Drawing: characters & objects ---------------- */
function drawBox(b){
  if(b.inv>0&&Math.floor(b.inv/4)%2===0) return; // Blink while hit
  ctx.save();
  ctx.translate(b.x+b.w/2,b.y+b.h);
  ctx.scale(b.scale,b.scale);
  const w=b.w,h=b.h,f=b.facing;
  const ninja=!!b.ninja;
  const bodyTop=ninja?'#4a6482':'#ffd75e';
  const bodyC=ninja?'#3a506b':'#ffc93c';
  const bodyDk=ninja?'#2a3b50':'#eab232';
  const darkC=ninja?'#22303f':'#e0a63c';
  const lineC=ninja?'#121b26':'#9c7414';
  /* Legs */
  const step=Math.sin(b.walkT)*(Math.abs(b.vx)>.1?4:0);
  const l1=Math.max(0,step),l2=Math.max(0,-step);
  ctx.fillStyle=darkC;
  rrect(-w/2+3,-7-l1,7,7-l1+2,2); ctx.fill();
  rrect(w/2-10,-7-l2,7,7-l2+2,2); ctx.fill();
  /* Feet */
  ctx.fillStyle=lineC;
  rrect(-w/2+2,-4-l1,9,4,2); ctx.fill();
  rrect(w/2-11,-4-l2,9,4,2); ctx.fill();
  /* Body with gradient + outline */
  const g=ctx.createLinearGradient(0,-h,0,-4);
  g.addColorStop(0,bodyTop); g.addColorStop(.55,bodyC); g.addColorStop(1,bodyDk);
  ctx.fillStyle=g;
  rrect(-w/2,-h,w,h-5,5); ctx.fill();
  ctx.strokeStyle=lineC; ctx.lineWidth=2;
  rrect(-w/2,-h,w,h-5,5); ctx.stroke();
  /* Shine stripe */
  ctx.fillStyle='rgba(255,255,255,.28)';
  rrect(-w/2+3,-h+3,5,9,2.5); ctx.fill();
  /* Belly (Fat-Box or Ninja belly) */
  if(b.fat||b.ninja){
    ctx.fillStyle=ninja?'#4d6884':'#ffe08a';
    ctx.beginPath(); ctx.ellipse(0,-9,w*.42,h*.28,0,0,7); ctx.fill();
    ctx.strokeStyle='rgba(90,60,10,.3)'; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.ellipse(0,-9,w*.42,h*.28,0,0,7); ctx.stroke();
  }
  /* Arms with hands */
  const armSwing=Math.sin(b.walkT)*3;
  ctx.fillStyle=darkC;
  rrect(-w/2-5,-h+12+armSwing,5,11,2.5); ctx.fill();
  rrect(w/2,-h+12-armSwing,5,11,2.5); ctx.fill();
  ctx.fillStyle=bodyDk;
  circle(-w/2-2.5,-h+24+armSwing,2.6);
  circle(w/2+2.5,-h+24-armSwing,2.6);
  /* Eyes */
  const ex=f*3;
  ctx.fillStyle='#fff';
  ctx.beginPath(); ctx.arc(-6+ex,-h+10,4.6,0,7); ctx.arc(6+ex,-h+10,4.6,0,7); ctx.fill();
  ctx.fillStyle='#222';
  ctx.beginPath(); ctx.arc(-6+ex+f*1.5,-h+10,2.2,0,7); ctx.arc(6+ex+f*1.5,-h+10,2.2,0,7); ctx.fill();
  ctx.fillStyle='#fff';
  ctx.beginPath(); ctx.arc(-6.9+ex+f*1.5,-h+9,1,0,7); ctx.arc(5.1+ex+f*1.5,-h+9,1,0,7); ctx.fill();
  /* Cheek */
  ctx.fillStyle='rgba(255,110,110,.3)';
  circle(-9,-h+15,2.3); circle(9,-h+15,2.3);
  /* Mouth */
  ctx.strokeStyle=ninja?'#0f1720':'#7a4a12'; ctx.lineWidth=2; ctx.lineCap='round';
  ctx.beginPath();
  if(ninja){ ctx.moveTo(-4+ex,-h+19); ctx.lineTo(5+ex,-h+19); }
  else if(b.fat){ ctx.arc(ex,-h+16,5.5,.15,Math.PI-.15); }
  else { ctx.arc(ex,-h+17,4.5,.2,Math.PI-.2); }
  ctx.stroke();
  /* Ninja headband with waving tails */
  if(ninja){
    const fl=Math.sin(b.walkT*1.2)*2;
    ctx.fillStyle='#e74c3c';
    ctx.fillRect(-w/2,-h+3,w,5);
    ctx.fillStyle='rgba(255,255,255,.25)';
    ctx.fillRect(-w/2,-h+3,w,1.6);
    ctx.fillStyle='#e74c3c';
    ctx.beginPath();
    ctx.moveTo(-w/2+1,-h+4);
    ctx.quadraticCurveTo(-w/2-8,-h+1+fl,-w/2-11,-h+7+fl);
    ctx.quadraticCurveTo(-w/2-6,-h+9+fl,-w/2+1,-h+8);
    ctx.closePath(); ctx.fill();
  }
  /* Sword */
  if(b.hasSword){
    ctx.save();
    ctx.translate(w/2+2,-h+16);
    if(b.attackT>0) ctx.rotate(-1.6+(12-b.attackT)/12*2.6);
    ctx.fillStyle='#8a5a2b'; ctx.fillRect(-2,-2,4,10);       // Handle
    ctx.fillStyle='#6e4520'; ctx.fillRect(-2,1,4,2);         // Grip wrap
    ctx.fillStyle='#cfe8ff';
    ctx.beginPath();
    ctx.moveTo(-2.5,-2); ctx.lineTo(2.5,-2); ctx.lineTo(1.5,-26); ctx.lineTo(-1.5,-26);
    ctx.closePath(); ctx.fill();                              // Blade
    ctx.strokeStyle='#9db8d2'; ctx.lineWidth=1; ctx.stroke(); // Blade outline
    ctx.strokeStyle='rgba(255,255,255,.8)';
    ctx.beginPath(); ctx.moveTo(-.8,-5); ctx.lineTo(.3,-23); ctx.stroke(); // Shine
    ctx.fillStyle='#ffd23f'; ctx.fillRect(-5,-4,10,3);        // Crossguard
    ctx.restore();
  }
  ctx.restore();
}
function drawSlime(x,y,w,h,opts){
  opts=opts||{};
  const t=opts.t||0;
  const wob=Math.sin(t*.12)*1.5;
  ctx.fillStyle=opts.kid?'#9be07e':'#6fcf4f';
  ctx.beginPath();
  ctx.moveTo(x,y+h);
  ctx.quadraticCurveTo(x-4,y+h*.25,x+w*.22,y+5+wob);
  ctx.quadraticCurveTo(x+w*.5,y-7+wob,x+w-w*.22,y+5-wob);
  ctx.quadraticCurveTo(x+w+4,y+h*.25,x+w,y+h);
  ctx.closePath(); ctx.fill();
  /* Shine */
  ctx.fillStyle='rgba(255,255,255,.35)';
  ctx.beginPath(); ctx.ellipse(x+w*.3,y+h*.35,4,2.5,-.5,0,7); ctx.fill();
  /* Eyes */
  const ey=y+h*.42;
  ctx.fillStyle='#fff';
  ctx.beginPath(); ctx.arc(x+w*.32,ey,4,0,7); ctx.arc(x+w*.68,ey,4,0,7); ctx.fill();
  ctx.fillStyle='#1c3a12';
  if(opts.kid){ /* dazed: X eyes */
    ctx.strokeStyle='#1c3a12'; ctx.lineWidth=1.6;
    for(const cx of [x+w*.32,x+w*.68]){
      ctx.beginPath();
      ctx.moveTo(cx-2.4,ey-2.4); ctx.lineTo(cx+2.4,ey+2.4);
      ctx.moveTo(cx+2.4,ey-2.4); ctx.lineTo(cx-2.4,ey+2.4);
      ctx.stroke();
    }
  } else {
    const lk=opts.look||0;
    ctx.beginPath(); ctx.arc(x+w*.32+lk,ey,2,0,7); ctx.arc(x+w*.68+lk,ey,2,0,7); ctx.fill();
    if(opts.angry){
      ctx.strokeStyle='#1c3a12'; ctx.lineWidth=2;
      ctx.beginPath();
      ctx.moveTo(x+w*.18,ey-7); ctx.lineTo(x+w*.42,ey-4);
      ctx.moveTo(x+w*.82,ey-7); ctx.lineTo(x+w*.58,ey-4);
      ctx.stroke();
    }
  }
  /* Mouth */
  ctx.strokeStyle='#1c3a12'; ctx.lineWidth=1.5;
  ctx.beginPath();
  if(opts.angry) ctx.arc(x+w*.5,y+h*.78,3.5,Math.PI+.3,-.3);
  else ctx.arc(x+w*.5,y+h*.62,3.5,.3,Math.PI-.3);
  ctx.stroke();
}
function drawLadder(L){
  ctx.strokeStyle='#a86d2e'; ctx.lineWidth=5; ctx.lineCap='round';
  ctx.beginPath();
  ctx.moveTo(L.x+6,L.y); ctx.lineTo(L.x+6,GROUND);
  ctx.moveTo(L.x+L.w-6,L.y); ctx.lineTo(L.x+L.w-6,GROUND);
  ctx.stroke();
  ctx.strokeStyle='#c98a3f'; ctx.lineWidth=4;
  for(let y=L.y+14;y<GROUND-6;y+=22){
    ctx.beginPath(); ctx.moveTo(L.x+6,y); ctx.lineTo(L.x+L.w-6,y); ctx.stroke();
  }
}
function drawChest(ch,open){
  const x=ch.x-19,y=ch.y,w=38,h=32;
  ctx.save();
  /* Shadow */
  ctx.fillStyle='rgba(0,0,0,.18)';
  ctx.beginPath(); ctx.ellipse(x+w/2,y+h+3,w*.55,4,0,0,7); ctx.fill();
  /* Chest box with wood gradient */
  const wg=ctx.createLinearGradient(0,y+10,0,y+h);
  wg.addColorStop(0,'#a06a34'); wg.addColorStop(.5,'#8a5a2b'); wg.addColorStop(1,'#6e4520');
  ctx.fillStyle=wg;
  rrect(x,y+10,w,h-10,3); ctx.fill();
  /* Plank seams */
  ctx.strokeStyle='rgba(60,35,20,.5)'; ctx.lineWidth=1;
  for(let i=1;i<4;i++){
    ctx.beginPath(); ctx.moveTo(x+i*w/4,y+12); ctx.lineTo(x+i*w/4,y+h); ctx.stroke();
  }
  /* Wood grain */
  ctx.strokeStyle='rgba(255,220,170,.15)';
  ctx.beginPath();
  ctx.moveTo(x+5,y+18); ctx.quadraticCurveTo(x+w/2,y+15,x+w-5,y+18);
  ctx.moveTo(x+7,y+25); ctx.quadraticCurveTo(x+w/2,y+22,x+w-7,y+25);
  ctx.stroke();
  /* Bottom strip */
  ctx.fillStyle='#5c3a1c';
  rrect(x-1,y+h-6,w+2,6,2); ctx.fill();
  /* Lid */
  const lidG=ctx.createLinearGradient(0,open?y-10:y,0,open?y+6:y+14);
  lidG.addColorStop(0,'#b57a3d'); lidG.addColorStop(1,'#8a5a2b');
  ctx.fillStyle=lidG;
  if(open){ rrect(x-3,y-10,w+6,15,4); ctx.fill();
    ctx.fillStyle='#5c3a1c'; rrect(x+2,y-8,w-4,8,3); ctx.fill();
  } else { rrect(x-2,y,w+4,14,5); ctx.fill();
    /* Lid edge */
    ctx.strokeStyle='rgba(60,35,20,.45)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(x+2,y+7); ctx.lineTo(x+w+2,y+7); ctx.stroke();
  }
  /* Outlines */
  ctx.strokeStyle='#5c3a1c'; ctx.lineWidth=1.2;
  rrect(x-2,y,w+4,14,5); ctx.stroke();
  rrect(x,y+10,w,h-10,3); ctx.stroke();
  /* Metal bands */
  ctx.fillStyle='#d9a441';
  ctx.fillRect(x+4,y+8,5,h-8);
  ctx.fillRect(x+w-9,y+8,5,h-8);
  ctx.fillStyle='#b8860b';
  ctx.fillRect(x+4,y+8,5,2); ctx.fillRect(x+w-9,y+8,5,2);
  /* Rivets */
  ctx.fillStyle='#ffe9a8';
  circle(x+6.5,y+14,1); circle(x+6.5,y+h-6,1);
  circle(x+w-6.5,y+14,1); circle(x+w-6.5,y+h-6,1);
  /* Lock with keyhole */
  ctx.fillStyle='#ffd23f';
  rrect(x+w/2-4,y+6,8,12,2); ctx.fill();
  ctx.strokeStyle='#b8860b'; ctx.lineWidth=1;
  rrect(x+w/2-4,y+6,8,12,2); ctx.stroke();
  ctx.fillStyle='#6e4520';
  circle(x+w/2,y+10,1.2);
  ctx.fillRect(x+w/2-1,y+11,2,5);
  /* Glow + light rays */
  if(open){
    const pulse=.4+.2*Math.sin(L2.t*.2);
    ctx.fillStyle='rgba(255,230,120,'+pulse+')';
    ctx.beginPath(); ctx.ellipse(x+w/2,y+6,22,12,0,0,7); ctx.fill();
    ctx.strokeStyle='rgba(255,240,160,'+(pulse*.8)+')'; ctx.lineWidth=2; ctx.lineCap='round';
    for(let i=0;i<5;i++){
      const a=-Math.PI/2+(i-2)*.42;
      const r2=26+Math.sin(L2.t*.15+i)*3;
      ctx.beginPath();
      ctx.moveTo(x+w/2+Math.cos(a)*7,y+4+Math.sin(a)*7);
      ctx.lineTo(x+w/2+Math.cos(a)*r2,y+4+Math.sin(a)*r2);
      ctx.stroke();
    }
  }
  ctx.restore();
}
function drawPortal(p,t){
  if(!p||p.on<=0) return;
  const cx=p.x+p.w/2, cy=p.y+p.h/2;
  ctx.save();
  ctx.globalAlpha=Math.min(1,p.on);
  const g=ctx.createRadialGradient(cx,cy,4,cx,cy,p.w*.9);
  g.addColorStop(0,'#fff'); g.addColorStop(.4,'#b06cff'); g.addColorStop(1,'rgba(80,20,140,0)');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.ellipse(cx,cy,p.w*.62,p.h*.62,0,0,7); ctx.fill();
  ctx.strokeStyle='#e0b0ff'; ctx.lineWidth=3;
  for(let i=0;i<3;i++){
    const a=t*.05+i*2.1;
    ctx.beginPath();
    ctx.ellipse(cx,cy,p.w*.45-i*4,p.h*.45-i*4,0,a,a+2.2);
    ctx.stroke();
  }
  ctx.restore();
}
function drawSwordItem(x,y){
  ctx.save();
  ctx.translate(x,y); ctx.rotate(-.25);
  ctx.fillStyle='#8a5a2b'; ctx.fillRect(-2,0,4,9);
  ctx.fillStyle='#cfe8ff';
  ctx.beginPath();
  ctx.moveTo(-2.5,0); ctx.lineTo(2.5,0); ctx.lineTo(1.5,-22); ctx.lineTo(-1.5,-22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#ffd23f'; ctx.fillRect(-5,-2,10,3);
  ctx.restore();
}
function drawTree(tr,tNow){
  ctx.save();
  const bx=tr.x+14;
  if(tr.falling){
    ctx.translate(bx,GROUND);
    ctx.rotate(tr.fall*tr.fall*Math.PI/2);
    ctx.translate(-bx,-GROUND);
  }
  /* Trunk */
  ctx.fillStyle='#8a5a2b';
  rrect(bx-11,GROUND-160,22,160,6); ctx.fill();
  ctx.fillStyle='#6e4520';
  ctx.fillRect(bx-4,GROUND-150,4,130);
  /* Crown */
  ctx.fillStyle='#3f9e3f';
  ctx.beginPath();
  ctx.arc(bx,GROUND-178,42,0,7);
  ctx.arc(bx-38,GROUND-150,30,0,7);
  ctx.arc(bx+38,GROUND-150,30,0,7);
  ctx.fill();
  ctx.fillStyle='#57b957';
  ctx.beginPath(); ctx.arc(bx-10,GROUND-186,22,0,7); ctx.fill();
  /* Slime balls in the tree */
  if(!tr.falling && tr.slimes){
    for(const s of tr.slimes){
      drawSlime(bx+s.ox-11,GROUND+s.oy-9,22,18,{t:tr.hitT?(tNow||0):0});
    }
  }
  /* Hit flash */
  if(tr.hitT>0){ tr.hitT--;
    ctx.fillStyle='rgba(255,255,255,'+(tr.hitT/10*.5)+')';
    rrect(bx-14,GROUND-165,28,165,8); ctx.fill();
  }
  ctx.restore();
}
/* ---------------- Particles & toast ---------------- */
function stepParts(){
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];
    p.x+=p.vx; p.y+=p.vy; p.vy+=.12; p.t+=1/60;
    if(p.t>p.life) parts.splice(i,1);
  }
}
function drawParts(){
  for(const p of parts){
    ctx.globalAlpha=Math.max(0,1-p.t/p.life);
    ctx.fillStyle=p.c;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill();
  }
  ctx.globalAlpha=1;
}
function drawToast(){
  if(!toastData) return;
  toastData.t+=1/60;
  if(toastData.t>toastData.dur){ toastData=null; return; }
  const a=Math.min(1,Math.min(toastData.t*4,(toastData.dur-toastData.t)*3));
  ctx.save();
  ctx.globalAlpha=a;
  ctx.font='bold 17px "Segoe UI",sans-serif';
  const w=ctx.measureText(toastData.s).width+36;
  ctx.fillStyle='rgba(15,15,30,.82)';
  rrect(W/2-w/2,58,w,36,10); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.25)'; ctx.lineWidth=1.5;
  rrect(W/2-w/2,58,w,36,10); ctx.stroke();
  ctx.fillStyle='#ffe9a8'; ctx.textAlign='center';
  ctx.fillText(toastData.s,W/2,82);
  ctx.restore();
}
/* ---------------- HUD ---------------- */
function drawHUD(){
  ctx.save();
  ctx.font='bold 16px "Segoe UI",sans-serif';
  ctx.textAlign='left';
  ctx.fillStyle='rgba(10,10,25,.55)';
  const hudW=level===1?120:(level===2?330:700);
  rrect(12,12,hudW,32,9); ctx.fill();
  ctx.fillStyle='#fff';
  ctx.fillText(level===1?'Level 1 · Die Leiter':level===2?'Level 2 · Ninja-Box':'Level 3 · Die grüne Welt',24,34);
  if(level===2){
    /* Lives as hearts */
    for(let i=0;i<3;i++){
      ctx.fillStyle=i<box.lives?'#ff5b6e':'rgba(255,255,255,.2)';
      const hx=190+i*24, hy=22;
      ctx.beginPath();
      ctx.moveTo(hx,hy+5);
      ctx.bezierCurveTo(hx-8,hy-3,hx-2,hy-9,hx,hy-3);
      ctx.bezierCurveTo(hx+2,hy-9,hx+8,hy-3,hx,hy+5);
      ctx.fill();
    }
    /* Sword indicator */
    if(box.hasSword){
      ctx.fillStyle='#cfe8ff';
      ctx.fillRect(272,18,3,16);
      ctx.fillStyle='#ffd23f'; ctx.fillRect(268,32,11,3);
      txt('Schwert',288,32,13,'#cfe8ff');
    }
    /* Kidnap progress */
    if(L2.phase==='jump'){
      const k=L2.enemies.filter(e=>e.kid).length;
      txt('Schleime geschleppt: '+k+'/'+L2.enemies.length,300,32,13,'#9be07e');
    }
  } else if(level===3){
    /* Lives as hearts (display up to 5) */
    for(let i=0;i<5;i++){
      drawHeart(238+i*22,24,7,i<box.lives?'#ff5b6e':'rgba(255,255,255,.2)');
    }
    /* Shuriken stars */
    txt('✦ '+L3.stars,356,33,14,'#ffe066');
    /* Coins */
    txt('● '+L3.coins,418,33,14,'#ffd23f');
    /* Totem */
    if(L3.hasTotem)
      txt(L3.totemUsed?'Totem (weg)':'Totem ✓',478,33,13,L3.totemUsed?'rgba(255,255,255,.4)':'#7cf7d4');
    /* Hunger bar (world area) */
    if(L3.area==='world'){
      const hg=Math.min(1,L3.hunger/170);
      ctx.fillStyle='rgba(255,255,255,.18)'; rrect(585,18,100,10,5); ctx.fill();
      ctx.fillStyle=hg>=1?'#ff5b6e':'#ffb84d'; rrect(585,18,Math.max(2,100*hg),10,5); ctx.fill();
      txt('Hunger',585,42,11,'#ffe9a8');
    }
  }
  ctx.restore();
}
/* ---------------- Overlays / Screens ---------------- */
function dim(a){ ctx.fillStyle='rgba(10,10,25,'+a+')'; ctx.fillRect(0,0,W,H); }
function drawIntro(){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#1b1e4b'); g.addColorStop(1,'#5a3d7a');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(255,255,255,.7)';
  for(let i=0;i<40;i++){
    const sx=(i*97+31)%W, sy=(i*53+11)%H;
    ctx.globalAlpha=.3+.5*Math.abs(Math.sin(i*1.7+L2.t*.04));
    ctx.fillRect(sx,sy,2,2);
  }
  ctx.globalAlpha=1;
  /* Ground */
  ctx.fillStyle='#3c6431'; ctx.fillRect(0,H-60,W,60);
  /* Box as preview */
  const b0={x:0,y:0,w:26,h:30,scale:1,fat:true,ninja:false,hasSword:false,
    inv:0,attackT:0,walkT:L2.t*.1,facing:1,vx:1};
  ctx.save();
  ctx.translate(W/2-13*1.5,H-60-30*1.5);
  ctx.scale(1.5,1.5);
  drawBox(b0);
  ctx.restore();
  /* Title */
  ctx.textAlign='center';
  ctx.font='bold 74px "Segoe UI",sans-serif';
  ctx.fillStyle='#00000055'; ctx.fillText('B O X',W/2+4,164);
  ctx.fillStyle='#ffc93c'; ctx.fillText('B O X',W/2,160);
  ctx.font='bold 22px "Segoe UI",sans-serif';
  ctx.fillStyle='#ffe9a8';
  ctx.fillText('Ein Würfels-Abenteuer in drei Leveln',W/2,200);
  ctx.font='16px "Segoe UI",sans-serif';
  ctx.fillStyle='#cfd6ff';
  ctx.fillText('← →  Laufen      ↑ / Leertaste  Springen & Aktionen',W/2,250);
  ctx.fillText('Auf Schleime springen, Truhen öffnen, sich verwandeln!',W/2,278);
  if(Math.floor(L2.t/30)%2===0){
    ctx.font='bold 24px "Segoe UI",sans-serif';
    ctx.fillStyle='#9dff6a';
    ctx.fillText('Drücke LEERTASTE zum Starten',W/2,340);
  }
  L2.t++;
}
function drawPortal1Overlay(){
  dim(Math.min(.75,stateT/40*.75));
  if(stateT>20){
    ctx.textAlign='center';
    ctx.font='bold 44px "Segoe UI",sans-serif';
    ctx.fillStyle='#ffe066'; ctx.fillText('Level 1 geschafft!',W/2,H/2-20);
    ctx.font='bold 20px "Segoe UI",sans-serif';
    ctx.fillStyle='#cfd6ff'; ctx.fillText('Level 2: Fat-Box wird Ninja-Box …',W/2,H/2+22);
  }
}
function drawPortal2Overlay(){
  dim(Math.min(.75,stateT/40*.75));
  if(stateT>20){
    ctx.textAlign='center';
    ctx.font='bold 44px "Segoe UI",sans-serif';
    ctx.fillStyle='#ffe066'; ctx.fillText('Level 2 geschafft!',W/2,H/2-20);
    ctx.font='bold 20px "Segoe UI",sans-serif';
    ctx.fillStyle='#cfd6ff'; ctx.fillText('Level 3: Klotzi wird gerettet …',W/2,H/2+22);
  }
}
function drawDeadOverlay(){
  dim(.7);
  ctx.textAlign='center';
  ctx.font='bold 46px "Segoe UI",sans-serif';
  ctx.fillStyle='#ff5b6e'; ctx.fillText('Oje! Box ist erledigt …',W/2,H/2-30);
  ctx.font='bold 20px "Segoe UI",sans-serif';
  ctx.fillStyle='#fff';
  if(stateT>30&&Math.floor(stateT/30)%2===0)
    ctx.fillText('Leertaste = Level '+(level===3?3:2)+' nochmal von vorn',W/2,H/2+20);
}
function drawWinOverlay(){
  dim(.65);
  ctx.textAlign='center';
  ctx.font='bold 50px "Segoe UI",sans-serif';
  ctx.fillStyle='#ffe066'; ctx.fillText('Geschafft!',W/2,H/2-60);
  ctx.font='bold 24px "Segoe UI",sans-serif';
  ctx.fillStyle='#fff';
  ctx.fillText('Level '+level+' gemeistert – Box ist die Ninja-Legende!',W/2,H/2-10);
  ctx.font='17px "Segoe UI",sans-serif';
  ctx.fillStyle='#9be07e';
  ctx.fillText('Danke fürs Spielen! 🎉',W/2,H/2+30);
  if(stateT>40&&Math.floor(stateT/30)%2===0){
    ctx.font='bold 20px "Segoe UI",sans-serif';
    ctx.fillStyle='#cfd6ff';
    ctx.fillText('R = nochmal von vorn',W/2,H/2+70);
  }
}
