/* stages/s007.js - STAGE 7: MAPLE / PANCAKE FEAST!   owner: codex
   Dots / GPT-6.3 Astra: an eating contest, with procedural art and sound. */
(function () {
  'use strict';
  const BPM=108, INTRO=28, COURSE='AABCDAABAABCDAAA';
  const red='#f5527d', mint='#62e4ba', golden='#ffdf56', dough='#f6ba65', cream='#fff4d4', dark='#492951';
  const BITE=[0,1,2,4,5,6], BIG=[0,1.5,3,4.5,6,7], HOLD=[0,1,2,3,4,5], RESTART=[0,1.5,3,4,5,6,7];
  const beats={
    A:{base:'S',you:BITE,rival:BITE,call:' '},
    B:{base:'L',you:BIG,rival:BIG,call:'BIG BITE!'},
    C:{base:'S',you:HOLD,rival:HOLD,call:' '},
    D:{base:'R',you:RESTART,rival:RESTART,call:'SIP!'},
  };
  const roots=[48,52,50,55,48,45,50,55];
  const tunes=[[72,74,76,79,81,79,76,74],[71,74,76,79,81,83,79,76],[69,72,74,77,81,77,74,72],[67,71,74,77,79,74,71,74]];
  function song(ac,out,t,k,m,d,mel) {
    const endless=typeof G!=='undefined'&&G&&G.bus===out&&G.endless;
    const i=Math.floor((k-INTRO*4)/32), s=k-INTRO*4-i*32, key=!endless&&COURSE[i];
    const drink=key==='C'&&COURSE[i+1]==='D';
    if(!endless&&i===COURSE.length){
      if(!s)for(const n of [48,55,60,64,69,74])osc(ac,out,'triangle',mtof(n),t,.71,.084);
      return;
    }
    // Wait through the tea break. The bell teaches the exact 1.5-beat
    // comeback gap, clear of both the previous and next input windows.
    if(drink&&s>=24){
      if(s===26)osc(ac,out,'sine',1170,t,.18,.18,1318);
      return;
    }
    if(key==='D'&&!s)osc(ac,out,'triangle',1568,t,.11,.13);
    const tap=key?beats[key].you.includes(s/4):s%(m==='R'?2:4)===0;
    const r=(Math.floor(k/16)%8+8)%8, n=roots[r], phrase=tunes[r%4];
    if(tap){
      osc(ac,out,'triangle',612,t,.078,.112,434);
      osc(ac,out,'sine',111,t,.15,.23,61);
      osc(ac,out,'triangle',mtof(n+(s%16===8?7:0)),t,.24,.193);
    }
    const swung=s%8===3||s%8===7;
    if(swung)noise(ac,out,t,.075,.105,'bandpass',2350,1);
    if(mel&&(tap||swung&&s%16===7)){
      const f=mtof(phrase[((k>>1)%8+8)%8]);
      osc(ac,out,'sine',f,t,.18,.129);
      osc(ac,out,'triangle',f*2,t,.075,.056);
    }
    if(swung&&s%16===7)for(const a of [12,16,19])
      osc(ac,out,'triangle',mtof(n+a),t,.10,.047);
  }
  StageKit.song('s007_picnic',{step:song});

  function box(c,x,y,w,h,r,fill,lw=0){rr(c,x,y,w,h,r);c.fillStyle=fill;c.fill();if(lw){c.strokeStyle=OUT;c.lineWidth=lw;c.stroke();}}
  function oval(c,x,y,rx,ry,fill,lw=0){ell(c,x,y,rx,ry);c.fillStyle=fill;c.fill();if(lw){c.strokeStyle=OUT;c.lineWidth=lw;c.stroke();}}
  function line(c,x,y,xx,yy,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.lineWidth=w;c.strokeStyle=color;c.stroke();}
  function berry(c,x,y,r) {
    c.save();c.translate(x,y);c.scale(r/10,r/10);
    c.beginPath();c.moveTo(-11,-5);c.bezierCurveTo(-14,10,0,17,0,17);c.bezierCurveTo(5,16,16,1,9,-6);c.closePath();
    c.fillStyle=red;c.fill();c.lineWidth=3;c.strokeStyle=OUT;c.stroke();
    line(c,-6,-6,7,-6,'#279e65',5);line(c,0,-7,1,-13,'#279e65',5);
    for(const [xx,yy] of [[-5,1],[3,1],[0,7]])circ(c,xx,yy,1.4,golden);
    c.restore();
  }
  StageKit.cat('s007_maple',{
    base:'mike',fur:'#ffe8b9',a:'#d47745',b:'#5c3261',ear:'#fdb5be',
    deco(c,o,part){
      if(part!=='head')return;
      box(c,-44,-54,80,16,7,dark,4);
      for(const [x,y,r] of [[-31,-56,9],[-14,-63,12],[0,-55,11]])circ(c,x,y,r,cream,4);
      berry(c,23,-55,8);
    },
  });

  function fair(c,L){
    const {W,H,gy,s}=L, y=gy-97*s;
    const sky=c.createLinearGradient(0,0,0,y);sky.addColorStop(0,'#68cfee');sky.addColorStop(1,'#fef0c5');
    c.fillStyle=sky;c.fillRect(0,0,W,H);
    circ(c,W*.83,y*.33,Math.min(H*.1,W*.13),'#fff9ad');
    for(let i=0;i<7;i++)oval(c,(i+.25)*W/6,y*(.60+(i%2)*.14),W/7,39*s,'#a5e79a');
    for(const d of [-1,1]){
      const x=W/2+d*W*.32;
      box(c,x-61*s,y-83*s,122*s,97*s,8*s,'#fff1c9',4*s);
      for(let j=0;j<5;j++)box(c,x+(-60+24*j)*s,y-91*s,24*s,34*s,3*s,j%2?cream:d<0?red:mint,3*s);
      oval(c,x,y-30*s,30*s,15*s,d<0?red:mint,3*s);
    }
    c.fillStyle='#75d297';c.fillRect(0,y+10*s,W,H);
    const flagY=y*.27;
    line(c,0,flagY,W,flagY+36*s,OUT,4*s);
    for(let j=0;j<11;j++){
      const x=(j+.3)*W/11, fy=flagY+j*3.3*s;
      c.beginPath();c.moveTo(x,fy);c.lineTo(x+25*s,fy+2*s);c.lineTo(x+11*s,fy+27*s);c.closePath();
      c.fillStyle=[red,mint,golden][j%3];c.fill();c.strokeStyle=OUT;c.lineWidth=2*s;c.stroke();
    }
  }

  function cake(c,x,y,sc,bites,rare){
    const whole=Math.floor(bites/4), nib=bites%4, rise=Math.max(1,6-whole);
    c.save();c.translate(x,y);c.scale(sc,sc);
    oval(c,0,6,74,15,mint,5);oval(c,0,0,74,14,cream,4);
    for(let j=0;j<rise;j++){
      const yy=-12-j*11,w=54-j*3;
      box(c,-w,yy-10,w*2,(j%2?19:20),10,rare?'#ffe984':dough,3);
      line(c,-w+8,yy+3,w-9,yy+3,rare?'#d99754':'#c27a54',3);
      if(j!==rise-1)continue;
      oval(c,0,yy-9,w,11,rare?'#fff0ac':'#df9e55',3);
      for(let k=0;k<nib;k++)oval(c,w-6-k*12,yy-9+(k%2)*5,9,7,'#fff5cc',2);
      if(nib===0){box(c,-11,yy-18,22,12,3,golden,3);berry(c,-22,yy-19,7);}
      else for(const d of [-1,1])circ(c,d*14,yy-15,2,cream);
    }
    c.restore();
  }
  function teacup(c,x,y,sc,sip){
    c.save();c.translate(x,y);c.scale(sc,sc);c.rotate(sip?-.26:0);
    oval(c,20,3,10,10,cream,4);box(c,-20,-14,40,32,9,'#51d8ad',4);
    oval(c,0,-13,20,7,cream,4);oval(c,0,-13,15,4,'#9e654c');
    c.restore();
  }
  function eater(c,K,x,S,tv,sd,kind,sip) {
    const isYou=sd<0,p=isYou?K.playerPose(S,tv):K.rivalPose(S,tv);
    const ds=p.ds>=0?p.ds:8, nom=Math.exp(-ds*9), fur=K.catDef(kind).fur;
    const head=-22.5-sip*7, sy=.95+.12*nom;
    const face=sip>.3?'joy':ds<.15?'shout':isYou?'n':'smug';
    K.drawCat(c,{x,y:head,kind,sc:.88,sy,face,lean:-sd*(p.lean+.03*nom),look:0,ear:nom*.17,tail:nom*.14});
    const py=-64-30*nom;
    for(const d of [-1,1]){
      const sx=x+d*27, ey=py-sip*45, ex=sx-sip*d*10;
      K.arm(c,{x:sx,y:-92},{x:ex,y:ey},fur);K.paw(c,{x:ex,y:ey},fur);
    }
    teacup(c,x+sd*(69-sip*48),-11-sip*111,.75,sip>.3);
  }
  function firstCrown(S,T){
    if(S.cnt.e+S.cnt.g<24)return null;
    let n=0;
    for(const g of S.C.tg){
      if(g.t>T+P.goodMs/1000)break;
      if((g.j==='e'||g.j==='g')&&++n===24)return g.t;
    }
    return null;
  }
  function crown(c,x,y,scale){
    c.save();c.translate(x,y);c.scale(scale,scale);
    c.beginPath();c.moveTo(-36,21);c.lineTo(-45,-21);c.lineTo(-18,-4);
    c.lineTo(0,-35);c.lineTo(18,-4);c.lineTo(45,-21);c.lineTo(36,21);c.closePath();
    c.fillStyle=golden;c.fill();c.lineWidth=5;c.strokeStyle=OUT;c.stroke();
    for(const u of [-22,22])circ(c,u,3,5,mint,2);
    berry(c,0,9,9);c.restore();
  }

  function muteStock(c,L,S,T){
    const {C,cap}=S,k=cap.k,age=T-cap.t,dur=(k==='Y'?.9:1.5)*C.bar;
    if(!C.bars[7]?.p||age<0||age>=dur||k==='B'||k==='D'||k==='F')return;
    const x=k==='R'?-218:218,y=-352,sc=(age<.14?eBack(age/.14):age>dur-.15?(dur-age)/.15:1)*
      (1+.035*Math.sin(TAU*frac((T-C.t0)/C.beat)));
    c.save();c.font='42px '+LF;
    const w=c.measureText(callTable(C)[k][0]).width+42*(k==='R'||k==='L'?2.25:1.1);c.restore();
    const z=Math.max(w/2+8,78)*sc, h=L.H/L.s+180, span=L.W/L.s+180;
    const shoulder=42*1.55/2-4,dy=90-shoulder;
    const tail=shoulder+44*dy/Math.hypot(178-Math.min(w*.25,178),dy)+8;
    // drawGame restores this local overlay clip before drawing the notes and HUD.
    c.beginPath();c.rect(-span,-h,span*2,h*2);c.rect(x-z,y-42*sc,2*z,(42+tail)*sc);c.clip('evenodd');
  }
  function draw(c,L,S,T,tv,K){
    c.save();c.lineCap='round';c.lineJoin='round';
    const {C}=S, beat=(T-C.t0)/C.beat+1e-9, i=Math.floor((beat-INTRO)/8), p=beat-INTRO-i*8;
    const actual=!!C.bars[7]?.p, key=actual?COURSE[i]:null, width=L.W/L.s;
    const drink=key==='C'&&COURSE[i+1]==='D'&&p>=6;
    const sip=drink?clamp((p-6)*3)*clamp((8-p)*3):0;
    const cp=S.cap.k==='D'||S.cap.k==='B'||S.cap.k==='F'?{t:S.cap.t,k:S.cap.k==='D'?'L':'R'}:{k:'S',t:-9};
    c.save();c.translate(0,-59);c.scale(.93,.93);
    drawCaptain(c,{C,cap:cp,nyan:S.nyan,lastBad:S.lastBad},T,tv);c.restore();
    const a=actual?firstCrown(S,T):null, dt=a==null?-1:T-a, paid=dt>=0;
    const x=L.port?143:168, bites=S.cnt.e+S.cnt.g;
    eater(c,K,-x,S,tv,-1,'mike',sip);eater(c,K,x,S,tv,1,'s007_maple',sip);
    box(c,-width/2-5,0,width+10,103,8,paid?'#ffc984':'#ffb1c4',6);
    for(let j=0;j<Math.ceil(width/77)+2;j++){
      const xx=-width/2+j*77;
      box(c,xx,8,38,89,3,paid?'#ffe5a4':'#ffd7de');
      if(paid)for(let k=0;k<3;k++)circ(c,xx+12+k*11,78+Math.sin(j+k)*8,3,[red,mint,golden][k]);
    }
    line(c,-width/2,68,width/2,68,paid?'#e89a46':'#eb81a1',7);
    cake(c,-x,20,.92,bites%24,paid);
    cake(c,x,20,.92,S.rvi%24,false);
    let recent=S.hi&&(S.hi.k==='e'||S.hi.k==='g')?T-S.hi.t:9;
    if(recent>=0&&recent<.22&&S.pStroke>=0){
      const u=recent/.22;
      oval(c,-x+u*20,-18-u*51,7*(1-u)+2,4,dough,2);
      for(const d of [-1,1])circ(c,-x+d*u*39,-23-u*30,2.8,cream);
    }
    if(paid){
      const y=-95-56*Math.max(0,1-dt/1.25);
      crown(c,-x,y,(SET.reduced?1:.8+Math.min(dt*4,.25)));
      if(dt<2.5)for(let j=0;j<8;j++){
        const t=dt*.8+j*.21,r=15+j*8;
        star(c,-x+Math.cos(t*3)*r,y+Math.sin(t*3)*r,.5+r*.12,SET.reduced?0:t, j%2?mint:golden,2);
      }
    }
    c.restore();muteStock(c,L,S,T);
  }
  function crumbs(c,p,a,u){
    if(p.k==='d'){
      oval(c,p.x*.45+p.vx*a*.48,47+p.vy*a*.29+220*a*a,Math.max(1,p.r*(1-u)),2.9,'#fff4c5');return true;
    }
    return p.k==='txt'||p.k==='ring'||p.k==='crown';
  }

  StageKit.scene('s007_fair',{bg:fair,draw,part:crumbs,speed:false,calls:{F:'LAST BITE!'}});
  StageKit.define({id:7,name:'MAPLE',title:{en:'PANCAKE FEAST!',ja:'パンケーキ大食い対決!'},
    bpm:BPM,stars:2,rival:'s007_maple',theme:'river',scene:'s007_fair',song:'s007_picnic',course:COURSE,beats});
})();
