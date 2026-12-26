// Original procedural rope-capture arcade instrumental.
let ctx,master,music,fx,mode=0,duck=false,beat=0;
const seq=[0,5,9,2,7,12,4,10,2,8,11,5,9,14,7,3],roots=[48,53,55,50];
function note(n,dt=.14,v=.08,type="triangle",gain=fx,delay=0){if(!ctx||!gain)return;let t=ctx.currentTime+delay,o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.value=440*2**((n-69)/12);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.012);a.gain.exponentialRampToValueAtTime(.0001,t+dt);o.connect(a);a.connect(gain);o.start(t);o.stop(t+dt+.02)}
function tick(){if(!ctx||mode)return;let r=roots[Math.floor(beat/8)%4];note(r+seq[beat%16]+12,.18,.05,"triangle",music);if(beat%4===0)note(r-12,.25,.05,"sine",music);beat++}
export function audioStart(){if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();music=ctx.createGain();fx=ctx.createGain();music.connect(master);fx.connect(master);master.connect(ctx.destination);master.gain.value=.72;setInterval(tick,250);audioMode(mode)}catch{}}if(ctx?.state==="suspended")ctx.resume().catch(()=>{})}
export function audioMode(m){mode=m;if(ctx){music.gain.value=mode?0:duck?.06:.25;fx.gain.value=mode===2?0:duck?.08:.72}}
export function audioDuck(v){duck=v;audioMode(mode)}
export function cue(k){if(mode===2)return;switch(k){case"trace":note(62,.08,.035,"sine");break;case"capture":note(67,.15,.11);note(79,.24,.08,"triangle",fx,.12);break;case"bonus":note(86,.16,.10);break;case"power":note(56,.22,.11);note(74,.25,.1,"triangle",fx,.12);break;case"cut":case"self":note(34,.25,.15,"sawtooth");break;case"win":[63,68,72,79].forEach((n,i)=>note(n,.30,.1,"triangle",fx,i*.10));break;case"lost":case"timeout":note(42,.32,.1);note(31,.4,.09,"triangle",fx,.25);break}}
