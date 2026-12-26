import {initUI,loadingStep,loadingDone} from "./jawk-ui.js";
import {VERSION,OUTFITS,DYES,SKILLS,adsFor,SKILL_ADS,CHEST_ADS} from "./config.js";
import {WORLDS,validStage,worldIndex} from "./sim/levels.js";
import {Run} from "./sim/game.js";
import {TraceView} from "./view/trace.js";
import {loadModels} from "./view/models.js";
import {SAVE,FRESH,save,win} from "./save.js";
import {look,item,owns,wear,buyItem,earnedItem,itemProgress,skillLevel,skillProgress,buySkill,earnedSkill,chestDay,chestReward} from "./economy.js";
import {L,LANGS,RTL,deviceLanguage} from "./i18n.js";
import {audioStart,audioMode,cue} from "./audio.js";
import * as ads from "./ads.js";

const PIPE=false;
if(FRESH)SAVE.language=deviceLanguage();
if(!L[SAVE.language])SAVE.language="en";
document.documentElement.lang=SAVE.language;audioMode(SAVE.audio);initUI();
const $=id=>document.getElementById(id),screen=$("screen"),hud=$("hud"),controls=$("controls"),hint=$("hint");
let view,run,state="load",currentIndex=0,awarded=false,doubled=false,toastUntil=0,last=performance.now(),acc=0,frozen=false,powerAdUsed=false,rescueAdUsed=false,languageBack="home",helpBack="home",page=0,shop={type:"suit",preview:look(SAVE)},chestPrize=null;
const down=new Set(),held=new Map(),PAGE_SIZE=20;
let adStamp="";const readyStamp=()=>[ads.available("rewarded"),ads.available("rewardedInterstitial")].join();
const lang=()=>L[SAVE.language]||L.en,tx=k=>lang()[k]??L.en[k]??k,skill=id=>skillLevel(SAVE,id);
const PATHS={play:"M7 4L20 12 7 20Z",pause:"M7 4V20M17 4V20",home:"M2 11L12 3 22 11M5 10V21H10V15H14V21H19V10",shop:"M8 4L3 6 1 11 6 13 7 11V21H17V11L18 13 23 11 21 6 16 4Q12 11 8 4Z",gift:"M3 8H21V12H3ZM5 12V21H19V12M12 8V21M12 8C1 8 6 -3 12 8C18 -3 23 8 12 8",lang:"M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M2 12H22M12 2Q3 12 12 22Q21 12 12 2",x:"M5 5L19 19M19 5L5 19",ad:"M2 5H22V19H2ZM10 9L15 12 10 15Z",check:"M3 12L9 18 21 5",retry:"M4 10A8.6 8.6 0 1 1 6 18M4 4V10H10",loud:"M3 9H7L12 4V20L7 15H3ZM16 9Q19 12 16 15M19 5Q26 12 19 19",fx:"M3 9H7L12 4V20L7 15H3ZM16 9Q19 12 16 15",mute:"M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15",medal:"M6 3H18V8Q18 15 12 15T6 8ZM6 5H2Q2 12 8 12M18 5H22Q22 12 16 12M12 15V20M7 21H17",bolt:"M13 2L4 14H11L10 22 20 9H13Z",help:"M9 9Q9 5 12 5T15 9Q15 11 12 12V15M12 19V19.5",next:"M5 12H19M13 6L19 12 13 18",prev:"M19 12H5M11 6L5 12 11 18"};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+PATHS[n]+'" stroke-width="'+(n==="pause"?5:2.55)+'" fill="'+(n==="play"?"currentColor":"none")+'"/></svg>';
const esc=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const coin='<b class="coin">★</b>',money=n=>'<span class="money">'+coin+' '+Math.floor(n).toLocaleString("en-US")+'</span>';
const btn=(act,html,css="",title="",disabled=false)=>'<button type="button" class="'+css+'" data-action="'+act+'"'+(title?' aria-label="'+esc(title)+'"':"")+(disabled?" disabled":"")+'>'+html+'</button>';
const round=(act,n,title,css="")=>btn(act,icon(n),"round "+css,title);
const adBtn=(act,caption,css="blue",available=ads.available("rewarded"))=>btn(act,icon("ad")+'<span>'+caption+'</span>',css+" reward",caption.replace(/<[^>]*>/g,""),!available);
const panel=(title,body,css="",back="home")=>'<section class="modal"><div class="panel '+css+'"><header>'+esc(title)+'</header>'+round(back,"x",tx("back"),"red close")+body+'</div></section>';
const starsTxt=n=>"★".repeat(Math.min(3,Math.max(0,Number(n)||0)))+"☆".repeat(3-Math.min(3,Math.max(0,Number(n)||0)));
const totalStars=()=>Object.values(SAVE.stars).reduce((a,b)=>a+Math.min(3,Math.max(0,Number(b)||0)),0);
const speaker=()=>round("audio",["loud","fx","mute"][SAVE.audio],lang().sound[SAVE.audio])+(SAVE.audio===1?'<small class="effects">FX</small>':"");
const topbar=(left="")=>'<div class="bar topbar"><div class="bar-left">'+left+'</div><div class="wallet">'+money(SAVE.coins)+'</div></div>';
const toast=t=>{$("toast").textContent=t;$("toast").classList.add("on");toastUntil=performance.now()+1900};
const worldName=w=>lang().worlds[WORLDS.indexOf(w)]||w?.en||"";
const chestReady=()=>{const c=chestDay(SAVE);return !c.free||c.spins<CHEST_ADS};

