export const VERSION="1.1.0",APP_ID="com.jawk.popeyetrace";
export const ADS={"android":{"app":"ca-app-pub-7983529419004158~7327392769","interstitial":"ca-app-pub-7983529419004158/9400865640","rewarded":"ca-app-pub-7983529419004158/6237672374","rewardedInterstitial":"ca-app-pub-7983529419004158/4924590702"},"ios":{"app":"ca-app-pub-7983529419004158~4701229429","interstitial":"ca-app-pub-7983529419004158/3611509035","rewarded":"ca-app-pub-7983529419004158/9943791124","rewardedInterstitial":"ca-app-pub-7983529419004158/1093156904"}};
export const AD_RULES={gap:110,quiet:60,freeStages:2};
export const OUTFITS=[
{id:"sailor",name:"Harbor Sailor",cost:0,hat:"sailor",c:["#1f2f52","#c23a34","#e9e4d6","#6b3f22","#f4efe2"]},
{id:"keeper",name:"Dock Keeper",cost:540,hat:"souwester",c:["#eab72e","#22304a","#354663","#23262d","#dfc574"]},
{id:"captain",name:"Captain",cost:1080,hat:"captain",c:["#24344c","#eee7d2","#1b2744","#17191f","#e9b949"]},
{id:"engineer",name:"Engineer",cost:1800,hat:"helmet",c:["#b66e3a","#442c20","#594c3a","#303539","#e8c169"]},
{id:"deckhand",name:"Deckhand",cost:360,hat:"captain",c:["#159f96","#fbd747","#0a4851","#3a2a22","#18ac9a"]},
{id:"fisher",name:"Fisher",cost:620,hat:"souwester",c:["#c63432","#fff0cb","#23344d","#2a2230","#c13726"]},
{id:"spinach",name:"Spinach Sailor",cost:740,hat:"sailor",c:["#3fae49","#ffd33d","#1f5a35","#3a2a22","#fff9ed"]},
{id:"night",name:"Night Sailor",cost:960,hat:"captain",c:["#473065","#70eaff","#201c46","#1b1830","#4c3979"]},
{id:"midnight",name:"Midnight",cost:-3,hat:"captain",c:["#17253d","#f5ac32","#162035","#111622","#19263a"]},
{id:"admiral",name:"Admiral",cost:-5,hat:"captain",c:["#f2c230","#ffffff","#1d2f5e","#17191f","#ffffff"]}];
export const DYES=[{id:"0",cost:0,c:""},{id:"1",cost:135,c:"#ee4536"},{id:"2",cost:135,c:"#24b6d1"},{id:"3",cost:180,c:"#5bba49"},{id:"4",cost:180,c:"#ffb42b"},{id:"5",cost:240,c:"#b06bec"},{id:"6",cost:240,c:"#fb74aa"},{id:"7",cost:300,c:"#f5f8ff"}];
export const SKILLS=[
{id:"heart",icon:"♥",cost:[540,1250]},
{id:"spinach",icon:"✦",cost:[250,620]},
{id:"time",icon:"⌛",cost:[150,380,680]},
{id:"pace",icon:"⚡",cost:[180,420,760]},
{id:"special",icon:"❄",cost:[220,540,980]},
{id:"shield",icon:"🛡",cost:[800]}];
export const adsFor=cost=>cost<0?-cost:Math.max(2,Math.min(5,Math.ceil(cost/350)));
export const SKILL_ADS=3, CHEST_ADS=4;
