/* stages/s009.js - STAGE 9: ORBIT / COMET COUNTER!   owner: codex
   Dots / GPT-6.3 Astra: a no-new-controls space encounter, drawn and scored procedurally. */
(function () {
  'use strict';
  const BPM=126, INTRO=28, COURSE='AAAZCAAAAZCAAAAA';
  const pink='#ff6abc', aqua='#7bfff2', sky='#97c7ff', starGold='#fff091', ink='#171b4c', ice='#f8fbff';
  const normal=[0,1,2,3,4,5,6,7], drift=[0,1,2,3,4,5], rivalDrift=[0,.5,1.5,2.5,3.5,4.5,5.5];
  const charge=[0,1.5,3,4.5], reply=[...charge,6,7], LOCK=5.25, REVEAL=7;
  const waves=Array.from(COURSE).flatMap((k,i)=>k==='C'?[i]:[]);
  const beats={
    A:{base:'S',you:normal,rival:normal,call:' '},
    Z:{base:'L',you:drift,rival:rivalDrift,call:'DRIFT!'},
    C:{base:'R',you:reply,rival:reply,call:'SHIELD!'},
  };
  const roots=[45,45,48,48,43,43,50,50];
  const keys=[[69,72,76,81,79,76,74,72],[67,72,76,79,84,81,79,76],[67,71,74,79,81,79,74,71],[69,74,77,81,86,81,77,74]];
  function score(ac,out,t,k,m,d,mel) {
    const endless=typeof G!=='undefined'&&G&&G.bus===out&&G.endless;
    const i=Math.floor((k-4*INTRO)/32), s=k-INTRO*4-i*32, key=!endless&&COURSE[i];
    if(!endless&&i===COURSE.length){
      if(!s)for(const n of [45,57,60,64,69,76])osc(ac,out,'sine',mtof(n),t,1,.088);
      return;
    }
    if(key==='Z'&&s>=24){
      if(s===26)osc(ac,out,'triangle',1046.5,t,.16,.19,1318.5);
      return;
    }
    if(key==='C'&&!s)osc(ac,out,'triangle',1567.98,t,.105,.135);
    const tap=key?beats[key].you.includes(s/4):s%(m==='R'?2:4)===0;
    const row=(Math.floor(k/16)%8+8)%8, n=roots[row], melody=keys[Math.floor(row/2)];
    if(tap){
      osc(ac,out,'sine',116,t,.16,.22,47);
      osc(ac,out,'triangle',732,t,.084,.103,414);
      osc(ac,out,'sine',mtof(n),t,.26,.209);
      if(key==='C'&&charge.includes(s/4))osc(ac,out,'sine',1722,t,.075,.075,1835);
    }
    if(key==='Z'&&rivalDrift.includes(s/4)&&!tap)
      osc(ac,out,'triangle',403,t,.109,.084,273);
    if(mel&&tap){
      const f=mtof(melody[((k>>1)%8+8)%8]);
      osc(ac,out,'sine',f,t,.27,.112);osc(ac,out,'sine',f*2,t,.113,.045);
    }
    if(s%16===0&&key!=='Z')for(const a of [12,19,24])osc(ac,out,'triangle',mtof(n+a),t,.37,.034);
    if(s%4===2&&key!=='Z')noise(ac,out,t,.047,.063,'highpass',6500,.7);
  }
  StageKit.song('s009_starlight',{step:score});

  function box(c,x,y,w,h,r,col,lw=0){rr(c,x,y,w,h,r);c.fillStyle=col;c.fill();if(lw){c.strokeStyle=OUT;c.lineWidth=lw;c.stroke();}}
  function oval(c,x,y,rx,ry,col,lw=0){ell(c,x,y,rx,ry);c.fillStyle=col;c.fill();if(lw){c.strokeStyle=OUT;c.lineWidth=lw;c.stroke();}}
  function line(c,x,y,xx,yy,col,lw){
    c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.lineWidth=lw;c.strokeStyle=col;c.stroke();
  }
  StageKit.cat('s009_orbit',{
    base:'kuro',fur:'#2a3967',ear:'#eab7ff',belly:'#4776a6',ln:'#d2f8ff',eye:'#a8ff90',
    band:'#a162f7',gem:'#72fff1',hb:'#5d3995',hbs:'#e6cbff',blush:'rgba(137,224,235,.44)',
    deco(c,o,part){
      if(part!=='head')return;
      c.save();c.translate(47,-41);c.rotate(.39);oval(c,0,0,12,23,aqua,3);
      line(c,-13,0,13,0,ink,4);line(c,0,-21,0,21,ink,4);circ(c,0,0,3,starGold);c.restore();
    },
  });

  function volley(S,T,i){
    const C=S.C,start=C.t0+(INTRO+i*8)*C.beat, u=(T-start)/C.beat;
    const tgt=charge.map(q=>C.tg.find(g=>Math.abs(g.t-(start+q*C.beat))<1e-7));
    const hits=tgt.filter(g=>g&&(g.j==='e'||g.j==='g')).length;
    return {u,tgt,hits,bounce:hits>=3&&u>=LOCK};
  }
  function orbitView(S,T) {
    if(!S.C.bars[7]?.p)return {active:null,revealed:false};
    let active=null,revealed=false;
    for(const i of waves) {
      const start=S.C.t0+(INTRO+i*8)*S.C.beat;
      if(T<start-2.001*S.C.beat)continue;
      const o=volley(S,T,i);
      if(o.u<=9.55)active=o;
      if(o.bounce&&o.u>=REVEAL)revealed=true;
    }
    return {active,revealed};
  }

  const fish=[[0,.14],[.09,.29],[.22,.28],[.31,.14],[.22,.03],[.09,0],[0,.14],[-.12,.04],[-.12,.24],[0,.14]];
  function cosmos(c,L,S,T) {
    const {W,H,gy,s}=L, seen=orbitView(S,T).revealed;
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,seen?'#2e277f':'#141a55');g.addColorStop(.68,seen?'#427763':'#462863');g.addColorStop(1,'#16254a');
    c.fillStyle=g;c.fillRect(0,0,W,H);
    const px=W*.76,py=gy*.38,pr=Math.min(W*.15,H*.14);
    c.save();c.translate(px,py);c.rotate(-.22);
    oval(c,0,0,pr*1.51,pr*.37,'#8a6fc3');
    oval(c,0,0,pr,pr,seen?'#9bbce8':'#708ac6');
    oval(c,-pr*.28,-pr*.28,pr*.31,pr*.20,seen?'#ceeded':'#a6b7ed');
    c.restore();
    if(seen){
      c.globalAlpha=.55;
      for(let j=0;j<3;j++){
        c.beginPath();c.moveTo(-16,gy*(.45+j*.085));
        c.bezierCurveTo(W*.29,gy*(.1+j*.03),W*.58,gy*(.72+j*.04),W+16,gy*(.24+j*.08));
        c.lineWidth=(21+j*8)*s;c.strokeStyle=['#4be5ae','#6bf0ca','#d484fc'][j];c.stroke();
      }
      c.globalAlpha=1;
      const a=Math.min(W*.77,H*.38);
      for(let j=1;j<fish.length;j++){
        const p=fish[j-1],u=fish[j],x=W*.42+u[0]*a,y=gy*.26+u[1]*a;
        line(c,W*.42+p[0]*a,gy*.26+p[1]*a,x,y,ice,2.3*s);spark(c,x,y,(3.5+j%2)*s,starGold,1.4*s);
      }
    }
    for(let j=0;j<47;j++){
      const x=W*frac(j*.327-.014*(SET.reduced?0:T)), y=H*frac(.16+j*.238);
      circ(c,x,y,(1.1+(j%4)*.36)*s,j%3?ice:starGold);
    }
  }

  function pod(c,K,x,y,kind,pose,guard,flight){
    const me=kind==='mike', col=me?aqua:pink, ds=pose.ds>=0?pose.ds:8;
    const bob=SET.reduced?0:3*Math.sin(flight*TAU), beam=Math.exp(-ds*7);
    c.save();c.translate(x,y+bob);
    oval(c,0,20,84,18,'rgba(14,14,56,.5)');
    if(guard){
      c.globalAlpha=.26;oval(c,0,-33,90,83,aqua);c.globalAlpha=1;
      c.beginPath();c.arc(0,-31,90,-1.42,1.42);c.lineWidth=5;c.strokeStyle=aqua;c.stroke();
    }
    oval(c,0,-25,47,53,'rgba(159,214,255,.35)',5);
    K.drawCat(c,{x:0,y:35,kind,headOnly:true,sc:.54,look:me?1:-1,face:beam>.45?'shout':'n',ear:.08*beam});
    oval(c,0,3,76,23,col,5);oval(c,0,10,59,10,ink,3);
    for(let j=-2;j<=2;j++)circ(c,j*19,8,3+beam, j%2?starGold:ice,2);
    if(beam>.13){
      c.globalAlpha=.7*beam;
      for(let j=0;j<3;j++)line(c,-31+j*27,20,-39+j*31,34+beam*13,col,3+beam*2);
      c.globalAlpha=1;
    }
    c.restore();
  }

  function comet(c,o,beat) {
    const elapsed=o.u, flight=clamp((elapsed+2)/(LOCK+2)), bounce=o.bounce;
    let x=lerp(278,-123,flight), y=-48-75*Math.sin(flight*Math.PI), tint=pink;
    if(elapsed>LOCK){
      const u=clamp((elapsed-LOCK)/4.25);
      if(bounce){x=-123+u*356;y=-48-u*201-45*Math.sin(u*Math.PI);tint=aqua;}
      else{x=-123-u*67;y=-48+u*119;tint='#9974de';c.globalAlpha=1-u;}
    }
    for(let j=6;j>0;j--){
      const s=(bounce&&elapsed>LOCK?-1:1)*j*12;
      oval(c,x+s,y+j*(bounce?4:-2),21-j*2,10-j, j%2?sky:tint);
    }
    circ(c,x,y,16,tint,4);
    c.save();c.translate(x,y);c.rotate(SET.reduced?0:beat*.7);
    star(c,0,0,13,0,starGold,3);c.restore();c.globalAlpha=1;
  }

  function maskStock(c,L,S,T) {
    const {C,cap}=S,k=cap.k,a=T-cap.t,dur=(k==='Y'?.9:1.5)*C.bar;
    if(!C.bars[7]?.p||a<0||a>=dur||k==='Z'||k==='C'||k==='F')return;
    const x=k==='R'?-218:218,sc=(a<.14?eBack(a/.14):a>dur-.15?(dur-a)/.15:1)*
      (1+.035*Math.sin(TAU*frac((T-C.t0)/C.beat)));
    c.save();c.font='42px '+LF;const w=c.measureText(callTable(C)[k][0]).width+42*(k==='R'||k==='L'?2.25:1.1);c.restore();
    const z=Math.max(w/2+8,78)*sc, h=L.H/L.s+180, span=L.W/L.s+180, sh=42*1.55/2-4,dy=90-sh;
    const tail=sh+44*dy/Math.hypot(178-Math.min(w*.25,178),dy)+8;
    // Scope the inherited bubble mask to engine overlays; notes/HUD are drawn after restore.
    c.beginPath();c.rect(-span,-h,span*2,h*2);c.rect(x-z,-352-42*sc,2*z,(42+tail)*sc);c.clip('evenodd');
  }
  function draw(c,L,S,T,tv,K) {
    c.save();c.lineCap='round';c.lineJoin='round';
    const C=S.C, beat=(T-C.t0)/C.beat, o=orbitView(S,T).active, x=L.port?138:163;
    const shiro=S.cap.k==='Z'||S.cap.k==='C'||S.cap.k==='F'?{k:S.cap.k==='Z'?'L':'R',t:S.cap.t}:{k:'S',t:-9};
    box(c,-83,-171,166,108,15,'#394070',5);box(c,-73,-161,146,55,10,'#524c89',3);
    c.save();c.translate(0,-69);c.scale(.90,.90);
    drawCaptain(c,{C,cap:shiro,lastBad:S.lastBad,nyan:S.nyan},T,tv);c.restore();
    pod(c,K,-x,27,'mike',K.playerPose(S,tv),o&&o.hits>=1&&o.u<LOCK+.85,beat*.43);
    pod(c,K,x,21,'s009_orbit',K.rivalPose(S,tv),false,-beat*.42);
    if(o){
      comet(c,o,beat);
      box(c,-x-69,-123,138,35,12,ink,4);
      for(let j=0;j<charge.length;j++){
        const g=o.tgt[j],hit=g&&(g.j==='e'||g.j==='g'),now=!g?.j&&Math.abs(o.u-charge[j])<.31;
        circ(c,-x-42+j*28,-106,now?9:6,hit?aqua:g?.j?pink:now?starGold:'#6475a1',2);
      }
    }
    c.restore();maskStock(c,L,S,T);
  }
  function sparks(c,p,a,u) {
    if(p.k==='d'){circ(c,p.x*.40+p.vx*a*.54,-9+p.vy*a*.39,Math.max(1,p.r*.42*(1-u)),p.x<0?aqua:pink);return true;}
    return p.k==='txt'||p.k==='ring'||p.k==='crown';
  }

  StageKit.scene('s009_space',{bg:cosmos,draw,part:sparks,speed:false,calls:{F:'FINISH!'}});
  StageKit.define({id:9,name:'ORBIT',title:{en:'COMET COUNTER!',ja:'ほうき星カウンター!'},
    bpm:BPM,stars:2,rival:'s009_orbit',theme:'river',scene:'s009_space',song:'s009_starlight',course:COURSE,beats});
})();
