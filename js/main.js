/* Box – Das Würfels-Abenteuer: main loop & state machine */
resetLevel1();           // fills L1/L2 & Box for the intro screen
state='intro';

function startGame(){ level=1; resetLevel1(); state='playing'; }

function frame(){
  stateT++;
  /* Input per state */
  if(state==='intro'){
    if(press(' ')||press('Enter')) startGame();
  } else if(state==='playing'){
    if(level===1) updateLevel1(); else if(level===2) updateLevel2(); else updateL3();
  } else if(state==='portal1'){
    if(stateT>130){ level=2; resetLevel2(); state='playing'; }
  } else if(state==='portal2'){
    if(stateT>130){ level=3; resetLevel3(); state='playing'; }
  } else if(state==='dead'){
    if(stateT>40&&(press(' ')||press('Enter'))){
      if(level===3){ resetLevel3(); } else { resetLevel2(); }
      state='playing';
    }
  } else if(state==='win3'){
    if(stateT>60&&(press('r')||press('R'))){ level=1; resetLevel1(); state='playing'; }
  }
  stepParts();

  /* Drawing */
  ctx.setTransform(1,0,0,1,0,0);
  ctx.clearRect(0,0,W,H);
  if(shake>0){
    ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
    shake*=.86; if(shake<.4)shake=0;
  }
  if(state==='intro'){ drawIntro(); }
  else if(state==='playing'){ level===1?drawScene1():level===2?drawScene2():drawScene3(); }
  else if(state==='portal1'){ drawScene1(); drawPortal1Overlay(); }
  else if(state==='portal2'){ drawScene2(); drawPortal2Overlay(); }
  else if(state==='dead'){ level===3?drawScene3():drawScene2(); drawDeadOverlay(); }
  else if(state==='win3'){ drawScene3(); drawWinOverlay(); }

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
