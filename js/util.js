// NEKO BEAT! - math, random, drawing helpers
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
// ================= math =================
const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const lerp=(a,b,u)=>a+(b-a)*u;
const frac=v=>v-Math.floor(v);
const eOut=u=>1-(1-u)**3;
const eIO=u=>u<.5?4*u*u*u:1-((2-2*u)**3)/2;
const eBack=u=>{const c1=1.70158,c3=c1+1;return 1+c3*(u-1)**3+c1*(u-1)**2};
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

// ================= drawing helpers =================
function rr(c,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function ell(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);}
function circ(c,x,y,r,fill,lw){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=OUT;c.stroke();}}
function star(c,x,y,r,rot,fill,lw=4){c.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5-Math.PI/2,q=i%2?r*.46:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fillStyle=fill;c.fill();c.lineJoin='round';c.lineWidth=lw;c.strokeStyle=OUT;c.stroke();}
function spark(c,x,y,r,fill,lw){c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,q=i%2?r*.22:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fillStyle=fill;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=OUT;c.stroke();}}
function otext(c,t,x,y,size,fill,font,al){c.font=`${size}px ${font||LF}`;c.textAlign=al||'center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=size*.3;c.strokeStyle=OUT;c.strokeText(t,x,y);c.lineWidth=size*.13;c.strokeStyle='#fff';c.strokeText(t,x,y);c.fillStyle=fill;c.fillText(t,x,y);}
function otext1(c,t,x,y,size,fill,font,al){c.font=`${size}px ${font||LF}`;c.textAlign=al||'center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=size*.22;c.strokeStyle=OUT;c.strokeText(t,x,y);c.fillStyle=fill;c.fillText(t,x,y);}
function ptext(c,t,x,y,size,fill,font,al){c.font=`${size}px ${font||LF}`;c.textAlign=al||'center';c.textBaseline='middle';c.fillStyle=fill;c.fillText(t,x,y);}
function arm(c,a,b,col){c.lineCap='round';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineWidth=23;c.strokeStyle=OUT;c.stroke();c.lineWidth=13;c.strokeStyle=col;c.stroke();}
function paw(c,p,col){circ(c,p.x,p.y,12,col,5);}

