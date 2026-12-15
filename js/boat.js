// NEKO BEAT! - boat scene: rowers, captain, judgement pops
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
// ================= boat scene =================
function rowPose(tv,last,next,gap){
  let phi=.06,sy=1,lean=0,ant=0;const ds=tv-last;
  if(ds>=0&&ds<.05){phi=.52;sy=1.12;lean=-.06;}
  else if(ds>=.05&&ds<.45){const u=(ds-.05)/.4,e=eOut(u);phi=lerp(.52,.06,e);sy=1+.12*Math.exp(-(ds-.05)*10);lean=-.06*(1-e);}
  if(next!=null){const a=Math.min(P.antMax,gap*.55),dn=next-tv;
    if(dn>0&&dn<a&&!(ds>=0&&ds<.06)){const e=eOut(Math.min(1,(1-dn/a)*1.8));phi=lerp(phi,-.42,e);sy=lerp(sy,.86,e);lean=lerp(lean,.07,e);ant=e;}}
  return{phi,sy,lean,ant,ds};
}
function nextTarget(S,tv){const tg=S.C.tg;for(let i=Math.max(0,S.tgi-2);i<tg.length;i++){const g=tg[i];if(g.t>tv+1.2)break;if(g.t>tv-.001&&!g.j)return g;}return null}
function playerPose(S,tv){const g=nextTarget(S,tv);return rowPose(tv,S.pStroke,g?g.t:null,g?g.gap:S.C.beat)}
function rivalPose(S,tv){const rv=S.C.rv;let j=S.rvi;while(j>0&&rv[j-1]>tv)j--;const last=j>0?rv[j-1]:-9,next=j<rv.length?rv[j]:null;return rowPose(tv,last,next,next!=null&&j>0?next-last:S.C.beat)}
function catXf(cx,cy,lean,sy){const sx=1+(1-sy)*.7,co=Math.cos(lean),si=Math.sin(lean);return(lx,ly)=>{const X=lx*sx,Y=ly*sy;return{x:cx+X*co-Y*si,y:cy+X*si+Y*co}}}
function rowerInner(c,sd,ps,face,kind,T,look,grip){
  const G={x:sd*215,y:30},ux=sd*Math.cos(ps.phi),uy=Math.sin(ps.phi);
  const cx=sd*118,cy=16,lean=-sd*ps.lean,ds=ps.ds>=0?ps.ds:9;
  const ear=.32*Math.exp(-ds*7)*Math.sin(ds*26);
  drawCat(c,{x:cx,y:cy,kind,lean,sy:ps.sy,face,ear,tail:.16*Math.sin(T*Math.PI)+ear*1.2,look,flut:Math.sin(T*18)*.25});
  const H={x:G.x-ux*235,y:G.y-uy*235},g0={x:G.x-ux*192,y:G.y-uy*192};
  c.lineCap='round';c.beginPath();c.moveTo(G.x,G.y);c.lineTo(H.x,H.y);c.lineWidth=17;c.strokeStyle=OUT;c.stroke();c.lineWidth=9;c.strokeStyle='#f6d29a';c.stroke();
  c.beginPath();c.moveTo(g0.x,g0.y);c.lineTo(H.x,H.y);c.lineWidth=10;c.strokeStyle=grip;c.stroke();
  const xf=catXf(cx,cy,lean,ps.sy),K=catDef(kind);
  const p1={x:G.x-ux*120,y:G.y-uy*120},p2={x:G.x-ux*172,y:G.y-uy*172};
  arm(c,xf(-34,-80),sd<0?p1:p2,K.fur);arm(c,xf(34,-80),sd<0?p2:p1,K.fur);paw(c,p1,K.fur);paw(c,p2,K.fur);
}
function oarOuter(c,sd,ps,blade){
  const G={x:sd*215,y:30},ux=sd*Math.cos(ps.phi),uy=Math.sin(ps.phi);
  c.lineCap='round';c.beginPath();c.moveTo(G.x,G.y);c.lineTo(G.x+ux*215,G.y+uy*215);c.lineWidth=17;c.strokeStyle=OUT;c.stroke();c.lineWidth=9;c.strokeStyle='#f6d29a';c.stroke();
  c.save();c.translate(G.x+ux*212,G.y+uy*212);c.rotate(Math.atan2(uy,ux));rr(c,-40,-18,84,36,15);c.fillStyle=blade;c.fill();c.lineWidth=6;c.strokeStyle=OUT;c.stroke();
  rr(c,20,-18,24,36,10);c.fillStyle='#ff4f6d';c.fill();c.stroke();c.restore();
  circ(c,G.x,G.y,10,'#ffd23b',5);
}
function hullBack(c){
  ell(c,0,0,306,50);c.fillStyle='#8c4d1f';c.fill();
  c.save();ell(c,0,0,306,50);c.clip();c.strokeStyle='#a8622b';c.lineWidth=4;for(let i=-2;i<3;i++){c.beginPath();c.ellipse(0,i*16,300,30,0,Math.PI,TAU);c.stroke();}c.restore();
  c.beginPath();c.ellipse(0,0,306,50,0,Math.PI,TAU);c.lineWidth=17;c.strokeStyle=OUT;c.stroke();c.lineWidth=9;c.strokeStyle='#f0b46c';c.stroke();
}
function hullFront(c){
  const path=()=>{c.beginPath();c.moveTo(306,0);c.bezierCurveTo(300,80,140,122,0,124);c.bezierCurveTo(-140,122,-300,80,-306,0);c.ellipse(0,0,306,50,0,Math.PI,0,true);c.closePath();};
  path();const g=c.createLinearGradient(0,0,0,124);g.addColorStop(0,'#f5ad62');g.addColorStop(1,'#c26f2c');c.fillStyle=g;c.fill();
  c.save();path();c.clip();c.strokeStyle='rgba(120,60,20,.45)';c.lineWidth=4;for(let i=1;i<4;i++){c.beginPath();c.ellipse(0,i*24,320,60,0,0,Math.PI);c.stroke();}
  c.beginPath();c.ellipse(0,20,330,62,0,0,Math.PI);c.lineWidth=17;c.strokeStyle='#ff4f6d';c.stroke();c.restore();
  path();c.lineWidth=7;c.strokeStyle=OUT;c.lineJoin='round';c.stroke();
  c.beginPath();c.ellipse(0,0,306,50,0,0,Math.PI);c.lineWidth=17;c.strokeStyle=OUT;c.stroke();c.lineWidth=9;c.strokeStyle='#f8c886';c.stroke();
  circ(c,0,96,20,'#fff',5);fish(c,2,96,0,'#3fb6ff',.38);
}
function wake(c,T){
  c.beginPath();c.ellipse(0,104,340,34,0,0,Math.PI);c.lineWidth=14;c.strokeStyle='rgba(255,255,255,.7)';c.stroke();
  for(let i=0;i<=20;i++){const a=i/20*Math.PI;const r=10+6*Math.sin(T*TAU+i*1.7);circ(c,Math.cos(a)*345,104+Math.sin(a)*36,r,'#f2fdff');}
}
const SLOTS=[[-50,36,.3],[50,36,-.3],[0,40,0],[-84,42,.5],[84,42,-.5],[-26,20,.15],[26,20,-.2],[0,6,.05],[-56,12,.4],[56,12,-.4],[-18,-8,.2],[18,-10,-.15]];
function drawCaptain(c,S,T,tv){
  const C=S.C;
  rr(c,-62,-160,124,140,10);c.fillStyle='#d8873f';c.fill();c.lineWidth=7;c.strokeStyle=OUT;c.stroke();
  c.lineWidth=4;c.beginPath();c.moveTo(-62,-118);c.lineTo(62,-118);c.moveTo(-62,-78);c.lineTo(62,-78);c.stroke();
  const ca=tv-S.cap.t,k=S.cap.k;
  const shout=ca>=0&&ca<.45,oops=tv-S.lastBad>=0&&tv-S.lastBad<.9,ny=tv-S.nyan>=0&&tv-S.nyan<.4;
  const face=oops?'oops':shout?'shout':ny?'joy':'n';
  const bp=frac((T-C.t0)/C.beat);
  const jump=shout?18*Math.sin(Math.PI*clamp(ca/.3)):0;
  const sy=1+.035*Math.cos(TAU*bp);
  const dir=k==='R'?1:k==='L'?-1:0;
  const ang=dir*.9+(ca>=0&&ca<1.2?.55*Math.exp(-ca*6)*Math.sin(ca*26)*(dir||1):0)+.1*Math.sin(TAU*bp);
  const by=-158-jump;
  drawCat(c,{x:0,y:by,sc:.78,kind:'shiro',sy,face,ear:shout?-.15:0,tail:.2*Math.sin(TAU*bp/2)});
  const sh={x:26,y:by-62*.78*sy},pw={x:sh.x+22+Math.sin(ang)*16,y:sh.y-30};
  const d={x:Math.sin(ang),y:-Math.cos(ang)},n={x:Math.cos(ang),y:Math.sin(ang)};
  const top={x:pw.x+d.x*150,y:pw.y+d.y*150},bot={x:pw.x-d.x*26,y:pw.y-d.y*26};
  c.lineCap='round';c.beginPath();c.moveTo(bot.x,bot.y);c.lineTo(top.x,top.y);c.lineWidth=13;c.strokeStyle=OUT;c.stroke();c.lineWidth=6;c.strokeStyle='#f6d29a';c.stroke();
  const wv=Math.sin(T*14)*8,A=top,B={x:top.x-d.x*66,y:top.y-d.y*66},tip={x:top.x-d.x*30+n.x*84+d.x*wv*.4,y:top.y-d.y*30+n.y*84+wv};
  c.beginPath();c.moveTo(A.x,A.y);c.quadraticCurveTo((A.x+tip.x)/2+d.x*10,(A.y+tip.y)/2+d.y*10+wv*.5,tip.x,tip.y);c.quadraticCurveTo((B.x+tip.x)/2,(B.y+tip.y)/2-wv*.5,B.x,B.y);c.closePath();
  c.fillStyle='#ff4f6d';c.fill();c.lineWidth=5;c.lineJoin='round';c.strokeStyle=OUT;c.stroke();
  circ(c,top.x,top.y,7,'#ffd23b',4);
  arm(c,sh,pw,'#fff');paw(c,pw,'#fff');
  circ(c,-38,by-34,11,'#fff',5);
}
function bubble(c,x,y,txt,size,fill,tfill,sc,tgx,tgy,k){
  c.save();c.font=`${size}px ${LF}`;const tw=c.measureText(txt).width;const aw=(k==='R'||k==='L')?size*.95:0,gap=aw?size*.2:0;
  const w=tw+aw+gap+size*1.1,h=size*1.55;c.translate(x,y);c.scale(sc,sc);
  const bx=Math.sign(tgx-x)*Math.min(w*.25,Math.abs(tgx-x)),by=h/2-4;const dx=tgx-x-bx,dy=tgy-y-by,dl=Math.hypot(dx,dy)||1;const tip={x:bx+dx/dl*44,y:by+dy/dl*44};
  const shp=()=>{rr(c,-w/2,-h/2,w,h,h/2);c.moveTo(bx-14,by-8);c.lineTo(tip.x,tip.y);c.lineTo(bx+14,by-8);c.closePath();};
  shp();c.lineJoin='round';c.lineWidth=13;c.strokeStyle=OUT;c.stroke();c.fillStyle=fill;c.fill();
  const left=-(tw+gap+aw)/2;const txc=k==='L'?left+aw+gap+tw/2:left+tw/2;
  otext1(c,txt,txc,3,size,tfill);
  if(aw){const ax=k==='L'?left+aw/2:left+tw+gap+aw/2,dr=k==='L'?-1:1,a=aw*.5;
    c.beginPath();c.moveTo(ax-dr*a,-a*.32);c.lineTo(ax,-a*.32);c.lineTo(ax,-a*.75);c.lineTo(ax+dr*a,0);c.lineTo(ax,a*.75);c.lineTo(ax,a*.32);c.lineTo(ax-dr*a,a*.32);c.closePath();
    c.fillStyle='#fff';c.fill();c.lineWidth=5;c.strokeStyle=OUT;c.stroke();}
  c.restore();
}
// H = the scene's part(c, p, a, u): returns true when it drew the particle itself (e.g. leaves instead of water drops)
function drawParts(c,S,T,H){
  for(const p of S.parts){const a=T-p.t0;if(a<0||a>p.life)continue;const u=a/p.life;
    if(H&&H(c,p,a,u))continue;
    if(p.k==='d'){const x=p.x+p.vx*a,y=p.y+p.vy*a+700*a*a,r=p.r*(1-u*.6);circ(c,x,y,r,'#effcff');c.lineWidth=3.5;c.strokeStyle='#1f5fae';c.stroke();}
    else if(p.k==='ring'){const rx=(p.big?60:30)+a*(p.big?520:300),ry=rx*.26;ell(c,p.x,p.y,rx,ry);c.lineWidth=(p.big?13:8)*(1-u)+1;c.strokeStyle='#1f5fae';c.stroke();c.lineWidth=(p.big?7:4)*(1-u)+.5;c.strokeStyle='#fff';c.stroke();}
    else if(p.k==='crown'){const h=(u<.3?eOut(u/.3):1-(u-.3)/.7*.85)*100*p.big,w=70*p.big*(.8+u*.5);c.beginPath();c.moveTo(p.x-w,p.y);for(let i=0;i<=8;i++){const xx=p.x-w+i*w/4;const hh=i%2?h*(.55+.45*Math.abs(Math.sin(i*1.7))):h*.25;c.lineTo(xx,p.y-hh);}c.lineTo(p.x+w,p.y);c.closePath();c.fillStyle='#f4feff';c.fill();c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#1f5fae';c.stroke();}
    else if(p.k==='star'){const k=(1-Math.exp(-a*5))/5;star(c,p.x+p.vx*k,p.y+p.vy*k+220*a*a,17*(1-u*.5),p.rot+a*8,'#ffd23b',4);}
    else if(p.k==='flash'){spark(c,p.x,p.y,150*(1-u)+20,'#fff',5);}
    else if(p.k==='txt'){c.globalAlpha=1-u*u;otext1(c,p.s,p.x,p.y-a*40,30,'#3fb6ff');c.globalAlpha=1;}
  }
}
function drawBoatScene(c,L,S,T,tv){
  const C=S.C;
  wake(c,T);
  hullBack(c);
  drawCaptain(c,S,T,tv);
  const pp=playerPose(S,tv),rp=rivalPose(S,tv);
  const ny=tv-S.nyan>=0&&tv-S.nyan<.45;
  const fp=tv-S.faceP.t,fr=tv-S.faceR.t;
  const pf=S.faceP.k==='oops'&&fp>=0&&fp<.75?'oops':ny?'shout':S.faceP.k==='joy'&&fp>=0&&fp<.22?'joy':pp.ant>.3?'det':'n';
  const jito=S.faceR.k==='jito'&&fr>=0&&fr<1.5;
  const rf=jito?'jito':ny?'shout':rp.ant>.5?'det':'smug';
  const RV=stageOf(C).rival,RK=catDef(RV);
  rowerInner(c,1,rp,rf,RV,T,jito?-1:0,RK.grip||'#9b5cff');
  rowerInner(c,-1,pp,pf,'mike',T,0,'#ff3d6e');
  const ds=pp.ds>=0?pp.ds:9;
  for(let i=0;i<S.fish;i++){const[x,y,r]=SLOTS[i];const dd=ds-i*.015;const hop=dd>=0&&dd<.3?-9*Math.sin(Math.PI*dd/.3):0;fish(c,x,y+hop,r,FISHC[i%5],1);}
  hullFront(c);
  oarOuter(c,1,rp,RK.oar||'#b48cff');oarOuter(c,-1,pp,'#ffd23b');
  for(const f of S.flying){const a=T-f.t0;if(a<0||a>f.land-f.t0)continue;fish(c,f.x0+f.vx*a,f.y0+f.vy*a+.5*f.g*a*a,f.rot+a*(f.into?-7:9),f.col,1);}
  drawOverlays(c,L,S,T,tv,callTable(C));
}
// shown over every scene: particles, CLONK!, NYAN!, the call bubble, EXCELLENT / GOOD / BAD
function drawOverlays(c,L,S,T,tv,CL){
  const C=S.C,ny=tv-S.nyan>=0&&tv-S.nyan<.45,SC=sceneOf(C);
  drawParts(c,S,T,SC&&SC.part);
  const ca=T-S.clonk;
  if(ca>=0&&ca<.5){const sc=ca<.07?eBack(ca/.07):1-(ca-.07)/.43*.25;c.save();c.translate(0,-72);c.scale(sc,sc);c.rotate(-.12);
    c.beginPath();for(let i=0;i<28;i++){const a=i/28*TAU,q=i%2?50:96;c.lineTo(Math.cos(a)*q*1.25,Math.sin(a)*q);}c.closePath();c.fillStyle='#fff15c';c.fill();c.lineJoin='round';c.lineWidth=7;c.strokeStyle=OUT;c.stroke();
    otext1(c,'CLONK!',0,2,44,'#ff3b5c');c.restore();}
  if(ny){const a=tv-S.nyan,sc=a<.1?eBack(a/.1):1;for(const sd of[-1,1])bubble(c,sd*172,-272,'NYAN!',30,'#fff','#ff4f6d',sc,sd*118,-200,null);}
  const cb=T-S.cap.t,dur=S.cap.k==='Y'?C.bar*.9:C.bar*1.5;
  if(cb>=0&&cb<dur){const k=S.cap.k,sd=k==='R'?-1:1;const sc=(cb<.14?eBack(cb/.14):cb>dur-.15?(dur-cb)/.15:1)*(1+.035*Math.sin(TAU*frac((T-C.t0)/C.beat)));
    const cl=CL[k];bubble(c,sd*218,-352,cl[0],42,cl[1],cl[2],sc,sd*40,-262,k);}
  const p=S.pop;
  if(p){const a=T-p.t;if(a>=0&&a<.6){const ov=L.cover?1.3:1.7,sc=(a<.1?lerp(ov,.92,a/.1):a<.18?lerp(.92,1,(a-.1)/.08):1)*(L.cover?.7:1),al=a>.45?1-(a-.45)/.15:1;
    const px=L.cover?-(L.W/2/L.s-145):-Math.min(320,L.W/2/L.s-180);const txt=p.k==='e'?'EXCELLENT!':p.k==='g'?'GOOD!':'BAD...';const col=p.k==='e'?'#ffd23b':p.k==='g'?'#8dff7a':'#a9b8ff';
    c.save();c.globalAlpha=al;c.translate(px,-176-a*30);c.rotate(-.08);c.scale(sc,sc);otext(c,txt,0,0,p.k==='e'?56:52,col);c.restore();}}
}
function drawGame(c,L,S,T,o){
  const C=S.C,tv=(T>=S.fz0&&T<S.freeze)?S.freeze:T;
  const turn=blendAt(C,T,m=>m==='R'?1:m==='L'?-1:0);
  const sa=T-S.shakeT;let shx=0,shy=0;
  if(!SET.reduced&&sa>=0&&sa<.4){const k=Math.exp(-sa*9)*14*L.s;shx=Math.sin(sa*93)*k;shy=Math.cos(sa*71)*k*.6;}
  c.save();c.translate(shx,shy);
  const SC=sceneOf(C);
  if(SC){(SC.bg||drawBG)(c,L,S,T,turn);}else drawBG(c,L,S,T,turn);
  const sp=blendAt(C,T,m=>m==='R'||m==='L'?.85:0);if(sp>.02&&!SET.reduced&&!(SC&&SC.speed===false))speedLines(c,L,T,sp);
  c.save();c.translate(L.cx+(SC?0:turn*48*L.s),L.gy);c.scale(L.s,L.s);
  if(SC){SC.draw(c,L,S,T,tv,KIT);drawOverlays(c,L,S,T,tv,callTable(C));}
  else{c.rotate(S.tilt*.18+turn*.11);drawBoatScene(c,L,S,T,tv);}
  c.restore();c.restore();
  if(SET.reduced&&sa>=0&&sa<.35){c.lineWidth=18;c.strokeStyle=`rgba(255,70,110,${.8*(1-sa/.35)})`;c.strokeRect(0,0,L.W,L.H);}
  if(o.hud)drawHUD(c,L,S,T,o);
}
// a stage's own scene (StageKit.scene), or null for the built-in boat on the river
const sceneOf=C=>{const n=stageOf(C).scene;return n&&n!=='boat'?StageKit.sceneOf(n):null;};
// what a scene's draw() gets: the engine's drawing helpers and the cats' poses (docs/STAGE_GUIDE.md)
const KIT={drawCat,catDef,catXf,arm,paw,playerPose,rivalPose,bubble,fish,FISHC,circ,ell,rr,otext,otext1,spark,cloud,tree,rng,frac,clamp,lerp,eOut,eBack,TAU,OUT};
// call bubble texts: the built-in ones, the scene's own words (calls), and one per letter of the stage's own beats
const CALLT=new Map();
const callTable=C=>{const D=stageOf(C),SC=sceneOf(C);if(!D.beats&&!(SC&&SC.calls))return CALL;
  if(!CALLT.has(D)){const T={...CALL};if(SC&&SC.calls)for(const[k,v]of Object.entries(SC.calls))if(T[k])T[k]=[v,T[k][1],T[k][2]];
    for(const[k,b]of Object.entries(D.beats||{}))T[k]=[b.call||T[b.base][0],CALL[b.base][1],CALL[b.base][2]];CALLT.set(D,T);}
  return CALLT.get(D);};
