// NEKO BEAT! - sound: Web Audio synthesis only
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
// ================= audio (Web Audio synthesis only) =================
const NOISEB=new WeakMap();
function noiseBuf(ac){let b=NOISEB.get(ac);if(!b){b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=b.getChannelData(0);let s=12345;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823.5-1;}NOISEB.set(ac,b);}return b;}
const mtof=n=>440*2**((n-69)/12);
function env(g,t,a,peak,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
function osc(ac,out,type,f,t,dur,vol,f2){if(t<0)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);env(g,t,.004,vol,dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur+.05);}
function noise(ac,out,t,dur,vol,type,f,q,f2){if(t<0)return;const s=ac.createBufferSource();s.buffer=noiseBuf(ac);const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q||1;const g=ac.createGain();env(g,t,.003,vol,dur);s.connect(fl).connect(g).connect(out);s.start(t,frac(t*7.31)*.5);s.stop(t+dur+.05);}
function mkBus(ac){const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=8;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.15;const g=ac.createGain();g.gain.value=.8;g.connect(comp).connect(ac.destination);return g;}
const VF={a:[850,1250],i:[320,2400],u:[380,1000],e:[550,1950],o:[520,900]};
function vox(ac,out,t,syl,f0,vol){
  let tt=t;
  for(const[cs,v1,v2,d,p1,p2]of syl){
    if(cs==='s'){noise(ac,out,tt,.07,vol*.25,'bandpass',5500,2);tt+=.06;}
    if(cs==='t'){noise(ac,out,tt,.025,vol*.3,'bandpass',3500,1.5);tt+=.02;}
    if(cs==='n'){osc(ac,out,'sine',f0*p1,tt,.05,vol*.2);tt+=.035;}
    const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0*p1,tt);o.frequency.linearRampToValueAtTime(f0*p2,tt+d);
    const g=ac.createGain();g.gain.setValueAtTime(.0001,tt);g.gain.linearRampToValueAtTime(vol,tt+.015);g.gain.setValueAtTime(vol,tt+d*.7);g.gain.linearRampToValueAtTime(.0001,tt+d);
    for(let fi=0;fi<2;fi++){const b=ac.createBiquadFilter();b.type='bandpass';b.Q.value=fi?9:5;b.frequency.setValueAtTime(VF[v1][fi],tt);b.frequency.linearRampToValueAtTime(VF[v2][fi],tt+d);const bg=ac.createGain();bg.gain.value=fi?.8:1.3;o.connect(b).connect(bg).connect(g);}
    g.connect(out);o.start(tt);o.stop(tt+d+.03);tt+=d;
  }
}
const VO={S:[['s','u','u',.05,1,1],['t','o','o',.07,1.2,1.25],['','e','i',.17,1.45,1.3],['t','o','o',.07,1.05,.95]],
  R:[['t','a','a',.08,1.1,1.15],['','a','i',.18,1.5,1.35],['t','o','o',.08,1.1,1]],
  L:[['t','a','a',.08,1.1,1.15],['','e','e',.16,1.45,1.15],['','u','u',.04,1.1,1.1],['t','o','o',.08,1,.9]],
  F:[['','o','o',.12,1.3,1.45],['','u','u',.16,1.45,1]],
  Y:[['','e','e',.1,1.2,1.3],['t','i','i',.16,1.4,1.2]],
  T:[['n','e','e',.1,1,1.1],['','o','o',.1,1.25,1.25],['','i','i',.12,1.5,1.55],['t','o','o',.16,1.35,1.05]]};
