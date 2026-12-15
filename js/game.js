// NEKO BEAT! - game flow: menu music, start, judge, pause, finish
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
// ================= app =================
const cv=document.getElementById('cv'),CTX=cv.getContext('2d');
let W=1280,H=720,KS=1,DPR=1,FIXED=null,UI=[];
let AC=null,BUS=null;
function ensureAudio(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});BUS=mkBus(AC);}if(AC.state==='suspended')AC.resume();return AC;}
function resize(){
  if(FIXED){if(cv.width!==FIXED[0]||cv.height!==FIXED[1]){cv.width=FIXED[0];cv.height=FIXED[1];}W=FIXED[0];H=FIXED[1];KS=1;DPR=1;return;}
  const cw=innerWidth,ch=innerHeight;DPR=Math.min(2,devicePixelRatio||1);
  if(ch>cw*1.1){W=720;H=720*ch/cw;}else{H=720;W=720*cw/ch;}KS=cw/W;
  const pw=Math.round(cw*DPR),ph=Math.round(ch*DPR);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph;}
}
let state='title',menuP=0,menuTarget=0,sel=0,gameMode='stage',shakeT=null,G=null,MM=null,lastNow=performance.now();
// select screen: stages 1-10 in order; a stage not made yet is a locked card
const menuList=()=>{const L=[];for(let i=1;i<=StageKit.MAX;i++)L.push(StageKit.get(i));return L;};
const selStage=()=>menuList()[sel]||null;
const menuOpts=()=>({bpm:P.bpm,sel,list:menuList(),mode:gameMode,shakeT,interactive:state==='select',
  onSel:i=>{if(i===sel&&i===0){playSel();return}sel=i;click();},
  onPlay:()=>playSel(),onHow:()=>{click();startGame(false,true);},onMode:m=>{gameMode=m;click();},
  onOff:d=>{SET.offset=clamp(SET.offset+d,-100,100);saveSet();click();},
  onMotion:()=>{SET.reduced=!SET.reduced;saveSet();click();},
  onLang:()=>{SET.lang=SET.lang==='en'?'ja':'en';saveSet();click();}});
