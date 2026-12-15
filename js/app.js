// NEKO BEAT! - main loop, input, promo export, test hook
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
// ----- autopro / shot / cover runtime -----
const demo={S:null,t0:performance.now(),audio:false,at0:0,lastT:0,bus:null};
function demoT(){if(SHOT)return SHOT_T[SHOT];if(demo.audio)return AC.currentTime-demo.at0;return(performance.now()-demo.t0)/1000;}
function demoRestart(withAudio){demo.S=null;demo.lastT=0;demo.t0=performance.now();
  if(withAudio){ensureAudio();if(demo.bus)demo.bus.disconnect();demo.bus=AC.createGain();demo.bus.connect(BUS);demo.at0=AC.currentTime+.15;demoAudio(AC,demo.bus,demo.at0);demo.audio=true;}}
let coverS=null,coverLast=0;

function frame(){
  requestAnimationFrame(frame);
  if(RENDER)return;
  resize();const c=CTX;c.setTransform(DPR*KS,0,0,DPR*KS,0,0);UI=[];
  const now=performance.now(),dt=Math.min(.1,(now-lastNow)/1000);lastNow=now;
  if(COVER){const T=(now/1000)%4;if(!coverS||T<coverLast)coverS=newCoverSim();coverLast=T;drawCoverAt(c,W,H,T,coverS);return;}
  if(AUTO){let T=demoT();if(!SHOT&&T>15.4){demoRestart(demo.audio);T=demoT();}if(!demo.S||T<demo.lastT)demo.S=newDemoSim();demo.lastT=T;drawDemoAt(c,W,H,T,demo.S);
    if(!SHOT&&!demo.audio)otext1(c,tx('sound'),W-14,H-16,16,'#fff',LF,'right');return;}
  if(state==='title'||state==='select'){pumpMenu();menuP=clamp(menuP+(menuTarget?1:-1)*dt/.5);drawMenu(c,W,H,menuT(),eIO(menuP),{...menuOpts(),title:state==='title'});return;}
  if(state==='game'&&G){
    if(G.tut){drawGame(c,lay(W,H,false),G.S,0,{hud:true,live:false});drawTutorial(c);return;}
    let T=gameT();const prac=G.prac!=null;
    if(G.frz!=null)T=G.frz;else if(G.prac===0&&!G.paused){const g=G.C.tg.find(g=>!g.j);if(g&&T>=g.t)T=G.frz=g.t;}
    if(!G.paused){advance(G.S,T);G.prac===0?pumpStop(T):pumpGame();if(prac){if(T>G.C.end+.35){pracNext();return;}}else if(!G.res){if(!G.endless&&T>G.C.end+.5)finish();else if(G.endless&&G.S.gauge<=0&&T>G.C.t0+G.C.bar*7)finish();}}
    drawGame(c,lay(W,H,false),G.S,T,{hud:true,live:!G.res,prac});
    if(prac)drawPractice(c,lay(W,H,false),T);
    if(!G.paused)drawToast(c);
    if(G.res)drawResult(c,now/1000);else if(G.paused)drawPause(c);
  }
}
function onDown(x,y){
  if(COVER||RENDER)return;
  if(AUTO){demoRestart(true);return;}
  for(let i=UI.length-1;i>=0;i--){const b=UI[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){b.fn();return;}}
  if(state==='title')toSelect();
  else if(state==='game'){tapGame();}
}
cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.focus();const r=cv.getBoundingClientRect();onDown((e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H);});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{
  if(e.repeat)return;const k=e.code,act=k==='Space'||k==='Enter'||k==='KeyZ'||k==='KeyX'||k==='NumpadEnter';
  if(act||k.startsWith('Arrow'))e.preventDefault();
  if(COVER||RENDER)return;
  if(AUTO){if(act||k==='KeyR')demoRestart(true);return;}
  if(k==='Escape'||k==='KeyP'){if(state==='game'&&G&&G.tut)quitGame();else if(state==='game'&&G&&!G.res)togglePause();else if(state==='select'){state='title';menuTarget=0;}return;}
  if(state==='title'){if(act)toSelect();}
  else if(state==='select'){if(k==='ArrowLeft'){sel=Math.max(0,sel-1);click();}if(k==='ArrowRight'){sel=Math.min(menuList().length-1,sel+1);click();}if(k==='ArrowUp'||k==='ArrowDown'){gameMode=gameMode==='stage'?'endless':'stage';click();}if(act)playSel();}
  else if(state==='game'&&G){if(G.tut){if(act)startPractice(0);}else if(G.res){if(act)startGame(true);else if(k==='Backspace')quitGame();}else if(G.paused){if(act)togglePause();}else if(act)tapGame();}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='game'&&G&&!G.paused&&!G.res)togglePause();});

