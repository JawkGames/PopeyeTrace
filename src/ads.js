import {Capacitor} from "@capacitor/core";
import {AdMob,InterstitialAdPluginEvents as I,RewardAdPluginEvents as R,RewardInterstitialAdPluginEvents as RI} from "@capacitor-community/admob";
import {ADS,AD_RULES} from "./config.js";
import {audioDuck} from "./audio.js";
const native=Capacitor.isNativePlatform(),platform=Capacitor.getPlatform(),ids=ADS[platform],test=new URLSearchParams(location.search).has("testads");
let ready={rewarded:false,interstitial:false,rewardedInterstitial:false},pending=null,granted=false,lastShown=performance.now(),lastReward=-1e9,initialized=false,initBusy=false,consentAllowed=false,deadline=null;
const loading=new Set(),retries={},attempts={};
const live=()=>native&&!!ids?.app;
async function load(kind){
 if(!initialized||!consentAllowed||!ids?.[kind]||loading.has(kind)||ready[kind])return;
 clearTimeout(retries[kind]);loading.add(kind);
 try{const opts={adId:ids[kind],isTesting:test,npa:true};await (kind==="rewarded"?AdMob.prepareRewardVideoAd(opts):kind==="rewardedInterstitial"?AdMob.prepareRewardInterstitialAd(opts):AdMob.prepareInterstitial(opts));ready[kind]=consentAllowed;attempts[kind]=0}
 catch{ready[kind]=false;attempts[kind]=(attempts[kind]||0)+1;retries[kind]=setTimeout(()=>load(kind),Math.min(45000,4000*2**Math.min(3,attempts[kind]-1)))}
 finally{loading.delete(kind)}
}
function finish(kind,earned){
 if(!pending||pending.kind!==kind)return;const cb=pending.cb;pending=null;clearTimeout(deadline);deadline=null;audioDuck(false);
 // Give the player a quiet interval even after a voluntarily dismissed reward ad.
 lastShown=performance.now();if(kind!=="interstitial")lastReward=lastShown;
 try{cb(earned)}finally{load(kind)};
}

export async function initAds(){if(!live()||initialized||initBusy)return;initBusy=true;try{
 const c=await AdMob.requestConsentInfo();let info=c;if(c?.isConsentFormAvailable&&c?.status==="REQUIRED")info=await AdMob.showConsentForm();
 consentAllowed=info?.canRequestAds===true;if(!consentAllowed)return;
 await AdMob.initialize({initializeForTesting:test});initialized=true;
 await AdMob.addListener(I.Dismissed,()=>finish("interstitial",true));await AdMob.addListener(I.FailedToShow,()=>finish("interstitial",false));
 await AdMob.addListener(R.Rewarded,()=>{if(pending?.kind==="rewarded")granted=true});
 await AdMob.addListener(R.Dismissed,()=>finish("rewarded",granted));await AdMob.addListener(R.FailedToShow,()=>finish("rewarded",false));
 await AdMob.addListener(RI.Rewarded,()=>{if(pending?.kind==="rewardedInterstitial")granted=true});await AdMob.addListener(RI.Dismissed,()=>finish("rewardedInterstitial",granted));await AdMob.addListener(RI.FailedToShow,()=>finish("rewardedInterstitial",false));load("rewarded");load("interstitial");load("rewardedInterstitial");
 }catch{consentAllowed=false;}finally{initBusy=false}}
export const privacy=async()=>{if(live())try{await AdMob.showPrivacyOptionsForm();const info=await AdMob.requestConsentInfo();consentAllowed=info?.canRequestAds===true;if(!consentAllowed){for(const k of Object.keys(ready)){ready[k]=false;clearTimeout(retries[k])}}else if(!initialized){initAds()}else for(const k of Object.keys(ready))load(k)}catch{}};
export const available=(kind)=>native?Boolean(consentAllowed&&ready[kind]):true;
export const busy=()=>!!pending;
export function show(kind,cb){if(pending)return cb(false);if(!available(kind))return cb(false);pending={kind,cb};granted=false;audioDuck(true);
 if(!native){const a=document.createElement("div");a.id="ad-overlay";a.innerHTML='<div><small>WEB TEST • NO REAL AD</small><h2>'+ (kind!=="interstitial"?"Rewarded video":"Interstitial")+'</h2><div class="ad-progress"></div><button id="ad-close">Cancel</button></div>';document.body.append(a);let done=false;const close=(b)=>{if(done)return;done=true;clearTimeout(t);a.remove();finish(kind,b)};let t=setTimeout(()=>close(true),1300);document.getElementById("ad-close").onclick=()=>close(false);return;}
 ready[kind]=false;
 // A hung SDK must not hold the game forever. No reward without the SDK reward event.
 deadline=setTimeout(()=>finish(kind,false),150000);
 try{const p=kind==="rewarded"?AdMob.showRewardVideoAd({adId:ids.rewarded}):kind==="rewardedInterstitial"?AdMob.showRewardInterstitialAd({adId:ids.rewardedInterstitial}):AdMob.showInterstitial({adId:ids.interstitial});Promise.resolve(p).catch(()=>finish(kind,false))}catch{finish(kind,false)}
}
export function between(cleared,cb){const n=performance.now();if(cleared<AD_RULES.freeStages||n-lastShown<AD_RULES.gap*1000||n-lastReward<AD_RULES.quiet*1000||!available("interstitial"))return cb();show("interstitial",()=>cb());}
