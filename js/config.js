// NEKO BEAT! - URL modes, tuning parameters, settings, saved records, texts
// Engine file: only the engine owner edits it (see AGENTS.md).
'use strict';
// ================= URL modes =================
// ?autopro=1  15s deterministic promo run (click = restart with sound)
// ?shot=1..4  freeze on a best-shot moment of the promo run
// ?cover=1    630x500 seamless 4s cover loop
// ?render=video,shots,cover  export frames to the local capture server (tools/capture.ps1)
const Q=new URLSearchParams(location.search);
const SHOT=+(Q.get('shot')||0);
const AUTO=Q.get('autopro')==='1'||SHOT>0;
const COVER=Q.get('cover')==='1';
const RENDER=Q.get('render')||'';
const SHOT_T=[0,2.0,7.07,11.13,13.6];
const SHOT_N=['','title_boss','turn_right_excellent','bad_fish_drop','logo'];

// ================= 【外出しパラメーター】 =================
const P={
  bpm:112,          // 【基本BPM】
  demoBpm:120,      // 【撮影デモBPM】
  excMs:48,         // 【EXCELLENT許容幅】±ms
  goodMs:105,       // 【GOOD許容幅】±ms
  winMs:150,        // 【判定ウィンドウ最大】±ms
  freeMs:600,       // 【空振りBADになる距離】ms（これより遠い空振りは素振り扱い）
  hitStopExc:3,     // 【ヒットストップ EXCELLENT】F
  hitStopBad:4,     // 【ヒットストップ BAD】F
  clearLine:70,     // 【クリアライン】%
  noteLead:1.7,     // 【ノーツが見えてから判定位置に届くまで】秒（小さいほど速い）
  antMax:0.22,      // 【予備動作の最大長】秒
  speed:{'-':0.25,S:0.45,R:0.75,L:0.55} // 【川の流速】サイクル/秒
};
const LF='"Lilita One","Arial Black","Arial Rounded MT Bold",sans-serif';
const JF='"M PLUS Rounded 1c","Lilita One","Hiragino Maru Gothic ProN",Meiryo,sans-serif';
const OUT='#22113a';
let SET={offset:0,reduced:false,lang:'en'};
try{SET.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
try{Object.assign(SET,JSON.parse(localStorage.getItem('nekobeat.set')||'{}'))}catch(e){}
if(AUTO||COVER||RENDER)SET={offset:0,reduced:false,lang:'en'};
const saveSet=()=>{try{localStorage.setItem('nekobeat.set',JSON.stringify(SET))}catch(e){}};
let BEST={};try{BEST=JSON.parse(localStorage.getItem('nekobeat.best')||'{}')||{}}catch(e){}
// best rank / score per stage (stage 1 also reads the record saved before stages existed)
const bestOf=id=>(BEST.st&&BEST.st[id])||(id===1&&BEST.stage?{rank:BEST.stage,score:BEST.stageScore}:{});
const saveBest=()=>{try{localStorage.setItem('nekobeat.best',JSON.stringify(BEST))}catch(e){}};
const TX={
 en:{start:'TAP TO START',choose:'CHOOSE YOUR RIVAL',play:'PLAY!',stage:'STAGE',endless:'ENDLESS',soon:'COMING SOON',clear:'STAGE CLEAR!',failed:'SO CLOSE...',over:'NICE RUN!',retry:'RETRY',back:'BACK',best:'BEST',offset:'OFFSET',motion:'MOTION',full:'FULL',less:'LESS',paused:'PAUSED',resume:'RESUME',quit:'QUIT',tap:'TAP / SPACE ON THE BEAT',hint:'Listen to the captain!',sub:'1-TAP CAT RHYTHM BATTLE',fishboat:'FISH BOAT!',combo:'COMBO',score:'SCORE',fish:'FISH',sound:'CLICK FOR SOUND',you:'YOU',tutTitle:'HOW TO PLAY',tut1:'YOU ARE THE LEFT CAT (RED)!',tut2:'TAP / SPACE WHEN A NOTE FILLS THE RING!',tut3:'REACH 70% FISH GAUGE TO CLEAR!',tutGo:'PRACTICE',tutSkip:'PLAY NOW',how:'HOW TO PLAY',skip:'SKIP',tapHere:'TAP!',now:'NOW! TAP!',early:'EARLY',late:'LATE',miss:'MISS',wait:'WAIT FOR THE RING!',pOk:'NICE!',pNg:'ONE MORE TIME!',pGo:'READY FOR THE REAL RACE!',prac:'PRACTICE',pr:['TAP WHEN THE NOTE FILLS THE RING!','NOW KEEP THE BEAT ON YOUR OWN!','TURN RIGHT = YOU ROW DOUBLE TIME!','TURN LEFT = ONLY THE RIVAL SPEEDS UP!'],titles:'TITLES (3)',t_fc:'FULL COMBO',t_perf:'BEAT MASTER',t_king:'FISH KING'},
 ja:{start:'タップでスタート',choose:'ライバルをえらぼう',play:'あそぶ!',stage:'ステージ',endless:'エンドレス',soon:'近日登場',clear:'ステージクリア!',failed:'おしい…!',over:'ナイスラン!',retry:'リトライ',back:'もどる',best:'ベスト',offset:'音ズレ',motion:'うごき',full:'ふつう',less:'へらす',paused:'ポーズ',resume:'つづける',quit:'やめる',tap:'リズムにあわせてタップ!',hint:'船長の声をきいてね!',sub:'1タップ ねこリズムバトル',fishboat:'おさかなボート!',combo:'コンボ',score:'スコア',fish:'おさかな',sound:'クリックで音が出ます',you:'じぶん',tutTitle:'あそびかた',tut1:'じぶんは 左のねこ（あか）！',tut2:'ノーツがリングに ぴったり重なったらタップ！',tut3:'おさかなゲージ 70%以上でクリア！',tutGo:'れんしゅうする',tutSkip:'すぐ本番',how:'あそびかた',skip:'スキップ',tapHere:'ここでタップ!',now:'いま! タップ!',early:'はやい',late:'おそい',miss:'ミス',wait:'リングに重なるまで まって!',pOk:'いいね!',pNg:'おしい! もう1回!',pGo:'じゅんびOK! 本番スタート!',prac:'れんしゅう',pr:['ノーツがリングに重なったらタップ！','こんどは止まらないよ。4拍タップ！','右は 自分が倍のはやさ！','左は ライバルだけ倍！ つられないで！'],titles:'やりこみ称号',t_fc:'フルコンボ猫',t_perf:'リズムの達人',t_king:'おさかな大王'}
};
const TITLE_IDS=['fc','perf','king'];
const tx=k=>(TX[SET.lang]||TX.en)[k]||k;
const UF=()=>SET.lang==='ja'?JF:LF;

