import {openBrowser,wait} from "./browser.mjs";
const b=await openBrowser(),{page,errors}=b;
try{
 await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");
 const press=async a=>{await page.locator('[data-action="'+a+'"]').click()};
 await press("stages");await wait(page,()=>window.__QA.state==="stages");
 if(await page.locator(".levels button").count()!==20)throw Error("selector not paginated");
 await press("home");await press("wardrobe");await wait(page,()=>window.__QA.state==="wardrobe");
 if(await page.locator(".tiles button").count()!==10)throw Error("suit inventory missing");
 await press("tab:dye");if(await page.locator(".tiles button").count()!==8)throw Error("dye inventory missing");
 await press("pick:2");await press("shop-close");
 await press("skills");if(await page.locator(".skill").count()!==6)throw Error("skill inventory missing");await press("home");
 await press("language");if(await page.locator(".languages button").count()!==16)throw Error("language list missing");await press("select-language:tr");await press("select-language:en");await press("home");
 await press("daily");await press("chest-free");if(await page.locator("[data-action=chest-free]").count())throw Error("free chest repeated");
 const before=await page.locator("[data-action=chest-ad]").innerText();
 await page.evaluate(()=>{document.querySelector("[data-action=chest-ad]").click();document.querySelector("#ad-close").click()});await page.waitForTimeout(150);
 if(await page.locator("[data-action=chest-ad]").innerText()!==before)throw Error("cancel granted reward");
 await press("chest-ad");await page.waitForFunction(()=>!document.getElementById("ad-overlay"),{}, {timeout:15000,polling:100});
 if(await page.locator("[data-action=chest-ad]").innerText()===before)throw Error("earned test reward not credited");
 await press("home");
 await page.evaluate(()=>window.__QA.start(45));await wait(page,()=>window.__QA.state==="playing"&&window.__QA.run.time>.05);
 for(const [width,height] of [[430,932],[320,568],[390,844]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(180);
  const q=await page.evaluate(()=>{const a=document.getElementById("world").getBoundingClientRect(),b=document.getElementById("controls").getBoundingClientRect(),c=document.getElementById("capture-hud").getBoundingClientRect(),g=window.__QA.run;
   return{h:a.height,top:a.top,bottom:a.bottom,ctrlTop:b.top,hudBottom:c.bottom,stage:g.index,canvas:document.getElementById("world").clientWidth}});
  if(q.h<200||q.top+1<q.hudBottom||q.bottom>q.ctrlTop+1||q.stage!==45)throw Error(JSON.stringify({width,height,q}));
 }
 // A real touch action to ensure the reserved canvas/D-pad still reaches gameplay.
 const d=await page.getByRole("button",{name:"Move down"}).boundingBox(),cdp=await page.context().newCDPSession(page);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:d.x+d.width/2,y:d.y+d.height/2}]});await wait(page,()=>window.__QA.run.p.z>0);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await page.locator("#pause").click();await wait(page,()=>window.__QA.state==="pause");
 const power=await page.evaluate(()=>window.__QA.run.power);
 await press("power-ad");await page.waitForFunction(()=>!document.getElementById("ad-overlay"),{}, {timeout:15000,polling:100});
 if(await page.evaluate(()=>window.__QA.run.power)!==power+1||await page.locator("[data-action=power-ad]").count())throw Error("pause reward did not grant exactly once");
 
 await page.getByRole("button",{name:"Resume",exact:true}).click();await wait(page,()=>window.__QA.state==="playing");
 if(errors.length)throw Error(errors.join("\n"));
 console.log("UI sanity passed: shelves/dyes/skills, 16 languages, daily chest, endless start, 3 portrait geometry checks, pause/resume.");
}finally{await b.close()}
