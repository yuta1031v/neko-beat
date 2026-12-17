/* stages/s008.js - STAGE 8: NEON / MIDNIGHT KART!   owner: codex
   Dots / GPT-6.3 Astra: one-button karting with a playable pit-lane shortcut. */
(function () {
  'use strict';
  const BPM=124, INTRO=28, COURSE='AAKAPAAKAPAKAAKA';
  const hot='#ff6992', mint='#68ffe3', purple='#452d76', ink='#191f4b', yellow='#ffe97a', ice='#eafbff';
  const steady=[0,1,2,3,4,5,6,7], curve=[0,1.5,3,4,5.5,7], pit=[0,1,2.5,4,6];
  const beats={
    A:{base:'S',you:steady,rival:steady,call:' '},
    K:{base:'R',you:curve,rival:curve,call:'CURVE!'},
    P:{base:'L',you:pit,rival:steady,call:'PIT!'},
  };
  const pits=Array.from(COURSE).flatMap((k,i)=>k==='P'?[i]:[]);
  const POT=4, HOLD_AT=6.5, EXIT_AT=10.5;
  const bass=[42,42,45,47,42,42,49,47], tune=[66,69,73,76,78,76,73,71,66,69,73,81,79,76,74,69];
  function song(ac,out,t,k,m,d,mel) {
    const endless=typeof G!=='undefined'&&G&&G.bus===out&&G.endless;
    const i=Math.floor((k-4*INTRO)/32), s=k-INTRO*4-i*32, key=!endless&&COURSE[i];
    if(!endless&&i===COURSE.length){
      if(!s)for(const n of [42,54,61,66,69])osc(ac,out,'triangle',mtof(n),t,.77,.086);
      return;
    }
    const tap=key?beats[key].you.includes(s/4):s%(m==='R'?2:4)===0;
    const r=(Math.floor(k/16)%8+8)%8, n=bass[r];
    if(tap){
      osc(ac,out,'sine',124,t,.165,.235,43);
      osc(ac,out,'triangle',908,t,.09,.102,497);
      osc(ac,out,'triangle',mtof(n+(s%8===6?12:0)),t,.23,.185);
      if(key==='P')osc(ac,out,'sine',1264,t,.075,.083,1660);
    } else if(s%4===0)osc(ac,out,'sine',104,t,.1,.09,61);
    if(s%4===2)noise(ac,out,t,.046,.056,'highpass',6400,.74);
    if(s%8===4)noise(ac,out,t,.075,.09,'bandpass',1860,.8);
    if(mel&&tap&&key!=='P'){
      const f=mtof(tune[((k>>1)%16+16)%16]);
      osc(ac,out,'square',f,t,.10,.041);osc(ac,out,'triangle',f*2,t,.12,.082);
    }
    if(mel&&s%8===2)for(const a of [12,19])osc(ac,out,'triangle',mtof(n+a),t,.13,.043);
    if(key==='K'&&s===0)osc(ac,out,'sine',690,t,.13,.10,950);
  }
  StageKit.song('s008_circuit',{step:song});

  function box(c,x,y,w,h,r,color,lw=0){rr(c,x,y,w,h,r);c.fillStyle=color;c.fill();if(lw){c.strokeStyle=OUT;c.lineWidth=lw;c.stroke();}}
  function oval(c,x,y,rx,ry,color,lw=0){ell(c,x,y,rx,ry);c.fillStyle=color;c.fill();if(lw){c.strokeStyle=OUT;c.lineWidth=lw;c.stroke();}}
  function line(c,x,y,xx,yy,col,w){
    c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  StageKit.cat('s008_neon',{
    base:'mike',fur:'#e1ffff',a:'#37bbab',b:'#5031a0',ear:'#ffc38a',
    deco(c,o,part) {
      if(part!=='head')return;
      c.save();c.rotate(.06);
      c.beginPath();c.moveTo(-61,-29);c.quadraticCurveTo(-65,-62,1,-64);
      c.quadraticCurveTo(65,-62,62,-24);c.lineTo(48,-19);c.lineTo(47,-36);
      c.lineTo(-53,-36);c.closePath();c.fillStyle='#5b4bcb';c.fill();c.lineWidth=4;c.strokeStyle=OUT;c.stroke();
      box(c,-54,-40,109,11,5,mint,3);
      line(c,-21,-58,11,-60,mint,4);line(c,5,-50,31,-54,ice,3);
      c.restore();
    },
  });

  function city(c,L,S,T){
    const {W,H,gy,s}=L,y=gy-90*s;
    const g=c.createLinearGradient(0,0,0,y);g.addColorStop(0,'#162557');g.addColorStop(1,'#855fc3');
    c.fillStyle=g;c.fillRect(0,0,W,H);
    circ(c,W*.72,y*.32,Math.min(W*.12,H*.105),'#fef6b6');
    for(let i=0;i<34;i++)circ(c,W*frac(.29+i*.271),y*(.09+.48*frac(i*.383)),(1+i%2)*s, '#9ae9ff');
    for(let i=0;i<Math.ceil(W/(48*s))+2;i++){
      const x=i*48*s,h=(30+90*frac(i*.372))*s;
      box(c,x-4*s,y-h,46*s,h+30*s,3*s,i%2?'#263764':'#212e56');
      for(let j=0;j<4;j++)for(let k=0;k<2;k++)box(c,x+(6+k*17)*s,y-h+(10+j*13)*s,7*s,5*s,1*s,
        (i+j+k)%3===0?mint:'#e588e8');
    }
    box(c,-6,y-12*s,W+12,H-y+12*s,0,'#3e5782',5*s);
  }

  const roadY=(x,bend)=>-59*Math.cos(clamp(x/350,-1.4,1.4)*1.57)*bend;
  const laneY=(x,bend)=>roadY(x,bend)+35;
  const pitOffset=x=>64*eIO(clamp((x+266)/110))*eIO(clamp((274-x)/120));
  function strokeRoad(c,w,bend,off,thick,col,pitLine=false) {
    c.beginPath();
    for(let j=0;j<=32;j++){
      const x=-w/2-32+(w+64)*j/32,y=roadY(x,bend)+off+(pitLine?pitOffset(x):0);
      if(j)c.lineTo(x,y);else c.moveTo(x,y);
    }
    c.lineWidth=thick;c.strokeStyle=col;c.stroke();
  }
  function road(c,W,bend,open,t){
    strokeRoad(c,W,bend,0,183,ink);
    strokeRoad(c,W,bend,0,173,'#263258');
    for(const d of [-1,1])strokeRoad(c,W,bend,d*81,4,d>0?hot:mint);
    const a=SET.reduced?0:frac(t*1.3)*84;
    for(let j=0;j<Math.ceil(W/84)+2;j++){
      const x=-W/2+j*84-a;
      line(c,x,roadY(x,bend),x+34,roadY(x+34,bend),ice,4);
    }
    if(open){
      c.save();c.beginPath();c.rect(-258,-180,530,345);c.clip();
      strokeRoad(c,W,bend,21,64,ink,true);
      strokeRoad(c,W,bend,21,54,'#3b6978',true);
      strokeRoad(c,W,bend,21,4,mint,true);c.restore();
    }
  }

  function wheel(c,x,y,turn){
    c.save();c.translate(x,y);c.rotate(turn);
    circ(c,0,0,17,OUT,3);circ(c,0,0,10,'#56608a',3);
    line(c,-5,0,5,0,ice,2);line(c,0,-5,0,5,ice,2);c.restore();
  }
  function kart(c,K,kind,x,y,bend,pose,boost,t){
    c.save();c.translate(x,y);
    c.rotate(SET.reduced?0:.14*bend+.025*pose.lean);
    const ally=kind==='mike', paint=ally?hot:mint, spin=SET.reduced?0:t*(boost?22:15);
    if(boost)for(let i=0;i<3;i++){
      const u=frac(t*2+i/3);
      line(c,-50-u*48,14-i*6,-68-u*45,14-i*6,i%2?yellow:mint,5-u*3);
    }
    oval(c,0,22,64,12,'rgba(8,14,35,.46)');
    box(c,-63,-15,113,37,12,ink,5);
    box(c,-65,-13,133,28,10,paint,5);
    box(c,40,-20,30,28,9,paint,4);box(c,48,-14,19,7,4,ice,0);
    box(c,-67,-27,18,13,3,paint,4);box(c,-65,5,12,7,3,yellow,2);
    const ds=pose.ds>=0?pose.ds:8, lean=pose.lean+.07*Math.exp(-7*ds);
    K.drawCat(c,{x:-6,y:24,sc:.57,kind,headOnly:true,look:1,lean,face:boost?'shout':pose.ant>.4?'det':'n'});
    K.paw(c,{x:21,y:-18},K.catDef(kind).fur);
    line(c,20,-12,29,-24,darkTint,5);
    wheel(c,-38,18,spin);wheel(c,43,18,spin+1.7);
    if(boost)line(c,-58,-8,37,-8,yellow,4);
    c.restore();
  }
  const darkTint='#251e46';

  function pitState(C,T) {
    for(const i of pits){
      const from=C.t0+(INTRO+i*8)*C.beat, u=(T-from)/C.beat;
      if(u < -4 || u > EXIT_AT+1)continue;
      const targets=pit.map(q=>C.tg.find(g=>Math.abs(g.t-(from+q*C.beat))<1e-7));
      const hits=targets.filter(g=>g&&(g.j==='e'||g.j==='g')).length;
      const earned=hits>=POT&&u>=HOLD_AT;
      const join=earned?eIO(clamp((u-HOLD_AT)/.8))*eIO(clamp((EXIT_AT+.8-u)/1.3)):0;
      return {u,targets,hits,earned,join};
    }
    return null;
  }
  function pitPads(c,p){
    box(c,-90,-224,180,43,16,ink,5);
    for(let j=0;j<pit.length;j++){
      const g=p.targets[j],hit=g&&(g.j==='e'||g.j==='g'),now=!g?.j&&Math.abs(p.u-pit[j])<.26;
      circ(c,-56+j*28,-202,now?9:7,hit?mint:g?.j?'#a16b91':now?yellow:'#5d7299',2);
    }
  }
  function finish(c,x,y,done) {
    for(let r=0;r<12;r++)for(let k=0;k<2;k++)box(c,x-10+k*10,y-80+r*13,10,13,0,(k+r)%2?ice:ink);
    if(done)for(let j=0;j<5;j++)spark(c,x-22+j*13,y-60+j*16,7+j,mint,3);
  }

  function clipLegacy(c,L,S,T){
    const {C,cap}=S,k=cap.k,a=T-cap.t,dur=(k==='Y'?.9:1.5)*C.bar;
    if(!C.bars[7]?.p||a<0||a>=dur||k==='P'||k==='K'||k==='F')return;
    const x=k==='R'?-218:218,sc=(a<.14?eBack(a/.14):a>dur-.15?(dur-a)/.15:1)*
      (1+.035*Math.sin(TAU*frac((T-C.t0)/C.beat)));
    c.save();c.font='42px '+LF;const w=c.measureText(callTable(C)[k][0]).width+42*(k==='R'||k==='L'?2.25:1.1);c.restore();
    const z=Math.max(w/2+8,78)*sc, h=L.H/L.s+180, span=L.W/L.s+180, sh=42*1.55/2-4, dy=90-sh;
    const tail=sh+44*dy/Math.hypot(178-Math.min(w*.25,178),dy)+8;
    // Engine restores the scene clip before the gameplay HUD.
    c.beginPath();c.rect(-span,-h,span*2,h*2);c.rect(x-z,-352-42*sc,2*z,(42+tail)*sc);c.clip('evenodd');
  }

  function draw(c,L,S,T,tv,K){
    c.save();c.lineCap='round';c.lineJoin='round';
    const C=S.C, beat=(T-C.t0)/C.beat, actual=!!C.bars[7]?.p;
    const segment=Math.floor((beat-INTRO)/8), phase=beat-INTRO-segment*8;
    const key=actual?COURSE[segment]:null, previous=actual?COURSE[segment-1]:null;
    const bend=lerp(previous==='K'?1:.43,key==='K'?1:.43,eIO(clamp(phase/.75)))*(.78+.16*Math.cos(beat*TAU/16));
    const state=actual?pitState(C,T):null, width=L.W/L.s;
    const start=C.t0+C.bar, progress=clamp((T-start)/(C.end-start)), edge=244;
    const base=-210+progress*(edge+215), won=actual&&progress>=1&&S.gauge>=P.clearLine;
    const lead=state?state.join*52:0;
    const lag=(1-clamp(S.gauge/P.clearLine))*Math.min(1,progress*3+.12)*48;
    const x=won?edge+22:Math.max(-228,Math.min(edge-14,base-11-lag+lead));
    const r=Math.min(edge+10,base-2+9*progress);
    let y=laneY(x,bend);
    if(state?.join>0)y=lerp(y,roadY(x,bend)+21+pitOffset(x),state.join);
    road(c,width,bend,!!state,T);
    if(actual)finish(c,edge,roadY(edge,bend),won);
    const cp=S.cap.k==='P'||S.cap.k==='K'||S.cap.k==='F'?{k:S.cap.k==='P'?'L':'R',t:S.cap.t}:{k:'S',t:-9};
    c.save();c.translate(0,-69);c.scale(.90,.90);
    drawCaptain(c,{C,cap:cp,lastBad:S.lastBad,nyan:S.nyan},T,tv);c.restore();
    kart(c,K,'s008_neon',r,roadY(r,bend)-36,bend,K.rivalPose(S,tv),false,T);
    kart(c,K,'mike',x,y,bend,K.playerPose(S,tv),lead>=12,T);
    if(state)pitPads(c,state);
    c.restore();clipLegacy(c,L,S,T);
  }
  function sparks(c,p,a,u) {
    if(p.k==='d'){
      const x=p.x*.31+p.vx*a*.57,y=29+p.vy*a*.39+a*a*250;
      line(c,x,y,x-9*(1-u),y+2,u>.5?ice:mint,Math.max(1,4*(1-u)));return true;
    }
    return p.k==='txt'||p.k==='ring'||p.k==='crown';
  }

  StageKit.scene('s008_circuit',{bg:city,draw,part:sparks,speed:false,calls:{F:'FINISH!'}});
  StageKit.define({id:8,name:'NEON',title:{en:'MIDNIGHT KART!',ja:'ミッドナイトカート!'},
    bpm:BPM,stars:2,rival:'s008_neon',theme:'river',scene:'s008_circuit',song:'s008_circuit',course:COURSE,beats});
})();
