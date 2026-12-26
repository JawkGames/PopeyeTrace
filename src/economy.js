import {OUTFITS,DYES,SKILLS,adsFor,SKILL_ADS,CHEST_ADS} from "./config.js";
export const look=s=>({skin:s.skin,dye:s.dye});
const clamp=(v,max)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
const list=type=>type==="dye"?DYES:OUTFITS;
const ownedKey=type=>type==="dye"?"dyesOwned":"owned";
const watchKey=(type,id)=>type+":"+id;
export function item(type,id){return list(type).find(v=>v.id===String(id))}
export function owns(s,type,id){const q=item(type,id);return !!q&&(!q.cost||s[ownedKey(type)].includes(q.id))}
export function itemProgress(s,type,id){const q=item(type,id);if(!q||owns(s,type,id))return 0;return clamp(s.watches[watchKey(type,id)],adsFor(q.cost))}
function unlock(s,type,id){if(!s[ownedKey(type)].includes(id))s[ownedKey(type)].push(id);delete s.watches[watchKey(type,id)]}
export function wear(s,type,id){if(!owns(s,type,id))return false;s[type==="dye"?"dye":"skin"]=String(id);return true}
export function buyItem(s,type,id){const q=item(type,id);if(!q||owns(s,type,id)||q.cost<=0||s.coins<q.cost)return false;s.coins-=q.cost;unlock(s,type,q.id);wear(s,type,q.id);return true}
export function earnedItem(s,type,id,{autoWear=true}={}){const q=item(type,id);if(!q||owns(s,type,id))return null;const n=itemProgress(s,type,id)+1,need=adsFor(q.cost);if(n>=need){unlock(s,type,q.id);if(autoWear)wear(s,type,q.id);return {done:true}}s.watches[watchKey(type,q.id)]=n;return {done:false,n,need}}
export function skillLevel(s,id){const q=SKILLS.find(k=>k.id===id);return q?clamp(s.skills[id],q.cost.length):0}
export function skillProgress(s,id){return clamp(s.skillAds[id],SKILL_ADS)}
function advanceSkill(s,id){const q=SKILLS.find(k=>k.id===id);if(!q||skillLevel(s,id)>=q.cost.length)return false;s.skills[id]=skillLevel(s,id)+1;if(id==="heart")s.hearts=s.skills[id];delete s.skillAds[id];return true}
export function buySkill(s,id){const q=SKILLS.find(k=>k.id===id),cost=q?.cost[skillLevel(s,id)];if(!cost||s.coins<cost)return false;s.coins-=cost;return advanceSkill(s,id)}
export function earnedSkill(s,id){const q=SKILLS.find(k=>k.id===id);if(!q||skillLevel(s,id)>=q.cost.length)return null;const n=skillProgress(s,id)+1;if(n>=SKILL_ADS){advanceSkill(s,id);return {done:true}}s.skillAds[id]=n;return {done:false,n,need:SKILL_ADS}}
export const localDay=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
export function chestDay(s,day=localDay()){if(s.chest.day!==day)s.chest={day,free:s.daily===day||(!s.chest.day&&s.daily===new Date().toISOString().slice(0,10)),spins:0};return s.chest}
export function chestReward(s,ad=false,day=localDay(),random=Math.random){
 const c=chestDay(s,day);if(ad){if(!c.free||c.spins>=CHEST_ADS)return null;c.spins++}else{if(c.free)return null;c.free=true;s.daily=day}
 if(!ad){s.coins+=50;return {kind:"coins",amount:50}}
 // Fixed daily free coins, optional earned chest rolls. All rewards and caps are explicit.
 const r=random(),locked=[];for(const type of ["suit","dye"])for(const q of list(type))if(!owns(s,type,q.id))locked.push({type,id:q.id});
 const skills=SKILLS.filter(q=>skillLevel(s,q.id)<q.cost.length);
 if(r<.20&&locked.length){const q=locked[Math.floor(random()*locked.length)];const res=earnedItem(s,q.type,q.id,{autoWear:false});return {kind:res.done?"item":"itemProgress",...q}}
 if(r<.36&&skills.length){const q=skills[Math.floor(random()*skills.length)];const res=earnedSkill(s,q.id);return {kind:res.done?"skill":"skillProgress",id:q.id}}
 const amount=[60,75,90,120][Math.min(3,Math.floor(random()*4))];s.coins+=amount;return {kind:"coins",amount}
}
