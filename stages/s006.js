/* stages/s006.js - STAGE 6: KOMET / STADIUM DASH!   owner: codex
   Dots / GPT-6.3 Astra: an on-foot stadium race, not a vehicle race. */
(function () {
  'use strict';
  const BPM=120, INTRO=28, COURSE='AAABCDAAAABCDAAA';
  const orange='#ff6351', cyan='#38e3e1', gold='#ffe55b', navy='#182953', cream='#fff9da';
  const regular=[0,1,2,3,4,5,6,7], breath=[0,1.5,3,4.5,6,7], hold=[0,1,2,3,4,5], returnRun=[0,1.5,3,4,5,6,7];
  const beats={
    A:{base:'S',you:regular,rival:regular,call:' '},
    B:{base:'L',you:breath,rival:breath,call:'BREATHE!'},
    C:{base:'S',you:hold,rival:hold,call:' '},
    D:{base:'R',you:returnRun,rival:returnRun,call:'READY!'},
  };
  const root=[43,43,46,48,43,43,50,48], melody=[74,77,79,86,84,81,79,77,74,77,81,84,81,79,77,74];
  function groove(ac,out,t,k,m,d,mel) {
    const endless=typeof G!=='undefined'&&G&&G.bus===out&&G.endless;
    const i=Math.floor((k-INTRO*4)/32), s=k-INTRO*4-i*32, key=!endless&&COURSE[i];
    if (!endless&&i===COURSE.length) {
      if(!s) for(const n of [43,55,62,67,74]) osc(ac,out,'triangle',mtof(n),t,.81,.092);
      return;
    }
    // The band and both cats wait. This pickup tone is 750ms from the
    // nearest chart note on either side, safely beyond the early-BAD window.
    if (key==='C'&&s>=24) {
      if(s===26) osc(ac,out,'triangle',988,t,.14,.19);
      return;
    }
    if(key==='D'&&!s) osc(ac,out,'triangle',1480,t,.12,.14);
    const h=key?beats[key].you.includes(s/4):s%(m==='R'&&!endless?2:4)===0;
    const n=root[(Math.floor(k/16)%8+8)%8];
    if(h) {
      osc(ac,out,'sine',128,t,.16,.27,45);
      osc(ac,out,'triangle',844,t,.075,.098,529);
      osc(ac,out,'triangle',mtof(n+(s%16===12?7:0)),t,.21,.212);
    } else if(s%4===2) noise(ac,out,t,.045,.082,'highpass',5300,.8);
    if (s%16===4||s%16===12) noise(ac,out,t,.09,h?.092:.06,'bandpass',1860,.9);
    if (mel && (h||s%8===6) && !(key==='B'&&!h)) {
      const f=mtof(melody[((k>>1)%16+16)%16]);
      osc(ac,out,'triangle',f,t,.15,.107); osc(ac,out,'sine',f*2,t,.06,.026);
    }
  }
  StageKit.song('s006_stadium',{step:groove});

  function box(c,x,y,w,h,r,color,lw=0){rr(c,x,y,w,h,r);c.fillStyle=color;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=OUT;c.stroke();}}
  function line(c,x,y,xx,yy,color,lw){
    c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=lw;c.stroke();
  }
  function oval(c,x,y,rx,ry,color){ell(c,x,y,rx,ry);c.fillStyle=color;c.fill();}
  StageKit.cat('s006_komet',{
    base:'mike', fur:'#e6fbff', a:'#688afa', b:'#163975', ear:'#ffaa8c',
    deco(c,o,part){
      if(part!=='head')return;
      c.save();c.rotate(-.05);box(c,-60,-43,120,17,6,navy,4);
      c.beginPath();c.moveTo(-6,-42);c.lineTo(10,-42);c.lineTo(2,-35);c.lineTo(10,-35);
      c.lineTo(-4,-28);c.lineTo(-1,-35);c.lineTo(-8,-35);c.closePath();c.fillStyle=gold;c.fill();c.restore();
    },
  });

  function stadium(c,L) {
    const {W,H,gy,s}=L, y=gy-135*s;
    const sky=c.createLinearGradient(0,0,0,y);sky.addColorStop(0,'#42bdf5');sky.addColorStop(1,'#ddfff6');
    c.fillStyle=sky;c.fillRect(0,0,W,H);
    circ(c,W*.74,y*.28,Math.min(H*.09,W*.09),'#fff18d');
    for(let i=0;i<6;i++){
      const x=(i+.4)*W/6;
      for(let k=0;k<3;k++)oval(c,x+k*22*s,y*(.39+.07*(i%2)),(25+k*8)*s,(18-k*3)*s,'#fff');
      box(c,x-11*s,y-62*s,20*s,66*s,2,navy);
      c.beginPath();c.moveTo(x+8*s,y-61*s);c.lineTo(x+58*s,y-49*s);c.lineTo(x+8*s,y-31*s);c.closePath();
      c.fillStyle=i%2?orange:gold;c.fill();c.strokeStyle=OUT;c.lineWidth=3*s;c.stroke();
    }
    box(c,-8*s,y-35*s,W+16*s,188*s,14*s,'#15578f',6*s);
    for(let r=0;r<3;r++){
      const ry=y+(-16+r*18)*s;
      for(let i=0;i<Math.ceil(W/(18*s))+2;i++)circ(c,(i+(r%2)*.5)*18*s,ry,5*s,
        ['#fff4a7','#79e3ff','#ff9dac','#aff498'][(i*7+r)%4]);
    }
    box(c,-8*s,y+34*s,W+16*s,H-y+25*s,5*s,'#da635f',5*s);
  }

  function raceLane(c,w,boost,T) {
    const cols=['#df625f','#f2806b','#e77367'], y=[-106,-39,28,95];
    for(let i=0;i<3;i++)box(c,-w/2-4,y[i],w+8,67,0,cols[i]);
    for(const z of y)line(c,-w/2,z,w/2,z,'#ffd0a2',4);
    if(boost){
      c.globalAlpha=.86;box(c,-w/2-5,-39,w+10,67,7,gold);c.globalAlpha=1;
      for(let x=-w/2-42;x<w/2+42;x+=61){
        const u=x+(SET.reduced?0:frac(T*2)*61);
        line(c,u-12,-23,u+2,-6,'#f0a13a',5);line(c,u+2,-6,u-12,11,'#f0a13a',5);
      }
    }
  }

  function shoe(c,x,y,facing,color,flash){
    c.save();c.translate(x,y);c.rotate(facing);
    box(c,-15,-8,38,15,7,color,4);
    line(c,-10,1,18,1,cream,3);
    if(flash)line(c,-18,4,-29,4,gold,4);
    c.restore();
  }
  function runner(c,K,x,y,kind,p,cycle,turbo){
    const a=SET.reduced?0:Math.sin(cycle*TAU), stride=p.ds>=0&&p.ds<.25?1.35:1;
    const tuck=SET.reduced?0:-Math.abs(a)*7;
    oval(c,x,y+9,39,9,'rgba(73,28,53,.25)');
    const fur=K.catDef(kind).fur, shift=18*a*stride;
    const y1=y-2-Math.max(0,a)*11,y2=y-2+Math.min(0,a)*11;
    line(c,x-8,y-24,x+shift,y1,OUT,8);
    shoe(c,x+shift,y1,.16*a,turbo?gold:kind==='mike'?navy:cyan,turbo);
    line(c,x+8,y-24,x-shift,y2,OUT,8);
    shoe(c,x-shift,y2,-.16*a,turbo?gold:cream,turbo);
    K.drawCat(c,{x,y:y-15+tuck,sc:.72,kind,look:1,face:turbo?'shout':p.ant>.3?'det':'joy',lean:.12,
      sy:1+(SET.reduced?0:.05*a),tail:-.3+a*.2});
    const o=16*a*stride;
    K.arm(c,{x:x-20,y:y-68+tuck},{x:x-31-o,y:y-56},fur);
    K.paw(c,{x:x-31-o,y:y-56},fur);
    K.arm(c,{x:x+21,y:y-69+tuck},{x:x+30+o,y:y-80},fur);
    K.paw(c,{x:x+30+o,y:y-80},fur);
  }

  function firstBurst(S,T) {
    if(S.maxCombo<8)return null;
    let streak=0;
    for(const g of S.C.tg){
      if(g.t>T+P.goodMs/1000)break;
      streak=(g.j==='e'||g.j==='g')?streak+1:0;
      if(streak===8)return g.t;
    }
    return null;
  }
  function charge(c,S,burst) {
    box(c,-89,-216,178,41,15,navy,4);
    shoe(c,-68,-196,0,burst?gold:cream,false);
    for(let j=0;j<8;j++)circ(c,-40+j*15,-196,4.4,burst||S.combo>j?gold:'#57658a');
  }
  function finishGate(c,x,broken,progress){
    for(const dy of [-108,94]){
      line(c,x,dy-35,x,dy,OUT,11);line(c,x,dy-35,x,dy,cream,5);
      circ(c,x,dy-35,6,orange,3);
    }
    for(let y=-106;y<95;y+=13)for(let k=0;k<2;k++)box(c,x-11+k*11,y,11,13,0,((y+106)/13+k)%2?cream:navy);
    if(progress>.87){
      if(broken) {
        line(c,x,-105,x-20,-14,cream,6);
        line(c,x,95,x+20,12,cream,6);
      } else line(c,x-7,-105,x+7,95,cream,6);
    }
  }

  function quietLegacyCall(c,L,S,T){
    const {C,cap}=S,k=cap.k,age=T-cap.t,dur=(k==='Y'?.9:1.5)*C.bar;
    if(!C.bars[7]?.p||age<0||age>=dur||k==='B'||k==='D'||k==='F')return;
    const x=k==='R'?-218:218,y=-352,sz=42,sc=(age<.14?eBack(age/.14):age>dur-.15?(dur-age)/.15:1)*
      (1+.035*Math.sin(TAU*frac((T-C.t0)/C.beat)));
    c.save();c.font=sz+'px '+LF;
    const w=c.measureText(callTable(C)[k][0]).width+sz*(k==='R'||k==='L'?2.25:1.1);c.restore();
    const z=Math.max(w/2+8,78)*sc, h=L.H/L.s+180, span=L.W/L.s+180;
    // drawGame restores this clip before the HUD; it only covers the unwanted legacy bubble.
    const shoulder=sz*1.55/2-4,dy=90-shoulder;
    const tail=shoulder+44*dy/Math.hypot(178-Math.min(w*.25,178),dy)+8;
    c.beginPath();c.rect(-span,-h,span*2,h*2);c.rect(x-z,y-42*sc,2*z,(42+tail)*sc);c.clip('evenodd');
  }
  function draw(c,L,S,T,tv,K){
    c.save();c.lineCap='round';c.lineJoin='round';
    const {C}=S, actual=!!C.bars[7]?.p, beat=(T-C.t0)/C.beat+1e-9;
    const i=Math.floor((beat-INTRO)/8), key=actual?COURSE[i]:null, phase=beat-INTRO-i*8;
    const start=C.t0+C.bar, progress=clamp((T-start)/(C.end-start));
    const ready=key==='C'&&phase>=6.5, go=key==='D'&&phase<.75;
    const burstAt=actual?firstBurst(S,T):null, elapsed=burstAt==null?-1:T-burstAt;
    const turbo=elapsed>=0&&elapsed<3.6;
    const fade=turbo?Math.min(1,elapsed*5,(3.6-elapsed)*4):0;
    const bonus=elapsed<0?0:Math.min(44,Math.max(0,elapsed*82));
    const w=L.W/L.s, tape=252, base=-229+progress*481;
    const won=actual&&progress>=1&&S.gauge>=P.clearLine;
    const lag=(1-clamp(S.gauge/P.clearLine))*Math.min(1,.12+3*progress)*(36+24*progress);
    const player=won?tape+25:Math.min(tape-12,Math.max(-232,base-5-lag+bonus*(1-progress)));
    const rival=Math.min(tape+9,base-5+14*progress), yy=56-fade*60;
    raceLane(c,w,turbo,T);
    if(actual)finishGate(c,tape,won,progress);
    const cp=ready?{k:'L',t:T-(phase-6.5)*C.beat}:go?{k:'R',t:T-phase*C.beat}:
      S.cap.k==='D'||S.cap.k==='B'||S.cap.k==='F'?{k:S.cap.k==='B'?'L':'R',t:S.cap.t}:{k:'S',t:-9};
    c.save();c.translate(-5,-55);c.scale(.92,.92);
    drawCaptain(c,{C,cap:cp,nyan:S.nyan,lastBad:S.lastBad},T,tv);c.restore();
    runner(c,K,rival,-62,'s006_komet',K.rivalPose(S,tv),beat*.9,false);
    runner(c,K,player,yy,'mike',K.playerPose(S,tv),beat*(turbo?1.05:.85),turbo);
    if(turbo)for(let j=0;j<4;j++)spark(c,player-37-j*16,yy-18+Math.sin(j*6)*12,5+3*(4-j),gold,2);
    if(actual)charge(c,S,elapsed>=0);
    if(won)for(let j=0;j<6;j++)star(c,tape-56+j*17,5-j*12,9+(j%3)*3,.35*beat,j%2?gold:cream,2);
    c.restore();
    quietLegacyCall(c,L,S,T);
  }
  function dust(c,p,a,u) {
    if(p.k==='d'){
      oval(c,p.x*.65+p.vx*a*.52,59+p.vy*a*.34+a*a*310,Math.max(1,p.r*(1-u)),2.6,'#ffe7b2');
      return true;
    }
    return p.k==='ring'||p.k==='crown'||p.k==='txt';
  }

  StageKit.scene('s006_track',{bg:stadium,draw,part:dust,speed:false,calls:{F:'FINISH!'}});
  StageKit.define({id:6,name:'KOMET',title:{en:'STADIUM DASH!',ja:'スタジアムダッシュ!'},bpm:BPM,stars:2,
    rival:'s006_komet',theme:'river',scene:'s006_track',song:'s006_stadium',course:COURSE,beats});
})();
