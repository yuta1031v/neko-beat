// NEKO BEAT! - logo, title, stage select, promo run and cover frames
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
// ================= logo / menu =================
const LOGO=[['N','#ff4f6d'],['E','#ffb21f'],['K','#ffe14a'],['O','#4fd36a'],[' ',''],['B','#3fb6ff'],['E','#8f6bff'],['A','#ff6fd1'],['T','#ff4f6d'],['!','#ffb21f']];
function drawLogo(c,x,y,size,T,bpm,sc=1){
  c.save();c.translate(x,y);c.scale(sc,sc);c.font=`${size}px ${LF}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const sp=-size*.01,ws=LOGO.map(([ch])=>ch===' '?size*.26:c.measureText(ch).width),tot=ws.reduce((a,b)=>a+b+sp,0)-sp;
  const bt=T*bpm/60;let px=-tot/2;
  const L=LOGO.map(([ch,col],i)=>{const w=ws[i],cx=px+w/2;px+=w+sp;const ph=frac(bt-i*.06);const hop=ph<.5?Math.sin(Math.PI*ph*2)*size*.1:0;return{ch,col,x:cx,y:-hop,r:(i%2?1:-1)*.06,w};}).filter(l=>l.ch!==' ');
  const each=f=>{for(const l of L){c.save();c.translate(l.x,l.y);c.rotate(l.r);f(l);c.restore();}};
  each(l=>{c.fillStyle=OUT;c.fillText(l.ch,size*.05,size*.09);c.lineWidth=size*.34;c.strokeStyle=OUT;c.strokeText(l.ch,size*.05,size*.09);});
  each(l=>{c.lineWidth=size*.34;c.strokeStyle=OUT;c.strokeText(l.ch,0,0);});
  const O=L[3];c.save();c.translate(O.x,O.y);c.rotate(O.r);for(const sd of[-1,1]){c.beginPath();c.moveTo(sd*size*.05,-size*.36);c.lineTo(sd*size*.27,-size*.74);c.lineTo(sd*size*.36,-size*.26);c.closePath();c.lineWidth=size*.2;c.strokeStyle=OUT;c.stroke();c.lineWidth=size*.09;c.strokeStyle='#fff';c.stroke();c.fillStyle='#4fd36a';c.fill();c.beginPath();c.moveTo(sd*size*.15,-size*.38);c.lineTo(sd*size*.26,-size*.6);c.lineTo(sd*size*.3,-size*.36);c.closePath();c.fillStyle='#ffa6c4';c.fill();}c.restore();
  each(l=>{c.lineWidth=size*.16;c.strokeStyle='#fff';c.strokeText(l.ch,0,0);});
  each(l=>{const g=c.createLinearGradient(0,-size*.4,0,size*.4);g.addColorStop(0,'#fff');g.addColorStop(.28,l.col);g.addColorStop(1,l.col);c.fillStyle=g;c.fillText(l.ch,0,0);});
  c.restore();
}
function drawMenu(c,W,H,T,p,o){
  const port=H>W*1.1,k=port?W/720:Math.min(W/1280,H/720),bt=T*o.bpm/60;
  c.fillStyle='#ff5fa8';c.fillRect(0,0,W,H);
  c.save();c.translate(W/2,H*.42);c.rotate(T*Math.PI/16);c.fillStyle='#ff86c0';const R=Math.hypot(W,H);for(let i=0;i<20;i+=2){c.beginPath();c.moveTo(0,0);c.arc(0,0,R,i/20*TAU,(i+1)/20*TAU);c.closePath();c.fill();}c.restore();
  c.fillStyle='rgba(255,255,255,.2)';const gs=56*k,of=frac(T*.25)*gs;let row=0;for(let y=-gs;y<H+gs;y+=gs,row++)for(let x=-gs;x<W+gs;x+=gs){c.beginPath();c.arc(x+of+(row%2?gs/2:0),y+of,6*k,0,TAU);c.fill();}
  const bc=['#ffe14a','#4fd36a','#3fb6ff','#8f6bff'];
  for(let i=0;i<4;i++){const y0=H-(66-i*15)*k;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20)c.lineTo(x,y0+Math.sin(x/(60*k)+T*3+i)*6*k);c.lineTo(W+20,H);c.closePath();c.fillStyle=bc[i];c.fill();c.lineWidth=4*k;c.strokeStyle=OUT;c.stroke();}
  if(p<.999){const base=H*(port?.9:.93)+eIO(p)*H*.6,spx=(port?205:240)*k;
    [['kuro',-1],['mike',0],['shiro',1]].forEach(([kd,i],j)=>{const ph=frac(bt+j*.33),hop=ph<.5?Math.sin(Math.PI*ph*2)*26*k:0,sq=ph>=.5&&ph<.6?.9:1;
      drawCat(c,{x:W/2+i*spx,y:base-hop,sc:(i===0?1.05:.92)*k,kind:kd,sy:sq,face:j===1?(frac(bt/2)<.5?'joy':'shout'):kd==='kuro'?'smug':(frac(bt/2)<.5?'n':'joy'),tail:Math.sin(T*4+j)*.25,flut:Math.sin(T*16)*.2});});}
  const drop=o.drop==null?1:o.drop;
  const ls=lerp(port?W*.17:Math.min(150*k,W*.12),port?W*.11:84*k,p);
  const ly=lerp(H*(port?.3:.33),H*(port?.075:.11),p)-(1-eBack(drop))*H*.7;
  drawLogo(c,W/2,ly,ls,T,o.bpm);
  if(p<.5){c.globalAlpha=1-p*2;otext(c,tx('sub'),W/2,ly+ls*.86,ls*.25,'#fff',UF());if(!o.demo&&frac(T*1.2)<.65)otext(c,tx('start'),W/2,H*(port?.5:.56),30*k,'#ffe14a',UF());c.globalAlpha=1;}
  if(p>0)drawSelect(c,W,H,T,p,o,k,port);
  if(!o.demo)otext1(c,'BUZZ DEMO v0.1',W-12*k,H-14*k,14*k,'#fff',LF,'right');
}
// names teased on the locked cards (the promo run always shows stage 1 + these four)
const NAMES=['KURO','SUSHI','KAMABOKO','ROOFTOP','DJ'];
// cards on the select screen (card i = stage i+1); the promo run shows stage 1 + four locked cards
const cardList=o=>o.list||[StageKit.get(1),null,null,null,null];
function card(c,x,y,w,h,i,T,o){
  const D=cardList(o)[i],q=w/196,sel=i===o.sel,lock=!D,bt=T*o.bpm/60;
  const bounce=sel?-Math.abs(Math.sin(Math.PI*bt))*8*q:0;
  const sa=o.shakeT!=null&&sel?T-o.shakeT:9;const shake=sa<.35?Math.sin(sa*60)*8*q*(1-sa/.35):0;
  const sc=sel?1.08:1;
  c.save();c.translate(x+w/2+shake,y+h/2+bounce);c.rotate((i%2?1:-1)*.025);c.scale(sc,sc);
  const x0=-w/2,y0=-h/2;c.lineJoin='round';
  if(sel){rr(c,x0-11*q,y0-11*q,w+22*q,h+22*q,28*q);c.fillStyle='#fff36b';c.fill();c.lineWidth=5*q;c.strokeStyle=OUT;c.stroke();}
  rr(c,x0,y0+7*q,w,h,22*q);c.fillStyle=OUT;c.fill();
  rr(c,x0,y0,w,h,22*q);c.fillStyle=lock?'#cdbcff':'#fff6c4';c.fill();c.lineWidth=6*q;c.strokeStyle=OUT;c.stroke();
  const wx=x0+12*q,wy=y0+44*q,ww=w-24*q,wh=h*.44;
  rr(c,wx,wy,ww,wh,14*q);const g=c.createLinearGradient(0,wy,0,wy+wh);g.addColorStop(0,lock?'#7d68c9':'#5cc8ff');g.addColorStop(1,lock?'#a996f0':'#d9f6ff');c.fillStyle=g;c.fill();
  c.save();rr(c,wx,wy,ww,wh,14*q);c.clip();
  if(!lock){c.fillStyle='#3fb6f5';c.fillRect(wx,wy+wh*.8,ww,wh*.3);}
  drawCat(c,{x:0,y:wy+wh+34*q,sc:ww/250,kind:lock?'sil':D.rival,sy:1+(sel?.05*Math.sin(TAU*bt):0),face:sel&&frac(bt/2)>.5?'shout':'smug',tail:Math.sin(T*3)*.2,ear:lock?(i%2?.2:-.1):0,flut:Math.sin(T*14)*.25});
  if(lock)otext(c,'?',0,wy+wh*.42,64*q,'#ffe14a');
  c.restore();
  rr(c,wx,wy,ww,wh,14*q);c.lineWidth=5*q;c.strokeStyle=OUT;c.stroke();
  rr(c,x0+12*q,y0+10*q,96*q,28*q,14*q);c.fillStyle='#ff4f6d';c.fill();c.lineWidth=4*q;c.stroke();
  ptext(c,`STAGE ${D?D.id:i+1}`,x0+60*q,y0+25*q,16*q,'#fff');
  const ny=wy+wh+28*q;
  otext(c,D?D.name:NAMES[i]||'???',0,ny,29*q,lock?'#efe8ff':'#ff4f6d');
  if(!lock){const B=bestOf(D.id);ptext(c,D.title[SET.lang]||D.title.en,0,ny+29*q,17*q,OUT,UF());
    ptext(c,`BPM ${D.bpm}`,-w*.24,ny+55*q,15*q,OUT);for(let s=0;s<5;s++)star(c,w*.03+s*17*q,ny+55*q,7.5*q,0,s<D.stars?'#ffd23b':'#fff',2.5*q);
    ptext(c,`${tx('best')}  ${B.rank||'-'}`,-w*.16,ny+79*q,15*q,'#ff4f6d');
    TITLE_IDS.forEach((id,ti)=>star(c,w*.18+ti*19*q,ny+78*q,7.5*q,0,BEST.titles?.[id]?'#ffd23b':'#fff',2.5*q));}
  else{c.save();rr(c,x0,y0,w,h,22*q);c.clip();c.translate(0,wy+wh*.62);c.rotate(-.36);rr(c,-w,-16*q,w*2,32*q,4*q);c.fillStyle='#ffe14a';c.fill();c.lineWidth=4*q;c.strokeStyle=OUT;c.stroke();ptext(c,tx('soon'),0,1,16*q,OUT,UF());c.restore();
    ptext(c,'???',0,ny+32*q,18*q,'#6a55b8');}
  c.restore();
  return{x:x+w/2-w*sc/2,y:y+h/2-h*sc/2,w:w*sc,h:h*sc};
}
function drawSelect(c,W,H,T,p,o,k,port){
  c.globalAlpha=clamp(p*2);otext(c,tx('choose'),W/2,H*(port?.155:.205),28*k,'#fff',UF());c.globalAlpha=1;
  let yb,cr;
  const nc=cardList(o).length,first=clamp(o.sel-2,0,Math.max(0,nc-5));
  if(!port){const cw=196*k,ch=286*k,gap=22*k,tot=5*cw+4*gap,y=H*.265;
    const vis=[0,1,2,3,4].map(j=>first+j).filter(i=>i<nc),order=vis.filter(i=>i!==o.sel).concat([o.sel]);
    for(const i of order){const j=i-first,pi=eBack(clamp((p-j*.07)/.62));const x=(W-tot)/2+j*(cw+gap)+(1-pi)*W;const r=card(c,x,y,cw,ch,i,T,o);if(i===o.sel)cr=r;if(o.interactive)UI.push({...r,fn:()=>o.onSel(i)});}
    if(o.interactive&&nc>5){if(first>0)btn(c,8*k,y+ch/2-40*k,52*k,80*k,'<','#fff',()=>o.onSel(Math.max(0,o.sel-1)),{tc:OUT,size:34*k});if(first+5<nc)btn(c,W-60*k,y+ch/2-40*k,52*k,80*k,'>','#fff',()=>o.onSel(Math.min(nc-1,o.sel+1)),{tc:OUT,size:34*k});}
    yb=y+ch+46*k;
  }else{const cw=W*.56,ch=cw*1.46,y=Math.max(H*.215,H*.16+70*k);const pi=eBack(clamp(p/.7));const x=(W-cw)/2+(1-pi)*W;cr=card(c,x,y,cw,ch,o.sel,T,o);
    if(o.interactive){btn(c,W*.03,y+ch/2-45*k,80*k,90*k,'<','#fff',()=>o.onSel(Math.max(0,o.sel-1)),{tc:OUT,size:44*k});btn(c,W*.97-80*k,y+ch/2-45*k,80*k,90*k,'>','#fff',()=>o.onSel(Math.min(nc-1,o.sel+1)),{tc:OUT,size:44*k});}
    for(let j=0;j<Math.min(5,nc);j++){const i=first+j;circ(c,W/2+(j-2)*26*k,y+ch+44*k,(i===o.sel?9:6)*k,i===o.sel?'#ffe14a':'#fff',3*k);}
    yb=y+ch+72*k;}
  if(cr){const py=cr.y-30*k-Math.abs(Math.sin(Math.PI*T*o.bpm/60))*10*k,px=cr.x+cr.w/2;c.beginPath();c.moveTo(px-20*k,py-16*k);c.lineTo(px+20*k,py-16*k);c.lineTo(px,py+10*k);c.closePath();c.fillStyle='#ffe14a';c.fill();c.lineWidth=5*k;c.lineJoin='round';c.strokeStyle=OUT;c.stroke();}
  const pa=clamp((p-.45)/.55);if(pa<=0)return;
  c.save();c.globalAlpha=pa;
  const pw=260*k,ph=84*k,px=port?W/2-pw/2:W/2-pw/2+150*k,py=yb;
  const pt=o.pressT!=null?T-o.pressT:9,psc=pt>=0&&pt<.25?1-.16*Math.sin(Math.PI*pt/.25):1;
  btn(c,px,py,pw,ph,tx('play'),'#ffe14a',o.interactive?o.onPlay:null,{sc:psc*(1+.03*Math.sin(TAU*T*o.bpm/60)),tc:'#ff4f6d',size:46*k,font:UF()});
  if(pt>=0&&pt<.4){c.beginPath();c.arc(px+pw*.62,py+ph*.6,20*k+pt*160*k,0,TAU);c.lineWidth=8*k*(1-pt/.4);c.strokeStyle='#fff';c.stroke();}
  if(o.interactive&&!port)btn(c,px+pw+26*k,py+16*k,170*k,52*k,tx('how'),'#fff',o.onHow,{tc:OUT,size:20*k,font:UF()});
  const tw=280*k,th=58*k,tx0=port?W/2-tw/2:W/2-tw/2-200*k,ty=port?yb+ph+26*k:yb+(ph-th)/2;
  rr(c,tx0,ty+5*k,tw,th,th/2);c.fillStyle=OUT;c.fill();
  for(const[j,m]of[[0,'stage'],[1,'endless']]){const on=o.mode===m;c.save();rr(c,tx0,ty,tw,th,th/2);c.clip();c.fillStyle=on?'#3fb6ff':'#fff';c.fillRect(tx0+j*tw/2,ty,tw/2,th);c.restore();
    ptext(c,tx(m),tx0+tw/4+j*tw/2,ty+th/2+1,22*k,on?'#fff':OUT,UF());if(o.interactive)UI.push({x:tx0+j*tw/2,y:ty,w:tw/2,h:th,fn:()=>o.onMode(m)});}
  rr(c,tx0,ty,tw,th,th/2);c.lineWidth=5*k;c.strokeStyle=OUT;c.stroke();c.beginPath();c.moveTo(tx0+tw/2,ty);c.lineTo(tx0+tw/2,ty+th);c.stroke();
  if(o.interactive&&port)btn(c,W/2-110*k,ty+th+18*k,220*k,46*k,tx('how'),'#fff',o.onHow,{tc:OUT,size:20*k,font:UF()});
  if(o.interactive){const sy=H-(port?96:48)*k,bh=44*k,items=[[44,'-',()=>o.onOff(-10)],[150,`${tx('offset')} ${SET.offset>0?'+':''}${SET.offset}ms`,null],[44,'+',()=>o.onOff(10)],[16],[200,`${tx('motion')}: ${SET.reduced?tx('less'):tx('full')}`,o.onMotion],[16],[96,SET.lang==='en'?'EN / ja':'en / JA',o.onLang]];
    const totw=items.reduce((a,b)=>a+b[0]*k,0);let x=W/2-totw/2;
    for(const it of items){const w=it[0]*k;if(it.length>1){if(it[2])btn(c,x,sy,w,bh,it[1],'#fff',it[2],{tc:OUT,size:18*k,font:UF(),flat:1});else{otext1(c,it[1],x+w/2,sy+bh/2,18*k,'#fff',UF());}}x+=w;}}
  if(!port){const my=H+30*k+(1-pa)*200*k;drawCat(c,{x:96*k,y:my,sc:1.15*k,kind:'mike',face:frac(T*o.bpm/120)<.5?'joy':'n',tail:Math.sin(T*5)*.3});
    paw(c,{x:178*k+Math.sin(T*9)*10*k,y:H-178*k},'#fffaf0');}
  c.restore();
}
function btn(c,x,y,w,h,label,fill,fn,o={}){
  c.save();c.translate(x+w/2,y+h/2);c.scale(o.sc||1,o.sc||1);c.lineJoin='round';
  if(!o.flat){rr(c,-w/2,-h/2+6,w,h,h/2);c.fillStyle=OUT;c.fill();}
  rr(c,-w/2,-h/2,w,h,Math.min(h/2,24));c.fillStyle=fill;c.fill();c.lineWidth=o.flat?3.5:5;c.strokeStyle=OUT;c.stroke();
  if(o.tc===OUT)ptext(c,label,0,2,o.size||h*.5,OUT,o.font);else otext1(c,label,0,2,o.size||h*.5,o.tc||'#fff',o.font);
  c.restore();if(fn)UI.push({x,y,w,h,fn});
}
function wipe(c,W,H,u){
  const cols=['#ffe14a','#ff4f6d','#3fb6ff','#4fd36a','#8f6bff','#ff86c0'];const n=6,bh=H/n;
  for(let i=0;i<n;i++){let a,b;if(u<.5){const f=clamp(eOut(u*2)*1.5-i*.08);a=W*(1-f);b=W;}else{const f=clamp(eIO((u-.5)*2)*1.5-i*.08);a=0;b=W*(1-f);}
    if(b-a<1)continue;c.fillStyle=cols[i];c.fillRect(a-30,i*bh-1,b-a+60,bh+2);c.lineWidth=5;c.strokeStyle=OUT;c.strokeRect(a-30,i*bh,b-a+60,bh);}
}
function endCard(c,W,H,u,T){
  const a=clamp(u/.2),port=H>W*1.1,k=port?W/720:Math.min(W/1280,H/720);
  c.fillStyle=`rgba(255,80,160,${.6*a})`;c.fillRect(0,0,W,H);
  c.save();c.globalAlpha=.22*a;c.translate(W/2,H*.42);c.rotate(T*.4);c.fillStyle='#fff';const R=Math.hypot(W,H);for(let i=0;i<16;i+=2){c.beginPath();c.moveTo(0,0);c.arc(0,0,R,i/16*TAU,(i+1)/16*TAU);c.closePath();c.fill();}c.restore();
  const sc=u<.1?lerp(2.6,.88,eOut(u/.1)):u<.25?lerp(.88,1.07,(u-.1)/.15):lerp(1.07,1,clamp((u-.25)/.2));
  const size=port?W*.15:Math.min(160*k,W*.13);
  if(u>=.1&&u<.2){c.fillStyle=`rgba(255,255,255,${.7*(1-(u-.1)/.1)})`;c.fillRect(0,0,W,H);}
  drawLogo(c,W/2,H*.4,size,T,120,sc);
  if(u>.35){const b=eBack(clamp((u-.35)/.25));c.save();c.translate(W/2,H*.4+size*.95);c.scale(b,b);otext(c,TX.en.sub,0,0,size*.27,'#fff');c.restore();}
  if(u>.75){const b=eBack(clamp((u-.75)/.25));c.save();c.translate(W/2,H*.4+size*1.5);c.scale(b,b);rr(c,-150*k,-26*k,300*k,52*k,26*k);c.fillStyle='#ffe14a';c.fill();c.lineWidth=5*k;c.strokeStyle=OUT;c.stroke();ptext(c,'FREE BROWSER DEMO',0,2*k,24*k,OUT);c.restore();}
}
function drawDemoAt(c,W,H,T,S){
  if(T<2.5){const p=eIO(clamp((T-.9)/.55));drawMenu(c,W,H,T,p,{bpm:P.demoBpm,sel:0,pressT:2.2,drop:clamp(T/.38),demo:true,mode:'stage'});}
  else{advance(S,T);drawGame(c,lay(W,H,false),S,T,{hud:true});if(T>=12.5)endCard(c,W,H,T-12.5,T);}
  if(T>2.28&&T<2.78)wipe(c,W,H,(T-2.28)/.5);
}
function drawCoverAt(c,W,H,T,S){
  advance(S,T);
  drawGame(c,lay(W,H,true),S,T,{hud:false});
  drawLogo(c,W/2,60*H/500,74*W/630,T,120);
}

