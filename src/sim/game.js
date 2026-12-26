import {level,DIRS,key,TOTAL} from "./levels.js";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function regions(w,h,grid,trail){const blocked=new Set(trail);const seen=new Uint8Array(w*h);const out=[];for(let j=0;j<grid.length;j++){if(grid[j]||blocked.has(j)||seen[j])continue;let q=[j],cells=[],k=0;seen[j]=1;while(k<q.length){let i=q[k++];cells.push(i);const x=i%w,z=Math.floor(i/w);for(const [dx,dz] of DIRS){let a=x+dx,b=z+dz,n=b*w+a;if(a>=0&&a<w&&b>=0&&b<h&&!grid[n]&&!blocked.has(n)&&!seen[n]){seen[n]=1;q.push(n)}}}out.push(cells)}return out}
export function fillPlan(w,h,grid,trail,enemies){const rs=regions(w,h,grid,trail),e=new Set(enemies.map(a=>a.z*w+a.x));let take=rs.filter(c=>!c.some(x=>e.has(x)));
 // Frozen rivals on the rope do not make every remaining region automatically safe.
 if(enemies.length&&take.length===rs.length&&rs.length){take=rs.length>1?[rs.slice().sort((a,b)=>a.length-b.length)[0]]:[];}
 // When each side contains a rival, secure the smaller side and let its rivals retreat to the remaining area.
 if(!take.length&&rs.length>1)take=[rs.sort((a,b)=>a.length-b.length)[0]];return [...trail,...take.flat()]}
