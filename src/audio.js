// Original procedural rope-capture arcade instrumental.
let ctx,master,music,fx,mode=0,duck=false,beat=0;
const seq=[0,5,9,2,7,12,4,10,2,8,11,5,9,14,7,3],roots=[48,53,55,50];
function note(n,dt=.14,v=.08,type="triangle",gain=fx,delay=0){if(!ctx||!gain||blocked()||mode===2||(gain===music&&mode!==0)||ctx.state!=="running")return;let t=ctx.currentTime+delay,o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.value=440*2**((n-69)/12);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+dt);o.connect(a);a.connect(gain);track(o,gain);o.start(t);o.stop(t+dt+.02)}
function tick(){if(!ctx||mode)return;let r=roots[Math.floor(beat/8)%4];note(r+seq[beat%16]+12,.18,.05,"triangle",music);if(beat%4===0)note(r-12,.25,.05,"sine",music);beat++}

const voices=new Map();
let hidden=typeof document!=="undefined"&&document.hidden,blurred=false,nativeInactive=false,pageAway=false,interval=null;
const blocked=()=>hidden||blurred||nativeInactive||pageAway||duck;
function stopVoices(onlyMusic=false){for(const [o,bus] of voices)if(!onlyMusic||bus===music){try{o.stop()}catch{}try{o.disconnect()}catch{}voices.delete(o)}}
function track(o,bus){voices.set(o,bus);o.addEventListener("ended",()=>voices.delete(o),{once:true})}
function refresh(){if(!ctx||!master||!music||!fx)return;const mute=blocked()||mode===2;
 master.gain.value=mute?0:.72;music.gain.value=mode===0&&!mute?.25:0;fx.gain.value=!mute?.72:0;
 if(mute)stopVoices();else if(mode===1)stopVoices(true);
 if(!mute&&mode===0&&interval===null)interval=setInterval(tick,250);
 else if((mute||mode!==0)&&interval!==null){clearInterval(interval);interval=null}
 if(!mute&&ctx.state==="suspended")ctx.resume().catch(()=>{});
}
function lifecycle(){if(typeof window==="undefined")return;
 document.addEventListener("visibilitychange",()=>{hidden=document.hidden;refresh()});
 window.addEventListener("blur",()=>{blurred=true;refresh()});
 window.addEventListener("focus",()=>{blurred=false;refresh()});
 window.addEventListener("pagehide",()=>{pageAway=true;refresh()});
 window.addEventListener("pageshow",()=>{pageAway=false;hidden=document.hidden;refresh()});
 window.addEventListener("jawk-app-inactive",()=>{nativeInactive=true;refresh()});
 window.addEventListener("jawk-app-active",()=>{nativeInactive=false;blurred=false;hidden=document.hidden;refresh()});
 document.addEventListener("pause",()=>{nativeInactive=true;refresh()});
 document.addEventListener("resume",()=>{nativeInactive=false;blurred=false;hidden=document.hidden;refresh()});
}
lifecycle();
export function audioStart(){if(blocked())return;if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();music.connect(master);fx.connect(master);master.connect(ctx.destination)}catch{return}}refresh()}
export function audioMode(m){mode=[0,1,2].includes(m)?m:0;refresh()}
export function audioDuck(v){duck=!!v;refresh()}
export const audioStatus=()=>({mode,blocked:blocked(),music:music?.gain.value??0,fx:fx?.gain.value??0,master:master?.gain.value??0,voices:voices.size,timer:interval!==null});
export function cue(k){if(mode===2)return;switch(k){case"click":note(82,.045,.03,"sine");break;case"shield":note(70,.11,.06,"triangle");break;case"trace":note(62,.08,.035,"sine");break;case"capture":note(67,.15,.11);note(79,.24,.08,"triangle",fx,.12);break;case"bonus":note(86,.16,.10);break;case"power":note(56,.22,.11);note(74,.25,.1,"triangle",fx,.12);break;case"cut":case"self":note(34,.25,.15,"sawtooth");break;case"win":[63,68,72,79].forEach((n,i)=>note(n,.30,.1,"triangle",fx,i*.10));break;case"lost":case"timeout":note(42,.32,.1);note(31,.4,.09,"triangle",fx,.25);break}}
