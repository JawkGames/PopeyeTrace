import {openBrowser,wait} from "./browser.mjs";const b=await openBrowser(),{page,errors}=b;
try{
 await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");await page.getByRole("button",{name:"Play",exact:true}).click();await page.getByRole("button",{name:"Play",exact:true}).click();await wait(page,()=>window.__QA.state==="playing");
 const d=await page.getByRole("button",{name:"Move down"}).boundingBox(),cdp=await page.context().newCDPSession(page);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:d.x+d.width/2,y:d.y+d.height/2}]});await wait(page,()=>window.__QA.run.p.z>0);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await page.keyboard.press("Space");await page.keyboard.down("ArrowDown");await wait(page,()=>window.__QA.run.progress>0||window.__QA.state==="won");await page.keyboard.up("ArrowDown");
 for(const i of [0,5,10,15,20,25,29]){await page.evaluate(i=>window.__QA.start(i),i);await wait(page,()=>window.__QA.state==="playing"&&window.__QA.run.time>0.1);}
 await page.keyboard.press("Escape");await wait(page,()=>window.__QA.state==="pause");await page.keyboard.press("Escape");await wait(page,()=>window.__QA.state==="playing");await page.evaluate(()=>window.__QA.forceLost());await wait(page,()=>window.__QA.state==="lost");
 await page.locator('[data-action="reward"]').click();await wait(page,()=>window.__QA.state==="playing"&&window.__QA.run.p.hearts>0);if(errors.length)throw Error(errors.join("\n"));console.log("Mobile touch, capture, keyboard, 7 stages, pause, reward passed");
}finally{await b.close()}
