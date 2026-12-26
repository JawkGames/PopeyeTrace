import test from "node:test";import assert from "node:assert/strict";import {Run,fillPlan} from "../src/sim/game.js";import {TOTAL,DIRS} from "../src/sim/levels.js";
function plan(r){const p=r.p,root=r.idx(p.x,p.z),seen=new Map([[root,null]]),q=[root];for(let j=0;j<q.length;j++){const k=q[j],x=k%r.w,z=Math.floor(k/r.w);for(const [dx,dz] of DIRS){let a=x+dx,b=z+dz,n=r.idx(a,b);if(r.valid(a,b)&&r.grid[n]&&!seen.has(n)){seen.set(n,k);q.push(n)}}}
 let best=null;
 for(const k of q){const sx=k%r.w,sz=Math.floor(k/r.w);for(const [dx,dz] of DIRS){let x=sx+dx,z=sz+dz,line=[];while(r.valid(x,z)&&!r.grid[r.idx(x,z)]){line.push(r.idx(x,z));x+=dx;z+=dz}if(!line.length||!r.valid(x,z))continue;
  const gain=fillPlan(r.w,r.h,r.grid,line,r.enemies).length,route=[];for(let at=k;seen.get(at)!==null;at=seen.get(at))route.unshift(at);const score=gain/(route.length+line.length+5);if(!best||score>best.score)best={score,route:[...route,...line,r.idx(x,z)]};}}
 return best?.route||[];
}
for(const i of [...Array.from({length:TOTAL},(_,i)=>i),...Array.from({length:50},(_,i)=>i+30),99,149,249,499,999,9999,999999])test("stage "+(i+1)+" captures target using real paths and obstacle movement",()=>{let r=new Run(i),route=[],n=0,oldDamage=0;while(r.status!=="won"&&n++<(r.level.limit+100)*60){if(r.status==="lost"){if(i>=TOTAL||!r.continueRun())break;route=[]}if(r.damage!==oldDamage){oldDamage=r.damage;route=[]}
 if(r.ready){if(!route.length){if(r.trail.length){let x=r.p.x,z=r.p.z;const d=DIRS.find(([dx,dz])=>r.valid(x+dx,z+dz)&&r.grid[r.idx(x+dx,z+dz)]);if(d)route=[r.idx(x+d[0],z+d[1])]}else route=plan(r)}
  if(route.length){const j=route[0],x=j%r.w,z=Math.floor(j/r.w),dx=x-r.p.x,dz=z-r.p.z;if(Math.abs(dx)+Math.abs(dz)!==1){route=[];r.step(1/60,{});continue}
    if(!r.grid[j]&&r.power&&r.freeze<=0&&r.enemies.some(e=>Math.hypot(e.x-r.p.x,e.z-r.p.z)<3.5))r.boost();
    r.step(1/60,{x:dx,z:dz});route.shift();continue}}
 r.step(1/60,{})}
 assert.equal(r.status,"won",JSON.stringify({i,p:r.p,progress:r.progress,target:r.level.target,time:r.remaining,continues:r.continues}));assert(r.progress>=r.level.target);assert(r.continues<=2)});
test("closed rope flood-fill claims empty region without altering the outside enemy region",()=>{const w=7,h=7,g=new Uint8Array(w*h);for(let z=0;z<h;z++)for(let x=0;x<w;x++)if(x===0||z===0||x===w-1||z===h-1)g[z*w+x]=1;const t=[1*w+3,2*w+3,3*w+3,4*w+3,5*w+3],f=fillPlan(w,h,g,t,[{x:5,z:3}]);assert(f.includes(3*w+1));assert(!f.includes(3*w+5));assert(f.includes(t[0]))});
test("self-crossing trail costs a heart and clears rope",()=>{const r=new Run(0);r.move(0,1);r.moveTimer=0;r.move(0,1);r.moveTimer=0;r.move(0,-1);assert.equal(r.p.hearts,2);assert.equal(r.trail.length,0);assert.equal(r.p.z,0)});
test("reward preserves captured tiles",()=>{const r=new Run(0);r.grid[r.idx(1,1)]=1;r.remaining=.01;r.step(.05);assert.equal(r.status,"lost");assert(r.continueRun());assert(r.grid[r.idx(1,1)]);assert.equal(r.p.hearts,3)});

test("freezing a rival on the rope does not capture both sides",()=>{const w=7,h=7,g=new Uint8Array(w*h);for(let z=0;z<h;z++)for(let x=0;x<w;x++)if(x===0||z===0||x===w-1||z===h-1)g[z*w+x]=1;const t=[10,17,24,31,38],f=fillPlan(w,h,g,t,[{x:3,z:3}]);assert(f.length<25);assert(f.includes(24))});