function setState(s,html="",show=null){
 state=s;const play=s==="playing";screen.hidden=play;hud.hidden=!play;controls.hidden=!play;hint.hidden=!play;
 document.body.dataset.mode=s;screen.dir=RTL.has(SAVE.language)?"rtl":"ltr";screen.innerHTML=html;adStamp=readyStamp();
 const showcase=show??["home","wardrobe","skills","daily","stages","language","help","settings"].includes(s);
 if(view)view.setMode(showcase?"show":"play",s==="wardrobe"?.34:0);
 down.clear();held.clear();acc=0;controls.querySelectorAll(".pressed").forEach(b=>b.classList.remove("pressed"));
}
function stageRun(i){return new Run(i,{hearts:3+skill("heart"),power:(PIPE?3:2)+skill("spinach"),time:skill("time")*6,pace:skill("pace"),freezeBonus:skill("special")*.8,repairBonus:skill("special")*4,shield:skill("shield")})}
function menuScene(){if(!run||run.index!==SAVE.open||run.time>0){run=stageRun(SAVE.open);view.build(run)}view.equip(look(SAVE))}
function home(){
 menuScene();const dot=chestReady()?'<b class="dot"></b>':"";
 setState("home",topbar('<div class="speaker">'+speaker()+'</div>'+round("language","lang",tx("language")))+'<h1 id="title" dir="ltr"><span class="t1">POPEYE</span><span class="t2">TRACE</span><small>HARBOR TERRITORY</small></h1><div id="dock">'+
 btn("stages",icon("medal")+' '+tx("stage")+' '+(SAVE.open+1)+'<i></i>★ '+totalStars(),"medal")+
 btn("play",icon("play")+tx("play"),"green play")+
 '<nav>'+btn("wardrobe",icon("shop")+'<span>'+tx("wardrobe")+'</span>',"navbtn")+btn("skills",icon("bolt")+'<span>'+tx("skills")+'</span>',"navbtn")+btn("daily",icon("gift")+'<span>'+tx("chest")+'</span>'+dot,"navbtn gold"+(dot?" glow":""))+'</nav><small class="ver">v'+VERSION+'</small></div>');
}
function stages(reset=false){
 if(reset)page=Math.floor(SAVE.open/PAGE_SIZE);
 const maxPage=Math.floor(SAVE.open/PAGE_SIZE);page=Math.max(0,Math.min(maxPage,page));
 menuScene();const first=page*PAGE_SIZE,last=Math.min(Number.MAX_SAFE_INTEGER-1,first+PAGE_SIZE-1);
 let h='<div class="page-nav" dir="ltr">'+round("page-prev","prev",tx("prevPage"))+'<strong>'+String(first+1)+' – '+String(last+1)+'</strong>'+round("page-next","next",tx("nextPage"))+'</div><div class="levels" dir="ltr">';
 for(let i=first;i<=last&&validStage(i);i++){let disabled=i>SAVE.open;h+=btn("stage:"+i,(i+1)+(i%5===4?" ⚓":"")+'<small>'+starsTxt(SAVE.stars[i])+'</small>',"lvl"+(i%5===4?" boss":"")+(i===SAVE.open?" gold":""),tx("stage")+" "+(i+1),disabled)}
 h+="</div>";
 setState("stages",panel(tx("stages"),h,"levelsp"));const prev=screen.querySelector('[data-action="page-prev"]'),next=screen.querySelector('[data-action="page-next"]');prev.disabled=page===0;next.disabled=page>=maxPage;
}
function wardrobe(){
 menuScene();const type=shop.type,sel=type==="dye"?shop.preview.dye:shop.preview.skin,items=type==="dye"?DYES:OUTFITS,q=item(type,sel);
 const tile=(o,i)=>{const fill=type==="suit"?"linear-gradient(135deg,"+o.c[0]+" 50%,"+o.c[1]+" 51%)":o.c||OUTFITS.find(x=>x.id===shop.preview.skin)?.c[0]||"#1f2f52";
  const badge=owns(SAVE,type,o.id)?icon("check"):o.cost<0?icon("ad"):coin;
  return btn("pick:"+o.id,'<b style="background:'+fill+'">'+(type==="suit"?["⚓","☂","♛","⚙","☀","●","✦","☾","★","♔"][i]:"")+'</b><small>'+badge+'</small>',"item"+(sel===o.id?" active":""),type==="suit"?o.name:tx("dye")+" "+i)};
 const owned=owns(SAVE,type,sel),wearing=type==="suit"?SAVE.skin===sel:SAVE.dye===sel,price=q.cost||0,need=adsFor(price),have=itemProgress(SAVE,type,sel);
 let action=wearing?btn("none",icon("check")+tx("using"),"worn","",true):owned?btn("wear",tx("wear"),"green"):(price>0?btn("buy",tx("buy")+' '+money(price),"gold","",SAVE.coins<price):"")+adBtn("ad-item",tx("watch")+' · '+have+'/'+need);
 view.equip(shop.preview);
 setState("wardrobe",'<div class="shopbar topbar">'+money(SAVE.coins)+round("shop-close","x",tx("back"),"red")+'</div><section class="locker"><nav>'+btn("tab:suit",tx("suit"),type==="suit"?"gold":"")+btn("tab:dye",tx("dye"),type==="dye"?"gold":"")+'</nav><strong>'+esc(type==="suit"?q.name:tx("dye")+" "+sel)+'</strong><div class="tiles" dir="ltr">'+items.map(tile).join("")+'</div><div class="purchase">'+action+'</div></section>');
}
function skills(){
 menuScene();const rows=SKILLS.map((s,i)=>{const lv=skill(s.id),max=s.cost.length,cost=s.cost[lv],have=skillProgress(SAVE,s.id),pips='<span class="pips">'+Array.from({length:max},(_,k)=>'<i class="'+(k<lv?"on":"")+'"></i>').join("")+'</span>';
 const acts=lv===max?'<b class="maxed">'+tx("max")+'</b>':'<nav>'+btn("skill:"+s.id,money(cost),"gold","",SAVE.coins<cost)+adBtn("skill-ad:"+s.id,tx("watch")+' · '+have+'/'+SKILL_ADS)+'</nav>';
 return '<article class="skill"><div class="ico">'+s.icon+'</div><div class="info"><strong>'+lang().sk[i]+'</strong>'+pips+'<small>'+lang().sd[i]+'</small></div>'+acts+'</article>'}).join("");
 setState("skills",panel(tx("skills"),'<div class="list">'+rows+'</div>',"skills"));
}
function prizeLabel(p){if(!p)return "";if(p.kind==="coins")return "★ +"+p.amount;if(p.kind==="item"||p.kind==="itemProgress"){const q=item(p.type,p.id);return tx(p.kind==="item"?"prizeItem":"prizeProgress")+" · "+esc(q.name||tx("dye")+" "+p.id)}
 return tx(p.kind==="skill"?"prizeItem":"prizeSkill")+" · "+lang().sk[SKILLS.findIndex(s=>s.id===p.id)]}
