// NEKO BEAT! - notes lane and HUD
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
function drawNotes(c,L,S,T,k){
  const lx=L.port?60*k:70*k,lw=88*k,top=74*k,hitY=L.H-(L.port?170:140)*k,R=30*k,lead=P.noteLead,v=(hitY-top-38*k)/lead;
  const gz=v*P.goodMs/1000,ez=v*P.excMs/1000,hi=S.hi,ha=hi?T-hi.t:9,hcol=hi?{e:'#ffe14a',g:'#8dff7a',b:'#ff6b81',m:'#a9b8ff'}[hi.k]:'#fff';
  const next=S.C.tg.find(g=>!g.j&&g.t-T>-P.goodMs/1000),nd=next?next.t-T:9,hot=Math.abs(nd)<=P.goodMs/1000;
  rr(c,lx-lw/2,top,lw,hitY-top+60*k,30*k);c.fillStyle='rgba(34,17,58,.62)';c.fill();c.lineWidth=5*k;c.strokeStyle=OUT;c.stroke();
  otext1(c,tx('you'),lx,top+18*k,17*k,'#ff8fb1',UF());
  // judgement zone: drawn at the real GOOD / EXCELLENT widths
  c.fillStyle=hot?'rgba(141,255,122,.55)':'rgba(141,255,122,.26)';c.fillRect(lx-lw/2+3*k,hitY-gz,lw-6*k,gz*2);
  c.fillStyle=hot?'rgba(255,225,74,.9)':'rgba(255,225,74,.5)';c.fillRect(lx-lw/2+3*k,hitY-ez,lw-6*k,ez*2);
  c.beginPath();c.moveTo(lx-lw/2-10*k,hitY);c.lineTo(lx+lw/2+10*k,hitY);c.lineCap='round';c.lineWidth=11*k;c.strokeStyle=OUT;c.stroke();c.lineWidth=5*k;c.strokeStyle='#fff';c.stroke();
  const ring=(r,w,col)=>{c.beginPath();c.arc(lx,hitY,r,0,TAU);c.lineWidth=w+5*k;c.strokeStyle=OUT;c.stroke();c.lineWidth=w;c.strokeStyle=col;c.stroke();};
  const ta=T-S.pStroke,tsc=ta>=0&&ta<.14?1+.18*Math.sin(Math.PI*ta/.14):1;
  for(let i=S.C.tg.length-1;i>=0;i--){const g=S.C.tg[i];
    if(g.j==='e'||g.j==='g')continue;
    const dt=g.t-T;if(dt>lead||dt<-.17)continue;
    const ny=hitY-dt*v,fast=g.gap<S.C.beat*.75,dead=!!g.j,on=g===next&&hot;
    circ(c,lx,ny,24*k,dead?'#8a7ea8':on?'#fff15c':fast?'#ff9a3b':'#ff4f6d',5*k);
    if(!dead){c.beginPath();c.arc(lx-8*k,ny-8*k,6*k,0,TAU);c.fillStyle='rgba(255,255,255,.8)';c.fill();}
  }
  ring(R*tsc,6*k,hot?'#8dff7a':'#fff');
  if(nd>0&&nd<.5){c.globalAlpha=1-nd/.5*.7;ring(R+nd*110*k,3*k,'#ffe14a');c.globalAlpha=1;}
  if(ha>=0&&ha<.3){c.globalAlpha=1-ha/.3;ring(R+ha*170*k,8*k,hcol);c.globalAlpha=1;}
  // label beside the ring: where to tap, then how the last tap landed
  const ax=lx+lw/2+18*k,fb=ha>=0&&ha<.5;
  if(fb){const side=hi.d<0?tx('early'):tx('late');const t=hi.k==='e'?'EXCELLENT!':hi.k==='g'?`GOOD ${side}`:hi.k==='b'?`${side}!`:tx('miss');
    otext1(c,t,ax,hitY,(ha<.08?32:28)*k,hcol,UF(),'left');}
  else{const bob=hot?0:Math.abs(Math.sin(Math.PI*T/S.C.beat))*6*k;
    c.beginPath();c.moveTo(ax+bob,hitY);c.lineTo(ax+20*k+bob,hitY-14*k);c.lineTo(ax+20*k+bob,hitY+14*k);c.closePath();c.lineJoin='round';c.lineWidth=7*k;c.strokeStyle=OUT;c.stroke();c.fillStyle=hot?'#8dff7a':'#ffe14a';c.fill();
    otext1(c,tx('tapHere'),ax+30*k+bob,hitY+1,(hot?30:24)*k,hot?'#8dff7a':'#ffe14a',UF(),'left');}
}
function drawHUD(c,L,S,T,o){
  const{W,H}=L,k=L.port?W/720:Math.min(1.15,W/1280*1.05,H/720*1.05);
  const gw=Math.min(540*k,W*.62),gh=28*k,gx=(W-gw)/2,gy=18*k;
  rr(c,gx,gy+5*k,gw,gh,gh/2);c.fillStyle=OUT;c.fill();
  rr(c,gx,gy,gw,gh,gh/2);c.fillStyle='#fff';c.fill();
  const v=clamp(S.gauge/100);if(v>.01){c.save();rr(c,gx,gy,gw,gh,gh/2);c.clip();const g=c.createLinearGradient(gx,0,gx+gw,0);g.addColorStop(0,'#ff6f91');g.addColorStop(1,'#ffc93b');c.fillStyle=g;c.fillRect(gx,gy,gw*v,gh);c.fillStyle='rgba(255,255,255,.4)';c.fillRect(gx,gy+3*k,gw*v,gh*.25);c.restore();}
  rr(c,gx,gy,gw,gh,gh/2);c.lineWidth=5*k;c.strokeStyle=OUT;c.stroke();
  const lx=gx+gw*P.clearLine/100,ok=S.gauge>=P.clearLine;
  c.beginPath();c.moveTo(lx,gy-5*k);c.lineTo(lx,gy+gh+5*k);c.lineWidth=6*k;c.strokeStyle=OUT;c.stroke();c.lineWidth=2.5*k;c.strokeStyle=ok?'#ffe14a':'#fff';c.stroke();
  otext1(c,'CLEAR',lx,gy+gh+17*k,15*k,ok?'#ffe14a':'#fff');
  fish(c,gx-4*k,gy+gh/2,-.15,'#ff7aa8',.62*k);
  otext1(c,`${Math.round(S.gauge)}%`,gx+gw-30*k,gy+gh/2+1,18*k,'#fff');
  if(o.live)drawNotes(c,L,S,T,k);
  if(S.combo>=3){const a=S.pop?T-S.pop.t:1,sc=a>=0&&a<.12?1+.25*(1-a/.12):1;const x=o.live?Math.max((L.port?60*k:70*k)+100*k,W*(L.port?.25:.15)):W*(L.port?.17:.1),y=H*(L.port?.17:.3);
    c.save();c.translate(x,y);c.scale(sc,sc);otext(c,`${S.combo}`,0,0,62*k,'#ffe14a');c.restore();otext1(c,tx('combo'),x,y+42*k,22*k,'#fff',UF());}
  if(o.live){
    otext1(c,`${S.score}`,W-24*k,gy+gh/2+2,26*k,'#fff',LF,'right');
    rr(c,14*k,12*k,46*k,46*k,14*k);c.fillStyle='#fff';c.fill();c.lineWidth=4*k;c.strokeStyle=OUT;c.stroke();c.fillStyle=OUT;c.fillRect(28*k,24*k,6*k,22*k);c.fillRect(40*k,24*k,6*k,22*k);
    UI.push({x:8*k,y:6*k,w:58*k,h:58*k,fn:togglePause});
    if(!o.prac&&T<S.C.t0+S.C.bar*7&&frac(T*1.3)<.7)otext(c,tx('tap'),W/2,H-34*k,28*k,'#ffe14a',UF());
    if(!o.prac&&T<S.C.t0+S.C.bar)otext1(c,tx('hint'),W/2,H*(L.port?.2:.2),26*k,'#fff',UF());
  }
}