// ----- frame export for the capture server -----
async function fontsReady(){try{await Promise.race([Promise.all([document.fonts.load('80px "Lilita One"'),document.fonts.load('800 30px "M PLUS Rounded 1c"')]),new Promise(r=>setTimeout(r,5000))]);}catch(e){}}
async function exportAll(){
  const want=RENDER.split(','),has=x=>want.includes(x)||want.includes('all');
  const post=async(f,b)=>{const r=await fetch('/save?f='+encodeURIComponent(f),{method:'POST',body:b});if(!r.ok)throw new Error('save failed '+f);};
  const log=m=>fetch('/log',{method:'POST',body:m}).catch(()=>{});
  const png=()=>new Promise(r=>cv.toBlob(r,'image/png'));
  const pad=i=>String(i).padStart(4,'0');
  const c=CTX;
  await fontsReady();log('fonts ok: '+document.fonts.check('40px "Lilita One"'));
  try{
    if(has('video')){FIXED=[1280,720];resize();c.setTransform(1,0,0,1,0,0);const S=newDemoSim();
      for(let i=0;i<450;i++){drawDemoAt(c,1280,720,i/30,S);await post(`frames/v_${pad(i)}.png`,await png());if(i%50===0)log('video frame '+i);}
      const oac=new OfflineAudioContext(2,44100*15,44100);demoAudio(oac,mkBus(oac),0);const buf=await oac.startRendering();await post('frames/audio.wav',wav(buf));log('audio ok');}
    if(has('shots')){FIXED=[1280,720];resize();c.setTransform(1,0,0,1,0,0);
      for(let n=1;n<=4;n++){const S=newDemoSim();drawDemoAt(c,1280,720,SHOT_T[n],S);await post(`shot_${n}_${SHOT_N[n]}.png`,await png());}log('shots ok');}
    if(has('cover')){FIXED=[630,500];resize();c.setTransform(1,0,0,1,0,0);const S=newCoverSim();
      for(let i=0;i<80;i++){drawCoverAt(c,630,500,i/20,S);await post(`frames/c_${pad(i)}.png`,await png());}log('cover ok');}
  }catch(e){log('ERROR '+e.message);}
  await fetch('/done',{method:'POST'}).catch(()=>{});
}
// ----- test hook (tests/golden.js, tests/stagecheck.js): only with ?golden=1 or ?stagecheck=N -----
if(Q.get('golden')||Q.get('stagecheck')){
  window.NB={CTX,cv,P,SET,SHOT_T,setFixed:(w,h)=>{FIXED=w?[w,h]:null;resize();CTX.setTransform(1,0,0,1,0,0);},fontsReady,
    drawDemoAt,newDemoSim,drawCoverAt,newCoverSim,drawGame,lay,advance,simTap,
    buildLive:(mode,id)=>{const D=StageKit.get(id),bpm=D.bpm,C=buildChart(bpm,60/bpm*4,makeBars(mode,D.course,D.beats),true),N=C.tg.length;C.stage=D;return{C,S:newSim(C,{t0:0,gauge:0,gE:125/N,gG:70/N,gB:180/N,seed:5})};},StageKit,
    menuFrame:(w,h,T,p,title)=>{UI=[];drawMenu(CTX,w,h,T,p,{...menuOpts(),interactive:true,title});},
    demoAudio,mkBus,sfx,callSfx,ambience,music:(ac,out,t,k,m,dk,mel,song)=>musicStep(ac,out,t,k,m,dk,mel,typeof song==='string'?song:'boat'),drawCat,
    SFX:['exc','good','clonk','miss','plop','rrow','catch','click','whoosh','slam','fan','aww','end'],CALLS:['S','R','L','F','Y','N']};
  const s=document.createElement('script');s.src='tests/'+(Q.get('golden')?'golden':'stagecheck')+'.js';document.head.appendChild(s);
}
 if(COVER)FIXED=[630,500];
// the other stages load in the background; the select screen lists each one as it arrives
if(!AUTO&&!COVER&&!RENDER&&!Q.get("golden")&&!Q.get("stagecheck"))StageKit.loadAll();
if(RENDER)exportAll();
requestAnimationFrame(frame);
