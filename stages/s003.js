/* stages/s003.js - STAGE 3: WASABI / SUSHI BATTLE!   owner: codex
   Dots / GPT-6.3 Astra. Needs the scene and custom rhythm hooks from #3. */
(function () {
  'use strict';
  const BPM = 112, INTRO = 28, COURSE = 'AEBDAAHCEBDAHGBA';
  const pink = '#ff4767', mint = '#60ebc7', gold = '#ffda4c', paper = '#fff7dc';
  // Rest for only half a bar. One cue previews the gap between the fast taps.
  const REST_AT = 6, RUSH_PULSES = 12, RUSH_EVERY = 2;
  const RUSH_GAP = 8 * RUSH_EVERY / RUSH_PULSES;
  const pulses = {A:8, B:RUSH_PULSES, C:6, D:RUSH_PULSES, E:8, G:6, H:6};
  const pickup = key => key==='E' || key==='G';
  const rush = key => pulses[key]===RUSH_PULSES;
  const playable = (key,i) => !rush(key) || i%RUSH_EVERY===0;
  function order(key, base, call) {
    const n = pulses[key], grid = Array.from({length:n}, (_,i) => i*8/n);
    const rival = pickup(key)?grid.filter(x=>x<REST_AT):grid;
    const you = rival.filter((_,i)=>playable(key,i));
    return {base, you, rival, call};
  }
  const beats = {A:order('A','S',' '), B:order('B','R','SPEED UP!'),
    C:order('C','L',' '), D:order('D','R',' '), E:order('E','S',' '),
    G:order('G','L',' '), H:order('H','L','SLOW!')};
  const pulseCount = i => pulses[COURSE[i]] || 8;
  const starts = [0];
  for (let i = 0; i < COURSE.length; ++i) starts.push(starts[i]+pulseCount(i));

  // An original pentatonic counter song. Each incoming sixteenth schedules
  // the exact sub-beat(s) in its half-open interval, never a rounded triplet.
  const roots = [48,45,41,43,48,45,43,48];
  const hooks = [
    [72,76,79,81,79,76,74,72], [69,72,76,79,76,72,69,67],
    [65,69,72,76,77,76,72,69], [67,71,74,79,81,79,74,71],
  ];
  function music(ac,out,t,k,m,dk,mel) {
    const endless = typeof G !== 'undefined' && G && G.bus === out && G.endless;
    const i = Math.floor((k-INTRO*4)/32), slot = k-INTRO*4-i*32;
    const live = !endless && i>=0 && i<COURSE.length;
    const key = live ? COURSE[i] : null;
    const n = live ? pulseCount(i) : 8, period = dk*32/n;
    const last = !endless && i===COURSE.length;
    if (last) {
      if (!slot) for (const note of [48,60,64,67,72]) osc(ac,out,'triangle',mtof(note),t,.84,.095);
      return;
    }
    if (pickup(key) && slot>=4*REST_AT) {
      const at = 4*(8-RUSH_GAP);
      if (slot<=at && at<slot+1) osc(ac,out,'triangle',978,t+(at-slot)*dk,.11,.18);
      return;
    }
    if (key==='B' && slot===0) osc(ac,out,'triangle',1644,t,.14,.15);
    const row = (i%8+8)%8, motif = hooks[row%4], base = roots[row];
    const j = Math.ceil(slot*n/16);
    if (j >= (slot+1)*n/16) return;
    const when = t+(j*16/n-slot)*dk, step = Math.floor(j/2);
    if (!(j%2)) {
      // The wooden knock is strong on taps and soft on music-only pulses.
      const serve = playable(key,step);
      osc(ac,out,'sine',142,when,.16,serve ? .34 : .16,46);
      osc(ac,out,'triangle',step%2?730:910,when,.07,serve ? .095 : .035,410);
      osc(ac,out,'triangle',mtof(base+(step%4===3?7:0)),when,period*.82,.26);
      if (step%2) noise(ac,out,when,.1,.145,'bandpass',1760,.86);
    } else {
      noise(ac,out,when,.065,.067,'highpass',6500,.8);
      if (!endless && i<0 && m==='R') osc(ac,out,'triangle',910,when,.07,.065,410);
      if (step%2===0) for (const d of [12,19]) osc(ac,out,'triangle',mtof(base+d),when,.15,.06);
    }
    if (mel && (j%2===0 || step%4===2)) {
      const note = motif[(step+(j%2))%8]+(live&&i>=12?12:0), f=mtof(note);
      osc(ac,out,'triangle',f,when,period*.7,.14);
      osc(ac,out,'sine',f*2,when,.12,.056);
      osc(ac,out,'square',f,when,.09,.027);
    }
    if (live && j===2*n-1 && n!==pulseCount(i+1))
      osc(ac,out,'sine',740,when,.13,.1,n<pulseCount(i+1)?1480:370);
  }
  StageKit.song('s003_counter',{step:music});

  function fill(c,color,lw=0) {
    c.fillStyle=color; c.fill();
    if (lw) { c.lineWidth=lw; c.strokeStyle=OUT; c.stroke(); }
  }
  function box(c,x,y,w,h,r,color,lw=0) { rr(c,x,y,w,h,r); fill(c,color,lw); }
  function oval(c,x,y,w,h,color,lw=0) { ell(c,x,y,w,h); fill(c,color,lw); }
  function line(c,x,y,u,v,color,width) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  StageKit.cat('s003_wasabi',{
    base:'mike', fur:'#f1ffed', a:'#39bb97', b:'#174661', ear:'#ffacb4',
    deco(c,o,part) {
      if (part !== 'head') return;
      c.save(); c.rotate(-.09);
      box(c,-60,-42,120,15,7,'#fffdf0',4);
      circ(c,0,-35,8,pink,2);
      for (const d of [-1,1]) {
        c.save(); c.translate(1,-44); c.rotate(d*.56);
        oval(c,0,-12,7,15,'#abeb44',3); c.restore();
      }
      c.restore();
    }
  });

  // Tuna, salmon, tamago, ikura and the seven-plate golden special.
  function sushi(c,x,y,sc,type,angle=0) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(sc,sc);
    box(c,-29,-10,58,24,11,'#fffefa',4);
    if (type===3) {
      box(c,-27,-16,54,28,9,'#1e4356',4);
      for (let i=-2;i<=2;i++) circ(c,i*10,-16-3*(i%2),7,'#ff762e',2);
      line(c,-18,-5,-18,4,'#589b99',4);
    } else {
      const col=[pink,'#ff8b36','#ffdd51',mint,'#ffcc2b'][type];
      box(c,-34,-21,68,20,10,col,4);
      if (type===2) box(c,-7,-21,14,34,2,'#234458',2);
      else for (let i=-2;i<=2;i++) line(c,i*11-2,-16,i*11+4,-6,paper,3);
      if (type===4) star(c,0,-23,13,0,'#fff9aa',3);
    }
    c.restore();
  }
  function plate(c,x,y,sc,col) {
    c.save(); c.translate(x,y); c.scale(sc,sc);
    oval(c,0,5,51,11,col,4); oval(c,0,0,54,11,'#fffbdf',4);
    oval(c,0,0,39,6,col); c.restore();
  }

  function shop(c,L) {
    const {W,H,cx,gy,s}=L, y=gy-35*s, top=gy*.33;
    const sky=c.createLinearGradient(0,top,0,y);
    sky.addColorStop(0,'#44c8ea'); sky.addColorStop(.64,'#9feef2'); sky.addColorStop(1,'#ffebae');
    c.fillStyle=sky; c.fillRect(0,0,W,H);
    circ(c,cx,top+(y-top)*.4,Math.min(W*.25,(y-top)*.36),'#fff2ad');
    for (const d of [-1,1]) {
      const x=cx+d*W*.31;
      for(let j=0;j<3;j++) oval(c,x+(j-1)*34*s,top+(y-top)*.5,47*s,(26-7*Math.abs(j-1))*s,'#fffdec');
      box(c,cx+d*W*.39-12*s,0,24*s,gy,0,'#ba5139',4*s);
    }
    c.fillStyle='#3ca4b3'; c.fillRect(0,y-90*s,W,100*s);
    for (let j=0;j<2;j++) for (let x=-60*s;x<W+65*s;x+=111*s) {
      oval(c,x+j*55*s,y-(60-j*30)*s,64*s,32*s,'#56d7cc',3*s);
      oval(c,x+j*55*s,y-(60-j*30)*s,45*s,22*s,'#91f3df');
    }
    // Split shop curtains and the central fish crest.
    box(c,-8,-8,W+16,top+8,0,'#a92554');
    for(let j=0;j<7;j++) {
      const w=W/7, x=(j+.5)*w;
      box(c,x-w*.5,-8,w,top+8,12*s,j%2?'#fc4561':'#ed3759',4*s);
      box(c,x-w*.48,top-17*s,w*.96,5*s,2,paper);
    }
    for (const d of [-1,1]) {
      const x=cx+d*W*.38;
      line(c,x,top-4*s,x,top+65*s,OUT,5*s);
      box(c,x-34*s,top+48*s,68*s,94*s,30*s,'#ff9e43',5*s);
      for(let j=0;j<4;j++) line(c,x-26*s,top+(68+16*j)*s,x+26*s,top+(68+16*j)*s,'#f66039',4*s);
      box(c,x-17*s,top+140*s,34*s,10*s,3*s,OUT);
    }
    c.save(); c.translate(cx,top*.71); c.scale(s,s);
    circ(c,0,0,43,paper,5); sushi(c,0,4,.97,1,-.2); c.restore();
    box(c,-6,y+27*s,W+12,H-y,0,'#ffd493');
    for(let j=0;j<7;j++) line(c,0,y+(60+j*70)*s,W,y+(60+j*70)*s,'#e9a15e',3*s);
  }

  function cook(c,S,tv,kit,sd,ps,success) {
    const you=sd<0, kind=you?'mike':'s003_wasabi', fur=kit.catDef(kind).fur;
    const ds=ps.ds<0?9:ps.ds, snap=Math.exp(-ds*11), ear=.32*Math.exp(-ds*7)*Math.sin(ds*26);
    const miss=tv-S.lastBad>=0 && tv-S.lastBad<.6, cheer=tv-S.nyan>=0&&tv-S.nyan<.35;
    const face=miss?(you?'oops':'jito'):cheer?'shout':ds<.18?'joy':ps.ant>.4?'det':you?'n':'smug';
    const x=sd*130, lean=-sd*ps.lean;
    kit.drawCat(c,{x,y:16,kind,lean,sy:ps.sy,face,ear,tail:.16*Math.sin(tv*Math.PI)+ear*1.2,look:you?0:-1});
    const xf=kit.catXf(x,16,lean,ps.sy);
    for(const h of [-1,1]) {
      const p={x:x+h*(26+ps.ant*10),y:-23+snap*30-ps.ant*18};
      kit.arm(c,xf(h*34,-80),p,fur); kit.paw(c,p,fur);
    }
    // A real successful input, not the clock, launches each finished nigiri.
    if (success && ds<.28) {
      const u=ds/.28;
      sushi(c,x+sd*u*89,2+u*55-73*Math.sin(u*Math.PI),1-u*.26,you?0:1,sd*u*.48);
    }
  }

  function showCaptain(c,S,T,tv,key,phase) {
    const {C}=S, start=T-phase*C.beat;
    let cap={k:'S',t:-9};
    if (pickup(key) && phase>=8-RUSH_GAP) cap={k:'R',t:start+(8-RUSH_GAP)*C.beat};
    else if (key==='B' && phase<RUSH_GAP/2) cap={k:'R',t:start};
    else if (S.cap.k==='B' || S.cap.k==='H') cap={k:S.cap.k==='B'?'R':'L',t:S.cap.t};
    c.save(); c.translate(0,-36); c.scale(.95,.95);
    // This is the complete engine captain from Stage 1: hat, face, stand and flag.
    drawCaptain(c,{C,cap,lastBad:S.lastBad,nyan:S.nyan},T,tv);
    c.restore();
  }

  function keepOnlyTempoBubbles(c,L,S,T) {
    const {C,cap}=S, k=cap.k, age=T-cap.t, dur=(k==='Y'?.9:1.5)*C.bar;
    if (!C.bars[7]?.p || age<0 || age>=dur || k==='B' || k==='H') return;

    // drawGame restores this scene's clip after drawing its overlays and before the HUD.
    // Exclude only the active legacy call's footprint; hit feedback, cats and HUD stay drawn.
    const x=k==='R'?-218:218, size=42, y=-352;
    const swing=age<.14?eBack(age/.14):age>dur-.15?(dur-age)/.15:1;
    const sc=swing*(1+.035*Math.sin(TAU*frac((T-C.t0)/C.beat)));
    c.save(); c.font=size+'px '+LF;
    const w=c.measureText(callTable(C)[k][0]).width+size*(k==='R'||k==='L'?2.25:1.1);
    c.restore();
    const z=Math.max(w/2+8,78)*sc, h=L.H/L.s+180, span=L.W/L.s+180;
    const shoulder=size*1.55/2-4, dy=90-shoulder;
    const tail=shoulder+44*dy/Math.hypot(178-Math.min(w*.25,178),dy)+8;
    c.beginPath(); c.rect(-span,-h,2*span,2*h);
    c.rect(x-z,y-42*sc,2*z,(42+tail)*sc);
    c.clip('evenodd');
  }
  function draw(c,L,S,T,tv,kit) {
    c.save(); c.lineCap='round'; c.lineJoin='round';
    const {C}=S, beat=(T-C.t0)/C.beat+1e-9, i=Math.floor((beat-INTRO)/8);
    const section=C.bars[7+i*2]?.p, n=section?pulseCount(i):8, phase=beat-INTRO-i*8;
    const done=i===COURSE.length && C.bars[7]?.p;
    const pulse=section?starts[i]+phase*n/8:done?starts[i]+phase:beat-INTRO;
    const wave=1-frac(pulse), w=L.W/L.s;
    const pp=kit.playerPose(S,tv), rp=kit.rivalPose(S,tv);
    const ok=S.hi && (S.hi.k==='e'||S.hi.k==='g') && Math.abs(S.pStroke-S.hi.t)<.001;
    const served=S.cnt.e+S.cnt.g, goldReady=S.gauge>=P.clearLine;
    showCaptain(c,S,T,tv,section?COURSE[i]:null,phase);
    for (const sd of [-1,1]) {
      const h=sd<0?S.gauge:Math.min(P.clearLine,Math.max(0,beat-4)/(C.bars.length*4-8)*P.clearLine);
      const count=Math.floor(h/10+.00001);
      for(let j=0;j<count;j++) plate(c,sd*258,-9-j*11,.8,j===6?gold:sd<0?pink:mint);
    }
    cook(c,S,tv,kit,-1,pp,ok); cook(c,S,tv,kit,1,rp,true);
    box(c,-w/2-5,11,w+10,60,8,'#da7739',6);
    for (const d of [-1,1]) {
      box(c,d*130-76,-3,152,41,13,'#ffecb9',5);
      sushi(c,d*130,14,.95,d<0?served%4:(S.rvi+1)%4);
    }
    box(c,-w/2-5,66,w+10,103,10,OUT,5);
    box(c,-w/2-5,72,w+10,80,7,'#477f96');
    const pos=SET.reduced?0:frac(pulse/2), index=SET.reduced?0:Math.floor(pulse/2);
    for(let j=-Math.ceil(w/260)-1;j<=Math.ceil(w/260)+1;j++) {
      const x=(j+pos)*130, type=((j-index)%4+4)%4;
      box(c,x-63,78,126,67,8,'#85dcd8',3);
      plate(c,x,118,1,paper); sushi(c,x,105,1,type);
    }
    // Seventh plate = clear threshold. The house special crowns the serving stand.
    box(c,-44,12,88,42,12,'#df385c',5);
    plate(c,0,10,1.08,gold);
    sushi(c,0,-8-(goldReady?wave*5:0),goldReady?1.36:.87,goldReady?4:3);
    if (goldReady) for(const d of [-1,1]) spark(c,d*50,-38,8+wave*7,paper,2);
    c.restore();
    keepOnlyTempoBubbles(c,L,S,T);
  }

  function confetti(c,p,a,u) {
    if (p.k==='txt'||p.k==='ring'||p.k==='crown') return true;
    const x=Math.sign(p.x)*130, y=4;
    if (p.k==='flash') { spark(c,x,y,47*(1-u)+7,'#fff',3); return true; }
    if (p.k==='star') { star(c,x+p.vx*a*.4,y+p.vy*a*.4+160*a*a,12*(1-u),a*7,gold,2); return true; }
    if (p.k!=='d') return false;
    oval(c,x+p.vx*a*.48,y+p.vy*a*.45+340*a*a,Math.max(1,p.r*.48*(1-u)),2.6,paper,1);
    return true;
  }
  StageKit.scene('s003_bar',{bg:shop,draw,part:confetti,speed:false});
  StageKit.define({
    id:3,name:'WASABI',title:{en:'SUSHI BATTLE!',ja:'おすしバトル!'},bpm:BPM,stars:2,
    rival:'s003_wasabi',theme:'river',scene:'s003_bar',song:'s003_counter',course:COURSE,beats,
  });
})();
