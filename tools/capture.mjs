import {openBrowser,wait} from "./browser.mjs";const b=await openBrowser(3),{page,errors}=b;
try{await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");
for(const [n,i] of [0,6,12,18,24,25,29].entries()){
 if(process.env.CAPTURE_ONLY&&!process.env.CAPTURE_ONLY.split(",").includes(String(n)))continue;
 await page.evaluate(i=>{window.__QA.freeze(false);window.__QA.start(i)},i);await wait(page,()=>window.__QA.run.time>.05);
 const result=await page.evaluate(n=>{const q=window.__QA,r=q.run;q.freeze(true);r.boost();
 const tick=(x,z,cond)=>{let j=0;while(cond()&&r.status==="play"&&j++<1200)r.step(1/60,{x,z})};
 if(n%2===0){ // Show an authentic completed capture before drawing a second trail.
  let best=null;
  for(let x=1;x<r.w-1;x++){
   if(r.level.islands.some(q=>q.x===x))continue;
   const left=r.enemies.some(e=>e.x<x),right=r.enemies.some(e=>e.x>x),on=r.enemies.some(e=>e.x===x);
   if(on)continue;
   const frac=left&&!right?(r.w-1-x)/(r.w-2):right&&!left?x/(r.w-2):Math.min(x,r.w-1-x)/(r.w-2);
   if(frac>.17&&frac<.54&&(!best||Math.abs(frac-.35)<Math.abs(best.frac-.35)))best={x,frac};
  }
  if(best){tick(Math.sign(best.x-r.p.x),0,()=>r.p.x!==best.x);tick(0,1,()=>r.p.z<r.h-1&&r.progress<.55);}
 }
 if(r.progress===0){tick(0,1,()=>r.p.z<Math.floor(r.h*(.38+.04*(n%4)))&&r.progress<.55);
 if(r.status==="play"&&r.trail.length)tick(n%2?1:-1,0,()=>Math.abs(r.p.x-Math.floor(r.w/2))<Math.floor(r.w*.22)&&r.progress<.55);}
 q.freeze(false);return {status:r.status,progress:r.progress,hearts:r.p.hearts,trail:r.trail.length};},n);
 if(result.status!=="play"||result.hearts<1)throw Error(JSON.stringify(result));
 await wait(page,()=>{let r=window.__QA.run;return document.getElementById("power-num").textContent===String(r.power)&&document.getElementById("score").textContent===r.score.toLocaleString("en-US")&&document.getElementById("paint-count").textContent.includes(Math.round(r.progress*100)+"% /")});await page.evaluate(()=>{const q=window.__QA;q.freeze(true);q.view.render(1/60,q.run);document.getElementById("toast").classList.remove("on")});await page.screenshot({timeout:90000,path:"store/gameplay-"+String(n+1).padStart(2,"0")+".jpg",type:"jpeg",quality:91});console.log(i,result);
}
if(errors.length)throw Error(errors.join("\n"));}finally{await b.close()}
