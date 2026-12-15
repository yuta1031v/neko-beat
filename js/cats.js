// NEKO BEAT! - cat and fish drawing
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
// ================= cats =================
const CAT={
  mike:{fur:'#fffaf0',a:'#ff9a3b',b:'#2e2638',ear:'#ffa6c4',ln:OUT},
  kuro:{fur:'#3e3656',ear:'#ff8fbf',ln:'#efe8ff',belly:'#544a72',band:'#9b5cff',gem:'#ffd23b',hb:'#ff3d5e',hbs:'#fff',blush:'rgba(255,120,180,.55)',eye:'#e8ff4f',grip:'#9b5cff',oar:'#b48cff'},
  shiro:{fur:'#ffffff',ear:'#ffb3cd',ln:OUT},
  sil:{fur:'#3a2c63',ear:'#3a2c63',ln:OUT}
};
// a cat look: built-in (CAT) or registered by a stage with StageKit.cat(name, {base, ...colors, deco})
const CATM={};
const catDef=kind=>CAT[kind]||CATM[kind]||(()=>{const d=StageKit.catOf(kind);return d?(CATM[kind]={...CAT[d.base]||CAT.kuro,...d,base:CAT[d.base]?d.base:"kuro"}):CAT.kuro})();
function drawCat(c,o){
  const K=catDef(o.kind),kind=K.base||o.kind,lw=7,sy=o.sy||1,sx=1+(1-sy)*.7,sc=o.sc||1;
  c.save();c.translate(o.x,o.y);c.rotate(o.lean||0);c.scale(sc*sx,sc*sy);
  c.lineJoin='round';c.lineCap='round';c.strokeStyle=OUT;
  // o.headOnly: only the head (a stage's own body can carry it); origin stays the same, the head centre is at y -128
  if(!o.headOnly){
  // tail (behind)
  c.save();c.translate(40,-28);c.rotate(o.tail||0);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(46,-6,62,-58,34,-96);
  c.lineWidth=31;c.strokeStyle=OUT;c.stroke();c.lineWidth=17;c.strokeStyle=kind==='mike'?K.a:K.fur;c.stroke();c.restore();
  // body
  ell(c,0,-50,50,54);c.fillStyle=K.fur;c.fill();
  if(kind==='mike'){c.save();ell(c,0,-50,50,54);c.clip();circ(c,-40,-72,30,K.a);circ(c,42,-18,22,K.b);c.restore();}
  if(kind==='kuro'){ell(c,0,-36,26,28);c.fillStyle=K.belly;c.fill();}
  ell(c,0,-50,50,54);c.lineWidth=lw;c.strokeStyle=OUT;c.stroke();
  // neck wear
  if(kind==='mike'){c.beginPath();c.moveTo(-34,-92);c.lineTo(34,-92);c.lineTo(0,-58);c.closePath();c.fillStyle='#ffd23b';c.fill();c.lineWidth=5;c.stroke();circ(c,0,-90,9,'#ff3d6e',4);}
  else if(kind==='kuro'){rr(c,-38,-98,76,14,7);c.fillStyle=K.band;c.fill();c.lineWidth=4;c.stroke();circ(c,0,-82,9,K.gem,4);}
  else if(kind==='shiro'){c.beginPath();c.moveTo(-36,-96);c.quadraticCurveTo(0,-80,36,-96);c.lineTo(20,-70);c.lineTo(0,-82);c.lineTo(-20,-70);c.closePath();c.fillStyle='#2f7bff';c.fill();c.lineWidth=5;c.stroke();}
  }
  // head
  c.save();c.translate(0,-128);
  for(const sd of[-1,1]){c.save();c.translate(sd*(kind==='shiro'?54:40),kind==='shiro'?-22:-30);c.rotate(sd*((kind==='shiro'?.55:.18)+(o.ear||0)));c.scale(sd,1);
    c.beginPath();c.moveTo(-24,14);c.quadraticCurveTo(-18,-30,-4,-52);c.quadraticCurveTo(14,-24,24,10);c.closePath();
    c.fillStyle=kind==='mike'?(sd<0?K.a:K.b):K.fur;c.fill();c.lineWidth=lw;c.strokeStyle=OUT;c.stroke();
    if(kind!=='sil'){c.beginPath();c.moveTo(-13,8);c.quadraticCurveTo(-10,-20,-4,-36);c.quadraticCurveTo(6,-16,12,6);c.closePath();c.fillStyle=K.ear;c.fill();}
    c.restore();}
  ell(c,0,0,70,57);c.fillStyle=K.fur;c.fill();
  if(kind==='mike'){c.save();ell(c,0,0,70,57);c.clip();circ(c,-48,-36,36,K.a);circ(c,54,-40,28,K.b);c.restore();}
  if(kind==='kuro'){c.save();ell(c,0,0,70,57);c.clip();c.fillStyle=K.hb;c.fillRect(-80,-40,160,17);c.fillStyle=K.hbs;c.fillRect(-80,-34,160,4);c.restore();}
  ell(c,0,0,70,57);c.lineWidth=lw;c.strokeStyle=OUT;c.stroke();
  if(kind==='kuro'){c.save();c.translate(64,-30);c.rotate(o.flut||0);
    for(const a of[-.35,.25]){c.save();c.rotate(a);c.beginPath();c.moveTo(0,-6);c.quadraticCurveTo(22,-12,40,-2);c.lineTo(36,10);c.quadraticCurveTo(20,4,0,6);c.closePath();c.fillStyle=K.hb;c.fill();c.lineWidth=4;c.stroke();c.restore();}
    circ(c,0,0,8,K.hb,4);c.restore();}
  if(kind!=='sil'){
    c.fillStyle=K.blush||'rgba(255,110,150,.5)';ell(c,-44,16,13,7);c.fill();ell(c,44,16,13,7);c.fill();
    eyes(c,o.face||'n',kind,o.look||0,K);
    mouth(c,o.face||'n',K);
    c.strokeStyle=K.ln;c.lineWidth=3;c.beginPath();for(const sd of[-1,1])for(const k of[-1,0,1]){c.moveTo(sd*54,10+k*7);c.lineTo(sd*84,5+k*12);}c.stroke();
    if(o.face==='oops'){c.beginPath();c.moveTo(66,-44);c.quadraticCurveTo(78,-20,66,-14);c.quadraticCurveTo(54,-20,66,-44);c.fillStyle='#8fe0ff';c.fill();c.lineWidth=4;c.strokeStyle=OUT;c.stroke();}
  }
  if(kind==='shiro')hat(c);
  if(K.deco)K.deco(c,o,'head');
  c.restore();
  if(K.deco&&!o.headOnly)K.deco(c,o,'body');
  c.restore();
}
function eyes(c,face,kind,look,K){
  c.lineCap='round';c.lineJoin='round';
  for(const sd of[-1,1]){const x=sd*26,y=-4;
    if(face==='joy'){c.beginPath();c.moveTo(x-12,y+5);c.quadraticCurveTo(x,y-15,x+12,y+5);c.lineWidth=7;c.strokeStyle=K.ln;c.stroke();continue;}
    if(face==='shout'||face==='det'){c.beginPath();c.moveTo(x+sd*12,y-11);c.lineTo(x-sd*9,y);c.lineTo(x+sd*12,y+11);c.lineWidth=7;c.strokeStyle=K.ln;c.stroke();continue;}
    if(face==='oops'){circ(c,x,y,15,'#fff',5);circ(c,x+look*3,y+1,4.5,OUT);continue;}
    const lx=x+look*5;
    if(kind==='kuro'){ell(c,x,y,13,15);c.fillStyle=K.eye;c.fill();c.lineWidth=4;c.strokeStyle=OUT;c.stroke();ell(c,lx,y,4,11);c.fillStyle=OUT;c.fill();circ(c,lx-4,y-6,3,'#fff');}
    else if(kind==='shiro'){ell(c,x,y,12,15);c.fillStyle='#58c8ff';c.fill();c.lineWidth=4;c.strokeStyle=OUT;c.stroke();circ(c,lx,y+1,6,OUT);circ(c,lx-4,y-6,3.5,'#fff');}
    else{ell(c,lx,y,11,15);c.fillStyle=OUT;c.fill();circ(c,lx-4,y-6,4.5,'#fff');circ(c,lx+3,y+5,2,'#fff');}
    if(face==='jito'||face==='smug'){const ly=face==='jito'?y+1:y-6;c.save();ell(c,x,y,15,17);c.clip();c.fillStyle=K.fur;c.fillRect(x-18,y-20,36,ly-(y-20));c.restore();
      c.beginPath();c.moveTo(x-15,ly+(face==='smug'?sd*2:0));c.lineTo(x+15,ly-(face==='smug'?sd*2:0));c.lineWidth=5;c.strokeStyle=K.ln;c.stroke();}
  }
}
function mouth(c,face,K){
  c.beginPath();c.moveTo(-6,8);c.lineTo(6,8);c.lineTo(0,14);c.closePath();c.fillStyle='#ff7aa2';c.fill();
  c.lineWidth=4;c.strokeStyle=K.ln;c.lineCap='round';
  if(face==='shout'||face==='joy'){c.beginPath();c.moveTo(-15,18);c.quadraticCurveTo(0,face==='shout'?56:42,15,18);c.closePath();c.fillStyle='#b8203f';c.fill();c.strokeStyle=OUT;c.lineWidth=5;c.stroke();ell(c,0,face==='shout'?34:28,7,5);c.fillStyle='#ff8fb0';c.fill();}
  else if(face==='oops'){c.beginPath();c.moveTo(-14,26);c.quadraticCurveTo(-7,18,0,26);c.quadraticCurveTo(7,34,14,26);c.stroke();}
  else if(face==='jito'){c.beginPath();c.moveTo(-11,25);c.lineTo(11,25);c.stroke();}
  else{c.beginPath();c.arc(-7,16,7,.1,Math.PI-.1);c.stroke();c.beginPath();c.arc(7,16,7,.1,Math.PI-.1);c.stroke();}
}
function hat(c){
  c.save();c.translate(0,-42);c.lineJoin='round';c.strokeStyle=OUT;
  c.beginPath();c.moveTo(-52,0);c.bezierCurveTo(-62,-42,-30,-60,0,-60);c.bezierCurveTo(30,-60,62,-42,52,0);c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=7;c.stroke();
  rr(c,-54,-16,108,20,7);c.fillStyle='#2b3f9e';c.fill();c.lineWidth=6;c.stroke();
  c.beginPath();c.moveTo(-48,4);c.quadraticCurveTo(0,30,48,4);c.quadraticCurveTo(0,14,-48,4);c.closePath();c.fillStyle='#1d2766';c.fill();c.lineWidth=5;c.stroke();
  circ(c,0,-34,12,'#ffd23b',4);c.beginPath();c.moveTo(0,-41);c.lineTo(0,-27);c.moveTo(-5,-36);c.lineTo(5,-36);c.moveTo(-6,-30);c.quadraticCurveTo(0,-24,6,-30);c.lineWidth=2.5;c.stroke();
  c.restore();
}
function fish(c,x,y,rot,col,sc){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(sc,sc);c.lineJoin='round';c.strokeStyle=OUT;c.lineWidth=5;
  c.beginPath();c.moveTo(24,0);c.lineTo(46,-16);c.quadraticCurveTo(39,0,46,16);c.closePath();c.fillStyle=col;c.fill();c.stroke();
  ell(c,0,0,32,17);c.fill();c.stroke();
  c.fillStyle='rgba(255,255,255,.5)';ell(c,-2,-7,17,4.5);c.fill();
  circ(c,-17,-3,6.5,'#fff',3);circ(c,-16,-3,2.8,OUT);
  c.restore();
}