function daily(){
 menuScene();const c=chestDay(SAVE),left=CHEST_ADS-c.spins,act=!c.free?btn("chest-free",icon("gift")+tx("open")+' · '+tx("free"),"green"):left>0?adBtn("chest-ad",tx("watch")+' · '+left+' '+tx("spinsLeft"),"green"):'<b class="maxed">'+tx("tomorrow")+'</b>';
 const prize=chestPrize?'<article class="prize"><small>'+tx("prize")+'</small><h3>'+prizeLabel(chestPrize)+'</h3></article>':"";
 setState("daily",panel(tx("chest"),'<div class="chestbox'+(chestPrize?" opened":"")+'">🎁</div><p>'+tx("chestExplain")+'</p>'+prize+act,"chest"));
}
function chooseLanguage(){
 const back=languageBack==="pause"?"pause-return":"home";
 setState("language",panel(tx("language"),'<div class="languages">'+LANGS.map(([c,n])=>btn("select-language:"+c,'<span dir="auto">'+esc(n)+'</span>',SAVE.language===c?"gold":"")).join("")+'</div><nav>'+btn("help",icon("help")+tx("how"))+btn("privacy",tx("privacy"))+'</nav>',"",back),languageBack!=="pause");
}
function how(back="home"){
 helpBack=back;const fromPause=back==="language"&&languageBack==="pause";
 setState("help",panel(tx("how"),'<div class="help">'+lang().tips.map((x,i)=>'<p><b>'+(i+1)+'</b> '+esc(x)+'</p>').join("")+'</div>'+btn(fromPause?"pause-return":"go",icon("play")+(fromPause?tx("resume"):tx("play")),"green"),"helpp",back),!fromPause);
}
function start(i){if(!validStage(i)||i>SAVE.open)return;audioStart();audioMode(SAVE.audio);currentIndex=i;awarded=false;doubled=false;powerAdUsed=false;rescueAdUsed=false;run=stageRun(i);view.build(run);view.equip(look(SAVE));setState("playing");toast(worldName(run.level.theme)+" · "+tx("stage")+" "+(i+1));syncHud(true)}
function pause(){if(state!=="playing")return;showPause()}
function showPause(){
 const missingPower=run.power<run.powerCap,p=run.p,addTime=Math.min(PIPE?30:18,Math.floor(Math.max(0,run.timeLimit-run.remaining))),rescue=(p.hearts<p.maxHearts?"♥ +1 ":"")+(addTime?"⌛ +"+addTime+"s":"");
 let offers="";
 if(!powerAdUsed&&missingPower)offers+=adBtn("power-ad",tx("watch")+" · "+tx("spinachAd"),"green");
 if(!rescueAdUsed&&rescue&&(p.hearts<p.maxHearts||run.remaining<run.timeLimit*.55))offers+=adBtn("rescue-ad","⚡ "+tx("watch")+" · "+rescue,"gold",ads.available("rewardedInterstitial"));
 setState("pause",panel(tx("pause"),btn("resume",icon("play")+tx("resume"),"green")+offers+'<nav>'+round("home","home",tx("home"))+round("audio",["loud","fx","mute"][SAVE.audio],lang().sound[SAVE.audio])+round("pause-language","lang",tx("language"))+round("retry","retry",tx("restart"))+'</nav>',"pausep","resume"),false)
}
const progress=()=>PIPE?run.collected+"/"+run.level.goal:Math.round(run.progress*100)+"% / "+Math.round(run.level.target*100)+"%";
function summary(){return '<div class="summary"><b>'+tx("paint")+'<em>◆ '+progress()+'</em></b><b>'+tx("score")+'<em>'+Math.floor(run.score)+'</em></b><b>'+coin+'<em>+'+(run.coins*(doubled?2:1))+'</em></b></div>'}
let record=false;
function finish(){if(state!=="playing")return;if(run.status==="won"&&!awarded){record=run.index===SAVE.open;win(currentIndex,run.score,run.stars(),run.coins);awarded=true}showResult()}
function showResult(){
 if(run.status==="won"){
  const next=validStage(currentIndex+1)?btn("next",tx("next")+icon("next"),"green"):"";
  setState("won",panel(record?tx("record"):tx("victory"),'<div class="stars">'+starsTxt(run.stars())+'</div>'+summary()+(!doubled?adBtn("double",tx("watch")+" · ×2 "+money(run.coins),"gold",ads.available("rewardedInterstitial")):"")+next+'<nav>'+round("home","home",tx("home"))+btn("retry",icon("retry")+tx("retry"))+'</nav>',"results"),false)
 }else setState("lost",panel(tx("lost"),summary()+(run.continues<2?adBtn("reward",tx("reward"),"green"):"")+'<nav>'+round("home","home",tx("home"))+btn("retry",icon("retry")+tx("retry"))+'</nav>',"results"),false)
}
let hudStamp="";
function syncHud(force=false){
 if(!run)return;const p=run.p,stamp=[run.index,Math.ceil(run.remaining),p.hearts,p.maxHearts,progress(),run.power,run.shield,run.coins,run.moves||0,run.leaks?.length||0,SAVE.language,SAVE.audio].join();
 if(!force&&stamp===hudStamp)return;hudStamp=stamp;
 $("points").innerHTML=esc(tx("stage"))+' '+(run.index+1)+'<small>⌛ '+Math.ceil(run.remaining)+'</small>';
 $("hearts").textContent="♥".repeat(Math.max(0,p.hearts))+"♡".repeat(Math.max(0,p.maxHearts-p.hearts))+(run.shield?" 🛡":"");
 $("paint-count").textContent=tx("paint")+" ◆ "+progress();$("paint-bar").style.width=Math.min(100,run.progress/(PIPE?1:run.level.target)*100)+"%";
 $("boss-count").textContent=(run.level.boss?tx("boss")+" · ":"")+(PIPE?tx("leaks")+" "+run.leaks.length+" · "+tx("moves")+" "+run.moves:"");
 $("hud-coins").innerHTML=money(SAVE.coins+run.coins);$("power-num").textContent=run.power;$("power").disabled=!run.power;$("power-text").textContent=tx("spinach");hint.textContent=tx("hint");
 if(PIPE){$("undo").disabled=!run.history.length;$("undo-text").textContent=tx("undo");$("rotate-text").textContent=tx("turn")}
}
function power(){if(state==="playing"&&run.boost()){cue("power");toast(tx("power"));syncHud(true);if(run.status!=="play")finish()}}
function reward(kind,b,callback){
 if(ads.busy()||!ads.available(kind)){toast(tx("unavailable"));return}
 b.disabled=true;ads.show(kind,ok=>{b.disabled=false;if(ok){callback();save();toast(tx("rewarded"))}else toast(tx("unavailable"))});
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b||b.disabled||ads.busy())return;audioStart();cue("click");const [a,arg]=b.dataset.action.split(":");
 const rerenderShop=()=>{shop.preview=look(SAVE);if(state==="wardrobe")wardrobe()};
 switch(a){
 case"play":if(!SAVE.tutorial){SAVE.tutorial=true;save();how("home");break}start(SAVE.open);break;
 case"go":start(SAVE.open);break;case"home":home();break;case"stage":start(Number(arg));break;case"stages":stages(true);break;case"page-prev":page--;stages();break;case"page-next":page++;stages();break;
 case"wardrobe":shop={type:"suit",preview:look(SAVE)};wardrobe();break;case"shop-close":view.equip(look(SAVE));home();break;
 case"tab":if(arg==="suit"||arg==="dye"){shop.type=arg;wardrobe()}break;
 case"pick":if(item(shop.type,arg)){shop.preview[shop.type==="suit"?"skin":"dye"]=arg;wardrobe()}break;
 case"wear":if(wear(SAVE,shop.type,shop.preview[shop.type==="suit"?"skin":"dye"])){save();rerenderShop()}break;
 case"buy":if(buyItem(SAVE,shop.type,shop.preview[shop.type==="suit"?"skin":"dye"])){save();rerenderShop()}break;
 case"ad-item":{const type=shop.type,id=shop.preview[type==="suit"?"skin":"dye"];if(owns(SAVE,type,id))break;reward("rewarded",b,()=>{const r=earnedItem(SAVE,type,id);if(state==="wardrobe"){if(r?.done)shop.preview=look(SAVE);wardrobe()}});break}
 case"skills":skills();break;case"skill":if(buySkill(SAVE,arg)){save();skills()}break;
 case"skill-ad":if(SKILLS.some(s=>s.id===arg&&skill(arg)<s.cost.length))reward("rewarded",b,()=>{earnedSkill(SAVE,arg);if(state==="skills")skills()});break;
 case"daily":chestPrize=null;daily();break;case"chest-free":{const p=chestReward(SAVE);if(p){chestPrize=p;save();daily()}break}
 case"chest-ad":if(chestDay(SAVE).free&&chestDay(SAVE).spins<CHEST_ADS)reward("rewarded",b,()=>{chestPrize=chestReward(SAVE,true);if(state==="daily")daily()});break;
 case"language":languageBack="home";chooseLanguage();break;case"pause-language":languageBack="pause";chooseLanguage();break;
 case"pause-return":showPause();break;case"select-language":if(L[arg]){SAVE.language=arg;document.documentElement.lang=arg;save();chooseLanguage()}break;
 case"settings":languageBack="home";chooseLanguage();break;case"help":how("language");break;case"privacy":ads.privacy();break;
 case"audio":SAVE.audio=(SAVE.audio+1)%3;audioMode(SAVE.audio);save();if(state==="pause")showPause();else if(state==="home")home();break;
 case"resume":setState("playing");syncHud(true);break;case"retry":ads.between(SAVE.best,()=>start(currentIndex));break;case"next":ads.between(SAVE.best,()=>start(currentIndex+1));break;
 case"power-ad":{const r=run;if(state==="pause"&&!powerAdUsed&&r.power<r.powerCap)reward("rewarded",b,()=>{if(run===r&&r.grantPower()){powerAdUsed=true;if(state==="pause")showPause()}});break}
 case"rescue-ad":{const r=run;if(state==="pause"&&!rescueAdUsed)reward("rewardedInterstitial",b,()=>{if(run===r&&r.grantRescue()){rescueAdUsed=true;if(state==="pause")showPause()}});break}
 case"reward":{const r=run;if(state==="lost"&&r.continues<2)reward("rewarded",b,()=>{if(run===r&&r.continueRun()){setState("playing");syncHud(true)}});break}
 case"double":{const r=run;if(state==="won"&&!doubled&&awarded)reward("rewardedInterstitial",b,()=>{if(run===r&&!doubled){doubled=true;SAVE.coins+=r.coins;if(state==="won")showResult()}});break}
 }
});
$("pause").addEventListener("click",pause);$("power").addEventListener("click",power);
function undo(){if(PIPE&&state==="playing"&&run.undo()){cue("undo");toast(tx("undo"));syncHud(true)}}
function turn(k){if(!PIPE||state!=="playing")return;run.events=[];if(run.turn(k)){for(const e of run.events)cue(e.name);syncHud(true);if(run.status!=="play")finish()}}
if(PIPE){$("undo").addEventListener("click",undo);$("rotate").addEventListener("click",()=>turn());$("world").addEventListener("pointerdown",e=>{if(state!=="playing")return;const k=view.pick(e.clientX,e.clientY);if(k>=0){run.select(k);turn(k)}})}
controls.querySelectorAll("[data-hold]").forEach(b=>{
 b.addEventListener("pointerdown",e=>{e.preventDefault();held.set(e.pointerId,b.dataset.hold);b.setPointerCapture(e.pointerId);b.classList.add("pressed")});
 for(const k of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(k,e=>{held.delete(e.pointerId);if(![...held.values()].includes(b.dataset.hold))b.classList.remove("pressed")});
});
const keys=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","KeyA","KeyD","KeyW","KeyS"]);
addEventListener("keydown",e=>{if(ads.busy()){e.preventDefault();return}if(state==="playing"&&keys.has(e.code)){e.preventDefault();down.add(e.code)}else if(state==="playing"&&e.code==="KeyZ"&&!e.repeat&&PIPE){e.preventDefault();undo()}else if(state==="playing"&&e.code==="Space"&&!e.repeat){e.preventDefault();PIPE?turn():power()}else if(state==="playing"&&e.code==="KeyE"&&!e.repeat&&PIPE){e.preventDefault();power()}else if(e.code==="Escape"&&!e.repeat){e.preventDefault();if(state==="playing")pause();else if(state==="pause"){setState("playing");syncHud(true)}else if(state==="language"&&languageBack==="pause")showPause();else if(state==="help"&&helpBack==="language")chooseLanguage();else if(state!=="home"&&state!=="load"&&!ads.busy())home()}});
addEventListener("keyup",e=>down.delete(e.code));addEventListener("blur",()=>{held.clear();down.clear();if(state==="playing")pause()});
const hold=(name,...cs)=>[...held.values()].includes(name)||cs.some(k=>down.has(k));
const input=()=>({x:(hold("right","ArrowRight","KeyD")?1:0)-(hold("left","ArrowLeft","KeyA")?1:0),z:(hold("down","ArrowDown","KeyS")?1:0)-(hold("up","ArrowUp","KeyW")?1:0)});
const SAY=new Set(PIPE?["flow","power","extra","shield"]:["capture","power","cut","self","bonus","shield"]);
function loop(now){let dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;if(frozen){requestAnimationFrame(loop);return}
 if($("toast").classList.contains("on")&&now>toastUntil)$("toast").classList.remove("on");
 if(view&&run){if(state==="playing"){acc+=dt;while(acc>=1/60){run.step(1/60,input());acc-=1/60;for(const e of run.events){cue(e.name);if(SAY.has(e.name))toast(tx(e.name))}if(run.status!=="play"){finish();break}}syncHud()}
 const animated=state==="playing"||state==="won"||(["home","wardrobe","daily"].includes(state)&&view.mode==="show");
 if((animated&&!ads.busy())||view.needsRender){view.render(animated&&!ads.busy()?dt:0,run)}}
 if(!ads.busy()&&adStamp!==readyStamp()){
 adStamp=readyStamp();if(state==="wardrobe")wardrobe();else if(state==="skills")skills();else if(state==="daily")daily();else if(state==="pause")showPause();else if(state==="won"||state==="lost")showResult()
 }
 requestAnimationFrame(loop)}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&state==="playing")pause()});

(async()=>{try{await loadModels("assets/",loadingStep);view=new TraceView($("world"),look(SAVE));await loadingDone();home();requestAnimationFrame(loop);ads.initAds();
 if(location.protocol==="http:"&&["127.0.0.1","localhost"].includes(location.hostname)&&new URLSearchParams(location.search).has("qa"))window.__QA={get state(){return state},get run(){return run},get view(){return view},freeze(v){frozen=v},start(i){if(!validStage(i))return;SAVE.open=Math.max(SAVE.open,i);SAVE.tutorial=true;start(i)},power,forceLost(){run.p.hearts=0;run.status="lost";finish()}};}catch(e){console.error(e);setState("error",panel("Loading error","<p>"+esc(e.message)+"</p>"))}})();
