import {OUTFITS,DYES,SKILLS} from "./config.js";
import {validStage} from "./sim/levels.js";
const KEY="popeye-trace-save-v1";
const base=()=>({open:0,stars:{},score:{},coins:0,skin:"sailor",owned:["sailor"],hearts:0,dye:"0",dyesOwned:["0"],watches:{},skills:{},skillAds:{},audio:0,language:"en",daily:"",chest:{day:"",free:false,spins:0},best:0});
const object=x=>x&&typeof x==="object"&&!Array.isArray(x)?x:{},safe=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export function normalize(data){
 const s={...base(),...object(data)};
 s.open=validStage(s.open)?s.open:0;s.best=Math.max(s.open,safe(s.best,Number.MAX_SAFE_INTEGER-1));s.coins=safe(s.coins);s.stars=object(s.stars);s.score=object(s.score);s.watches=object(s.watches);s.skillAds=object(s.skillAds);s.skills=object(s.skills);
 s.owned=Array.isArray(s.owned)?s.owned.filter(x=>OUTFITS.some(y=>x===y.id)):["sailor"];if(!s.owned.includes("sailor"))s.owned.push("sailor");
 if(!s.owned.includes(s.skin))s.skin="sailor";
 s.dyesOwned=Array.isArray(s.dyesOwned)?s.dyesOwned.map(String).filter(x=>DYES.some(y=>x===y.id)):["0"];if(!s.dyesOwned.includes("0"))s.dyesOwned.push("0");s.dye=String(s.dye);if(!s.dyesOwned.includes(s.dye))s.dye="0";
 s.skills.heart=Math.max(safe(s.hearts,2),safe(s.skills.heart,2));
 for(const sk of SKILLS)s.skills[sk.id]=safe(s.skills[sk.id],sk.cost.length);
 s.hearts=s.skills.heart;s.audio=safe(s.audio,2);s.chest={...base().chest,...object(s.chest)};s.chest.spins=safe(s.chest.spins,4);s.chest.free=Boolean(s.chest.free);return s;
}
let s=base(),fresh=true;try{const x=JSON.parse(localStorage.getItem(KEY)||"null");if(x&&typeof x==="object"){s=normalize(x);fresh=false}}catch{}
export const SAVE=s,FRESH=fresh;
export function save(){try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch{}}
export function win(idx,score,stars,cargo){
 if(!validStage(idx))return;
 SAVE.stars[idx]=Math.max(safe(SAVE.stars[idx],3),safe(stars,3));SAVE.score[idx]=Math.max(safe(SAVE.score[idx]),safe(score));
 SAVE.open=Math.max(SAVE.open,Math.min(Number.MAX_SAFE_INTEGER-1,idx+1));SAVE.best=Math.max(SAVE.best,SAVE.open);SAVE.coins=safe(SAVE.coins+safe(cargo));save();
}
