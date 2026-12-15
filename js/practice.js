// NEKO BEAT! - playable tutorial and overlay panels
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
// ----- playable practice: 0 = time stops on each note, 1 = straight, 2 = double time, 3 = rival double time -----
const PRAC=[{m:'S',n:1,bpm:70,need:4},{m:'S',n:2,bpm:92,need:5},{m:'R',n:2,bpm:92,need:10},{m:'L',n:2,bpm:92,need:5}];
const pracHits=()=>G.S.cnt.e+G.S.cnt.g;
function startPractice(i){
  const ac=ensureAudio(),p=PRAC[i];fadeOldGame(ac);
  const bars=[{m:'-',c:p.m}];for(let n=0;n<p.n;n++)bars.push({m:p.m});
  const C=buildChart(p.bpm,60/p.bpm,bars);C.stage=selStage()||StageKit.get(1);const S=newSim(C,{t0:0,gauge:40,gE:3,gG:2,gB:0,seed:5});
  const bus=ac.createGain();bus.connect(BUS);
  G={C,S,bus,start:ac.currentTime+.25,k:0,ci:0,ri:0,ei:0,res:null,endless:false,paused:false,ended:true,tut:false,prac:i,frz:null,early:-9};
  ambience(ac,bus,G.start,i===0?60:C.end+3);state='game';
}
function toast(s){TOAST={s,t:performance.now()/1000};}
function pracNext(){
  const i=G.prac,ok=pracHits()>=PRAC[i].need;sfx(AC,BUS,ok?'catch':'aww',AC.currentTime);
  if(!ok){toast(tx('pNg'));startPractice(i);}
  else if(i<PRAC.length-1){toast(tx('pOk'));startPractice(i+1);}
  else{toast(tx('pGo'));endPractice();}
}
function endPractice(){SET.tut=true;saveSet();startGame(true);}
function pumpStop(T){ // step 0: sounds follow the (stoppable) clock instead of being scheduled ahead
  const C=G.C,now=AC.currentTime;
  while(G.k*C.beat<=T){sfx(AC,G.bus,'click',now);G.k++;}
  while(G.ci<C.calls.length&&C.calls[G.ci].t<=T)callSfx(AC,G.bus,now,C.calls[G.ci++].k);
  const ev=G.S.ev;while(G.ei<ev.length)sfx(AC,G.bus,ev[G.ei++].k,now);
}
function drawPractice(c,L,T){
  const{W,H}=L,k=L.port?W/720:Math.min(1.15,W/1280*1.05,H/720*1.05),now=performance.now()/1000,p=PRAC[G.prac],froz=G.frz!=null;
  if(froz&&!G.paused){c.fillStyle='rgba(34,17,58,.5)';c.fillRect(0,0,W,H);drawNotes(c,L,G.S,T,k);
    const b=1+.06*Math.sin(now*9);c.save();c.translate(W/2,H*(L.port?.36:.4));c.scale(b,b);otext(c,tx('now'),0,0,72*k,'#8dff7a',UF());c.restore();}
  else if(now-G.early<.8)otext(c,tx('wait'),W/2,H*(L.port?.36:.4),(L.port?38:42)*k,'#ffe14a',UF());
  const bw=Math.min(700*k,W-24*k),bh=82*k,bx=(W-bw)/2,by=L.port?88*k:H-bh-10*k;
  rr(c,bx,by,bw,bh,24*k);c.fillStyle='#fff6c4';c.fill();c.lineWidth=5*k;c.strokeStyle=OUT;c.stroke();
  ptext(c,`${tx('prac')} ${G.prac+1}/${PRAC.length}`,bx+22*k,by+23*k,18*k,'#ff4f6d',UF(),'left');
  ptext(c,`${Math.min(pracHits(),p.need)} / ${p.need}`,bx+bw-22*k,by+23*k,22*k,'#2fa84a',LF,'right');
  ptext(c,tx('pr')[G.prac],W/2,by+55*k,26*k,OUT,UF());
  btn(c,W-150*k,L.port?by+bh+14*k:62*k,136*k,44*k,tx('skip'),'#fff',endPractice,{tc:OUT,size:19*k,font:UF()});
}
function drawToast(c){
  if(!TOAST)return;const a=performance.now()/1000-TOAST.t;if(a>1.5){TOAST=null;return;}
  const k=H>W*1.1?W/720:Math.min(W/1280,H/720),s=a<.15?eBack(a/.15):1;
  c.save();c.globalAlpha=a>1.2?(1.5-a)/.3:1;c.translate(W/2,H*.42);c.scale(s,s);otext(c,TOAST.s,0,0,44*k,'#ffe14a',UF());c.restore();
}
function overlayPanel(c,title,col,a){const k=H>W*1.1?W/720:Math.min(W/1280,H/720);c.fillStyle=`rgba(34,17,58,${.55*a})`;c.fillRect(0,0,W,H);const pw=Math.min(640*k,W-28),ph=Math.min(510*k,H-28);c.save();c.translate(W/2,H/2);const s=eBack(a);c.scale(s,s);rr(c,-pw/2,-ph/2+8*k,pw,ph,30*k);c.fillStyle=OUT;c.fill();rr(c,-pw/2,-ph/2,pw,ph,30*k);c.fillStyle='#fff6c4';c.fill();c.lineWidth=6*k;c.strokeStyle=OUT;c.stroke();otext(c,title,0,-ph/2+48*k,42*k,col,UF());c.restore();return{k,pw,ph};}
function drawTutorial(c){
  const{k,pw,ph}=overlayPanel(c,tx('tutTitle'),'#ffe14a',1),cx=W/2,cy=H/2,ix=cx-pw*.34,txx=cx-pw*.21;
  const rows=[[cy-ph*.18,tx('tut1'),()=>{circ(c,ix,cy-ph*.18,22*k,'#ff3d6e',4*k);circ(c,ix,cy-ph*.18-4*k,11*k,'#fffaf0',3*k);}],
    [cy-ph*.02,tx('tut2'),()=>{const y=cy-ph*.02;circ(c,ix,y,23*k,'#fff',4*k);circ(c,ix,y,16*k,'#ff4f6d',4*k);}],
    [cy+ph*.14,tx('tut3'),()=>{const y=cy+ph*.14;fish(c,ix-4*k,y,-.15,'#ff7aa8',.68*k);otext1(c,'70%',ix+16*k,y+12*k,14*k,'#ffe14a');}]];
  for(const[y,label,ico]of rows){rr(c,cx-pw*.44,y-30*k,pw*.88,60*k,18*k);c.fillStyle='#fff';c.fill();c.lineWidth=3.5*k;c.strokeStyle=OUT;c.stroke();ico();ptext(c,label,txx,y+1,18*k,OUT,UF(),'left');}
  btn(c,cx-pw*.44,cy+ph/2-86*k,pw*.5,66*k,tx('tutGo'),'#ffe14a',()=>{click();startPractice(0);},{tc:'#ff4f6d',size:30*k,font:UF()});
  btn(c,cx+pw*.1,cy+ph/2-80*k,pw*.34,58*k,tx('tutSkip'),'#fff',closeTutorial,{tc:OUT,size:22*k,font:UF()});
}
function drawResult(c,T){
  const R=G.res,a=clamp((T-R.t0)/.3),{k,pw,ph}=overlayPanel(c,R.clear?(G.endless?tx('over'):tx('clear')):tx('failed'),R.clear?'#ffe14a':'#a9b8ff',a);
  if(a<1)return;const cx=W/2,cy=H/2,port=H>W*1.1;
  const rc={S:'#ffd23b',A:'#ff6fb0',B:'#3fb6ff',C:'#b9b0d6'}[R.rank],rx=port?cx-pw*.28:cx-pw*.29,ry=cy-ph*(port?.2:.16);
  circ(c,rx,ry,(port?52:68)*k,rc,6*k);otext1(c,R.rank,rx,ry+4*k,(port?76:96)*k,'#fff');
  const rows=[['EXCELLENT',R.cnt.e,'#ff9a00'],['GOOD',R.cnt.g,'#2fbf4f'],['BAD',R.cnt.b,'#6f7fd8'],['MAX '+tx('combo'),R.maxCombo,OUT],[tx('score'),R.score.toLocaleString(),'#ff4f6d'],[tx('fish'),Math.round(R.g)+'%','#3fb6ff']];
  const sx=cx-pw*.06,sy=cy-ph*.31,lh=(port?25:27)*k;
  rows.forEach(([l,v,col],i)=>{ptext(c,l,sx,sy+i*lh,19*k,col,UF(),'left');ptext(c,String(v),cx+pw*.42,sy+i*lh,21*k,OUT,LF,'right');});
  const ty=cy+ph*.16,bw=pw*.28,bh=38*k,gap=pw*.025;
  ptext(c,tx('titles'),cx,ty-30*k,16*k,OUT,UF());
  TITLE_IDS.forEach((id,i)=>{
    const bx=cx+(i-1)*(bw+gap)-bw/2,got=R.titles[id],un=!!BEST.titles?.[id];
    rr(c,bx,ty-bh/2,bw,bh,14*k);c.fillStyle=got?'#ffe14a':un?'#fff':'#dfd6f0';c.fill();c.lineWidth=3.5*k;c.strokeStyle=OUT;c.stroke();
    star(c,bx+16*k,ty,8*k,0,got||un?'#ff9a3b':'#b4a8cc',2.5*k);
    ptext(c,tx('t_'+id),bx+bw/2+8*k,ty+1,13*k,got||un?OUT:'#8a7ea8',UF());
    if(R.newTitles[id])otext1(c,'NEW!',bx+bw-10*k,ty-bh/2-2*k,12*k,'#ff4f6d');
  });
  btn(c,cx-pw*.45,cy+ph/2-86*k,pw*.52,66*k,tx('retry'),'#ffe14a',()=>startGame(true),{tc:'#ff4f6d',size:32*k,font:UF()});
  btn(c,cx+pw*.12,cy+ph/2-80*k,pw*.33,58*k,tx('back'),'#fff',quitGame,{tc:OUT,size:24*k,font:UF()});
}
function drawPause(c){const{k,pw,ph}=overlayPanel(c,tx('paused'),'#fff',1);const cx=W/2,cy=H/2;
  btn(c,cx-pw*.35,cy-ph*.2,pw*.7,72*k,tx('resume'),'#ffe14a',togglePause,{tc:'#ff4f6d',size:34*k,font:UF()});
  btn(c,cx-pw*.35,cy-ph*.2+95*k,pw*.7,62*k,tx('retry'),'#fff',()=>{G.paused=false;AC.resume();G.prac!=null?startPractice(0):startGame(true);},{tc:OUT,size:28*k,font:UF()});
  btn(c,cx-pw*.35,cy-ph*.2+180*k,pw*.7,62*k,tx('quit'),'#fff',quitGame,{tc:OUT,size:28*k,font:UF()});}

