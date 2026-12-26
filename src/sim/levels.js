export const WORLDS=[
 {en:"Sunlit Harbor",tr:"Güneşli Liman",sea:0x159dcb,sky:0x9fe4f7,base:0x315d82,safe:0x6be0a0,trim:0xe8ba67,kind:"dock"},
 {en:"Copper Grid",tr:"Bakır Izgara",sea:0x29799c,sky:0xffca86,base:0x735647,safe:0xffc65b,trim:0xffdd99,kind:"forge"},
 {en:"Polar Tiles",tr:"Kutup Karoları",sea:0x459ec2,sky:0xc8effb,base:0x4c789e,safe:0xd3f9ff,trim:0xffedb5,kind:"ice"},
 {en:"Mangrove Bay",tr:"Mangrov Koyu",sea:0x21b1a0,sky:0xb8efbf,base:0x376f61,safe:0xbffd6b,trim:0xf7cf85,kind:"jungle"},
 {en:"Storm Platform",tr:"Fırtına Platformu",sea:0x426eac,sky:0xb0bfe8,base:0x415274,safe:0x9cdbff,trim:0xffc77f,kind:"storm"},
 {en:"Lantern Grid",tr:"Fener Izgarası",sea:0x436bb5,sky:0x9c9adb,base:0x51436e,safe:0xffd185,trim:0xffdd95,kind:"night"}];
export const TOTAL=30, DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
const rnd=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
export const key=(x,z)=>x+","+z;
export const validStage=i=>Number.isSafeInteger(i)&&i>=0&&i<Number.MAX_SAFE_INTEGER;
export const worldIndex=i=>Math.floor(i/5)%WORLDS.length;
const difficulty=i=>1-Math.exp(-Math.max(0,i-29)/80);
export function level(i){
 if(!validStage(i))throw RangeError("stage");const world=worldIndex(i),stage=i%5,theme=WORLDS[world],endless=i>=TOTAL,tier=difficulty(i),r=rnd(endless?911+Math.imul((i^(i/4294967296|0))|0,877):911+i*877),w=endless?14+Math.floor(tier*2.99)+(stage===3?1:0):12+(stage%3)*2+(world>=4?1:0),h=endless?18+Math.floor(tier*2.99)+(stage===2?1:0):16+(stage%2)*2+(world>=2?2:0),boss=stage===4;
 const enemies=[],n=endless?Math.min(4,2+Math.floor(tier*2.01)+(boss?1:0)):Math.min(4,1+Math.floor(world/2)+(stage>=3?1:0));for(let j=0;j<n;j++){let x=2+Math.floor(r()*(w-4)),z=2+Math.floor(r()*(h-4));enemies.push({id:j,x,z,dx:j%2?1:-1,dz:j%2?-1:1,period:endless?Math.max(.31,.52-tier*.18-stage*.012):Math.max(.23,.65-world*.045-stage*.055),phase:r()*.5,kind:j===0&&boss?"guardian":j%3});}
 const islands=[];if(stage>=2){const c=Math.floor(w/2),z=Math.floor(h/2);islands.push({x:c-1,z},{x:c,z});if(stage===3||boss)islands.push({x:c,z:z+1},{x:c+1,z:z+1});}
 if(endless){const occupied=new Set(islands.map(q=>key(q.x,q.z)));for(const e of enemies){let n=0;while(occupied.has(key(e.x,e.z))&&n++<w*h){e.x++;if(e.x>=w-1){e.x=1;e.z=e.z+1>=h-1?1:e.z+1}}occupied.add(key(e.x,e.z))}}
 return {i,world,stage,theme,w,h,boss,enemies,islands,target:endless?.76+tier*.10+stage*.004:.64+world*.024+stage*.015,limit:endless?Math.ceil(160+stage*9+tier*20):95+world*14+stage*12}
}