export class Run{
 constructor(index,{hearts=3,power=2,time=0,freezeBonus=0,pace=0,shield=0,levelOverride=null}={}){this.level=levelOverride||(index<TOTAL?level(index):verifiedTraceLevel(index));this.index=index;this.w=this.level.w;this.h=this.level.h;this.grid=new Uint8Array(this.w*this.h);for(let z=0;z<this.h;z++)for(let x=0;x<this.w;x++)if(x===0||z===0||x===this.w-1||z===this.h-1)this.grid[z*this.w+x]=1;for(const q of this.level.islands)this.grid[this.idx(q.x,q.z)]=1;
 this.startSafe=this.grid.reduce((a,b)=>a+b,0);this.initialUnclaimed=this.grid.length-this.startSafe;this.p={x:Math.floor(this.w/2),z:0,rx:Math.floor(this.w/2),rz:0,hearts,maxHearts:hearts,dir:1,yaw:0,inv:0,golden:0,hurt:0,state:"idle"};this.lastSafe={x:this.p.x,z:0};this.trail=[];this.trailSet=new Set();this.enemies=this.level.enemies.map(e=>({...e,rx:e.x,rz:e.z,t:e.phase,next:0}));this.time=0;this.timeLimit=this.level.limit+time;this.remaining=this.timeLimit;this.freezeBonus=freezeBonus;this.pace=pace;this.shield=shield;this.status="play";this.score=0;this.coins=0;this.power=power;this.powerCap=Math.max(3,power+1);this.freeze=0;this.continues=0;this.damage=0;this.events=[];this.moveTimer=0;this.newCells=[];this.combo=0;this.nextBonus=.28;this.direction=null}
 idx(x,z){return z*this.w+x}valid(x,z){return x>=0&&x<this.w&&z>=0&&z<this.h}
 get safeCount(){return this.grid.reduce((a,b)=>a+b,0)}
 get progress(){return (this.safeCount-this.startSafe)/this.initialUnclaimed}
 get ready(){return this.moveTimer<=0&&this.status==="play"}
 emit(name,meta={}){this.events.push({name,...meta})}
 boost(){if(this.status!=="play"||this.power<=0||this.freeze>0)return false;this.power--;this.freeze=5.5+this.freezeBonus;this.p.golden=this.freeze;this.emit("power");return true}
 resetTrail(){this.trail=[];this.trailSet.clear();Object.assign(this.p,{x:this.lastSafe.x,z:this.lastSafe.z,rx:this.lastSafe.x,rz:this.lastSafe.z,inv:1.4,hurt:.28,state:"hurt"});this.moveTimer=.25}
 harm(reason){if(this.status!=="play")return;if(this.shield){this.shield=0;this.emit("shield");this.resetTrail();return}this.p.hearts--;this.damage++;this.combo=0;this.emit(reason);this.resetTrail();if(this.p.hearts<=0){this.status="lost";this.emit("lost")}}
 claim(){
  const cells=fillPlan(this.w,this.h,this.grid,this.trail,this.enemies);this.newCells=[];
  for(const k of cells)if(!this.grid[k]){this.grid[k]=1;this.newCells.push(k)}
  const n=this.newCells.length;this.combo++;this.score+=n*12+Math.min(10,this.combo)*20;this.coins+=Math.max(1,Math.floor(n/8));
  this.trail=[];this.trailSet.clear();this.emit("capture",{count:n});this.lastSafe={x:this.p.x,z:this.p.z};
  const free=[];for(let i=0;i<this.grid.length;i++)if(!this.grid[i])free.push(i);
  for(const e of this.enemies)if(this.grid[this.idx(e.x,e.z)]&&free.length){let k=free.slice().sort((a,b)=>Math.hypot(a%this.w-e.x,Math.floor(a/this.w)-e.z)-Math.hypot(b%this.w-e.x,Math.floor(b/this.w)-e.z))[0];e.x=k%this.w;e.z=Math.floor(k/this.w);e.rx=e.x;e.rz=e.z;}
  if(this.progress>=this.nextBonus){this.power=Math.min(this.powerCap,this.power+1);this.nextBonus+=.26;this.emit("bonus")}
  if(this.progress>=this.level.target){this.status="won";this.score+=Math.floor(this.remaining)*6+this.p.hearts*220;this.coins+=8+this.level.world;this.emit("win")}
 }
 move(dx,dz){
  if(!this.ready||Math.abs(dx)+Math.abs(dz)!==1)return false;const p=this.p,x=p.x+dx,z=p.z+dz;if(!this.valid(x,z))return false;const k=this.idx(x,z);
  if(this.trailSet.has(k)){this.harm("self");return false}
  this.moveTimer=Math.max(.09,.115-this.pace*.006);p.dir=1;p.yaw=Math.atan2(dx,dz);p.x=x;p.z=z;p.state="run";
  if(this.grid[k]){if(this.trail.length)this.claim();else this.lastSafe={x,z}}else{this.trail.push(k);this.trailSet.add(k);this.emit("trace");if(this.enemies.some(e=>e.x===x&&e.z===z)&&this.freeze<=0)this.harm("cut")}
  return true
 }
 step(dt,input={}){
  this.events=[];if(this.status!=="play")return;dt=clamp(dt,0,.05);this.time+=dt;this.remaining=Math.max(0,this.remaining-dt);let p=this.p;this.moveTimer=Math.max(0,this.moveTimer-dt);p.inv=Math.max(0,p.inv-dt);p.golden=Math.max(0,p.golden-dt);p.hurt=Math.max(0,p.hurt-dt);this.freeze=Math.max(0,this.freeze-dt);
  if(!this.remaining){p.hearts=0;this.status="lost";this.emit("timeout");return}
  const dx=clamp(Math.sign(input.x||0),-1,1),dz=clamp(Math.sign(input.z||0),-1,1);if(this.ready){if(dx)this.move(dx,0);else if(dz)this.move(0,dz);else p.state=p.hurt?"hurt":"idle"}
  p.rx+=(p.x-p.rx)*Math.min(1,dt*17);p.rz+=(p.z-p.rz)*Math.min(1,dt*17);
  if(this.status!=="play")return;
  if(this.freeze<=0){for(const e of this.enemies){e.t-=dt;if(e.t<=0){e.t=e.period;let options=DIRS.map(([dx,dz])=>({dx,dz,x:e.x+dx,z:e.z+dz})).filter(q=>this.valid(q.x,q.z)&&!this.grid[this.idx(q.x,q.z)]);if(options.length){let q=options.find(q=>q.dx===e.dx&&q.dz===e.dz)||options[Math.floor((this.time*6+e.id)%options.length)];if(this.trail.length&&Math.sin(this.time+e.id)>.1){q=[...options].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]}e.x=q.x;e.z=q.z;e.dx=q.dx;e.dz=q.dz;if(this.trailSet.has(this.idx(e.x,e.z))){this.harm("cut");break}}}
   e.rx+=(e.x-e.rx)*Math.min(1,dt*8);e.rz+=(e.z-e.rz)*Math.min(1,dt*8);}}
 }
 grantPower(){if(this.status!=="play"||this.power>=this.powerCap)return false;this.power++;return true}
 grantRescue(){if(this.status!=="play")return false;let changed=false;if(this.p.hearts<this.p.maxHearts){this.p.hearts++;changed=true}if(this.remaining<this.timeLimit){this.remaining=Math.min(this.timeLimit,this.remaining+18);changed=true}return changed}
 continueRun(){if(this.status!=="lost"||this.continues>=2)return false;this.continues++;this.status="play";this.p.hearts=this.p.maxHearts;this.remaining=Math.max(60,this.remaining+40);this.power=Math.max(1,this.power);this.resetTrail();return true}
 stars(){return this.continues?1:this.damage===0&&this.remaining>this.timeLimit*.25?3:2}
}


