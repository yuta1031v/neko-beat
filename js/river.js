// NEKO BEAT! - river background (theme)
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
// ================= stage geometry =================
function lay(W,H,cover){const port=!cover&&H>W*1.1;const s=Math.min(W/920,H/640);return{W,H,port,cover,s,cx:W/2,gy:H*(cover?.745:port?.6:.7),hy:H*(cover?.37:port?.3:.36)}}
function riv(L,turn,z){const{W,H,hy,cx,s}=L;return{y:hy+(H-hy)*z,half:30*s+(L.port?W*.78:W*.56)*z**.7,x:cx+turn*W*.34*(1-z)**1.6}}
function rock(c,x,y,sz){c.save();c.translate(x,y);c.lineJoin='round';ell(c,0,sz*.15,sz*1.15,sz*.35);c.fillStyle='rgba(255,255,255,.72)';c.fill();c.beginPath();c.moveTo(-sz*.85,sz*.1);c.lineTo(-sz*.62,-sz*.55);c.lineTo(-sz*.08,-sz*.82);c.lineTo(sz*.58,-sz*.5);c.lineTo(sz*.86,sz*.1);c.closePath();c.fillStyle='#8c82a8';c.fill();c.lineWidth=Math.max(2,sz*.11);c.strokeStyle=OUT;c.stroke();c.beginPath();c.moveTo(-sz*.42,-sz*.44);c.lineTo(-sz*.06,-sz*.68);c.lineTo(sz*.24,-sz*.42);c.closePath();c.fillStyle='#b8b0d4';c.fill();c.restore();}
function cloud(c,x,y,k){const B=[[0,0,34],[-38,8,24],[38,8,26],[-14,-18,26],[18,-14,22]];c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=OUT;for(const[a,b,r]of B){c.beginPath();c.arc(a,b,r+5,0,TAU);c.fill();}c.fillStyle='#fff';for(const[a,b,r]of B){c.beginPath();c.arc(a,b,r,0,TAU);c.fill();}c.fillStyle='#dff3ff';ell(c,0,18,50,8);c.fill();c.restore();}
function tree(c,x,y,sz,col,trunk='#b06a32'){const lw=Math.max(1.5,sz*.07);c.lineJoin='round';rr(c,x-sz*.09,y-sz*.62,sz*.18,sz*.62,sz*.05);c.fillStyle=trunk;c.fill();c.lineWidth=lw;c.strokeStyle=OUT;c.stroke();circ(c,x,y-sz*.86,sz*.46,col,lw);circ(c,x-sz*.15,y-sz*1.0,sz*.14,'rgba(255,255,255,.45)');}
// background theme: built-in 'river' or one registered by a stage with StageKit.theme(name, {...colors, back, front})
const RIVER={sky:['#4cc3ff','#d6f7ff'],sun:'#ffe14a',sunHi:'#fff7b8',rays:'rgba(255,255,255,.34)',hills:['#b9f0c8','#8fe3a4'],houses:true,wall:'#fff3d6',roofs:['#ff5a6e','#4f8bff'],window:'#ffe14a',ground:'#79dc74',flowers:['#ffffff','#ffe14a','#ff8fc2'],water:['#86e0ff','#2a9cf0'],bank:'#fff0b3',foam:'rgba(255,255,255,.55)',trees:['#ffb3d1','#62d46a'],trunk:'#b06a32'};
const THM={};
const themeDef=name=>name==='river'?RIVER:THM[name]||(THM[name]={...RIVER,...(StageKit.themeOf(name)||{})});
function drawBG(c,L,S,T,turn){
  const{W,H,hy,s}=L,TH=themeDef(stageOf(S.C).theme);
  let g=c.createLinearGradient(0,0,0,hy);g.addColorStop(0,TH.sky[0]);g.addColorStop(1,TH.sky[1]);c.fillStyle=g;c.fillRect(0,0,W,hy+4);
  const sx=W*(L.port?.8:.85)-turn*W*.03,sy=hy*(L.cover?.66:.42),sr=46*s;
  c.save();c.translate(sx,sy);c.rotate(T*Math.PI/12);c.fillStyle=TH.rays;const R=Math.hypot(W,H);
  for(let i=0;i<12;i+=2){c.beginPath();c.moveTo(0,0);c.arc(0,0,R,i/12*TAU,(i+1)/12*TAU);c.closePath();c.fill();}c.restore();
  circ(c,sx,sy,sr,TH.sun,5*s);circ(c,sx-sr*.3,sy-sr*.3,sr*.33,TH.sunHi);
  [[.1,.34,1],[.4,.2,.82],[.66,.5,.7]].forEach(([fx,fy,k],i)=>cloud(c,fx*W-turn*W*.05,fy*hy+Math.sin(T*TAU/4+i*2)*6*s,k*s*(L.port?1.25:1)));
  if(TH.back)TH.back(c,L,S,T,turn);
  // hills + houses
  const hl=[[TH.hills[0],44,.006,1.3,.05],[TH.hills[1],24,.011,4.1,.09]];
  let ys2=null;
  hl.forEach(([col,amp,f,ph,par],li)=>{const ys=[];c.beginPath();c.moveTo(0,hy);for(let x=0;x<=W+20;x+=20){const xx=x+turn*W*par;const y=hy-amp*s-amp*s*.8*Math.sin(xx*f/s+ph)-8*s;ys.push(y);c.lineTo(x,y);}c.lineTo(W,hy);c.closePath();c.fillStyle=col;c.fill();c.lineWidth=4*s;c.strokeStyle=OUT;c.stroke();if(li===1)ys2=ys;});
  if(TH.houses)for(const xf of[.14,.22,.74,.83]){const x=xf*W,y=ys2[Math.round(x/20)]+6*s,w=30*s,h=20*s;c.lineJoin='round';c.fillStyle=TH.wall;c.fillRect(x-w/2,y-h,w,h);c.lineWidth=3*s;c.strokeStyle=OUT;c.strokeRect(x-w/2,y-h,w,h);c.beginPath();c.moveTo(x-w*.65,y-h);c.lineTo(x,y-h-16*s);c.lineTo(x+w*.65,y-h);c.closePath();c.fillStyle=xf<.5?TH.roofs[0]:TH.roofs[1];c.fill();c.stroke();c.fillStyle=TH.window;c.fillRect(x-4*s,y-h*.65,8*s,8*s);}
  c.fillStyle=TH.ground;c.fillRect(0,hy,W,H-hy);
  // flowers on banks
  const fc=TH.flowers;
  for(let i=0;i<8;i++){const f=frac(i/8+S.dist*.5),z=f*f;const r=riv(L,turn,z);for(const sd of[-1,1])for(let j=0;j<3;j++){const x=r.x+sd*(r.half+(26+j*110)*s*(.3+z*1.4));circ(c,x,r.y,(1.5+5*z)*s,fc[(i+j)%3]);}}
  // river
  c.beginPath();for(let i=0;i<=24;i++){const r=riv(L,turn,i/24);c[i?'lineTo':'moveTo'](r.x-r.half,r.y)}for(let i=24;i>=0;i--){const r=riv(L,turn,i/24);c.lineTo(r.x+r.half,r.y)}c.closePath();
  g=c.createLinearGradient(0,hy,0,H);g.addColorStop(0,TH.water[0]);g.addColorStop(1,TH.water[1]);c.fillStyle=g;c.fill();
  c.lineJoin='round';c.lineWidth=16*s;c.strokeStyle=TH.bank;c.stroke();c.lineWidth=4*s;c.strokeStyle=OUT;c.stroke();
  c.fillStyle=TH.foam;
  for(let i=0;i<10;i++){const f=frac(i/10+S.dist*.4),z=f*f;const r=riv(L,turn,z);const w=r.half*.34,th=(2+9*z)*s;for(const o of[-.42,.42]){rr(c,r.x+o*r.half*(i%2?1:.8)-w/2,r.y-th/2,w,th,th/2);c.fill();}}
  for(let i=0;i<7;i++){const z=.12+((i*37)%100)/100*.6,r=riv(L,turn,z),x=r.x+(((i*53)%100)/100-.5)*r.half*1.4;const k=Math.max(0,Math.sin(T*TAU+i*1.9));if(k>.05)spark(c,x,r.y,(6+12*z)*s*k,'#fff',0);}
  if(Math.abs(turn)>.12){const rks=[];for(let i=0;i<3;i++){const f=frac(i/3+S.dist*.75),z=f*f;if(z>.35&&z<.78)rks.push(z);}rks.sort((a,b)=>a-b);for(const z of rks){const r=riv(L,turn,z);rock(c,r.x-Math.sign(turn)*r.half*.86,r.y,(10+38*z)*s*clamp(Math.abs(turn)*1.4));}}
  const trees=[];
  for(const sd of[-1,1])for(let i=0;i<6;i++){const f=frac(i/6+S.dist/3+(sd>0?.08:0)),z=f*f;if(z<.012)continue;trees.push([z,sd,i]);}
  trees.sort((a,b)=>a[0]-b[0]);
  for(const[z,sd,i]of trees){const r=riv(L,turn,z);tree(c,r.x+sd*(r.half+(24+170*z)*s*1.2),r.y,(10+95*z)*s*(L.port?1.2:1),(i+(sd>0?1:0))%2?TH.trees[0]:TH.trees[1],TH.trunk);}
  if(TH.front)TH.front(c,L,S,T,turn);
}
function speedLines(c,L,T,k){const{W,H,cx,s}=L;const r=rng(5);c.save();c.strokeStyle='#fff';c.lineCap='round';
  for(let i=0;i<16;i++){const y=H*(.08+r()*.62),len=(80+r()*170)*s,ph=frac(r()+T*1.5),sd=i%2?1:-1,x=cx+sd*(W*.3+ph*W*.32);c.globalAlpha=.6*k*(1-ph);c.lineWidth=(3+r()*4)*s;c.beginPath();c.moveTo(x,y);c.lineTo(x+sd*len,y);c.stroke();}
  c.restore();}