function click(){if(AC)sfx(AC,BUS,'click',AC.currentTime);}
function menuT(){return MM?AC.currentTime-MM.start:performance.now()/1000;}
function playSel(){if(!selStage()){shakeT=menuT();if(AC)sfx(AC,BUS,'aww',AC.currentTime);return}startGame();}
function toSelect(){ensureAudio();startMenuMusic();state='select';menuTarget=1;click();}
function startMenuMusic(){if(MM||!AC)return;const bus=AC.createGain();bus.gain.value=.75;bus.connect(BUS);MM={bus,start:AC.currentTime+.08,k:0};}
function stopMenuMusic(){if(!MM)return;const b=MM.bus;b.gain.setTargetAtTime(0,AC.currentTime,.04);setTimeout(()=>b.disconnect(),500);MM=null;}
function pumpMenu(){if(!MM)return;const now=AC.currentTime-MM.start,dk=60/P.bpm/4;while(MM.k*dk<now+.3){const st=MM.k*dk;if(st>=now-.02)musicStep(AC,MM.bus,MM.start+st,MM.k,'-',dk,true);MM.k++;}}
let TOAST=null;
function fadeOldGame(ac){stopMenuMusic();if(G&&G.bus){const b=G.bus;b.gain.setTargetAtTime(0,ac.currentTime,.03);setTimeout(()=>b.disconnect(),300);}}
function startGame(skipTut=false,forceTut=false){
  const ac=ensureAudio();fadeOldGame(ac);
  const D=selStage()||StageKit.get(1),endless=gameMode==='endless',bpm=D.bpm,C=buildChart(bpm,60/bpm*4,makeBars(gameMode,D.course,D.beats),true),N=C.tg.length;C.stage=D;
  const S=newSim(C,{t0:0,gauge:endless?50:0,gE:endless?1.4:125/N,gG:endless?.7:70/N,gB:endless?6:180/N,seed:5});
  const bus=ac.createGain();bus.connect(BUS);
  const tut=forceTut||(!SET.tut&&!skipTut);
  G={C,S,bus,start:ac.currentTime+.25,k:0,ci:0,ri:0,ei:0,res:null,endless,paused:false,ended:false,tut};
  if(!tut)ambience(ac,bus,G.start,Math.min(C.end,900)+3);
  state='game';
}
function closeTutorial(){
  if(!G||!G.tut)return;
  SET.tut=true;saveSet();G.tut=false;G.start=AC.currentTime+.25;
  ambience(AC,G.bus,G.start,Math.min(G.C.end,900)+3);click();
}
function gameT(){return AC.currentTime-G.start-(AC.outputLatency||0);}
function pumpGame(){
  const C=G.C,now=AC.currentTime-G.start,until=now+.3,dk=C.beat/4,k0=Math.round(C.t0/dk);
  while(G.k*dk<until&&G.k*dk<C.end){const st=G.k*dk;if(st>=now-.02)musicStep(AC,G.bus,G.start+st,G.k-k0,modeAt(C,st),dk,melOK(C,st),stageOf(C).song);G.k++;}
  while(G.ci<C.calls.length&&C.calls[G.ci].t<until){const cl=C.calls[G.ci++];if(cl.t>=now-.05)callSfx(AC,G.bus,G.start+cl.t,cl.s||cl.k);}
  while(G.ri<C.rv.length&&C.rv[G.ri]<until){const t=C.rv[G.ri++];if(t>=now-.05)sfx(AC,G.bus,'rrow',G.start+t);}
  if(!G.endless&&!G.ended&&C.end<until){G.ended=true;sfx(AC,G.bus,'end',G.start+C.end);}
  const ev=G.S.ev;while(G.ei<ev.length){const e=ev[G.ei++];if(e.k!=='rrow')sfx(AC,G.bus,e.k,AC.currentTime);}
}
function finish(){
  const S=G.S,g=S.gauge,RK='CBAS',tot=S.cnt.e+S.cnt.g+S.cnt.b;
  const rank=G.endless?(S.score>=30000?'S':S.score>=15000?'A':S.score>=6000?'B':'C'):g>=95?'S':g>=85?'A':g>=P.clearLine?'B':'C';
  const clear=G.endless||g>=P.clearLine;
  const titles={fc:S.cnt.b===0&&(S.cnt.e+S.cnt.g)>0,perf:clear&&tot>0&&S.cnt.e>=Math.ceil(tot*.85),king:g>=100||(G.endless&&S.score>=20000)};
  BEST.titles=BEST.titles||{};const newTitles={};
  for(const id of TITLE_IDS){if(titles[id]&&!BEST.titles[id]){BEST.titles[id]=true;newTitles[id]=true;}}
  G.res={t0:performance.now()/1000,rank,clear,g,score:S.score,cnt:{...S.cnt},maxCombo:S.maxCombo,titles,newTitles};
  if(G.endless){if(!BEST.endless||S.score>BEST.endless)BEST.endless=S.score;}
  else{const id=stageOf(G.C).id,B=bestOf(id);BEST.st=BEST.st||{};BEST.st[id]={rank:!B.rank||RK.indexOf(rank)>RK.indexOf(B.rank)?rank:B.rank,score:Math.max(B.score||0,S.score)};}
  saveBest();sfx(AC,G.bus,clear?'fan':'aww',AC.currentTime+.05);
}
function tapGame(){if(!G||G.paused||G.res||G.tut)return;
  if(G.frz!=null){const t=G.frz;G.frz=null;G.start=AC.currentTime-(AC.outputLatency||0)-t;advance(G.S,t);simTap(G.S,t);return;}
  const t=gameT()-SET.offset/1000;
  if(G.prac===0){const g=G.C.tg.find(g=>!g.j);if(!g)return;if(Math.abs(t-g.t)>P.goodMs/1000){G.early=performance.now()/1000;return;}}
  if(t>G.S.t)advance(G.S,t);simTap(G.S,t);}
function togglePause(){if(!G||G.res||G.tut)return;G.paused=!G.paused;if(G.paused)AC.suspend();else AC.resume();click();}
function quitGame(){if(G){if(AC.state==='suspended')AC.resume();const b=G.bus;b.disconnect();}G=null;state='select';menuTarget=1;menuP=1;startMenuMusic();}