// Construct a safe straight-line route from reachable claimed ground, maximizing cells gained.
// The witness is executed in the real Run.step simulation (no ads or continue). Every endless
// layout is certified before play, with a bounded deterministic relaxation and a safe fallback.
export function planTrace(r) {
 const root=r.idx(r.p.x,r.p.z),seen=new Map([[root,null]]),q=[root];
 for(let j=0;j<q.length;j++){const k=q[j],x=k%r.w,z=Math.floor(k/r.w);for(const [dx,dz] of DIRS){let a=x+dx,b=z+dz,n=r.idx(a,b);if(r.valid(a,b)&&r.grid[n]&&!seen.has(n)){seen.set(n,k);q.push(n)}}}
 let best=null;
 for(const k of q){const sx=k%r.w,sz=Math.floor(k/r.w);for(const [dx,dz] of DIRS){
  let x=sx+dx,z=sz+dz,line=[];while(r.valid(x,z)&&!r.grid[r.idx(x,z)]){line.push(r.idx(x,z));x+=dx;z+=dz}
  if(!line.length||!r.valid(x,z))continue;
  const gain=fillPlan(r.w,r.h,r.grid,line,r.enemies).length,route=[];
  for(let at=k;seen.get(at)!==null;at=seen.get(at))route.unshift(at);
  const score=gain/(route.length+line.length+5);
  if(!best||score>best.score)best={score,route:[...route,...line,r.idx(x,z)]}
 }}
 return best?.route||[];
}
export function certifyTrace(candidate){
 const r=new Run(candidate.i,{levelOverride:candidate});let route=[],damage=0,n=0;
 const budget=Math.ceil((candidate.limit+2)*60);
 while(r.status==="play"&&n++<budget){
  if(r.damage!==damage){route=[];damage=r.damage}
  if(r.ready){
   if(!route.length){
    if(r.trail.length){const x=r.p.x,z=r.p.z;const d=DIRS.find(([dx,dz])=>r.valid(x+dx,z+dz)&&r.grid[r.idx(x+dx,z+dz)]);if(d)route=[r.idx(x+d[0],z+d[1])]}
    else route=planTrace(r);
   }
   if(route.length){
    const j=route[0],dx=j%r.w-r.p.x,dz=Math.floor(j/r.w)-r.p.z;
    if(Math.abs(dx)+Math.abs(dz)!==1){route=[];r.step(1/60,{});continue}
    if(!r.grid[j]&&r.power&&r.freeze<=0&&r.enemies.some(e=>Math.hypot(e.x-r.p.x,e.z-r.p.z)<3.5))r.boost();
    r.step(1/60,{x:dx,z:dz});route.shift();continue;
   }
  }
  r.step(1/60,{})
 }
 return r.status==="won"&&r.progress>=candidate.target;
}
const stageCache=new Map();
export function verifiedTraceLevel(i){
 if(stageCache.has(i))return stageCache.get(i);
 const base=level(i),attempts=[base,{...base,limit:base.limit+25,enemies:base.enemies.map(e=>({...e,period:e.period+.09}))},
  {...base,limit:base.limit+40,enemies:base.enemies.slice(0,Math.max(1,base.enemies.length-1)).map(e=>({...e,period:e.period+.12}))},
  {...base,limit:240,enemies:[{id:0,x:base.w-2,z:Math.floor(base.h/2),dx:0,dz:1,kind:base.boss?"guardian":0,period:35,phase:35}]}];
 let result=attempts.find(certifyTrace);
 // Safe fallback geometry: a slow rival on the far edge leaves repeated vertical cuts.
 // This remains a playable real stage and is also verified, rather than bypassing the game.
 if(!result){const safe={...base,islands:[],target:.72,limit:240,enemies:[{id:0,x:base.w-2,z:base.h-2,dx:0,dz:1,kind:base.boss?"guardian":0,period:120,phase:120}]};if(!certifyTrace(safe))throw Error("Unable to certify generated territory board");result=safe}
 stageCache.set(i,result);if(stageCache.size>32)stageCache.delete(stageCache.keys().next().value);
 return result;
}