function callSfx(ac,out,t,k){
  if(k==='N'){vox(ac,out,t,[['n','i','a',.26,1,1.35]],560,1.6);vox(ac,out,t+.012,[['n','i','a',.26,1,1.3]],430,1.4);return;}
  ({S:[79,79],R:[76,79,84],L:[84,79,76],F:[72,76,79,84],Y:[72,72]}[k]||[79]).forEach((n,i)=>osc(ac,out,'square',mtof(n),t+i*.045,.05,.09));
  vox(ac,out,t+.02,VO[k]||VO.S,280,2.2);
}
function sfx(ac,out,k,t){
  switch(k){
    case'exc':noise(ac,out,t,.28,.5,'bandpass',1400,.7,500);noise(ac,out,t,.1,.25,'highpass',3200);osc(ac,out,'sine',1568,t,.25,.2);osc(ac,out,'sine',2349,t+.03,.3,.14);osc(ac,out,'triangle',3136,t+.06,.2,.07);break;
    case'good':noise(ac,out,t,.16,.38,'bandpass',1200,.8);osc(ac,out,'sine',1175,t,.15,.13);break;
    case'clonk':osc(ac,out,'square',215,t,.11,.32,180);osc(ac,out,'square',297,t,.08,.22);osc(ac,out,'triangle',120,t,.22,.6,55);noise(ac,out,t,.05,.4,'bandpass',900,1.2);break;
    case'miss':osc(ac,out,'triangle',180,t,.18,.4,90);noise(ac,out,t,.08,.2,'bandpass',700);break;
    case'plop':osc(ac,out,'sine',1000,t,.14,.5,170);noise(ac,out,t,.2,.18,'lowpass',700);break;
    case'rrow':noise(ac,out,t,.08,.12,'bandpass',900,1,450);break;
    case'catch':[72,76,79,84].forEach((n,i)=>osc(ac,out,'square',mtof(n+12),t+i*.06,.06,.08));break;
    case'click':osc(ac,out,'square',1320,t,.04,.1);break;
    case'whoosh':noise(ac,out,t,.35,.3,'bandpass',300,1.2,3500);break;
    case'slam':osc(ac,out,'sine',120,t,.45,.9,40);noise(ac,out,t,.6,.3,'highpass',4000);noise(ac,out,t,.3,.4,'lowpass',300);break;
    case'fan':[72,76,79,84,88].forEach((n,i)=>{osc(ac,out,'square',mtof(n),t+i*.09,.12,.1);osc(ac,out,'triangle',mtof(n),t+i*.09,.3,.15);});break;
    case'aww':osc(ac,out,'triangle',mtof(72),t,.25,.2,mtof(60));osc(ac,out,'triangle',mtof(67),t+.25,.4,.2,mtof(55));break;
    case'end':CH[0].forEach(n=>{osc(ac,out,'triangle',mtof(n+12),t,.9,.18);osc(ac,out,'square',mtof(n),t,.5,.05);});osc(ac,out,'triangle',mtof(36),t,.8,.5);noise(ac,out,t,.9,.25,'highpass',5000);break;
  }
}
const MEL=[[64,67,69,67,64,null,60,62],[64,null,62,60,62,64,67,null],[69,67,64,67,69,null,72,69],[67,64,62,64,62,null,null,null]];
const ROOT=[48,45,41,43],CH=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]];
// song: built-in 'boat' or one registered by a stage with StageKit.song(name, {root, chords, mel} or {step})
const BOAT={root:ROOT,chords:CH,mel:MEL};
const songDef=name=>name==='boat'||typeof name!=='string'?BOAT:StageKit.songOf(name)||BOAT;
function musicStep(ac,out,t,k,m,dk,mel,song){
  const SG=songDef(song);if(SG.step)return SG.step(ac,out,t,k,m,dk,mel);
  const ROOT=SG.root||BOAT.root,CH=SG.chords||BOAT.chords,MEL=SG.mel||BOAT.mel;
  const s=((k%16)+16)%16,bi=((Math.floor(k/16)%4)+4)%4;
  if(s%8===0||(m==='R'&&s%4===0)){osc(ac,out,'sine',150,t,.22,.85,42);noise(ac,out,t,.012,.25,'highpass',2500);}
  if(s===4||s===12){noise(ac,out,t,.13,.4,'bandpass',1900,.8);osc(ac,out,'triangle',230,t,.07,.22,150);}
  if(m==='L'&&s===15)noise(ac,out,t,.08,.18,'bandpass',2100,.8);
  if(s%2===0||m==='R')noise(ac,out,t,s%4===2?.07:.03,s%4===2?.1:.05,'highpass',7500,.7);
  if(s%2===0){const n=ROOT[bi]+(s%4===2?12:0);osc(ac,out,'triangle',mtof(n),t,dk*1.5,.4);osc(ac,out,'square',mtof(n),t,dk*1.1,.045);}
  if(s===6||s===14)for(const n of CH[bi])osc(ac,out,'triangle',mtof(n+12),t,dk*1.2,.06);
  if(mel&&s%2===0){const n=MEL[bi][s/2];if(n!=null){osc(ac,out,'square',mtof(n),t,dk*1.6,.085);osc(ac,out,'sine',mtof(n+12),t,dk*1.4,.045);}}
}
const melOK=(C,st)=>!C.calls.some(c=>st>=c.t-.05&&st<c.t+.5);
function ambience(ac,out,t0,dur){const s=ac.createBufferSource();s.buffer=noiseBuf(ac);s.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=480;const g=ac.createGain();g.gain.value=.035;s.connect(f).connect(g).connect(out);s.start(t0);s.stop(t0+dur);}
function demoAudio(ac,out,t0){
  const C=buildChart(P.demoBpm,2.5,DEMO_BARS),S=newDemoSim();advance(S,15);const dk=C.beat/4;
  for(let k=-20;;k++){const st=2.5+k*dk;if(st>=14.5)break;if(st<0)continue;musicStep(ac,out,t0+st,k,st<2.5?'-':modeAt(C,st),dk,melOK(C,st)&&!(st>=.2&&st<.9)&&!(st>=12.5&&st<13.4));}
  for(const cl of C.calls)callSfx(ac,out,t0+cl.t,cl.k);
  for(const t of C.rv)sfx(ac,out,'rrow',t0+t);
  for(const e of S.ev)if(e.k!=='rrow')sfx(ac,out,e.k,t0+e.t);
  vox(ac,out,t0+.3,VO.T,330,2);vox(ac,out,t0+.31,VO.T,520,1.4);
  sfx(ac,out,'click',t0+2.2);sfx(ac,out,'whoosh',t0+2.3);
  sfx(ac,out,'slam',t0+12.6);vox(ac,out,t0+12.75,VO.T,330,2);vox(ac,out,t0+12.76,VO.T,520,1.4);
  sfx(ac,out,'end',t0+14.5);
  ambience(ac,out,t0,15);
}
function wav(buf){const n=buf.length,ch=buf.numberOfChannels,sr=buf.sampleRate,ab=new ArrayBuffer(44+n*ch*2),v=new DataView(ab);const ws=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  ws(0,'RIFF');v.setUint32(4,36+n*ch*2,true);ws(8,'WAVE');ws(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,ch,true);v.setUint32(24,sr,true);v.setUint32(28,sr*ch*2,true);v.setUint16(32,ch*2,true);v.setUint16(34,16,true);ws(36,'data');v.setUint32(40,n*ch*2,true);
  const d=[];for(let c=0;c<ch;c++)d.push(buf.getChannelData(c));let o=44;for(let i=0;i<n;i++)for(let c=0;c<ch;c++){const s=Math.max(-1,Math.min(1,d[c][i]));v.setInt16(o,s<0?s*0x8000:s*0x7fff,true);o+=2;}
  return new Blob([ab],{type:'audio/wav'});}

