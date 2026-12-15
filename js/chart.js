// NEKO BEAT! - chart building and the deterministic simulation
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
// ================= chart =================
const CALL={S:['STRAIGHT!','#ffe14a','#fff'],R:['TURN RIGHT!','#ff5fa8','#fff'],L:['TURN LEFT!','#3fc4ff','#fff'],F:['GOAL!','#7be37a','#fff'],Y:['READY?','#ffffff','#ff4f6d']};
function buildChart(bpm,t0,bars,ready){
  const beat=60/bpm,bar=beat*4,tg=[],rv=[],calls=[];
  if(ready)calls.push({t:t0-bar,k:'Y'});
  bars.forEach((b,i)=>{
    const s=t0+i*bar;
    if(b.c){calls.push(b.cs?{t:s,k:b.c,s:b.cs}:{t:s,k:b.c});if(b.c!=='F')calls.push({t:s+beat*2,k:'N'});}
    if(b.m!=='-'&&b.p){
      // a stage's own rhythm (define beats): taps and rival strokes in beats over the 2 bars of the letter
      const o=b.h*4,inBar=a=>a.filter(x=>x>=o&&x<o+4).map(x=>s+(x-o)*beat);
      for(const t of inBar(b.p.you))tg.push({t,gap:0,j:null,own:1});
      rv.push(...inBar(b.p.rival||(b.p.base==='L'?[0,.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,6.5,7,7.5]:[0,1,2,3,4,5,6,7])));
    }
    else if(b.m!=='-'){
      const n=b.m==='R'?8:4;for(let k=0;k<n;k++)tg.push({t:s+k*bar/n,gap:bar/n,j:null});
      const nr=b.m==='L'?8:4;for(let k=0;k<nr;k++)rv.push(s+k*bar/nr);
    }
  });
  // gap of an own-rhythm tap = time to the next tap (it sets the judgement window and the wind-up pose)
  tg.forEach((g,i)=>{if(g.own){g.gap=Math.min(beat*2,i+1<tg.length?tg[i+1].t-g.t:beat);delete g.own;}});
  return{bpm,beat,bar,t0,bars,tg,rv,calls,end:t0+bars.length*bar};
}
// the stage a chart was built for (promo run, cover and practice charts carry none: stage 1)
const stageOf=C=>C.stage||StageKit.get(1);
const barIdx=(C,t)=>Math.floor((t-C.t0)/C.bar);
function modeAt(C,t){const i=barIdx(C,t);if(i<0)return'-';return C.bars[Math.min(i,C.bars.length-1)].m}
function blendAt(C,t,f){
  const i=barIdx(C,t);const cur=f(modeAt(C,t));
  const prv=f(i<=0?'-':C.bars[Math.min(i-1,C.bars.length-1)].m);
  return lerp(prv,cur,eIO(clamp((t-(C.t0+i*C.bar))/(C.bar*.4))));
}
function makeBars(mode,course='SRSLRSLRRLSRLLRSRL',beats=null){
  const M=['-','S','S','R','R','L','L'],H=[];
  if(mode==='endless'){const r=rng(Date.now()|0);let prev='L';for(let i=0;i<180;i++){const o=['S','R','L'].filter(x=>x!==prev||r()<.3);prev=o[Math.floor(r()*o.length)];M.push(prev,prev);}}
  else{for(const p of course){H[M.length]=0;H[M.length+1]=1;M.push(p,p);}M.push('-');}
  if(!beats)return M.map((m,i)=>({m,c:i%2===0&&i+1<M.length?(M[i+1]==='-'?'F':M[i+1]):null}));
  // a letter of the stage's own beats: drawn and drummed as its base S / R / L, its taps from the pattern
  return M.map((l,i)=>{const B=beats[l],c=i%2===0&&i+1<M.length?(M[i+1]==='-'?'F':M[i+1]):null,o={m:B?B.base:l,c};
    if(c&&beats[c])o.cs=beats[c].base;if(B){o.p=B;o.h=H[i];}return o;});
}
const DEMO_BARS=[{m:'S',c:'S'},{m:'S',c:'R'},{m:'R'},{m:'R',c:'L'},{m:'L'},{m:'L'}];

// ================= simulation (deterministic, fixed step) =================
const DT=1/120;
const FISHC=['#ff7aa8','#ffcf3b','#6fd6ff','#a98bff','#ff9a3b'];
function newSim(C,o){
  return{C,t:o.t0,n:0,dist:0,gauge:o.gauge,gE:o.gE,gG:o.gG,gB:o.gB,combo:0,maxCombo:0,score:0,cnt:{e:0,g:0,b:0},
    tgi:0,rvi:0,ci:0,pStroke:-9,cap:{k:'S',t:-9},nyan:-9,parts:[],pop:null,fish:o.fish??9,flying:[],
    tilt:0,tv:0,shakeT:-9,fz0:-9,freeze:-9,faceP:{k:'n',t:-9},faceR:{k:'n',t:-9},clonk:-9,lastBad:-9,ev:[],
    rnd:rng(o.seed||7),script:o.script||null,si:0};
}
function advance(S,t){
  if(S.script)while(S.si<S.script.length&&S.script[S.si]<=t){const st=S.script[S.si++];stepTo(S,st);simTap(S,st);}
  stepTo(S,t);
}
function stepTo(S,t){while(S.t+DT<=t+1e-9){S.t+=DT;tick(S,S.t);}}
function tick(S,t){
  const C=S.C;
  S.dist+=blendAt(C,t,m=>P.speed[m])*DT;
  while(S.rvi<C.rv.length&&C.rv[S.rvi]<=t){const rt=C.rv[S.rvi++];splash(S,1,rt,1);S.ev.push({t:rt,k:'rrow'});}
  while(S.ci<C.calls.length&&C.calls[S.ci].t<=t){const cl=C.calls[S.ci++];if(cl.k==='N')S.nyan=cl.t;else S.cap={k:cl.k,t:cl.t};}
  while(S.tgi<C.tg.length){const g=C.tg[S.tgi];if(g.j){S.tgi++;continue}
    if(g.t+P.goodMs/1000<t){g.j='m';S.hi={t:g.t+P.goodMs/1000,k:'m',d:0};bad(S,g.t+P.goodMs/1000,false);S.tgi++;continue}break;}
  S.tv+=(-S.tilt*90-S.tv*7)*DT;S.tilt+=S.tv*DT;
  for(const f of S.flying){if(!f.done&&t>=f.land){f.done=true;
    if(f.into){S.fish=Math.min(12,S.fish+1);S.ev.push({t:f.land,k:'catch'});}
    else{S.parts.push({k:'ring',t0:f.land,x:f.lx,y:116,life:.55,big:0});drops(S,f.land,f.lx,108,8,300);S.parts.push({k:'txt',t0:f.land,x:f.lx,y:40,life:.6,s:'PLOP!'});S.ev.push({t:f.land,k:'plop'});}}}
  if(++S.n%60===0){S.parts=S.parts.filter(p=>t-p.t0<p.life+.2);S.flying=S.flying.filter(f=>!f.done);}
}
function simTap(S,t){
  const C=S.C;let best=null,bd=1e9;
  for(let i=Math.max(0,S.tgi-2);i<Math.min(C.tg.length,S.tgi+5);i++){const g=C.tg[i];if(g.j)continue;const d=Math.abs(t-g.t);if(d<bd){bd=d;best=g}}
  S.pStroke=t;
  if(best&&bd<=P.freeMs/1000)S.hi={t,k:bd>P.goodMs/1000?'b':bd<=P.excMs/1000?'e':'g',d:t-best.t};
  if(best&&bd<=Math.min(P.winMs/1000,best.gap*.5)){
    if(bd<=P.excMs/1000){best.j='e';hit(S,t,true)}
    else if(bd<=P.goodMs/1000){best.j='g';hit(S,t,false)}
    else{best.j='b';bad(S,t,true)}
  }else if(best&&bd<=P.freeMs/1000)bad(S,t,true);
  else splash(S,0,t,-1);
}
function hit(S,t,ex){
  S.combo++;S.maxCombo=Math.max(S.maxCombo,S.combo);S.faceP={k:'joy',t};
  if(ex){S.cnt.e++;S.gauge=Math.min(100,S.gauge+S.gE);S.score+=300+S.combo*5;S.fz0=t;S.freeze=t+P.hitStopExc/60;splash(S,3,t,-1);S.pop={t,k:'e'};S.ev.push({t,k:'exc'});}
  else{S.cnt.g++;S.gauge=Math.min(100,S.gauge+S.gG);S.score+=100+S.combo*2;splash(S,2,t,-1);S.pop={t,k:'g'};S.ev.push({t,k:'good'});}
  if(S.combo%16===0&&S.fish<12)launchFish(S,t,true);
}
function bad(S,t,clonk){
  S.combo=0;S.cnt.b++;S.gauge=Math.max(0,S.gauge-S.gB);S.fz0=t;S.freeze=t+P.hitStopBad/60;
  S.faceP={k:'oops',t};S.faceR={k:'jito',t};S.pop={t,k:'b'};S.shakeT=t;S.tv-=1.6;S.lastBad=t;
  if(clonk)S.clonk=t;
  S.ev.push({t,k:clonk?'clonk':'miss'});
  splash(S,0,t,-1);
  if(S.fish>0)launchFish(S,t,false);
}
function splash(S,lvl,t,sd){
  const x=sd*400,y=104,r=S.rnd,n=[4,6,12,28][lvl];
  for(let i=0;i<n;i++){const a=-Math.PI/2+(r()-.5)*(lvl>2?2.5:1.6);const sp=(lvl>2?560:lvl>1?400:260)*(.45+r()*.75);
    S.parts.push({k:'d',t0:t,x:x+(r()-.5)*44,y,vx:Math.cos(a)*sp-sd*40,vy:Math.sin(a)*sp,r:(lvl>2?9:6)+r()*(lvl>2?11:6),life:.5+r()*.35});}
  S.parts.push({k:'ring',t0:t,x,y:y+10,life:lvl>2?.6:.4,big:lvl>2?1:0});
  if(lvl>=2)S.parts.push({k:'crown',t0:t,x,y:y+6,life:lvl>2?.42:.3,big:lvl>2?1.35:.85});
  if(lvl>2){for(let i=0;i<8;i++){const a=i/8*TAU+r()*.3;S.parts.push({k:'star',t0:t,x,y:y-40,vx:Math.cos(a)*440,vy:Math.sin(a)*320-140,rot:r()*6,life:.55});}
    S.parts.push({k:'flash',t0:t,x,y:y-24,life:.2});}
}
function drops(S,t,x,y,n,sp){const r=S.rnd;for(let i=0;i<n;i++){const a=-Math.PI/2+(r()-.5)*1.8;const v=sp*(.5+r()*.7);S.parts.push({k:'d',t0:t,x:x+(r()-.5)*30,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:5+r()*6,life:.45+r()*.3});}}
function launchFish(S,t,into){
  const r=S.rnd;
  if(into)S.flying.push({t0:t+.12,x0:340,y0:112,vx:-425,vy:-640,g:1300,land:t+.92,lx:0,into:true,col:FISHC[S.fish%5],rot:r()*6});
  else{const col=FISHC[(S.fish-1)%5];S.fish--;S.flying.push({t0:t,x0:0,y0:6,vx:-300,vy:-1150,g:2300,land:t+1.088,lx:-326,into:false,col,rot:r()*6});}
}
function newDemoSim(){
  const C=buildChart(P.demoBpm,2.5,DEMO_BARS);
  const r=rng(99),sc=[];
  for(const g of C.tg){if(Math.abs(g.t-11.0)<.01)continue;sc.push(g.t+(r()-.5)*.02);}
  sc.push(10.75);sc.sort((a,b)=>a-b);
  return newSim(C,{t0:0,gauge:58,gE:1.1,gG:.6,gB:6,script:sc,seed:11});
}
function newCoverSim(){
  const bars=[];for(let i=0;i<10;i++)bars.push({m:'R',c:i%2===0?'R':null});
  const C=buildChart(120,-8,bars);
  return newSim(C,{t0:-8.6,gauge:80,gE:1,gG:1,gB:1,script:C.tg.map(g=>g.t),seed:3,fish:12});
}

